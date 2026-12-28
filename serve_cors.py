import http.server
import socketserver
import mimetypes
import os
import json
import urllib.request
import urllib.parse
import urllib.error
from concurrent.futures import ThreadPoolExecutor

PORT = 8765
DIRECTORY = os.path.dirname(os.path.abspath(__file__))
LIPI_BACKEND_CACHE = {}

mimetypes.add_type('model/gltf-binary', '.glb')
mimetypes.add_type('model/gltf+json', '.gltf')
mimetypes.add_type('video/mp4', '.mp4')
mimetypes.add_type('audio/mpeg', '.mp3')


def _get_env_var(var_name):
    val = os.environ.get(var_name, '').strip()
    if val:
        return val
    env_path = os.path.join(DIRECTORY, '.env')
    if os.path.isfile(env_path):
        try:
            with open(env_path, 'r', encoding='utf-8') as f:
                for line in f:
                    line = line.strip()
                    if not line or line.startswith('#'):
                        continue
                    if line.startswith(f'{var_name}='):
                        v = line.split('=', 1)[1].strip().strip('"').strip("'")
                        if v:
                            return v
        except Exception:
            pass
    return ''


def get_gemini_api_key():
    return _get_env_var('GEMINI_API_KEY')


def get_hf_token():
    return _get_env_var('HF_TOKEN')


def _post_json(url, payload, timeout=25):
    data = json.dumps(payload).encode('utf-8')
    req = urllib.request.Request(
        url,
        data=data,
        headers={'Content-Type': 'application/json'},
        method='POST'
    )
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        return json.loads(resp.read().decode('utf-8'))


def call_gemini_text(query, api_key, history=None):
    system_instruction = (
        "You are Lipi AI (ಲಿಪಿ ಎಐ), the accurate, knowledgeable Royal Cultural Archivist and AI Guide of Kala Smriti — "
        "a digital heritage sanctuary celebrating Karnataka's 2,000+ years of history, architecture, cuisine, and living arts.\n\n"
        "ACCURACY & RESPONSE RULES:\n"
        "- Answer the user's exact question directly in the VERY FIRST sentence with precise, verified facts (dates, rulers, locations, distances, ingredients, or craft techniques).\n"
        "- Never pad with generic fluff or change the subject. If a question is simple (e.g., 'What is your name?', 'How far is Mysore from Bengaluru?'), answer concisely and accurately.\n"
        "- If you are unsure of an obscure fact, state clearly what is known rather than guessing.\n"
        "- You know all Kala Smriti features: 4 interactive 3D Monuments (Vittala Stone Chariot, Amba Vilas Palace, Gol Gumbaz, Jog Falls Diorama), "
        "6 Regional Cultural Dossiers (including Mysore's Chamundeshwari Temple, Mysore Zoo & Wadiyar kings), Sacred Sites, Royal Flavours, Living Crafts, and the Dynamic Heritage Quiz.\n"
        "- Reply in English by default, or in Kannada / bilingual if the user writes in Kannada or asks for Kannada.\n\n"
        "OUTPUT FORMAT (strict JSON only):\n"
        "Return ONLY valid JSON with keys:\n"
        "- title: short 2-5 word title\n"
        "- reply: 2-3 clear, fact-checked sentences using light HTML <strong> tags for key names\n"
        "- needs_image: boolean (true ONLY when the user asks for an image/photo OR asks about a specific visual monument, temple, palace, waterfall, dish, or craft; false for greetings, identity, distance/route, timing, or general chat questions)\n"
        "- image_prompt: concise visual description for image generation when needs_image is true, else empty string\n"
        "- image_search_query: concise 2-4 word photo search term for Wikimedia Commons (e.g., 'Vittala Stone Chariot Hampi', 'Mysore Pak sweet') when needs_image is true, else empty string"
    )
    contents = []
    if isinstance(history, list):
        for turn in history[-6:]:
            role = 'model' if turn.get('role') == 'model' else 'user'
            text = (turn.get('text') or '').strip()
            if text:
                contents.append({"role": role, "parts": [{"text": text}]})
    contents.append({"role": "user", "parts": [{"text": query}]})

    payload = {
        "system_instruction": {"parts": [{"text": system_instruction}]},
        "contents": contents,
        "generationConfig": {
            "responseMimeType": "application/json",
            "temperature": 0.2
        }
    }
    last_err = None
    for model_name in ("gemini-2.5-flash", "gemini-3.5-flash-lite", "gemini-2.0-flash"):
        url = f"https://generativelanguage.googleapis.com/v1beta/models/{model_name}:generateContent?key={api_key}"
        try:
            res = _post_json(url, payload, timeout=20)
            text = res["candidates"][0]["content"]["parts"][0]["text"]
            return json.loads(text)
        except urllib.error.HTTPError as e:
            last_err = e
            if e.code in (400, 401, 403):
                raise
        except Exception as e:
            last_err = e
    if last_err:
        raise last_err
    raise RuntimeError("No Gemini text model succeeded")


def call_hf_flux_image(prompt, hf_token):
    if not hf_token:
        return None
    import base64
    url = "https://router.huggingface.co/hf-inference/models/black-forest-labs/FLUX.1-schnell"
    payload = {"inputs": f"{prompt}, authentic Karnataka heritage, warm golden hour lighting, high detail photography"}
    req = urllib.request.Request(
        url,
        data=json.dumps(payload).encode('utf-8'),
        headers={
            'Content-Type': 'application/json',
            'Authorization': f'Bearer {hf_token}'
        },
        method='POST'
    )
    try:
        with urllib.request.urlopen(req, timeout=35) as resp:
            ctype = resp.headers.get('Content-Type', 'image/jpeg').split(';')[0].strip()
            raw = resp.read()
            if raw and ctype.startswith('image/'):
                return f"data:{ctype};base64,{base64.b64encode(raw).decode('ascii')}"
    except Exception:
        pass
    return None


def _search_commons_photo(q, headers):
    if not q:
        return None
    try:
        url = (
            'https://commons.wikimedia.org/w/api.php?action=query&generator=search'
            '&gsrnamespace=6&gsrsearch=' + urllib.parse.quote(q.strip()) +
            '&gsrlimit=8&prop=imageinfo&iiprop=url|mime|size&iiurlwidth=800&format=json'
        )
        with urllib.request.urlopen(urllib.request.Request(url, headers=headers), timeout=8) as r:
            data = json.loads(r.read().decode('utf-8'))
        pages = (data.get('query') or {}).get('pages') or {}
        bad_words = ('map', 'flag', 'logo', 'icon', 'diagram', 'coat_of_arms', 'locator', 'signature', 'seal')
        for p in sorted(pages.values(), key=lambda x: x.get('index', 999)):
            title = (p.get('title') or '').lower()
            info = (p.get('imageinfo') or [{}])[0]
            mime = info.get('mime', '')
            w = info.get('width', 0)
            if mime in ('image/jpeg', 'image/png', 'image/webp') and w >= 400 and not any(b in title for b in bad_words):
                return info.get('thumburl') or info.get('url')
    except Exception:
        pass
    return None


def fetch_wikimedia_image(topic, raw_query=''):
    if not topic and not raw_query:
        return None
    headers = {'User-Agent': 'KalaSmriti/1.0 (Karnataka Heritage Archive)'}

    # 1. Prefer Wikimedia Commons subject photo search (avoids generic state/city thumbnails)
    for candidate in (topic, raw_query):
        if candidate:
            img = _search_commons_photo(candidate, headers)
            if img:
                return img

    # 2. Fallback to Wikipedia direct summary / search (skipping generic state pages unless asked)
    generic_pages = {'karnataka', 'india', 'south india', 'history of karnataka'}
    raw_lower = (raw_query or '').strip().lower()
    for candidate in (topic, raw_query):
        if not candidate:
            continue
        try:
            q = urllib.parse.quote(candidate.strip().replace(' ', '_'))
            req = urllib.request.Request(f'https://en.wikipedia.org/api/rest_v1/page/summary/{q}', headers=headers)
            with urllib.request.urlopen(req, timeout=8) as r:
                d = json.loads(r.read().decode('utf-8'))
                if (d.get('title') or '').lower() in generic_pages and raw_lower not in generic_pages:
                    continue
                img = (d.get('thumbnail') or {}).get('source') or (d.get('originalimage') or {}).get('source')
                if img:
                    return img
        except Exception:
            pass

    try:
        sr = urllib.parse.quote((topic or raw_query).strip())
        s_url = f'https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch={sr}&utf8=&format=json'
        with urllib.request.urlopen(urllib.request.Request(s_url, headers=headers), timeout=8) as r:
            s_data = json.loads(r.read().decode('utf-8'))
            hits = (s_data.get('query') or {}).get('search') or []
            for hit in hits[:4]:
                if hit['title'].lower() in generic_pages and raw_lower not in generic_pages:
                    continue
                title = urllib.parse.quote(hit['title'].replace(' ', '_'))
                with urllib.request.urlopen(urllib.request.Request(f'https://en.wikipedia.org/api/rest_v1/page/summary/{title}', headers=headers), timeout=8) as r2:
                    d2 = json.loads(r2.read().decode('utf-8'))
                    img = (d2.get('thumbnail') or {}).get('source') or (d2.get('originalimage') or {}).get('source')
                    if img:
                        return img
    except Exception:
        pass
    return None


def call_nano_banana_image(prompt, api_key, fallback_topic='', raw_query=''):
    # Nano Banana: try gemini-3.1-flash-image, gemini-2.5-flash-image, gemini-nano-banana-2.1
    quota_exceeded = False
    for img_model in ('gemini-3.1-flash-image', 'gemini-2.5-flash-image', 'gemini-nano-banana-2.1'):
        try:
            url = f"https://generativelanguage.googleapis.com/v1beta/models/{img_model}:generateContent?key={api_key}"
            payload = {
                "contents": [{"parts": [{"text": f"{prompt}, authentic Karnataka royal heritage, warm golden hour lighting, detailed architectural photography, no text or watermarks"}]}],
                "generationConfig": {
                    "responseModalities": ["IMAGE"]
                }
            }
            res = _post_json(url, payload, timeout=30)
            parts = res.get("candidates", [{}])[0].get("content", {}).get("parts", [])
            for part in parts:
                inline = part.get("inlineData") or part.get("inline_data")
                if inline and inline.get("data"):
                    mime = inline.get("mimeType") or inline.get("mime_type") or "image/png"
                    return f"data:{mime};base64,{inline['data']}", False
        except urllib.error.HTTPError as e:
            if e.code == 429:
                quota_exceeded = True
            continue
        except Exception:
            continue

    # Free AI fallback: Hugging Face FLUX.1-schnell (if HF_TOKEN has credits)
    hf_img = call_hf_flux_image(prompt, get_hf_token())
    if hf_img:
        return hf_img, False

    # Watermark-free authentic photo fallback via Wikimedia Commons / Wikipedia
    wiki_img = fetch_wikimedia_image(fallback_topic or prompt, raw_query=raw_query)
    if wiki_img:
        return wiki_img, quota_exceeded
    return None, quota_exceeded


class CORSHTTPRequestHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=DIRECTORY, **kwargs)

    def end_headers(self):
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, HEAD, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', '*')
        path_lower = self.path.split('?')[0].lower()
        if path_lower.endswith(('.glb', '.gltf', '.jpg', '.jpeg', '.png', '.webp', '.mp3', '.mp4', '.woff2')):
            self.send_header('Cache-Control', 'public, max-age=86400')
        else:
            self.send_header('Cache-Control', 'no-cache, must-revalidate')
        super().end_headers()

    def _send_json(self, status_code, data):
        body = json.dumps(data).encode('utf-8')
        self.send_response(status_code)
        self.send_header('Content-Type', 'application/json; charset=utf-8')
        self.send_header('Content-Length', str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_OPTIONS(self):
        self.send_response(200, "ok")
        self.end_headers()

    def do_GET(self):
        path = self.path.split('?')[0]
        if path == '/api/lipi/status':
            has_key = bool(get_gemini_api_key())
            self._send_json(200, {
                'ok': True,
                'configured': has_key,
                'text_model': 'gemini-3.5-flash-lite',
                'image_model': 'gemini-3.1-flash-image (Nano Banana)'
            })
            return
        super().do_GET()

    def do_POST(self):
        path = self.path.split('?')[0]
        if path == '/api/lipi/config':
            try:
                length = int(self.headers.get('Content-Length', 0))
                raw = self.rfile.read(length).decode('utf-8') if length > 0 else '{}'
                body = json.loads(raw)
                new_key = (body.get('api_key') or '').strip()
            except Exception:
                self._send_json(400, {'ok': False, 'error': 'Invalid JSON'})
                return

            if not new_key or len(new_key) < 10:
                self._send_json(400, {'ok': False, 'error': 'Valid Gemini API key is required'})
                return

            env_path = os.path.join(DIRECTORY, '.env')
            lines = []
            if os.path.isfile(env_path):
                with open(env_path, 'r', encoding='utf-8') as f:
                    lines = [ln for ln in f.read().splitlines() if not ln.strip().startswith('GEMINI_API_KEY=')]
            lines.append(f'GEMINI_API_KEY={new_key}')
            with open(env_path, 'w', encoding='utf-8') as f:
                f.write('\n'.join(lines) + '\n')
            os.environ['GEMINI_API_KEY'] = new_key
            LIPI_BACKEND_CACHE.clear()
            self._send_json(200, {'ok': True, 'configured': True})
            return

        if path != '/api/lipi':
            self._send_json(404, {'ok': False, 'error': 'Not found'})
            return

        try:
            length = int(self.headers.get('Content-Length', 0))
            raw = self.rfile.read(length).decode('utf-8') if length > 0 else '{}'
            body = json.loads(raw)
        except Exception:
            self._send_json(400, {'ok': False, 'error': 'Invalid JSON'})
            return

        query = (body.get('query') or '').strip()
        history = body.get('history') or []
        if not query:
            self._send_json(400, {'ok': False, 'error': 'Query is required'})
            return

        api_key = get_gemini_api_key()
        if not api_key:
            self._send_json(200, {'ok': False, 'reason': 'missing_api_key'})
            return

        cache_key = query.lower() if not history else None
        if cache_key and cache_key in LIPI_BACKEND_CACHE:
            self._send_json(200, LIPI_BACKEND_CACHE[cache_key])
            return

        try:
            text_res = call_gemini_text(query, api_key, history)
            img_data_url = None
            image_quota_exceeded = False
            if text_res.get('needs_image') and text_res.get('image_prompt'):
                img_data_url, image_quota_exceeded = call_nano_banana_image(
                    text_res['image_prompt'],
                    api_key,
                    fallback_topic=text_res.get('image_search_query') or text_res.get('title') or query,
                    raw_query=query
                )

            payload = {
                'ok': True,
                'title': text_res.get('title', query),
                'reply': text_res.get('reply', ''),
                'image': img_data_url,
                'image_quota_exceeded': image_quota_exceeded,
                'needs_image': bool(text_res.get('needs_image')),
                'engine': 'Gemini 3.5 Flash Lite + Nano Banana'
            }
            if cache_key:
                LIPI_BACKEND_CACHE[cache_key] = payload
            self._send_json(200, payload)
        except urllib.error.HTTPError as e:
            self._send_json(502, {'ok': False, 'reason': 'gemini_http_error', 'status': e.code})
        except Exception as e:
            self._send_json(500, {'ok': False, 'reason': 'backend_error', 'detail': str(e)})

if __name__ == '__main__':
    server_address = ("", PORT)
    httpd = http.server.ThreadingHTTPServer(server_address, CORSHTTPRequestHandler)
    print(f"Serving DigitalHeritage with CORS at http://localhost:{PORT}")
    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        pass
