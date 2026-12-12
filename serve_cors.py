import http.server
import socketserver
import mimetypes
import os
import json
import urllib.request
import urllib.error
from concurrent.futures import ThreadPoolExecutor

PORT = 8765
DIRECTORY = os.path.dirname(os.path.abspath(__file__))
LIPI_BACKEND_CACHE = {}

mimetypes.add_type('model/gltf-binary', '.glb')
mimetypes.add_type('model/gltf+json', '.gltf')
mimetypes.add_type('video/mp4', '.mp4')
mimetypes.add_type('audio/mpeg', '.mp3')


def get_gemini_api_key():
    key = os.environ.get('GEMINI_API_KEY', '').strip()
    if key:
        return key
    env_path = os.path.join(DIRECTORY, '.env')
    if os.path.isfile(env_path):
        try:
            with open(env_path, 'r', encoding='utf-8') as f:
                for line in f:
                    line = line.strip()
                    if not line or line.startswith('#'):
                        continue
                    if line.startswith('GEMINI_API_KEY='):
                        val = line.split('=', 1)[1].strip().strip('"').strip("'")
                        if val:
                            return val
        except Exception:
            pass
    return ''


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


def call_gemini_text(query, api_key):
    url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key={api_key}"
    system_instruction = (
        "You are Lipi AI, the royal cultural archivist for Kala Smriti (Karnataka Heritage). "
        "Respond concisely in 2-4 rich, historically accurate sentences using light HTML <strong> tags for key names. "
        "Return ONLY valid JSON with keys: title (short title), reply (HTML text), and image_prompt "
        "(cinematic visual description of the Karnataka heritage subject for image generation)."
    )
    payload = {
        "system_instruction": {"parts": [{"text": system_instruction}]},
        "contents": [{"role": "user", "parts": [{"text": query}]}],
        "generationConfig": {
            "responseMimeType": "application/json",
            "temperature": 0.6
        }
    }
    res = _post_json(url, payload, timeout=20)
    text = res["candidates"][0]["content"]["parts"][0]["text"]
    return json.loads(text)


def call_nano_banana_image(prompt, api_key):
    # Nano Banana: Gemini 2.5 Flash Image
    url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-image:generateContent?key={api_key}"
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
            return f"data:{mime};base64,{inline['data']}"
    return None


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
                'text_model': 'gemini-2.5-flash',
                'image_model': 'gemini-2.5-flash-image (Nano Banana)'
            })
            return
        super().do_GET()

    def do_POST(self):
        path = self.path.split('?')[0]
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
        if not query:
            self._send_json(400, {'ok': False, 'error': 'Query is required'})
            return

        api_key = get_gemini_api_key()
        if not api_key:
            self._send_json(200, {'ok': False, 'reason': 'missing_api_key'})
            return

        cache_key = query.lower()
        if cache_key in LIPI_BACKEND_CACHE:
            self._send_json(200, LIPI_BACKEND_CACHE[cache_key])
            return

        try:
            with ThreadPoolExecutor(max_workers=2) as pool:
                text_future = pool.submit(call_gemini_text, query, api_key)
                img_future = pool.submit(call_nano_banana_image, query, api_key)

                text_res = text_future.result(timeout=22)
                img_data_url = None
                try:
                    img_data_url = img_future.result(timeout=28)
                except Exception:
                    img_data_url = None

            payload = {
                'ok': True,
                'title': text_res.get('title', query),
                'reply': text_res.get('reply', ''),
                'image': img_data_url,
                'engine': 'Gemini 2.5 Flash + Nano Banana'
            }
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
