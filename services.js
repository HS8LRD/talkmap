/* ==========================================================================
   TalkMap Services Module (v2 isolated namespace)
   Sections:
1. CONFIG & STORAGE
2. GEO & MAIDENHEAD
3. RADIOID + HAMDB + OPEN-METEO CACHES
4. STORE (PRIMARY + SECONDARY TG ROUTING)
5. BRANDMEISTER HOSE CLIENT
   ========================================================================== */

(function () {
  'use strict';

  // =========================================================================
  // 1. CONFIG & STORAGE
  // =========================================================================
  const LS = {
    homeGrid: 'talkmap_home_grid_v1',
    myCallsign: 'talkmap_my_callsign_v1',
    channels: 'talkmap_channels_v1',
    primaryTg: 'talkmap_primary_tg_v1',
    secondaryTgs: 'talkmap_secondary_tgs_v1',
    secondaryHistory: 'talkmap_secondary_history_v1',
    theme: 'talkmap_theme_v1',
    layout: 'talkmap_layout_v1',
    idCache: 'talkmap_radioid_cache_v1',
    geoCache: 'talkmap_hamdb_cache_v1',
    worldMap: 'webtion_world_110m_v1'
  };

  const SEC_HIST_MAX_AGE_MS = 6 * 60 * 60 * 1000; // 6 hours

  const DEFAULT_CONFIG = {
    appName: 'TalkMap',
    myCallsign: 'A65IV',
    homeGrid: 'LL75NB',
    defaultLayout: 'world-map',
    defaultTheme: 'dark',
    themes: ['dark', 'bright', 'light', 'slate', 'blue', 'amber', 'green', 'colorful'],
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

  function latLonToMaidenhead(lat, lon) {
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
  function isValidCallsign(cs) {
    const s = String(cs || '').trim().toUpperCase();
    return Boolean(s && s !== 'UNKNOWN' && !/^(ID|TG)\s+\d+$/.test(s));
  }

  // =========================================================================
  // 2. GEO & MAIDENHEAD
  // =========================================================================
  const PREFIX_GEO = {
    // --- Middle East & Gulf ---
    'A6': [25.2, 55.3, 'ae', 'United Arab Emirates'],
    'A7': [25.3, 51.5, 'qa', 'Qatar'],
    'A9': [26.2, 50.6, 'bh', 'Bahrain'],
    'A4': [23.6, 58.4, 'om', 'Oman'],
    'HZ': [24.7, 46.7, 'sa', 'Saudi Arabia'],
    '7Z': [24.7, 46.7, 'sa', 'Saudi Arabia'],
    '8Z': [24.7, 46.7, 'sa', 'Saudi Arabia'],
    '9K': [29.4, 48.0, 'kw', 'Kuwait'],
    'JY': [31.9, 35.9, 'jo', 'Jordan'],
    'OD': [33.9, 35.5, 'lb', 'Lebanon'],
    'YI': [33.3, 44.4, 'iq', 'Iraq'],
    'EP': [35.7, 51.4, 'ir', 'Iran'],
    'EQ': [35.7, 51.4, 'ir', 'Iran'],
    '4X': [32.1, 34.8, 'il', 'Israel'],
    '4Z': [32.1, 34.8, 'il', 'Israel'],
    'SU': [30.0, 31.2, 'eg', 'Egypt'],
    'TA': [39.9, 32.8, 'tr', 'Turkey'],
    'TB': [39.9, 32.8, 'tr', 'Turkey'],
    'TC': [39.9, 32.8, 'tr', 'Turkey'],
    'YM': [39.9, 32.8, 'tr', 'Turkey'],
    '5B': [35.2, 33.4, 'cy', 'Cyprus'],
    'C4': [35.2, 33.4, 'cy', 'Cyprus'],
    'H2': [35.2, 33.4, 'cy', 'Cyprus'],

    // --- Southeast Asia & South Asia ---
    'YB': [-6.2, 106.8, 'id', 'Indonesia'],
    'YC': [-7.2, 112.7, 'id', 'Indonesia'],
    'YD': [-6.9, 107.6, 'id', 'Indonesia'],
    'YE': [-6.2, 106.8, 'id', 'Indonesia'],
    'YF': [-6.2, 106.8, 'id', 'Indonesia'],
    'YG': [-6.2, 106.8, 'id', 'Indonesia'],
    'YH': [-6.2, 106.8, 'id', 'Indonesia'],
    '9M': [3.1, 101.7, 'my', 'Malaysia'],
    '9W': [3.1, 101.7, 'my', 'Malaysia'],
    '9M6': [5.9, 116.1, 'my', 'Malaysia (East)'],
    '9M8': [1.5, 110.3, 'my', 'Malaysia (East)'],
    '9V': [1.35, 103.8, 'sg', 'Singapore'],
    'V8': [4.9, 114.9, 'bn', 'Brunei'],
    'DU': [14.6, 121.0, 'ph', 'Philippines'],
    'DV': [14.6, 121.0, 'ph', 'Philippines'],
    'DW': [14.6, 121.0, 'ph', 'Philippines'],
    'DX': [14.6, 121.0, 'ph', 'Philippines'],
    'DY': [14.6, 121.0, 'ph', 'Philippines'],
    'DZ': [14.6, 121.0, 'ph', 'Philippines'],
    '4F': [14.6, 121.0, 'ph', 'Philippines'],
    'HS': [13.7, 100.5, 'th', 'Thailand'],
    'E2': [13.7, 100.5, 'th', 'Thailand'],
    'XV': [21.0, 105.8, 'vn', 'Vietnam'],
    '3W': [21.0, 105.8, 'vn', 'Vietnam'],
    'XU': [11.6, 104.9, 'kh', 'Cambodia'],
    'XW': [18.0, 102.6, 'la', 'Laos'],
    'XZ': [16.8, 96.2, 'mm', 'Myanmar'],
    'VU': [20.6, 78.9, 'in', 'India'],
    'AT': [20.6, 78.9, 'in', 'India'],
    'AU': [20.6, 78.9, 'in', 'India'],
    'AP': [33.7, 73.1, 'pk', 'Pakistan'],
    'S2': [23.8, 90.4, 'bd', 'Bangladesh'],
    '4S': [6.9, 79.9, 'lk', 'Sri Lanka'],
    '9N': [27.7, 85.3, 'np', 'Nepal'],
    '8Q': [4.2, 73.5, 'mv', 'Maldives'],

    // --- East Asia ---
    'JA': [35.7, 139.7, 'jp', 'Japan'],
    'JE': [35.7, 139.7, 'jp', 'Japan'],
    'JF': [35.7, 139.7, 'jp', 'Japan'],
    'JG': [35.7, 139.7, 'jp', 'Japan'],
    'JH': [35.7, 139.7, 'jp', 'Japan'],
    'JI': [35.7, 139.7, 'jp', 'Japan'],
    'JJ': [35.7, 139.7, 'jp', 'Japan'],
    'JK': [35.7, 139.7, 'jp', '
