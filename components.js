/* ==========================================================================
   TalkMap Shared UI Components (v2 isolated namespace)
   Binds the 5 common blocks into any layout via [data-tm="..."] slots:
   1. title bar (brand, primary TG buttons, 2nd toggle, Hoseline, theme, grid, clock, dot)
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
    let editingChannelIdx = null;
    let clockIv = null;

    // 1. Inject shared HTML into whichever slots the layout provides
    if (slotTopbar) {
      slotTopbar.innerHTML = `
        <div class="tm-topbar-wrap">
          <button class="tm-bar-arrow left" data-ref="barLeft" type="button" aria-label="Scroll left">«</button>
          <header class="tm-topbar" data-ref="topbar">
            <div class="tm-top-left">
              <div class="tm-brand">
                <span>((<span class="tm-brand-accent">•</span>))</span>
                <span data-ref="appName">TalkMap</span>
              </div>
              <div class="tm-channels" data-ref="primaryBar"></div>
              <div class="tm-sec-wrap">
                <button class="tm-btn" data-ref="secToggleBtn" type="button">👁 2nd (0)</button>
              </div>
            </div>
            <div class="tm-top-right">
              <button class="tm-btn" data-ref="listenBtn" type="button" title="Open Hoseline audio">🔊</button>
              <select class="tm-select" data-ref="themeSelect" title="Theme"></select>
              <div class="tm-home-meta" data-ref="homeMeta">
                <span class="tm-grid-badge" data-ref="homeGrid" title="Double-click to edit Maidenhead grid">LL75NB</span>
                <span>•</span>
                <span data-ref="clock">--:--:--</span>
                <span class="tm-conn-dot" data-ref="connDot"></span>
              </div>
            </div>
          </header>
          <button class="tm-bar-arrow right" data-ref="barRight" type="button" aria-label="Scroll right">»</button>
          <div class="tm-sec-popover" data-ref="secPopover">
            <div class="tm-sec-pop-title">Toggle Secondary TGs</div>
            <div class="tm-sec-grid" data-ref="secGrid"></div>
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
    const topbar = r('topbar');
    const barLeft = r('barLeft');
    const barRight = r('barRight');
    const secBtn = r('secToggleBtn');
    const secPop = r('secPopover');
    const themeSel = r('themeSelect');
    const homeMeta = r('homeMeta');
    const listenBtn = r('listenBtn');
    const tmRoot = root.querySelector('.tm-root');
    const tmBottom = root.querySelector('.tm-bottom');

    function positionSecPopover() {
      if (!secBtn || !secPop) return;
      const rect = secBtn.getBoundingClientRect();
      const popWidth = Math.min(320, window.innerWidth - 20);
      const left = Math.max(10, Math.min(window.innerWidth - popWidth - 10, Math.round(rect.left)));
      secPop.style.top = `${Math.round(rect.bottom + 8)}px`;
      secPop.style.left = `${left}px`;
    }

    function updateBarArrows() {
      if (!topbar || !barLeft || !barRight) return;
      const maxScroll = topbar.scrollWidth - topbar.clientWidth;
      barLeft.classList.toggle('show', topbar.scrollLeft > 4);
      barRight.classList.toggle('show', maxScroll > 4 && topbar.scrollLeft < maxScroll - 4);
    }

    // Topbar scroll guides
    const onBarLeft = () => topbar && topbar.scrollBy({ left: -220, behavior: 'smooth' });
    const onBarRight = () => topbar && topbar.scrollBy({ left: 220, behavior: 'smooth' });
    const onTopbarScroll = () => {
      updateBarArrows();
      if (secPop && secPop.classList.contains('open')) positionSecPopover();
    };
    const onTopbarWheel = (e) => {
      if (topbar && topbar.scrollWidth > topbar.clientWidth && Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
        e.preventDefault();
        topbar.scrollLeft += e.deltaY;
      }
    };
    if (barLeft) barLeft.addEventListener('click', onBarLeft);
    if (barRight) barRight.addEventListener('click', onBarRight);
    if (topbar) {
      topbar.addEventListener('scroll', onTopbarScroll);
      topbar.addEventListener('wheel', onTopbarWheel, { passive: false });
    }

    // Popover & Hoseline
    const onSecToggle = (e) => {
      e.stopPropagation();
      if (!secPop) return;
      const willOpen = !secPop.classList.contains('open');
      secPop.classList.toggle('open', willOpen);
      if (willOpen) positionSecPopover();
    };
    const onDocClick = (e) => {
      if (secPop && secBtn && !e.composedPath().includes(secBtn) && !e.composedPath().includes(secPop)) {
        secPop.classList.remove('open');
      }
    };
    const onListen = () => {
      if (state.primaryTg) api.openHoseline(state.primaryTg);
    };
    if (secBtn) secBtn.addEventListener('click', onSecToggle);
    if (listenBtn) listenBtn.addEventListener('click', onListen);
    document.addEventListener('click', onDocClick);

    // Theme select
    const onThemeChange = () => {
      if (themeSel) api.setTheme(themeSel.value);
    };
    if (themeSel) themeSel.addEventListener('change', onThemeChange);

    // Double-click Maidenhead grid edit
    const onGridDblClick = (e) => {
      const gridEl = e.target.closest('[data-ref="homeGrid"]');
      if (!gridEl || gridEl.tagName !== 'SPAN') return;
      e.stopPropagation();

      const input = document.createElement('input');
      input.type = 'text';
      input.className = 'tm-grid-input';
      input.value = state.homeGrid;
      input.maxLength = 6;
      gridEl.replaceWith(input);
      input.focus();
      input.select();

      let done = false;
      const finish = (commit) => {
        if (done) return;
        done = true;
        const next = input.value.trim().toUpperCase();
        const restored = document.createElement('span');
        restored.setAttribute('data-ref', 'homeGrid');
        restored.className = 'tm-grid-badge';
        restored.title = 'Double-click to edit Maidenhead grid';
        restored.textContent = state.homeGrid;
        input.replaceWith(restored);
        if (commit && next) api.setHomeGrid(next);
        renderControls(api.getState());
      };

      input.addEventListener('keydown', (ev) => {
        if (ev.key === 'Enter') finish(true);
        if (ev.key === 'Escape') finish(false);
      });
      input.addEventListener('blur', () => finish(true));
    };
    if (homeMeta) homeMeta.addEventListener('dblclick', onGridDblClick);

    function renderControls(s) {
      const appNameEl = r('appName');
      if (appNameEl) appNameEl.textContent = s.appName || 'TalkMap';

      const gridSpan = r('homeGrid');
      if (gridSpan && gridSpan.tagName === 'SPAN') gridSpan.textContent = s.homeGrid;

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

      const pBar = r('primaryBar');
      if (pBar && editingChannelIdx === null) {
        pBar.innerHTML = s.channels.map((ch, idx) => {
          const act = s.primaryTg === ch.tg ? ' active' : '';
          return `<button class="tm-btn${act}" data-idx="${idx}" data-ptg="${ch.tg}" type="button" title="Click to monitor • Double-click to change">${ch.label}</button>`;
        }).join('');

        pBar.querySelectorAll('button').forEach(btn => {
          const idx = Number(btn.getAttribute('data-idx'));
          const tg = btn.getAttribute('data-ptg');
          let clickTimer = null;

          btn.addEventListener('click', (e) => {
            if (e.detail > 1) return;
            clearTimeout(clickTimer);
            clickTimer = setTimeout(() => {
              if (editingChannelIdx !== null) return;
              api.setPrimaryTg(tg);
            }, 220);
          });

          btn.addEventListener('dblclick', (e) => {
            e.preventDefault();
            e.stopPropagation();
            clearTimeout(clickTimer);
            if (editingChannelIdx !== null) return;
            editingChannelIdx = idx;

            const chSel = document.createElement('select');
            chSel.className = 'tm-ch-select';
            const dir = (s.tgDirectory && s.tgDirectory.length) ? s.tgDirectory : s.channels;
            chSel.innerHTML =
              dir.map(item => `<option value="${item.tg}" data-label="${item.label}">${item.label} (${item.tg})</option>`).join('') +
              `<option value="__custom__">Custom TG…</option>`;
            chSel.value = Array.from(chSel.options).some(o => o.value === tg) ? tg : '__custom__';
            btn.replaceWith(chSel);
            chSel.focus();

            let settled = false;
            const finish = (apply) => {
              if (settled) return;
              settled = true;
              const val = chSel.value;
              const opt = chSel.options[chSel.selectedIndex];
              editingChannelIdx = null;
              if (!apply) { renderControls(api.getState()); return; }
              if (val === '__custom__') {
                const customTg = prompt('Enter TG number:', tg);
                const cleanDigits = (customTg || '').replace(/\D+/g, '');
                if (!cleanDigits) { renderControls(api.getState()); return; }
                const customLabel = prompt('Button label:', `TG ${cleanDigits}`);
                api.updateChannel(idx, cleanDigits, (customLabel || '').trim() || `TG ${cleanDigits}`);
              } else {
                api.updateChannel(idx, val, opt ? opt.getAttribute('data-label') : `TG ${val}`);
              }
            };

            chSel.addEventListener('change', () => finish(true));
            chSel.addEventListener('keydown', (ev) => {
              if (ev.key === 'Enter') { ev.preventDefault(); finish(true); }
              if (ev.key === 'Escape') { ev.preventDefault(); finish(false); }
            });
            chSel.addEventListener('blur', () => setTimeout(() => finish(false), 120));
          });
        });
      }

      if (secBtn) {
        secBtn.textContent = `👁 2nd (${s.secondaryTgs.length})`;
        secBtn.classList.toggle('sec-active', s.secondaryTgs.length > 0);
      }

      const sGrid = r('secGrid');
      if (sGrid) {
        sGrid.innerHTML = s.channels.map(ch => {
          const isSec = s.secondaryTgs.includes(ch.tg);
          const isPri = s.primaryTg === ch.tg;
          return `<button class="tm-btn${isSec ? ' sec-active' : ''}" data-stg="${ch.tg}" type="button">${ch.label}${isPri ? ' ★' : ''}</button>`;
        }).join('');
        sGrid.querySelectorAll('button').forEach(btn => {
          btn.addEventListener('click', () => api.toggleSecondaryTg(btn.getAttribute('data-stg')));
        });
      }

      requestAnimationFrame(() => {
        updateBarArrows();
        if (secPop && secPop.classList.contains('open')) positionSecPopover();
      });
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
        if (pList) pList.innerHTML = '<div class="tm-empty">Select a TG button in the top bar to start monitoring.</div>';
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

    const onResize = () => {
      updateBarArrows();
      if (secPop && secPop.classList.contains('open')) positionSecPopover();
    };
    window.addEventListener('resize', onResize);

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
      if (barLeft) barLeft.removeEventListener('click', onBarLeft);
      if (barRight) barRight.removeEventListener('click', onBarRight);
      if (topbar) {
        topbar.removeEventListener('scroll', onTopbarScroll);
        topbar.removeEventListener('wheel', onTopbarWheel);
      }
      if (secBtn) secBtn.removeEventListener('click', onSecToggle);
      if (listenBtn) listenBtn.removeEventListener('click', onListen);
      if (themeSel) themeSel.removeEventListener('change', onThemeChange);
      if (homeMeta) homeMeta.removeEventListener('dblclick', onGridDblClick);
      document.removeEventListener('click', onDocClick);
      window.removeEventListener('resize', onResize);
    };
  }

  window.__tmComponentsV2 = { mount };
})();
