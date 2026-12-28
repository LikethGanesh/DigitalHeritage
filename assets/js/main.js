/* ═════════════════════════════════════════════════════════════════════════
   KALA SMRITI — HAMPI ROYAL HERITAGE APPLICATION ENGINE
   ═════════════════════════════════════════════════════════════════════════ */

document.addEventListener('DOMContentLoaded', () => {
  // ══════════════════════════════════════════════════════════════
  // MOBILE / NARROW-VIEWPORT NAVIGATION DRAWER
  // ══════════════════════════════════════════════════════════════
  const mobileNavToggle = document.getElementById('mobileNavToggle');
  const mobileNavDrawer = document.getElementById('mobileNavDrawer');
  const mobileNavLottie = document.getElementById('mobileNavLottie');
  let mobileMenuAnim = null;

  if (mobileNavLottie && window.lottie) {
    mobileMenuAnim = window.lottie.loadAnimation({
      container: mobileNavLottie,
      renderer: 'svg',
      loop: false,
      autoplay: false,
      path: 'assets/animations/menu_toggle.json'
    });
    mobileMenuAnim.setSpeed(1.4);
  } else if (mobileNavLottie) {
    mobileNavLottie.textContent = '☰';
  }

  function setMobileNavOpen(isOpen) {
    if (!mobileNavToggle || !mobileNavDrawer) return;
    const wasOpen = mobileNavToggle.getAttribute('aria-expanded') === 'true';
    mobileNavToggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    mobileNavToggle.setAttribute('aria-label', isOpen ? 'Close Navigation' : 'Open Navigation');

    if (mobileMenuAnim) {
      if (isOpen && !wasOpen) {
        mobileMenuAnim.playSegments([0, 65], true);
      } else if (!isOpen && wasOpen) {
        mobileMenuAnim.playSegments([128, 208], true);
      }
    } else if (mobileNavLottie) {
      mobileNavLottie.textContent = isOpen ? '✕' : '☰';
    }

    if (isOpen) {
      mobileNavDrawer.hidden = false;
      requestAnimationFrame(() => mobileNavDrawer.classList.add('open'));
    } else {
      mobileNavDrawer.classList.remove('open');
      setTimeout(() => {
        if (!mobileNavDrawer.classList.contains('open')) {
          mobileNavDrawer.hidden = true;
        }
      }, 220);
    }
  }

  if (mobileNavToggle && mobileNavDrawer) {
    mobileNavToggle.addEventListener('click', (e) => {
      e.stopPropagation();
      const nextOpen = mobileNavToggle.getAttribute('aria-expanded') !== 'true';
      setMobileNavOpen(nextOpen);
    });

    mobileNavDrawer.querySelectorAll('.mobile-drawer-link').forEach((link) => {
      link.addEventListener('click', () => setMobileNavOpen(false));
    });

    document.addEventListener('click', (e) => {
      if (
        mobileNavDrawer.classList.contains('open') &&
        !mobileNavDrawer.contains(e.target) &&
        !mobileNavToggle.contains(e.target)
      ) {
        setMobileNavOpen(false);
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && mobileNavDrawer.classList.contains('open')) {
        setMobileNavOpen(false);
      }
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 1024 && mobileNavDrawer.classList.contains('open')) {
        setMobileNavOpen(false);
      }
    });
  }

  // ══════════════════════════════════════════════════════════════
  // 3. ROYAL AUDIO AMBIANCE CONTROLLER (TEMPLE FLUTE)
  // ══════════════════════════════════════════════════════════════
  const audioEl = document.getElementById('heritageAudio');
  const audioToggleBtn = document.getElementById('audioToggleBtn');
  const audioPill = document.getElementById('audioPill');
  const audioVolumeSlider = document.getElementById('audioVolumeSlider');
  const audioVolDownBtn = document.getElementById('audioVolDownBtn');
  const audioVolUpBtn = document.getElementById('audioVolUpBtn');
  const audioNotesContainer = document.getElementById('audioNotesContainer');

  let isAudioPlaying = false;
  let songNotesInterval = null;
  const songNoteSymbols = ['♪', '♫', '♬', '♩', '✦', '♪', '♫'];

  function emitSongNote(isBurst = false) {
    if (!audioNotesContainer) return;
    const symbol = songNoteSymbols[Math.floor(Math.random() * songNoteSymbols.length)];
    const noteEl = document.createElement('span');
    noteEl.className = 'floating-song-note';
    noteEl.textContent = symbol;

    // Distribute along the pill (concentrate 15% to 80%)
    const posX = isBurst ? (12 + Math.random() * 75) : (20 + Math.random() * 60);
    const size = isBurst ? (14 + Math.random() * 8) : (13 + Math.random() * 7);
    const dur = isBurst ? (1.5 + Math.random() * 0.7) : (1.8 + Math.random() * 0.9);

    const drift1 = (Math.random() - 0.5) * 16;
    const drift2 = drift1 + (Math.random() - 0.5) * 22;
    const drift3 = drift2 + (Math.random() - 0.5) * 26;

    const rot1 = (Math.random() - 0.5) * 28;
    const rot2 = (Math.random() - 0.5) * 38;
    const rot3 = (Math.random() - 0.5) * 48;

    noteEl.style.setProperty('--note-x', `${posX}%`);
    noteEl.style.setProperty('--note-size', `${size}px`);
    noteEl.style.setProperty('--note-dur', `${dur}s`);
    noteEl.style.setProperty('--drift-1-x', `${drift1}px`);
    noteEl.style.setProperty('--drift-2-x', `${drift2}px`);
    noteEl.style.setProperty('--drift-3-x', `${drift3}px`);
    noteEl.style.setProperty('--rot-1', `${rot1}deg`);
    noteEl.style.setProperty('--rot-2', `${rot2}deg`);
    noteEl.style.setProperty('--rot-3', `${rot3}deg`);

    audioNotesContainer.appendChild(noteEl);

    setTimeout(() => {
      noteEl.remove();
    }, dur * 1000);
  }

  function startSongNotesStream() {
    if (songNotesInterval) clearInterval(songNotesInterval);
    // Initial burst of 3 musical notes ascending
    for (let i = 0; i < 3; i++) {
      setTimeout(() => emitSongNote(true), i * 110);
    }
    songNotesInterval = setInterval(() => {
      if (isAudioPlaying) {
        emitSongNote(false);
      }
    }, 360);
  }

  function stopSongNotesStream() {
    if (songNotesInterval) {
      clearInterval(songNotesInterval);
      songNotesInterval = null;
    }
  }

  // Hover over audio pill: slight musical note flourish
  if (audioPill) {
    audioPill.addEventListener('mouseenter', () => {
      emitSongNote(true);
      setTimeout(() => emitSongNote(true), 140);
    });
  }

  if (audioEl && audioToggleBtn) {
    audioEl.volume = 0.25;

    audioToggleBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleAudio();
    });

    if (audioVolumeSlider) {
      audioVolumeSlider.addEventListener('input', (e) => {
        const vol = parseFloat(e.target.value);
        audioEl.volume = vol;
        if (vol === 0 && isAudioPlaying) {
          toggleAudio(false);
        } else if (vol > 0 && !isAudioPlaying) {
          toggleAudio(true);
        }
      });
    }

    function stepVolume(delta) {
      const next = Math.min(1, Math.max(0, Math.round((audioEl.volume + delta) * 20) / 20));
      audioEl.volume = next;
      if (audioVolumeSlider) audioVolumeSlider.value = next;
      if (next === 0 && isAudioPlaying) {
        toggleAudio(false);
      } else if (next > 0 && !isAudioPlaying) {
        toggleAudio(true);
      }
    }

    if (audioVolDownBtn) {
      audioVolDownBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        stepVolume(-0.15);
      });
    }
    if (audioVolUpBtn) {
      audioVolUpBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        stepVolume(0.15);
      });
    }
  }

  function toggleAudio(forceState) {
    if (!audioEl) return;
    const shouldPlay = forceState !== undefined ? forceState : !isAudioPlaying;

    if (shouldPlay) {
      audioEl.play().then(() => {
        isAudioPlaying = true;
        if (audioToggleBtn) {
          audioToggleBtn.setAttribute('aria-pressed', 'true');
          audioToggleBtn.setAttribute('aria-label', 'Pause');
        }
        if (audioPill) audioPill.classList.add('audio-playing', 'on');
        startSongNotesStream();
      }).catch(err => {
        console.warn('Audio autoplay blocked by browser policy:', err);
      });
    } else {
      audioEl.pause();
      isAudioPlaying = false;
      if (audioToggleBtn) {
        audioToggleBtn.setAttribute('aria-pressed', 'false');
        audioToggleBtn.setAttribute('aria-label', 'Play');
      }
      if (audioPill) audioPill.classList.remove('audio-playing', 'on');
      stopSongNotesStream();
    }
  }


  // Start temple flute audio on first gesture or on preloader interaction
  function unlockAudioOnInteraction() {
    toggleAudio(true);
    window.removeEventListener('click', unlockAudioOnInteraction);
    window.removeEventListener('keydown', unlockAudioOnInteraction);
    window.removeEventListener('touchstart', unlockAudioOnInteraction);
  }
  window.addEventListener('click', unlockAudioOnInteraction, { once: true });
  window.addEventListener('keydown', unlockAudioOnInteraction, { once: true });
  window.addEventListener('touchstart', unlockAudioOnInteraction, { once: true });

  // Attempt initial audio boot
  toggleAudio(true);

  // ══════════════════════════════════════════════════════════════
  // ROYAL INSTANT HERITAGE SEARCH BAR ENGINE (WITH ANIMATED LOTTIE)
  // ══════════════════════════════════════════════════════════════
  const navSearchBar = document.getElementById('navSearchBar');
  const navSearchInput = document.getElementById('navSearchInput');
  const navSearchClear = document.getElementById('navSearchClear');
  const navSearchDropdown = document.getElementById('navSearchDropdown');
  const navSearchLottie = document.getElementById('navSearchLottie');

  let searchLottieAnim = null;
  let selectedSearchIndex = -1;

  // Curated searchable heritage catalog
  const heritageSearchIndex = [
    { title: 'Vittala Stone Chariot (Hampi)', type: 'monument', model: 'chariot', target: '#monuments3d', category: '🏛️ 3D Monument', desc: '16th century Garuda shrine with rotating stone wheels & musical pillars' },
    { title: 'Amba Vilas Palace (Mysore)', type: 'monument', model: 'palace', target: '#monuments3d', category: '🏛️ 3D Monument', desc: 'Seat of Wadiyars with stained glass, rosewood ceilings & 97,000 bulbs' },
    { title: 'Gol Gumbaz (Vijayapura)', type: 'monument', model: 'dome', target: '#monuments3d', category: '🏛️ 3D Monument', desc: 'World’s 2nd largest dome with 11-fold acoustic Whispering Gallery' },
    { title: 'Chennakeshava Temple (Belur)', type: 'section', target: '#heritage', category: '🛕 Sacred Ensemble', desc: 'Soapstone masterpiece of Hoysala architecture with 42 Madanika statues' },
    { title: 'Badami Cave Temples', type: 'section', target: '#heritage', category: '🛕 Chalukya Heritage', desc: '6th-century cliff-cut red sandstone sanctuaries overlooking Agastya Lake' },
    { title: 'Pattadakal UNESCO Temples', type: 'section', target: '#heritage', category: '🛕 UNESCO Site', desc: 'Fusion of Nagara and Dravidian temple architecture on Malaprabha river' },
    { title: 'Gommateshwara Bahubali Monolith', type: 'section', target: '#heritage', category: '🛕 Sacred Heritage', desc: '57-ft monolithic granite Gommateshwara statue sculpted in 981 CE' },
    { title: 'Chitradurga Stone Fortress', type: 'section', target: '#heritage', category: '🏰 Forts & Legends', desc: 'Yelu Suttina Kote seven-fold citadel preserved by heroine Onake Obavva' },
    { title: 'Royal Mysore Pak', type: 'section', target: '#food', category: '🍲 Royal Flavour', desc: 'Ghee-soaked gram flour delicacy born in the royal kitchens of Wadiyar kings' },
    { title: 'Bisi Bele Bath', type: 'section', target: '#food', category: '🍲 Heritage Cuisine', desc: 'Aromatic spicy hot lentil rice cooked with pure desi ghee and tamarind' },
    { title: 'Ragi Mudde & Saaru', type: 'section', target: '#food', category: '🍲 Earthy Nutrition', desc: 'Steamed finger millet spheres with aromatic spiced lentil greens saaru' },
    { title: 'Dharwad Peda', type: 'section', target: '#food', category: '🍲 GI-Tagged Sweet', desc: 'Caramelized reduced milk confection dusted in powdered bura sugar' },
    { title: 'Davangere Benne Dosa', type: 'section', target: '#food', category: '🍲 Iconic Breakfast', desc: 'Crisp golden wood-fired crepe generously basted in freshly churned butter' },
    { title: 'Channapatna Wooden Toys', type: 'section', target: '#crafts', category: '🎨 GI-Tagged Craft', desc: 'Ivory-wood turned traditional toys lacquered with non-toxic vegetable dyes' },
    { title: 'Kinhal Lacquered Woodcraft', type: 'section', target: '#crafts', category: '🎨 Chitragar Legacy', desc: 'Vijayanagara empire wooden figurines coated with liquid gold and tamarind paste' },
    { title: 'Mysore Pure Silk', type: 'section', target: '#crafts', category: '🎨 Royal Weaves', desc: 'Lustrous Mulberry silk sarees woven with authentic pure gold zari borders' },
    { title: 'Bidriware Silver Inlay', type: 'section', target: '#crafts', category: '🎨 Bahmani Metallics', desc: 'Zinc-copper alloy blackened with Bidar fort mud and inlaid with pure silver' },
    { title: 'Yakshagana Traditional Theatre', type: 'section', target: '#crafts', category: '🎭 Living Folklore', desc: 'Coastal theatrical dance drama featuring elaborate makeup, turbans and chande' },
    { title: 'Interactive 3D Monument Viewer', type: 'section', target: '#monuments3d', category: '🏛️ 3D Studio', desc: 'Rotate, zoom, and inspect photogrammetric 3D models with day/golden/night lighting' },
    { title: 'Temple Flute Song Ambiance', type: 'audio', target: '#audioPill', category: '🎵 Flute Melodies', desc: 'Ambient royal temple flute background music with cascading song notes' },
    { title: 'Karnataka Interactive Heritage Map', type: 'section', target: '#map', category: '🗺️ Map Exploration', desc: 'Explore historical dynasties, temples, and geographic districts across Karnataka' },
    { title: 'Ask Lipi AI Assistant', type: 'lipi', target: '#chatbotGlassWindow', category: '🤖 Heritage AI', desc: 'Consult ancient inscriptions and Karnataka historical intelligence' }
  ];

  // Initialize Animated Lottie Search Icon
  if (navSearchLottie && typeof lottie !== 'undefined') {
    fetch('assets/animations/search.json')
      .then(res => res.json())
      .then(animJson => {
        // Hide fallback SVG icon
        const fallback = navSearchLottie.querySelector('.nav-search-fallback-icon');
        if (fallback) fallback.style.display = 'none';

        searchLottieAnim = lottie.loadAnimation({
          container: navSearchLottie,
          renderer: 'svg',
          loop: false,
          autoplay: false,
          animationData: animJson
        });
      })
      .catch(err => {
        console.warn('Lottie search icon animation note:', err);
      });
  }

  function renderSearchResults(query) {
    if (!navSearchDropdown) return;
    const clean = query.trim().toLowerCase();

    if (!clean) {
      navSearchDropdown.classList.remove('open');
      navSearchDropdown.innerHTML = '';
      if (navSearchClear) navSearchClear.style.display = 'none';
      selectedSearchIndex = -1;
      return;
    }

    if (navSearchClear) navSearchClear.style.display = 'flex';

    const matches = heritageSearchIndex.filter(item => {
      return item.title.toLowerCase().includes(clean) ||
             item.desc.toLowerCase().includes(clean) ||
             item.category.toLowerCase().includes(clean);
    });

    selectedSearchIndex = -1;
    navSearchDropdown.innerHTML = '';

    if (matches.length === 0) {
      const emptyEl = document.createElement('div');
      emptyEl.className = 'search-result-empty';
      emptyEl.innerHTML = `No direct archive match for "<strong>${escapeHtml(query)}</strong>".<br/><span style="color:var(--accent-gold); font-size:0.75rem; font-weight:600;">✦ Click or press Enter to ask Lipi AI ✦</span>`;
      emptyEl.addEventListener('click', () => {
        navSearchDropdown.classList.remove('open');
        openLipiChat();
        processLipiQuery(query);
      });
      navSearchDropdown.appendChild(emptyEl);
    } else {
      matches.forEach((item, idx) => {
        const itemEl = document.createElement('div');
        itemEl.className = 'search-result-item';
        itemEl.dataset.index = idx;
        itemEl.innerHTML = `
          <div class="search-result-main">
            <span class="search-result-title">${escapeHtml(item.title)}</span>
            <span class="search-result-desc">${escapeHtml(item.desc)}</span>
          </div>
          <span class="search-result-badge">${item.category}</span>
        `;

        itemEl.addEventListener('click', () => {
          selectSearchResult(item);
        });

        navSearchDropdown.appendChild(itemEl);
      });
    }

    navSearchDropdown.classList.add('open');
  }

  function selectSearchResult(item) {
    if (!item) return;
    navSearchDropdown?.classList.remove('open');
    if (navSearchInput) navSearchInput.blur();

    if (item.type === 'monument') {
      const targetSec = document.querySelector(item.target);
      if (targetSec) {
        targetSec.scrollIntoView({ behavior: 'smooth' });
      }
      if (typeof loadMonumentModel === 'function' && item.model) {
        loadMonumentModel(item.model);
        document.querySelectorAll('.monument-chip-btn').forEach(btn => {
          btn.classList.toggle('active', btn.dataset.model === item.model);
        });
      }
    } else if (item.type === 'section') {
      const targetSec = document.querySelector(item.target);
      if (targetSec) {
        targetSec.scrollIntoView({ behavior: 'smooth' });
      }
    } else if (item.type === 'lipi') {
      openLipiChat();
    } else if (item.type === 'audio') {
      toggleAudio();
    }
  }

  if (navSearchInput) {
    navSearchInput.addEventListener('input', (e) => {
      renderSearchResults(e.target.value);
    });

    navSearchInput.addEventListener('focus', () => {
      navSearchBar?.classList.add('is-focused');
      searchLottieAnim?.playSegments([0, 32], true);
      if (navSearchInput.value.trim()) {
        renderSearchResults(navSearchInput.value);
      }
    });

    navSearchInput.addEventListener('blur', () => {
      setTimeout(() => {
        navSearchBar?.classList.remove('is-focused');
        navSearchDropdown?.classList.remove('open');
      }, 200);
    });

    navSearchInput.addEventListener('keydown', (e) => {
      const items = navSearchDropdown?.querySelectorAll('.search-result-item');
      if (!items || items.length === 0) {
        if (e.key === 'Enter') {
          const val = navSearchInput.value.trim();
          if (val) {
            navSearchDropdown?.classList.remove('open');
            openLipiChat();
            processLipiQuery(val);
          }
        }
        return;
      }

      if (e.key === 'ArrowDown') {
        e.preventDefault();
        selectedSearchIndex = (selectedSearchIndex + 1) % items.length;
        items.forEach((el, idx) => el.classList.toggle('selected', idx === selectedSearchIndex));
        items[selectedSearchIndex]?.scrollIntoView({ block: 'nearest' });
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        selectedSearchIndex = (selectedSearchIndex - 1 + items.length) % items.length;
        items.forEach((el, idx) => el.classList.toggle('selected', idx === selectedSearchIndex));
        items[selectedSearchIndex]?.scrollIntoView({ block: 'nearest' });
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (selectedSearchIndex >= 0 && items[selectedSearchIndex]) {
          items[selectedSearchIndex].click();
        } else {
          items[0]?.click();
        }
      } else if (e.key === 'Escape') {
        navSearchDropdown?.classList.remove('open');
        navSearchInput.blur();
      }
    });
  }

  if (navSearchClear) {
    navSearchClear.addEventListener('click', (e) => {
      e.stopPropagation();
      if (navSearchInput) {
        navSearchInput.value = '';
        renderSearchResults('');
        navSearchInput.focus();
      }
    });
  }

  // Global keyboard shortcut: Ctrl+K, Cmd+K, or "/"
  window.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      navSearchInput?.focus();
      navSearchInput?.select();
    } else if (e.key === '/' && document.activeElement !== navSearchInput && !['input', 'textarea'].includes(document.activeElement.tagName.toLowerCase())) {
      e.preventDefault();
      navSearchInput?.focus();
    }
  });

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
  let hasVisitedThisSession = false;
  try {
    hasVisitedThisSession = sessionStorage.getItem('ks_intro_shown') === '1';
  } catch (e) {}
  let preloaderDismissed = hasVisitedThisSession;
  let particleAnimFrame = null;
  let progressRaf = null;

  if (hasVisitedThisSession && stage) {
    stage.style.display = 'none';
  }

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
    try {
      sessionStorage.setItem('ks_intro_shown', '1');
    } catch (e) {}
    if (particleAnimFrame) cancelAnimationFrame(particleAnimFrame);
    if (progressRaf) cancelAnimationFrame(progressRaf);

    // Apply shimmer directly to the real website structure as the preloader exits
    document.body.classList.add('is-skeleton-loading');

    if (stage) {
      stage.classList.add('fade-out');
      setTimeout(() => {
        stage.style.display = 'none';
        setTimeout(() => {
          document.body.classList.remove('is-skeleton-loading');
          setTimeout(launchAutoIntro, 50);
        }, 380);
      }, 350);
    } else {
      setTimeout(() => {
        document.body.classList.remove('is-skeleton-loading');
        launchAutoIntro();
      }, 380);
    }
  }

  if (skipBtn) {
    skipBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      dismissPreloaderAndStart();
    });
  }

  // Loading progress interpolation
  const duration = 1300;
  const startTime = performance.now() + 250;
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
  if (!hasVisitedThisSession) {
    progressRaf = requestAnimationFrame(progressLoop);
  }



  // ══════════════════════════════════════════════════════════════
  // CINEMATIC INTRO VIDEO CONTROLLER
  // ══════════════════════════════════════════════════════════════
  const watchIntroBtn = document.getElementById('watchIntroBtn');
  const videoModalOverlay = document.getElementById('videoModalOverlay');
  const videoModalDismissBtn = document.getElementById('videoModalDismissBtn');
  const skipIntroBtn = document.getElementById('skipIntroBtn');
  const introVideo = document.getElementById('introVideoPlayer');

  function launchAutoIntro() {
    // 1. Automatically start the dreamy temple flute song
    toggleAudio(true);

    // 2. Open and play the cinematic intro video
    if (videoModalOverlay && introVideo) {
      videoModalOverlay.classList.add('active');
      introVideo.currentTime = 0;
      const playPromise = introVideo.play();
      if (playPromise !== undefined) {
        playPromise.catch(() => {
          // If browser restricts unmuted video autoplay before gesture, play muted so visual displays
          introVideo.muted = true;
          introVideo.play().catch(() => {});
        });
      }

      // Automatically transition to the sanctuary when the intro video finishes
      introVideo.onended = () => {
        closeVideoModal();
      };
    }
  }

  function closeVideoModal() {
    if (videoModalOverlay) videoModalOverlay.classList.remove('active');
    if (introVideo) {
      introVideo.pause();
      try {
        introVideo.currentTime = 0;
      } catch (e) {}
    }
    // Ensure the dreamy temple flute keeps playing
    toggleAudio(true);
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
  // 1. DAY / ROYAL NIGHT THEME CONTROLLER
  // ══════════════════════════════════════════════════════════════
  const themeToggleBtn = document.getElementById('themeToggleBtn');
  const htmlEl = document.documentElement;
  
  const savedTheme = localStorage.getItem('ks_theme') || 'night';
  setTheme(savedTheme);

  if (themeToggleBtn) {
    themeToggleBtn.addEventListener('click', () => {
      const currentTheme = htmlEl.getAttribute('data-theme') || 'night';
      const newTheme = currentTheme === 'night' ? 'day' : 'night';
      setTheme(newTheme);
      localStorage.setItem('ks_theme', newTheme);
    });
  }

  function setTheme(theme) {
    htmlEl.setAttribute('data-theme', theme);
    if (themeToggleBtn) {
      themeToggleBtn.textContent = theme === 'night' ? '🌙' : '☀️';
      themeToggleBtn.title = theme === 'night' ? 'Switch to Daylight Mode' : 'Switch to Royal Night Mode';
    }
    // Synchronize 3D monument viewer if initialized
    if (typeof applyLightingMode === 'function') {
      applyLightingMode(theme === 'night' ? 'night' : 'day');
      const lightChips = document.querySelectorAll('.lighting-mode-chip');
      lightChips.forEach(c => {
        c.classList.toggle('active', c.dataset.light === (theme === 'night' ? 'night' : 'day'));
      });
    }
  }

  // ══════════════════════════════════════════════════════════════
  // CUSTOM CINEMA VIDEO CONTROLS (NO 3-DOTS MENU)
  // ══════════════════════════════════════════════════════════════
  const introVideoEl = document.getElementById('introVideoPlayer');
  const introCinemaScreen = document.getElementById('introCinemaScreen');
  const videoPlayPauseBtn = document.getElementById('videoPlayPauseBtn');
  const videoTimeDisplay = document.getElementById('videoTimeDisplay');
  const videoSeekSlider = document.getElementById('videoSeekSlider');
  const videoMuteBtn = document.getElementById('videoMuteBtn');

  function formatVideoTime(sec) {
    if (!Number.isFinite(sec) || sec < 0) return '0:00';
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  }

  function syncVideoControlsUI() {
    if (!introVideoEl) return;
    const isPaused = introVideoEl.paused || introVideoEl.ended;
    if (introCinemaScreen) {
      introCinemaScreen.classList.toggle('is-playing', !isPaused);
    }
    if (videoPlayPauseBtn) {
      const playIcon = videoPlayPauseBtn.querySelector('.ctrl-icon-play');
      const pauseIcon = videoPlayPauseBtn.querySelector('.ctrl-icon-pause');
      if (playIcon) playIcon.style.display = isPaused ? '' : 'none';
      if (pauseIcon) pauseIcon.style.display = isPaused ? 'none' : '';
    }
    if (videoMuteBtn) {
      const volIcon = videoMuteBtn.querySelector('.ctrl-icon-vol');
      const mutedIcon = videoMuteBtn.querySelector('.ctrl-icon-muted');
      if (volIcon) volIcon.style.display = introVideoEl.muted ? 'none' : '';
      if (mutedIcon) mutedIcon.style.display = introVideoEl.muted ? '' : 'none';
    }
    const dur = introVideoEl.duration || 0;
    const cur = introVideoEl.currentTime || 0;
    if (videoTimeDisplay) {
      videoTimeDisplay.textContent = `${formatVideoTime(cur)} / ${formatVideoTime(dur)}`;
    }
    if (videoSeekSlider && dur > 0) {
      const pct = (cur / dur) * 100;
      videoSeekSlider.value = pct;
      videoSeekSlider.style.background = `linear-gradient(90deg, #E2B464 ${pct}%, rgba(255,255,255,0.18) ${pct}%)`;
    }
  }

  if (introVideoEl) {
    const toggleVideoPlay = () => {
      if (introVideoEl.paused || introVideoEl.ended) {
        introVideoEl.play().catch(() => {});
      } else {
        introVideoEl.pause();
      }
    };
    introVideoEl.addEventListener('click', toggleVideoPlay);
    if (videoPlayPauseBtn) videoPlayPauseBtn.addEventListener('click', toggleVideoPlay);

    if (videoMuteBtn) {
      videoMuteBtn.addEventListener('click', () => {
        introVideoEl.muted = !introVideoEl.muted;
        syncVideoControlsUI();
      });
    }

    if (videoSeekSlider) {
      videoSeekSlider.addEventListener('input', () => {
        const dur = introVideoEl.duration || 0;
        if (dur > 0) {
          introVideoEl.currentTime = (parseFloat(videoSeekSlider.value) / 100) * dur;
        }
      });
    }

    if (introCinemaScreen) {
      let controlsHideTimer = null;
      const revealTemporarily = () => {
        introCinemaScreen.classList.add('controls-active');
        clearTimeout(controlsHideTimer);
        controlsHideTimer = setTimeout(() => {
          introCinemaScreen.classList.remove('controls-active');
        }, 1800);
      };
      introCinemaScreen.addEventListener('touchstart', revealTemporarily, { passive: true });
      introCinemaScreen.addEventListener('mouseleave', () => {
        clearTimeout(controlsHideTimer);
        introCinemaScreen.classList.remove('controls-active');
      });
    }

    ['play', 'pause', 'timeupdate', 'loadedmetadata', 'volumechange', 'ended'].forEach((evt) => {
      introVideoEl.addEventListener(evt, syncVideoControlsUI);
    });
    syncVideoControlsUI();
  }

  // ══════════════════════════════════════════════════════════════
  // 2. NAVBAR SCROLL EFFECT
  // ══════════════════════════════════════════════════════════════
  const royalNavbar = document.getElementById('royalNavbar');
  window.addEventListener('scroll', () => {
    if (royalNavbar) {
      if (window.scrollY > 40) {
        royalNavbar.classList.add('scrolled');
      } else {
        royalNavbar.classList.remove('scrolled');
      }
    }
  }, { passive: true });

  // ══════════════════════════════════════════════════════════════
  // 4. INTERACTIVE 3D MONUMENT VIEWER (THREE.JS + ORBITCONTROLS)
  // ══════════════════════════════════════════════════════════════
  const monumentCanvas = document.getElementById('monument3DCanvas');
  let monScene, monCamera, monRenderer, monControls;
  let currentModelGroup = null;
  let monDirLight, monAmbLight, monPointLight, monFillLight;
  let isAutoRotating = true;
  let currentModelType = 'chariot';
  let currentLightMode = 'day';

  // In-Memory Model Cache for instant switching
  let cachedChariotGLB = null;
  let cachedPalaceGLB = null;
  let cachedDomeGLB = null;
  let cachedWaterfallGLB = null;
  let monMixer = null;
  let monWaterfallMixer = null;
  const monClock = new THREE.Clock();

  const monumentFacts = {
    chariot: {
      title: "Vittala Stone Chariot (Hampi)",
      desc: "Carved from solid granite in 16th century CE during King Krishnadevaraya's reign, this magnificent shrine dedicated to Garuda once had stone wheels that rotated freely on their axles. Featured on India's ₹50 currency note."
    },
    palace: {
      title: "Amba Vilas Palace (Mysore)",
      desc: "The Indo-Saracenic royal seat of the Wadiyar dynasty designed by Henry Irwin. Crowned with marble cupolas, stained glass peacock domes, and illuminated with 97,000 golden incandescent bulbs during Dasara festivities."
    },
    dome: {
      title: "Gol Gumbaz (Vijayapura)",
      desc: "Completed in 1656 CE, this mausoleum of Mohammed Adil Shah boasts the world's second-largest unsupported dome (44m diameter). Its fabled Whispering Gallery reverberates the softest whisper up to 11 times."
    },
    waterfall: {
      title: "Jog Falls Diorama (Shivamogga)",
      desc: "India's second-highest plunge waterfall on the Sharavathi River in Shivamogga, cascading 253 meters through lush Western Ghats cliffs in four roaring streams: Raja, Rani, Roarer, and Rocket."
    }
  };

  if (monumentCanvas && typeof THREE !== 'undefined') {
    initMonumentViewer();
  }

  function initMonumentViewer() {
    const container = monumentCanvas.parentElement;
    const width = container.clientWidth || 800;
    const height = container.clientHeight || 580;

    monScene = new THREE.Scene();
    monScene.background = null;

    monCamera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    monCamera.position.set(2.8, 2.2, 5.2);

    monRenderer = new THREE.WebGLRenderer({ canvas: monumentCanvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
    monRenderer.setSize(width, height);
    monRenderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));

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
      monControls.minDistance = 2.2;
      monControls.maxDistance = 14;
      monControls.target.set(0, 1.25, 0);
    }

    // Balanced Royal Heritage Lighting
    monAmbLight = new THREE.AmbientLight(0xfff8f0, 1.35);
    monScene.add(monAmbLight);

    monDirLight = new THREE.DirectionalLight(0xfffaed, 2.0);
    monDirLight.position.set(6, 8, 5);
    monScene.add(monDirLight);

    monFillLight = new THREE.DirectionalLight(0xeef4ff, 1.1);
    monFillLight.position.set(-6, 6, -5);
    monScene.add(monFillLight);

    monPointLight = new THREE.PointLight(0xc28b48, 1.5, 20);
    monPointLight.position.set(0, 5, 0);
    monScene.add(monPointLight);

    // Initial load: Vittala Stone Chariot (Hampi)
    loadMonumentModel('chariot');

    // Sidebar Model Selectors
    const modelBtns = document.querySelectorAll('.monument-chip-btn');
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
    const lightChips = document.querySelectorAll('.lighting-mode-chip');
    lightChips.forEach(chip => {
      chip.addEventListener('click', () => {
        lightChips.forEach(c => c.classList.remove('active'));
        chip.classList.add('active');
        const mode = chip.dataset.light;
        currentLightMode = mode;
        applyLightingMode(mode);
      });
    });

    // Monument 3D Loader (Lottie ost loader)
    const monumentLoaderLottie = document.getElementById('monumentLoaderLottie');
    if (monumentLoaderLottie && window.lottie) {
      window.lottie.loadAnimation({
        container: monumentLoaderLottie,
        renderer: 'svg',
        loop: true,
        autoplay: true,
        path: 'assets/animations/monument_loader.json'
      }).setSpeed(1.3);
    }

    // Auto-Rotate Button (Lottie Play <-> Pause morph)
    const rotateBtn = document.getElementById('toggleAutoRotateBtn');
    const rotateLabel = document.getElementById('toggleAutoRotateLabel');
    const playPauseLottie = document.getElementById('playPauseLottie');
    let playPauseAnim = null;

    if (playPauseLottie && window.lottie) {
      playPauseAnim = window.lottie.loadAnimation({
        container: playPauseLottie,
        renderer: 'svg',
        loop: false,
        autoplay: false,
        path: 'assets/animations/play_pause.json'
      });
      playPauseAnim.setSpeed(1.25);
      playPauseAnim.addEventListener('DOMLoaded', () => {
        // Start on Pause (frame 40) since auto-rotation begins active
        playPauseAnim.goToAndStop(isAutoRotating ? 40 : 115, true);
      });
    } else if (playPauseLottie) {
      playPauseLottie.textContent = '⏸';
    }

    if (rotateBtn) {
      rotateBtn.addEventListener('click', () => {
        isAutoRotating = !isAutoRotating;
        if (monControls) monControls.autoRotate = isAutoRotating;
        if (rotateLabel) {
          rotateLabel.textContent = isAutoRotating ? 'Pause' : 'Auto-Rotate';
        }
        if (playPauseAnim) {
          if (isAutoRotating) {
            playPauseAnim.playSegments([3, 40], true);
          } else {
            playPauseAnim.playSegments([74, 115], true);
          }
        } else if (playPauseLottie) {
          playPauseLottie.textContent = isAutoRotating ? '⏸' : '▶';
        }
      });
    }

    // Reset Camera View Button
    const resetBtn = document.getElementById('resetCameraBtn');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        resetCameraView();
      });
    }

    // 3D Part Hover Raycaster & Architectural Popover
    const hoverInfoEl = document.getElementById('monumentHoverInfo');
    const hoverTitleEl = document.getElementById('monumentHoverTitle');
    const hoverDescEl = document.getElementById('monumentHoverDesc');
    const raycaster = new THREE.Raycaster();
    const pointerNDC = new THREE.Vector2();
    const hitBox = new THREE.Box3();
    let isPointerDragging = false;
    let hoverRafPending = false;
    let lastClientX = 0;
    let lastClientY = 0;

    function getPartInfoForHit(modelType, point, box) {
      const dx = Math.max(box.max.x - box.min.x, 0.001);
      const dy = Math.max(box.max.y - box.min.y, 0.001);
      const dz = Math.max(box.max.z - box.min.z, 0.001);
      const nx = (point.x - box.min.x) / dx;
      const ny = (point.y - box.min.y) / dy;
      const nz = (point.z - box.min.z) / dz;

      if (modelType === 'chariot') {
        if (ny >= 0.70) {
          return {
            title: 'Dravidian Vimana & Shikhara',
            desc: 'Stepped Vijayanagara-style tower crowned with intricate granite and stucco mouldings.'
          };
        }
        if (ny >= 0.44) {
          return {
            title: 'Garuda Sanctum & Colonnade',
            desc: 'Sacred shrine built for Garuda, Lord Vishnu’s vahana, facing the main Vittala temple.'
          };
        }
        if (ny >= 0.14 && Math.abs(nx - 0.5) < 0.28 && nz > 0.25 && nz < 0.75) {
          return {
            title: 'Monolithic Stone Wheels',
            desc: 'Carved from solid granite with lotus-petal hubs; historically rotated freely on stone axles.'
          };
        }
        if (ny < 0.38 && (nz >= 0.70 || nx >= 0.68)) {
          return {
            title: 'Twin Stone Elephants',
            desc: 'Carved granite elephants stand guard at the prow, replacing earlier horse sculptures.'
          };
        }
        if (ny >= 0.12 && ny < 0.44) {
          return {
            title: 'Monolithic Stone Wheels',
            desc: 'Carved from solid granite with lotus-petal hubs; historically rotated freely on stone axles.'
          };
        }
        return {
          title: 'Carved Granite Plinth',
          desc: 'Monolithic stone base adorned with friezes of Vijayanagara war horses and floral motifs.'
        };
      }

      if (modelType === 'palace') {
        if (ny >= 0.62 && Math.abs(nx - 0.5) < 0.24) {
          return {
            title: 'Central Golden Dome & Kalasha',
            desc: 'Five-story central tower crowned with a gilded dome blending Vijayanagara & Mughal forms.'
          };
        }
        if (ny >= 0.48) {
          return {
            title: 'Chhatri Towers & Peacock Domes',
            desc: 'Octagonal corner pavilions topped with red terracotta and stained-glass cupolas.'
          };
        }
        if (ny >= 0.22) {
          return {
            title: 'Indo-Saracenic Colonnade',
            desc: 'Designed by Henry Irwin in 1912, uniting Hindu, Rajput, Gothic, and Islamic arches.'
          };
        }
        return {
          title: 'Royal Durbar Courtyard',
          desc: 'Home to the famed Dasara Durbar Hall and the golden throne of the Wadiyar dynasty.'
        };
      }

      if (modelType === 'dome') {
        if (ny >= 0.62) {
          return {
            title: 'Unsupported Hemispherical Dome',
            desc: '44m-wide dome resting on intersecting arches—one of the world’s largest unsupported domes.'
          };
        }
        if (ny >= 0.48 && Math.abs(nx - 0.5) < 0.26) {
          return {
            title: 'Whispering Gallery',
            desc: 'Circular acoustic gallery where even a soft whisper echoes up to 11 times across 37m.'
          };
        }
        if (Math.abs(nx - 0.5) >= 0.28 || Math.abs(nz - 0.5) >= 0.28) {
          return {
            title: 'Seven-Story Corner Minarets',
            desc: 'Octagonal seven-tiered towers housing spiral staircases to the panoramic roof gallery.'
          };
        }
        return {
          title: 'Grand Pointed Arch Facade',
          desc: 'Deccan Adil Shahi stonework framing the monumental central mausoleum chamber.'
        };
      }

      return null;
    }

    function hideHoverInfo() {
      if (hoverInfoEl) {
        hoverInfoEl.classList.remove('visible');
        hoverInfoEl.setAttribute('aria-hidden', 'true');
      }
      monumentCanvas.style.cursor = isPointerDragging ? 'grabbing' : 'grab';
    }

    function updateHoverRaycast() {
      hoverRafPending = false;
      if (isPointerDragging || !currentModelGroup || !currentModelGroup.children.length || !hoverInfoEl) {
        hideHoverInfo();
        return;
      }

      const rect = monumentCanvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      pointerNDC.x = ((lastClientX - rect.left) / rect.width) * 2 - 1;
      pointerNDC.y = -((lastClientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(pointerNDC, monCamera);
      const intersects = raycaster.intersectObjects(currentModelGroup.children, true);

      if (!intersects.length) {
        hideHoverInfo();
        return;
      }

      hitBox.setFromObject(currentModelGroup);
      const info = getPartInfoForHit(currentModelType, intersects[0].point, hitBox);
      if (!info) {
        hideHoverInfo();
        return;
      }

      if (hoverTitleEl) hoverTitleEl.textContent = info.title;
      if (hoverDescEl) hoverDescEl.textContent = info.desc;

      const relX = lastClientX - rect.left;
      const relY = lastClientY - rect.top;
      const popW = hoverInfoEl.offsetWidth || 250;
      const popH = hoverInfoEl.offsetHeight || 96;
      const clampedX = Math.min(Math.max(12, relX + 18), Math.max(12, rect.width - popW - 14));
      const clampedY = Math.min(Math.max(12, relY - popH - 12), Math.max(12, rect.height - popH - 14));

      hoverInfoEl.style.left = `${clampedX}px`;
      hoverInfoEl.style.top = `${clampedY}px`;
      hoverInfoEl.classList.add('visible');
      hoverInfoEl.setAttribute('aria-hidden', 'false');
      monumentCanvas.style.cursor = 'help';
    }

    monumentCanvas.addEventListener('pointerdown', () => {
      isPointerDragging = true;
      hideHoverInfo();
    });

    window.addEventListener('pointerup', () => {
      isPointerDragging = false;
    });

    monumentCanvas.addEventListener('pointerleave', () => {
      isPointerDragging = false;
      hideHoverInfo();
    });

    monumentCanvas.addEventListener('pointermove', (e) => {
      lastClientX = e.clientX;
      lastClientY = e.clientY;
      if (!hoverRafPending) {
        hoverRafPending = true;
        requestAnimationFrame(updateHoverRaycast);
      }
    });

    // Pause 3D rendering when #monuments3d is scrolled off-screen or tab is hidden
    let isMonumentVisible = true;
    const monSection = document.getElementById('monuments3d');
    if (monSection && 'IntersectionObserver' in window) {
      const visObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            isMonumentVisible = entry.isIntersecting;
            if (isMonumentVisible) monClock.getDelta();
          });
        },
        { threshold: 0.01, rootMargin: '220px 0px' }
      );
      visObserver.observe(monSection);
    }

    // Animation Loop
    function animateMonument() {
      requestAnimationFrame(animateMonument);
      if (!isMonumentVisible || document.hidden) return;
      const delta = monClock.getDelta();
      if (monMixer && currentModelType === 'waterfall') {
        monMixer.update(delta);
      }
      if (monControls) monControls.update();
      monRenderer.render(monScene, monCamera);
    }
    animateMonument();

    // Window Resize Handler
    window.addEventListener('resize', () => {
      const w = container.clientWidth;
      const h = container.clientHeight || 580;
      monCamera.aspect = w / h;
      monCamera.updateProjectionMatrix();
      monRenderer.setSize(w, h);
    });
  }

  function resetCameraView() {
    if (!monCamera || !monControls) return;
    if (currentModelType === 'chariot') {
      monCamera.position.set(2.8, 2.2, 5.2);
      monControls.target.set(0, 1.25, 0);
    } else if (currentModelType === 'palace') {
      monCamera.position.set(2.8, 2.4, 5.2);
      monControls.target.set(0, 1.1, 0);
    } else if (currentModelType === 'dome') {
      monCamera.position.set(3.2, 2.5, 6.2);
      monControls.target.set(0, 1.45, 0);
    } else if (currentModelType === 'waterfall') {
      monCamera.position.set(3.2, 2.5, 5.8);
      monControls.target.set(0, 1.2, 0);
    }
    monControls.update();
  }

  function updateMonumentFacts(modelKey) {
    const data = monumentFacts[modelKey];
    if (!data) return;
    const t = document.getElementById('monumentFactTitle');
    const d = document.getElementById('monumentFactDesc');
    if (t) t.textContent = data.title;
    if (d) d.textContent = data.desc;

    // Update 3D model export & download link
    const dlBtn = document.getElementById('downloadModelBtn');
    if (dlBtn) {
      const fileMap = {
        chariot: 'assets/models/chariot.glb',
        palace: 'assets/models/mysore_palace.glb?v=2',
        dome: 'assets/models/gol_gumbaz.glb',
        waterfall: 'assets/models/waterfall_diorama_animated.glb?v=2'
      };
      const fileName = fileMap[modelKey] || 'assets/models/chariot.glb';
      dlBtn.href = fileName;
      dlBtn.download = fileName.split('/').pop();
      dlBtn.title = `Download ${data.title} (.GLB) for external 3D software or other websites`;
    }
  }

  const intensitySlider = document.getElementById('lightingIntensitySlider');
  if (intensitySlider) {
    intensitySlider.addEventListener('input', (e) => {
      if (monRenderer) {
        monRenderer.toneMappingExposure = parseFloat(e.target.value) || 1.35;
      }
    });
  }

  window.applyLightingMode = function(mode) {
    if (!monAmbLight || !monDirLight || !monPointLight) return;

    const viewport = document.querySelector('.monument-viewport-container');
    if (viewport) viewport.setAttribute('data-lighting', mode);

    if (mode === 'day') {
      monAmbLight.color.setHex(0xfff8f0);
      monAmbLight.intensity = 1.35;
      monDirLight.color.setHex(0xfffaed);
      monDirLight.intensity = 2.0;
      if (monFillLight) {
        monFillLight.color.setHex(0xeef4ff);
        monFillLight.intensity = 1.1;
      }
      monPointLight.intensity = 0.8;
      setMaterialMode(false);
    } else if (mode === 'golden') {
      monAmbLight.color.setHex(0xffd7a3);
      monAmbLight.intensity = 1.05;
      monDirLight.color.setHex(0xff9a3c);
      monDirLight.intensity = 2.45;
      if (monFillLight) {
        monFillLight.color.setHex(0xc26d3a);
        monFillLight.intensity = 1.15;
      }
      monPointLight.color.setHex(0xffb85c);
      monPointLight.intensity = 1.65;
      setMaterialMode(false);
    } else if (mode === 'night') {
      monAmbLight.color.setHex(0x1a2238);
      monAmbLight.intensity = 0.55;
      monDirLight.color.setHex(0xc28b48);
      monDirLight.intensity = 2.2;
      if (monFillLight) {
        monFillLight.color.setHex(0x8a4930);
        monFillLight.intensity = 0.8;
      }
      monPointLight.color.setHex(0xc28b48);
      monPointLight.intensity = 2.0;
      setMaterialMode(false);
    } else if (mode === 'wireframe') {
      monAmbLight.intensity = 1.4;
      if (monFillLight) monFillLight.intensity = 1.0;
      setMaterialMode(true);
    }
  };

  function setMaterialMode(isWireframe) {
    if (!currentModelGroup) return;
    currentModelGroup.traverse(child => {
      if (child.isMesh && child.material) {
        child.material.wireframe = isWireframe;
        if (isWireframe) {
          child.material.color.setHex(0xc28b48);
        } else {
          if (child.userData.hasMap) {
            child.material.color.setHex(0xffffff);
          } else if (child.userData.origColor !== undefined) {
            child.material.color.setHex(child.userData.origColor);
          }
        }
      }
    });
  }

  // ══════════════════════════════════════════════════════════════
  // PROCEDURAL 3D ARCHITECTURAL FALLBACK MODELS (FOR FILE:// & OFFLINE)
  // ══════════════════════════════════════════════════════════════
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


  function loadMonumentModel(type) {
    monMixer = null;
    if (currentModelGroup) {
      monScene.remove(currentModelGroup);
    }

    currentModelGroup = new THREE.Group();
    monScene.add(currentModelGroup);

    const loaderEl = document.getElementById('monumentLoader');

    function applyFallbackProcedural(modelType) {
      if (loaderEl) loaderEl.style.display = 'none';
      if (currentModelGroup) {
        monScene.remove(currentModelGroup);
      }
      currentModelGroup = new THREE.Group();
      monScene.add(currentModelGroup);

      if (modelType === 'chariot') {
        buildStoneChariotModel(currentModelGroup);
      } else if (modelType === 'palace') {
        buildMysorePalaceModel(currentModelGroup);
      } else if (modelType === 'dome') {
        buildGolGumbazModel(currentModelGroup);
      }
      resetCameraView();
      window.applyLightingMode(currentLightMode);
    }

    // 1. CHOSEN MODEL: CHARIOT (HAMPI)
    if (type === 'chariot') {
      if (cachedChariotGLB) {
        if (loaderEl) loaderEl.style.display = 'none';
        currentModelGroup.add(cachedChariotGLB);
        resetCameraView();
        window.applyLightingMode(currentLightMode);
        return;
      }

      loadGLBModel(
        'assets/models/chariot.glb',
        'Loading 3D Stone Chariot (Hampi)...',
        5.4,
        -Math.PI / 8,
        (model) => {
          cachedChariotGLB = model;
          if (currentModelType === 'chariot') {
            currentModelGroup.add(model);
            resetCameraView();
            window.applyLightingMode(currentLightMode);
          }
        },
        () => {
          applyFallbackProcedural('chariot');
        }
      );
    } else if (type === 'palace') {
      if (cachedPalaceGLB) {
        if (loaderEl) loaderEl.style.display = 'none';
        currentModelGroup.add(cachedPalaceGLB);
        resetCameraView();
        window.applyLightingMode(currentLightMode);
        return;
      }

      loadGLBModel(
        'assets/models/mysore_palace.glb?v=2',
        'Loading 3D Amba Vilas Palace (Mysore)...',
        5.6,
        -Math.PI / 10,
        (model) => {
          cachedPalaceGLB = model;
          if (currentModelType === 'palace') {
            currentModelGroup.add(model);
            resetCameraView();
            window.applyLightingMode(currentLightMode);
          }
        },
        () => {
          applyFallbackProcedural('palace');
        }
      );
    } else if (type === 'dome') {
      monMixer = null;
      if (cachedDomeGLB) {
        if (loaderEl) loaderEl.style.display = 'none';
        currentModelGroup.add(cachedDomeGLB);
        resetCameraView();
        window.applyLightingMode(currentLightMode);
        return;
      }

      loadGLBModel(
        'assets/models/gol_gumbaz.glb',
        'Loading 3D Gol Gumbaz (Vijayapura)...',
        4.6,
        -Math.PI / 8,
        (model) => {
          cachedDomeGLB = model;
          if (currentModelType === 'dome') {
            currentModelGroup.add(model);
            resetCameraView();
            window.applyLightingMode(currentLightMode);
          }
        },
        () => {
          applyFallbackProcedural('dome');
        }
      );
    } else if (type === 'waterfall') {
      if (cachedWaterfallGLB) {
        if (loaderEl) loaderEl.style.display = 'none';
        currentModelGroup.add(cachedWaterfallGLB);
        monMixer = monWaterfallMixer;
        resetCameraView();
        window.applyLightingMode(currentLightMode);
        return;
      }

      loadGLBModel(
        'assets/models/waterfall_diorama_animated.glb?v=2',
        'Loading 3D Jog Falls Diorama...',
        5.2,
        -Math.PI / 8,
        (model, gltf) => {
          cachedWaterfallGLB = model;
          if (gltf && gltf.animations && gltf.animations.length > 0) {
            monWaterfallMixer = new THREE.AnimationMixer(model);
            gltf.animations.forEach((clip) => {
              monWaterfallMixer.clipAction(clip).play();
            });
          }
          if (currentModelType === 'waterfall') {
            monMixer = monWaterfallMixer;
            currentModelGroup.add(model);
            resetCameraView();
            window.applyLightingMode(currentLightMode);
          }
        },
        () => {
          applyFallbackProcedural('chariot');
        }
      );
    }
  }

  function loadGLBModel(filePath, labelText, targetSize, initRotationY, onSuccess, onError) {
    const loaderEl = document.getElementById('monumentLoader');
    const labelEl = document.getElementById('monumentLoaderLabel');

    // If opened via file:/// protocol, direct XHR is blocked by Chrome security:
    if (window.location.protocol === 'file:') {
      console.warn('file:// protocol detected; activating offline 3D model engine.');
      if (onError) onError();
      return;
    }

    if (typeof THREE.GLTFLoader !== 'undefined') {
      if (loaderEl) {
        loaderEl.style.display = 'flex';
        if (labelEl) labelEl.textContent = labelText;
      }

      const loader = new THREE.GLTFLoader();
      loader.load(
        filePath,
        (gltf) => {
          if (loaderEl) loaderEl.style.display = 'none';
          const model = gltf.scene;

          // Scale & Centering via Box3
          const box = new THREE.Box3().setFromObject(model);
          const size = box.getSize(new THREE.Vector3());
          const maxDim = Math.max(size.x, size.y, size.z);
          const scale = maxDim > 0 ? targetSize / maxDim : 1;
          model.scale.set(scale, scale, scale);

          box.setFromObject(model);
          const center = box.getCenter(new THREE.Vector3());
          model.position.x = -center.x;
          model.position.y = -box.min.y; // Aligns plinth base precisely at y = 0
          model.position.z = -center.z;
          model.rotation.y = initRotationY;

          // Meshes & Materials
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

          onSuccess(model, gltf);
        },
        (xhr) => {
          if (labelEl && xhr.total > 0) {
            const pct = Math.round((xhr.loaded / xhr.total) * 100);
            labelEl.textContent = `${labelText} ${pct}%`;
          }
        },
        (err) => {
          console.warn(`Could not load external GLB (${filePath}):`, err);
          if (onError) {
            onError(err);
          } else if (loaderEl) {
            loaderEl.style.display = 'none';
          }
        }
      );
    } else if (onError) {
      onError();
    }
  }

  // ══════════════════════════════════════════════════════════════
  // 5. AI CHATBOT ENGINE: FULL-BODY STANDING LIPI AI & VARNAMALE AURA
  // ══════════════════════════════════════════════════════════════
  const lipiStandingTrigger = document.getElementById('lipiStandingTrigger');
  const lipiSpeechBubble = document.getElementById('lipiSpeechBubble');
  const chatbotWindow = document.getElementById('chatbotGlassWindow');
  const chatbotCloseBtn = document.getElementById('chatbotCloseBtn');
  const heroLipiBtn = document.getElementById('heroLipiBtn');
  const navLipiTrigger = document.getElementById('navLipiTrigger');
  const chatbotForm = document.getElementById('chatbotForm');
  const chatUserInput = document.getElementById('chatUserInput');
  const chatbotMessagesFeed = document.getElementById('chatbotMessagesFeed');
  const varnamaleContainer = document.getElementById('lipiVarnamaleContainer');

  function openLipiChat() {
    if (chatbotWindow) {
      chatbotWindow.classList.add('open');
      if (chatUserInput) chatUserInput.focus();
    }
  }

  function toggleLipiChat() {
    if (chatbotWindow) {
      chatbotWindow.classList.toggle('open');
      if (chatbotWindow.classList.contains('open') && chatUserInput) {
        chatUserInput.focus();
      }
    }
  }

  function closeLipiChat(e) {
    if (e) e.stopPropagation();
    if (!chatbotWindow || !chatbotWindow.classList.contains('open')) return;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      chatbotWindow.classList.remove('open');
      return;
    }
    chatbotWindow.classList.add('closing');
    setTimeout(() => {
      chatbotWindow.classList.remove('closing');
      chatbotWindow.classList.remove('open');
    }, 250);
  }

  // Floating gold dust & sparkle burst on button clicks inside Lipi chat
  const lipiStage = chatbotWindow ? chatbotWindow.querySelector('.stage') : null;
  if (lipiStage) {
    function createLipiDot(cls, styles) {
      const d = document.createElement('i');
      d.className = cls;
      for (const [k, v] of Object.entries(styles)) d.style.setProperty(k, v);
      lipiStage.appendChild(d);
      return d;
    }

    for (let i = 0; i < 16; i++) {
      createLipiDot('dust', {
        left: 8 + Math.random() * 84 + '%',
        '--dx': Math.random() * 60 - 30 + 'px',
        'animation-duration': 6 + Math.random() * 6 + 's',
        'animation-delay': -Math.random() * 12 + 's'
      });
    }

    chatbotWindow.addEventListener('click', (e) => {
      const btn = e.target.closest('button');
      if (!btn) return;
      const r = btn.getBoundingClientRect();
      const s = lipiStage.getBoundingClientRect();
      const x = (e.clientX || r.x + r.width / 2) - s.x;
      const y = (e.clientY || r.y + r.height / 2) - s.y;
      for (let i = 0; i < 12; i++) {
        const a = (i * Math.PI) / 6;
        const d = createLipiDot('burst', {
          left: x + 'px',
          top: y + 'px',
          '--dx': Math.cos(a) * 40 + 'px',
          '--dy': Math.sin(a) * 40 + 'px'
        });
        setTimeout(() => d.remove(), 700);
      }
    });
  }

  if (lipiStandingTrigger) {
    lipiStandingTrigger.addEventListener('click', toggleLipiChat);
  }

  if (lipiSpeechBubble) {
    lipiSpeechBubble.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleLipiChat();
    });
  }

  if (heroLipiBtn) {
    heroLipiBtn.addEventListener('click', (e) => {
      e.preventDefault();
      openLipiChat();
    });
  }

  if (navLipiTrigger) {
    navLipiTrigger.addEventListener('click', (e) => {
      e.preventDefault();
      openLipiChat();
    });
  }

  if (chatbotCloseBtn) {
    chatbotCloseBtn.addEventListener('click', closeLipiChat);
  }

  // ══════════════════════════════════════════════════════════════
  // KANNADA VARNAMALE RADIATING CHARACTERS (ವರ್ಣಮಾಲೆ - ZERO CIRCLES)
  // ══════════════════════════════════════════════════════════════
  const varnamaleChars = [
    'ಅ', 'ಆ', 'ಇ', 'ಈ', 'ಉ', 'ಊ', 'ಋ', 'ಎ', 'ಏ', 'ಐ', 'ಒ', 'ಓ', 'ಔ', 'ಅಂ', 'ಅಃ',
    'ಕ', 'ಖ', 'ಗ', 'ಘ', 'ಙ', 'ಚ', 'ಛ', 'ಜ', 'ಝ', 'ಞ', 'ಟ', 'ಠ', 'ಡ', 'ಢ', 'ಣ',
    'ತ', 'ಥ', 'ದ', 'ಧ', 'ನ', 'ಪ', 'ಫ', 'ಬ', 'ಭ', 'ಮ', 'ಯ', 'ರ', 'ಲ', 'ವ', 'ಶ', 'ಷ', 'ಸ', 'ಹ', 'ಳ', 'ಜ್ಞ'
  ];

  function emitVarnamaleLetter(isHoverBurst = false) {
    if (!varnamaleContainer) return;
    const char = varnamaleChars[Math.floor(Math.random() * varnamaleChars.length)];
    const span = document.createElement('span');
    span.className = 'varnamale-char';
    span.textContent = char;

    // Random circular radiating angle (0 to 2*PI)
    const angle = Math.random() * Math.PI * 2;
    // Radial distance outward from center of Lipi
    const dist = isHoverBurst ? (85 + Math.random() * 95) : (65 + Math.random() * 80);
    const tx = Math.cos(angle) * dist;
    const ty = Math.sin(angle) * dist;
    const rot = (Math.random() - 0.5) * 50;
    const dur = isHoverBurst ? (1.8 + Math.random() * 0.9) : (2.4 + Math.random() * 1.2);
    const scale = isHoverBurst ? (1.0 + Math.random() * 0.5) : (0.85 + Math.random() * 0.4);

    span.style.setProperty('--tx', `${tx}px`);
    span.style.setProperty('--ty', `${ty}px`);
    span.style.setProperty('--rot', `${rot}deg`);
    span.style.setProperty('--scale', scale);
    span.style.animationDuration = `${dur}s`;

    if (isHoverBurst) {
      span.style.color = '#FFF3CC';
      span.style.textShadow = '0 0 12px rgba(255, 215, 130, 1), 0 0 24px rgba(194, 139, 72, 0.95)';
    }

    varnamaleContainer.appendChild(span);

    setTimeout(() => {
      span.remove();
    }, dur * 1000);
  }

  // Radiate Kannada characters continuously (zero circles)
  setInterval(() => {
    emitVarnamaleLetter(false);
  }, 220);

  // Initial burst of radiating letters around Lipi
  for (let i = 0; i < 14; i++) {
    setTimeout(() => emitVarnamaleLetter(false), i * 70);
  }

  // Golden Hover: accelerated letter emission on hover
  let hoverStreamInterval = null;
  if (lipiStandingTrigger) {
    lipiStandingTrigger.addEventListener('mouseenter', () => {
      for (let i = 0; i < 6; i++) {
        setTimeout(() => emitVarnamaleLetter(true), i * 60);
      }
      hoverStreamInterval = setInterval(() => {
        emitVarnamaleLetter(true);
      }, 100);
    });

    lipiStandingTrigger.addEventListener('mouseleave', () => {
      if (hoverStreamInterval) {
        clearInterval(hoverStreamInterval);
        hoverStreamInterval = null;
      }
    });
  }

  // ══════════════════════════════════════════════════════════════
  // EXTENSIVE ROYAL KARNATAKA HERITAGE KNOWLEDGE BASE
  // ══════════════════════════════════════════════════════════════
  const heritageKnowledge = [
    {
      keywords: ['hampi', 'chariot', 'stone chariot', 'krishnadevaraya', 'vijayanagara', 'vittala'],
      title: 'Hampi Monuments & Vittala Complex',
      image: 'assets/images/monuments/hampi_ruins.webp',
      reply: "<strong>Hampi</strong>, the 14th-century capital of the Vijayanagara Empire and a UNESCO World Heritage site, is famed for the monolithic <strong>Vittala Stone Chariot</strong>, 56 musical pillars, and the Virupaksha Temple along the Tungabhadra River."
    },
    {
      keywords: ['mysore', 'palace', 'amba vilas', 'wadiyar', 'dasara'],
      title: 'Amba Vilas Palace, Mysore',
      image: 'assets/images/monuments/mysore_palace.webp',
      reply: "<strong>Amba Vilas Palace</strong> in Mysore is the royal seat of the Wadiyar dynasty. Designed by Henry Irwin in magnificent Indo-Saracenic style, it showcases carved rosewood ceilings, Belgian stained glass peacock pavilions, and 97,000 golden incandescent bulbs that ignite the night sky during Dasara."
    },
    {
      keywords: ['gol gumbaz', 'bijapur', 'vijayapura', 'whispering', 'dome', 'adil shahi'],
      title: 'Gol Gumbaz, Vijayapura',
      image: 'assets/images/monuments/gol_gumbaz.webp',
      reply: "<strong>Gol Gumbaz</strong> is the mausoleum of King Mohammed Adil Shah, completed in 1656 CE in Vijayapura. Its colossal 44-meter hemispherical dome is the world's second largest unsupported dome. In its circular Whispering Gallery, even the softest sigh echoes 11 distinct times across 37 meters!"
    },
    {
      keywords: ['hoysala', 'belur', 'halebidu', 'somanathapura', 'unesco', 'chennakeshava'],
      title: 'Chennakeshava Temple, Belur',
      image: 'assets/images/monuments/belur_chennakeshava.webp',
      reply: "The <strong>Sacred Ensembles of the Hoysalas</strong> (Belur, Halebidu, and Somanathapura) are 2023 UNESCO World Heritage sites. Carved out of soft chloritic soapstone, they feature iconic star-shaped plinths, intricate micro-carved friezes of war elephants, and 42 celestial Madanika bracket sculptures."
    },
    {
      keywords: ['badami', 'cave', 'caves', 'chalukya', 'agastya'],
      title: 'Badami Cave Temples',
      image: 'assets/images/monuments/badami_caves.webp',
      reply: "The <strong>Badami Cave Temples</strong> date to the 6th century CE, carved by the Early Chalukya kings into towering red sandstone cliffs overlooking the sacred Agastya Lake. Cave 1 houses an 18-armed Dancing Shiva Nataraja sculpting 81 classical Bharatanatyam mudras."
    },
    {
      keywords: ['pattadakal', 'aihole', 'cradle of architecture'],
      title: 'Pattadakal UNESCO Temples',
      image: 'assets/images/monuments/pattadakal.webp',
      reply: "<strong>Pattadakal</strong> is a UNESCO World Heritage site along the Malaprabha River where Early Chalukyan kings were crowned. It showcases a harmonious blend of Northern Nagara and Southern Dravidian temple vimanas. Nearby <strong>Aihole</strong>, with over 120 temples, is celebrated as the 'Cradle of Hindu Rock Architecture'."
    },
    {
      keywords: ['shravanabelagola', 'bahubali', 'gommateshwara', 'jain', 'chavundaraya'],
      title: 'Gommateshwara Bahubali Monolith',
      image: 'assets/images/monuments/shravanabelagola.webp',
      reply: "The <strong>Gommateshwara Bahubali Monolith</strong> at Shravanabelagola stands 57 feet high atop Vindhyagiri Hill. Carved from a single block of grey granite in 981 CE by Ganga dynasty commander Chavundaraya, it is the world's tallest monolithic statue, venerated during the 12-yearly Mahamastakabhisheka."
    },
    {
      keywords: ['jog falls', 'waterfall', 'sharavathi'],
      title: 'Jog Falls, Shivamogga',
      image: 'assets/images/monuments/jog_falls.webp',
      reply: "<strong>Jog Falls</strong> on the Sharavathi River in Shivamogga is India's second-highest plunge waterfall (253 meters), cascading in four dramatic streams: Raja, Rani, Roarer, and Rocket."
    },
    {
      keywords: ['murudeshwar', 'shiva', 'uttara kannada'],
      title: 'Murudeshwar Temple & Shiva Statue',
      image: 'assets/images/monuments/murudeshwar.webp',
      reply: "<strong>Murudeshwar</strong> on the Arabian Sea coast features the world's second-tallest Shiva statue (123 feet) and a 20-story Raja Gopura overlooking Kanduka Hill."
    },
    {
      keywords: ['chitradurga', 'fort', 'onake obavva', 'seven round'],
      title: 'Chitradurga Stone Fortress',
      image: 'assets/images/monuments/chitradurga_fort.webp',
      reply: "<strong>Chitradurga Fort</strong> (the 'Stone Fortress') features seven concentric fortified walls (Yelu Suttina Kote), 19 gateways, 38 postern gates, and ingenious rainwater harvesting systems. It is immortalized by heroine Onake Obavva, who defended the fort against invading forces using a wooden pestle."
    },
    {
      keywords: ['food', 'mysore pak', 'bisi bele', 'dosa', 'peda', 'dish', 'eat', 'cuisine'],
      title: 'Royal Mysore Pak & Heritage Flavors',
      image: 'assets/images/food/mysore_pak_royal.webp',
      reply: "Karnataka's culinary traditions are royally revered: melt-in-mouth <strong>Mysore Pak</strong> (crafted in the palace by royal chef Kakasura Madappa), slow-cooked <strong>Bisi Bele Bath</strong>, Dharwad Peda (GI-tagged), Maddur Vada, Benne Dosa, and aromatic filter coffee from the hills of Chikmagalur."
    },
    {
      keywords: ['craft', 'toys', 'silk', 'bidriware', 'channapatna', 'saree'],
      title: 'Channapatna Wooden Toys & Handicrafts',
      image: 'assets/images/crafts/channapatna_toys.webp',
      reply: "Master crafts of Karnataka include GI-tagged <strong>Channapatna Wooden Toys</strong> lacquered with non-toxic vegetable dyes, <strong>Mysore Pure Silk</strong> handwoven with pure gold zari, intricate silver-inlaid <strong>Bidriware</strong> from Bidar, and delicate Kasuti hand embroidery."
    },
    {
      keywords: ['yakshagana', 'dance', 'theatre', 'art', 'folklore'],
      title: 'Yakshagana Traditional Theatre Art',
      image: 'assets/images/crafts/yakshagana.webp',
      reply: "<strong>Yakshagana</strong> is Karnataka's traditional coastal and Malnad theatrical art form. It combines dramatic dialogue, thunderous chande beats, elaborate facial makeup, towering headdresses (Muguta), and energetic spinning footwork depicting tales from the Mahabharata and Ramayana."
    }
  ];

  // Helper to escape HTML safely
  function escapeHtml(text) {
    if (!text) return '';
    return text.replace(/[&<>"']/g, function(m) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' }[m];
    });
  }

  // Synthesize Archival Heritage Image with Pollinations
  function synthesizeHeritageImageUrl(subject) {
    const cleanSubject = subject
      .replace(/generate|create|draw|paint|picture of|photo of|image of|show me an? image of|show me a? picture of|show me|depict|tell me about|what is|who was|who is/gi, '')
      .trim() || subject;
    const queryEncoded = encodeURIComponent(`${cleanSubject}, Karnataka royal cultural heritage, authentic ancient monument or historical figure, majestic cinematic lighting, 8k resolution, masterpiece`);
    return `https://image.pollinations.ai/prompt/${queryEncoded}?width=720&height=480&nologo=true`;
  }

  // Append User Message
  function appendUserBubble(text) {
    if (!chatbotMessagesFeed) return;
    chatbotMessagesFeed.classList.add('live');
    const bubble = document.createElement('div');
    bubble.className = 'chat-bubble user';
    bubble.textContent = text;
    chatbotMessagesFeed.appendChild(bubble);
    chatbotMessagesFeed.scrollTop = chatbotMessagesFeed.scrollHeight;
  }

  // Show Typing Indicator
  function showTypingIndicator() {
    if (!chatbotMessagesFeed) return null;
    chatbotMessagesFeed.classList.add('live');
    const bubble = document.createElement('div');
    bubble.className = 'chat-bubble bot typing-indicator';
    bubble.id = 'lipiTypingIndicator';
    bubble.innerHTML = `
      <div class="bot-bubble-header">
        <img src="assets/images/lipi_avatar.png" alt="Lipi" class="inline-bot-avatar" />
        <span class="bot-name-label">Lipi AI</span>
      </div>
      <div class="typing-dots"><span></span><span></span><span></span></div>
    `;
    chatbotMessagesFeed.appendChild(bubble);
    chatbotMessagesFeed.scrollTop = chatbotMessagesFeed.scrollHeight;
    return bubble;
  }

  // Append Bot Answer WITH Image Every Single Time
  function appendBotAnswerWithImage(text, imageUrl, imageCaption, fallbackUrl) {
    const typing = document.getElementById('lipiTypingIndicator');
    if (typing) typing.remove();

    if (!chatbotMessagesFeed) return;
    chatbotMessagesFeed.classList.add('live');
    const bubble = document.createElement('div');
    bubble.className = 'chat-bubble bot';

    const safeCaption = escapeHtml(imageCaption || 'Karnataka Heritage Record');
    const safeFallback = fallbackUrl ? `onerror="this.onerror=null;this.src='${fallbackUrl}';"` : `onerror="this.parentElement.style.display='none';"`;

    bubble.innerHTML = `
      <div class="bot-bubble-header">
        <img src="assets/images/lipi_avatar.png" alt="Lipi" class="inline-bot-avatar" />
        <span class="bot-name-label">Lipi AI</span>
      </div>
      <div class="bot-bubble-content">
        ${text}
      </div>
      <div class="chat-generated-image">
        <img src="${imageUrl}" alt="${safeCaption}" loading="lazy" ${safeFallback} />
      </div>
    `;

    chatbotMessagesFeed.appendChild(bubble);
    chatbotMessagesFeed.scrollTop = chatbotMessagesFeed.scrollHeight;
  }

  const lipiQueryCache = new Map();
  const lipiChatHistory = [];

  function getConversationalReply(lowerQuery) {
    const q = lowerQuery.replace(/[?!.,'"]+/g, ' ').replace(/\s+/g, ' ').trim();

    if (/^(name|your name|ur name|you name)$/.test(q) || /\b(you|your|ur|u|urself)\s*(name|naam|hesaru)\b/i.test(q) || /\b(who\s+(are|r|is)\s+(you|u|lipi)|what\s+(are|is)\s+(you|u)|tell\s+me\s+about\s+(yourself|you)|introduce\s*(yourself)?)\b/i.test(q)) {
      return {
        title: 'Lipi AI · Royal Cultural Archivist',
        reply: 'Namaskara! My name is <strong>Lipi AI</strong> (ಲಿಪಿ ಎಐ), your Royal Cultural Archivist for <strong>Kala Smriti</strong>. I can answer simple questions, chat with you, or guide you through Karnataka’s 3D monuments, 31 districts, cuisine, and crafts!'
      };
    }
    if (/^(hi|hii+|hello|helo+|hey+|yo|namaskara+|namaste+|vanakkam|hola|good\s+(morning|afternoon|evening|night))\b/i.test(q)) {
      return {
        title: 'Namaskara from Lipi AI',
        reply: 'Namaskara! 🙏 I am <strong>Lipi AI</strong>. Ask me anything—from simple questions like my name or Karnataka’s capital, to deep stories about <strong>Hampi</strong>, <strong>Mysore Palace</strong>, <strong>Gol Gumbaz</strong>, or royal cuisine.'
      };
    }
    if (/\b(how\s+(are|r)\s+(you|u)|how\s+do\s+you\s+do|whats\s*up|what\s+is\s+up|sup|how\s+is\s+it\s+going)\b/i.test(q)) {
      return {
        title: 'Lipi AI',
        reply: 'I am doing wonderfully, thank you for asking! Ready to explore <strong>2,000+ years of Karnataka’s golden heritage</strong> with you. What would you like to discover today?'
      };
    }
    if (/\b(who\s+(made|created|built|developed|trained)\s+(you|u|this)|your\s+(creator|maker|developer))\b/i.test(q)) {
      return {
        title: 'About Lipi AI',
        reply: 'I am <strong>Lipi AI</strong>, crafted for the <strong>Kala Smriti</strong> Digital Heritage Sanctuary to bring Karnataka’s history, 3D monuments, and living traditions to life.'
      };
    }
    if (/\b(what\s+can\s+(you|u)\s+do|help\s*me|how\s+to\s+use|features|what\s+do\s+(you|u)\s+know)\b/i.test(q)) {
      return {
        title: 'How Lipi AI Can Help',
        reply: 'I can answer questions about <strong>31 Karnataka districts</strong>, <strong>Vittala Stone Chariot</strong>, <strong>Amba Vilas Palace</strong>, <strong>Gol Gumbaz</strong>, royal dishes like <strong>Mysore Pak</strong>, and GI crafts like <strong>Kinhal Woodcraft</strong>. Just ask any question!'
      };
    }
    if (/\b(capital\s+of\s+karnataka|karnataka\s+capital)\b/i.test(q)) {
      return {
        title: 'Capital of Karnataka',
        reply: 'The capital of Karnataka is <strong>Bengaluru</strong> (formerly Bangalore), known globally as the Garden City and India’s Silicon Valley, founded by Kempe Gowda I in 1537 CE.'
      };
    }
    if (/\b(language|official\s+language|speak\s+kannada)\b/i.test(q)) {
      return {
        title: 'Kannada Language',
        reply: 'The official and classical language of Karnataka is <strong>Kannada (ಕನ್ನಡ)</strong>—one of the oldest Dravidian languages with a rich 2,000-year literary heritage!'
      };
    }
    if (/\b(how\s+many\s+districts|total\s+districts|districts\s+in\s+karnataka)\b/i.test(q)) {
      return {
        title: '31 Districts of Karnataka',
        reply: 'Karnataka has <strong>31 districts</strong> across diverse cultural zones—Karavali (Coast), Malnad (Western Ghats), Old Mysuru, Kalyana Karnataka, and Kittur Karnataka.'
      };
    }
    if (/\b(time|date|today)\b/i.test(q) && q.length < 30) {
      const now = new Date();
      return {
        title: 'Current Date & Time',
        reply: `Today is <strong>${now.toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</strong>, and the local time is <strong>${now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</strong>.`
      };
    }
    if (/\b(thank\s*you|thanks|thx|ty|dhanyavadagalu|dhanyavaad)\b/i.test(q)) {
      return {
        title: 'You Are Welcome!',
        reply: 'Dhanyavadagalu! 🙏 Anytime you want to explore more of Karnataka’s heritage, I am right here.'
      };
    }
    if (/^(ok+|okay|cool|nice|great|awesome|good|bye|goodbye|see\s+you)$/i.test(q)) {
      return {
        title: 'Lipi AI',
        reply: 'Glad to help! Ask me anytime about Karnataka’s monuments, royal flavours, or anything else you are curious about.'
      };
    }
    return null;
  }

  // Process User Queries with Backend Gemini + Nano Banana, with Local/Wiki Fallback
  async function processLipiQuery(query) {
    const cleanQuery = query.trim();
    if (!cleanQuery) return;
    const lower = cleanQuery.toLowerCase();

    showTypingIndicator();

    if (lipiQueryCache.has(lower)) {
      const cached = lipiQueryCache.get(lower);
      appendBotAnswerWithImage(cached.cleanAnswer, cached.primaryImg, cached.pageTitle, cached.fallbackImg);
      return;
    }

    // 1. Try Backend Gemini 2.5 Flash + Nano Banana (gemini-2.5-flash-image)
    let backendMissingKey = false;
    if (window.location.protocol !== 'file:') {
      try {
        const apiRes = await fetch('/api/lipi', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ query: cleanQuery, history: lipiChatHistory.slice(-6) })
        });
        if (apiRes.ok) {
          const apiData = await apiRes.json();
          if (apiData.ok && apiData.reply) {
            lipiChatHistory.push({ role: 'user', text: cleanQuery });
            lipiChatHistory.push({ role: 'model', text: apiData.reply });
            const matchedLocal = heritageKnowledge.find(item => item.keywords.some(k => lower.includes(k)));
            const needsImg = apiData.needs_image !== false;
            const fallbackImg = needsImg ? (matchedLocal?.image || '') : '';
            const primaryImg = apiData.image || fallbackImg;
            const title = apiData.title || cleanQuery;
            lipiQueryCache.set(lower, { cleanAnswer: apiData.reply, primaryImg, pageTitle: title, fallbackImg });
            appendBotAnswerWithImage(apiData.reply, primaryImg, title, fallbackImg);
            return;
          }
          if (apiData.reason === 'missing_api_key') {
            backendMissingKey = true;
          }
        }
      } catch (err) {
        console.warn('Lipi backend unavailable, falling back to local archives:', err);
      }
    }

    // 2. Conversational & Identity Training Fallback (when API key is not yet set)
    const convMatch = getConversationalReply(lower);
    if (convMatch) {
      setTimeout(() => {
        lipiQueryCache.set(lower, { cleanAnswer: convMatch.reply, primaryImg: '', pageTitle: convMatch.title, fallbackImg: '' });
        appendBotAnswerWithImage(convMatch.reply, '', convMatch.title, '');
      }, 40);
      return;
    }

    // 3. Check Pre-curated Royal Heritage Knowledge Base (skip if user asked a specific distance/route/timing/custom question)
    const isSpecificQuestion = /\b(km|kilometer|kilometre|distance|far|how\s+long|how\s+to\s+reach|route|train|bus|flight|weather|ticket|price|fee|timing|open|close|when|why)\b/i.test(lower);
    const isImageQuery = /\b(image|photo|picture|pic|draw|generate|show\s+me)\b/i.test(lower);
    const matched = !isSpecificQuestion
      ? heritageKnowledge.find(item => item.keywords.some(k => lower.includes(k)))
      : null;
    if (matched) {
      setTimeout(() => {
        const fallbackImg = synthesizeHeritageImageUrl(matched.title || cleanQuery);
        const replyText = isImageQuery
          ? `Here is an authentic view of <strong>${escapeHtml(matched.title)}</strong>.`
          : matched.reply;
        appendBotAnswerWithImage(
          replyText,
          matched.image || fallbackImg,
          matched.title || cleanQuery,
          fallbackImg
        );
      }, 40);
      return;
    }

    if (backendMissingKey && isSpecificQuestion) {
      const setupReply = `To answer specific questions like <strong>"${escapeHtml(cleanQuery)}"</strong> with live intelligence, Lipi AI needs a <strong>Google AI Studio API Key</strong> (<code>GEMINI_API_KEY</code>). Please paste your Gemini API key in our chat so I can connect it right away!`;
      appendBotAnswerWithImage(setupReply, '', 'Connect Google AI Studio Key', '');
      return;
    }

    // 2. Direct Archival Retrieval for custom queries (e.g., Kittur Chennamma, Rani Abbakka, etc.)
    try {
      const searchEndpoint = `https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent('Karnataka ' + cleanQuery)}&utf8=&format=json&origin=*`;
      const res = await fetch(searchEndpoint);
      const data = await res.json();

      if (data && data.query && data.query.search && data.query.search.length > 0) {
        const topResult = data.query.search[0];
        const pageTitle = topResult.title;

        // Fetch comprehensive summary extract and authentic portrait/photograph
        const summaryEndpoint = `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(pageTitle)}`;
        const sRes = await fetch(summaryEndpoint);
        const sData = await sRes.json();

        // Extract clean paragraph without metadata or link clutter
        const cleanAnswer = sData.extract 
          ? sData.extract 
          : topResult.snippet.replace(/<\/?[^>]+(>|$)/g, "");

        const wikiThumb = sData.originalimage?.source || sData.thumbnail?.source;
        const aiGeneratedImg = synthesizeHeritageImageUrl(pageTitle);

        const primaryImg = wikiThumb || aiGeneratedImg;
        const fallbackImg = wikiThumb ? aiGeneratedImg : '';

        lipiQueryCache.set(lower, { cleanAnswer, primaryImg, pageTitle, fallbackImg });
        appendBotAnswerWithImage(cleanAnswer, primaryImg, pageTitle, fallbackImg);
      } else {
        // Fallback info with generated heritage image
        const aiImg = synthesizeHeritageImageUrl(cleanQuery);
        const fallbackReply = `Karnataka's heritage chronicles celebrate <strong>${escapeHtml(cleanQuery)}</strong> as an integral facet of the state's historical and cultural legacy.`;
        appendBotAnswerWithImage(fallbackReply, aiImg, cleanQuery, '');
      }
    } catch (err) {
      const aiImg = synthesizeHeritageImageUrl(cleanQuery);
      const fallbackReply = `Karnataka's historical records venerate <strong>${escapeHtml(cleanQuery)}</strong> for its enduring cultural significance and timeless heritage.`;
      appendBotAnswerWithImage(fallbackReply, aiImg, cleanQuery, '');
    }
  }


  if (chatbotForm && chatUserInput && chatbotMessagesFeed) {
    chatbotForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const query = chatUserInput.value.trim();
      if (!query) return;

      // Add user message
      appendUserBubble(query);
      chatUserInput.value = '';

      processLipiQuery(query);
    });
  }

  document.querySelectorAll('.lipi-explore-chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      const q = chip.dataset.query;
      if (!q) return;
      appendUserBubble(q);
      processLipiQuery(q);
    });
  });

  // ══════════════════════════════════════════════════════════════
  // 6. CUSTOM FLOATING OVERLAY SCROLLBAR
  // ══════════════════════════════════════════════════════════════
  initCustomScrollbar();

  function initCustomScrollbar() {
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
        }, 850);
      }
    }

    function updateThumb() {
      const docHeight = document.documentElement.scrollHeight;
      const winHeight = window.innerHeight;
      const trackHeight = track.clientHeight;

      if (docHeight <= winHeight) {
        track.style.display = 'none';
        return;
      }
      track.style.display = 'block';

      const scrollTop = window.scrollY;
      const maxScroll = docHeight - winHeight;
      const scrollRatio = Math.min(Math.max(scrollTop / maxScroll, 0), 1);

      const baseHeight = Math.max((winHeight / docHeight) * trackHeight, 40);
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

    updateThumb();
  }

  // ══════════════════════════════════════════════════════════════
  // 7. EXPLORATION & SCROLL ANIMATION ENGINE
  // ══════════════════════════════════════════════════════════════
  initExplorationAnimations();

  function initExplorationAnimations() {
    // 1. Top Golden Scroll Progress Bar
    const progressBar = document.createElement('div');
    progressBar.className = 'ks-scroll-progress';
    progressBar.id = 'ksScrollProgress';
    document.body.appendChild(progressBar);

    const heroGlow = document.querySelector('.hero-backdrop-glow');
    const heroBanner = document.querySelector('.hero-royal-banner');
    const navLinks = Array.from(document.querySelectorAll('.nav-links-menu .nav-item-link[href^="#"]'));
    const trackedSections = navLinks
      .map(link => {
        const id = link.getAttribute('href');
        const el = id && id.length > 1 ? document.querySelector(id) : null;
        return el ? { link, el } : null;
      })
      .filter(Boolean);

    let cachedMaxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    let cachedSectionBounds = [];

    function refreshScrollBounds() {
      cachedMaxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      cachedSectionBounds = trackedSections.map(({ link, el }) => ({
        link,
        top: el.offsetTop,
        bottom: el.offsetTop + el.offsetHeight
      }));
    }
    refreshScrollBounds();
    window.addEventListener('resize', refreshScrollBounds, { passive: true });
    window.addEventListener('load', refreshScrollBounds, { passive: true });

    let scrollRafPending = false;
    function updateExploreScrollFrame() {
      scrollRafPending = false;
      const scrollTop = window.scrollY;
      const ratio = Math.min(1, Math.max(0, scrollTop / cachedMaxScroll));
      progressBar.style.transform = `scaleX(${ratio.toFixed(4)})`;

      // Smooth hero backdrop & banner depth parallax while scrolling
      if (scrollTop < window.innerHeight * 1.2) {
        if (heroGlow) {
          heroGlow.style.transform = `translate3d(-50%, ${(scrollTop * 0.22).toFixed(1)}px, 0)`;
        }
        if (heroBanner) {
          const heroRatio = Math.min(1, scrollTop / (window.innerHeight * 0.85));
          heroBanner.style.transform = `translate3d(0, ${(scrollTop * 0.1).toFixed(1)}px, 0) scale(${(1 - heroRatio * 0.04).toFixed(3)})`;
          heroBanner.style.opacity = `${Math.max(0.25, 1 - heroRatio * 0.75).toFixed(3)}`;
        }
      }

      // Navbar active section scrollspy using cached bounds (zero layout reflow)
      const probeY = scrollTop + window.innerHeight * 0.32;
      let activeItem = null;
      for (const item of cachedSectionBounds) {
        if (probeY >= item.top && probeY < item.bottom) {
          activeItem = item;
          break;
        }
      }
      navLinks.forEach(l => l.classList.remove('active'));
      if (activeItem) {
        activeItem.link.classList.add('active');
      }
    }

    function onExploreScroll() {
      if (!scrollRafPending) {
        scrollRafPending = true;
        requestAnimationFrame(updateExploreScrollFrame);
      }
    }

    window.addEventListener('scroll', onExploreScroll, { passive: true });
    updateExploreScrollFrame();

    // 2. Slow Cinematic Blur-to-Sharp Pop-Up Reveals
    const revealTargets = document.querySelectorAll(
      '.section-header-box, .monument-3d-layout, #map .map-explorer-layout, #map .heritage-map-container, .heritage-monument-card, .delicacy-card, .footer-top-grid > div'
    );

    revealTargets.forEach((el) => {
      el.classList.add('ks-reveal');
      const parent = el.parentElement;
      if (parent && (parent.classList.contains('heritage-cards-grid') || parent.classList.contains('culinary-grid') || parent.classList.contains('footer-top-grid'))) {
        const siblings = Array.from(parent.children);
        const idx = siblings.indexOf(el);
        el.style.setProperty('--reveal-delay', `${(idx % 4) * 25}ms`);
      }
    });

    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('ks-revealed');
            } else {
              entry.target.classList.remove('ks-revealed');
              // Track whether element exited above or below viewport so re-entry animates from that direction
              if (entry.boundingClientRect.top < 0) {
                entry.target.classList.add('ks-from-top');
              } else {
                entry.target.classList.remove('ks-from-top');
              }
            }
          });
        },
        { threshold: 0.01, rootMargin: '0px 0px 120px 0px' }
      );
      revealTargets.forEach((el) => observer.observe(el));
    } else {
      revealTargets.forEach((el) => el.classList.add('ks-revealed'));
    }

    // 3. Modern 3D Magnetic Tilt & Cursor Spotlight on Exploration Cards (rAF-throttled)
    const interactiveCards = document.querySelectorAll('.heritage-monument-card, .delicacy-card, .stat-royal-box');
    interactiveCards.forEach((card) => {
      let tiltRaf = false;
      let lastEvt = null;
      card.addEventListener('mousemove', (e) => {
        lastEvt = e;
        if (tiltRaf) return;
        tiltRaf = true;
        requestAnimationFrame(() => {
          tiltRaf = false;
          if (!lastEvt) return;
          const rect = card.getBoundingClientRect();
          const x = lastEvt.clientX - rect.left;
          const y = lastEvt.clientY - rect.top;
          const px = (x / rect.width) * 100;
          const py = (y / rect.height) * 100;
          const tiltY = ((x / rect.width) - 0.5) * 6;
          const tiltX = ((y / rect.height) - 0.5) * -6;

          card.style.setProperty('--mx', `${px.toFixed(1)}%`);
          card.style.setProperty('--my', `${py.toFixed(1)}%`);
          card.style.transform = `perspective(900px) rotateX(${tiltX.toFixed(2)}deg) rotateY(${tiltY.toFixed(2)}deg) translate3d(0, -6px, 0) scale(1.014)`;
        });
      }, { passive: true });

      card.addEventListener('mouseleave', () => {
        lastEvt = null;
        card.style.transform = '';
      });
    });

    // 4. Ambient Floating Golden Dust Motes (lightweight count for smooth 60fps)
    const motesLayer = document.createElement('div');
    motesLayer.className = 'ks-ambient-motes';
    motesLayer.setAttribute('aria-hidden', 'true');
    for (let i = 0; i < 8; i++) {
      const mote = document.createElement('span');
      mote.className = 'ks-mote';
      const size = 3 + Math.random() * 5;
      mote.style.width = `${size}px`;
      mote.style.height = `${size}px`;
      mote.style.left = `${Math.random() * 100}%`;
      mote.style.top = `${85 + Math.random() * 20}%`;
      mote.style.setProperty('--mote-dur', `${12 + Math.random() * 14}s`);
      mote.style.setProperty('--mote-delay', `${-(Math.random() * 18).toFixed(1)}s`);
      mote.style.setProperty('--mote-dx', `${((Math.random() - 0.5) * 90).toFixed(0)}px`);
      mote.style.setProperty('--mote-alpha', `${(0.22 + Math.random() * 0.35).toFixed(2)}`);
      motesLayer.appendChild(mote);
    }
    document.body.appendChild(motesLayer);

    // 3. Smooth Hero Stat Counter Animation
    const statValues = document.querySelectorAll('.stat-royal-box .stat-value');
    statValues.forEach((el) => {
      const raw = el.textContent.trim();
      const match = raw.match(/^([\d,]+)(\+?)$/);
      if (!match) return;
      const target = parseInt(match[1].replace(/,/g, ''), 10);
      const suffix = match[2] || '';
      if (!target || target <= 1) return;

      const startDelay = 2100; // Wait until preloader + shimmer finish
      setTimeout(() => {
        const duration = 1100;
        const t0 = performance.now();
        function step(now) {
          const p = Math.min(1, (now - t0) / duration);
          const eased = 1 - Math.pow(1 - p, 3);
          const val = Math.round(eased * target);
          el.textContent = val.toLocaleString() + suffix;
          if (p < 1) requestAnimationFrame(step);
        }
        requestAnimationFrame(step);
      }, startDelay);
    });
  }

  // =========================================================================
  // 11. HERITAGE KNOWLEDGE QUIZ (WHAT VISITORS LEARNED)
  // =========================================================================
  initHeritageQuiz();

  function initHeritageQuiz() {
    const shell = document.getElementById('heritageQuizShell');
    if (!shell) return;

    const questionBank = [
      {
        category: '✦ 3D Monuments · Hampi',
        question: 'Which celestial deity is the 16th-century Vittala Stone Chariot at Hampi dedicated to, and which Indian currency note features it?',
        options: [
          'Garuda — featured on the ₹50 note',
          'Nandi — featured on the ₹100 note',
          'Ganesha — featured on the ₹200 note',
          'Hanuman — featured on the ₹20 note'
        ],
        correct: 0,
        explanation: 'Carved from solid granite during King Krishnadevaraya’s reign, the Vittala Stone Chariot is a shrine dedicated to Garuda and is proudly depicted on India’s ₹50 currency note.'
      },
      {
        category: '✦ 3D Monuments · Mysore',
        question: 'How many golden incandescent bulbs illuminate Amba Vilas Palace (Mysore) during the royal Dasara festivities?',
        options: [
          '25,000 bulbs',
          '50,000 bulbs',
          '97,000 bulbs',
          '150,000 bulbs'
        ],
        correct: 2,
        explanation: 'Designed by Henry Irwin for the Wadiyar dynasty, Amba Vilas Palace is illuminated by 97,000 golden incandescent bulbs during Dasara nights.'
      },
      {
        category: '✦ 3D Monuments · Vijayapura',
        question: 'What is the famous acoustic marvel inside Gol Gumbaz, home to the world’s second-largest unsupported dome?',
        options: [
          'Musical Pillars that play carnatic ragas',
          'The Whispering Gallery that echoes up to 11 times',
          'Subterranean water resonance chambers',
          'A rotating bronze bell tower'
        ],
        correct: 1,
        explanation: 'Completed in 1656 CE, Gol Gumbaz’s circular Whispering Gallery carries even the softest whisper across its 44-meter dome, echoing up to 11 times.'
      },
      {
        category: '✦ 3D Monuments · Shivamogga',
        question: 'What are the four dramatic streams that make up Jog Falls (253 m) on the Sharavathi River?',
        options: [
          'Ganga, Yamuna, Kaveri, and Tungabhadra',
          'Raja, Rani, Roarer, and Rocket',
          'Indra, Surya, Vayu, and Agni',
          'Shiva, Shakti, Garuda, and Nandi'
        ],
        correct: 1,
        explanation: 'Jog Falls in Shivamogga plunges 253 meters through Western Ghats cliffs in four distinct streams named Raja, Rani, Roarer, and Rocket.'
      },
      {
        category: '✦ Sacred Sites · Shravanabelagola',
        question: 'Which 10th-century monolithic granite statue in Shravanabelagola stands 57 feet tall as the world’s tallest monolithic statue?',
        options: [
          'Vijaya Vittala',
          'Narasimha of Hampi',
          'Gommateshwara (Bahubali)',
          'Channakeshava of Belur'
        ],
        correct: 2,
        explanation: 'Carved from a single granite hill in the 10th century CE, the 57-foot Gommateshwara (Bahubali) statue is anointed during the grand Mahamastakabhisheka.'
      },
      {
        category: '✦ Royal Flavours · Mysore',
        question: 'Who invented Royal Mysore Pak in the palace kitchens for Maharaja Krishna Raja Wadiyar IV?',
        options: [
          'Chef Kakasura Madappa',
          'Saint Baba Budan',
          'Architect Henry Irwin',
          'King Krishnadevaraya'
        ],
        correct: 0,
        explanation: 'Royal palace chef Kakasura Madappa created Mysore Pak using pure desi ghee, gram flour, and saffron sugar syrup for Maharaja Krishna Raja Wadiyar IV.'
      },
      {
        category: '✦ Royal Flavours · Chikmagalur',
        question: 'How did Karnataka become the cradle of Indian coffee in the 17th century?',
        options: [
          'Portuguese traders planted estates in Hampi',
          'Sufi saint Baba Budan brought seven coffee beans from Yemen',
          'Wadiyar kings imported roasted beans from Europe',
          'Tipu Sultan discovered wild coffee in Bidar'
        ],
        correct: 1,
        explanation: 'In the 17th century, Sufi saint Baba Budan brought seven coffee beans from Yemen and planted them in the misty hills of Chikmagalur.'
      },
      {
        category: '✦ Living Traditions · Bidar',
        question: 'What gives Bidriware silver-inlay metalcraft its signature deep matte black finish?',
        options: [
          'Natural vegetable dye from Channapatna',
          'Sandalwood oil and charcoal glaze',
          'Historic soil gathered from inside Bidar Fort ramparts',
          'Molten silver electroplating'
        ],
        correct: 2,
        explanation: 'Bidriware artisans engrave a zinc-copper alloy with pure silver wire and blacken it using mineral-rich soil collected from inside Bidar Fort.'
      },
      {
        category: '✦ Sacred Sites · Badami',
        question: 'Which 6th-century dynasty carved the red sandstone cave temples overlooking Agastya Lake at Badami?',
        options: [
          'Badami Chalukyas',
          'Hoysala Empire',
          'Wadiyar Dynasty',
          'Adil Shahi Sultanate'
        ],
        correct: 0,
        explanation: 'The Badami Chalukyas (543–757 CE) hollowed four monumental Hindu and Jain cave sanctuaries at Vatapi (Badami) and pioneered the Vesara style.'
      },
      {
        category: '✦ Sacred Sites · Pattadakal',
        question: 'Which UNESCO World Heritage site in Bagalkot blends northern Nagara and southern Dravidian temple towers side by side?',
        options: [
          'Pattadakal Monumental Ensembles',
          'Chitradurga Stone Fortress',
          'Murudeshwar Raja Gopuram',
          'Chamundi Hill Shrine'
        ],
        correct: 0,
        explanation: 'Pattadakal (UNESCO 1987) served as the Chalukya coronation town and showcases ten grand sandstone temples uniting Nagara and Dravida architecture.'
      },
      {
        category: '✦ Sacred Sites · Belur',
        question: 'Which Hoysala king commissioned the Chennakeshava Temple at Belur in 1117 CE?',
        options: [
          'King Vishnuvardhana',
          'Pulakeshin II',
          'Emperor Krishnadevaraya',
          'Yaduraya Wodeyar'
        ],
        correct: 0,
        explanation: 'King Vishnuvardhana commissioned the Chennakeshava Temple at Belur, celebrated for its chloritic schist soapstone carvings and 42 madanika bracket figures.'
      },
      {
        category: '✦ Sacred Sites · Chitradurga',
        question: 'What is Chitradurga Fort popularly known as in Kannada due to its seven concentric defensive walls?',
        options: [
          'Yelu Suttina Kote (The Seven-Ringed Citadel)',
          'Nava Ratna Durga',
          'Swarna Giri Kote',
          'Tungabhadra Watchtower'
        ],
        correct: 0,
        explanation: 'Chitradurga Fort is famous as Yelu Suttina Kote—the Seven-Ringed Citadel—renowned for its granitic ramparts, secret water reservoirs, and Onake Obavva’s heroism.'
      },
      {
        category: '✦ Living Traditions · Channapatna',
        question: 'Which natural wood is traditionally hand-turned and colored with vegetable dyes to craft Channapatna toys?',
        options: [
          'Wrightia tinctoria (Ivory Wood)',
          'Black Basalt',
          'Burmese Teak',
          'Chloritic Schist'
        ],
        correct: 0,
        explanation: 'Artisans in Channapatna ("Gombegala Ooru") turn Wrightia tinctoria (Ivory Wood) and finish each toy with safe vegetable dyes and shellac polish.'
      },
      {
        category: '✦ Living Traditions · Mysore',
        question: 'Which royal silk weaving institution produces GI-tagged Mysore Silk with pure silver and 24-karat gold zari?',
        options: [
          'KSIC Royal Looms',
          'Vijayanagara Chitragar Guild',
          'Bagalkot Tope Teni Looms',
          'Bidar Silver Guild'
        ],
        correct: 0,
        explanation: 'KSIC Royal Looms weave pure mulberry silk electroplated with 0.65% pure silver and 0.06% 24-karat gold zari thread.'
      },
      {
        category: '✦ Living Traditions · Coastal Canara',
        question: 'Which traditional all-night folk theatre of Coastal Karnataka features towering Muguta headgear and Chande drumming?',
        options: [
          'Yakshagana',
          'Dollu Kunitha',
          'Harikatha',
          'Kamsale'
        ],
        correct: 0,
        explanation: 'Yakshagana brings Mahabharata and Ramayana epics to life through all-night performances with vibrant makeup, Muguta crowns, and Chande percussion.'
      },
      {
        category: '✦ Living Traditions · Bagalkot',
        question: 'What is the signature interlocking red silk pallu joint technique famous on Ilkal handloom sarees?',
        options: [
          'Tope Teni',
          'Gesso Gold Leaf',
          'Bidri Inlay',
          'Vesara Arch'
        ],
        correct: 0,
        explanation: 'Ilkal sarees are renowned for the "Tope Teni" interlocking loop technique joining the cotton body to the red silk pallu, often paired with Kasuti embroidery.'
      },
      {
        category: '✦ Royal Flavours · Dharwad',
        question: 'What is the key dairy ingredient that gives GI-protected Dharwad Peda its rich caramelized flavor?',
        options: [
          'Dharwadi buffalo milk solids',
          'Coconut cream',
          'Ragi malt',
          'Cashew paste'
        ],
        correct: 0,
        explanation: 'Dharwad Peda is slow-roasted from caramelized milk solids of Dharwadi buffalo milk and dusted with fine castor sugar.'
      },
      {
        category: '✦ Royal Flavours · Old Mysuru',
        question: 'Which traditional steamed finger-millet dish is paired with herbal lentil broth (Bassaru) across rural Karnataka?',
        options: [
          'Ragi Mudde',
          'Dharwad Peda',
          'Neer Dosa',
          'Chitranna'
        ],
        correct: 0,
        explanation: 'Ragi Mudde (steamed finger-millet balls) served with steaming Bassaru or Upsaaru broth is a nutrient-rich staple of Old Mysuru and Hassan.'
      },
      {
        category: '✦ Heritage Map · Hampi',
        question: 'Along which sacred river did Harihara and Bukka establish the Vijayanagara imperial capital in 1336 CE?',
        options: [
          'Tungabhadra River',
          'Sharavathi River',
          'Malaprabha River',
          'Netravati River'
        ],
        correct: 0,
        explanation: 'The Vijayanagara Heartland flourished along the granite banks of the Tungabhadra River, preserving over 1,600 monuments across 41 square kilometers.'
      },
      {
        category: '✦ Living Traditions · Kinhal',
        question: 'Which Vijayanagara-era artisan guild lineage crafts Kinhal lacquered woodcraft using natural mineral pigments?',
        options: [
          'Chitragar artisans',
          'Adil Shahi masons',
          'Channapatna turners',
          'Bidriware smiths'
        ],
        correct: 0,
        explanation: 'Kinhal lacquered woodcraft is preserved by Chitragar descendants of the artists who carved royal thrones and murals in Hampi.'
      }
    ];

    const QUESTIONS_PER_ROUND = 8;
    let lastRoundQuestions = new Set();
    let questions = [];
    let userAnswers = [];

    function getVisualForQuestion(q) {
      const cat = (q.category + ' ' + q.question).toLowerCase();
      if (cat.includes('chariot')) return { img: 'assets/images/monuments/vittala_stone_chariot.webp', badge: '✦ Interactive 3D', caption: 'Vittala Stone Chariot · Hampi' };
      if (cat.includes('amba vilas') || cat.includes('dasara')) return { img: 'assets/images/monuments/mysore_palace.webp', badge: '✦ Interactive 3D', caption: 'Amba Vilas Palace · Mysore' };
      if (cat.includes('gol gumbaz')) return { img: 'assets/images/monuments/gol_gumbaz.webp', badge: '✦ Interactive 3D', caption: 'Gol Gumbaz · Vijayapura' };
      if (cat.includes('jog falls')) return { img: 'assets/images/monuments/jog_falls.webp', badge: '✦ Interactive 3D', caption: 'Jog Falls · Shivamogga' };
      if (cat.includes('shravanabelagola')) return { img: 'assets/images/monuments/shravanabelagola.webp', badge: '✦ Sacred Monolith', caption: 'Gommateshwara · Shravanabelagola' };
      if (cat.includes('mysore pak')) return { img: 'assets/images/food/mysore_pak_royal.webp', badge: '✦ Royal Kitchen', caption: 'Royal Mysore Pak · 1935' };
      if (cat.includes('coffee') || cat.includes('chikmagalur')) return { img: 'assets/images/food/filter_coffee.webp', badge: '✦ Malnad Heritage', caption: 'Chikmagalur Filter Coffee' };
      if (cat.includes('bidriware')) return { img: 'assets/images/crafts/bidriware.webp', badge: '✦ GI Craft · Bidar', caption: 'Bidriware Silver Inlay' };
      if (cat.includes('badami')) return { img: 'assets/images/monuments/badami_caves.webp', badge: '✦ Rock-Cut Heritage', caption: 'Badami Cave Temples' };
      if (cat.includes('pattadakal')) return { img: 'assets/images/monuments/pattadakal.webp', badge: '✦ UNESCO 1987', caption: 'Pattadakal Temples' };
      if (cat.includes('belur')) return { img: 'assets/images/monuments/belur_chennakeshava.webp', badge: '✦ UNESCO 2023', caption: 'Chennakeshava Temple · Belur' };
      if (cat.includes('chitradurga')) return { img: 'assets/images/monuments/chitradurga_fort.webp', badge: '✦ Granite Citadel', caption: 'Chitradurga Fort' };
      if (cat.includes('channapatna')) return { img: 'assets/images/crafts/channapatna_toys.webp', badge: '✦ GI Toy Craft', caption: 'Channapatna Wooden Toys' };
      if (cat.includes('ksic') || cat.includes('mysore silk')) return { img: 'assets/images/crafts/mysore_silk.webp', badge: '✦ Royal Looms', caption: 'Royal Mysore Silk & Zari' };
      if (cat.includes('yakshagana') || cat.includes('coastal canara') || cat.includes('muguta')) return { img: 'assets/images/crafts/yakshagana.webp', badge: '✦ Coastal Theatre', caption: 'Yakshagana Folk Drama' };
      if (cat.includes('ilkal') || cat.includes('tope teni')) return { img: 'assets/images/crafts/ilkal_saree.webp', badge: '✦ Bagalkot Looms', caption: 'Ilkal Handloom & Kasuti' };
      if (cat.includes('dharwad')) return { img: 'assets/images/food/dharwad_peda.webp', badge: '✦ GI Sweet', caption: 'Dharwad Milk Peda' };
      if (cat.includes('ragi mudde')) return { img: 'assets/images/food/ragi_mudde_steaming.webp', badge: '✦ Rural Staple', caption: 'Ragi Mudde & Bassaru' };
      if (cat.includes('kinhal')) return { img: 'assets/images/crafts/kinhal_craft_royal.webp', badge: '✦ Chitragar Guild', caption: 'Kinhal Lacquered Woodcraft' };
      return { img: 'assets/images/monuments/hampi_ruins.webp', badge: '✦ UNESCO 1986', caption: 'Vijayanagara Heartland · Hampi' };
    }

    function shuffleArray(arr) {
      const copy = arr.slice();
      for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
      }
      return copy;
    }

    function buildRoundQuestions() {
      const unseen = shuffleArray(questionBank.filter((q) => !lastRoundQuestions.has(q.question)));
      const seen = shuffleArray(questionBank.filter((q) => lastRoundQuestions.has(q.question)));
      const picked = [...unseen, ...seen].slice(0, QUESTIONS_PER_ROUND);
      lastRoundQuestions = new Set(picked.map((q) => q.question));
      userAnswers = new Array(picked.length).fill(null);

      questions = picked.map((q) => {
        const indexedOptions = q.options.map((text, idx) => ({
          text,
          isCorrect: idx === q.correct
        }));
        const shuffledOptions = shuffleArray(indexedOptions);
        const visual = getVisualForQuestion(q);
        return {
          category: q.category,
          question: q.question,
          options: shuffledOptions.map((o) => o.text),
          correct: shuffledOptions.findIndex((o) => o.isCorrect),
          explanation: q.explanation,
          image: visual.img,
          badge: visual.badge,
          caption: visual.caption
        };
      });
    }

    buildRoundQuestions();

    const stepLabel = document.getElementById('quizStepLabel');
    const categoryPill = document.getElementById('quizCategoryPill');
    const scorePill = document.getElementById('quizScorePill');
    const xpPill = document.getElementById('quizXpPill');
    const progressFill = document.getElementById('quizProgressFill');
    const timelineNodes = document.getElementById('quizTimelineNodes');
    const dotsRow = document.getElementById('quizDotsRow');
    const archwayImg = document.getElementById('quizArchwayImg');
    const archwayBadge = document.getElementById('quizArchwayBadge');
    const archwayCaption = document.getElementById('quizArchwayCaption');
    const questionStage = document.getElementById('quizQuestionStage');
    const questionText = document.getElementById('quizQuestionText');
    const optionsGrid = document.getElementById('quizOptionsGrid');
    const feedbackBox = document.getElementById('quizFeedbackBox');
    const feedbackBadge = document.getElementById('quizFeedbackBadge');
    const feedbackText = document.getElementById('quizFeedbackText');
    const prevBtn = document.getElementById('quizPrevBtn');
    const nextBtn = document.getElementById('quizNextBtn');
    const resultsStage = document.getElementById('quizResultsStage');
    const resultsRank = document.getElementById('quizResultsRank');
    const resultsScore = document.getElementById('quizResultsScore');
    const resultsSummary = document.getElementById('quizResultsSummary');
    const retakeBtn = document.getElementById('quizRetakeBtn');
    const askLipiBtn = document.getElementById('quizAskLipiBtn');

    let currentIdx = 0;
    let score = 0;

    function updateProgressUI() {
      const pct = questions.length > 1 ? (currentIdx / (questions.length - 1)) * 100 : 100;
      if (progressFill) progressFill.style.width = `${pct}%`;

      if (timelineNodes) {
        timelineNodes.innerHTML = questions.map((_, idx) => {
          let cls = 'quiz-timeline-node';
          if (idx === currentIdx) cls += ' is-current';
          else if (userAnswers[idx] !== null || idx < currentIdx) cls += ' is-done';
          return `<span class="${cls}">${idx + 1}</span>`;
        }).join('');
      }

      if (dotsRow) {
        dotsRow.innerHTML = questions.map((_, idx) => {
          let cls = 'quiz-dot';
          if (idx === currentIdx) cls += ' is-current';
          else if (userAnswers[idx] !== null || idx < currentIdx) cls += ' is-done';
          return `<span class="${cls}"></span>`;
        }).join('');
      }
    }

    function applyAnsweredUI(selectedIdx) {
      const q = questions[currentIdx];
      const buttons = optionsGrid.querySelectorAll('.quiz-option-btn');
      const isCorrect = selectedIdx === q.correct;

      buttons.forEach((btn, idx) => {
        btn.disabled = true;
        if (idx === q.correct) btn.classList.add('is-correct');
        else if (idx === selectedIdx) btn.classList.add('is-wrong');
      });

      feedbackBox.hidden = false;
      feedbackBox.classList.remove('is-correct', 'is-wrong');
      feedbackBox.classList.add(isCorrect ? 'is-correct' : 'is-wrong');
      feedbackBadge.textContent = isCorrect ? '✓ Correct! +100 XP · Heritage Mastered' : '✕ Not quite — Here is what we learned:';
      feedbackText.textContent = q.explanation;

      nextBtn.textContent = currentIdx === questions.length - 1 ? 'See My Results →' : 'Next Question →';
      nextBtn.hidden = false;
    }

    function renderQuestion() {
      const q = questions[currentIdx];
      const existingAns = userAnswers[currentIdx];

      questionStage.hidden = false;
      resultsStage.hidden = true;
      feedbackBox.hidden = true;
      feedbackBox.classList.remove('is-correct', 'is-wrong');
      nextBtn.hidden = true;

      const pad = (n) => String(n).padStart(2, '0');
      stepLabel.textContent = `QUESTION ${pad(currentIdx + 1)} OF ${pad(questions.length)}`;
      categoryPill.textContent = q.category;
      scorePill.textContent = `Score: ${score} / ${questions.length}`;
      if (xpPill) xpPill.textContent = `+${score * 100} XP`;
      if (prevBtn) prevBtn.disabled = currentIdx === 0;

      if (archwayImg) {
        archwayImg.src = q.image;
        archwayImg.alt = q.caption;
      }
      if (archwayBadge) archwayBadge.textContent = q.badge;
      if (archwayCaption) archwayCaption.textContent = q.caption;

      const firstChar = q.question.charAt(0);
      const restText = q.question.slice(1);
      questionText.innerHTML = `<span class="quiz-dropcap">${firstChar}</span>${restText}`;

      optionsGrid.innerHTML = '';
      const keys = ['A', 'B', 'C', 'D'];
      q.options.forEach((optText, idx) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'quiz-option-btn';
        btn.innerHTML = `<span class="quiz-option-key">${keys[idx]}</span><span>${optText}</span>`;
        btn.addEventListener('click', () => handleAnswer(idx));
        optionsGrid.appendChild(btn);
      });

      if (existingAns !== null) {
        applyAnsweredUI(existingAns);
      }

      updateProgressUI();
    }

    function handleAnswer(selectedIdx) {
      if (userAnswers[currentIdx] !== null) return;
      userAnswers[currentIdx] = selectedIdx;

      const q = questions[currentIdx];
      if (selectedIdx === q.correct) score += 1;
      scorePill.textContent = `Score: ${score} / ${questions.length}`;
      if (xpPill) xpPill.textContent = `+${score * 100} XP`;

      applyAnsweredUI(selectedIdx);
      updateProgressUI();
    }

    function showResults() {
      questionStage.hidden = true;
      resultsStage.hidden = false;
      if (progressFill) progressFill.style.width = '100%';

      let rank = 'Karnataka Explorer';
      let summary = 'A great start! Explore the 3D Monuments, Royal Flavours, and Crafts sections again or ask Lipi AI to uncover more stories.';
      if (score === questions.length) {
        rank = 'Grand Vijayanagara Laureate';
        summary = 'Flawless score! You have mastered every architectural marvel, sacred site, royal delicacy, and living craft in Kala Smriti.';
      } else if (score >= 6) {
        rank = 'Royal Heritage Scholar';
        summary = 'Impressive knowledge of Karnataka’s dynasties, temple architecture, culinary secrets, and GI-tagged traditions.';
      } else if (score >= 4) {
        rank = 'Deccan Chronicler';
        summary = 'Well done! You picked up key highlights across Hampi, Mysore, Vijayapura, and Shivamogga.';
      }

      resultsRank.textContent = rank;
      resultsScore.textContent = `Final Score: ${score} / ${questions.length} (${score * 100} XP)`;
      resultsSummary.textContent = summary;
    }

    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        if (currentIdx > 0) {
          currentIdx -= 1;
          renderQuestion();
        }
      });
    }

    nextBtn.addEventListener('click', () => {
      if (currentIdx < questions.length - 1) {
        currentIdx += 1;
        renderQuestion();
      } else {
        showResults();
      }
    });

    retakeBtn.addEventListener('click', () => {
      currentIdx = 0;
      score = 0;
      buildRoundQuestions();
      renderQuestion();
    });

    if (askLipiBtn) {
      askLipiBtn.addEventListener('click', () => {
        const trigger = document.getElementById('lipiStandingTrigger');
        if (trigger) trigger.click();
      });
    }

    renderQuestion();
  }

  // =========================================================================
  // 12. INTERACTIVE FOOTER LINKS & ACTION BUTTONS
  // =========================================================================
  initFooterLinks();

  function initFooterLinks() {
    const watchBtn = document.getElementById('footerWatchIntroBtn');
    const askLipiBtn = document.getElementById('footerAskLipiBtn');

    if (watchBtn) {
      watchBtn.addEventListener('click', () => {
        document.getElementById('watchIntroBtn')?.click();
      });
    }

    if (askLipiBtn) {
      askLipiBtn.addEventListener('click', () => {
        document.getElementById('lipiStandingTrigger')?.click();
      });
    }

    document.querySelectorAll('#royalFooter [data-footer-model]').forEach((link) => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        const modelKey = link.getAttribute('data-footer-model');
        const targetSection = document.getElementById('monuments3d');
        if (targetSection) {
          targetSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
        const chip = document.querySelector(`.monument-chip-btn[data-model="${modelKey}"]`);
        if (chip) chip.click();
      });
    });

    document.querySelectorAll('#royalFooter a[href^="#"]:not([data-footer-model])').forEach((link) => {
      link.addEventListener('click', (e) => {
        const href = link.getAttribute('href');
        if (!href || href === '#') return;
        const target = document.querySelector(href);
        if (target) {
          e.preventDefault();
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    });

    // Heritage Map & Sacred Sites cards -> open dedicated region.html subwebpage
    document.querySelectorAll('.heritage-monument-card[data-region]').forEach((card) => {
      const openRegion = () => {
        const slug = card.getAttribute('data-region');
        if (slug) {
          window.location.href = `region.html?region=${encodeURIComponent(slug)}`;
        }
      };
      card.addEventListener('click', openRegion);
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openRegion();
        }
      });
    });

    // Live Interactive Heritage Map with User GPS Location & Directions
    initLiveHeritageMap();
  }

  function initLiveHeritageMap() {
    const mapEl = document.getElementById('karnatakaLiveMap');
    if (!mapEl || typeof L === 'undefined') return;

    const HERITAGE_LOCATIONS = [
      { id: 'hampi', name: 'Hampi (Vittala & Virupaksha)', kicker: '✦ Vijayanagara · UNESCO 1986', lat: 15.3350, lng: 76.4600, img: 'assets/images/monuments/hampi_ruins.webp' },
      { id: 'mysore', name: 'Amba Vilas Palace (Mysore)', kicker: '✦ Wadiyar Royal Capital', lat: 12.3052, lng: 76.6552, img: 'assets/images/monuments/mysore_palace.webp' },
      { id: 'badami', name: 'Badami Cave Temples', kicker: '✦ Bagalkot · Chalukya Cradle', lat: 15.9189, lng: 75.6768, img: 'assets/images/monuments/badami_caves.webp' },
      { id: 'golgumbaz', name: 'Gol Gumbaz (Vijayapura)', kicker: '✦ Deccan · Whispering Dome', lat: 16.8302, lng: 75.7357, img: 'assets/images/monuments/gol_gumbaz.webp' },
      { id: 'belur', name: 'Chennakeshava Temple (Belur)', kicker: '✦ Hassan · UNESCO 2023', lat: 13.1623, lng: 75.8606, img: 'assets/images/monuments/belur_chennakeshava.webp' },
      { id: 'chitradurga', name: 'Chitradurga Fort', kicker: '✦ Seven-Ringed Citadel', lat: 14.2194, lng: 76.3970, img: 'assets/images/monuments/chitradurga_fort.webp' },
      { id: 'shravanabelagola', name: 'Gommateshwara (Shravanabelagola)', kicker: '✦ 57ft Monolithic Statue', lat: 12.8576, lng: 76.4876, img: 'assets/images/monuments/shravanabelagola.webp' },
      { id: 'pattadakal', name: 'Pattadakal Temples', kicker: '✦ Bagalkot · UNESCO 1987', lat: 15.9489, lng: 75.8168, img: 'assets/images/monuments/pattadakal.webp' },
      { id: 'jogfalls', name: 'Jog Falls (Shivamogga)', kicker: '✦ 253m Plunge Waterfall', lat: 14.2294, lng: 74.8124, img: 'assets/images/monuments/jog_falls.webp' },
      { id: 'murudeshwar', name: 'Murudeshwar Temple', kicker: '✦ Coastal Canara · Arabian Sea', lat: 14.0942, lng: 74.4845, img: 'assets/images/monuments/murudeshwar.webp' }
    ];

    const map = L.map('karnatakaLiveMap', { scrollWheelZoom: false }).setView([14.75, 75.85], 7);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 18
    }).addTo(map);

    const statusEl = document.getElementById('mapLocationStatus');
    const locateBtn = document.getElementById('locateUserBtn');
    const fitAllBtn = document.getElementById('mapFitAllBtn');
    const siteListEl = document.getElementById('mapSiteList');
    const routeImg = document.getElementById('routeSiteImg');
    const routeKicker = document.getElementById('routeSiteKicker');
    const routeTitle = document.getElementById('routeSiteTitle');
    const routeDist = document.getElementById('routeDistanceVal');
    const routeDur = document.getElementById('routeDurationVal');
    const dirLink = document.getElementById('mapDirectionsLink');

    let userPos = null;
    let userMarker = null;
    let routeLayer = null;
    let selectedId = HERITAGE_LOCATIONS[0].id;
    const markers = {};

    function haversineKm(lat1, lon1, lat2, lon2) {
      const R = 6371;
      const dLat = ((lat2 - lat1) * Math.PI) / 180;
      const dLon = ((lon2 - lon1) * Math.PI) / 180;
      const a =
        Math.sin(dLat / 2) ** 2 +
        Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLon / 2) ** 2;
      return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    }

    function formatDriveTime(minutes) {
      const mins = Math.round(minutes);
      if (mins < 60) return `${mins} min`;
      const hrs = Math.floor(mins / 60);
      const rem = mins % 60;
      return rem > 0 ? `${hrs} hr ${rem} min` : `${hrs} hr`;
    }

    function buildMarkerIcon(active) {
      return L.divIcon({
        className: '',
        html: `<div class="ks-map-marker${active ? ' is-active' : ''}"></div>`,
        iconSize: [28, 28],
        iconAnchor: [14, 28],
        popupAnchor: [0, -26]
      });
    }

    HERITAGE_LOCATIONS.forEach((site) => {
      const m = L.marker([site.lat, site.lng], { icon: buildMarkerIcon(site.id === selectedId) }).addTo(map);
      m.bindPopup(`<strong>${site.name}</strong><br><small>${site.kicker}</small>`);
      m.on('click', () => selectSite(site.id));
      markers[site.id] = m;
    });

    function renderSiteList() {
      if (!siteListEl) return;
      const sorted = HERITAGE_LOCATIONS.slice().sort((a, b) => {
        if (!userPos) return 0;
        return haversineKm(userPos.lat, userPos.lng, a.lat, a.lng) - haversineKm(userPos.lat, userPos.lng, b.lat, b.lng);
      });

      siteListEl.innerHTML = sorted.map((site) => {
        const dist = userPos ? `${Math.round(haversineKm(userPos.lat, userPos.lng, site.lat, site.lng))} km` : 'View';
        return `
          <button type="button" class="live-map-site-item${site.id === selectedId ? ' active' : ''}" data-site-id="${site.id}">
            <span>${site.name}</span>
            <span class="live-map-site-dist">${dist}</span>
          </button>
        `;
      }).join('');

      siteListEl.querySelectorAll('.live-map-site-item').forEach((btn) => {
        btn.addEventListener('click', () => selectSite(btn.getAttribute('data-site-id')));
      });
    }

    async function drawRouteToSite(site) {
      if (routeLayer) {
        map.removeLayer(routeLayer);
        routeLayer = null;
      }

      if (!userPos) {
        if (routeDist) routeDist.textContent = 'Enable GPS';
        if (routeDur) routeDur.textContent = 'Live Route';
        if (dirLink) {
          dirLink.href = `https://www.google.com/maps/dir/?api=1&destination=${site.lat},${site.lng}&travelmode=driving`;
        }
        return;
      }

      if (dirLink) {
        dirLink.href = `https://www.google.com/maps/dir/?api=1&origin=${userPos.lat},${userPos.lng}&destination=${site.lat},${site.lng}&travelmode=driving`;
      }

      const straightKm = haversineKm(userPos.lat, userPos.lng, site.lat, site.lng);
      if (routeDist) routeDist.textContent = `${Math.round(straightKm)} km`;
      if (routeDur) routeDur.textContent = formatDriveTime((straightKm / 55) * 60);

      try {
        const url = `https://router.project-osrm.org/route/v1/driving/${userPos.lng},${userPos.lat};${site.lng},${site.lat}?overview=full&geometries=geojson`;
        const res = await fetch(url);
        if (res.ok) {
          const data = await res.json();
          const route = data.routes && data.routes[0];
          if (route && route.geometry && route.geometry.coordinates) {
            const latLngs = route.geometry.coordinates.map(([lon, lat]) => [lat, lon]);
            routeLayer = L.polyline(latLngs, { color: '#f3d27a', weight: 4, opacity: 0.9 }).addTo(map);
            map.fitBounds(routeLayer.getBounds(), { padding: [36, 36] });
            if (routeDist) routeDist.textContent = `${Math.round(route.distance / 1000)} km`;
            if (routeDur) routeDur.textContent = formatDriveTime(route.duration / 60);
            return;
          }
        }
      } catch (_) {}

      routeLayer = L.polyline([[userPos.lat, userPos.lng], [site.lat, site.lng]], {
        color: '#f3d27a',
        weight: 3,
        dashArray: '6 8',
        opacity: 0.85
      }).addTo(map);
      map.fitBounds(routeLayer.getBounds(), { padding: [40, 40] });
    }

    function selectSite(id) {
      const site = HERITAGE_LOCATIONS.find((s) => s.id === id) || HERITAGE_LOCATIONS[0];
      selectedId = site.id;

      Object.entries(markers).forEach(([k, m]) => {
        m.setIcon(buildMarkerIcon(k === selectedId));
      });
      markers[selectedId].openPopup();

      if (routeImg) routeImg.src = site.img;
      if (routeKicker) routeKicker.textContent = site.kicker;
      if (routeTitle) routeTitle.textContent = site.name;

      renderSiteList();
      if (!userPos) {
        map.setView([site.lat, site.lng], 9, { animate: true });
      }
      drawRouteToSite(site);
    }

    if (locateBtn) {
      locateBtn.addEventListener('click', () => {
        if (!navigator.geolocation) {
          if (statusEl) statusEl.textContent = 'Geolocation is not supported by your browser.';
          return;
        }
        if (statusEl) statusEl.textContent = 'Detecting your live GPS location...';
        navigator.geolocation.getCurrentPosition(
          (pos) => {
            userPos = { lat: pos.coords.latitude, lng: pos.coords.longitude };
            if (userMarker) map.removeLayer(userMarker);
            userMarker = L.marker([userPos.lat, userPos.lng], {
              icon: L.divIcon({ className: '', html: '<div class="ks-map-user-marker"></div>', iconSize: [18, 18], iconAnchor: [9, 9] })
            }).addTo(map).bindPopup('<strong>Your Live Location</strong>');

            if (statusEl) statusEl.textContent = 'Live location connected — sites sorted by nearest distance.';
            const site = HERITAGE_LOCATIONS.find((s) => s.id === selectedId) || HERITAGE_LOCATIONS[0];
            renderSiteList();
            drawRouteToSite(site);
          },
          () => {
            if (statusEl) statusEl.textContent = 'Location permission denied. Using Bengaluru as sample origin for directions.';
            userPos = { lat: 12.9716, lng: 77.5946 };
            if (userMarker) map.removeLayer(userMarker);
            userMarker = L.marker([userPos.lat, userPos.lng], {
              icon: L.divIcon({ className: '', html: '<div class="ks-map-user-marker"></div>', iconSize: [18, 18], iconAnchor: [9, 9] })
            }).addTo(map).bindPopup('<strong>Bengaluru (Default Origin)</strong>');
            const site = HERITAGE_LOCATIONS.find((s) => s.id === selectedId) || HERITAGE_LOCATIONS[0];
            renderSiteList();
            drawRouteToSite(site);
          },
          { enableHighAccuracy: true, timeout: 10000 }
        );
      });
    }

    if (fitAllBtn) {
      fitAllBtn.addEventListener('click', () => {
        const pts = HERITAGE_LOCATIONS.map((s) => [s.lat, s.lng]);
        if (userPos) pts.push([userPos.lat, userPos.lng]);
        map.fitBounds(pts, { padding: [32, 32] });
      });
    }

    renderSiteList();
    selectSite(selectedId);
  }

});
