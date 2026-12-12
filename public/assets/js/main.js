/* ═════════════════════════════════════════════════════════════════
   KALA SMRITI • KARNATAKA DIGITAL HERITAGE SANCTUARY
   Master JavaScript Controller: Three.js 3D Map, 3D Monuments,
   Smriti AI Chatbot, Dreamy Audio, & Apple Glass Preloader
   ═════════════════════════════════════════════════════════════════ */

document.addEventListener('DOMContentLoaded', () => {

  // ══════════════════════════════════════════════════════════════
  // 1. ROYAL CRIMSON & GOLD PRELOADER (KALA SMRITI) & AUTO INTRO
  // ══════════════════════════════════════════════════════════════
  const stage = document.getElementById('stage');
  const stageTitle = document.getElementById('title');
  const fillEl = document.getElementById('fill');
  const pctEl = document.getElementById('pct');
  const pbEl = document.getElementById('pb');
  const wordEl = document.getElementById('word');
  const stopsEl = document.getElementById('stops');
  const skipBtn = document.getElementById('skipPreloaderBtn');
  let preloaderDismissed = false;
  let particleAnimFrame = null;
  let progressRaf = null;

  // Staggered letters for 'Kala Smriti'
  if (stageTitle && stageTitle.children.length === 0) {
    [...'Kala Smriti'].forEach((c, i) => {
      const s = document.createElement('span');
      s.textContent = c === ' ' ? '\u00a0' : c;
      if (c === ' ') s.className = 'sp';
      s.setAttribute('aria-hidden', 'true');
      s.style.animationDelay = (2.2 + i * 0.1) + 's';
      stageTitle.appendChild(s);
    });
  }

  // Sacred Mandala SVG geometric construction
  const NS = 'http://www.w3.org/2000/svg';
  function createSvgEl(p, t, a) {
    const e = document.createElementNS(NS, t);
    for (const k in a) e.setAttribute(k, a[k]);
    p.appendChild(e);
    return e;
  }
  const g1 = document.getElementById('m1');
  const g2 = document.getElementById('m2');
  const g3 = document.getElementById('m3');
  if (g1 && g2 && g3 && g1.children.length === 0) {
    const st = { fill: 'none', stroke: '#e9b65b', 'stroke-width': 0.6, pathLength: 1, class: 'draw' };
    createSvgEl(g1, 'circle', { ...st, r: 96 });
    createSvgEl(g1, 'circle', { ...st, r: 92, 'stroke-opacity': 0.5 });
    for (let i = 0; i < 24; i++) {
      const a = i * 15;
      createSvgEl(g1, 'circle', {
        cx: 94 * Math.cos(a * Math.PI / 180),
        cy: 94 * Math.sin(a * Math.PI / 180),
        r: 1.6,
        fill: '#f7e0a3',
        opacity: 0.9
      });
    }
    for (let i = 0; i < 16; i++) {
      const g = createSvgEl(g2, 'g', { transform: 'rotate(' + (i * 22.5) + ')' });
      createSvgEl(g, 'path', { ...st, d: 'M0-70 C9-80 9-90 0-100 C-9-90 -9-80 0-70Z', 'stroke-width': 0.8 });
    }
    createSvgEl(g2, 'circle', { ...st, r: 70, 'stroke-opacity': 0.6 });
    for (let i = 0; i < 12; i++) {
      const g = createSvgEl(g3, 'g', { transform: 'rotate(' + (i * 30) + ')' });
      createSvgEl(g, 'path', { ...st, d: 'M0-82 L5-88 0-94 -5-88Z', 'stroke-opacity': 0.85 });
      createSvgEl(g, 'path', { ...st, d: 'M0-62 Q8-70 0-80 Q-8-70 0-62Z', 'stroke-opacity': 0.55 });
    }
  }

  // Golden embers & sparks canvas animation
  const cv = document.getElementById('fx');
  if (cv) {
    const cx = cv.getContext('2d');
    let W, H, P = [];
    function resizeCanvas() {
      const d = Math.min(window.devicePixelRatio || 1, 2);
      W = cv.width = window.innerWidth * d;
      H = cv.height = window.innerHeight * d;
      cx.setTransform(1, 0, 0, 1, 0, 0);
    }
    window.addEventListener('resize', resizeCanvas);
    resizeCanvas();

    function makeParticle(init) {
      return {
        x: Math.random() * W,
        y: init ? Math.random() * H : H + 20,
        r: (Math.random() * 2.4 + 0.6) * (W / 1000 + 0.6),
        vy: Math.random() * 0.7 + 0.25,
        vx: (Math.random() - 0.5) * 0.3,
        p: Math.random() * 6.28,
        a: Math.random() * 0.7 + 0.3
      };
    }
    for (let i = 0; i < 90; i++) P.push(makeParticle(true));

    function renderParticles() {
      if (preloaderDismissed) return;
      cx.clearRect(0, 0, W, H);
      cx.globalCompositeOperation = 'lighter';
      for (const p of P) {
        p.y -= p.vy;
        p.p += 0.03;
        p.x += p.vx + Math.sin(p.p) * 0.4;
        if (p.y < -20) Object.assign(p, makeParticle(false));
        const g = cx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 5);
        const f = p.a * (0.6 + 0.4 * Math.sin(p.p * 2));
        g.addColorStop(0, 'rgba(255,226,150,' + f + ')');
        g.addColorStop(0.3, 'rgba(233,150,50,' + (f * 0.45) + ')');
        g.addColorStop(1, 'rgba(233,120,40,0)');
        cx.fillStyle = g;
        cx.beginPath();
        cx.arc(p.x, p.y, p.r * 5, 0, 6.28);
        cx.fill();
      }
      particleAnimFrame = requestAnimationFrame(renderParticles);
    }
    renderParticles();
  }

  // Heritage Diya Milestone Stops
  const stops = ['Hampi', 'Belur', 'Mysuru', 'Badami', 'Pattadakal'];
  if (stopsEl && stopsEl.children.length === 0) {
    stops.forEach((n, i) => {
      const d = document.createElement('div');
      d.className = 'stop';
      d.style.left = (i * 25) + '%';
      d.innerHTML = '<i class="diya"></i><span>' + n + '</span>';
      stopsEl.appendChild(d);
    });
  }

  const words = [
    'Awakening the stones…',
    'Lighting the lamps of Hampi…',
    'Tracing the carvings of Belur…',
    'Gathering songs of Mysuru…',
    'Unfolding the stories of Badami…',
    'Welcoming you to Kala Smriti…'
  ];

  function dismissPreloaderAndStart() {
    if (preloaderDismissed) return;
    preloaderDismissed = true;
    if (particleAnimFrame) cancelAnimationFrame(particleAnimFrame);
    if (progressRaf) cancelAnimationFrame(progressRaf);

    if (stage) {
      stage.classList.add('fade-out');
      setTimeout(() => {
        stage.style.display = 'none';
        launchAutoIntro();
      }, 800);
    } else {
      launchAutoIntro();
    }
  }

  if (skipBtn) {
    skipBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      dismissPreloaderAndStart();
    });
  }

  // Loading progress interpolation
  const duration = 4500;
  const startTime = performance.now() + 2400;
  let wordIndex = -1;

  function progressLoop(now) {
    if (preloaderDismissed) return;
    const progress = Math.min(Math.max((now - startTime) / duration, 0), 1);
    // Smooth ease-in-out
    const eased = progress < 0.5 ? 2 * progress * progress : 1 - Math.pow(-2 * progress + 2, 2) / 2;
    const pct = Math.round(eased * 100);

    if (fillEl) fillEl.style.width = pct + '%';
    if (pctEl) pctEl.textContent = pct + '%';
    if (pbEl) pbEl.setAttribute('aria-valuenow', pct);

    document.querySelectorAll('#stage .stop').forEach((s, idx) => {
      s.classList.toggle('lit', pct >= Math.max(1, idx * 25));
    });

    const wIdx = Math.min(words.length - 1, Math.floor(progress * words.length));
    if (wIdx !== wordIndex) {
      wordIndex = wIdx;
      if (wordEl) {
        wordEl.style.opacity = '0';
        wordEl.style.transform = 'translateY(6px)';
        setTimeout(() => {
          if (wordEl) {
            wordEl.textContent = words[wIdx];
            wordEl.style.opacity = '1';
            wordEl.style.transform = 'none';
          }
        }, 250);
      }
    }

    if (progress < 1) {
      progressRaf = requestAnimationFrame(progressLoop);
    } else {
      setTimeout(dismissPreloaderAndStart, 400);
    }
  }
  progressRaf = requestAnimationFrame(progressLoop);

  // ══════════════════════════════════════════════════════════════
  // 2. DREAMY AMBIENT TEMPLE FLUTE AUDIO ENGINE
  // ══════════════════════════════════════════════════════════════
  const audio = document.getElementById('heritageAudio');
  const audioToggleBtn = document.getElementById('audioToggleBtn');
  const waveBars = document.getElementById('waveBars');
  const audioStatusText = document.getElementById('audioStatusText');
  const dreamVolumeSlider = document.getElementById('dreamVolumeSlider');

  const DREAMY_VOLUME = 0.18; // Dreamy volume requested by user
  let isPlaying = false;
  let userInteracted = false;

  if (audio) {
    audio.volume = DREAMY_VOLUME;
  }

  function setAudioActive(active) {
    isPlaying = active;
    if (active) {
      if (waveBars) waveBars.classList.add('active');
      if (audio && audioStatusText) {
        audioStatusText.textContent = `Dreamy @ ${Math.round(audio.volume * 100)}%`;
      }
    } else {
      if (waveBars) waveBars.classList.remove('active');
      if (audioStatusText) audioStatusText.textContent = 'Muted / Paused';
    }
  }

  function playDreamyFlute() {
    if (!audio) return;
    audio.volume = 0.02;
    const playPromise = audio.play();
    if (playPromise !== undefined) {
      playPromise.then(() => {
        setAudioActive(true);
        let vol = 0.02;
        const ramp = setInterval(() => {
          if (vol < DREAMY_VOLUME && !audio.paused) {
            vol += 0.02;
            audio.volume = Math.min(vol, DREAMY_VOLUME);
            if (dreamVolumeSlider) dreamVolumeSlider.value = Math.round(audio.volume * 100);
          } else {
            clearInterval(ramp);
          }
        }, 120);
      }).catch(() => {
        setAudioActive(false);
      });
    }
  }

  // Attempt initial boot playback
  playDreamyFlute();

  // One-time interaction fallback if browser blocked automatic autoplay
  function unlockAudio() {
    if (userInteracted) return;
    userInteracted = true;
    if (audio && audio.paused) {
      playDreamyFlute();
    }
    window.removeEventListener('click', unlockAudio);
    window.removeEventListener('scroll', unlockAudio);
    window.removeEventListener('keydown', unlockAudio);
  }

  window.addEventListener('click', unlockAudio, { once: true });
  window.addEventListener('scroll', unlockAudio, { once: true });
  window.addEventListener('keydown', unlockAudio, { once: true });

  if (audioToggleBtn) {
    audioToggleBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (!audio) return;
      if (audio.paused) {
        audio.play().then(() => setAudioActive(true));
      } else {
        audio.pause();
        setAudioActive(false);
      }
    });
  }

  if (dreamVolumeSlider) {
    dreamVolumeSlider.addEventListener('input', (e) => {
      e.stopPropagation();
      if (!audio) return;
      const v = parseFloat(e.target.value) / 100;
      audio.volume = v;
      if (v > 0 && audio.paused) {
        audio.play().then(() => setAudioActive(true));
      } else if (v === 0) {
        setAudioActive(false);
      } else {
        if (audioStatusText) audioStatusText.textContent = `Dreamy @ ${Math.round(v * 100)}%`;
      }
    });
  }


  // ══════════════════════════════════════════════════════════════
  // 3. DAY / NIGHT (DARK/LIGHT) MODE TOGGLE
  // ══════════════════════════════════════════════════════════════
  const themeToggleBtn = document.getElementById('themeToggleBtn');
  const moonIcon = document.getElementById('moonIcon');

  function updateThemeIcon(theme) {
    if (!moonIcon) return;
    if (theme === 'dark') {
      // Golden Radiant Sun icon for Daylight switch
      moonIcon.innerHTML = `
        <circle cx="12" cy="12" r="5" stroke="#D4AF37" stroke-width="2.2" fill="none"></circle>
        <line x1="12" y1="1" x2="12" y2="3" stroke="#D4AF37" stroke-width="2.2"></line>
        <line x1="12" y1="21" x2="12" y2="23" stroke="#D4AF37" stroke-width="2.2"></line>
        <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" stroke="#D4AF37" stroke-width="2.2"></line>
        <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" stroke="#D4AF37" stroke-width="2.2"></line>
        <line x1="1" y1="12" x2="3" y2="12" stroke="#D4AF37" stroke-width="2.2"></line>
        <line x1="21" y1="12" x2="23" y2="12" stroke="#D4AF37" stroke-width="2.2"></line>
        <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" stroke="#D4AF37" stroke-width="2.2"></line>
        <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" stroke="#D4AF37" stroke-width="2.2"></line>
      `;
      if (themeToggleBtn) {
        themeToggleBtn.setAttribute('title', 'Switch to Daylight Mode (Imperial Gold)');
        themeToggleBtn.setAttribute('aria-label', 'Switch to Daylight Mode');
      }
    } else {
      // Crescent Moon icon for Night switch
      moonIcon.innerHTML = `<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" stroke="currentColor" stroke-width="2.3" fill="none"></path>`;
      if (themeToggleBtn) {
        themeToggleBtn.setAttribute('title', 'Switch to Night Mode (Bidar Bidriware)');
        themeToggleBtn.setAttribute('aria-label', 'Switch to Night Mode');
      }
    }
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    document.body.setAttribute('data-theme', theme);
    updateThemeIcon(theme);
    try {
      localStorage.setItem('karnataka_theme_preference', theme);
    } catch (err) {}
  }

  // Initialize theme from saved preference or default to light
  const initialTheme = localStorage.getItem('karnataka_theme_preference') || 'light';
  applyTheme(initialTheme);

  if (themeToggleBtn) {
    themeToggleBtn.addEventListener('click', (e) => {
      e.preventDefault();
      const current = document.documentElement.getAttribute('data-theme') || document.body.getAttribute('data-theme') || 'light';
      const nextTheme = current === 'dark' ? 'light' : 'dark';
      applyTheme(nextTheme);
    });
  }

  // ══════════════════════════════════════════════════════════════
  // 4. INTERACTIVE 3D MAP OF KARNATAKA (THREE.JS)
  // ══════════════════════════════════════════════════════════════
  const mapCanvas = document.getElementById('threeMapCanvas');
  let mapScene, mapCamera, mapRenderer, mapControls;
  let pinMeshes = [];

  const karnatakaLandmarks = [
    {
      id: 'hampi',
      title: 'Hampi (Vijayanagara)',
      desc: 'Imperial capital of Vijayanagara on the Tungabhadra river. World Heritage Site famous for stone chariots and musical pillars.',
      coords: '15.3350° N, 76.4600° E',
      tag: 'UNESCO World Heritage',
      x: 0.6, y: 0.28, z: 0.8
    },
    {
      id: 'badami',
      title: 'Badami & Pattadakal',
      desc: '6th-century rock-cut caves carved into sheer red sandstone cliffs, birth cradle of Vesara temple architecture.',
      coords: '15.9187° N, 75.6766° E',
      tag: 'Chalukya Rock-Cut',
      x: -0.4, y: 0.28, z: 1.8
    },
    {
      id: 'mysore',
      title: 'Mysore Palace & Srirangapatna',
      desc: 'Indo-Saracenic royal palace of the Wadiyar dynasty illuminated with 97,000 bulbs, cultural capital of Karnataka.',
      coords: '12.3051° N, 76.6551° E',
      tag: 'Royal Capital',
      x: 0.2, y: 0.28, z: -1.9
    },
    {
      id: 'belur',
      title: 'Belur & Halebidu (Hoysala)',
      desc: 'Star-shaped soapstone sanctuaries with intricate bracket figures, inscribed as India’s 42nd UNESCO Heritage site (2023).',
      coords: '13.1623° N, 75.8576° E',
      tag: 'UNESCO 2023',
      x: -0.7, y: 0.28, z: -0.9
    },
    {
      id: 'ghats',
      title: 'Western Ghats & Jog Falls',
      desc: 'Ancient biodiversity rainforest hotspot and India’s second-highest plunge waterfall dropping 830 feet in four cascades.',
      coords: '14.2285° N, 74.8122° E',
      tag: 'Natural Wonder',
      x: -1.7, y: 0.35, z: 0.5
    },
    {
      id: 'golgumbaz',
      title: 'Gol Gumbaz (Vijayapura)',
      desc: 'World’s second-largest unsupported dome with legendary 11-echo Whispering Gallery.',
      coords: '16.8302° N, 75.7360° E',
      tag: 'Acoustic Marvel',
      x: 0.5, y: 0.28, z: 2.8
    },
    {
      id: 'gokarna',
      title: 'Gokarna & Coastal Karavali',
      desc: 'Sacred Atmalinga shrine, serene crescent beaches, and pristine Arabian Sea coastline.',
      coords: '14.5479° N, 74.3188° E',
      tag: 'Coastal Heritage',
      x: -2.3, y: 0.22, z: 1.2
    }
  ];

  if (mapCanvas && typeof THREE !== 'undefined') {
    init3DMap();
  }

  function init3DMap() {
    const container = mapCanvas.parentElement;
    const width = container.clientWidth;
    const height = container.clientHeight || 580;

    mapScene = new THREE.Scene();
    mapScene.background = null; // transparent to let glassmorphism show

    mapCamera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    mapCamera.position.set(0, 7.5, 7.5);

    mapRenderer = new THREE.WebGLRenderer({ canvas: mapCanvas, alpha: true, antialias: true });
    mapRenderer.setSize(width, height);
    mapRenderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    if (typeof THREE.OrbitControls !== 'undefined') {
      mapControls = new THREE.OrbitControls(mapCamera, mapRenderer.domElement);
      mapControls.enableDamping = true;
      mapControls.dampingFactor = 0.05;
      mapControls.maxPolarAngle = Math.PI / 2.15; // prevent going below ground
      mapControls.minDistance = 4;
      mapControls.maxDistance = 18;
    }

    // Ambient & Directional Lights
    const ambLight = new THREE.AmbientLight(0xfff7e6, 0.95);
    mapScene.add(ambLight);

    const dirLight = new THREE.DirectionalLight(0xd4af37, 1.2);
    dirLight.position.set(6, 12, 8);
    mapScene.add(dirLight);

    const blueBackLight = new THREE.DirectionalLight(0x38a3a5, 0.6);
    blueBackLight.position.set(-8, 5, -6);
    mapScene.add(blueBackLight);

    // Karnataka stylized terrain mesh
    buildKarnatakaTerrain();

    // Add glowing coordinate pins
    buildPins();

    // Raycaster for pin interaction
    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();

    mapCanvas.addEventListener('click', (event) => {
      const rect = mapCanvas.getBoundingClientRect();
      mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(mouse, mapCamera);
      const intersects = raycaster.intersectObjects(pinMeshes, true);

      if (intersects.length > 0) {
        let hit = intersects[0].object;
        while (hit.parent && !hit.userData.landmark) {
          hit = hit.parent;
        }
        if (hit.userData.landmark) {
          updateMapInfoCard(hit.userData.landmark);
          // Gently focus camera
          focusMapTarget(hit.position.x, hit.position.z);
        }
      }
    });

    // Control buttons
    const btnReset = document.getElementById('btnResetMapCam');
    const btnHampi = document.getElementById('btnFocusHampi');
    const btnMysore = document.getElementById('btnFocusMysore');
    const btnGhats = document.getElementById('btnFocusWesternGhats');

    if (btnReset) {
      btnReset.addEventListener('click', () => {
        animateCamera(0, 7.5, 7.5, 0, 0, 0);
        updateMapInfoCard(karnatakaLandmarks[0]);
      });
    }
    if (btnHampi) {
      btnHampi.addEventListener('click', () => {
        animateCamera(0.6, 3.8, 3.8, 0.6, 0, 0.8);
        updateMapInfoCard(karnatakaLandmarks[0]);
      });
    }
    if (btnMysore) {
      btnMysore.addEventListener('click', () => {
        animateCamera(0.2, 3.8, 1.2, 0.2, 0, -1.9);
        updateMapInfoCard(karnatakaLandmarks[2]);
      });
    }
    if (btnGhats) {
      btnGhats.addEventListener('click', () => {
        animateCamera(-1.7, 4.0, 3.2, -1.7, 0, 0.5);
        updateMapInfoCard(karnatakaLandmarks[4]);
      });
    }

    // Animation Loop
    let clock = new THREE.Clock();
    function animateMap() {
      requestAnimationFrame(animateMap);
      const t = clock.getElapsedTime();

      // Pulse pin halos
      pinMeshes.forEach((pinGroup) => {
        const ring = pinGroup.getObjectByName('haloRing');
        if (ring) {
          const s = 1 + 0.2 * Math.sin(t * 3.5 + pinGroup.position.x);
          ring.scale.set(s, s, s);
        }
      });

      if (mapControls) mapControls.update();
      mapRenderer.render(mapScene, mapCamera);
    }
    animateMap();

    // Window resize
    window.addEventListener('resize', () => {
      const w = container.clientWidth;
      const h = container.clientHeight || 580;
      mapCamera.aspect = w / h;
      mapCamera.updateProjectionMatrix();
      mapRenderer.setSize(w, h);
    });
  }

  function buildKarnatakaTerrain() {
    // Stylized contoured plateau representing Karnataka's Deccan + Western Ghats + Coast
    const group = new THREE.Group();

    // Base pedestal
    const pedestalGeo = new THREE.CylinderGeometry(5.2, 5.4, 0.35, 64);
    const pedestalMat = new THREE.MeshStandardMaterial({
      color: 0x221a14,
      metalness: 0.4,
      roughness: 0.6
    });
    const pedestal = new THREE.Mesh(pedestalGeo, pedestalMat);
    pedestal.position.y = -0.2;
    group.add(pedestal);

    // Golden decorative rim
    const rimGeo = new THREE.TorusGeometry(5.22, 0.04, 16, 64);
    const rimMat = new THREE.MeshStandardMaterial({
      color: 0xd4af37,
      metalness: 0.8,
      roughness: 0.2
    });
    const rim = new THREE.Mesh(rimGeo, rimMat);
    rim.rotation.x = Math.PI / 2;
    rim.position.y = -0.02;
    group.add(rim);

    // Karnataka Relief Map using a parametric plane
    const planeGeo = new THREE.PlaneGeometry(6.5, 7.8, 48, 48);
    planeGeo.rotateX(-Math.PI / 2);

    // Apply topographical height elevations:
    // Western ridge is high (Western Ghats), Central Deccan is undulating, Coastal belt slopes to 0
    const pos = planeGeo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);

      // Karnataka rough boundary mask (wedge shape narrower in north, coastal strip in west)
      const distFromCenter = Math.sqrt(x * x * 1.2 + z * z * 0.7);
      if (distFromCenter < 3.4) {
        // Western Ghats ridge along x ~ -1.2 to -1.8
        let ghatsElev = 0;
        if (x < -0.8 && x > -2.3) {
          ghatsElev = Math.exp(-Math.pow((x + 1.4) / 0.5, 2)) * 0.55;
        }
        // Deccan plateau elevation
        let deccanElev = 0.22 + 0.08 * Math.sin(x * 2.5) * Math.cos(z * 1.8);
        pos.setY(i, ghatsElev + deccanElev);
      } else {
        pos.setY(i, -0.05);
      }
    }
    planeGeo.computeVertexNormals();

    const terrainMat = new THREE.MeshStandardMaterial({
      color: 0x485838, // lush Karnataka forest/plateau
      roughness: 0.75,
      metalness: 0.15,
      flatShading: true
    });
    const terrain = new THREE.Mesh(planeGeo, terrainMat);
    group.add(terrain);

    // Subtle golden contour grid wireframe overlay
    const wireMat = new THREE.MeshBasicMaterial({
      color: 0xd4af37,
      wireframe: true,
      transparent: true,
      opacity: 0.18
    });
    const wireMesh = new THREE.Mesh(planeGeo, wireMat);
    wireMesh.position.y = 0.005;
    group.add(wireMesh);

    mapScene.add(group);
  }

  function buildPins() {
    const pinHeadGeo = new THREE.SphereGeometry(0.12, 16, 16);
    const pinStemGeo = new THREE.CylinderGeometry(0.02, 0.02, 0.35, 8);
    const haloRingGeo = new THREE.RingGeometry(0.16, 0.24, 24);
    haloRingGeo.rotateX(-Math.PI / 2);

    const pinMat = new THREE.MeshStandardMaterial({
      color: 0xd4af37, // imperial gold
      emissive: 0xb87e28,
      emissiveIntensity: 0.5,
      metalness: 0.8,
      roughness: 0.2
    });

    const haloMat = new THREE.MeshBasicMaterial({
      color: 0xd4af37,
      transparent: true,
      opacity: 0.6,
      side: THREE.DoubleSide
    });

    karnatakaLandmarks.forEach((lm) => {
      const pinGroup = new THREE.Group();
      pinGroup.position.set(lm.x, lm.y, lm.z);
      pinGroup.userData.landmark = lm;

      // Pin stem
      const stem = new THREE.Mesh(pinStemGeo, pinMat);
      stem.position.y = 0.175;
      pinGroup.add(stem);

      // Pin head sphere
      const head = new THREE.Mesh(pinHeadGeo, pinMat);
      head.position.y = 0.35;
      pinGroup.add(head);

      // Ground pulsing halo ring
      const halo = new THREE.Mesh(haloRingGeo, haloMat.clone());
      halo.name = 'haloRing';
      halo.position.y = 0.02;
      pinGroup.add(halo);

      mapScene.add(pinGroup);
      pinMeshes.push(pinGroup);
    });
  }

  function updateMapInfoCard(lm) {
    const title = document.getElementById('map3dPinTitle');
    const desc = document.getElementById('map3dPinDesc');
    const card = document.getElementById('map3dInfoCard');

    if (title) title.textContent = lm.title;
    if (desc) desc.textContent = lm.desc;
    if (card) {
      const metaContainer = card.querySelector('.map-info-meta');
      if (metaContainer) {
        metaContainer.innerHTML = `
          <span class="meta-chip">${lm.coords}</span>
          <span class="meta-chip">${lm.tag}</span>
        `;
      }
      card.style.transform = 'scale(1.03)';
      setTimeout(() => { card.style.transform = 'scale(1)'; }, 200);
    }
  }

  function focusMapTarget(x, z) {
    animateCamera(x, 4.2, z + 3.2, x, 0, z);
  }

  function animateCamera(px, py, pz, tx, ty, tz) {
    if (!mapCamera || !mapControls) return;
    const startPos = mapCamera.position.clone();
    const startTarget = mapControls.target.clone();
    const endPos = new THREE.Vector3(px, py, pz);
    const endTarget = new THREE.Vector3(tx, ty, tz);

    let t = 0;
    const animInterval = setInterval(() => {
      t += 0.05;
      if (t >= 1) {
        mapCamera.position.copy(endPos);
        mapControls.target.copy(endTarget);
        clearInterval(animInterval);
      } else {
        const ease = 0.5 - 0.5 * Math.cos(Math.PI * t);
        mapCamera.position.lerpVectors(startPos, endPos, ease);
        mapControls.target.lerpVectors(startTarget, endTarget, ease);
      }
    }, 16);
  }


  // ══════════════════════════════════════════════════════════════
  // 5. INTERACTIVE 3D MONUMENT VIEWER (THREE.JS + ORBITCONTROLS)
  // ══════════════════════════════════════════════════════════════
  const monumentCanvas = document.getElementById('monument3DCanvas');
  let monScene, monCamera, monRenderer, monControls;
  let currentModelGroup = null;
  let monDirLight, monAmbLight, monPointLight, monFillLight;
  let isAutoRotating = true;
  let currentModelType = 'chariot';
  let currentLightMode = 'day';
  let cachedChariotGLB = null, cachedPalaceGLB = null, cachedDomeGLB = null;

  const monumentFacts = {
    chariot: {
      title: "Vittala Stone Chariot (Hampi)",
      desc: "Carved from granite in the 16th century CE during the reign of Krishnadevaraya, this magnificent shrine dedicated to Garuda once had stone wheels that rotated freely on their axles. Featured on India's ₹50 currency note."
    },
    palace: {
      title: "Amba Vilas Palace (Mysore)",
      desc: "The Indo-Saracenic royal seat of the Wadiyar dynasty designed by Henry Irwin. Crowned with marble cupolas, stained glass peacock domes, and illuminated with 97,000 golden incandescent bulbs during Dasara festivities."
    },
    dome: {
      title: "Gol Gumbaz (Vijayapura)",
      desc: "Completed in 1656 CE, this mausoleum of Mohammed Adil Shah boasts the world's second-largest unsupported dome (44m diameter). Its fabled Whispering Gallery reverberates the softest whisper up to 11 times."
    }
  };

  if (monumentCanvas && typeof THREE !== 'undefined') {
    initMonumentViewer();
  }

  function initMonumentViewer() {
    const container = monumentCanvas.parentElement;
    const width = container.clientWidth;
    const height = container.clientHeight || 560;

    monScene = new THREE.Scene();
    monScene.background = null;

    monCamera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    monCamera.position.set(0, 3.5, 7.5);

    monRenderer = new THREE.WebGLRenderer({ canvas: monumentCanvas, alpha: true, antialias: true });
    monRenderer.setSize(width, height);
    monRenderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    if (typeof THREE.sRGBEncoding !== 'undefined') {
      monRenderer.outputEncoding = THREE.sRGBEncoding;
    }
    if (typeof THREE.ACESFilmicToneMapping !== 'undefined') {
      monRenderer.toneMapping = THREE.ACESFilmicToneMapping;
      monRenderer.toneMappingExposure = 1.35;
    }

    if (typeof THREE.OrbitControls !== 'undefined') {
      monControls = new THREE.OrbitControls(monCamera, monRenderer.domElement);
      monControls.enableDamping = true;
      monControls.dampingFactor = 0.05;
      monControls.autoRotate = true;
      monControls.autoRotateSpeed = 1.2;
      monControls.minDistance = 3;
      monControls.maxDistance = 14;
    }

    // Lights
    monAmbLight = new THREE.AmbientLight(0xfff5e6, 0.9);
    monScene.add(monAmbLight);

    monDirLight = new THREE.DirectionalLight(0xffecd2, 1.4);
    monDirLight.position.set(5, 8, 5);
    monScene.add(monDirLight);

    monFillLight = new THREE.DirectionalLight(0xffffff, 0.75);
    monFillLight.position.set(-5, 6, -5);
    monScene.add(monFillLight);

    monPointLight = new THREE.PointLight(0xd4af37, 0.8, 15);
    monPointLight.position.set(-4, 4, -4);
    monScene.add(monPointLight);

    // Initial load: Vittala Stone Chariot
    loadMonumentModel('chariot');

    // Sidebar Model Selectors
    const modelBtns = document.querySelectorAll('.model-select-btn');
    modelBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        modelBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const model = btn.dataset.model;
        currentModelType = model;
        loadMonumentModel(model);
        updateMonumentFacts(model);
      });
    });

    // Lighting Mode Chips
    const lightChips = document.querySelectorAll('.light-mode-chip');
    lightChips.forEach(chip => {
      chip.addEventListener('click', () => {
        lightChips.forEach(c => c.classList.remove('active'));
        chip.classList.add('active');
        const mode = chip.dataset.light;
        currentLightMode = mode;
        applyLightingMode(mode);
      });
    });

    // Auto-Rotate Button
    const rotateBtn = document.getElementById('toggleAutoRotateBtn');
    if (rotateBtn) {
      rotateBtn.addEventListener('click', () => {
        isAutoRotating = !isAutoRotating;
        if (monControls) monControls.autoRotate = isAutoRotating;
        rotateBtn.textContent = isAutoRotating ? 'Pause ⏸' : 'Auto-Rotate ▶';
      });
    }

    // Animation Loop
    function animateMonument() {
      requestAnimationFrame(animateMonument);
      if (monControls) monControls.update();
      monRenderer.render(monScene, monCamera);
    }
    animateMonument();

    // Resize
    window.addEventListener('resize', () => {
      const w = container.clientWidth;
      const h = container.clientHeight || 560;
      monCamera.aspect = w / h;
      monCamera.updateProjectionMatrix();
      monRenderer.setSize(w, h);
    });
  }

  function updateMonumentFacts(modelKey) {
    const data = monumentFacts[modelKey];
    if (!data) return;
    const t = document.getElementById('monumentFactTitle') || document.getElementById('monFactTitle');
    const d = document.getElementById('monumentFactDesc') || document.getElementById('monFactDesc');
    if (t) t.textContent = data.title;
    if (d) d.textContent = data.desc;
  }

  function applyLightingMode(mode) {
    if (!monAmbLight || !monDirLight || !monPointLight) return;

    if (mode === 'day') {
      monAmbLight.color.setHex(0xfff8f0);
      monAmbLight.intensity = 1.35;
      monDirLight.color.setHex(0xfffaed);
      monDirLight.intensity = 2.0;
      if (monFillLight) {
        monFillLight.color.setHex(0xeef4ff);
        monFillLight.intensity = 1.1;
      }
      setMaterialMode(false);
    } else if (mode === 'night') {
      monAmbLight.color.setHex(0x1a2238);
      monAmbLight.intensity = 0.5;
      monDirLight.color.setHex(0xd4af37);
      monDirLight.intensity = 2.2;
      if (monFillLight) {
        monFillLight.color.setHex(0xffaa44);
        monFillLight.intensity = 0.8;
      }
      monPointLight.color.setHex(0xffaa22);
      monPointLight.intensity = 2.0;
      setMaterialMode(false);
    } else if (mode === 'wireframe') {
      monAmbLight.intensity = 1.5;
      if (monFillLight) monFillLight.intensity = 1.0;
      setMaterialMode(true);
    }
  }

  function setMaterialMode(isWireframe) {
    if (!currentModelGroup) return;
    currentModelGroup.traverse(child => {
      if (child.isMesh && child.material) {
        child.material.wireframe = isWireframe;
        if (isWireframe) {
          child.material.color.setHex(0xd4af37);
        } else {
          // restore appropriate stone / gold palette or original texture map
          if (child.userData.hasMap) {
            child.material.color.setHex(0xffffff);
          } else if (child.userData.origColor !== undefined) {
            child.material.color.setHex(child.userData.origColor);
          }
        }
      }
    });
  }

  function loadMonumentModel(type) {
    if (currentModelGroup) {
      monScene.remove(currentModelGroup);
    }

    currentModelGroup = new THREE.Group();
    monScene.add(currentModelGroup);

    const loaderEl = document.getElementById('monumentLoader');

    if (type === 'chariot') {
      if (cachedChariotGLB) {
        if (loaderEl) loaderEl.style.display = 'none';
        currentModelGroup.add(cachedChariotGLB);
        if (monControls) {
          monControls.target.set(0, 1.25, 0);
          monControls.update();
        }
        if (monCamera) monCamera.position.set(2.8, 2.2, 5.2);
        applyLightingMode(currentLightMode);
        return;
      }

      if (typeof THREE.GLTFLoader !== 'undefined') {
        if (loaderEl) {
          loaderEl.style.display = 'flex';
          const label = loaderEl.querySelector('.monument-loader-label');
          if (label) label.textContent = 'Loading 3D Stone Chariot (Hampi)...';
        }

        const loader = new THREE.GLTFLoader();
        loader.load(
          'assets/models/chariot.glb',
          (gltf) => {
            if (loaderEl) loaderEl.style.display = 'none';
            const model = gltf.scene;

            // Compute bounds and scale to fit scene
            const box = new THREE.Box3().setFromObject(model);
            const size = box.getSize(new THREE.Vector3());
            const maxDim = Math.max(size.x, size.y, size.z);
            const targetSize = 5.4;
            const scale = maxDim > 0 ? targetSize / maxDim : 1;
            model.scale.set(scale, scale, scale);

            // Recompute box after scaling and center on ground
            box.setFromObject(model);
            const center = box.getCenter(new THREE.Vector3());
            model.position.x = -center.x;
            model.position.y = -box.min.y; // base sits at y = 0
            model.position.z = -center.z;
            model.rotation.y = -Math.PI / 8; // attractive front-three-quarter perspective

            // Configure mesh materials & shadow properties
            model.traverse((child) => {
              if (child.isMesh) {
                child.castShadow = true;
                child.receiveShadow = true;
                if (child.material) {
                  child.material.side = THREE.DoubleSide;
                  child.userData.hasMap = !!child.material.map;
                  if (child.material.color) {
                    child.userData.origColor = child.material.color.getHex();
                  }
                }
              }
            });

            cachedChariotGLB = model;
            if (currentModelType === 'chariot') {
              currentModelGroup.add(model);
              if (monControls) {
                monControls.target.set(0, 1.25, 0);
                monControls.update();
              }
              if (monCamera) monCamera.position.set(2.8, 2.2, 5.2);
              applyLightingMode(currentLightMode);
            }
          },
          (xhr) => {
            if (loaderEl && xhr.total > 0) {
              const pct = Math.round((xhr.loaded / xhr.total) * 100);
              const label = loaderEl.querySelector('.monument-loader-label');
              if (label) label.textContent = `Loading 3D Stone Chariot... ${pct}%`;
            }
          },
          (err) => {
            console.error('Error loading chariot GLB:', err);
            if (loaderEl) loaderEl.style.display = 'none';
            buildStoneChariotModel(currentModelGroup);
            applyLightingMode(currentLightMode);
          }
        );
      } else {
        buildStoneChariotModel(currentModelGroup);
        applyLightingMode(currentLightMode);
      }
    } else if (type === 'palace') {
      if (cachedPalaceGLB) {
        if (loaderEl) loaderEl.style.display = 'none';
        currentModelGroup.add(cachedPalaceGLB);
        if (monControls) {
          monControls.target.set(0, 1.1, 0);
          monControls.update();
        }
        if (monCamera) monCamera.position.set(2.8, 2.4, 5.2);
        applyLightingMode(currentLightMode);
        return;
      }

      if (typeof THREE.GLTFLoader !== 'undefined') {
        if (loaderEl) {
          loaderEl.style.display = 'flex';
          const label = loaderEl.querySelector('.monument-loader-label');
          if (label) label.textContent = 'Loading 3D Amba Vilas Palace (Mysore)...';
        }

        const loader = new THREE.GLTFLoader();
        loader.load(
          'assets/models/mysore_palace.glb',
          (gltf) => {
            if (loaderEl) loaderEl.style.display = 'none';
            const model = gltf.scene;

            // Compute bounds and scale to fit scene
            const box = new THREE.Box3().setFromObject(model);
            const size = box.getSize(new THREE.Vector3());
            const maxDim = Math.max(size.x, size.y, size.z);
            const targetSize = 5.6;
            const scale = maxDim > 0 ? targetSize / maxDim : 1;
            model.scale.set(scale, scale, scale);

            // Recompute box after scaling and center on ground
            box.setFromObject(model);
            const center = box.getCenter(new THREE.Vector3());
            model.position.x = -center.x;
            model.position.y = -box.min.y; // base sits at y = 0
            model.position.z = -center.z;
            model.rotation.y = -Math.PI / 10; // attractive front 3/4 angle

            // Configure mesh materials & shadow properties
            model.traverse((child) => {
              if (child.isMesh) {
                child.castShadow = true;
                child.receiveShadow = true;
                if (child.material) {
                  child.material.side = THREE.DoubleSide;
                  child.userData.hasMap = !!child.material.map;
                  if (child.material.color) {
                    child.userData.origColor = child.material.color.getHex();
                  }
                }
              }
            });

            cachedPalaceGLB = model;
            if (currentModelType === 'palace') {
              currentModelGroup.add(model);
              if (monControls) {
                monControls.target.set(0, 1.1, 0);
                monControls.update();
              }
              if (monCamera) monCamera.position.set(2.8, 2.4, 5.2);
              applyLightingMode(currentLightMode);
            }
          },
          (xhr) => {
            if (loaderEl && xhr.total > 0) {
              const pct = Math.round((xhr.loaded / xhr.total) * 100);
              const label = loaderEl.querySelector('.monument-loader-label');
              if (label) label.textContent = `Loading 3D Mysore Palace... ${pct}%`;
            }
          },
          (err) => {
            console.error('Error loading palace GLB:', err);
            if (loaderEl) loaderEl.style.display = 'none';
            buildMysorePalaceModel(currentModelGroup);
            applyLightingMode(currentLightMode);
          }
        );
      } else {
        buildMysorePalaceModel(currentModelGroup);
        applyLightingMode(currentLightMode);
      }
    } else if (type === 'dome') {
      if (cachedDomeGLB) {
        if (loaderEl) loaderEl.style.display = 'none';
        currentModelGroup.add(cachedDomeGLB);
        if (monControls) {
          monControls.target.set(0, 1.45, 0);
          monControls.update();
        }
        if (monCamera) monCamera.position.set(3.2, 2.5, 6.2);
        applyLightingMode(currentLightMode);
        return;
      }

      if (typeof THREE.GLTFLoader !== 'undefined') {
        if (loaderEl) {
          loaderEl.style.display = 'flex';
          const label = loaderEl.querySelector('.monument-loader-label');
          if (label) label.textContent = 'Loading 3D Gol Gumbaz (Vijayapura)...';
        }

        const loader = new THREE.GLTFLoader();
        loader.load(
          'assets/models/gol_gumbaz.glb',
          (gltf) => {
            if (loaderEl) loaderEl.style.display = 'none';
            const model = gltf.scene;

            // Compute bounds and scale to fit scene
            const box = new THREE.Box3().setFromObject(model);
            const size = box.getSize(new THREE.Vector3());
            const maxDim = Math.max(size.x, size.y, size.z);
            const targetSize = 4.6;
            const scale = maxDim > 0 ? targetSize / maxDim : 1;
            model.scale.set(scale, scale, scale);

            // Recompute box after scaling and center on ground
            box.setFromObject(model);
            const center = box.getCenter(new THREE.Vector3());
            model.position.x = -center.x;
            model.position.y = -box.min.y; // base sits at y = 0
            model.position.z = -center.z;
            model.rotation.y = -Math.PI / 8; // aesthetic front 3/4 angle showcasing minarets & dome

            // Configure mesh materials & shadow properties
            model.traverse((child) => {
              if (child.isMesh) {
                child.castShadow = true;
                child.receiveShadow = true;
                if (child.material) {
                  child.material.side = THREE.DoubleSide;
                  child.userData.hasMap = !!child.material.map;
                  if (child.material.color) {
                    child.userData.origColor = child.material.color.getHex();
                  }
                }
              }
            });

            cachedDomeGLB = model;
            if (currentModelType === 'dome') {
              currentModelGroup.add(model);
              if (monControls) {
                monControls.target.set(0, 1.45, 0);
                monControls.update();
              }
              if (monCamera) monCamera.position.set(3.2, 2.5, 6.2);
              applyLightingMode(currentLightMode);
            }
          },
          (xhr) => {
            if (loaderEl && xhr.total > 0) {
              const pct = Math.round((xhr.loaded / xhr.total) * 100);
              const label = loaderEl.querySelector('.monument-loader-label');
              if (label) label.textContent = `Loading 3D Gol Gumbaz... ${pct}%`;
            }
          },
          (err) => {
            console.error('Error loading Gol Gumbaz GLB:', err);
            if (loaderEl) loaderEl.style.display = 'none';
            buildGolGumbazModel(currentModelGroup);
            applyLightingMode(currentLightMode);
          }
        );
      } else {
        buildGolGumbazModel(currentModelGroup);
        applyLightingMode(currentLightMode);
      }
    }
  }

  // ── 3D Procedural Model 1: Hampi Stone Chariot ──
  function buildStoneChariotModel(group) {
    const graniteMat = new THREE.MeshStandardMaterial({
      color: 0x9e8a75,
      roughness: 0.85,
      metalness: 0.1
    });
    const goldOrnamentMat = new THREE.MeshStandardMaterial({
      color: 0xd4af37,
      metalness: 0.7,
      roughness: 0.3
    });

    // 1. Plinth / Stepped Base Platform
    const plinthGeo = new THREE.BoxGeometry(3.6, 0.45, 4.4);
    const plinth = new THREE.Mesh(plinthGeo, graniteMat);
    plinth.position.y = 0.225;
    plinth.userData.origColor = 0x9e8a75;
    group.add(plinth);

    // Upper platform frieze
    const friezeGeo = new THREE.BoxGeometry(3.2, 0.3, 4.0);
    const frieze = new THREE.Mesh(friezeGeo, graniteMat);
    frieze.position.y = 0.6;
    frieze.userData.origColor = 0x9e8a75;
    group.add(frieze);

    // 2. Four Giant Stone Wheels with Spokes and Carved Hubs
    const wheelGeo = new THREE.CylinderGeometry(0.72, 0.72, 0.25, 24);
    wheelGeo.rotateZ(Math.PI / 2);
    const hubGeo = new THREE.CylinderGeometry(0.25, 0.25, 0.35, 16);
    hubGeo.rotateZ(Math.PI / 2);

    const wheelOffsets = [
      { x: -1.8, z: 1.3 },
      { x: 1.8, z: 1.3 },
      { x: -1.8, z: -1.3 },
      { x: 1.8, z: -1.3 }
    ];

    wheelOffsets.forEach(pos => {
      const wheel = new THREE.Mesh(wheelGeo, graniteMat);
      wheel.position.set(pos.x, 0.72, pos.z);
      wheel.userData.origColor = 0x9e8a75;
      group.add(wheel);

      const hub = new THREE.Mesh(hubGeo, goldOrnamentMat);
      hub.position.set(pos.x, 0.72, pos.z);
      hub.userData.origColor = 0xd4af37;
      group.add(hub);
    });

    // 3. Central Shrine Chamber
    const chamberGeo = new THREE.BoxGeometry(2.4, 1.8, 2.6);
    const chamber = new THREE.Mesh(chamberGeo, graniteMat);
    chamber.position.set(0, 1.65, -0.2);
    chamber.userData.origColor = 0x9e8a75;
    group.add(chamber);

    // 4. Dravidian Tiered Vimana / Shikhara Roof
    const roofT1Geo = new THREE.BoxGeometry(2.1, 0.45, 2.3);
    const roofT1 = new THREE.Mesh(roofT1Geo, graniteMat);
    roofT1.position.set(0, 2.75, -0.2);
    roofT1.userData.origColor = 0x9e8a75;
    group.add(roofT1);

    const roofT2Geo = new THREE.BoxGeometry(1.6, 0.45, 1.8);
    const roofT2 = new THREE.Mesh(roofT2Geo, graniteMat);
    roofT2.position.set(0, 3.2, -0.2);
    roofT2.userData.origColor = 0x9e8a75;
    group.add(roofT2);

    // Kalasa / Golden Pinnacle Finial
    const kalasaGeo = new THREE.ConeGeometry(0.3, 0.75, 16);
    const kalasa = new THREE.Mesh(kalasaGeo, goldOrnamentMat);
    kalasa.position.set(0, 3.8, -0.2);
    kalasa.userData.origColor = 0xd4af37;
    group.add(kalasa);

    // 5. Front Temple Elephants
    const eleMat = new THREE.MeshStandardMaterial({ color: 0x82705e, roughness: 0.9 });
    [-0.6, 0.6].forEach(ex => {
      const ele = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.6, 0.9), eleMat);
      ele.position.set(ex, 0.65, 1.8);
      ele.userData.origColor = 0x82705e;
      group.add(ele);
    });
  }

  // ── 3D Procedural Model 2: Mysore Palace (Amba Vilas) ──
  function buildMysorePalaceModel(group) {
    const palaceStoneMat = new THREE.MeshStandardMaterial({
      color: 0xd6c2a8,
      roughness: 0.65,
      metalness: 0.15
    });
    const goldDomeMat = new THREE.MeshStandardMaterial({
      color: 0xd4af37,
      metalness: 0.85,
      roughness: 0.2
    });
    const marbleCupolaMat = new THREE.MeshStandardMaterial({
      color: 0xeadbc8,
      roughness: 0.4
    });

    // 1. Massive Ground Plinth
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.35, 3.0), palaceStoneMat);
    plinth.position.y = 0.175;
    plinth.userData.origColor = 0xd6c2a8;
    group.add(plinth);

    // 2. Palace Main Façade Body (3-level wings)
    const mainBody = new THREE.Mesh(new THREE.BoxGeometry(4.6, 1.4, 2.2), palaceStoneMat);
    mainBody.position.y = 1.05;
    mainBody.userData.origColor = 0xd6c2a8;
    group.add(mainBody);

    // 3. Central Tower Structure
    const centralTower = new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.5, 1.8), palaceStoneMat);
    centralTower.position.y = 2.45;
    centralTower.userData.origColor = 0xd6c2a8;
    group.add(centralTower);

    // Central Grand Golden Dome
    const domeGeo = new THREE.SphereGeometry(0.85, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2);
    const mainDome = new THREE.Mesh(domeGeo, goldDomeMat);
    mainDome.position.y = 3.2;
    mainDome.userData.origColor = 0xd4af37;
    group.add(mainDome);

    // Golden Spire on top of dome
    const spireGeo = new THREE.CylinderGeometry(0.04, 0.12, 0.9, 16);
    const spire = new THREE.Mesh(spireGeo, goldDomeMat);
    spire.position.y = 4.15;
    spire.userData.origColor = 0xd4af37;
    group.add(spire);

    // 4. Four Corner Turrets with Pink/Marble Cupolas
    const turretOffsets = [
      { x: -2.2, z: 1.0 },
      { x: 2.2, z: 1.0 },
      { x: -2.2, z: -1.0 },
      { x: 2.2, z: -1.0 }
    ];

    turretOffsets.forEach(pos => {
      const turretCol = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 2.2, 16), palaceStoneMat);
      turretCol.position.set(pos.x, 1.3, pos.z);
      turretCol.userData.origColor = 0xd6c2a8;
      group.add(turretCol);

      const cupola = new THREE.Mesh(new THREE.SphereGeometry(0.38, 16, 16, 0, Math.PI * 2, 0, Math.PI / 2), marbleCupolaMat);
      cupola.position.set(pos.x, 2.4, pos.z);
      cupola.userData.origColor = 0xeadbc8;
      group.add(cupola);

      const turretSpire = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.4, 8), goldDomeMat);
      turretSpire.position.set(pos.x, 2.8, pos.z);
      turretSpire.userData.origColor = 0xd4af37;
      group.add(turretSpire);
    });
  }

  // ── 3D Procedural Model 3: Gol Gumbaz (Bijapur) ──
  function buildGolGumbazModel(group) {
    const basaltMat = new THREE.MeshStandardMaterial({
      color: 0x5a544d,
      roughness: 0.8,
      metalness: 0.2
    });
    const domeMat = new THREE.MeshStandardMaterial({
      color: 0x8a7f72,
      roughness: 0.6,
      metalness: 0.25
    });
    const goldLotusMat = new THREE.MeshStandardMaterial({
      color: 0xd4af37,
      roughness: 0.3,
      metalness: 0.7
    });

    // 1. Massive Square Foundation
    const foundation = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.4, 4.4), basaltMat);
    foundation.position.y = 0.2;
    foundation.userData.origColor = 0x5a544d;
    group.add(foundation);

    // 2. Huge Cubical Mausoleum Hall
    const mainCube = new THREE.Mesh(new THREE.BoxGeometry(3.6, 2.4, 3.6), basaltMat);
    mainCube.position.y = 1.6;
    mainCube.userData.origColor = 0x5a544d;
    group.add(mainCube);

    // 3. Whispering Gallery Circular Drum
    const drum = new THREE.Mesh(new THREE.CylinderGeometry(1.65, 1.65, 0.5, 32), basaltMat);
    drum.position.y = 3.0;
    drum.userData.origColor = 0x5a544d;
    group.add(drum);

    // 4. World's 2nd Largest Unsupported Hemispherical Dome
    const domeGeo = new THREE.SphereGeometry(1.68, 36, 24, 0, Math.PI * 2, 0, Math.PI / 2);
    const dome = new THREE.Mesh(domeGeo, domeMat);
    dome.position.y = 3.25;
    dome.userData.origColor = 0x8a7f72;
    group.add(dome);

    // Lotus petal crown & Crescent Finial
    const lotusCrown = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.35, 0.25, 16), goldLotusMat);
    lotusCrown.position.y = 4.95;
    lotusCrown.userData.origColor = 0xd4af37;
    group.add(lotusCrown);

    const finialSpire = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.6, 12), goldLotusMat);
    finialSpire.position.y = 5.35;
    finialSpire.userData.origColor = 0xd4af37;
    group.add(finialSpire);

    // 5. Four Seven-Story Octagonal Minarets
    const minaretOffsets = [
      { x: -1.85, z: -1.85 },
      { x: 1.85, z: -1.85 },
      { x: -1.85, z: 1.85 },
      { x: 1.85, z: 1.85 }
    ];

    minaretOffsets.forEach(pos => {
      const minCol = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.38, 3.8, 8), basaltMat);
      minCol.position.set(pos.x, 2.1, pos.z);
      minCol.userData.origColor = 0x5a544d;
      group.add(minCol);

      // Minaret Small Dome Top
      const minDome = new THREE.Mesh(new THREE.SphereGeometry(0.34, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2), domeMat);
      minDome.position.set(pos.x, 4.0, pos.z);
      minDome.userData.origColor = 0x8a7f72;
      group.add(minDome);
    });
  }


  // ══════════════════════════════════════════════════════════════
  // 6. AI CHATBOT ENGINE: IN-BUILT GOOGLE & GEMINI HERITAGE INTELLIGENCE
  // ══════════════════════════════════════════════════════════════
  const standingTrigger = document.getElementById('lipiStandingTrigger');
  const speechBubble = document.getElementById('lipiSpeechBubble');
  const chatbotTrigger = document.getElementById('chatbotToggleTrigger');
  const chatbotWindow = document.getElementById('chatbotGlassWindow');
  const chatbotCloseBtn = document.getElementById('chatbotCloseBtn');
  const chatbotForm = document.getElementById('chatbotForm');
  const chatInput = document.getElementById('chatUserInput');
  const chatFeed = document.getElementById('chatbotMessagesFeed');
  const suggestionChips = document.querySelectorAll('.suggest-chip');
  const searchTriggerBtn = document.getElementById('searchTriggerBtn');

  function toggleLipiChat() {
    if (!chatbotWindow) return;
    chatbotWindow.classList.toggle('open');
    if (chatbotWindow.classList.contains('open')) {
      chatInput?.focus();
    }
  }

  if (standingTrigger) {
    standingTrigger.addEventListener('click', toggleLipiChat);
  }
  if (speechBubble) {
    speechBubble.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleLipiChat();
    });
  }
  if (chatbotTrigger) {
    chatbotTrigger.addEventListener('click', (e) => {
      e.preventDefault();
      toggleLipiChat();
    });
  }
  if (searchTriggerBtn) {
    searchTriggerBtn.addEventListener('click', (e) => {
      e.preventDefault();
      if (!chatbotWindow.classList.contains('open')) {
        chatbotWindow.classList.add('open');
      }
      setTimeout(() => chatInput?.focus(), 200);
    });
  }
  if (chatbotCloseBtn) {
    chatbotCloseBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      chatbotWindow.classList.remove('open');
    });
  }

  // ══════════════════════════════════════════════════════════════
  // KANNADA VARNAMALE RADIATING AURA REMOVED PER USER REQUEST
  // Clean Lipi presentation without character particle distractions
  // ══════════════════════════════════════════════════════════════
  const varnamaleContainer = document.getElementById('lipiVarnamaleContainer');
  if (varnamaleContainer) {
    varnamaleContainer.innerHTML = '';
  }

  // Quick Suggestion Chips
  suggestionChips.forEach((chip) => {
    chip.addEventListener('click', () => {
      const prompt = chip.dataset.prompt;
      if (prompt) {
        handleChatSubmission(prompt);
      }
    });
  });

  if (chatbotForm) {
    chatbotForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const text = chatInput?.value?.trim();
      if (text) {
        handleChatSubmission(text);
        if (chatInput) chatInput.value = '';
      }
    });
  }

  // ── Autonomous In-Built Google & Heritage Search Engine ──
  async function performAutonomousHeritageSearch(rawQuery) {
    try {
      const clean = rawQuery.replace(/who|what|where|tell|me|about|history|of|is|the|please|explain|can|you/gi, '').trim();
      const searchTerm = clean.length > 2 ? clean : rawQuery;
      const queryParam = encodeURIComponent(searchTerm.toLowerCase().includes('karnataka') ? searchTerm : `${searchTerm} Karnataka`);

      // 1. Live Wikipedia / Heritage Knowledge Graph API with CORS support
      const searchUrl = `https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${queryParam}&format=json&origin=*`;
      const searchRes = await fetch(searchUrl);
      if (searchRes.ok) {
        const searchData = await searchRes.json();
        const results = searchData.query?.search;
        if (results && results.length > 0) {
          const topTitle = results[0].title;
          const summaryUrl = `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(topTitle)}`;
          const summaryRes = await fetch(summaryUrl);
          if (summaryRes.ok) {
            const sumData = await summaryRes.json();
            if (sumData.extract && !sumData.title.includes('Not found')) {
              return {
                title: sumData.title,
                extract: sumData.extract,
                thumbnail: sumData.thumbnail?.source
              };
            }
          }
        }
      }
    } catch (err) {
      console.warn('Autonomous live search lookup error:', err);
    }
    return null;
  }

  // ── Chat Submission Orchestrator ──
  async function handleChatSubmission(userText) {
    appendChatMessage('user', userText);

    // Show typing bubble with Lipi avatar
    const typingBubble = document.createElement('div');
    typingBubble.className = 'chat-bubble bot';
    typingBubble.id = 'botTypingBubble';
    typingBubble.innerHTML = `
      <div class="bot-bubble-header">
        <img src="assets/images/lipi_avatar.png?v=3" alt="Lipi AI" class="inline-bot-avatar" />
        <span class="bot-name-label">Lipi AI • ಲಿಪಿ</span>
      </div>
      <em>Lipi is consulting ancient inscriptions &amp; in-built Google heritage archives... ✦</em>
    `;
    chatFeed.appendChild(typingBubble);
    chatFeed.scrollTop = chatFeed.scrollHeight;

    // Check built-in preset first
    const presetAnswer = generateLipiAIResponse(userText);
    const isGenericFallback = presetAnswer.includes('Karnataka Living Heritage Insight') || presetAnswer.includes('over two millennia of unbroken');

    if (!isGenericFallback) {
      setTimeout(() => {
        const typingEl = document.getElementById('botTypingBubble');
        if (typingEl) typingEl.remove();
        const finalHtml = `${presetAnswer}${renderAttributionPill(userText)}`;
        appendChatMessage('bot', finalHtml);
      }, 500);
      return;
    }

    // Automatically search live Google & heritage archives in background
    try {
      const searchResult = await performAutonomousHeritageSearch(userText);
      const typingEl = document.getElementById('botTypingBubble');
      if (typingEl) typingEl.remove();

      if (searchResult && searchResult.extract) {
        const synthesizedHtml = `<strong>${searchResult.title} • Karnataka Heritage</strong><br />
          ${searchResult.extract}<br /><br />
          <em>Historical Insight:</em> As recorded in Karnataka's epigraphical and architectural archives, ${searchResult.title} stands as a significant testament to the cultural wealth and living history of the region.${renderAttributionPill(userText)}`;
        appendChatMessage('bot', synthesizedHtml);
      } else {
        const finalHtml = `${presetAnswer}${renderAttributionPill(userText)}`;
        appendChatMessage('bot', finalHtml);
      }
    } catch (e) {
      const typingEl = document.getElementById('botTypingBubble');
      if (typingEl) typingEl.remove();
      appendChatMessage('bot', `${presetAnswer}${renderAttributionPill(userText)}`);
    }
  }

  function renderAttributionPill(query) {
    const clean = encodeURIComponent(query.toLowerCase().includes('karnataka') ? query : `${query} Karnataka heritage`);
    return `
      <div style="margin-top: 0.65rem; padding-top: 0.5rem; border-top: 1px dashed var(--border-subtle); font-size: 0.72rem; color: var(--accent-primary); display: flex; align-items: center; justify-content: space-between;">
        <span>✦ In-built Heritage AI &amp; Google Archives</span>
        <a href="https://www.google.com/search?q=${clean}" target="_blank" rel="noopener" style="color: var(--accent-primary); text-decoration: underline; font-weight: 600;">Google Results ↗</a>
      </div>
    `;
  }

  function appendChatMessage(sender, content) {
    if (!chatFeed) return;
    const bubble = document.createElement('div');
    bubble.className = `chat-bubble ${sender}`;
    if (sender === 'bot') {
      bubble.innerHTML = `
        <div class="bot-bubble-header">
          <img src="assets/images/lipi_avatar.png?v=3" alt="Lipi AI" class="inline-bot-avatar" />
          <span class="bot-name-label">Lipi AI • ಲಿಪಿ</span>
        </div>
        <div>${content}</div>
      `;
    } else {
      bubble.innerHTML = content;
    }
    chatFeed.appendChild(bubble);
    chatFeed.scrollTop = chatFeed.scrollHeight;
  }

  // Comprehensive Knowledge Engine (Karnataka Heritage & Architecture)
  function generateLipiAIResponse(q) {
    const query = q.toLowerCase();

    if (query.includes('who are you') || query.includes('your name') || query.includes('lipi') || query.includes('what are you')) {
      return `<strong>Namaskara! I am Lipi (ಲಿಪಿ) 🙏</strong><br />
        I am your intelligent cultural guide for Karnataka, crowned with the royal Mysore Peta and draped in sacred Mysore silk. 'Lipi' signifies script, writing, and timeless stone inscriptions — honoring over 2,000 years of Kannada epigraphy from the 450 CE Halmidi inscription to Vijayanagara copper plates. I have built-in Google and Gemini heritage intelligence to answer your questions with historical precision!`;
    }

    if (query.includes('stone chariot') || query.includes('vittala') || query.includes('hampi')) {
      return `<strong>Hampi &amp; the Vittala Stone Chariot (ಹಂಪಿ ವಿಜಯನಗರ)</strong><br />
        The world-famous Stone Chariot is located in the Vittala Temple complex at Hampi (UNESCO World Heritage Site), Vijayanagara. Carved out of granite in the 16th century under Emperor Krishnadevaraya, it is actually a dedicated shrine to Garuda, the vahana of Lord Vishnu. The chariot features stone wheels that once rotated freely and miniature stone elephants flanking the entrance.<br /><br />
        <strong>Dynasty:</strong> Vijayanagara Empire (1336–1646 CE)<br />
        <strong>Architectural Style:</strong> Vijayanagara Dravidian architecture featuring musical monolithic pillars in the Ranga Mandapa.`;
    }

    if (query.includes('belur') || query.includes('chennakeshava') || query.includes('halebidu') || query.includes('hoysala')) {
      return `<strong>Belur, Halebidu &amp; the Sacred Ensembles of the Hoysalas (UNESCO 2023)</strong><br />
        Built along the banks of the Yagachi River by King Vishnuvardhana in 1117 CE to commemorate his victory over the Cholas, the Chennakeshava Temple at Belur and Hoysaleshwara Temple at Halebidu represent the pinnacle of chloritic schist (soapstone) filigree carving.<br /><br />
        <strong>Signature Highlights:</strong> Star-shaped (stellate) raised plinth (Jagati), detailed Madanikas (bracket figures depicted playing instruments and dancing), intricately layered horizontal narrative friezes of charging elephants, lions, and horses where no two animals share the same posture, and perforated stone jaali lattice windows.`;
    }

    if (query.includes('gol gumbaz') || query.includes('bijapur') || query.includes('vijayapura') || query.includes('whisper')) {
      return `<strong>Gol Gumbaz &amp; the Whispering Gallery (ವಿಜಯಪುರ)</strong><br />
        Completed in 1656 CE as the mausoleum of Sultan Mohammed Adil Shah of the Adil Shahi dynasty in Vijayapura. It boasts the <em>second largest unsupported dome in the world</em> (44 meters in diameter) without a single central pillar.<br /><br />
        <strong>Acoustic Wonder:</strong> The circular 'Whispering Gallery' runs along the inner perimeter of the dome. Even the faintest whisper or tick of a wristwatch carries across 44 meters, and a single clap reverberates between 7 to 10 distinct echoes due to the parabolic curvature of the dome.`;
    }

    if (query.includes('badami') || query.includes('chalukya') || query.includes('cave')) {
      return `<strong>Badami Rock-Cut Cave Temples (ವಾತಾಪಿ ಬಾದಾಮಿ)</strong><br />
        Carved out of red sandstone cliffs overlooking the Agastya Lake between the 6th and 8th centuries CE under the Early Chalukyas (Vatapi Chalukya dynasty founded by Pulakeshin I).<br /><br />
        <strong>The 4 Caves:</strong><br />
        • <em>Cave 1:</em> Dedicated to Lord Shiva, featuring the famous 18-armed dancing Nataraja displaying 81 distinct Bharatanatyam mudras.<br />
        • <em>Caves 2 &amp; 3:</em> Dedicated to Lord Vishnu, featuring magnificent reliefs of Trivikrama, Varaha, and Narasimha.<br />
        • <em>Cave 4:</em> Dedicated to Jain Tirthankaras, depicting Parshvanatha and Mahavira with intricate serenely carved canopies.`;
    }

    if (query.includes('pattadakal') || query.includes('aihole')) {
      return `<strong>Pattadakal &amp; Aihole: The Cradle of Indian Temple Architecture (UNESCO)</strong><br />
        Located along the Malaprabha River, Pattadakal served as the ceremonial coronation site for Badami Chalukyan monarchs. It is the historic melting pot where northern <em>Nagara</em> and southern <em>Dravida</em> temple architectures fused into the <em>Vesara</em> style.<br /><br />
        <strong>Key Monument:</strong> Virupaksha Temple, commissioned around 740 CE by Queen Lokamahadevi to celebrate King Vikramaditya II's victory over the Pallavas. Nearby Aihole houses over 120 stone temples, including the iconic apsidal Durga Temple.`;
    }

    if (query.includes('mysore palace') || query.includes('mysuru') || query.includes('wadiyar') || query.includes('dasara')) {
      return `<strong>Amba Vilas Palace (Mysore Palace) &amp; the Wadiyar Legacy</strong><br />
        Designed by British architect Henry Irwin in the Indo-Saracenic revival style and completed in 1912 after the old wooden palace burned during a royal wedding in 1897. It served as the seat of the Kingdom of Mysore under the Wadiyar dynasty.<br /><br />
        <strong>Key Features:</strong> Three-story stone palace with marble domes, stained glass peacock ceilings manufactured in Glasgow, ornate rosewood doors inlaid with ivory, and the legendary Golden Throne (Chinnada Simhasana) assembled during Mysore Dasara. Illuminated by nearly 100,000 electric bulbs on Sundays and festive nights!`;
    }

    if (query.includes('shravanabelagola') || query.includes('gommateshwara') || query.includes('bahubali')) {
      return `<strong>Shravanabelagola &amp; the Monolithic Gommateshwara</strong><br />
        Carved out of a single granite outcrop atop Vindhyagiri Hill in 981 CE by Chavundaraya, military commander of the Western Ganga Dynasty. Standing at 57 feet (17.5 meters), it is one of the world's largest free-standing monolithic statues, dedicated to the Jain Tirthankara Bahubali.<br /><br />
        <strong>Mahamastakabhisheka:</strong> Every 12 years, millions gather as the colossal monolith is bathed in sacred water, milk, sugarcane juice, saffron paste, sandalwood, turmeric, and vermilion.`;
    }

    if (query.includes('bidar') || query.includes('bahmani') || query.includes('bidriware')) {
      return `<strong>Bidar Fort &amp; Mahmud Gawan Madrasa (ಬೀದರ್)</strong><br />
        Perched on the edge of the Deccan plateau, Bidar was transformed by Ahmad Shah Wali Bahmani in 1427 CE into the capital of the Bahmani Sultanate. Features 5.5 kilometers of triple-moated ramparts carved out of solid laterite rock.<br /><br />
        <strong>Bidriware Art:</strong> Bidar is world-famous for <em>Bidriware</em> (GI-tagged metal handicraft), crafted from an alloy of zinc and copper inlaid with pure silver wire and blackened using unique soil collected from the unlit depths of Bidar Fort.`;
    }

    if (query.includes('jog falls') || query.includes('sharavathi') || query.includes('waterfall')) {
      return `<strong>Jog Falls (Gerosoppa Falls - ಜೋಗ ಜಲಪಾತ)</strong><br />
        Formed by the Sharavathi River cascading down a sheer 253-meter (830 ft) drop in Sagara, Shimoga district. It is the second-highest plunge waterfall in India and splits into four distinct seasonal cascades: <em>Raja</em> (unbroken torrent), <em>Roarer</em> (violent chute), <em>Rocket</em> (high-speed jets), and <em>Rani</em> (gentle spray of mist). Best visited between August and November!`;
    }

    if (query.includes('food') || query.includes('cuisine') || query.includes('eat') || query.includes('pak') || query.includes('dosa')) {
      return `<strong>Karnataka Culinary Heritage &amp; Royal Flavors 🌿</strong><br />
        Karnataka's gastronomy spans centuries of royal palaces and agrarian traditions:<br />
        • <strong>Mysore Pak:</strong> Created in 1935 in the royal kitchens of Mysore Palace by master chef Kakasura Madappa using pure ghee, gram flour, and sugar syrup.<br />
        • <strong>Bisi Bele Bath:</strong> Originated in the Wadiyar court — spicy rice cooked with lentils, vegetables, nutmeg, and aromatic spices.<br />
        • <strong>Neer Dosa &amp; Kori Rotti:</strong> Coastal Karnataka (Tulu Nadu) staples made from delicate rice batter.<br />
        • <strong>Dharwad Peda:</strong> North Karnataka sweet confection invented by the Thakur family in the early 19th century.<br />
        • <strong>Jolada Rotti Oota:</strong> Traditional sorghum flatbread served with stuffed brinjal (Ennegai) and shenga chutney.`;
    }

    if (query.includes('yakshagana') || query.includes('dance') || query.includes('art') || query.includes('culture')) {
      return `<strong>Yakshagana (ಯಕ್ಷಗಾನ) — The Celestial Theater</strong><br />
        An ancient traditional theater form from Coastal and Malenadu regions of Karnataka dating back over 500 years. Combines heavy dance, operatic music (Himmela - Chande and Maddale drums), vibrant mythological costumes, elaborate facial makeup, and high-energy unscripted dialogues (Mummela) depicting episodes from the Ramayana, Mahabharata, and Puranas.`;
    }

    if (query.includes('trip') || query.includes('itinerary') || query.includes('plan') || query.includes('tour')) {
      return `<strong>Recommended 3-Day Karnataka Heritage Odyssey 🗺️</strong><br />
        <strong>Day 1 — Royal Splendor of Mysore:</strong> Morning exploration of Mysore Palace, lunch savoring authentic Mysore Masala Dosa, afternoon at Somnathapura Keshava Temple, sunset at Chamundi Hill.<br />
        <strong>Day 2 — Hoysala Architectural Wonders:</strong> Travel to Hassan; marvel at Belur Chennakeshava Temple and Halebidu Hoysaleshwara Temple. Marvel at intricate soapstone Madanikas.<br />
        <strong>Day 3 — Jain Pilgrimage &amp; Inscriptions:</strong> Visit Shravanabelagola to climb Vindhyagiri and behold the 57-foot Gommateshwara monolith, followed by historical Halmidi inscription memorial.`;
    }

    // Smart default prompt
    return `<strong>Karnataka Living Heritage Insight 🙏</strong><br />
      Karnataka holds over two millennia of unbroken historical continuity, spanning the early Kadambas of Banavasi (4th century CE), the Western Gangas, Badami Chalukyas, Rashtrakutas of Manyakheta, Kalyana Chalukyas, Hoysalas, Vijayanagara Empire, and the Wadiyars of Mysore.<br /><br />
      You can ask me about specific temples (Hampi, Belur, Pattadakal, Badami, Halebidu), royal palaces, Kannada inscriptions (Halmidi, Badami), UNESCO world heritage sites, local cuisines, or festivals!`;
  }
// ══════════════════════════════════════════════════════════════
  // 7. VIDEO INTRO MODAL PLAYER & AUTO-PLAY
  // ══════════════════════════════════════════════════════════════
  const watchIntroBtn = document.getElementById('watchIntroBtn');
  const videoModalOverlay = document.getElementById('videoModalOverlay');
  const videoModalDismissBtn = document.getElementById('videoModalDismissBtn');
  const skipIntroBtn = document.getElementById('skipIntroBtn');
  const introVideo = document.getElementById('introVideoPlayer');

  function launchAutoIntro() {
    // 1. Automatically start the dreamy temple flute song
    playDreamyFlute();

    // 2. Open and play the cinematic intro video
    if (videoModalOverlay && introVideo) {
      videoModalOverlay.classList.add('active');
      introVideo.currentTime = 0;
      const playPromise = introVideo.play();
      if (playPromise !== undefined) {
        playPromise.catch(() => {
          // If browser restricts unmuted video autoplay before first gesture,
          // play with mute to ensure the video visual plays, and unmute on user tap
          introVideo.muted = true;
          introVideo.play().catch(() => {});
        });
      }

      // Automatically transition to the sanctuary when the 10-second intro finishes
      introVideo.onended = () => {
        closeVideoModal();
      };
    }
  }

  function closeVideoModal() {
    if (videoModalOverlay) videoModalOverlay.classList.remove('active');
    if (introVideo) {
      introVideo.pause();
    }
    // Ensure the dreamy temple flute keeps playing
    if (audio && audio.paused) {
      playDreamyFlute();
    }
  }

  if (watchIntroBtn) {
    watchIntroBtn.addEventListener('click', () => {
      if (videoModalOverlay && introVideo) {
        videoModalOverlay.classList.add('active');
        introVideo.currentTime = 0;
        introVideo.muted = false;
        introVideo.play().catch(() => {});
      }
    });
  }

  if (videoModalDismissBtn) {
    videoModalDismissBtn.addEventListener('click', closeVideoModal);
  }

  if (skipIntroBtn) {
    skipIntroBtn.addEventListener('click', closeVideoModal);
  }

  if (videoModalOverlay) {
    videoModalOverlay.addEventListener('click', (e) => {
      if (e.target === videoModalOverlay) closeVideoModal();
    });
  }


  // ══════════════════════════════════════════════════════════════
  // 8. REGIONAL MAP & DISTRICT EXPLORER SHOWCASE
  // ══════════════════════════════════════════════════════════════
  const regionalDatabase = {
    karavali: {
      title: "Coastal Karavali • Tulu Nadu & Arabian Sea",
      districts: "📍 Dakshina Kannada, Udupi, Uttara Kannada (320 km coastline)",
      narrative: "Stretching between the azure waters of the Arabian Sea and the sheer wall of the Western Ghats. Ancient land of Sage Parashurama, celebrated for all-night open-air Yakshagana musical theatre, thrilling Kambala slush-field buffalo sprints, coastal temple towns of Murudeshwar and Gokarna, and mouth-watering Ghee Roast seafood delicacies.",
      highlights: [
        { title: "Yakshagana Dance-Drama", desc: "Mythological folk theatre with towering Mundasu headgear & Chande drums." },
        { title: "Kambala Buffalo Races", desc: "High-octane slush-field sprint of trained buffalo pairs across Tulu Nadu." },
        { title: "Gokarna & Murudeshwar", desc: "Sacred Atmalinga shrine & the world's 2nd tallest Arabian Sea Shiva statue." },
        { title: "Udupi Krishna Temple", desc: "13th-century Dvaita monastery founded by Sri Madhvacharya with Kanakana Kindi." }
      ],
      img: "https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?w=800&q=80&fit=crop"
    },
    malnad: {
      title: "Malnad Rainforests • The Sahyadri Heartland",
      districts: "📍 Kodagu, Chikkamagaluru, Shivamogga, Hassan",
      narrative: "A global biodiversity hotspot older than the Himalayas, cloaked in emerald arabica coffee plantations, sacred community-conserved forests (Devarakadus), and thunderous plunge waterfalls. Birthplace of the holy Cauvery and Tunga rivers, and home to the martial traditions of the Kodava community.",
      highlights: [
        { title: "Jog Falls (Sharavathi)", desc: "India’s 2nd highest plunge waterfall leaping 830 feet in Raja, Roarer, Rocket & Rani." },
        { title: "Talacauvery & Brahmagiri", desc: "Revered origin spring of River Cauvery nestled at 1,276m in misty heights." },
        { title: "Agumbe Rainforest", desc: "Cherrapunji of the South & home to world-renowned King Cobra research reserves." },
        { title: "Mullayanagiri Peak", desc: "The highest mountain summit in Karnataka (1,930m) with panoramic cloudscapes." }
      ],
      img: "https://images.unsplash.com/photo-1506461883276-594a12b11cf3?w=800&q=80&fit=crop"
    },
    bayaluseeme: {
      title: "Northern Deccan • Cradle of Mighty Empires",
      districts: "📍 Ballari, Vijayanagara, Bagalkot, Vijayapura, Bidar, Belagavi, Gadag",
      narrative: "The cradle of monumental South Indian architecture. Across the red sandstone bluffs of Badami, the 125 temple laboratories of Aihole, the UNESCO coronation shrines of Pattadakal, and the vast boulder ruins of Vijayanagara at Hampi, this region saw the rise of Pulakeshin II, Krishnadevaraya, and the Bahmani sultans.",
      highlights: [
        { title: "Hampi (Vijayanagara Ruins)", desc: "UNESCO World Heritage site with monolithic Stone Chariot and musical pillars." },
        { title: "Badami Cave Temples", desc: "6th-century rock-cut caverns carved directly into dramatic red sandstone cliffs." },
        { title: "Gol Gumbaz (Vijayapura)", desc: "World's 2nd largest unsupported dome with fabled 11-echo Whispering Gallery." },
        { title: "Bidriware & Military Forts", desc: "500-year-old silver-inlaid zinc craft and imposing Deccan sultanate ramparts." }
      ],
      img: "https://images.unsplash.com/photo-1621427642721-1f018f8e44b2?w=800&q=80&fit=crop"
    },
    mysore: {
      title: "Southern Old Mysore • Royal Splendor & Hoysala Sanctuaries",
      districts: "📍 Mysuru, Mandya, Bengaluru Urban, Chamarajanagar, Hassan, Ramanagara",
      narrative: "The sanctuary of royal refinement, pure mulberry silk, and celestial soapstone sculpture. Celebrated for the century-old Mysore Dasara festivities, the intricate star-shaped temples of Belur and Halebidu (UNESCO 2023), fragrant sandalwood oil, organic Channapatna wooden toys, and Bengaluru’s ancient Karaga ritual.",
      highlights: [
        { title: "Mysore Palace (Amba Vilas)", desc: "Illuminated with 97,000 bulbs during the royal Dasara festival." },
        { title: "Belur & Halebidu Temples", desc: "UNESCO 2023 soapstone shrines adorned with jewelry-like bracket figures." },
        { title: "Shravanabelagola Colossus", desc: "57-foot tallest free-standing monolithic stone statue of Lord Bahubali in the world." },
        { title: "Channapatna Wooden Toys", desc: "GI-tagged organic vegetable-dyed wooden lacquer toys on traditional turning lathes." }
      ],
      img: "https://images.unsplash.com/photo-1600112356916-4523bdb0654a?w=800&q=80&fit=crop"
    }
  };

  const regionMenuItems = document.querySelectorAll('.region-menu-item');
  const regionShowcaseStage = document.getElementById('regionShowcaseStage');

  function renderRegion(key) {
    const data = regionalDatabase[key];
    if (!data || !regionShowcaseStage) return;

    regionShowcaseStage.style.opacity = '0';
    setTimeout(() => {
      regionShowcaseStage.innerHTML = `
        <div class="region-content-grid">
          <div>
            <h3 class="region-display-heading">${data.title}</h3>
            <span class="region-districts-line">${data.districts}</span>
            <p class="region-narrative-text">${data.narrative}</p>
            <div class="region-highlights-cards">
              ${data.highlights.map(h => `
                <div class="highlight-mini-card">
                  <strong>${h.title}</strong>
                  <span>${h.desc}</span>
                </div>
              `).join('')}
            </div>
          </div>
          <div class="region-image-container">
            <img src="${data.img}" alt="${data.title}" loading="lazy" />
          </div>
        </div>
      `;
      regionShowcaseStage.style.opacity = '1';
    }, 180);
  }

  // Initial render
  renderRegion('karavali');

  regionMenuItems.forEach(item => {
    item.addEventListener('click', () => {
      regionMenuItems.forEach(i => i.classList.remove('active'));
      item.classList.add('active');
      renderRegion(item.dataset.reg);
    });
  });


  // ══════════════════════════════════════════════════════════════
  // 9. MONUMENTS FILTER TABS & DETAIL MODAL
  // ══════════════════════════════════════════════════════════════
  const filterBtns = document.querySelectorAll('.pill-filter-btn');
  const monumentCards = document.querySelectorAll('.monument-tilt-card');

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const filter = btn.dataset.filter;

      monumentCards.forEach(card => {
        const cat = card.dataset.category || '';
        const match = filter === 'all' || cat.includes(filter);

        if (match) {
          card.style.display = 'flex';
          setTimeout(() => {
            card.style.opacity = '1';
            card.style.transform = 'translateY(0) scale(1)';
          }, 20);
        } else {
          card.style.opacity = '0';
          card.style.transform = 'translateY(16px) scale(0.96)';
          setTimeout(() => {
            card.style.display = 'none';
          }, 250);
        }
      });
    });
  });

  const siteDetails = {
    hampi: {
      title: "Virupaksha Temple & Hampi Ruins",
      district: "Vijayanagara District",
      dynasty: "Vijayanagara Empire (7th — 16th Century CE)",
      img: "https://images.unsplash.com/photo-1621427642721-1f018f8e44b2?w=1000&q=80&fit=crop",
      overview: "Located on the banks of the sacred Tungabhadra River, Virupaksha is one of India's oldest continuously functioning temples. It was the spiritual anchor of the imperial capital of Vijayanagara ('City of Victory'). Inside the sanctum corridor, an ingenious pinhole camera aperture in the stone wall projects an inverted shadow of the soaring 50-meter eastern gopuram.",
      points: [
        "Inscribed as a UNESCO World Heritage Site in 1986.",
        "Nearby Vittala Temple features the iconic Stone Chariot (featured on India's ₹50 note) and 56 monolithic musical pillars carved from granite that resonate with musical notes when tapped.",
        "Site of the grand annual Hampi Utsav cultural carnival celebrating Karnataka's golden age."
      ]
    },
    mysore: {
      title: "Amba Vilas Palace (Mysore Palace)",
      district: "Mysuru District",
      dynasty: "Wadiyar Dynasty (Designed 1912 by Henry Irwin)",
      img: "https://images.unsplash.com/photo-1600112356916-4523bdb0654a?w=1000&q=80&fit=crop",
      overview: "The official seat of the Maharajas of Mysore, built after the old wooden palace burned down during a royal wedding in 1897. Displays magnificent Indo-Saracenic grandeur blending Hindu, Rajput, and Gothic architectural forms with a 145-foot central tower. The Marriage Pavilion with stained-glass peacock ceilings and the Ambavilasa Durbar Hall are masterworks of decorative craftsmanship.",
      points: [
        "Illuminated every Sunday evening and throughout Dasara with 97,000 incandescent bulbs.",
        "Houses the sacred 750-kg Golden Howdah carried by royal tuskers during the Dasara Jumboo Savari.",
        "Attracts over 6 million tourists annually from across the globe."
      ]
    },
    badami: {
      title: "Badami Cave Temples & Agastya Lake",
      district: "Bagalkot District",
      dynasty: "Badami Chalukyas (540 CE – 757 CE)",
      img: "https://images.unsplash.com/photo-1590050752117-238cb0fb12b1?w=1000&q=80&fit=crop",
      overview: "Carved into sheer sandstone cliffs surrounding the emerald Agastya Lake, Badami was once Vatapi, the fortified capital of Emperor Pulakeshin II. Cave 1 is dedicated to Nataraja exhibiting 81 dance postures simultaneously with 18 arms. Caves 2 and 3 honor Lord Vishnu (including stunning reliefs of Trivikrama and Varaha saving Bhudevi), and Cave 4 is an exquisite Jain shrine dedicated to Mahavira.",
      points: [
        "Considered the architectural cradle that birthed the hybrid Vesara temple style.",
        "Overlooked by northern and southern hill forts where Chalukyan granaries still stand.",
        "The serene Bhutanatha Group of temples reflects on the waters of the lake below."
      ]
    },
    belur: {
      title: "Hoysala Sacred Ensembles — Belur & Halebidu",
      district: "Hassan District",
      dynasty: "Hoysala Empire (1117 CE – 1250 CE)",
      img: "https://images.unsplash.com/photo-1570168007204-dfb528c6958f?w=1000&q=80&fit=crop",
      overview: "Commissioned by King Vishnuvardhana to commemorate military victory over the Cholas. Carved out of soft chloritic schist (soapstone) which hardens on exposure to air, allowing master sculptors Dasoja and Chavana to carve jewelry-like precision. The star-shaped (stellated) ground plans maximize perimeter for continuous horizontal friezes of war elephants, lions, horses, and celestial dancers.",
      points: [
        "Inscribed as India's 42nd UNESCO World Heritage site in September 2023.",
        "Belur features 38 exterior Madanika bracket figures, including the famous Darpana Sundari (beauty with mirror).",
        "Halebidu Hoysaleswara temple features 240+ larger-than-life wall deities and dual monolithic Nandi pavilions."
      ]
    },
    chitradurga: {
      title: "Chitradurga Fort — The Stone Fortress",
      district: "Chitradurga District",
      dynasty: "Nayakas of Chitradurga (10th — 18th Century CE)",
      img: "https://images.unsplash.com/photo-1587135941948-670b381f08ce?w=1000&q=80&fit=crop",
      overview: "Known as Kallina Kote (Stone Fortress), this impenetrable citadel spans a labyrinth of granite boulder hills. Features seven concentric encircling walls with zigzag entryways designed to thwart enemy war elephant charges. Renowned for the heroic stand of Onake Obavva, who single-handedly defended a secret boulder crevice with a wooden pestle against invading soldiers.",
      points: [
        "Features 38 gateway passages, 19 watchtowers, and 18 sacred temples.",
        "Ingenious rainwater harvesting system with interconnected rock-cut reservoirs ensuring the fort never ran dry.",
        "Preserves historic gunpowder grinding mills powered by bullocks."
      ]
    },
    golgumbaz: {
      title: "Gol Gumbaz & The Whispering Gallery",
      district: "Vijayapura (Bijapur) District",
      dynasty: "Adil Shahi Dynasty (1656 CE)",
      img: "https://images.unsplash.com/photo-1548013146-72479768bada?w=1000&q=80&fit=crop",
      overview: "The mausoleum of Mohammed Adil Shah, ruler of the Bijapur Sultanate. The massive central dome has an external diameter of 44 meters, making it one of the largest unsupported domes ever constructed in the ancient world without pillar supports. The interior perimeter features the fabled Whispering Gallery, where even a matchstick striking travels 38 meters across the dome and reverberates up to 11 times.",
      points: [
        "Four seven-story octagonal minaret towers crown each corner.",
        "Built from dark grey basalt masonry with interlocking pendentives.",
        "Represents the climax of the Deccan Islamic architectural synthesis."
      ]
    },
    shravanabelagola: {
      title: "Gommateshwara Bahubali Monolith",
      district: "Hassan District",
      dynasty: "Western Ganga Dynasty (983 CE)",
      img: "https://images.unsplash.com/photo-1582510003544-4d00b7f74220?w=1000&q=80&fit=crop",
      overview: "Perched atop the granite hill of Vindhyagiri, this 57-foot statue of Lord Bahubali is the world's tallest free-standing monolithic stone statue. Carved from a single mountain spur by Chavundaraya, military commander of King Rachamalla IV. Depicts Bahubali standing in the serene Kayotsarga meditative posture, with anthills and Madhavi creepers curling around his legs.",
      points: [
        "The Mahamastakabhisheka festival is held here once every 12 years, bathing the statue in milk, sugarcane juice, saffron, and gold coins.",
        "Chandragiri hill opposite houses ancient rock inscriptions including the memorial of Chandragupta Maurya.",
        "Voted as one of the Seven Wonders of India in national surveys."
      ]
    },
    jogfalls: {
      title: "Jog Falls & Sharavathi River Gorge",
      district: "Shivamogga District",
      dynasty: "Sharavathi Valley Biosphere",
      img: "https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?w=1000&q=80&fit=crop",
      overview: "The second-highest plunge waterfall in India, where the Sharavathi river drops 253 meters (830 ft) in a thunderous free-fall into a gorge cloaked in monsoon mist. The falls break into four distinct cascades: Raja (a dignified single sheet of water), Roarer (surging loudly through granite fissures), Rocket (plunging at bullet speed), and Rani (graceful frothy mist like a dancer).",
      points: [
        "Fed by the Linganamakki reservoir upstream.",
        "Located in the lush Western Ghats home to the endangered Lion-tailed Macaque.",
        "A 1,400-step stone stairway leads to the bottom plunge pool."
      ]
    }
  };

  const modalOverlay = document.getElementById('siteModalOverlay');
  const modalBody = document.getElementById('siteModalBody');
  const modalDismissBtn = document.getElementById('modalDismissBtn');

  function openDetailModal(key) {
    const data = siteDetails[key];
    if (!data || !modalBody) return;

    modalBody.innerHTML = `
      <div style="position:relative; height:280px; overflow:hidden; border-radius:var(--radius-card) var(--radius-card) 0 0;">
        <img src="${data.img}" alt="${data.title}" style="width:100%; height:100%; object-fit:cover;" />
        <div style="position:absolute; bottom:0; left:0; right:0; background:linear-gradient(180deg, transparent, rgba(22,16,11,0.92)); padding:1.4rem; color:#fff;">
          <span style="color:var(--accent-primary); font-size:0.8rem; font-weight:700; text-transform:uppercase; letter-spacing:0.06em;">${data.dynasty}</span>
          <h2 style="font-family:var(--font-serif); font-size:1.6rem; color:#fff; margin-top:0.2rem;">${data.title}</h2>
          <span style="font-size:0.82rem; opacity:0.85;">📍 ${data.district}</span>
        </div>
      </div>
      <div style="padding:2rem;">
        <h4 style="font-family:var(--font-serif); font-size:1.2rem; margin-bottom:0.6rem; color:var(--text-primary);">Historical Architecture & Context</h4>
        <p style="color:var(--text-secondary); line-height:1.75; font-size:0.96rem; margin-bottom:1.5rem;">${data.overview}</p>
        <h4 style="font-family:var(--font-serif); font-size:1.1rem; margin-bottom:0.6rem; color:var(--text-primary);">Key Heritage Highlights</h4>
        <ul style="list-style:none; padding:0; display:flex; flex-direction:column; gap:0.65rem;">
          ${data.points.map(pt => `
            <li style="display:flex; align-items:flex-start; gap:0.65rem; font-size:0.92rem; color:var(--text-secondary);">
              <span style="color:var(--accent-primary); font-size:1.1rem; line-height:1;">✦</span>
              <span>${pt}</span>
            </li>
          `).join('')}
        </ul>
      </div>
    `;
    if (modalOverlay) modalOverlay.classList.add('active');
  }

  document.querySelectorAll('.btn-open-detail').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      openDetailModal(btn.dataset.site);
    });
  });

  if (modalDismissBtn && modalOverlay) {
    modalDismissBtn.addEventListener('click', () => {
      modalOverlay.classList.remove('active');
    });
  }

  if (modalOverlay) {
    modalOverlay.addEventListener('click', (e) => {
      if (e.target === modalOverlay) modalOverlay.classList.remove('active');
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (modalOverlay) modalOverlay.classList.remove('active');
      if (videoModalOverlay) closeVideoModal();
      if (chatbotWindow) chatbotWindow.classList.remove('open');
    }
  });


  // ══════════════════════════════════════════════════════════════
  // 10. TRIVIA 3D FLIP CARDS
  // ══════════════════════════════════════════════════════════════
  const triviaCards = document.querySelectorAll('.trivia-flip-card');
  triviaCards.forEach(card => {
    card.addEventListener('click', () => card.classList.toggle('flipped'));
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        card.classList.toggle('flipped');
      }
    });
  });


  // ══════════════════════════════════════════════════════════════
  // 11. COMMUNITY PRESERVATION FORM SUBMISSION
  // ══════════════════════════════════════════════════════════════
  const preserveForm = document.getElementById('karnatakaPreserveForm');
  const portalSubmitBtn = document.getElementById('portalSubmitBtn');

  if (preserveForm) {
    preserveForm.addEventListener('submit', (e) => {
      e.preventDefault();

      const origText = portalSubmitBtn ? portalSubmitBtn.innerHTML : '';
      if (portalSubmitBtn) {
        portalSubmitBtn.innerHTML = `Registering to Heritage Archive...`;
        portalSubmitBtn.disabled = true;
      }

      const record = {
        name: document.getElementById('cName')?.value || '',
        email: document.getElementById('cEmail')?.value || '',
        district: document.getElementById('cDistrict')?.value || '',
        category: document.getElementById('cCategory')?.value || '',
        title: document.getElementById('cTitle')?.value || '',
        description: document.getElementById('cDescription')?.value || '',
        timestamp: new Date().toISOString()
      };

      try {
        const existing = JSON.parse(localStorage.getItem('karnataka_heritage_entries') || '[]');
        existing.push(record);
        localStorage.setItem('karnataka_heritage_entries', JSON.stringify(existing));
      } catch (err) {}

      setTimeout(() => {
        if (portalSubmitBtn) {
          portalSubmitBtn.innerHTML = `✓ Registered Successfully!`;
          portalSubmitBtn.style.background = '#476632';
        }
        preserveForm.reset();

        setTimeout(() => {
          if (portalSubmitBtn) {
            portalSubmitBtn.innerHTML = origText;
            portalSubmitBtn.style.background = '';
            portalSubmitBtn.disabled = false;
          }
        }, 3500);
      }, 900);
    });
  }


  // ══════════════════════════════════════════════════════════════
  // KALA SMRITI - FLOATING OVERLAY SCROLLBAR ENGINE
  // ══════════════════════════════════════════════════════════════
  (() => {
    const track = document.createElement('div');
    track.className = 'ks-scrollbar-track';

    const thumb = document.createElement('div');
    thumb.className = 'ks-scrollbar-thumb';

    track.appendChild(thumb);
    document.body.appendChild(track);

    let hideTimeout = null;
    let isDragging = false;
    let dragStartY = 0;
    let dragStartScrollTop = 0;
    let lastScrollTop = window.scrollY;
    let edgeSquish = 0;
    let squishRaf = null;

    function showScrollbar() {
      track.classList.add('is-visible');
      clearTimeout(hideTimeout);
      if (!isDragging) {
        hideTimeout = setTimeout(() => {
          track.classList.remove('is-visible');
        }, 850); // Fades out 850ms after scrolling stops
      }
    }

    function updateThumb() {
      const docHeight = document.documentElement.scrollHeight;
      const winHeight = window.innerHeight;
      const trackHeight = track.clientHeight;

      // Hide completely if page doesn't overflow
      if (docHeight <= winHeight) {
        track.style.display = 'none';
        return;
      }
      track.style.display = 'block';

      const scrollTop = window.scrollY;
      const maxScroll = docHeight - winHeight;
      const scrollRatio = Math.min(Math.max(scrollTop / maxScroll, 0), 1);

      // Proportional pill height
      const baseHeight = Math.max((winHeight / docHeight) * trackHeight, 40);

      // Edge compression effect when hitting top or bottom
      const delta = scrollTop - lastScrollTop;
      lastScrollTop = scrollTop;

      if ((scrollTop <= 0 && delta < 0) || (scrollTop >= maxScroll && delta > 0)) {
        edgeSquish = Math.min(edgeSquish + Math.abs(delta) * 0.25, 16);
      }

      const currentHeight = Math.max(baseHeight - edgeSquish, 24);
      const maxThumbTop = trackHeight - currentHeight;
      const thumbTop = scrollRatio * maxThumbTop;

      thumb.style.height = `${currentHeight}px`;
      thumb.style.transform = `translate3d(0, ${thumbTop}px, 0)`;

      // Smoothly recover from edge squish
      if (edgeSquish > 0.1 && !squishRaf) {
        squishRaf = requestAnimationFrame(recoverSquish);
      }
    }

    function recoverSquish() {
      edgeSquish *= 0.78;
      if (edgeSquish < 0.2) {
        edgeSquish = 0;
        squishRaf = null;
      } else {
        squishRaf = requestAnimationFrame(recoverSquish);
      }
      updateThumb();
    }

    // Listen to scroll & wheel (captures overscroll at edges)
    window.addEventListener('scroll', () => {
      updateThumb();
      showScrollbar();
    }, { passive: true });

    window.addEventListener('wheel', (e) => {
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      if ((window.scrollY <= 0 && e.deltaY < 0) || (window.scrollY >= maxScroll && e.deltaY > 0)) {
        edgeSquish = Math.min(edgeSquish + Math.abs(e.deltaY) * 0.12, 18);
        updateThumb();
      }
      showScrollbar();
    }, { passive: true });

    window.addEventListener('resize', updateThumb, { passive: true });

    // Drag-to-scroll support
    thumb.addEventListener('mousedown', (e) => {
      isDragging = true;
      dragStartY = e.clientY;
      dragStartScrollTop = window.scrollY;
      thumb.classList.add('is-dragging');
      clearTimeout(hideTimeout);
      e.preventDefault();
    });

    window.addEventListener('mousemove', (e) => {
      if (!isDragging) return;
      const docHeight = document.documentElement.scrollHeight;
      const winHeight = window.innerHeight;
      const trackHeight = track.clientHeight;
      const thumbHeight = thumb.offsetHeight;

      const scrollableTrack = trackHeight - thumbHeight;
      const maxScroll = docHeight - winHeight;
      const deltaY = e.clientY - dragStartY;

      window.scrollTo(0, dragStartScrollTop + (deltaY / scrollableTrack) * maxScroll);
    });

    window.addEventListener('mouseup', () => {
      if (!isDragging) return;
      isDragging = false;
      thumb.classList.remove('is-dragging');
      showScrollbar();
    });

    // Initial calculation
    updateThumb();
  })();

});
