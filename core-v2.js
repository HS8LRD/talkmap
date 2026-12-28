/* ==========================================================================
   TalkMap v2 Thin Boot / Layout Loader
   ========================================================================== */
(function () {
  'use strict';

  const svc = window.__tmServicesV2;
  if (!svc) {
    console.error('TalkMap v2: services.js not loaded');
    return;
  }

  const { DEFAULT_CONFIG, haversine, loadWorldRings, createStore, connectHose } = svc;

  async function mountLayout(hostEl, layoutName, api) {
    const [themeCss, layoutHtml] = await Promise.all([
      fetch('./themes.css?v=v2').then(r => (r.ok ? r.text() : '')),
      fetch(`./layouts/${layoutName}.htm?v=v2`).then(r => {
        if (!r.ok) throw new Error(`Layout not found: ${layoutName}`);
        return r.text();
      })
    ]);

    if (typeof window.__talkmapCleanup === 'function') {
      window.__talkmapCleanup();
      window.__talkmapCleanup = null;
    }

    const shadow = hostEl.shadowRoot || hostEl.attachShadow({ mode: 'open' });
    const tpl = document.createElement('template');
    tpl.innerHTML = layoutHtml;

    const scripts = Array.from(tpl.content.querySelectorAll('script'));
    scripts.forEach(s => s.remove());

    shadow.innerHTML = '';
    const themeStyle = document.createElement('style');
    themeStyle.id = 'tmThemeStyle';
    themeStyle.textContent = themeCss;
    shadow.appendChild(themeStyle);
    shadow.appendChild(tpl.content.cloneNode(true));

    window.__talkmapRoot = shadow;
    window.__talkmap = api;

    for (const oldScript of scripts) {
      const s = document.createElement('script');
      s.textContent = oldScript.textContent;
      shadow.appendChild(s);
    }
  }

  async function boot() {
    let cfg = { ...DEFAULT_CONFIG };
    try {
      const res = await fetch('./config.json?v=v2');
      if (res.ok) cfg = { ...cfg, ...(await res.json()) };
    } catch {}

    const hostEl = document.getElementById('tmHost');
    if (!hostEl) return;

    const store = createStore(cfg);
    hostEl.setAttribute('data-theme', store.getSnapshot().theme);

    const params = new URLSearchParams(window.location.search);
    const layoutName = params.get('layout') || 'world-map-v2';

    const api = {
      getState: () => store.getSnapshot(),
      onUpdate: (fn) => store.subscribe(fn),
      setPrimaryTg: (tg, opts) => store.setPrimaryTg(tg, opts),
      toggleSecondaryTg: (tg) => store.toggleSecondaryTg(tg),
      updateChannel: (index, tg, label) => store.updateChannel(index, tg, label),
      setHomeGrid: (grid) => store.setHomeGrid(grid),
      setMyCallsign: (cs) => store.setMyCallsign(cs),
      setTheme: (name) => store.setTheme(name, hostEl),
      loadWorldRings: () => loadWorldRings(cfg.worldAtlasUrl),
      haversine,
      getPalette: () => {
        const cs = getComputedStyle(hostEl);
        const read = (k, fb) => (cs.getPropertyValue(k) || '').trim() || fb;
        return {
          bg: read('--tm-bg', '#050a14'),
          bgGrad: read('--tm-bg-grad', '#0a1628'),
          land: read('--tm-map-land', 'rgba(20,48,76,0.72)'),
          stroke: read('--tm-map-stroke', 'rgba(56,189,248,0.24)'),
          grid: read('--tm-map-grid', 'rgba(56,189,248,0.07)'),
          arc: read('--tm-map-arc', 'rgba(56,189,248,0.85)'),
          pulse: read('--tm-map-pulse', '16, 185, 129'),
          pillBg: read('--tm-pill-bg', 'rgba(9,17,32,0.82)'),
          text: read('--tm-text', '#f1f5f9'),
          accent: read('--tm-accent', '#38bdf8'),
          live: read('--tm-live', '#34d399')
        };
      },
      openHoseline: (tg) => {
        if (!tg) return;
        const win = window.open(
          `https://hose.brandmeister.network/#/player/${encodeURIComponent(tg)}`,
          'bm_hoseline_audio',
          'width=460,height=320,resizable=yes,scrollbars=yes'
        );
        if (win) win.focus();
      }
    };

    await mountLayout(hostEl, layoutName, api);
    connectHose(cfg, store);
  }

  boot().catch(err => console.error('TalkMap v2 boot error:', err));
})();
