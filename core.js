/* ==========================================================================
   TalkMap Core Engine (single-file modular bundle)
   Sections:
     1. CONFIG & STORAGE
     2. GEO & MAIDENHEAD
     3. RADIOID + HAMDB + OPEN-METEO CACHES
     4. STORE (PRIMARY + SECONDARY TG ROUTING)
     5. BRANDMEISTER HOSE CLIENT
     6. LAYOUT LOADER (SHADOW DOM + THEME INJECTION)
     7. APP BOOTSTRAP
   ========================================================================== */

(function () {
  'use strict';

  // =========================================================================
  // 1. CONFIG & STORAGE
  // =========================================================================
  const LS = {
    homeGrid: 'talkmap_home_grid_v1',
    channels: 'talkmap_channels_v1',
    primaryTg: 'talkmap_primary_tg_v1',
    secondaryTgs: 'talkmap_secondary_tgs_v1',
    theme: 'talkmap_theme_v1',
    layout: 'talkmap_layout_v1',
    idCache: 'talkmap_radioid_cache_v1',
    geoCache: 'talkmap_hamdb_cache_v1',
    worldMap: 'webtion_world_110m_v1'
  };

  const DEFAULT_CONFIG = {
    appName: 'TalkMap',
    homeGrid: 'LL75NB',
    defaultLayout: 'world-map',
    defaultTheme: 'dark',
    themes: ['dark', 'bright', 'blue', 'amber', 'green', 'colorful'],
    socketUrl: 'https://api.brandmeister.network',
    socketPath: '/lh/socket.io',
    watchdogMs: 180000,
    maxPrimaryHistory: 15,
    maxSecondaryHistory: 12,
    worldAtlasUrl: 'https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json',
    channels: [
      { id: '91', label: 'WW 91', tg: '91' },
      { id: '424', label: 'UAE 424', tg: '424' },
      { id: '510', label: 'IDN 510', tg: '510' }
    ],
    tgDirectory: []
  };

  function lsGet(key, fallback = null) {
    try {
      const v = localStorage.getItem(key);
      return v !== null ? v : fallback;
    } catch {
      return fallback;
    }
  }
  function lsSet(key, val) {
    try { localStorage.setItem(key, val); } catch {}
  }
  function normalizeTg(val) {
    const d = String(val ?? '').replace(/\D+/g, '');
    return d ? String(Number(d)) : '';
  }

  // =========================================================================
  // 2. GEO & MAIDENHEAD
  // =========================================================================
  const PREFIX_GEO = {
    'A6': [25.2, 55.3, 'ae', 'United Arab Emirates'],
    'A7': [25.3, 51.5, 'qa', 'Qatar'],
    'A9': [26.2, 50.6, 'bh', 'Bahrain'],
    'HZ': [24.7, 46.7, 'sa', 'Saudi Arabia'],
    'A4': [23.6, 58.4, 'om', 'Oman'],
    '9K': [29.4, 48.0, 'kw', 'Kuwait'],
    'YB': [-6.2, 106.8, 'id', 'Indonesia'],
    'YD': [-6.9, 107.6, 'id', 'Indonesia'],
    'YC': [-7.2, 112.7, 'id', 'Indonesia'],
    '9M': [3.1, 101.7, 'my', 'Malaysia'],
    '9V': [1.35, 103.8, 'sg', 'Singapore'],
    'DU': [14.6, 121.0, 'ph', 'Philippines'],
    'HS': [13.7, 100.5, 'th', 'Thailand'],
    'VU': [20.6, 78.9, 'in', 'India'],
    'JA': [35.7, 139.7, 'jp', 'Japan'],
    'HL': [37.5, 127.0, 'kr', 'South Korea'],
    'BY': [31.2, 121.5, 'cn', 'China'],
    'BV': [25.0, 121.5, 'tw', 'Taiwan'],
    'VR': [22.3, 114.2, 'hk', 'Hong Kong'],
    'VK': [-33.9, 151.2, 'au', 'Australia'],
    'ZL': [-36.8, 174.8, 'nz', 'New Zealand'],
    'EA': [40.4, -3.7, 'es', 'Spain'],
    'CT': [38.7, -9.1, 'pt', 'Portugal'],
    'F':  [48.8, 2.3, 'fr', 'France'],
    'G':  [51.5, -0.1, 'gb', 'United Kingdom'],
    'M':  [52.5, -1.9, 'gb', 'United Kingdom'],
    '2E': [51.5, -0.1, 'gb', 'United Kingdom'],
    'MI': [54.6, -5.9, 'gb', 'Northern Ireland'],
    'EI': [53.3, -6.2, 'ie', 'Ireland'],
    'DL': [51.1, 10.4, 'de', 'Germany'],
    'DO': [51.1, 10.4, 'de', 'Germany'],
    'PA': [52.1, 5.1, 'nl', 'Netherlands'],
    'ON': [50.8, 4.3, 'be', 'Belgium'],
    'I':  [41.9, 12.5, 'it', 'Italy'],
    'HB': [46.9, 7.4, 'ch', 'Switzerland'],
    'OE': [47.5, 14.5, 'at', 'Austria'],
    'SP': [52.2, 21.0, 'pl', 'Poland'],
    'OK': [50.1, 14.4, 'cz', 'Czechia'],
    'OM': [48.1, 17.1, 'sk', 'Slovakia'],
    'SM': [59.3, 18.1, 'se', 'Sweden'],
    'OH': [60.2, 24.9, 'fi', 'Finland'],
    'LA': [59.9, 10.7, 'no', 'Norway'],
    'OZ': [55.7, 12.6, 'dk', 'Denmark'],
    'UA': [55.7, 37.6, 'ru', 'Russia'],
    'TA': [39.9, 32.8, 'tr', 'Turkey'],
    '4X': [32.1, 34.8, 'il', 'Israel'],
    'ZS': [-26.2, 28.0, 'za', 'South Africa'],
    'PY': [-23.5, -46.6, 'br', 'Brazil'],
    'PA': [52.1, 5.1, 'nl', 'Netherlands'],
    'PB': [52.1, 5.1, 'nl', 'Netherlands'],
    'PC': [52.1, 5.1, 'nl', 'Netherlands'],
    'PD': [52.1, 5.1, 'nl', 'Netherlands'],
    'PE': [52.1, 5.1, 'nl', 'Netherlands'],
    'PF': [52.1, 5.1, 'nl', 'Netherlands'],
    'PG': [52.1, 5.1, 'nl', 'Netherlands'],
    'PH': [52.1, 5.1, 'nl', 'Netherlands'],
    'PI': [52.1, 5.1, 'nl', 'Netherlands'],
    'PP': [-23.5, -46.6, 'br', 'Brazil'],
    'PQ': [-23.5, -46.6, 'br', 'Brazil'],
    'PR': [-23.5, -46.6, 'br', 'Brazil'],
    'PS': [-23.5, -46.6, 'br', 'Brazil'],
    'PT': [-23.5, -46.6, 'br', 'Brazil'],
    'PU': [-23.5, -46.6, 'br', 'Brazil'],
    'PV': [-23.5, -46.6, 'br', 'Brazil'],
    'PW': [-23.5, -46.6, 'br', 'Brazil'],
    'PX': [-23.5, -46.6, 'br', 'Brazil'],
    'PY': [-23.5, -46.6, 'br', 'Brazil'],
    'ZZ': [-23.5, -46.6, 'br', 'Brazil'],
    'LU': [-34.6, -58.4, 'ar', 'Argentina'],
    'XE': [19.4, -99.1, 'mx', 'Mexico'],
    'VE': [45.4, -75.7, 'ca', 'Canada'],
    'VA': [43.6, -79.4, 'ca', 'Canada'],
    'W':  [38.9, -77.0, 'us', 'United States'],
    'K':  [39.8, -98.6, 'us', 'United States'],
    'N':  [34.0, -118.2, 'us', 'United States'],
    'AA': [37.7, -122.4, 'us', 'United States'],
    'KD': [40.7, -74.0, 'us', 'United States'],
    'KC': [39.9, -75.1, 'us', 'United States']
  };
  const PREFIX_KEYS = Object.keys(PREFIX_GEO).sort((a, b) => b.length - a.length);

  function maidenheadToLatLon(grid) {
    const g = String(grid || '').trim().toUpperCase();
    if (!/^[A-R]{2}[0-9]{2}([A-X]{2})?$/.test(g)) return null;
    const lonField = g.charCodeAt(0) - 65;
    const latField = g.charCodeAt(1) - 65;
    const lonSquare = Number(g[2]);
    const latSquare = Number(g[3]);
    let lon = -180 + lonField * 20 + lonSquare * 2;
    let lat = -90 + latField * 10 + latSquare * 1;
    if (g.length === 6) {
      const lonSub = g.charCodeAt(4) - 65;
      const latSub = g.charCodeAt(5) - 65;
      lon += lonSub * (2 / 24) + (1 / 24);
      lat += latSub * (1 / 24) + (1 / 48);
    } else {
      lon += 1;
      lat += 0.5;
    }
    return { lat, lon };
  }

  function lookupGeo(cs) {
    if (!cs) return { lat: 20, lon: 0, iso: '', country: 'Global' };
    const up = cs.toUpperCase();
    for (const p of PREFIX_KEYS) {
      if (up.startsWith(p)) {
        const [lat, lon, iso, country] = PREFIX_GEO[p];
        return { lat, lon, iso, country };
      }
    }
    return { lat: 20, lon: 0, iso: '', country: 'Global' };
  }

  function haversine(a, b) {
    const R = 6371, rad = Math.PI / 180;
    const dLat = (b.lat - a.lat) * rad;
    const dLon = (b.lon - a.lon) * rad;
    const lat1 = a.lat * rad, lat2 = b.lat * rad;
    const h = Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) ** 2;
    const km = Math.round(2 * R * Math.asin(Math.min(1, Math.sqrt(h))));
    const y = Math.sin(dLon) * Math.cos(lat2);
    const x = Math.cos(lat1) * Math.sin(lat2) - Math.sin(lat1) * Math.cos(lat2) * Math.cos(dLon);
    const brg = Math.round(((Math.atan2(y, x) * 180) / Math.PI + 360) % 360);
    return { km, brg };
  }

  function decodeTopo(topo) {
    const tf = topo.transform;
    const decodedArcs = topo.arcs.map(arc => {
      let x = 0, y = 0;
      return arc.map(pt => {
        x += pt[0]; y += pt[1];
        return [x * tf.scale[0] + tf.translate[0], y * tf.scale[1] + tf.translate[1]];
      });
    });
    const stitch = (indices) => {
      const out = [];
      for (const idx of indices) {
        const arc = idx < 0 ? decodedArcs[~idx].slice().reverse() : decodedArcs[idx];
        for (let i = (out.length ? 1 : 0); i < arc.length; i++) out.push(arc[i]);
      }
      return out;
    };
    const rings = [];
    const geoms = (topo.objects.countries || topo.objects.land).geometries || [topo.objects.land];
    for (const g of geoms) {
      if (!g) continue;
      if (g.type === 'Polygon') rings.push(stitch(g.arcs[0]));
      else if (g.type === 'MultiPolygon') {
        for (const poly of g.arcs) rings.push(stitch(poly[0]));
      }
    }
    return rings;
  }

  async function loadWorldRings(url) {
    try {
      const cached = lsGet(LS.worldMap);
      if (cached) return decodeTopo(JSON.parse(cached));
    } catch {}
    try {
      const r = await fetch(url);
      if (r.ok) {
        const topo = await r.json();
        lsSet(LS.worldMap, JSON.stringify(topo));
        return decodeTopo(topo);
      }
    } catch {}
    return [];
  }

  // =========================================================================
  // 3. RADIOID + HAMDB + OPEN-METEO CACHES
  // =========================================================================
  let idCache = {};
  const idInFlight = new Set();
  try {
    const raw = lsGet(LS.idCache);
    if (raw) idCache = JSON.parse(raw) || {};
  } catch {}

  function cacheSetId(id, entry) {
    if (!id || id === '0') return;
    idCache[id] = entry;
    lsSet(LS.idCache, JSON.stringify(idCache));
  }

  async function resolveDmrId(id, cb) {
    if (!id || id === '0') return;
    if (idCache[id]) { cb(idCache[id]); return; }
    if (idInFlight.has(id)) return;
    idInFlight.add(id);
    try {
      const res = await fetch(`https://radioid.net/api/dmr/user/?id=${encodeURIComponent(id)}`);
      if (res.ok) {
        const json = await res.json();
        const u = json && json.results && json.results[0];
        if (u && u.callsign) {
          const entry = {
            callsign: u.callsign,
            name: [u.fname, u.surname].filter(Boolean).join(' ') || 'BrandMeister Operator',
            city: [u.city, u.country].filter(Boolean).join(', ')
          };
          cacheSetId(id, entry);
          cb(entry);
        }
      }
    } catch {} finally {
      idInFlight.delete(id);
    }
  }

  let geoCache = {};
  const geoInFlight = new Set();
  try {
    const raw = lsGet(LS.geoCache);
    if (raw) geoCache = JSON.parse(raw) || {};
  } catch {}

  function cacheSetGeo(cs, entry) {
    geoCache[cs] = entry;
    lsSet(LS.geoCache, JSON.stringify(geoCache));
  }

  async function resolveCallsignGeo(callsign, cb) {
    const cs = String(callsign || '').trim().toUpperCase().split(/[/-]/)[0];
    if (!cs) return;
    if (geoCache[cs]) { cb(geoCache[cs]); return; }
    if (geoInFlight.has(cs)) return;
    geoInFlight.add(cs);
    try {
      const res = await fetch(`https://api.hamdb.org/v1/${encodeURIComponent(cs)}/json/talkmap`);
      if (res.ok) {
        const json = await res.json();
        const u = json && json.hamdb && json.hamdb.callsign;
        const lat = Number(u && u.lat);
        const lon = Number(u && u.lon);
        if (u && Number.isFinite(lat) && Number.isFinite(lon) && (lat !== 0 || lon !== 0)) {
          const city = [u.addr2, u.state, u.country].filter(Boolean).join(', ');
          const entry = { lat, lon, grid: u.grid || '', city };
          cacheSetGeo(cs, entry);
          cb(entry);
        }
      }
    } catch {} finally {
      geoInFlight.delete(cs);
    }
  }

  const wxCache = new Map();
  const wxInFlight = new Set();
  const WX_TTL_MS = 20 * 60 * 1000;

  function wmoToIconText(code, isDay) {
    if (code === 0) return [isDay ? '☀️' : '🌙', 'Clear'];
    if (code <= 2) return [isDay ? '🌤️' : '☁️', 'Partly cloudy'];
    if (code === 3) return ['☁️', 'Overcast'];
    if (code === 45 || code === 48) return ['🌫️', 'Fog'];
    if (code >= 51 && code <= 67) return ['🌧️', 'Rain'];
    if (code >= 71 && code <= 77) return ['❄️', 'Snow'];
    if (code >= 80 && code <= 82) return ['🌦️', 'Showers'];
    if (code >= 85 && code <= 86) return ['🌨️', 'Snow showers'];
    if (code >= 95) return ['⛈️', 'Storm'];
    return ['🌡️', ''];
  }

  async function resolveWeather(lat, lon, cb) {
    const key = `${lat.toFixed(1)},${lon.toFixed(1)}`;
    const hit = wxCache.get(key);
    if (hit && (Date.now() - hit.ts) < WX_TTL_MS) {
      cb(hit.data);
      return;
    }
    if (wxInFlight.has(key)) return;
    wxInFlight.add(key);
    try {
      const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat.toFixed(3)}&longitude=${lon.toFixed(3)}&current=temperature_2m,weather_code,is_day,wind_speed_10m&timezone=auto`;
      const res = await fetch(url);
      if (res.ok) {
        const json = await res.json();
        if (json && json.current) {
          const [icon, desc] = wmoToIconText(json.current.weather_code, json.current.is_day === 1);
          const data = {
            tempC: Math.round(json.current.temperature_2m),
            windKmh: Math.round(json.current.wind_speed_10m),
            icon,
            desc,
            timezone: json.timezone || ''
          };
          wxCache.set(key, { ts: Date.now(), data });
          cb(data);
        }
      }
    } catch {} finally {
      wxInFlight.delete(key);
    }
  }

  // =========================================================================
  // 4. STORE (PRIMARY + SECONDARY TG ROUTING)
  // =========================================================================
  function createStore(cfg) {
    const savedGrid = lsGet(LS.homeGrid, cfg.homeGrid);

    let savedChannels = Array.isArray(cfg.channels) ? cfg.channels : [];
    try {
      const rawCh = lsGet(LS.channels, '');
      if (rawCh) {
        const parsed = JSON.parse(rawCh);
        if (Array.isArray(parsed) && parsed.length) savedChannels = parsed;
      }
    } catch {}

    const defaultPrimary = savedChannels.length ? normalizeTg(savedChannels[0].tg) : '';
    const savedPrimary = normalizeTg(lsGet(LS.primaryTg, defaultPrimary)) || defaultPrimary;

    let savedSecondary = [];
    try {
      const rawSec = lsGet(LS.secondaryTgs, '[]');
      savedSecondary = JSON.parse(rawSec).map(normalizeTg).filter(Boolean);
    } catch {}

    const state = {
      appName: cfg.appName,
      homeGrid: savedGrid,
      homeCoord: maidenheadToLatLon(savedGrid) || { lat: 25.075, lon: 55.145 },
      channels: savedChannels,
      tgDirectory: (Array.isArray(cfg.tgDirectory) && cfg.tgDirectory.length) ? cfg.tgDirectory : savedChannels,
      theme: lsGet(LS.theme, cfg.defaultTheme),
      themes: cfg.themes || ['dark'],
      connState: 'connecting',
      primaryTg: savedPrimary || null,
      secondaryTgs: savedSecondary,
      isTx: false,
      active: null,
      primaryHistory: [],
      secondaryHistory: []
    };

    const listeners = new Set();
    let watchdogTimer = null;

    function emit() {
      const snap = getSnapshot();
      listeners.forEach(fn => { try { fn(snap); } catch (e) { console.error(e); } });
    }

    function getSnapshot() {
      return {
        ...state,
        channels: state.channels.slice(),
        tgDirectory: state.tgDirectory.slice(),
        secondaryTgs: state.secondaryTgs.slice(),
        primaryHistory: state.primaryHistory.slice(),
        secondaryHistory: state.secondaryHistory.slice()
      };
    }

    function resetWatchdog(cs, id, tgNum) {
      clearTimeout(watchdogTimer);
      watchdogTimer = setTimeout(() => {
        if (state.active && state.active.tgNum === tgNum && (state.active.id === id || state.active.cs === cs)) {
          endPrimaryCall(cs, id, tgNum, (Date.now() - state.active.startMs) / 1000);
        }
      }, cfg.watchdogMs || 180000);
    }

    function setConnState(cs) {
      state.connState = cs;
      emit();
    }

    function setHomeGrid(grid) {
      const clean = String(grid || '').trim().toUpperCase();
      const coord = maidenheadToLatLon(clean);
      if (!coord) return false;
      state.homeGrid = clean;
      state.homeCoord = coord;
      lsSet(LS.homeGrid, clean);
      if (state.active) {
        const { km, brg } = haversine(state.homeCoord, state.active.coord);
        state.active.distKm = km;
        state.active.bearing = brg;
      }
      emit();
      return true;
    }

    function setTheme(themeName, hostEl) {
      if (!themeName) return;
      state.theme = themeName;
      lsSet(LS.theme, themeName);
      if (hostEl) hostEl.setAttribute('data-theme', themeName);
      emit();
    }

    function setPrimaryTg(tg, { allowEmpty = false } = {}) {
      const clean = normalizeTg(tg);
      if (!clean && !allowEmpty) return;
      if (clean && state.primaryTg === clean) return;
      clearTimeout(watchdogTimer);
      state.primaryTg = clean || null;
      state.isTx = false;
      state.active = null;
      state.primaryHistory = [];
      lsSet(LS.primaryTg, state.primaryTg || '');
      emit();
    }

    function toggleSecondaryTg(tg) {
      const clean = normalizeTg(tg);
      if (!clean) return;
      const idx = state.secondaryTgs.indexOf(clean);
      if (idx >= 0) {
        state.secondaryTgs.splice(idx, 1);
        state.secondaryHistory = state.secondaryHistory.filter(r => r.tgNum !== clean);
      } else {
        state.secondaryTgs.push(clean);
      }
      lsSet(LS.secondaryTgs, JSON.stringify(state.secondaryTgs));
      emit();
    }

    function updateChannel(index, tg, label) {
      const cleanTg = normalizeTg(tg);
      if (!cleanTg || index < 0 || index >= state.channels.length) return false;
      const oldTg = state.channels[index].tg;
      const cleanLabel = String(label || `TG ${cleanTg}`).trim();

      state.channels[index] = { id: cleanTg, label: cleanLabel, tg: cleanTg };
      lsSet(LS.channels, JSON.stringify(state.channels));

      if (state.primaryTg === oldTg && oldTg !== cleanTg) {
        clearTimeout(watchdogTimer);
        state.primaryTg = cleanTg;
        state.isTx = false;
        state.active = null;
        state.primaryHistory = [];
        lsSet(LS.primaryTg, state.primaryTg);
      }
      const sIdx = state.secondaryTgs.indexOf(oldTg);
      if (sIdx >= 0) {
        state.secondaryTgs[sIdx] = cleanTg;
        lsSet(LS.secondaryTgs, JSON.stringify(state.secondaryTgs));
      }
      emit();
      return true;
    }

    function enrichActiveLocationAndWeather(cs, tgNum) {
      // 1. Fetch exact HamDB coordinates
      resolveCallsignGeo(cs, (exact) => {
        if (!state.active || state.active.cs !== cs || state.active.tgNum !== tgNum) return;
        const { km, brg } = haversine(state.homeCoord, { lat: exact.lat, lon: exact.lon });
        state.active.coord = { lat: exact.lat, lon: exact.lon };
        if (exact.city) {
          state.active.location = exact.city;
          state.active.label = `${cs} • ${exact.city}`;
        }
        state.active.distKm = km;
        state.active.bearing = brg;
        emit();

        // 2. Re-fetch weather + timezone at exact coordinates
        resolveWeather(exact.lat, exact.lon, (wx) => {
          if (!state.active || state.active.cs !== cs || state.active.tgNum !== tgNum) return;
          state.active.weather = wx;
          state.active.timezone = wx.timezone;
          emit();
        });
      });

      // Kick off immediate weather lookup from initial prefix coordinates too
      if (state.active && state.active.cs === cs && state.active.tgNum === tgNum) {
        const { lat, lon } = state.active.coord;
        resolveWeather(lat, lon, (wx) => {
          if (!state.active || state.active.cs !== cs || state.active.tgNum !== tgNum) return;
          if (!state.active.weather) {
            state.active.weather = wx;
            state.active.timezone = wx.timezone;
            emit();
          }
        });
      }
    }

    function handlePrimaryStart(info) {
      const isSame = state.isTx && state.active &&
        state.active.tgNum === info.tgNum &&
        ((info.id && state.active.id === info.id) || state.active.cs === info.cs);
      if (isSame) {
        resetWatchdog(state.active.cs, state.active.id, state.active.tgNum);
        return;
      }

      const geo = lookupGeo(info.cs);
      const { km, brg } = haversine(state.homeCoord, geo);
      const now = Date.now();

      state.isTx = true;
      state.active = {
        id: info.id,
        cs: info.cs,
        name: info.name || 'BrandMeister Operator',
        location: info.city || geo.country,
        iso: geo.iso,
        coord: { lat: geo.lat, lon: geo.lon },
        tgNum: info.tgNum,
        slot: info.slot,
        master: info.master || '--',
        distKm: km,
        bearing: brg,
        label: `${info.cs} • ${info.city || geo.country}`,
        weather: null,
        timezone: '',
        startMs: now
      };

      state.primaryHistory.forEach(r => {
        if (r.isLive) {
          r.isLive = false;
          r.dur = `${Math.max(1, Math.round((now - r.ts) / 1000))}s`;
          r.ts = now;
        }
      });
      state.primaryHistory.unshift({
        call: info.cs,
        name: info.name || 'BrandMeister Operator',
        iso: geo.iso,
        tgNum: info.tgNum,
        slot: info.slot,
        master: info.master || '--',
        dur: '0s',
        ts: now,
        isLive: true
      });
      if (state.primaryHistory.length > cfg.maxPrimaryHistory) {
        state.primaryHistory.length = cfg.maxPrimaryHistory;
      }

      resetWatchdog(info.cs, info.id, info.tgNum);
      emit();
      enrichActiveLocationAndWeather(info.cs, info.tgNum);
    }

    function endPrimaryCall(cs, id, tgNum, durSec) {
      if (!state.active) return;
      const sameTg = state.active.tgNum === tgNum;
      const sameCaller = (id && state.active.id && id === state.active.id) ||
                         (cs && state.active.cs && cs.toUpperCase() === state.active.cs.toUpperCase());
      if (!sameTg || !sameCaller) return;

      clearTimeout(watchdogTimer);
      state.isTx = false;
      const liveRow = state.primaryHistory.find(r => r.isLive && r.tgNum === tgNum);
      if (liveRow) {
        liveRow.isLive = false;
        const finalDur = durSec > 0 ? durSec : (Date.now() - liveRow.ts) / 1000;
        liveRow.dur = `${Math.max(1, Math.round(finalDur))}s`;
        liveRow.ts = Date.now();
      }
      emit();
    }

    function handleSecondaryEvent(info, isStop) {
      const geo = lookupGeo(info.cs);
      const now = Date.now();
      const existing = state.secondaryHistory.find(r => r.tgNum === info.tgNum && r.call === info.cs && r.isLive);

      if (isStop) {
        if (existing) {
          existing.isLive = false;
          existing.ts = now;
          emit();
        }
        return;
      }

      if (existing) return;
      state.secondaryHistory.forEach(r => {
        if (r.tgNum === info.tgNum && r.isLive) { r.isLive = false; r.ts = now; }
      });
      state.secondaryHistory.unshift({
        call: info.cs,
        iso: geo.iso,
        tgNum: info.tgNum,
        ts: now,
        isLive: true
      });
      if (state.secondaryHistory.length > cfg.maxSecondaryHistory) {
        state.secondaryHistory.length = cfg.maxSecondaryHistory;
      }
      emit();
    }

    function ingest(raw) {
      if (!state.primaryTg && state.secondaryTgs.length === 0) return;

      let payload = raw;
      if (typeof payload === 'string') {
        try { payload = JSON.parse(payload); } catch { return; }
      }
      if (payload && payload.payload) {
        if (typeof payload.payload === 'string') {
          try { payload = JSON.parse(payload.payload); } catch { payload = payload.payload; }
        } else {
          payload = payload.payload;
        }
      }
      if (!payload || typeof payload !== 'object') return;

      const tgNum = normalizeTg(payload.DestinationID ?? payload.destinationID ?? payload.tg ?? '');
      if (!tgNum) return;

      const isPrimary = state.primaryTg === tgNum;
      const isSecondary = state.secondaryTgs.includes(tgNum);
      if (!isPrimary && !isSecondary) return;

      const evt = String(payload.Event || payload.event || '').toLowerCase();
      const isStop = evt.includes('stop') || evt.includes('end') || evt.includes('session-stop');
      const id = String(payload.SourceID || payload.sourceID || payload.id || '').trim();
      let cs = String(payload.SourceCall || payload.sourceCall || payload.callsign || '').trim();
      let name = String(payload.SourceName || payload.sourceName || payload.name || '').trim();
      const slot = payload.Slot || payload.slot || '1';
      const master = String(payload.LinkName || payload.master || payload.Master || '--').replace(/^Homebrew\s*/i, 'HB ');
      const dur = Number(payload.Duration || payload.duration || 0);

      if (isStop) {
        if (isPrimary) endPrimaryCall(cs, id, tgNum, dur);
        if (isSecondary && cs) handleSecondaryEvent({ cs, tgNum }, true);
        return;
      }

      if ((!cs || cs.toUpperCase() === 'UNKNOWN') && id && idCache[id]) {
        cs = idCache[id].callsign;
        if (!name) name = idCache[id].name;
      }

      if (!cs || cs.toUpperCase() === 'UNKNOWN') {
        if (id && id !== '0') {
          resolveDmrId(id, (entry) => {
            const info = { id, cs: entry.callsign, name: entry.name, city: entry.city, tgNum, slot, master };
            if (isPrimary && state.primaryTg === tgNum) handlePrimaryStart(info);
            if (isSecondary && state.secondaryTgs.includes(tgNum)) handleSecondaryEvent(info, false);
          });
        }
        return;
      }

      if (id && id !== '0' && !idCache[id]) {
        cacheSetId(id, { callsign: cs, name: name || 'BrandMeister Operator', city: '' });
      }

      const info = { id, cs, name, city: '', tgNum, slot, master };
      if (isPrimary) handlePrimaryStart(info);
      if (isSecondary) handleSecondaryEvent(info, false);
    }

    return {
      getSnapshot,
      subscribe(fn) { listeners.add(fn); fn(getSnapshot()); return () => listeners.delete(fn); },
      setConnState,
      setHomeGrid,
      setTheme,
      setPrimaryTg,
      toggleSecondaryTg,
      updateChannel,
      ingest
    };
  }

  // =========================================================================
  // 5. BRANDMEISTER HOSE CLIENT
  // =========================================================================
  function connectHose(cfg, store) {
    if (typeof window.io !== 'function') {
      store.setConnState('err');
      return null;
    }
    const socket = window.io(cfg.socketUrl, {
      path: cfg.socketPath,
      transports: ['websocket', 'polling'],
      timeout: 10000
    });
    socket.on('connect', () => {
      store.setConnState('live');
      socket.emit('join', 'everything');
    });
    socket.onAny((eventName, ...args) => {
      if (eventName === 'mqtt' || eventName === 'lh' || eventName === 'call') {
        store.ingest(args[0]);
      }
    });
    socket.on('disconnect', () => store.setConnState('offline'));
    socket.on('connect_error', () => store.setConnState('err'));
    return socket;
  }

  // =========================================================================
  // 6. LAYOUT LOADER (SHADOW DOM + THEME INJECTION)
  // =========================================================================
  async function mountLayout(hostEl, layoutName, api) {
    const [themeCss, layoutHtml] = await Promise.all([
      fetch('./themes.css').then(r => r.ok ? r.text() : ''),
      fetch(`./layouts/${layoutName}.htm`).then(r => {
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

  // =========================================================================
  // 7. APP BOOTSTRAP
  // =========================================================================
  async function boot() {
    let cfg = { ...DEFAULT_CONFIG };
    try {
      const res = await fetch('./config.json');
      if (res.ok) cfg = { ...cfg, ...(await res.json()) };
    } catch {}

    const hostEl = document.getElementById('tmHost');
    const store = createStore(cfg);
    hostEl.setAttribute('data-theme', store.getSnapshot().theme);

    const layoutName = lsGet(LS.layout, cfg.defaultLayout);

    const api = {
      getState: () => store.getSnapshot(),
      onUpdate: (fn) => store.subscribe(fn),
      setPrimaryTg: (tg, opts) => store.setPrimaryTg(tg, opts),
      toggleSecondaryTg: (tg) => store.toggleSecondaryTg(tg),
      updateChannel: (index, tg, label) => store.updateChannel(index, tg, label),
      setHomeGrid: (grid) => store.setHomeGrid(grid),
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

  boot().catch(err => console.error('TalkMap boot error:', err));
})();
