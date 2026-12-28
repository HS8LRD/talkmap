/* ==========================================================================
   TalkMap Config Modal Module (v2)
   - My Callsign input
   - Maidenhead Grid input + inline Detect button (geolocation) + status text
   - Layout selector (persisted via api.setLayout)
   - Validation feedback on Save
   ========================================================================== */

(function () {  
  'use strict';

  function fallbackLatLonToMaidenhead(lat, lon) {
    if (!Number.isFinite(lat) || !Number.isFinite(lon)) return '';
    const clampedLon = Math.max(-180, Math.min(179.999999, lon));
    const clampedLat = Math.max(-90, Math.min(89.999999, lat));

    const adjLon = clampedLon + 180;
    const adjLat = clampedLat + 90;

    const fLon = Math.min(17, Math.floor(adjLon / 20));
    const fLat = Math.min(17, Math.floor(adjLat / 10));

    const remLon = adjLon - fLon * 20;
    const remLat = adjLat - fLat * 10;

    const sLon = Math.min(9, Math.floor(remLon / 2));
    const sLat = Math.min(9, Math.floor(remLat / 1));

    const subLon = Math.min(23, Math.floor(((remLon - sLon * 2) / 2) * 24));
    const subLat = Math.min(23, Math.floor(((remLat - sLat * 1) / 1) * 24));

    const A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    return (
      A.charAt(fLon) +
      A.charAt(fLat) +
      String(sLon) +
      String(sLat) +
      A.charAt(subLon) +
      A.charAt(subLat)
    );
  }

  function mountConfigModal(container, api) {
    if (!container) return { open() {}, close() {}, destroy() {} };

    container.innerHTML = `
      <style>
        .tm-cfg-backdrop {
          display: none; position: fixed; inset: 0; background: rgba(0, 0, 0, 0.6);
          z-index: 9998; align-items: center; justify-content: center; padding: 16px;
        }
        .tm-cfg-backdrop.open { display: flex; }
        .tm-cfg-modal {
          width: min(380px, 100%); background: var(--tm-popover-bg, #0f172a);
          border: 1px solid var(--tm-border); border-radius: 14px; padding: 18px 20px;
          box-shadow: 0 20px 48px rgba(0, 0, 0, 0.55); color: var(--tm-text);
        }
        .tm-cfg-head {
          display: flex; align-items: center; justify-content: space-between;
          margin-bottom: 14px; padding-bottom: 8px; border-bottom: 1px solid var(--tm-border);
          font-weight: 600; font-size: 0.95rem;
        }
        .tm-cfg-field { display: flex; flex-direction: column; gap: 5px; margin-bottom: 12px; }
        .tm-cfg-field-row {
          display: flex; align-items: center; justify-content: flex-start; gap: 8px;
        }
        .tm-cfg-field label {
          font-size: 0.72rem; text-transform: uppercase; letter-spacing: 0.06em; color: var(--tm-muted);
        }
        .tm-cfg-detect { padding: 2px 8px; font-size: 0.7rem; line-height: 1.3; }
        .tm-cfg-geo-status { font-size: 0.72rem; color: var(--tm-muted); min-height: 1em; }
        .tm-cfg-geo-status.is-error { color: var(--tm-live, #ef4444); }
        .tm-cfg-input,
        .tm-cfg-select {
          background: var(--tm-surface); color: var(--tm-text); border: 1px solid var(--tm-border);
          border-radius: 8px; padding: 8px 10px; font-size: 0.88rem; outline: none;
        }
        .tm-cfg-input {
          font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
          text-transform: uppercase;
        }
        .tm-cfg-input:focus,
        .tm-cfg-select:focus { border-color: var(--tm-accent); }
        .tm-cfg-actions { display: flex; justify-content: flex-end; gap: 8px; margin-top: 14px; }
      </style>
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
            <div class="tm-cfg-field-row">
              <label for="tmCfgGrid">Location (Maidenhead Grid)</label>
              <button class="tm-btn tm-cfg-detect" data-ref="cfgDetectBtn" type="button">Detect</button>
            </div>
            <input id="tmCfgGrid" class="tm-cfg-input" data-ref="cfgGrid" type="text" maxlength="6" placeholder="e.g. LL75NB" />
            <div class="tm-cfg-geo-status" data-ref="cfgGeoStatus"></div>
          </div>
          <div class="tm-cfg-field">
            <label for="tmCfgLayout">Layout</label>
            <select id="tmCfgLayout" class="tm-cfg-select" data-ref="cfgLayout"></select>
          </div>
          <div class="tm-cfg-actions">
            <button class="tm-btn" data-ref="cfgCancelBtn" type="button">Cancel</button>
            <button class="tm-btn active" data-ref="cfgSaveBtn" type="button">Save</button>
          </div>
        </div>
      </div>
    `;

    const r = (name) => container.querySelector(`[data-ref="${name}"]`);
    const backdrop = r('cfgBackdrop');
    const closeBtn = r('cfgCloseBtn');
    const cancelBtn = r('cfgCancelBtn');
    const saveBtn = r('cfgSaveBtn');
    const detectBtn = r('cfgDetectBtn');
    const statusEl = r('cfgGeoStatus');
    const callsignInput = r('cfgCallsign');
    const gridInput = r('cfgGrid');
    const layoutSelect = r('cfgLayout');

    function setStatus(msg, isError = false) {
      if (!statusEl) return;
      statusEl.textContent = msg || '';
      statusEl.classList.toggle('is-error', Boolean(isError));
    }

    function open() {
      const s = api.getState();
      if (callsignInput) callsignInput.value = s.myCallsign || '';
      if (gridInput) gridInput.value = s.homeGrid || '';
      if (layoutSelect) {
        const layouts = (Array.isArray(s.layouts) && s.layouts.length)
          ? s.layouts
          : ['world-map'];
        layoutSelect.innerHTML = layouts
          .map(name => `<option value="${name}">${name}</option>`)
          .join('');
        layoutSelect.value = s.layout || layouts[0];
      }
      setStatus('');
      if (backdrop) backdrop.classList.add('open');
      if (callsignInput) callsignInput.focus();
    }

    function close() {
      if (backdrop) backdrop.classList.remove('open');
    }

    function onDetect() {
      if (!navigator.geolocation) {
        setStatus('Geolocation is not supported in this browser.', true);
        return;
      }
      const svc = window.__tmServicesV2;
      const converter = (svc && typeof svc.latLonToMaidenhead === 'function')
        ? svc.latLonToMaidenhead
        : fallbackLatLonToMaidenhead;

      if (detectBtn) detectBtn.disabled = true;
      setStatus('Detecting location…');

      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const { latitude, longitude } = pos.coords;
          const grid = converter(latitude, longitude);
          if (gridInput && grid) {
            gridInput.value = grid;
            setStatus(`Detected ${grid} (${latitude.toFixed(3)}, ${longitude.toFixed(3)})`);
          } else {
            setStatus('Could not compute grid from coordinates.', true);
          }
          if (detectBtn) detectBtn.disabled = false;
        },
        (err) => {
          const msg =
            err.code === 1 ? 'Location permission denied.' :
            err.code === 2 ? 'Position unavailable.' :
            err.code === 3 ? 'Location request timed out.' :
            'Failed to detect location.';
          setStatus(msg, true);
          if (detectBtn) detectBtn.disabled = false;
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
      );
    }

    function onSave() {
      const s = api.getState();
      if (callsignInput && typeof api.setMyCallsign === 'function') {
        api.setMyCallsign(callsignInput.value);
      }
      if (gridInput) {
        const ok = api.setHomeGrid(gridInput.value);
        if (!ok) {
          setStatus('Invalid grid. Use 4 or 6 chars (e.g. LL75 or LL75NB).', true);
          gridInput.focus();
          return;
        }
      }
      if (layoutSelect && layoutSelect.value !== s.layout && typeof api.setLayout === 'function') {
        api.setLayout(layoutSelect.value);
      }
      close();
    }

    const onBackdropClick = (e) => { if (e.target === backdrop) close(); };
    const onKeyDown = (e) => {
      if (e.key === 'Escape' && backdrop && backdrop.classList.contains('open')) close();
    };

    if (closeBtn) closeBtn.addEventListener('click', close);
    if (cancelBtn) cancelBtn.addEventListener('click', close);
    if (saveBtn) saveBtn.addEventListener('click', onSave);
    if (detectBtn) detectBtn.addEventListener('click', onDetect);
    if (backdrop) backdrop.addEventListener('click', onBackdropClick);
    document.addEventListener('keydown', onKeyDown);

    return {
      open,
      close,
      destroy() {
        if (closeBtn) closeBtn.removeEventListener('click', close);
        if (cancelBtn) cancelBtn.removeEventListener('click', close);
        if (saveBtn) saveBtn.removeEventListener('click', onSave);
        if (detectBtn) detectBtn.removeEventListener('click', onDetect);
        if (backdrop) backdrop.removeEventListener('click', onBackdropClick);
        document.removeEventListener('keydown', onKeyDown);
      }
    };
  }

  window.__tmConfigModalV2 = { mountConfigModal };
})();
