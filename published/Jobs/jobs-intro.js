/* A short, local brand introduction. This must never gate opening saved work. */
(() => {
  // The seasonal decoration is local, optional and automatically expires.
  const newYear2027 = () => {
    const date = new Date();
    return date.getFullYear() === 2027 && date.getMonth() === 0 && date.getDate() === 1;
  };

  function addNewYear(parent, staticOnly = false) {
    if (!newYear2027()) return null;
    const greeting = document.createElement('div');
    greeting.className = 'jobs-newyear-greeting' + (staticOnly ? ' is-static' : '');
    if (staticOnly) {
      greeting.setAttribute('role', 'status');
      greeting.innerHTML = '<span>Happy New Year<br><strong>2027</strong></span>';
    } else {
      const picture = document.createElement('img');
      picture.src = new URL('./jobs-newyear-2027.gif', document.baseURI).href;
      picture.alt = 'Happy New Year 2027';
      picture.addEventListener('error', () => greeting.remove(), { once: true });
      greeting.append(picture);
    }
    parent.append(greeting);
    return greeting;
  }

  function start(startTime) {
    const intro = document.getElementById('jobs-startup');
    const app = document.getElementById('app');
    const skip = intro?.querySelector('[data-intro-skip]');
    const stage = intro?.querySelector('.jobs-drawing');
    if (!intro || !app || !skip || !stage) return;
    if (location.hash.startsWith('#quote=') || location.hash.startsWith('#jobs-nearby=') || document.documentElement.dataset.jobsNearby) return;
    if (new URLSearchParams(location.search).get('demo') === 'zone-sketch') return;
    const status = value => { intro.dataset.introStatus = value; };
    status('controller-loaded');

    const sessionKey = 'jobs-intro-seen-v2';
    let reducedMotion;
    try {
      reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
      if (sessionStorage.getItem(sessionKey) === '1') { status('already-seen'); return; }
      if (getComputedStyle(document.documentElement).getPropertyValue('--jobs-intro-ready').trim() !== '2') { status('stylesheet-not-ready'); return; }
    } catch (error) {
      status('startup-error: ' + error.message);
      // With restricted storage or an unsupported browser, open the workspace.
      return;
    }
    if (reducedMotion.matches) {
      status('reduced-motion');
      // Respect the preference and retain immediate workspace access.
      const greeting = sessionStorage.getItem('jobs-newyear-static-seen-2027') !== '1' ? addNewYear(document.body, true) : null;
      if (greeting) {
        sessionStorage.setItem('jobs-newyear-static-seen-2027', '1');
        setTimeout(() => greeting.remove(), 3200);
      }
      return;
    }

    const previousFocus = document.activeElement;
    const previousInert = app.inert;
    const previousAriaHidden = app.getAttribute('aria-hidden');
    const removers = [];
    let greeting;
    let autoTimer;
    let frame;
    let exitTimer;
    let state = 'opening';
    let keyboardExit = false;
    let pointer = null;
    let lastTap = null;

    function listen(target, type, handler, options) {
      target.addEventListener(type, handler, options);
      removers.push(() => target.removeEventListener(type, handler, options));
    }

    function focusWithoutScroll(element) {
      if (!element?.isConnected || element.closest('[inert], [hidden]')) return;
      const tabindex = element.getAttribute('tabindex');
      const temporaryTabindex = element.tabIndex < 0 && tabindex === null;
      if (temporaryTabindex) element.setAttribute('tabindex', '-1');
      try { element.focus({ preventScroll: true }); } catch { /* Focus is optional. */ }
      if (temporaryTabindex) {
        // Removing tabindex from a focused heading immediately blurs it in Chrome.
        // Keep it programmatically focusable until the user moves on naturally.
        if (document.activeElement === element) element.addEventListener('blur', () => element.removeAttribute('tabindex'), { once: true });
        else element.removeAttribute('tabindex');
      }
    }

    function finish() {
      if (state === 'done') return;
      state = 'done';
      status('finished: ' + intro.dataset.introStatus);
      clearTimeout(autoTimer);
      clearTimeout(exitTimer);
      removers.splice(0).forEach(remove => remove());
      const focusWasInside = intro.contains(document.activeElement);
      intro.hidden = true;
      cancelAnimationFrame(frame);
      stage.replaceChildren();
      greeting?.remove();
      app.inert = previousInert;
      if (previousAriaHidden === null) app.removeAttribute('aria-hidden');
      else app.setAttribute('aria-hidden', previousAriaHidden);
      if (!focusWasInside || previousInert) return;
      if (previousFocus && previousFocus !== document.body && previousFocus !== document.documentElement && previousFocus.isConnected) {
        focusWithoutScroll(previousFocus);
      } else {
        // Keyboard dismissal lands at the workspace heading; automatic dismissal
        // retains the normal document tab order without selecting an action.
        focusWithoutScroll(keyboardExit ? app.querySelector('main h1, main h2, h1, button, a[href]') || app : app);
      }
    }

    function dismiss({ keyboard = false, immediate = false } = {}) {
      if (state === 'done') return;
      keyboardExit ||= keyboard;
      if (immediate) return finish();
      if (state === 'leaving') return;
      state = 'leaving';
      pointer = null;
      lastTap = null;
      clearTimeout(autoTimer);
      intro.classList.add('is-leaving');
      // Keep the overlay and inert workspace in place until the exit is finished,
      // so the dismissal gesture cannot activate an action underneath it.
      cancelAnimationFrame(frame);
      exitTimer = setTimeout(finish, 210);
    }

    try {
      intro.hidden = false;
      sessionStorage.setItem(sessionKey, '1');
      focusWithoutScroll(intro);
      app.inert = true;
      app.setAttribute('aria-hidden', 'true');
      state = 'visible';
      status('visible');
      greeting = addNewYear(intro);

      listen(intro, 'click', event => {
        event.preventDefault();
        event.stopPropagation();
        if (event.target.closest('[data-intro-skip]')) dismiss({ keyboard: event.detail === 0 });
      });
      listen(intro, 'dblclick', event => {
        event.preventDefault();
        event.stopPropagation();
        dismiss();
      });
      listen(intro, 'pointerdown', event => {
        if (state !== 'visible') return;
        if (!event.isPrimary || event.button !== 0) {
          pointer = null;
          lastTap = null;
          return;
        }
        pointer = { id: event.pointerId, x: event.clientX, y: event.clientY, at: performance.now() };
      });
      listen(intro, 'pointermove', event => {
        if (pointer && (event.pointerId !== pointer.id || Math.hypot(event.clientX - pointer.x, event.clientY - pointer.y) > 12)) {
          pointer = null;
          lastTap = null;
        }
      });
      listen(intro, 'pointercancel', () => { pointer = null; lastTap = null; });
      listen(intro, 'pointerup', event => {
        if (!pointer || event.pointerId !== pointer.id || state !== 'visible') return;
        const now = performance.now();
        const tapped = now - pointer.at <= 450 && Math.hypot(event.clientX - pointer.x, event.clientY - pointer.y) <= 12;
        pointer = null;
        if (!tapped) { lastTap = null; return; }
        if (lastTap && now - lastTap.at <= 500 && Math.hypot(event.clientX - lastTap.x, event.clientY - lastTap.y) <= 44) {
          event.preventDefault();
          event.stopPropagation();
          dismiss();
        } else lastTap = { x: event.clientX, y: event.clientY, at: now };
      });
      listen(document, 'keydown', event => {
        if (state === 'done') return;
        if (event.key === 'Escape') {
          event.preventDefault();
          event.stopPropagation();
          dismiss({ keyboard: true });
        } else if (event.key === 'Tab') {
          // The single skip control is the dialog's only tab stop.
          event.preventDefault();
          skip.focus({ preventScroll: true });
        }
      }, true);
      listen(document, 'visibilitychange', () => {
        if (document.hidden) dismiss({ immediate: true });
      });
      listen(window, 'pagehide', () => dismiss({ immediate: true }));
      const motionChanged = event => { if (event.matches) dismiss({ immediate: true }); };
      if (typeof reducedMotion.addEventListener === 'function') listen(reducedMotion, 'change', motionChanged);
      else if (typeof reducedMotion.addListener === 'function') {
        reducedMotion.addListener(motionChanged);
        removers.push(() => reducedMotion.removeListener(motionChanged));
      }
      // Start beside the application bootstrap. The timeout also releases the
      // workspace if a suspended tab or a stalled renderer stops delivering frames.
      autoTimer = setTimeout(() => dismiss({ immediate: true }), 3900);
      const render = createDrawing(stage);
      // If the main thread was busy on launch, still draw each key pose once.
      // Subsequent frames catch up against the same clock, with no extra wait.
      const poses = [215, 975, 1890, 2460, 2660];
      let pose = 0;
      function play(now) {
        if (state !== 'visible') return;
        try {
          const elapsed = now - startTime;
          const t = Math.min(elapsed, poses[pose] ?? Infinity);
          if (t === poses[pose]) pose++;
          const phase = render(t);
          if (intro.dataset.introStatus !== phase) status(phase);
          if (t >= 3150) dismiss();
          else frame = requestAnimationFrame(play);
        } catch {
          finish();
        }
      }
      play(startTime);
    } catch (error) {
      status('controller-error: ' + error.message);
      // The independent controller's failure path also restores the workspace.
      finish();
    }
  }

  // One coordinate system for the drawing, its printed inset and the clipboard.
  // The marks and totals belong to this fictional plan only.
  function createDrawing(stage) {
    const types = [
      { label: 'Smoke detectors', icon: 'smoke', colour: '#50eaff' },
      { label: 'Call points', icon: 'call', colour: '#ff6857' },
      { label: 'Emergency lights', icon: 'light', colour: '#bcf843' }
    ];
    const assets = [
      [-133, -72, 0], [-169, 0, 1], [-129, 81, 0], [-73, 0, 2], [0, -76, 0],
      [1, 61, 0], [36, 111, 1], [102, 0, 2], [128, -75, 0]
    ];
    const wallPaths = [
      'M-192 -14V-126H0', 'M0 -126H192V-16', 'M192 -16V92H68V132H14',
      'M-192 14V132H-38', 'M-192 -26H-105M-78 -26H-24M3 -26H83M110 -26H192',
      'M-192 27H-112M-85 27H-65V132M68 132V27H92M119 27H192', 'M-64 -126V-26M64 -126V-26'
    ];
    const planIcons = assets.map(([, , kind]) => {
      const type = types[kind];
      return `<g data-device="${type.icon}">
        <circle r="42" fill="${type.colour}" opacity=".09"/>
        <circle r="20" fill="none" stroke="${type.colour}" stroke-width="1.6"/>
        <use href="#jd-${type.icon}"/>
      </g>`;
    }).join('');
    const rows = types.map((type, i) => {
      const count = assets.filter(a => a[2] === i).length;
      return `<g transform="translate(0 ${60 + i * 43})">
        <g data-row>
          <use href="#jd-${type.icon}" transform="translate(-132 0) scale(.8)"/>
          <text x="-107" y="6" font-size="18" font-weight="600">${type.label}</text>
          <text x="97" y="6" text-anchor="end" font-size="17" font-weight="700">${count} / ${count}</text>
          <circle cx="133" cy="0" r="13" fill="#ccf8e7"/>
          <path d="M127 0l4 4 8-9" pathLength="1" stroke-dasharray="1" fill="none" stroke="#00795d" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.8"/>
        </g>
      </g>`;
    }).join('');

    // Keep the backdrop on separate layers. Repainting a large translucent SVG
    // pattern with the walls on every frame is expensive on high-DPI WebKit.
    stage.innerHTML = `<div id="jd-halo"></div>
    <div id="jd-drafting"><div id="jd-lines"></div></div>
    <svg viewBox="-270 -300 540 600" xmlns="http://www.w3.org/2000/svg" focusable="false">
      <defs>
        <linearGradient id="jd-edge">
          <stop stop-color="#00aaff"/><stop offset=".46" stop-color="#00f6f5"/><stop offset="1" stop-color="#aeff00"/>
        </linearGradient>
        <linearGradient id="jd-clip" x2="0" y2="1">
          <stop stop-color="#ffcd00"/><stop offset="1" stop-color="#ff4400"/>
        </linearGradient>
        <linearGradient id="jd-floor" x2=".94" y2=".85">
          <stop stop-color="#174d8d"/><stop offset=".5" stop-color="#0d2a57"/><stop offset="1" stop-color="#063659"/>
        </linearGradient>
        <linearGradient id="jd-paper" x2=".5" y2="1">
          <stop stop-color="white"/><stop offset="1" stop-color="#e7f1fc"/>
        </linearGradient>
        <pattern id="jd-grid" width="22" height="22" patternUnits="userSpaceOnUse">
          <path d="M0 22V0H22" fill="none" stroke="#53b8ff" stroke-opacity=".36" stroke-width="1.2"/>
          <circle r="1.5" fill="#78c4ff"/>
        </pattern>
        <g id="jd-smoke">
          <circle r="18" fill="#03203f"/><circle r="15" stroke="#c1fbff" stroke-width="1.8" fill="#43ebff"/>
          <path d="M5-6C1-10-6-8-5-3C-4 0 5-1 5 4C5 8-2 10-6 6" fill="none" stroke="#072749" stroke-width="3.6" stroke-linecap="round"/>
        </g>
        <g id="jd-call">
          <rect x="-17" y="-17" width="34" height="34" rx="5" fill="#24152a"/>
          <rect x="-14" y="-14" width="28" height="28" rx="3" fill="#ff5141" stroke="#ffbca3" stroke-width="1.8"/>
          <path d="M-8-6H8V6H-8Z" fill="#fff"/>
          <path d="M-8-4L-4 0 -8 4M8-4L4 0 8 4" fill="#c51b25"/>
        </g>
        <g id="jd-light">
          <rect x="-21" y="-13" width="42" height="26" rx="5" fill="#0b342a"/>
          <rect x="-18" y="-10" width="36" height="20" rx="2" fill="#bdff4c" stroke="#e2ffb8" stroke-width="1.8"/>
          <path d="M10 0H-10M-4-6L-10 0 -4 6" stroke="#0a3c34" stroke-width="3.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
        </g>
        <g id="jd-walls" fill="none" stroke-linecap="square">
          ${wallPaths.map(d => `<path d="${d}" pathLength="1"/>`).join('')}
        </g>
        <g id="jd-door" stroke="#a4e3ff" stroke-width="2" fill="none">
          <path d="M0 0V-27"/><path d="M0-27A27 27 0 0 1 27 0" stroke-width="1.4" opacity=".8"/>
        </g>
        <g id="jd-desk">
          <rect width="39" height="17" rx="2"/>
          <rect x="11" y="20" width="16" height="11" rx="4"/>
          <path d="M12 4H27M17 9H22"/>
        </g>
        <g id="jd-window">
          <path d="M0 0H54" stroke="#1f83c4" stroke-width="7"/>
          <path d="M0-3H54M0 3H54M27-3V3" stroke="#b2f9ff" stroke-width="1.7"/>
        </g>
      </defs>

      <g id="jd-sheet" fill="#0c2442">
        <rect id="jd-page" fill="url(#jd-paper)" stroke="url(#jd-edge)"/>
        <g id="jd-print">
          <g id="jd-heading">
            <text x="-149" y="-203" font-size="13" font-weight="700" letter-spacing="2.1" fill="#356189">MILL LANE</text>
            <text x="-151" y="-163" font-size="37" font-weight="750" letter-spacing="-1.5">Service report</text>
            <g transform="translate(128 -189)">
              <rect x="-21" y="-21" width="42" height="44" rx="8" fill="#0b2948"/>
              <path d="M-12-11H12V14H-12Z" stroke="url(#jd-edge)" stroke-width="2.5" fill="none"/>
              <path d="M-7 1L-2 6 7-4" fill="none" stroke="#00edf1" stroke-width="3"/>
              <rect x="-6" y="-14" width="12" height="6" fill="url(#jd-clip)"/>
            </g>
          </g>
          <path d="M-148 82H148M-148 125H148M-148 173H148" stroke="#c3d6ea" stroke-width="1.1"/>
          ${rows}
          <path id="jd-pen" fill="none" stroke="#0b68dc" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.6"
            d="M-146 210C-111 203-97 179-114 182S-144 229-123 212L-103 193Q-118 227-99 206T-92 207Q-90 214-81 202Q-86 211-75 206L-61 203M-132 219Q-102 211-48 210" pathLength="1" stroke-dasharray="1"/>
          <text x="147" y="210" text-anchor="end" fill="#537394" font-weight="650" font-size="13" letter-spacing="1.2">GROUND FLOOR</text>
        </g>
      </g>

      <g id="jd-content">
        <rect id="jd-inset" x="-151" y="-137" width="302" height="165" rx="8" fill="#061e3c"/>
        <g id="jd-site">
          <g id="jd-base">
            <path id="jd-slab" d="M-192-126H192V92H68V132H-192Z" fill="url(#jd-floor)" stroke="#49c6ff" stroke-width="2"/>
            <g id="jd-details">
              <path d="M-192-26H192V27H-192ZM-65 27H68V132H-65Z" fill="#007b9b" opacity=".32"/>
              <path d="M-192-126H192V92H68V132H-192Z" fill="url(#jd-grid)" opacity=".48"/>
              <g fill="none" stroke="#7bc3ff" stroke-width="1.55" opacity=".74">
                <use href="#jd-desk" x="-181" y="-117"/><use href="#jd-desk" x="-118" y="-117"/>
                <use href="#jd-desk" x="81" y="-117"/><use href="#jd-desk" x="139" y="-117"/>
                <rect x="-40" y="-91" width="80" height="36" rx="17"/>
                <path d="M-26-91V-102H-8V-91M8-91V-102H26V-91M-26-55V-44H-8V-55M8-55V-44H26V-55"/>
                <path d="M-181 42V119H-126V102H-164V42ZM-182 68H-164M-164 95H-182M-151 102V119"/>
                <rect x="-178" y="46" width="10" height="16" rx="2"/>
                <path d="M-53 44H-40V86H-53ZM-53 65H-40M50 43V81H24V70H38V43Z"/>
                <path d="M80 57H180V83H80ZM90 57V83M100 57V83M110 57V83M120 57V83M130 57V83M140 57V83M150 57V83M160 57V83M170 57V83"/>
                <path d="M84 70H174L164 64M174 70L164 76" stroke="#e0faff" stroke-width="2"/>
              </g>
              <use href="#jd-door" x="-105" y="-26"/><use href="#jd-door" x="-24" y="-26"/><use href="#jd-door" x="83" y="-26"/>
              <use href="#jd-door" transform="translate(-112 27) scale(1 -1)"/>
              <use href="#jd-door" transform="translate(119 27) scale(-1 -1)"/>
              <use href="#jd-door" transform="translate(-38 132) scale(.96 -1)"/>
              <use href="#jd-door" transform="translate(14 132) scale(-.96 -1)"/>
              <use href="#jd-door" transform="translate(-192 -14) rotate(90) scale(1 -1)"/>
            </g>
            <g id="jd-measure" stroke="#70caff" stroke-width="1.1" fill="none">
              <path d="M-192-145V-185M192-145V-185M-205-169H-33M33-169H205M-198-163L-186-175M186-163L198-175"/>
              <path d="M-204-126H-234M-204 132H-234M-223-139V-30M-223 36V145M-229-120L-217-132M-229 138L-217 126"/>
              <g fill="#afe0ff" stroke="none" text-anchor="middle" font-size="15" font-weight="600" letter-spacing=".6">
                <text y="-164">18.0 m</text><text transform="translate(-218 3) rotate(-90)">12.1 m</text>
              </g>
            </g>
          </g>
          <g id="jd-model">
            <use href="#jd-walls" stroke="#084184" stroke-width="10"/>
            <use href="#jd-walls" stroke="#0e6dcb" stroke-width="10"/>
            <use href="#jd-walls" stroke="#229bff" stroke-width="10"/>
            <use href="#jd-walls" stroke="#56ceff" stroke-width="10"/>
            <g>
              <use href="#jd-walls" stroke="#defaff" stroke-width="8"/>
              <g id="jd-windows">
                <use href="#jd-window" x="-155" y="-126"/><use href="#jd-window" x="-27" y="-126"/><use href="#jd-window" x="101" y="-126"/>
                <use href="#jd-window" x="-148" y="132"/><use href="#jd-window" transform="translate(192 -100) rotate(90)"/>
                <use href="#jd-window" transform="translate(-192 46) rotate(90)"/>
              </g>
            </g>
          </g>
          <g id="jd-devices">${planIcons}</g>
        </g>
      </g>

      <g id="jd-logo">
        <rect id="jd-clamp" x="-35" y="-17" width="70" height="34" rx="1" fill="url(#jd-clip)"/>
        <path id="jd-check" d="M-42-42L-13-13 45-72" stroke="#00edf1" stroke-width="19" stroke-linecap="square" fill="none" pathLength="1" stroke-dasharray="1.1"/>
        <text id="jd-name" y="129" fill="white" text-anchor="middle" font-weight="750" font-size="77" letter-spacing="-3.2">Jobs</text>
      </g>
      <g id="jd-loading">
        <rect x="-74" y="268" width="148" height="3.5" rx="1.75" fill="#112437"/>
        <rect id="jd-progress" x="-74" y="268" height="3.5" rx="1.75" fill="url(#jd-edge)"/>
      </g>
    </svg>`;

    const elements = new Map([...stage.querySelectorAll('[id]')].map(el => [el.id, el]));
    const find = id => elements.get('jd-' + id);
    const layers = [...find('model').children];
    const paths = [...find('walls').children];
    const markers = [...find('devices').children];
    const results = [...stage.querySelectorAll('[data-row]')];
    const page = find('page');
    const set = (el, key, value) => {
      if (el.getAttribute(key) !== String(value)) el.setAttribute(key, value);
    };
    const move = (el, value) => set(el, 'transform', value);
    const fade = (el, value) => set(el, 'opacity', value);
    const mix = (a, b, p) => a + (b - a) * p;
    const progress = (t, start, duration) => Math.min(1, Math.max(0, (t - start) / duration));
    const smooth = x => x * x * (3 - 2 * x);
    const settle = x => 1 + 2.5 * (x - 1) ** 3 + 1.5 * (x - 1) ** 2;

    let wallsComplete = false;
    // Rotate the drawing on the desk and project it towards the viewer.
    // Each wall layer rises vertically. Device faces stay upright and legible.
    function drawPlan(t, print, fold) {
      const drift = 1 - (1 - progress(t, 0, 1600)) ** 2;
      const angle = mix(-26 + drift * 13, 0, print) * Math.PI / 180;
      const pitch = mix(.63 + drift * .17, .815, print);
      const a = Math.cos(angle), b = Math.sin(angle);
      const plane = `matrix(${a} ${b * pitch} ${-b} ${a * pitch} 0 0)`;
      const height = 19 * smooth(progress(t, 45, 430)) * (1 - print);
      const zoom = mix(1.04 - drift * .025, .606, print);
      move(find('site'), `translate(${8 * (1 - print)} ${mix(6, -61, print) + fold * 42}) scale(${zoom})`);
      if (print < 1) find('lines').style.transform = `scale(${zoom}, ${zoom * pitch}) rotate(${angle}rad)`;
      move(find('base'), plane);
      layers.forEach((layer, i) => move(layer, `translate(0 ${-height * i / 4}) ${plane}`));

      fade(find('measure'), smooth(progress(t, 100, 320)) * (1 - print));
      if (!wallsComplete) {
        fade(find('slab'), .15 + .85 * smooth(progress(t, 30, 390)));
        fade(find('details'), smooth(progress(t, 205, 290)));
        fade(find('windows'), smooth(progress(t, 335, 145)));
        paths.forEach((path, i) => {
          const p = progress(t, i < 4 ? 0 : 120, i < 4 ? 415 : 370);
          set(path, 'stroke-dasharray', `${1 - (1 - p) ** 2} 2`);
          fade(path, Math.min(1, p * 6));
        });
        wallsComplete = t >= 495;
      }
      markers.forEach((marker, i) => {
        const [x, y] = assets[i];
        const at = 295 + i * 58;
        const pop = progress(t, at, 215);
        const wave = progress(t, at + 55, 315);
        const u = a * x - b * y;
        const v = pitch * (b * x + a * y) - height * .43;
        const scale = settle(pop) * mix(1.07, .95, print);
        move(marker, `translate(${u} ${v - (1 - pop) ** 3 * 30}) scale(${scale})`);
        const [light, ring] = marker.children;
        fade(light, .18 * (1 - wave));
        fade(ring, .95 * (1 - wave));
        set(ring, 'r', 18 + 25 * wave);
      });
    }

    function drawReport(t, fold) {
      const open = smooth(progress(t, 1240, 308));
      const width = mix(328 + 32 * open, 154, fold);
      const height = mix(184 + 306 * open, 161, fold);
      const y = mix(-54 * (1 - open), -43, fold);
      fade(find('sheet'), smooth(progress(t, 1200, 215)));
      move(find('inset'), `translate(0 ${fold * 42})`);
      fade(find('inset'), smooth(progress(t, 1190, 190)) * (1 - smooth(progress(t, 2140, 163))));
      set(page, 'x', -width / 2);
      set(page, 'y', y - height / 2);
      set(page, 'width', width);
      set(page, 'height', height);
      set(page, 'rx', 14 * (1 - fold));
      set(page, 'stroke-width', 15 * fold);
      set(page, 'fill-opacity', smooth(progress(t, 1320, 155)) * (1 - smooth(progress(t, 2170, 198))));
      const ink = find('print');
      move(find('content'), `translate(0 ${-43 * fold}) scale(${mix(1, 154 / 360, fold)} ${mix(1, 161 / 490, fold)})`);
      fade(ink, smooth(progress(t, 1350, 180)) * (1 - smooth(progress(t, 2140, 165))));
      move(ink, `translate(0 ${y}) scale(${width / 360} ${height / 490})`);
      const header = smooth(progress(t, 1390, 190));
      move(find('heading'), `translate(0 ${14 * (1 - header)})`);
      fade(find('heading'), header);
      results.forEach((row, i) => {
        const at = 1440 + i * 74;
        const step = smooth(progress(t, at, 152));
        fade(row, step);
        move(row, `translate(${(1 - step) * -18} 0)`);
        set(row.lastElementChild, 'stroke-dashoffset', 1 - progress(t, at + 100, 113));
      });
      set(find('pen'), 'stroke-dashoffset', 1 - progress(t, 1660, 305));
    }

    function drawBrand(t) {
      const clip = progress(t, 2290, 215);
      const tick = progress(t, 2390, 245);
      const name = progress(t, 2410, 245);
      fade(find('clamp'), Math.min(1, clip * 4));
      move(find('clamp'), `translate(0 ${-126 - 46 * (1 - settle(clip))})`);
      fade(find('check'), Math.min(1, tick * 12));
      set(find('check'), 'stroke-dashoffset', 1.1 * (1 - tick));
      fade(find('name'), smooth(name));
      move(find('name'), `translate(0 ${20 * (1 - name) ** 3})`);
    }

    return function render(t) {
      const print = smooth(progress(t, 1090, 393));
      const fold = smooth(progress(t, 2120, 365));
      find('drafting').style.opacity = 1 - print;
      if (t < 2310) drawPlan(t, print, fold);
      fade(find('site'), 1 - smooth(progress(t, 2140, 160)));
      drawReport(t, fold);
      drawBrand(t);
      find('halo').style.opacity = 1 - .76 * fold;
      set(find('progress'), 'width', 148 * progress(t, 0, 2940));
      fade(find('loading'), 1 - smooth(progress(t, 2930, 215)));
      if (t >= 2655) return 'logo-hold';
      if (t >= 2120) return 'logo';
      if (t >= 1520) return 'report';
      return t >= 295 ? 'assets' : 'plan';
    };
  }

  // A deferred script can run before WebKit has applied the linked stylesheet.
  // Wait for the CSS, never for dashboard images or the whole window's load.
  const css = document.querySelector('link[href$="jobs-intro.css"]');
  if (css?.sheet) requestAnimationFrame(start);
  else css?.addEventListener('load', () => requestAnimationFrame(start), { once: true });
})();
