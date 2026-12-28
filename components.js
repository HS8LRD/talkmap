/* ==========================================================================
   TalkMap Shared UI Components (v2 isolated namespace)
   Binds the 5 common blocks into any layout via [data-tm="..."] slots:
   1. title bar (TalkMap by A65IV, speaker, color selector, clock, dot, cog config)
   2. hero card (flag, DMR ID, callsign, name, location, TG pill, local time, weather, dist)
   3. primary monitor list (header + rows)
   4. secondary monitor list (header + rows)
   5. theme selector (color scheme options)
   ========================================================================== */

(function () {
  'use strict';

  function formatAgo(tsMs) {
    const s = Math.max(0, Math.floor((Date.now() - tsMs) / 1000));
    if (s < 60) return `${s}s`;
    const m = Math.floor(s / 60);
    return m < 60 ? `${m}m` : `${Math.floor(m / 60)}h`;
  }

  function formatClock(d) {
    const pad = (n) => String(n).padStart(2, '0');
    return `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
  }

  function formatLocalTime(tz) {
    const now = new Date();
    if (!tz) {
      return {
        time: `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`,
        date: now.toDateString()
      };
    }
    try {
      const time = new Intl.DateTimeFormat('en-GB', {
        timeZone: tz,
        hour: '2-digit',
        minute: '2-digit',
        hour12: false
      }).format(now);
      const date = new Intl.DateTimeFormat('en-US', {
        timeZone: tz,
        weekday: 'short',
        month: 'short',
        day: 'numeric'
      }).format(now);
      const shortTz = tz.split('/').pop().replace(/_/g, ' ');
      return { time, date: `${date} • ${shortTz}` };
    } catch {
      return {
        time: `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`,
        date: now.toDateString()
      };
    }
  }

  function mount(root, api) {
    const q = (slot) => root.querySelector(`[data-tm="${slot}"]`);
    const slotTopbar = q('topbar');
    const slotHero = q('hero');
    const slotPrimary = q('primary-panel');
    const slotSecondary = q('secondary-panel');

    let state = api.getState();
    let clockIv = null;

    // 1. Inject shared HTML into whichever slots the layout provides
    if (slotTopbar) {
      slotTopbar.innerHTML = `
        <style>
          .tm-cfg-backdrop {
            display: none;
            position: fixed;
            inset: 0;
            background: rgba(0, 0, 0, 0.6);
            z-index: 9998;
            align-items: center;
            justify-content: center;
            padding: 16px;
          }
          .tm-cfg-backdrop.open { display: flex; }
          .tm-cfg-modal {
            width: min(360px, 100%);
            background: var(--tm-popover-bg, #0f172a);
            border: 1px solid var(--tm-border);
            border-radius: 14px;
            padding: 18px 20px;
            box-shadow: 0 20px 48px rgba(0, 0, 0, 0.55);
            color: var(--tm-text);
          }
          .tm-cfg-head {
            display: flex;
            align-items: center;
            justify-content: space-between;
            margin-bottom: 14px;
            padding-bottom: 8px;
            border-bottom: 1px solid var(--tm-border);
            font-weight: 600;
            font-size: 0.95rem;
          }
          .tm-cfg-field {
            display: flex;
            flex-direction: column;
            gap: 5px;
            margin-bottom: 12px;
          }
          .tm-cfg-field label {
            font-size: 0.72rem;
            text-transform: uppercase;
            letter-spacing: 0.06em;
            color: var(--tm-muted);
          }
          .tm-cfg-input {
            background: var(--tm-surface);
            color: var(--tm-text);
            border: 1px solid var(--tm-border);
            border-radius: 8px;
            padding: 8px 10px;
            font-size: 0.9rem;
            font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
            text-transform: uppercase;
            outline: none;
          }
          .tm-cfg-input:focus { border-color: var(--tm-accent); }
          .tm-cfg-actions {
            display: flex;
            justify-content: flex-end;
            gap: 8px;
            margin-top: 14px;
          }
        </style>
        <div class="tm-topbar-wrap">
          <header class="tm-topbar" data-ref="topbar">
            <div class="tm-top-left">
              <div class="tm-brand" style="border-right:none;padding-right:0;">
                <span>((<span class="tm-brand-accent">•</span>))</span>
                <span>TalkMap by A65IV</span>
              </div>
            </div>
            <div class="tm-top-right">
              <button class="tm-btn" data-ref="listenBtn" type="button" title="Open Hoseline audio">🔊</button>
              <select class="tm-select" data-ref="themeSelect" title="Color scheme"></select>
              <div class="tm-home-meta" data-ref="homeMeta">
                <span data-ref="clock">--:--:--</span>
                <span class="tm-conn-dot" data-ref="connDot"></span>
              </div>
              <button class="tm-btn" data-ref="cfgBtn" type="button" title="Configuration">⚙️</button>
            </div>
          </header>

          <div class="tm-cfg-backdrop" data-ref="cfgBackdrop">
            <div class="tm-cfg-modal" role="dialog" aria-modal="true" aria-label="Configuration">
              <div class="tm-cfg-head">
                <span>Configuration</span>
                <button class="tm-btn" data-ref="cfgCloseBtn" type="button">✕</button>
              </div>
              <div class="tm-cfg-field">
                <label for="tmCfgCallsign">My Callsign</label>
                <input id="tmCfgCallsign" class="tm-cfg-input" data-ref="cfgCallsign" type="text" maxlength="12" placeholder="e.g. A65IV" />
              </div>
              <div class="tm-cfg-field">
                <label for="tmCfgGrid">Location (Maidenhead Grid)</label>
                <input id="tmCfgGrid" class="tm-cfg-input" data-ref="cfgGrid" type="text" maxlength="6" placeholder="e.g. LL75NB" />
              </div>
              <div class="tm-cfg-actions">
                <button class="tm-btn" data-ref="cfgCancelBtn" type="button">Cancel</button>
                <button class="tm-btn active" data-ref="cfgSaveBtn" type="button">Save</button>
              </div>
            </div>
          </div>
        </div>
      `;
    }

    if (slotHero) {
      slotHero.innerHTML = `
        <section class="tm-talker-card">
          <div class="tm-card-top">
            <div class="tm-card-left">
              <div class="tm-flag-row">
                <img class="tm-flag" data-ref="flag" alt="" style="visibility:hidden">
                <div class="tm-dmrid" data-ref="dmrId" style="display:none">DMR ID: —</div>
              </div>
              <div class="tm-callsign" data-ref="callsign">—</div>
              <div class="tm-name" data-ref="name">Select a primary TG</div>
              <div class="tm-location" data-ref="location">No active TG filter selected.</div>
            </div>
            <div class="tm-card-right">
              <div class="tm-tg-pill" data-ref="tg">TG —</div>
              <div class="tm-talker-time" data-ref="talkerTime">--:--</div>
              <div class="tm-talker-date" data-ref="talkerDate">—</div>
              <div class="tm-wx-pill" data-ref="wxPill" style="display:none">—</div>
              <div class="tm-dist-bar" data-ref="distBar" style="display:none">
                <span data-ref="distText">—</span>
              </div>
            </div>
          </div>
        </section>
      `;
    }

    if (slotPrimary) {
      slotPrimary.innerHTML = `
        <div class="tm-panel-head">
          <span data-ref="primaryHead">● PRIMARY — LAST HEARD</span>
          <span>CALLSIGN / NAME / M: / DUR / HEARD</span>
        </div>
        <div class="tm-list" data-ref="primaryList">
          <div class="tm-empty">Select a TG button in the top bar to start monitoring.</div>
        </div>
      `;
    }

    if (slotSecondary) {
      slotSecondary.innerHTML = `
        <div class="tm-panel-head">
          <span>● SECONDARY MONITOR</span>
          <span>CLICK ROW TO PROMOTE</span>
        </div>
        <div class="tm-list" data-ref="secondaryList"></div>
      `;
    }

    const r = (name) => root.querySelector(`[data-ref="${name}"]`);
    const themeSel = r('themeSelect');
    const listenBtn = r('listenBtn');
    const cfgBtn = r('cfgBtn');
    const cfgBackdrop = r('cfgBackdrop');
    const cfgCloseBtn = r('cfgCloseBtn');
    const cfgCancelBtn = r('cfgCancelBtn');
    const cfgSaveBtn = r('cfgSaveBtn');
    const cfgCallsign = r('cfgCallsign');
    const cfgGrid = r('cfgGrid');
    const tmRoot = root.querySelector('.tm-root');
    const tmBottom = root.querySelector('.tm-bottom');

    const onListen = () => {
      if (state.primaryTg) api.openHoseline(state.primaryTg);
    };
    const onThemeChange = () => {
      if (themeSel) api.setTheme(themeSel.value);
    };

    const openCfg = () => {
      if (!cfgBackdrop) return;
      const s = api.getState();
      if (cfgCallsign) cfgCallsign.value = s.myCallsign || '';
      if (cfgGrid) cfgGrid.value = s.homeGrid || '';
      cfgBackdrop.classList.add('open');
      if (cfgCallsign) cfgCallsign.focus();
    };
    const closeCfg = () => cfgBackdrop && cfgBackdrop.classList.remove('open');
    const saveCfg = () => {
      if (cfgCallsign && typeof api.setMyCallsign === 'function') {
        api.setMyCallsign(cfgCallsign.value);
      }
      if (cfgGrid) {
        api.setHomeGrid(cfgGrid.value);
      }
      closeCfg();
    };
    const onBackdropClick = (e) => { if (e.target === cfgBackdrop) closeCfg(); };
    const onKeyDown = (e) => {
      if (e.key === 'Escape' && cfgBackdrop && cfgBackdrop.classList.contains('open')) {
        closeCfg();
      }
    };

    if (listenBtn) listenBtn.addEventListener('click', onListen);
    if (themeSel) themeSel.addEventListener('change', onThemeChange);
    if (cfgBtn) cfgBtn.addEventListener('click', openCfg);
    if (cfgCloseBtn) cfgCloseBtn.addEventListener('click', closeCfg);
    if (cfgCancelBtn) cfgCancelBtn.addEventListener('click', closeCfg);
    if (cfgSaveBtn) cfgSaveBtn.addEventListener('click', saveCfg);
    if (cfgBackdrop) cfgBackdrop.addEventListener('click', onBackdropClick);
    document.addEventListener('keydown', onKeyDown);

    function renderControls(s) {
      const dot = r('connDot');
      if (dot) {
        dot.className = 'tm-conn-dot ' + (s.connState === 'live' ? 'live' : (s.connState === 'err' || s.connState === 'offline') ? 'err' : '');
      }

      if (themeSel) {
        if (themeSel.options.length === 0) {
          themeSel.innerHTML = (s.themes || ['dark']).map(t => `<option value="${t}">${t.toUpperCase()}</option>`).join('');
        }
        themeSel.value = s.theme;
      }
    }

    function renderData(s) {
      if (tmRoot) tmRoot.setAttribute('data-state', s.isTx ? 'tx' : 'idle');
      if (tmBottom) tmBottom.classList.toggle('no-secondary', s.secondaryTgs.length === 0);

      const flagEl = r('flag');
      const dmrIdEl = r('dmrId');
      const callEl = r('callsign');
      const nameEl = r('name');
      const locEl = r('location');
      const tgEl = r('tg');
      const timeEl = r('talkerTime');
      const dateEl = r('talkerDate');
      const wxEl = r('wxPill');
      const distBar = r('distBar');
      const distText = r('distText');
      const pHead = r('primaryHead');
      const pList = r('primaryList');
      const sList = r('secondaryList');

      if (!s.primaryTg) {
        if (flagEl) flagEl.style.visibility = 'hidden';
        if (dmrIdEl) dmrIdEl.style.display = 'none';
        if (callEl) callEl.textContent = '—';
        if (nameEl) nameEl.textContent = 'Select a primary TG';
        if (locEl) locEl.textContent = 'No active TG filter selected.';
        if (tgEl) tgEl.textContent = 'TG —';
        if (timeEl) timeEl.textContent = '--:--';
        if (dateEl) dateEl.textContent = '—';
        if (wxEl) wxEl.style.display = 'none';
        if (distBar) distBar.style.display = 'none';
        if (pHead) pHead.textContent = '● PRIMARY — LAST HEARD';
        if (pList) pList.innerHTML = '<div class="tm-empty">No primary TG selected.</div>';
      } else if (!s.active) {
        if (flagEl) flagEl.style.visibility = 'hidden';
        if (dmrIdEl) dmrIdEl.style.display = 'none';
        if (callEl) callEl.textContent = '—';
        if (nameEl) nameEl.textContent = 'Standby';
        if (locEl) locEl.textContent = `Listening on TG ${s.primaryTg}…`;
        if (tgEl) tgEl.textContent = `TG ${s.primaryTg}`;
        if (timeEl) timeEl.textContent = '--:--';
        if (dateEl) dateEl.textContent = '—';
        if (wxEl) wxEl.style.display = 'none';
        if (distBar) distBar.style.display = 'none';
        if (pHead) pHead.textContent = `● PRIMARY TG ${s.primaryTg} — LAST HEARD`;
        if (pList) pList.innerHTML = `<div class="tm-empty">Waiting for activity on TG ${s.primaryTg}…</div>`;
      } else {
        const a = s.active;
        const lt = formatLocalTime(a.timezone);
        if (callEl) callEl.textContent = a.cs;
        if (nameEl) nameEl.textContent = a.name;
        if (locEl) locEl.textContent = a.location;
        if (tgEl) tgEl.textContent = `TG ${a.tgNum} • TS${a.slot}`;
        if (timeEl) timeEl.textContent = lt.time;
        if (dateEl) dateEl.textContent = lt.date;
        if (wxEl) {
          if (a.weather) {
            wxEl.style.display = 'inline-flex';
            wxEl.textContent = `${a.weather.icon} ${a.weather.tempC}°C • ${a.weather.windKmh} km/h`;
            wxEl.title = a.weather.desc || '';
          } else {
            wxEl.style.display = 'none';
          }
        }
        if (flagEl) {
          if (a.iso) {
            flagEl.src = `https://flagcdn.com/w160/${a.iso}.png`;
            flagEl.style.visibility = 'visible';
          } else {
            flagEl.style.visibility = 'hidden';
          }
        }
        if (dmrIdEl) {
          if (a.id && a.id !== '0') {
            dmrIdEl.style.display = 'inline-block';
            dmrIdEl.textContent = `DMR ID: ${a.id}`;
          } else {
            dmrIdEl.style.display = 'none';
          }
        }
        if (distBar && distText) {
          distBar.style.display = 'block';
          distText.textContent = `${a.distKm.toLocaleString()} km • ${a.bearing}°`;
        }
        if (pHead) pHead.textContent = `● PRIMARY TG ${s.primaryTg} — LAST HEARD`;
        if (pList) {
          pList.innerHTML = s.primaryHistory.map(row => {
            const durTxt = row.isLive ? `${Math.max(0, Math.floor((Date.now() - row.ts) / 1000))}s` : row.dur;
            return `<div class="tm-p-row${row.isLive ? ' is-live' : ''}">
              <div class="tm-call-cell">
                ${row.iso ? `<img class="tm-row-flag" src="https://flagcdn.com/w40/${row.iso}.png" alt="">` : '<span class="tm-row-flag"></span>'}
                <span>${row.call}</span>
              </div>
              <div class="tm-truncate">${row.name}</div>
              <div class="tm-truncate tm-mono tm-master">M: ${row.master}</div>
              <div class="tm-right tm-mono">${durTxt}</div>
              <div class="tm-right tm-mono${row.isLive ? ' tm-live-txt' : ''}">${row.isLive ? 'LIVE' : formatAgo(row.ts)}</div>
            </div>`;
          }).join('');
        }
      }

      if (sList) {
        if (s.secondaryHistory.length === 0) {
          sList.innerHTML = `<div class="tm-empty">Waiting on TG ${s.secondaryTgs.join(', ')}…</div>`;
        } else {
          sList.innerHTML = s.secondaryHistory.map(row => `
            <div class="tm-s-row${row.isLive ? ' is-live' : ''}" data-promote="${row.tgNum}">
              <div class="tm-call-cell">
                ${row.iso ? `<img class="tm-row-flag" src="https://flagcdn.com/w40/${row.iso}.png" alt="">` : '<span class="tm-row-flag"></span>'}
                <span>${row.call}</span>
              </div>
              <div class="tm-right tm-mono">${row.tgNum}</div>
              <div class="tm-right tm-mono${row.isLive ? ' tm-live-txt' : ''}">${row.isLive ? 'LIVE' : formatAgo(row.ts)}</div>
            </div>
          `).join('');
          sList.querySelectorAll('.tm-s-row').forEach(el => {
            el.addEventListener('click', () => api.setPrimaryTg(el.getAttribute('data-promote')));
          });
        }
      }
    }

    const unsub = api.onUpdate((s) => {
      state = s;
      renderControls(s);
      renderData(s);
    });

    const clockEl = r('clock');
    if (clockEl) clockEl.textContent = formatClock(new Date());
    clockIv = setInterval(() => {
      const c = r('clock');
      if (c) c.textContent = formatClock(new Date());
      if (state.active || state.primaryHistory.length || state.secondaryHistory.length) renderData(state);
    }, 1000);

    return function unmount() {
      unsub();
      if (clockIv) clearInterval(clockIv);
      if (listenBtn) listenBtn.removeEventListener('click', onListen);
      if (themeSel) themeSel.removeEventListener('change', onThemeChange);
      if (cfgBtn) cfgBtn.removeEventListener('click', openCfg);
      if (cfgCloseBtn) cfgCloseBtn.removeEventListener('click', closeCfg);
      if (cfgCancelBtn) cfgCancelBtn.removeEventListener('click', closeCfg);
      if (cfgSaveBtn) cfgSaveBtn.removeEventListener('click', saveCfg);
      if (cfgBackdrop) cfgBackdrop.removeEventListener('click', onBackdropClick);
      document.removeEventListener('keydown', onKeyDown);
    };
  }

  window.__tmComponentsV2 = { mount };
})();
