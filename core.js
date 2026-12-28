(function () {
  const DEFAULT_CONFIG = {
    appName: 'TalkMap',
    homeGrid: 'LL75NB',
    theme: 'dark',
    themes: ['dark', 'light', 'amber'],
    primaryTg: '91',
    secondaryTgs: [],
    maxPrimaryHistory: 15,
    maxSecondaryHistory: 12,
    channels: [
      { tg: '91', label: 'WW 91' },
      { tg: '424', label: 'UAE 424' },
      { tg: '510', label: 'ID 510' }
    ],
    tgDirectory: [
      { tg: '91', label: 'WW 91' },
      { tg: '92', label: 'EU 92' },
      { tg: '93', label: 'WW-EN 93' },
      { tg: '424', label: 'UAE 424' },
      { tg: '51', label: 'ID 51' },
      { tg: '510', label: 'ID 510' },
      { tg: '235', label: 'UK 235' },
      { tg: '262', label: 'DE 262' },
      { tg: '3100', label: 'US 3100' }
    ]
  };

  const PALETTES = {
    dark: {
      bg: '#070b14', bgGrad: '#0f172a', land: '#152238', stroke: '#284166',
      grid: 'rgba(148,163,184,0.12)', accent: '#38bdf8', live: '#34d399',
      arc: '#38bdf8', pulse: '52,211,153', text: '#e2e8f0', pillBg: 'rgba(7,11,20,0.86)'
    },
    light: {
      bg: '#e2e8f0', bgGrad: '#f8fafc', land: '#cbd5e1', stroke: '#94a3b8',
      grid: 'rgba(15,23,42,0.08)', accent: '#0284c7', live: '#059669',
      arc: '#0284c7', pulse: '5,150,105', text: '#0f172a', pillBg: 'rgba(255,255,255,0.92)'
    },
    amber: {
      bg: '#0c0804', bgGrad: '#1c1208', land: '#2a1c0e', stroke: '#5c3c18',
      grid: 'rgba(251,191,36,0.1)', accent: '#fbbf24', live: '#34d399',
      arc: '#fbbf24', pulse: '251,191,36', text: '#fef3c7', pillBg: 'rgba(12,8,4,0.88)'
    }
  };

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
    'JK': [35.7, 139.7, 'jp', 'Japan'],
    'JL': [35.7, 139.7, 'jp', 'Japan'],
    'JM': [35.7, 139.7, 'jp', 'Japan'],
    'JN': [35.7, 139.7, 'jp', 'Japan'],
    'JO': [35.7, 139.7, 'jp', 'Japan'],
    'JP': [35.7, 139.7, 'jp', 'Japan'],
    'JQ': [35.7, 139.7, 'jp', 'Japan'],
    'JR': [35.7, 139.7, 'jp', 'Japan'],
    'JS': [35.7, 139.7, 'jp', 'Japan'],
    '7J': [35.7, 139.7, 'jp', 'Japan'],
    '7K': [35.7, 139.7, 'jp', 'Japan'],
    '7L': [35.7, 139.7, 'jp', 'Japan'],
    '7M': [35.7, 139.7, 'jp', 'Japan'],
    '7N': [35.7, 139.7, 'jp', 'Japan'],
    'HL': [37.5, 127.0, 'kr', 'South Korea'],
    'DS': [37.5, 127.0, 'kr', 'South Korea'],
    'DT': [37.5, 127.0, 'kr', 'South Korea'],
    '6K': [37.5, 127.0, 'kr', 'South Korea'],
    '6L': [37.5, 127.0, 'kr', 'South Korea'],
    '6M': [37.5, 127.0, 'kr', 'South Korea'],
    '6N': [37.5, 127.0, 'kr', 'South Korea'],
    'BY': [31.2, 121.5, 'cn', 'China'],
    'BA': [39.9, 116.4, 'cn', 'China'],
    'BD': [31.2, 121.5, 'cn', 'China'],
    'BG': [23.1, 113.3, 'cn', 'China'],
    'BH': [31.2, 121.5, 'cn', 'China'],
    'BI': [39.9, 116.4, 'cn', 'China'],
    'BT': [39.9, 116.4, 'cn', 'China'],
    'BV': [25.0, 121.5, 'tw', 'Taiwan'],
    'BM': [25.0, 121.5, 'tw', 'Taiwan'],
    'BN': [25.0, 121.5, 'tw', 'Taiwan'],
    'BO': [25.0, 121.5, 'tw', 'Taiwan'],
    'BP': [25.0, 121.5, 'tw', 'Taiwan'],
    'BQ': [25.0, 121.5, 'tw', 'Taiwan'],
    'BU': [25.0, 121.5, 'tw', 'Taiwan'],
    'BX': [25.0, 121.5, 'tw', 'Taiwan'],
    'VR': [22.3, 114.2, 'hk', 'Hong Kong'],
    'XX': [22.2, 113.5, 'mo', 'Macau'],
    'JT': [47.9, 106.9, 'mn', 'Mongolia'],

    // --- Oceania ---
    'VK': [-33.9, 151.2, 'au', 'Australia'],
    'ZL': [-36.8, 174.8, 'nz', 'New Zealand'],
    'ZM': [-36.8, 174.8, 'nz', 'New Zealand'],
    'P2': [-9.4, 147.2, 'pg', 'Papua New Guinea'],
    '3D2': [-18.1, 178.4, 'fj', 'Fiji'],
    'FK': [-22.3, 166.5, 'nc', 'New Caledonia'],
    'FO': [-17.5, -149.6, 'pf', 'French Polynesia'],

    // --- United Kingdom & Ireland ---
    'G':  [51.5, -0.1, 'gb', 'United Kingdom'],
    'M':  [52.5, -1.9, 'gb', 'United Kingdom'],
    '2E': [51.5, -0.1, 'gb', 'United Kingdom'],
    '2W': [51.5, -3.2, 'gb', 'Wales'],
    '2M': [55.9, -3.2, 'gb', 'Scotland'],
    '2I': [54.6, -5.9, 'gb', 'Northern Ireland'],
    'GI': [54.6, -5.9, 'gb', 'Northern Ireland'],
    'MI': [54.6, -5.9, 'gb', 'Northern Ireland'],
    'GM': [55.9, -3.2, 'gb', 'Scotland'],
    'MM': [55.9, -3.2, 'gb', 'Scotland'],
    'GW': [51.5, -3.2, 'gb', 'Wales'],
    'MW': [51.5, -3.2, 'gb', 'Wales'],
    'GD': [54.2, -4.5, 'im', 'Isle of Man'],
    'MD': [54.2, -4.5, 'im', 'Isle of Man'],
    'GJ': [49.2, -2.1, 'je', 'Jersey'],
    'MJ': [49.2, -2.1, 'je', 'Jersey'],
    'GU': [49.5, -2.6, 'gg', 'Guernsey'],
    'MU': [49.5, -2.6, 'gg', 'Guernsey'],
    'EI': [53.3, -6.2, 'ie', 'Ireland'],
    'EJ': [53.3, -6.2, 'ie', 'Ireland'],

    // --- Western & Central Europe ---
    'F':  [48.8, 2.3, 'fr', 'France'],
    'TM': [48.8, 2.3, 'fr', 'France'],
    'EA': [40.4, -3.7, 'es', 'Spain'],
    'EB': [40.4, -3.7, 'es', 'Spain'],
    'EC': [40.4, -3.7, 'es', 'Spain'],
    'ED': [40.4, -3.7, 'es', 'Spain'],
    'EE': [40.4, -3.7, 'es', 'Spain'],
    'EF': [40.4, -3.7, 'es', 'Spain'],
    'EG': [40.4, -3.7, 'es', 'Spain'],
    'EH': [40.4, -3.7, 'es', 'Spain'],
    'AM': [40.4, -3.7, 'es', 'Spain'],
    'AO': [40.4, -3.7, 'es', 'Spain'],
    'EA8': [28.1, -15.4, 'es', 'Canary Islands'],
    'EA6': [39.6, 2.7, 'es', 'Balearic Islands'],
    'CT': [38.7, -9.1, 'pt', 'Portugal'],
    'CS': [38.7, -9.1, 'pt', 'Portugal'],
    'CR': [38.7, -9.1, 'pt', 'Portugal'],
    'CU': [37.7, -25.7, 'pt', 'Azores'],
    'CT3': [32.7, -16.9, 'pt', 'Madeira'],
    'C3': [42.5, 1.5, 'ad', 'Andorra'],
    'ZB2': [36.1, -5.4, 'gi', 'Gibraltar'],
    'DL': [51.1, 10.4, 'de', 'Germany'],
    'DA': [51.1, 10.4, 'de', 'Germany'],
    'DB': [51.1, 10.4, 'de', 'Germany'],
    'DC': [51.1, 10.4, 'de', 'Germany'],
    'DD': [51.1, 10.4, 'de', 'Germany'],
    'DE': [51.1, 10.4, 'de', 'Germany'],
    'DF': [51.1, 10.4, 'de', 'Germany'],
    'DG': [51.1, 10.4, 'de', 'Germany'],
    'DH': [51.1, 10.4, 'de', 'Germany'],
    'DI': [51.1, 10.4, 'de', 'Germany'],
    'DJ': [51.1, 10.4, 'de', 'Germany'],
    'DK': [51.1, 10.4, 'de', 'Germany'],
    'DM': [51.1, 10.4, 'de', 'Germany'],
    'DN': [51.1, 10.4, 'de', 'Germany'],
    'DO': [51.1, 10.4, 'de', 'Germany'],
    'DP': [51.1, 10.4, 'de', 'Germany'],
    'DQ': [51.1, 10.4, 'de', 'Germany'],
    'DR': [51.1, 10.4, 'de', 'Germany'],
    'PA': [52.1, 5.1, 'nl', 'Netherlands'],
    'PB': [52.1, 5.1, 'nl', 'Netherlands'],
    'PC': [52.1, 5.1, 'nl', 'Netherlands'],
    'PD': [52.1, 5.1, 'nl', 'Netherlands'],
    'PE': [52.1, 5.1, 'nl', 'Netherlands'],
    'PF': [52.1, 5.1, 'nl', 'Netherlands'],
    'PG': [52.1, 5.1, 'nl', 'Netherlands'],
    'PH': [52.1, 5.1, 'nl', 'Netherlands'],
    'PI': [52.1, 5.1, 'nl', 'Netherlands'],
    'ON': [50.8, 4.3, 'be', 'Belgium'],
    'OO': [50.8, 4.3, 'be', 'Belgium'],
    'OP': [50.8, 4.3, 'be', 'Belgium'],
    'OQ': [50.8, 4.3, 'be', 'Belgium'],
    'OR': [50.8, 4.3, 'be', 'Belgium'],
    'OS': [50.8, 4.3, 'be', 'Belgium'],
    'OT': [50.8, 4.3, 'be', 'Belgium'],
    'LX': [49.6, 6.1, 'lu', 'Luxembourg'],
    'I':  [41.9, 12.5, 'it', 'Italy'],
    'IK': [41.9, 12.5, 'it', 'Italy'],
    'IU': [41.9, 12.5, 'it', 'Italy'],
    'IW': [41.9, 12.5, 'it', 'Italy'],
    'IZ': [41.9, 12.5, 'it', 'Italy'],
    'IS': [40.1, 9.0, 'it', 'Sardinia'],
    'IT': [37.6, 14.0, 'it', 'Sicily'],
    'T7': [43.9, 12.5, 'sm', 'San Marino'],
    '9H': [35.9, 14.5, 'mt', 'Malta'],
    'HB': [46.9, 7.4, 'ch', 'Switzerland'],
    'HB0': [47.1, 9.5, 'li', 'Liechtenstein'],
    'OE': [47.5, 14.5, 'at', 'Austria'],
    'SP': [52.2, 21.0, 'pl', 'Poland'],
    'SO': [52.2, 21.0, 'pl', 'Poland'],
    'SQ': [52.2, 21.0, 'pl', 'Poland'],
    'SN': [52.2, 21.0, 'pl', 'Poland'],
    'HF': [52.2, 21.0, 'pl', 'Poland'],
    '3Z': [52.2, 21.0, 'pl', 'Poland'],
    'OK': [50.1, 14.4, 'cz', 'Czechia'],
    'OL': [50.1, 14.4, 'cz', 'Czechia'],
    'OM': [48.1, 17.1, 'sk', 'Slovakia'],
    'HA': [47.5, 19.0, 'hu', 'Hungary'],
    'HG': [47.5, 19.0, 'hu', 'Hungary'],

    // --- Nordic & Baltic ---
    'SM': [59.3, 18.1, 'se', 'Sweden'],
    'SA': [59.3, 18.1, 'se', 'Sweden'],
    'SB': [59.3, 18.1, 'se', 'Sweden'],
    'SC': [59.3, 18.1, 'se', 'Sweden'],
    'SD': [59.3, 18.1, 'se', 'Sweden'],
    'SE': [59.3, 18.1, 'se', 'Sweden'],
    'SF': [59.3, 18.1, 'se', 'Sweden'],
    'SG': [59.3, 18.1, 'se', 'Sweden'],
    'SH': [59.3, 18.1, 'se', 'Sweden'],
    'SI': [59.3, 18.1, 'se', 'Sweden'],
    'SJ': [59.3, 18.1, 'se', 'Sweden'],
    'SK': [59.3, 18.1, 'se', 'Sweden'],
    'SL': [59.3, 18.1, 'se', 'Sweden'],
    'OH': [60.2, 24.9, 'fi', 'Finland'],
    'OG': [60.2, 24.9, 'fi', 'Finland'],
    'OI': [60.2, 24.9, 'fi', 'Finland'],
    'OH0': [60.1, 20.0, 'ax', 'Åland Islands'],
    'LA': [59.9, 10.7, 'no', 'Norway'],
    'LB': [59.9, 10.7, 'no', 'Norway'],
    'LC': [59.9, 10.7, 'no', 'Norway'],
    'LD': [59.9, 10.7, 'no', 'Norway'],
    'LE': [59.9, 10.7, 'no', 'Norway'],
    'LF': [59.9, 10.7, 'no', 'Norway'],
    'OZ': [55.7, 12.6, 'dk', 'Denmark'],
    'OU': [55.7, 12.6, 'dk', 'Denmark'],
    'OV': [55.7, 12.6, 'dk', 'Denmark'],
    'OW': [55.7, 12.6, 'dk', 'Denmark'],
    '5P': [55.7, 12.6, 'dk', 'Denmark'],
    '5Q': [55.7, 12.6, 'dk', 'Denmark'],
    'OY': [62.0, -6.8, 'fo', 'Faroe Islands'],
    'OX': [64.2, -51.7, 'gl', 'Greenland'],
    'TF': [64.1, -21.9, 'is', 'Iceland'],
    'ES': [59.4, 24.7, 'ee', 'Estonia'],
    'YL': [56.9, 24.1, 'lv', 'Latvia'],
    'LY': [54.7, 25.3, 'lt', 'Lithuania'],

    // --- Eastern Europe, Balkans & CIS ---
    'SV': [38.0, 23.7, 'gr', 'Greece'],
    'SW': [38.0, 23.7, 'gr', 'Greece'],
    'SX': [38.0, 23.7, 'gr', 'Greece'],
    'SY': [38.0, 23.7, 'gr', 'Greece'],
    'SZ': [38.0, 23.7, 'gr', 'Greece'],
    'SV9': [35.2, 24.9, 'gr', 'Crete'],
    'S5': [46.1, 14.5, 'si', 'Slovenia'],
    '9A': [45.8, 16.0, 'hr', 'Croatia'],
    'E7': [43.9, 18.4, 'ba', 'Bosnia & Herzegovina'],
    'YU': [44.8, 20.5, 'rs', 'Serbia'],
    'YT': [44.8, 20.5, 'rs', 'Serbia'],
    '4O': [42.4, 19.3, 'me', 'Montenegro'],
    'Z3': [42.0, 21.4, 'mk', 'North Macedonia'],
    'ZA': [41.3, 19.8, 'al', 'Albania'],
    'LZ': [42.7, 23.3, 'bg', 'Bulgaria'],
    'YO': [44.4, 26.1, 'ro', 'Romania'],
    'YP': [44.4, 26.1, 'ro', 'Romania'],
    'YQ': [44.4, 26.1, 'ro', 'Romania'],
    'YR': [44.4, 26.1, 'ro', 'Romania'],
    'ER': [47.0, 28.9, 'md', 'Moldova'],
    'UR': [50.4, 30.5, 'ua', 'Ukraine'],
    'US': [50.4, 30.5, 'ua', 'Ukraine'],
    'UT': [50.4, 30.5, 'ua', 'Ukraine'],
    'UV': [50.4, 30.5, 'ua', 'Ukraine'],
    'UW': [50.4, 30.5, 'ua', 'Ukraine'],
    'UX': [50.4, 30.5, 'ua', 'Ukraine'],
    'UY': [50.4, 30.5, 'ua', 'Ukraine'],
    'UZ': [50.4, 30.5, 'ua', 'Ukraine'],
    'EM': [50.4, 30.5, 'ua', 'Ukraine'],
    'EN': [50.4, 30.5, 'ua', 'Ukraine'],
    'EO': [50.4, 30.5, 'ua', 'Ukraine'],
    'EU': [53.9, 27.6, 'by', 'Belarus'],
    'EV': [53.9, 27.6, 'by', 'Belarus'],
    'EW': [53.9, 27.6, 'by', 'Belarus'],
    'UA': [55.7, 37.6, 'ru', 'Russia'],
    'UB': [55.7, 37.6, 'ru', 'Russia'],
    'UC': [55.7, 37.6, 'ru', 'Russia'],
    'UD': [55.7, 37.6, 'ru', 'Russia'],
    'UE': [55.7, 37.6, 'ru', 'Russia'],
    'UF': [55.7, 37.6, 'ru', 'Russia'],
    'UG': [55.7, 37.6, 'ru', 'Russia'],
    'UH': [55.7, 37.6, 'ru', 'Russia'],
    'UI': [55.7, 37.6, 'ru', 'Russia'],
    'RA': [55.7, 37.6, 'ru', 'Russia'],
    'RB': [55.7, 37.6, 'ru', 'Russia'],
    'RC': [55.7, 37.6, 'ru', 'Russia'],
    'RD': [55.7, 37.6, 'ru', 'Russia'],
    'RE': [55.7, 37.6, 'ru', 'Russia'],
    'RF': [55.7, 37.6, 'ru', 'Russia'],
    'RG': [55.7, 37.6, 'ru', 'Russia'],
    'RH': [55.7, 37.6, 'ru', 'Russia'],
    'RI': [55.7, 37.6, 'ru', 'Russia'],
    'RJ': [55.7, 37.6, 'ru', 'Russia'],
    'RK': [55.7, 37.6, 'ru', 'Russia'],
    'RL': [55.7, 37.6, 'ru', 'Russia'],
    'RM': [55.7, 37.6, 'ru', 'Russia'],
    'RN': [55.7, 37.6, 'ru', 'Russia'],
    'RO': [55.7, 37.6, 'ru', 'Russia'],
    'RP': [55.7, 37.6, 'ru', 'Russia'],
    'RQ': [55.7, 37.6, 'ru', 'Russia'],
    'RR': [55.7, 37.6, 'ru', 'Russia'],
    'RS': [55.7, 37.6, 'ru', 'Russia'],
    'RT': [55.7, 37.6, 'ru', 'Russia'],
    'RU': [55.7, 37.6, 'ru', 'Russia'],
    'RV': [55.7, 37.6, 'ru', 'Russia'],
    'RW': [55.7, 37.6, 'ru', 'Russia'],
    'RX': [55.7, 37.6, 'ru', 'Russia'],
    'RY': [55.7, 37.6, 'ru', 'Russia'],
    'RZ': [55.7, 37.6, 'ru', 'Russia'],
    '4L': [41.7, 44.8, 'ge', 'Georgia'],
    '4J': [40.4, 49.9, 'az', 'Azerbaijan'],
    'EK': [40.2, 44.5, 'am', 'Armenia'],
    'UN': [51.2, 71.4, 'kz', 'Kazakhstan'],
    'UP': [51.2, 71.4, 'kz', 'Kazakhstan'],
    'UQ': [51.2, 71.4, 'kz', 'Kazakhstan'],
    'UK': [41.3, 69.2, 'uz', 'Uzbekistan'],
    'EX': [42.9, 74.6, 'kg', 'Kyrgyzstan'],
    'EY': [38.6, 68.8, 'tj', 'Tajikistan'],

    // --- Africa ---
    'ZS': [-26.2, 28.0, 'za', 'South Africa'],
    'ZR': [-26.2, 28.0, 'za', 'South Africa'],
    'ZT': [-26.2, 28.0, 'za', 'South Africa'],
    'ZU': [-26.2, 28.0, 'za', 'South Africa'],
    'V5': [-22.6, 17.1, 'na', 'Namibia'],
    'A2': [-24.7, 25.9, 'bw', 'Botswana'],
    'Z2': [-17.8, 31.1, 'zw', 'Zimbabwe'],
    '5Z': [-1.3, 36.8, 'ke', 'Kenya'],
    '5H': [-6.8, 39.3, 'tz', 'Tanzania'],
    '5X': [0.3, 32.6, 'ug', 'Uganda'],
    '5N': [9.1, 7.5, 'ng', 'Nigeria'],
    '9G': [5.6, -0.2, 'gh', 'Ghana'],
    '6W': [14.7, -17.5, 'sn', 'Senegal'],
    'CN': [34.0, -6.8, 'ma', 'Morocco'],
    '7X': [36.8, 3.1, 'dz', 'Algeria'],
    '3V': [36.8, 10.2, 'tn', 'Tunisia'],
    '3B8': [-20.2, 57.5, 'mu', 'Mauritius'],
    'FR': [-20.9, 55.5, 're', 'Réunion'],
    '5R': [-18.9, 47.5, 'mg', 'Madagascar'],
    'ET': [9.0, 38.7, 'et', 'Ethiopia'],

    // --- North America & Caribbean ---
    'W':  [38.9, -77.0, 'us', 'United States'],
    'K':  [39.8, -98.6, 'us', 'United States'],
    'N':  [34.0, -118.2, 'us', 'United States'],
    'AA': [37.7, -122.4, 'us', 'United States'],
    'AB': [39.8, -98.6, 'us', 'United States'],
    'AC': [39.8, -98.6, 'us', 'United States'],
    'AD': [39.8, -98.6, 'us', 'United States'],
    'AE': [39.8, -98.6, 'us', 'United States'],
    'AF': [39.8, -98.6, 'us', 'United States'],
    'AG': [39.8, -98.6, 'us', 'United States'],
    'AI': [39.8, -98.6, 'us', 'United States'],
    'AJ': [39.8, -98.6, 'us', 'United States'],
    'AK': [39.8, -98.6, 'us', 'United States'],
    'AL': [61.2, -149.9, 'us', 'Alaska'],
    'KL': [61.2, -149.9, 'us', 'Alaska'],
    'NL': [61.2, -149.9, 'us', 'Alaska'],
    'WL': [61.2, -149.9, 'us', 'Alaska'],
    'AH': [21.3, -157.8, 'us', 'Hawaii'],
    'KH': [21.3, -157.8, 'us', 'Hawaii'],
    'NH': [21.3, -157.8, 'us', 'Hawaii'],
    'WH': [21.3, -157.8, 'us', 'Hawaii'],
    'KP4': [18.4, -66.1, 'pr', 'Puerto Rico'],
    'NP4': [18.4, -66.1, 'pr', 'Puerto Rico'],
    'WP4': [18.4, -66.1, 'pr', 'Puerto Rico'],
    'VE': [45.4, -75.7, 'ca', 'Canada'],
    'VA': [43.6, -79.4, 'ca', 'Canada'],
    'VO': [47.6, -52.7, 'ca', 'Canada'],
    'VY': [46.2, -63.1, 'ca', 'Canada'],
    'CF': [45.4, -75.7, 'ca', 'Canada'],
    'CG': [45.4, -75.7, 'ca', 'Canada'],
    'XE': [19.4, -99.1, 'mx', 'Mexico'],
    'XF': [19.4, -99.1, 'mx', 'Mexico'],
    '4A': [19.4, -99.1, 'mx', 'Mexico'],
    '4B': [19.4, -99.1, 'mx', 'Mexico'],
    '4C': [19.4, -99.1, 'mx', 'Mexico'],
    'CO': [23.1, -82.4, 'cu', 'Cuba'],
    'CM': [23.1, -82.4, 'cu', 'Cuba'],
    'HI': [18.5, -69.9, 'do', 'Dominican Republic'],
    '6Y': [18.0, -76.8, 'jm', 'Jamaica'],
    'C6': [25.0, -77.3, 'bs', 'Bahamas'],
    'VP9': [32.3, -64.8, 'bm', 'Bermuda'],
    '8P': [13.1, -59.6, 'bb', 'Barbados'],
    '9Y': [10.7, -61.5, 'tt', 'Trinidad & Tobago'],
    'P4': [12.5, -70.0, 'aw', 'Aruba'],
    'PJ2': [12.2, -69.0, 'cw', 'Curaçao'],
    'TI': [9.9, -84.1, 'cr', 'Costa Rica'],
    'HP': [9.0, -79.5, 'pa', 'Panama'],
    'HR': [14.1, -87.2, 'hn', 'Honduras'],
    'YS': [13.7, -89.2, 'sv', 'El Salvador'],
    'YN': [12.1, -86.3, 'ni', 'Nicaragua'],
    'TG': [14.6, -90.5, 'gt', 'Guatemala'],
    'V3': [17.2, -88.5, 'bz', 'Belize'],

    // --- South America ---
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
    'LO': [-34.6, -58.4, 'ar', 'Argentina'],
    'LP': [-34.6, -58.4, 'ar', 'Argentina'],
    'LQ': [-34.6, -58.4, 'ar', 'Argentina'],
    'LR': [-34.6, -58.4, 'ar', 'Argentina'],
    'LS': [-34.6, -58.4, 'ar', 'Argentina'],
    'LT': [-34.6, -58.4, 'ar', 'Argentina'],
    'LV': [-34.6, -58.4, 'ar', 'Argentina'],
    'LW': [-34.6, -58.4, 'ar', 'Argentina'],
    'AY': [-34.6, -58.4, 'ar', 'Argentina'],
    'AZ': [-34.6, -58.4, 'ar', 'Argentina'],
    'CE': [-33.4, -70.7, 'cl', 'Chile'],
    'CA': [-33.4, -70.7, 'cl', 'Chile'],
    'CB': [-33.4, -70.7, 'cl', 'Chile'],
    'CC': [-33.4, -70.7, 'cl', 'Chile'],
    'CD': [-33.4, -70.7, 'cl', 'Chile'],
    'XQ': [-33.4, -70.7, 'cl', 'Chile'],
    'CX': [-34.9, -56.2, 'uy', 'Uruguay'],
    'ZP': [-25.3, -57.6, 'py', 'Paraguay'],
    'CP': [-16.5, -68.1, 'bo', 'Bolivia'],
    'OA': [-12.0, -77.0, 'pe', 'Peru'],
    'OB': [-12.0, -77.0, 'pe', 'Peru'],
    'OC': [-12.0, -77.0, 'pe', 'Peru'],
    'HC': [-0.2, -78.5, 'ec', 'Ecuador'],
    'HK': [4.7, -74.1, 'co', 'Colombia'],
    'HJ': [4.7, -74.1, 'co', 'Colombia'],
    'YV': [10.5, -66.9, 've', 'Venezuela'],
    'YW': [10.5, -66.9, 've', 'Venezuela'],
    'YX': [10.5, -66.9, 've', 'Venezuela'],
    'YY': [10.5, -66.9, 've', 'Venezuela'],
    '8R': [6.8, -58.2, 'gy', 'Guyana'],
    'PZ': [5.8, -55.2, 'sr', 'Suriname'],
    'FY': [4.9, -52.3, 'gf', 'French Guiana']
  };

  const PREFIX_KEYS = Object.keys(PREFIX_GEO).sort((a, b) => b.length - a.length);
  const SEC_HIST_KEY = 'talkmap_secondary_history_v1';
  const SEC_HIST_MAX_AGE_MS = 6 * 60 * 60 * 1000;
  const PREFS_KEY = 'talkmap_prefs_v1';

  let cfg = { ...DEFAULT_CONFIG };
  let listeners = new Set();
  let socket = null;

  function loadPrefs() {
    try {
      return JSON.parse(localStorage.getItem(PREFS_KEY) || '{}') || {};
    } catch { return {}; }
  }
  function savePrefs() {
    try {
      localStorage.setItem(PREFS_KEY, JSON.stringify({
        homeGrid: state.homeGrid,
        theme: state.theme,
        primaryTg: state.primaryTg,
        secondaryTgs: state.secondaryTgs,
        channels: state.channels
      }));
    } catch {}
  }

  function loadSecondaryHistory() {
    try {
      const raw = localStorage.getItem(SEC_HIST_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      const cutoff = Date.now() - SEC_HIST_MAX_AGE_MS;
      return parsed
        .filter(r => r && typeof r.ts === 'number' && r.ts >= cutoff)
        .slice(0, cfg.maxSecondaryHistory || 12)
        .map(r => ({ ...r, isLive: false }));
    } catch { return []; }
  }

  function saveSecondaryHistory(list) {
    try {
      const trimmed = (list || [])
        .slice(0, cfg.maxSecondaryHistory || 12)
        .map(r => ({ ...r, isLive: false }));
      localStorage.setItem(SEC_HIST_KEY, JSON.stringify(trimmed));
    } catch {}
  }

  function gridToLatLon(grid) {
    const g = (grid || 'LL75NB').toUpperCase().trim();
    if (g.length < 4) return { lat: 25.2, lon: 55.3 };
    let lon = (g.charCodeAt(0) - 65) * 20 - 180 + Number(g[2]) * 2;
    let lat = (g.charCodeAt(1) - 65) * 10 - 90 + Number(g[3]) * 1;
    if (g.length >= 6) {
      lon += (g.charCodeAt(4) - 65) * (2 / 24) + (1 / 24);
      lat += (g.charCodeAt(5) - 65) * (1 / 24) + (1 / 48);
    } else {
      lon += 1;
      lat += 0.5;
    }
    return { lat, lon };
  }

  function haversine(a, b) {
    const R = 6371, rad = Math.PI / 180;
    const dLat = (b.lat - a.lat) * rad, dLon = (b.lon - a.lon) * rad;
    const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLon / 2) ** 2;
    const km = Math.round(2 * R * Math.asin(Math.sqrt(h)));
    const y = Math.sin(dLon) * Math.cos(b.lat * rad);
    const x = Math.cos(a.lat * rad) * Math.sin(b.lat * rad) - Math.sin(a.lat * rad) * Math.cos(b.lat * rad) * Math.cos(dLon);
    const bearing = Math.round(((Math.atan2(y, x) * 180 / Math.PI) + 360) % 360);
    return { km, bearing };
  }

  function lookupPrefix(call) {
    const cs = (call || '').toUpperCase().split(/[/-]/)[0].trim();
    for (const k of PREFIX_KEYS) {
      if (cs.startsWith(k)) {
        const [lat, lon, iso, label] = PREFIX_GEO[k];
        return { coord: { lat, lon }, iso, label };
      }
    }
    return { coord: { lat: 20, lon: 0 }, iso: '', label: 'Global' };
  }

  function normalizeTg(val) {
    const d = String(val || '').replace(/\D+/g, '');
    return d ? String(Number(d)) : '';
  }

  const saved = loadPrefs();
  const state = {
    appName: cfg.appName,
    homeGrid: saved.homeGrid || cfg.homeGrid,
    homeCoord: gridToLatLon(saved.homeGrid || cfg.homeGrid),
    theme: saved.theme || cfg.theme,
    themes: cfg.themes,
    connState: 'connecting',
    primaryTg: saved.primaryTg || cfg.primaryTg,
    secondaryTgs: Array.isArray(saved.secondaryTgs) ? saved.secondaryTgs.map(normalizeTg).filter(Boolean) : [...cfg.secondaryTgs],
    channels: Array.isArray(saved.channels) && saved.channels.length ? saved.channels : [...cfg.channels],
    tgDirectory: [...cfg.tgDirectory],
    isTx: false,
    active: null,
    primaryHistory: [],
    secondaryHistory: loadSecondaryHistory()
  };

  function emit() {
    listeners.forEach(fn => { try { fn(state); } catch {} });
  }

  function handleSecondaryEvent(info, isStop) {
    const now = Date.now();
    const list = state.secondaryHistory;
    const idx = list.findIndex(r => r.call === info.cs && r.tgNum === info.tgNum);
    if (isStop) {
      if (idx !== -1) list[idx].isLive = false;
    } else {
      const geo = lookupPrefix(info.cs);
      const entry = {
        call: info.cs,
        id: info.id,
        tgNum: info.tgNum,
        iso: geo.iso,
        ts: now,
        isLive: true
      };
      if (idx !== -1) list.splice(idx, 1);
      list.unshift(entry);
      if (list.length > (cfg.maxSecondaryHistory || 12)) {
        list.length = cfg.maxSecondaryHistory || 12;
      }
    }
    saveSecondaryHistory(list);
  }

  function ingest(raw) {
    let data = raw;
    if (typeof raw === 'string') {
      try { data = JSON.parse(raw); } catch { return; }
    }
    if (!data || typeof data !== 'object') return;
    if (data.payload && typeof data.payload === 'string') {
      try { data = JSON.parse(data.payload); } catch { return; }
    }

    const tgNum = normalizeTg(data.DestinationID || data.tg || data.Talkgroup);
    if (!tgNum) return;

    const isPrimary = tgNum === state.primaryTg;
    const isSecondary = state.secondaryTgs.includes(tgNum);
    if (!isPrimary && !isSecondary) return;

    const id = String(data.SourceID || data.dmrId || '0');
    const rawCall = (data.SourceCall || data.callsign || '').trim().toUpperCase();
    const isStop = /stop|end/i.test(String(data.Event || ''));

    if (isSecondary) {
      const secCall = (rawCall && rawCall !== 'UNKNOWN')
        ? rawCall
        : (id !== '0' ? `ID ${id}` : `TG ${tgNum}`);
      handleSecondaryEvent({ id, cs: secCall, tgNum }, isStop);
    }

    if (isPrimary) {
      const cs = (rawCall && rawCall !== 'UNKNOWN') ? rawCall : (id !== '0' ? `ID ${id}` : 'UNKNOWN');
      const geo = lookupPrefix(cs);
      const { km, bearing } = haversine(state.homeCoord, geo.coord);
      const name = data.SourceName || data.name || geo.label;
      const slot = data.Slot || data.ts || 2;
      const master = data.LinkName || data.Master || 'BM';
      const now = Date.now();

      if (isStop) {
        state.isTx = false;
        const row = state.primaryHistory.find(r => r.call === cs && r.isLive);
        if (row) {
          row.isLive = false;
          row.dur = `${Math.max(1, Math.floor((now - row.ts) / 1000))}s`;
        }
      } else {
        state.isTx = true;
        state.active = {
          cs, id, name, location: geo.label, iso: geo.iso,
          tgNum, slot, coord: geo.coord, distKm: km, bearing,
          label: `${cs} • ${geo.label}`, timezone: null, weather: null
        };
        state.primaryHistory = state.primaryHistory.filter(r => r.call !== cs);
        state.primaryHistory.unshift({
          call: cs, name, iso: geo.iso, master, dur: '—', ts: now, isLive: true
        });
        if (state.primaryHistory.length > (cfg.maxPrimaryHistory || 15)) {
          state.primaryHistory.length = cfg.maxPrimaryHistory || 15;
        }
      }
    }

    emit();
  }

  function connectHose() {
    if (typeof io === 'undefined') {
      state.connState = 'offline';
      emit();
      return;
    }
    try {
      socket = io('https://api.brandmeister.network', {
        path: '/lh/socket.io',
        transports: ['websocket']
      });
      socket.on('connect', () => { state.connState = 'live'; emit(); });
      socket.on('disconnect', () => { state.connState = 'err'; emit(); });
      socket.on('connect_error', () => { state.connState = 'err'; emit(); });
      socket.on('mqtt', ingest);
    } catch {
      state.connState = 'err';
      emit();
    }
  }

  window.__talkmap = {
    getState: () => state,
    getPalette: () => PALETTES[state.theme] || PALETTES.dark,
    onUpdate: (fn) => { listeners.add(fn); fn(state); return () => listeners.delete(fn); },
    haversine,
    setTheme: (t) => { state.theme = PALETTES[t] ? t : 'dark'; savePrefs(); emit(); },
    setHomeGrid: (g) => {
      state.homeGrid = String(g || 'LL75NB').toUpperCase().trim();
      state.homeCoord = gridToLatLon(state.homeGrid);
      savePrefs();
      emit();
    },
    setPrimaryTg: (tg) => {
      const n = normalizeTg(tg);
      if (!n || n === state.primaryTg) return;
      state.primaryTg = n;
      state.active = null;
      state.isTx = false;
      state.primaryHistory = [];
      savePrefs();
      emit();
    },
    toggleSecondaryTg: (tg) => {
      const n = normalizeTg(tg);
      if (!n) return;
      const i = state.secondaryTgs.indexOf(n);
      if (i === -1) state.secondaryTgs.push(n);
      else state.secondaryTgs.splice(i, 1);
      savePrefs();
      emit();
    },
    updateChannel: (idx, tg, label) => {
      const n = normalizeTg(tg);
      if (!n || !state.channels[idx]) return;
      state.channels[idx] = { tg: n, label: label || `TG ${n}` };
      savePrefs();
      emit();
    },
    openHoseline: (tg) => {
      const n = normalizeTg(tg);
      if (n) window.open(`https://hose.brandmeister.network/?tg=${n}`, '_blank', 'noopener');
    },
    loadWorldRings: async () => {
      try {
        const res = await fetch('https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json');
        const topo = await res.json();
        const arcs = topo.arcs || [];
        const rings = [];
        const { scale, translate } = topo.transform;
        const decodeArc = (idx) => {
          const rev = idx < 0;
          const arc = arcs[rev ? ~idx : idx];
          let x = 0, y = 0;
          const pts = arc.map(([dx, dy]) => {
            x += dx; y += dy;
            return [x * scale[0] + translate[0], y * scale[1] + translate[1]];
          });
          return rev ? pts.reverse() : pts;
        };
        const geom = topo.objects.countries.geometries || [];
        for (const g of geom) {
          const polys = g.type === 'Polygon' ? [g.arcs] : (g.type === 'MultiPolygon' ? g.arcs : []);
          for (const poly of polys) {
            if (!poly[0]) continue;
            let ring = [];
            for (const ai of poly[0]) ring = ring.concat(decodeArc(ai));
            if (ring.length > 2) rings.push(ring);
          }
        }
        return rings;
      } catch { return []; }
    }
  };

  fetch('config.json')
    .then(r => (r.ok ? r.json() : {}))
    .then(userCfg => {
      cfg = { ...DEFAULT_CONFIG, ...userCfg };
      state.appName = cfg.appName;
      state.tgDirectory = userCfg.tgDirectory || DEFAULT_CONFIG.tgDirectory;
      if (!saved.channels && Array.isArray(userCfg.channels)) state.channels = userCfg.channels;
      if (!saved.homeGrid && userCfg.homeGrid) {
        state.homeGrid = userCfg.homeGrid;
        state.homeCoord = gridToLatLon(userCfg.homeGrid);
      }
      emit();
    })
    .catch(() => {})
    .finally(connectHose);
})();
