/* ============================================================
 * Travel Agent Suite · 通用杂志级 H5 渲染引擎 (engine.js)
 * 职责边界：纯渲染与本地交互引擎，零硬编码业务数据。
 * 所有业务数据均从 window.TRIP_DATA (由 trip.json 经 build_site.py 生成) 注入。
 *
 * 内置能力（Phase 1 + Phase 2）：
 *   1. Aman 静奢主题系统（snow / coast / forest / desert / slate 成组变量切换）
 *   2. 杂志级 Hero（视差滚动 + 异步 Noto Serif SC 宋体 + Open-Meteo 实时天气与大风/强雪提醒）
 *   3. 行程页（章节排期 + D0/节点二选一 + 整日 Plan B 兜底联动地图 + 比价卡 + 兜底走廊 + 路线总览）
 *   4. 路线地图（免 Key Leaflet + 高德栅格 + 山区 maxNativeZoom:14 + 重叠点防重偏移）
 *   5. 抢票行动台（多图滑动轮播 + Lightbox + 倒计时 + .ics 双闹钟 + 团队计数）
 *   6. 出发清单（按人本机持久化 + 公用物资认领 + 零后端 URL #sync= 群同步不覆盖个人清单）
 *   7. 出行工具（本地私密凭证夹 + 多源采信审计）+ PWA Service Worker 弱网缓存
 * ============================================================ */
(function () {
  'use strict';

  var DATA = (typeof window !== 'undefined' && window.TRIP_DATA) || {
    meta: { tripId: 'demo-trip', title: '未配置行程', theme: 'snow', teamSize: 2 },
    media: {},
    places: [],
    days: []
  };

  var META = DATA.meta || {};
  var MEDIA = DATA.media || {};
  var PLACES = DATA.places || [];
  var PLACE_MAP = {};
  PLACES.forEach(function (p) { if (p && p.id) PLACE_MAP[p.id] = p; });
  var DAYS = DATA.days || [];
  var TICKET = DATA.tickets || { secs: [], alert: '' };
  var GEAR = DATA.gear || { secs: [], alert: '' };
  var PRESET_OWNERS = (GEAR.presetOwners && GEAR.presetOwners.length) ? GEAR.presetOwners : ['队友A', '队友B', '队友C', '队友D'];
  var SOURCES = DATA.sources || [];
  var CITIES = DATA.cities || [];
  var NEARBY = DATA.nearby || [];
  var COMPARE = DATA.compare || null;
  var ROUTE_OV = DATA.routeOverview || null;

  /* ---------- 1. 主题色板（5 套成组中性色，严禁混搭） ---------- */
  var THEMES = {
    snow: {
      primary: '#0A4A57', primaryDark: '#062F38', accent: '#C69032', accentSoft: 'rgba(198,144,50,.14)',
      bg: '#EDF2F4', bgA: 'rgba(237,242,244,.86)', text: '#162024', text2: '#4A5559', text3: '#647176',
      border: 'rgba(10,74,87,.08)', line: 'rgba(10,74,87,.16)', themeColor: '#0A2830'
    },
    coast: {
      primary: '#0C5F73', primaryDark: '#073D4A', accent: '#D0832E', accentSoft: 'rgba(208,131,46,.14)',
      bg: '#F3F6F6', bgA: 'rgba(243,246,246,.86)', text: '#162226', text2: '#48565B', text3: '#637378',
      border: 'rgba(12,95,115,.08)', line: 'rgba(12,95,115,.16)', themeColor: '#073D4A'
    },
    forest: {
      primary: '#235347', primaryDark: '#163830', accent: '#C48B3B', accentSoft: 'rgba(196,139,59,.14)',
      bg: '#F2F3EE', bgA: 'rgba(242,243,238,.86)', text: '#1A211C', text2: '#4E5750', text3: '#69736B',
      border: 'rgba(35,83,71,.09)', line: 'rgba(35,83,71,.16)', themeColor: '#163830'
    },
    desert: {
      primary: '#8B4A2B', primaryDark: '#5C2F1A', accent: '#C88D32', accentSoft: 'rgba(200,141,50,.14)',
      bg: '#F7F3EC', bgA: 'rgba(247,243,236,.86)', text: '#261C15', text2: '#615044', text3: '#7C6A5C',
      border: 'rgba(139,74,43,.09)', line: 'rgba(139,74,43,.16)', themeColor: '#5C2F1A'
    },
    slate: {
      primary: '#2F4858', primaryDark: '#1D2E39', accent: '#B8893A', accentSoft: 'rgba(184,137,58,.14)',
      bg: '#F3F4F6', bgA: 'rgba(243,244,246,.86)', text: '#181C22', text2: '#4B525E', text3: '#666E7B',
      border: 'rgba(47,72,88,.09)', line: 'rgba(47,72,88,.16)', themeColor: '#1D2E39'
    },
    glacier: {
      primary: '#114B68', primaryDark: '#0A131A', accent: '#288BC2', accentSoft: 'rgba(56,189,248,.14)',
      accentLight: '#7DD3FC', accentInk: '#0D5E8A', accentBg: '#F0F7FC', accentBorder: 'rgba(40,139,194,.28)',
      bg: '#ECF2F6', bgA: 'rgba(236,242,246,.88)', text: '#0E171F', text2: '#3D4F5E', text3: '#64798A',
      border: 'rgba(14,35,50,.09)', line: 'rgba(17,75,104,.18)', themeColor: '#0A131A'
    }
  };

  function applyTheme() {
    var t = THEMES[META.theme] || THEMES.snow;
    var r = document.documentElement && document.documentElement.style;
    if (!r) return;
    r.setProperty('--c-primary', t.primary);
    r.setProperty('--c-primary-dark', t.primaryDark);
    r.setProperty('--c-accent', t.accent);
    r.setProperty('--c-accent-soft', t.accentSoft);
    if (t.accentLight) r.setProperty('--c-accent-light', t.accentLight);
    if (t.accentInk) r.setProperty('--c-accent-ink', t.accentInk);
    if (t.accentBg) r.setProperty('--c-accent-bg', t.accentBg);
    if (t.accentBorder) r.setProperty('--c-accent-border', t.accentBorder);
    r.setProperty('--c-bg', t.bg);
    r.setProperty('--c-bg-a', t.bgA);
    r.setProperty('--c-text', t.text);
    r.setProperty('--c-text-2', t.text2);
    r.setProperty('--c-text-3', t.text3);
    r.setProperty('--c-border', t.border);
    r.setProperty('--c-line', t.line);
    var mc = document.querySelector('meta[name="theme-color"]');
    if (mc) mc.setAttribute('content', t.themeColor);
  }

  /* ---------- 2. 图标（Lucide 线性 SVG，零 Emoji） ---------- */
  var ICONS = {
    map: '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21 3 6"/><line x1="9" y1="3" x2="9" y2="18"/><line x1="15" y1="6" x2="15" y2="21"/></svg>',
    flag: '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" y1="22" x2="4" y2="15"/></svg>',
    hotel: '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 20h20M4 20V8l8-4 8 4v12M9 20v-6h6v6"/></svg>',
    utensils: '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 2v7c0 1.1.9 2 2 2h0a2 2 0 0 0 2-2V2M5 11v11M11 2v20M19 2c-1.7 0-3 1.3-3 3v6h3z"/></svg>',
    sun: '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
    waves: '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 6c1.5 0 1.5 2 3 2s1.5-2 3-2 1.5 2 3 2 1.5-2 3-2 1.5 2 3 2 1.5-2 3-2M2 12c1.5 0 1.5 2 3 2s1.5-2 3-2 1.5 2 3 2 1.5-2 3-2 1.5 2 3 2 1.5-2 3-2M2 18c1.5 0 1.5 2 3 2s1.5-2 3-2 1.5 2 3 2 1.5-2 3-2 1.5 2 3 2 1.5-2 3-2"/></svg>',
    plane: '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z"/></svg>',
    car: '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 17h14M5 17a2 2 0 1 1-4 0 2 2 0 0 1 4 0zm18 0a2 2 0 1 1-4 0 2 2 0 0 1 4 0z"/><path d="M3 17V9l2-4h14l2 4v8"/><path d="M3 9h18"/></svg>',
    train: '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="3" width="16" height="13" rx="2"/><path d="M4 11h16M9 3v8M15 3v8M7 20l2-4M17 20l-2-4"/></svg>',
    pier: '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 21c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1 .6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/><path d="M19.38 20A11.6 11.6 0 0 0 21 14l-9-4-9 4c0 2.9.94 5.34 2.81 7.76"/><path d="M12 2v8"/></svg>',
    ticket: '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9V6a1 1 0 0 1 1-1h16a1 1 0 0 1 1 1v3a3 3 0 0 0 0 6v3a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-3a3 3 0 0 0 0-6z"/><path d="M13 5v2M13 10v2M13 15v2"/></svg>',
    backpack: '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 10a4 4 0 0 1 4-4h8a4 4 0 0 1 4 4v10a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1z"/><path d="M9 6V4a3 3 0 0 1 6 0v2M8 14h8"/></svg>',
    briefcase: '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/></svg>',
    alert: '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m21.7 18-8-14a2 2 0 0 0-3.4 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.7-3z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12" y2="17"/></svg>',
    check: '<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>',
    calendar: '<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>',
    pin: '<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>',
    x: '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18M6 6l12 12"/></svg>'
  };
  function icon(name) { return ICONS[name] || ICONS.sun; }

  var CATEGORIES = {
    plane:  { color: '#0ea5e9', icon: icon('plane') },
    train:  { color: '#0ea5e9', icon: icon('train') },
    car:    { color: '#06b6d4', icon: icon('car') },
    pier:   { color: '#0284c7', icon: icon('pier') },
    stay:   { color: '#0B4F5C', icon: icon('hotel') },
    food:   { color: '#C8932F', icon: icon('utensils') },
    scenic: { color: '#10b981', icon: icon('sun') },
    fun:    { color: '#ef4444', icon: icon('waves') },
    start:  { color: '#3b82f6', icon: icon('flag') }
  };

  /* ---------- 3. 本地持久化状态 & 国内外双模式配置 ---------- */
  var IS_INTL = String(META.region || 'cn').toLowerCase() === 'intl';
  function navLabels() {
    return IS_INTL ? {
      primaryKey: 'google',
      secondaryKey: 'apple',
      primaryName: 'Google Maps',
      secondaryName: 'Apple Maps',
      previewName: 'Google 看实景',
      mapAttribution: '底图 © Esri · OpenStreetMap'
    } : {
      primaryKey: 'amap',
      secondaryKey: 'baidu',
      primaryName: '高德导航',
      secondaryName: '百度地图',
      previewName: '高德看实景',
      mapAttribution: '底图 © 高德地图'
    };
  }
  var STORE_KEY = 'travel_h5_v2_' + (META.tripId || 'default');
  function loadStore() {
    try { var raw = localStorage.getItem(STORE_KEY); return raw ? JSON.parse(raw) : {}; }
    catch (e) { return {}; }
  }
  var defaultVault = (DATA.defaultVault && DATA.defaultVault.length) ? DATA.defaultVault : (
    IS_INTL ? [
      { id: 'v_intl_1', type: 'member', title: '护照 / 签证 / 入境码备份（可修改）', detail: '建议录入护照尾号、电子签确认号、境外 eSIM 激活码', phone: '' },
      { id: 'v_intl_2', type: 'contact', title: '外交部全球领事保护与服务应急热线', detail: '24 小时全球领保应急协助（境外拨打）', phone: '+861012308' }
    ] : [
      { id: 'v_demo_1', type: 'traffic', title: '行程主交通参考（可修改或删除）', detail: META.sub || META.title || '请录入航班号/车厢座位号', phone: '' }
    ]
  );
  var STATE = Object.assign({
    checked: {}, owners: {}, tickets: {}, dayPlan: {}, choices: {}, visited: {},
    vault: defaultVault
  }, loadStore());

  function saveStore() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(STATE)); } catch (e) {}
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  /* ---------- 4. 精准导航深链（国内高德/百度 + 出境 Google/Apple Maps，禁止正则删括号） ---------- */
  function buildNavUrl(place, provider) {
    if (!place) return '';
    var kw = place.navKeyword || place.name || '';
    var g = place.geo;
    var p = provider || (IS_INTL ? 'google' : 'amap');
    if (p === 'primary') p = IS_INTL ? 'google' : 'amap';
    if (p === 'secondary') p = IS_INTL ? 'apple' : 'baidu';
    if (p === 'google') {
      if (g && place.geoPrecision === 'exact') {
        return 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(g[1] + ',' + g[0]);
      }
      return 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(kw);
    }
    if (p === 'apple') {
      if (g && place.geoPrecision === 'exact') {
        return 'https://maps.apple.com/?q=' + encodeURIComponent(kw) + '&ll=' + g[1] + ',' + g[0];
      }
      return 'https://maps.apple.com/?q=' + encodeURIComponent(kw);
    }
    if (p === 'baidu') {
      if (g && place.geoPrecision === 'exact') {
        return 'https://api.map.baidu.com/marker?location=' + g[1] + ',' + g[0] + '&title=' + encodeURIComponent(kw) + '&output=html&coord_type=gcj02';
      }
      return 'https://map.baidu.com/mobile/webapp/search/search/qt=s&wd=' + encodeURIComponent(kw);
    }
    if (g && place.geoPrecision === 'exact') {
      return 'https://uri.amap.com/marker?position=' + g[0] + ',' + g[1] + '&name=' + encodeURIComponent(kw) + '&callnative=1';
    }
    return 'https://uri.amap.com/search?keyword=' + encodeURIComponent(kw) + '&callnative=1';
  }

  /* ---------- 5. 零后端 URL #sync= 群同步（只同步公用物资+抢票+路线选择，绝不碰个人清单与凭证） ---------- */
  function allGearRows() {
    var list = [];
    (GEAR.secs || []).forEach(function (s) { (s.rows || []).forEach(function (r) { list.push(r); }); });
    return list;
  }

  function sharedGearIdSet() {
    var set = {};
    allGearRows().forEach(function (r) { if (r.cat === 'shared') set[r.id] = true; });
    return set;
  }

  function b64UrlEncode(str) {
    var utf8 = encodeURIComponent(str).replace(/%([0-9A-F]{2})/g, function (_, p1) {
      return String.fromCharCode(parseInt(p1, 16));
    });
    return btoa(utf8).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }

  function b64UrlDecode(str) {
    var b64 = String(str || '').replace(/-/g, '+').replace(/_/g, '/');
    while (b64.length % 4) b64 += '=';
    var bin = atob(b64);
    var escStr = '';
    for (var i = 0; i < bin.length; i++) {
      escStr += '%' + ('00' + bin.charCodeAt(i).toString(16)).slice(-2);
    }
    return decodeURIComponent(escStr);
  }

  function encodeSyncState() {
    var sharedIds = sharedGearIdSet();
    var sharedChecked = {};
    Object.keys(STATE.checked || {}).forEach(function (id) {
      if (sharedIds[id] && STATE.checked[id]) sharedChecked[id] = 1;
    });
    var owners = {};
    Object.keys(STATE.owners || {}).forEach(function (id) {
      if (sharedIds[id] && STATE.owners[id]) owners[id] = STATE.owners[id];
    });
    var payload = {
      v: 1,
      id: META.tripId || '',
      o: owners,
      sc: sharedChecked,
      tk: STATE.tickets || {},
      dp: STATE.dayPlan || {},
      ch: STATE.choices || {}
    };
    return b64UrlEncode(JSON.stringify(payload));
  }

  function decodeSyncState(encoded) {
    try {
      var obj = JSON.parse(b64UrlDecode(encoded));
      if (!obj || typeof obj !== 'object') return null;
      if (obj.id && META.tripId && obj.id !== META.tripId) return null;
      return obj;
    } catch (e) {
      return null;
    }
  }

  function applySyncPayload(payload) {
    if (!payload || typeof payload !== 'object') return false;
    var sharedIds = sharedGearIdSet();
    if (payload.o && typeof payload.o === 'object') {
      Object.keys(payload.o).forEach(function (k) {
        if (sharedIds[k] && typeof payload.o[k] === 'string') STATE.owners[k] = payload.o[k];
      });
    }
    if (payload.sc && typeof payload.sc === 'object') {
      Object.keys(payload.sc).forEach(function (k) {
        if (sharedIds[k]) STATE.checked[k] = !!payload.sc[k];
      });
    }
    if (payload.tk && typeof payload.tk === 'object') {
      Object.keys(payload.tk).forEach(function (k) {
        var val = Number(payload.tk[k]);
        if (!isNaN(val) && val >= 0) STATE.tickets[k] = val;
      });
    }
    if (payload.dp && typeof payload.dp === 'object') {
      Object.keys(payload.dp).forEach(function (k) {
        if (payload.dp[k] === 'main' || payload.dp[k] === 'alt') STATE.dayPlan[k] = payload.dp[k];
      });
    }
    if (payload.ch && typeof payload.ch === 'object') {
      Object.keys(payload.ch).forEach(function (k) {
        var val = Number(payload.ch[k]);
        if (!isNaN(val) && val >= 0) STATE.choices[k] = val;
      });
    }
    saveStore();
    return true;
  }

  function shareSyncUrl() {
    var code = encodeSyncState();
    var base = (typeof location !== 'undefined' && location.protocol !== 'file:')
      ? (location.origin + location.pathname)
      : (META.publicUrl || 'index.html');
    var url = base + '#sync=' + code;
    copyText(url, '已复制同步链接，发群后队友点开即可合并公用物资与抢票进度');
    return url;
  }

  function checkIncomingSync() {
    if (typeof location === 'undefined' || !location.hash) return;
    var m = location.hash.match(/^#sync=([A-Za-z0-9\-_]+)$/);
    if (!m) return;
    var payload = decodeSyncState(m[1]);
    if (!payload) return;
    var host = document.getElementById('sync-host');
    if (!host) return;
    var oCount = Object.keys(payload.o || {}).length;
    var tkCount = Object.keys(payload.tk || {}).filter(function (k) { return Number(payload.tk[k]) > 0; }).length;
    host.innerHTML =
      '<div class="sync-bar">' +
        '<p>队友分享了最新公用进度（' + oCount + ' 项公用物资认领 · ' + tkCount + ' 项抢票更新），合并不会覆盖你的个人清单。</p>' +
        '<div class="sync-bar-acts">' +
          '<button class="s-ok" id="btn-sync-merge" type="button">合并队友进度</button>' +
          '<button class="s-no" id="btn-sync-dismiss" type="button">暂不合并</button>' +
        '</div>' +
      '</div>';
    var clearHash = function () {
      host.innerHTML = '';
      try { if (history && history.replaceState) history.replaceState(null, '', location.pathname + location.search); } catch (e) {}
    };
    document.getElementById('btn-sync-merge').addEventListener('click', function () {
      applySyncPayload(payload);
      clearHash();
      rerenderTrip();
      document.getElementById('page-ticket').innerHTML = renderTickets();
      document.getElementById('page-gear').innerHTML = renderGear();
      toast('已合并公用物资认领、抢票与路线选择（个人清单保持独立）');
    });
    document.getElementById('btn-sync-dismiss').addEventListener('click', clearHash);
  }

  /* ---------- 6. 免 Key 实时天气与大风/强雪兜底提醒（Open-Meteo） ---------- */
  function wmoLabel(code) {
    var c = Number(code);
    if (c === 0) return '晴';
    if (c === 1 || c === 2) return '多云';
    if (c === 3) return '阴';
    if (c === 45 || c === 48) return '雾';
    if (c >= 51 && c <= 57) return '细雨';
    if (c >= 61 && c <= 67) return '降雨';
    if (c === 71 || c === 77) return '小雪';
    if (c === 73 || c === 85) return '中雪';
    if (c === 75 || c === 86) return '大雪';
    if (c >= 80 && c <= 82) return '阵雨';
    if (c >= 95) return '雷雨';
    return '多云';
  }

  function findFirstAltDayIndex() {
    for (var i = 0; i < DAYS.length; i++) {
      if (DAYS[i].altPlan) return i;
    }
    return -1;
  }

  var liveWeatherData = null;

  function renderWeatherData(wx) {
    var chip = document.getElementById('hero-weather');
    var chipTxt = document.getElementById('hero-weather-txt');
    if (!wx || !wx.current) return false;
    liveWeatherData = wx;

    var curT = Math.round(wx.current.temperature_2m);
    var curLbl = wmoLabel(wx.current.weather_code);
    if (chip && chipTxt) {
      chip.classList.add('live');
      chipTxt.textContent = '实时 ' + curT + '°C · ' + curLbl;
    }
    return true;
  }

  function openWeatherSheet() {
    var body = document.getElementById('sheet-body');
    if (!body) return;
    if (!liveWeatherData || !liveWeatherData.current) {
      body.innerHTML =
        '<div class="sheet-head"><div class="sheet-ico" style="background:rgba(10,74,87,.12);color:var(--c-primary)">' + icon('sun') + '</div>' +
          '<div><h3>目的地天气参考</h3><p>' + esc(META.weatherTag || '离线模式 · 联网后自动更新实时气温') + '</p></div>' +
          '<button class="sheet-x" type="button" aria-label="关闭">' + icon('x') + '</button></div>' +
        '<div class="sheet-box"><div class="srow"><span>说明</span><b>当前处于离线或正在拉取 Open-Meteo 实时天气，联网打开线上链接即可查看未来 5 日预报与大风/强雪预警。</b></div></div>';
    } else {
      var wx = liveWeatherData;
      var curT = Math.round(wx.current.temperature_2m);
      var curW = Math.round(wx.current.wind_speed_10m || 0);
      var curLbl = wmoLabel(wx.current.weather_code);
      var daily = wx.daily || {};
      var times = daily.time || [];
      var tmax = daily.temperature_2m_max || [];
      var tmin = daily.temperature_2m_min || [];
      var wmax = daily.wind_speed_10m_max || [];
      var wcode = daily.weather_code || [];

      var highWind = curW >= 35 || (wmax.length > 0 && wmax[0] >= 35) || (wmax.length > 1 && wmax[1] >= 35);
      var heavySnow = [73, 75, 85, 86].indexOf(Number(wx.current.weather_code)) >= 0 ||
        wcode.slice(0, 2).some(function (c) { return [73, 75, 85, 86].indexOf(Number(c)) >= 0; });
      var altDi = findFirstAltDayIndex();

      var altNum = altDi >= 0 ? String((DAYS[altDi] && DAYS[altDi].num) || ('D' + altDi)).replace(/Day\s*/i, 'D') : '';
      var warnHtml = '';
      if (highWind || heavySnow) {
        var reason = highWind ? ('风速可达 ' + Math.max(curW, Math.round(wmax[0] || 0), Math.round(wmax[1] || 0)) + ' km/h') : '近期有中到大雪';
        warnHtml = '<div class="wx-warn"><span>大风/强雪提示：' + esc(reason) + '，高海拔或户外景点易临时关闭。</span>' +
          (altDi >= 0 ? '<button type="button" data-wx-alt="' + altDi + '">一键切 ' + esc(altNum) + ' 兜底预案</button>' : '') +
        '</div>';
      }

      var daysHtml = times.slice(0, 5).map(function (dt, idx) {
        var shortDt = String(dt).slice(5).replace('-', '/');
        var lo = Math.round(tmin[idx] != null ? tmin[idx] : curT);
        var hi = Math.round(tmax[idx] != null ? tmax[idx] : curT);
        return '<div class="wx-d"><b>' + esc(shortDt) + '</b><div>' + esc(wmoLabel(wcode[idx])) + '</div><div>' + lo + '~' + hi + '°</div></div>';
      }).join('');

      body.innerHTML =
        '<div class="sheet-head"><div class="sheet-ico" style="background:rgba(10,74,87,.12);color:var(--c-primary)">' + icon('sun') + '</div>' +
          '<div><h3>实况 ' + curT + '°C · ' + esc(curLbl) + '</h3><p>风速 ' + curW + ' km/h · Open-Meteo 免 Key 实时</p></div>' +
          '<button class="sheet-x" type="button" aria-label="关闭">' + icon('x') + '</button></div>' +
        (daysHtml ? '<div class="sheet-box"><div class="wx-days">' + daysHtml + '</div></div>' : '') +
        (warnHtml || '<div class="sheet-box"><div class="srow"><span>出行建议</span><b>近期风雪整体平稳，可按主线行程游玩；高海拔地区仍建议备好防风保暖层。</b></div></div>');
    }
    document.getElementById('sheet-mask').classList.add('show');
    document.getElementById('sheet').classList.add('show');
    document.body.classList.add('locked');
    sheetOpen = true;
  }

  function fetchLiveWeather() {
    var geo = META.weatherGeo;
    if (!geo || geo.length < 2) return;
    if (typeof fetch !== 'function' || (typeof location !== 'undefined' && location.protocol === 'file:')) return;
    var url = 'https://api.open-meteo.com/v1/forecast?latitude=' + encodeURIComponent(geo[1]) +
      '&longitude=' + encodeURIComponent(geo[0]) +
      '&current=temperature_2m,wind_speed_10m,weather_code' +
      '&daily=weather_code,temperature_2m_max,temperature_2m_min,wind_speed_10m_max&forecast_days=5&timezone=auto';
    var ctrl = (typeof AbortController !== 'undefined') ? new AbortController() : null;
    var timer = ctrl ? setTimeout(function () { try { ctrl.abort(); } catch (e) {} }, 2500) : null;
    fetch(url, ctrl ? { signal: ctrl.signal } : {})
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (data) {
        if (timer) clearTimeout(timer);
        if (data && data.current) renderWeatherData(data);
      })
      .catch(function () { if (timer) clearTimeout(timer); });
  }

  /* ---------- 7. Hero 初始化（含无图杂志等高线艺术封面自动降级） ---------- */
  function buildEditorialFallbackSvg() {
    var t = THEMES[META.theme] || THEMES.snow;
    var geo = META.weatherGeo || (CITIES.length ? [CITIES[0].lng, CITIES[0].lat] : null);
    var coordTxt = geo ? (Math.abs(geo[1]).toFixed(2) + (geo[1] >= 0 ? 'N' : 'S') + ' · ' + Math.abs(geo[0]).toFixed(2) + (geo[0] >= 0 ? 'E' : 'W')) : 'EDITORIAL EDITION';
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600" preserveAspectRatio="xMidYMid slice">' +
      '<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">' +
        '<stop offset="0%" stop-color="' + t.primaryDark + '"/>' +
        '<stop offset="58%" stop-color="' + t.primary + '"/>' +
        '<stop offset="100%" stop-color="' + t.primaryDark + '"/>' +
      '</linearGradient></defs>' +
      '<rect width="800" height="600" fill="url(#g)"/>' +
      '<g fill="none" stroke="' + t.accent + '" stroke-opacity="0.22" stroke-width="1.2">' +
        '<path d="M-40 160 Q 180 90 360 190 T 840 130"/>' +
        '<path d="M-40 220 Q 210 140 390 245 T 840 190"/>' +
        '<path d="M-40 285 Q 240 200 420 305 T 840 250"/>' +
        '<path d="M-40 350 Q 260 265 450 365 T 840 315"/>' +
        '<circle cx="620" cy="150" r="110"/><circle cx="620" cy="150" r="165" stroke-dasharray="4 6"/>' +
      '</g>' +
      '<text x="620" y="154" text-anchor="middle" fill="#FFFFFF" fill-opacity="0.34" font-family="Georgia,serif" font-size="14" letter-spacing="3">' + coordTxt + '</text>' +
    '</svg>';
    return 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(svg);
  }

  function renderHero() {
    if (META.title) document.title = META.title;
    var bg = document.getElementById('hero-bg');
    if (bg) {
      if (MEDIA.heroImage) {
        bg.style.backgroundImage = "url('" + MEDIA.heroImage + "'), url('" + buildEditorialFallbackSvg() + "')";
        if (MEDIA.heroFocus) bg.style.backgroundPosition = MEDIA.heroFocus;
      } else {
        bg.style.backgroundImage = "url('" + buildEditorialFallbackSvg() + "')";
        bg.style.backgroundPosition = 'center center';
      }
    }
    var setTxt = function (id, val) { var el = document.getElementById(id); if (el) el.textContent = val || ''; };
    setTxt('hero-edition', META.edition || 'TRAVEL EDITION');
    setTxt('hero-weather-txt', META.weatherTag || (DAYS.length + ' 天行程'));
    setTxt('hero-kicker', META.kicker || '');
    setTxt('hero-title', META.title || '');
    setTxt('hero-sub', META.sub || '');
    setTxt('hero-foot-left', META.heroFootLeft || ((META.teamSize || 2) + ' 人小团 · ' + DAYS.length + ' 天定制行程'));
    var pillsEl = document.getElementById('hero-pills');
    if (pillsEl) {
      pillsEl.innerHTML = (META.pills || []).map(function (p) { return '<span>' + esc(p) + '</span>'; }).join('');
    }
  }

  /* ---------- 8. 行程渲染（含节点二选一 & 整日 Plan B 联动） ---------- */
  function getActiveDayItems(di) {
    var day = DAYS[di];
    if (!day) return [];
    var raw = (day.altPlan && STATE.dayPlan[di] === 'alt') ? (day.altPlan.items || []) : (day.items || []);
    var out = [], seenGroups = {};
    raw.forEach(function (it) {
      if (!it.choiceGroup) { out.push(it); return; }
      if (seenGroups[it.choiceGroup]) return;
      seenGroups[it.choiceGroup] = true;
      var groupItems = raw.filter(function (x) { return x.choiceGroup === it.choiceGroup; });
      var pick = STATE.choices[it.choiceGroup] || 0;
      if (pick >= groupItems.length) pick = 0;
      out.push(Object.assign({ _groupItems: groupItems, _pick: pick }, groupItems[pick]));
    });
    return out;
  }

  function factHtml(label, cls, text) {
    return '<div class="fact ' + cls + '"><span class="lbl">' + label + '</span><span>' + esc(text) + '</span></div>';
  }

  function renderCompare(cmp) {
    if (!cmp || !cmp.rows || !cmp.rows.length) return '';
    return '<section class="cmp"><div class="cmp-head"><h3>' + esc(cmp.title || '横向对比') + '</h3><span class="hint">' + esc(cmp.hint || '') + '</span></div>' +
      cmp.rows.map(function (r) {
        return '<div class="cmp-row' + (r.pick ? ' pick' : '') + '">' +
          '<div class="cmp-top"><b>' + esc(r.t) + '</b><span class="cmp-where">' + esc(r.where) + '</span></div>' +
          '<div class="cmp-price"><b>' + esc(r.price) + '</b><span>' + esc(r.per) + '</span></div>' +
          '<p>' + esc(r.body) + '</p></div>';
      }).join('') +
      (cmp.tip ? '<p class="cmp-tip">' + esc(cmp.tip) + '</p>' : '') + '</section>';
  }

  function renderNearby() {
    if (!NEARBY.length) return '';
    var title = DATA.nearbyTitle || '备选与兜底走廊';
    return '<section class="nearby"><div class="nearby-head"><h3>' + esc(title) + '</h3><span class="hint">左右滑 →</span></div>' +
      '<div class="hscroll">' + NEARBY.map(function (p) {
        var cat = CATEGORIES[p.cat] || CATEGORIES.scenic;
        return '<article class="ncard"><div style="color:' + cat.color + '">' + cat.icon + '</div><h4>' + esc(p.name) + '</h4><div class="nprice">' + esc(p.price) + '</div><p>' + esc(p.note) + '</p></article>';
      }).join('') + '</div></section>';
  }

  function renderRouteFold() {
    if (!ROUTE_OV) return '';
    var legsHtml = (ROUTE_OV.legs || []).map(function (lg, idx) {
      return '<div class="rleg"><b class="' + (lg.alt ? 'alt' : '') + '">' + (idx + 1) + '</b><span>' + esc(lg.route) + '</span><span class="rd">' + esc(lg.meta) + '</span></div>';
    }).join('');
    return '<details class="route-fold"><summary><span>' + esc(ROUTE_OV.title || '路线总览') + '</span><span class="rf-d">' + esc(ROUTE_OV.summary || '展开查看') + '</span></summary>' +
      (ROUTE_OV.svg || '') +
      (legsHtml ? '<div class="rlegs">' + legsHtml + '</div>' : '') +
      (ROUTE_OV.note ? '<p class="rnote">' + esc(ROUTE_OV.note) + '</p>' : '') +
      '<button class="rgo" data-page="page-map">在地图上看每天的点位 →</button></details>';
  }

  var tripDayFilter = 'all';

  function renderNextBar() {
    var host = document.getElementById('next-bar-host');
    if (!host) return;
    var dates = META.dates || [];
    var now = new Date();
    var pad = function (n) { return n < 10 ? '0' + n : String(n); };
    var todayStr = now.getFullYear() + '-' + pad(now.getMonth() + 1) + '-' + pad(now.getDate());
    var curHm = pad(now.getHours()) + ':' + pad(now.getMinutes());
    var todayIdx = dates.indexOf(todayStr);

    if (todayIdx >= 0 && DAYS[todayIdx]) {
      var items = getActiveDayItems(todayIdx);
      var isAlt = !!(DAYS[todayIdx].altPlan && STATE.dayPlan[todayIdx] === 'alt');
      var nextItem = null;
      for (var i = 0; i < items.length; i++) {
        var it = items[i];
        var vKey = todayIdx + ':' + (isAlt ? 'alt:' : '') + (it.placeId || i) + ':' + (it.time || i);
        if (!STATE.visited[vKey] && (String(it.time || '') >= curHm || !nextItem)) {
          nextItem = it;
          if (String(it.time || '') >= curHm) break;
        }
      }
      if (nextItem) {
        var p = PLACE_MAP[nextItem.placeId] || {};
        host.innerHTML = '<div class="next-bar" data-next-act="stop" data-di="' + todayIdx + '" data-pid="' + esc(nextItem.placeId || '') + '" data-title="' + esc(nextItem.title || p.name || '') + '">' +
          '<div class="next-bar-l"><b>今日 D' + todayIdx + '</b><span>下一站：' + esc(nextItem.time + ' ' + (nextItem.title || p.name || '')) + '</span></div>' +
          '<span class="next-bar-r">去导航 ›</span></div>';
        return;
      }
    }

    if (dates.length) {
      var startParts = String(dates[0]).split('-');
      if (startParts.length === 3) {
        var startDay = new Date(+startParts[0], +startParts[1] - 1, +startParts[2]);
        var todayDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        var daysLeft = Math.round((startDay.getTime() - todayDay.getTime()) / 86400000);
        if (daysLeft > 0) {
          var nextTk = null, bestTs = Infinity;
          (TICKET.secs || []).forEach(function (s) {
            (s.rows || []).forEach(function (r) {
              var total = r.total || META.teamSize || 2;
              var cur = STATE.tickets[r.id] || 0;
              if (r.booked || cur >= total || !r.deadline) return;
              var ts = new Date(r.deadline).getTime();
              if (!isNaN(ts) && ts > now.getTime() - 7200000 && ts < bestTs) {
                bestTs = ts;
                nextTk = r;
              }
            });
          });
          if (nextTk) {
            host.innerHTML = '<div class="next-bar" data-next-act="ticket">' +
              '<div class="next-bar-l"><b>距出发 ' + daysLeft + ' 天</b><span>下一步：' + esc(nextTk.t + ' · ' + nextTk.title) + '</span></div>' +
              '<span class="next-bar-r">去抢票 ›</span></div>';
            return;
          }
          var rows = allGearRows();
          var todoN = rows.filter(function (r) { return !STATE.checked[r.id]; }).length;
          host.innerHTML = '<div class="next-bar" data-next-act="gear">' +
            '<div class="next-bar-l"><b>距出发 ' + daysLeft + ' 天</b><span>出发清单还有 ' + todoN + ' 项待核对</span></div>' +
            '<span class="next-bar-r">去清单 ›</span></div>';
          return;
        }
      }
    }
    host.innerHTML = '';
  }

  function renderDay(day, di) {
    var items = getActiveDayItems(di);
    var isAlt = !!(day.altPlan && STATE.dayPlan[di] === 'alt');
    var switcher = day.altPlan ? (
      '<div class="seg" data-day-switch="' + di + '">' +
        '<button class="seg-btn' + (!isAlt ? ' active' : '') + '" type="button" data-mode="main">' + esc(day.mainLabel || '主线方案') + '</button>' +
        '<button class="seg-btn' + (isAlt ? ' alt-on' : '') + '" type="button" data-mode="alt">' + esc(day.altPlan.label || '兜底预案') + '</button>' +
      '</div>'
    ) : '';

    var cards = items.map(function (it, idx) {
      var place = PLACE_MAP[it.placeId] || {};
      var cat = CATEGORIES[place.cat] || CATEGORIES.start;
      var desc = it.note || place.desc || '';
      var vKey = di + ':' + (isAlt ? 'alt:' : '') + (it.placeId || idx) + ':' + (it.time || idx);
      var isVisited = !!STATE.visited[vKey];
      var hasSheet = !!(it.placeId && PLACE_MAP[it.placeId]);
      var choiceBar = '';
      if (it._groupItems && it._groupItems.length > 1) {
        choiceBar = '<div class="choice-bar" data-group="' + esc(it.choiceGroup) + '">' +
          it._groupItems.map(function (g, gi) {
            return '<button type="button" class="' + (gi === it._pick ? 'active' : '') + '" data-gi="' + gi + '">' + esc(g.choiceLabel || g.title) + '</button>';
          }).join('') + '</div>';
      }
      var facts = '';
      if (!it.hideFacts) {
        if (place.dur) facts += factHtml('时长', '', place.dur);
        if (place.price) facts += factHtml(place.cat === 'stay' ? '房价' : '门票', 'price', place.price);
        if (place.cost) facts += factHtml('人均', 'cost', place.cost);
        if (place.book) facts += factHtml('预约', 'book', place.book);
        if (place.tip) facts += factHtml('提示', '', place.tip);
      }
      var addr = (!it.hideAddr && place.addr) ? (
        '<div class="addr"><span class="lbl">地址</span>' +
        '<span class="txt">' + esc(place.addr) + '</span>' +
        '<button class="copy" type="button" data-copy="' + esc(place.navKeyword || place.addr) + '">复制</button></div>'
      ) : '';
      var checkBtn = '<button class="icon-btn' + (isVisited ? ' done-on' : '') + '" type="button" data-visit="' + esc(vKey) + '" aria-label="打卡完成" title="' + (isVisited ? '取消已完成' : '标记已打卡') + '">' + icon('check') + '</button>';
      var jumpBtn = place.geo ? '<button class="icon-btn" type="button" data-jump-day="' + di + '" data-jump-place="' + esc(it.placeId) + '" aria-label="在地图查看" title="在地图中定位">' + icon('pin') + '</button>' : '';
      return '<div class="item">' +
        '<div class="t">' + esc(it.time) + '</div>' +
        '<div class="rail"><span class="node" style="background:' + (it.warn ? '#B4531F' : cat.color) + '"></span></div>' +
        '<div class="card' + (it.warn ? ' warn' : '') + (hasSheet ? ' clickable' : '') + (isVisited ? ' visited' : '') + '"' +
          (hasSheet ? ' data-sheet="' + esc(it.placeId) + '" data-title="' + esc(it.title || place.name) + '"' : '') + '>' +
          choiceBar +
          '<div class="card-head"><div class="card-title">' + (it.warn ? icon('alert') : cat.icon) + '<span>' + esc(it.title || place.name) + '</span></div>' +
          '<div class="card-tools">' + checkBtn + jumpBtn + '</div></div>' +
          (desc ? '<div class="desc">' + esc(desc) + '</div>' : '') +
          (facts ? '<div class="facts">' + facts + '</div>' : '') +
          addr +
        '</div></div>';
    }).join('');

    var parts = String(day.date || '').split(' · ');
    var tRange = items.length ? (items[0].time + '–' + items[items.length - 1].time) : '—';
    var keyFocus = isAlt ? (day.altPlan.focus || '兜底预案') : (parts[1] || '按计划');
    var dayLabel = String((day && day.num) || ('D' + di)).replace(/Day\s*/i, 'D');
    var altBanner = isAlt ? '<div class="alt-banner">' + icon('alert') + '<span>当前为兜底预案，地图页 ' + esc(dayLabel) + ' 点位已同步切换</span></div>' : '';
    var chIdx = (di + 1 < 10 ? '0' : '') + (di + 1);
    return '<section class="day" id="day-' + di + '">' +
      '<div class="day-head"><div>' +
        '<div class="kicker">' + esc(day.num) + ' · CHAPTER ' + chIdx + '</div>' +
        '<h2>' + esc(parts[0]) + '</h2>' +
        '<div class="d-note">' + esc(isAlt ? (day.altPlan.subtitle || '应急兜底模式 · 轻松不赶路') : (parts[1] || '')) + '</div>' +
      '</div><div class="d-index">' + chIdx + '</div></div>' +
      switcher + altBanner +
      '<div class="day-sum"><div><b>' + items.length + ' 个</b><span>节点</span></div><div><b>' + esc(tRange) + '</b><span>时间</span></div><div><b>' + esc(keyFocus) + '</b><span>关键</span></div></div>' +
      cards + '</section>';
  }

  function renderTrip() {
    var html = '';
    var cmpAfter = (COMPARE && typeof COMPARE.afterDay === 'number') ? COMPARE.afterDay : (DAYS.length > 2 ? 2 : DAYS.length - 1);
    if (tripDayFilter !== 'all') {
      var di = Number(tripDayFilter);
      if (DAYS[di]) {
        html += renderDay(DAYS[di], di);
        if (COMPARE && di === cmpAfter) html += renderCompare(COMPARE);
        var prevLbl = di > 0 ? String((DAYS[di - 1] && DAYS[di - 1].num) || ('D' + (di - 1))).replace(/Day\s*/i, 'D') : '';
        var nextLbl = di < DAYS.length - 1 ? String((DAYS[di + 1] && DAYS[di + 1].num) || ('D' + (di + 1))).replace(/Day\s*/i, 'D') : '';
        html += '<div class="day-pager">' +
          (di > 0 ? '<button type="button" data-day-nav="' + (di - 1) + '">‹ 上一天 (' + esc(prevLbl) + ')</button>' : '<button type="button" data-day-nav="all">查看全程</button>') +
          (di < DAYS.length - 1 ? '<button type="button" data-day-nav="' + (di + 1) + '">下一天 (' + esc(nextLbl) + ') ›</button>' : '<button type="button" data-day-nav="all">返回全程</button>') +
        '</div>';
        return html;
      }
    }
    DAYS.forEach(function (day, di) {
      html += renderDay(day, di);
      if (COMPARE && di === cmpAfter) html += renderCompare(COMPARE);
    });
    return html + renderNearby() + renderRouteFold();
  }

  function renderDayTabs() {
    var dates = META.dates || [];
    var tabs = ['<button class="tab' + (tripDayFilter === 'all' ? ' active' : '') + '" type="button" data-day-filter="all"><span class="d">全程</span><span class="dt">' + DAYS.length + ' 天</span></button>'];
    DAYS.forEach(function (d, i) {
      var shortDt = dates[i] ? dates[i].slice(5).replace(/^0/, '').replace('-0', '/').replace('-', '/') : String(d.date || '').split(' ')[0];
      var shortNum = String(d.num || ('D' + i)).replace(/Day\s*/i, 'D');
      tabs.push('<button class="tab' + (tripDayFilter === String(i) ? ' active' : '') + '" type="button" data-day-filter="' + i + '"><span class="d">' + esc(shortNum) + '</span><span class="dt">' + esc(shortDt) + '</span></button>');
    });
    return tabs.join('');
  }

  /* ---------- 9. 抢票行动台（多图滑动轮播 + 倒计时 + .ics + 同步链接） ---------- */
  function deadlineBadge(iso) {
    if (!iso) return '';
    var target = new Date(iso), now = new Date();
    var diffH = (target.getTime() - now.getTime()) / 3600000;
    if (diffH < -2) return '<span class="badge past">已过窗口</span>';
    if (diffH <= 24) return '<span class="badge soon">今日临近开抢</span>';
    return '<span class="badge soon">距开抢 ' + Math.ceil(diffH / 24) + ' 天</span>';
  }

  function downloadIcs(task) {
    var dt = new Date(task.deadline);
    if (isNaN(dt.getTime())) { toast('该条目暂无有效日期'); return; }
    function pad(n) { return String(n).padStart(2, '0'); }
    function fmtUtc(d) {
      return d.getUTCFullYear() + pad(d.getUTCMonth() + 1) + pad(d.getUTCDate()) + 'T' +
        pad(d.getUTCHours()) + pad(d.getUTCMinutes()) + pad(d.getUTCSeconds()) + 'Z';
    }
    var end = new Date(dt.getTime() + 30 * 60000);
    var ics = [
      'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//TravelAgentSuite//CN',
      'BEGIN:VEVENT', 'UID:' + task.id + '@' + (META.tripId || 'trip'), 'DTSTAMP:' + fmtUtc(new Date()),
      'DTSTART:' + fmtUtc(dt), 'DTEND:' + fmtUtc(end),
      'SUMMARY:' + (task.title || '抢票提醒').replace(/\r?\n/g, ' '),
      'DESCRIPTION:' + (task.icsDesc || '').replace(/\r?\n/g, '\\n'),
      'BEGIN:VALARM', 'TRIGGER:-PT30M', 'ACTION:DISPLAY', 'DESCRIPTION:30分钟后开抢，准备身份证与支付', 'END:VALARM',
      'BEGIN:VALARM', 'TRIGGER:-PT5M', 'ACTION:DISPLAY', 'DESCRIPTION:5分钟后开抢！', 'END:VALARM',
      'END:VEVENT', 'END:VCALENDAR'
    ].join('\r\n');
    var blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url; a.download = task.id + '.ics';
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 2000);
    toast('已导出日历文件（含提前 30m/5m 提醒）');
  }

  function renderTickets() {
    var html = '<div class="subhead"><div class="eyebrow">TICKET CONSOLE</div><h2>抢票行动台</h2><p>实时倒计时 · 一键导入系统日历 · ' + (META.teamSize || 2) + ' 人出票核对</p></div><div class="page-pad">';
    (TICKET.secs || []).forEach(function (sec) {
      html += '<div class="sec"><h3>' + esc(sec.h) + '</h3>' + (sec.lead ? '<div class="lead">' + esc(sec.lead) + '</div>' : '');
      (sec.rows || []).forEach(function (r) {
        var total = r.total || META.teamSize || 2;
        var cur = Math.min(total, Math.max(0, STATE.tickets[r.id] || 0));
        var done = cur >= total;
        var photos = r.photos || (r.photo ? [{ src: r.photo, label: r.photoCap || '参考图' }] : []);
        var photoHtml = '';
        if (photos.length) {
          var encPhotos = encodeURIComponent(JSON.stringify(photos.map(function (ph) {
            return { src: ph.src, cap: r.title + ' · ' + (ph.label || '参考图') };
          })));
          photoHtml = '<div class="tk-photo-wrap">' +
            '<div class="tk-gallery" data-gid="' + esc(r.id) + '">' +
              photos.map(function (ph, pi) {
                return '<div class="tk-slide" data-lb-list="' + encPhotos + '" data-lb-i="' + pi + '">' +
                  '<img src="' + esc(ph.src) + '" alt="' + esc(r.title) + '" loading="lazy" onerror="this.style.opacity=0.05">' +
                  '<span class="tk-photo-cap">' + esc(ph.label || '点图放大') + '</span>' +
                '</div>';
              }).join('') +
            '</div>' +
            (r.photoBadge ? '<span class="tk-photo-badge">' + esc(r.photoBadge) + '</span>' : '') +
            (photos.length > 1 ? '<span class="tk-photo-count" data-cnt="' + esc(r.id) + '">1 / ' + photos.length + '</span>' +
              '<div class="tk-dots" data-dots="' + esc(r.id) + '">' + photos.map(function (_, pi) { return '<i class="' + (pi === 0 ? 'on' : '') + '"></i>'; }).join('') + '</div>' : '') +
          '</div>';
        }
        var tagsHtml = (r.tags && r.tags.length) ? '<div class="tk-tags">' + r.tags.map(function (tg, ti) {
          return '<span class="' + (ti === 0 ? 'gold' : '') + '">' + esc(tg) + '</span>';
        }).join('') + '</div>' : '';
        var nl = navLabels();
        var mapLink = r.mapKw ? '<a class="tk-link" target="_blank" rel="noopener" href="' + buildNavUrl({ name: r.mapKw, navKeyword: r.mapKw }, nl.primaryKey) + '">' + nl.previewName + '</a>' : '';
        var buyLink = r.buyUrl ? '<a class="tk-link solid" target="_blank" rel="noopener" href="' + esc(r.buyUrl) + '">' + esc(r.buyLabel || '直达购票 →') + '</a>' : '';
        var miniBtn = r.miniApp ? '<button class="ics-btn' + (!r.buyUrl ? ' solid' : '') + '" type="button" data-copy-mini="' + esc(r.miniApp) + '">复制小程序「' + esc(r.miniApp) + '」</button>' : '';
        var icsBtn = r.deadline ? '<button class="ics-btn" data-ics="' + esc(r.id) + '">' + icon('calendar') + '<span>+ 日历提醒</span></button>' : '';
        var statusBadge = r.booked ? '<span class="badge ok">已预订</span>' : (done ? '<span class="badge ok">已全部搞定</span>' : deadlineBadge(r.deadline));
        html += '<div class="tk-card' + (r.pick ? ' pick' : '') + ((done || r.booked) ? ' done' : '') + '">' +
          photoHtml +
          '<div class="tk-top"><span class="tk-time">' + esc(r.t) + ' · ' + esc(r.title) + '</span>' +
          statusBadge + '</div>' +
          tagsHtml +
          '<div class="tk-body">' + r.text + '</div>' +
          '<div class="tk-acts">' +
            '<div class="tk-btn-group">' + buyLink + miniBtn + icsBtn + mapLink + '</div>' +
            '<div class="counter">' +
              '<button data-tk="' + esc(r.id) + '" data-delta="-1" aria-label="减少">-</button>' +
              '<span>' + (r.booked && !STATE.tickets[r.id] ? total : cur) + ' / ' + total + '</span>' +
              '<button data-tk="' + esc(r.id) + '" data-delta="1" aria-label="增加">+</button>' +
            '</div>' +
          '</div></div>';
      });
      html += '</div>';
    });
    html += '<div class="btn-stack"><button class="full-btn primary" data-share-sync="1">生成同步链接发群（同步抢票与公用进度）</button></div>';
    if (TICKET.alert) html += '<div class="alert">' + TICKET.alert + '</div>';
    return html + '</div>';
  }

  /* ---------- 10. 交互式清单（按人本机持久化 + 公用认领 + URL 同步） ---------- */
  var gearFilter = 'all', openOwnerId = null;
  function renderGear() {
    var rows = allGearRows();
    var doneN = rows.filter(function (r) { return !!STATE.checked[r.id]; }).length;
    var pct = rows.length ? Math.round((doneN / rows.length) * 100) : 0;
    var html = '<div class="subhead"><div class="eyebrow">PACKING LIST</div><h2>出发清单</h2><p>个人清单仅存本机不互串 · 公用物资认领可一键生成同步链接发群</p></div><div class="page-pad">' +
      '<div class="prog-card' + (pct === 100 ? ' all-done' : '') + '"><div class="prog-row"><b>' + (pct === 100 ? '行前物资已备齐' : '行前准备进度') + '</b><span>已备 ' + doneN + ' / ' + rows.length + '（' + pct + '%）</span></div>' +
      '<div class="prog-bar"><i style="width:' + pct + '%"></i></div></div>' +
      '<div class="seg" id="gear-filter">' +
        '<button class="seg-btn' + (gearFilter === 'all' ? ' active' : '') + '" data-gf="all">全部 (' + rows.length + ')</button>' +
        '<button class="seg-btn' + (gearFilter === 'todo' ? ' active' : '') + '" data-gf="todo">未备 (' + (rows.length - doneN) + ')</button>' +
        '<button class="seg-btn' + (gearFilter === 'shared' ? ' active' : '') + '" data-gf="shared">公用物资</button>' +
      '</div>';
    (GEAR.secs || []).forEach(function (sec) {
      var filtered = (sec.rows || []).filter(function (r) {
        if (gearFilter === 'todo') return !STATE.checked[r.id];
        if (gearFilter === 'shared') return r.cat === 'shared';
        return true;
      });
      if (!filtered.length) return;
      html += '<div class="sec"><h3>' + esc(sec.h) + '</h3>' + (sec.lead ? '<div class="lead">' + esc(sec.lead) + '</div>' : '') + '<div class="chk-list">';
      filtered.forEach(function (r) {
        var isDone = !!STATE.checked[r.id], owner = STATE.owners[r.id] || '';
        html += '<div class="chk-row' + (isDone ? ' checked' : '') + '">' +
          '<button class="chk-box" data-toggle="' + esc(r.id) + '" aria-label="勾选">' + (isDone ? icon('check') : '') + '</button>' +
          '<div class="chk-main" data-toggle="' + esc(r.id) + '"><div class="chk-title">' + esc(r.t) + '</div><div class="chk-desc">' + r.text + '</div></div>' +
          (r.cat === 'shared' ? '<button class="owner-btn' + (owner ? ' assigned' : '') + '" data-open-owner="' + esc(r.id) + '">' + esc(owner ? owner + '带' : '指派谁带') + '</button>' : '') +
        '</div>';
        if (openOwnerId === r.id) {
          html += '<div class="owner-picker" data-picker="' + esc(r.id) + '">' +
            PRESET_OWNERS.map(function (name) {
              return '<button class="' + (owner === name ? 'on' : '') + '" data-set-owner="' + esc(name) + '">' + esc(name) + '</button>';
            }).join('') +
            '<button data-set-owner="">清除</button>' +
            '<input placeholder="自定义姓名+回车" data-custom-owner="' + esc(r.id) + '" value="' + esc(PRESET_OWNERS.indexOf(owner) < 0 ? owner : '') + '">' +
          '</div>';
        }
      });
      html += '</div></div>';
    });
    html += '<div class="btn-stack">' +
      '<button class="full-btn primary" data-share-sync="1">生成公用物资同步链接发群（不泄露个人清单）</button>' +
      '<button class="full-btn" id="btn-copy-todo">一键复制未完成清单文字发群</button>' +
    '</div>';
    if (GEAR.alert) html += '<div class="alert">' + GEAR.alert + '</div>';
    return html + '</div>';
  }

  /* ---------- 11. 工具页：本地私密凭证夹 + 采信来源 ---------- */
  var toolTab = 'vault';
  var VAULT_TYPES = { traffic: '交通票务', hotel: '住宿订单', contact: '当地联系人', member: '团员购票表' };
  function renderTools() {
    var html = '<div class="subhead"><div class="eyebrow">TRAVEL TOOLKIT</div><h2>出行工具</h2><p>本地私密凭证夹 · 多源攻略采信记录</p></div><div class="page-pad">' +
      '<div class="seg">' +
        '<button class="seg-btn' + (toolTab === 'vault' ? ' active' : '') + '" data-tt="vault">出行凭证夹 (' + STATE.vault.length + ')</button>' +
        '<button class="seg-btn' + (toolTab === 'src' ? ' active' : '') + '" data-tt="src">采信来源 (' + SOURCES.length + ')</button>' +
      '</div>';
    if (toolTab === 'vault') {
      html += '<div class="privacy-note">隐私保护：凭证与团员信息仅存当前手机本地浏览器（localStorage），绝不写入同步链接、公开源码或上传任何服务器。</div>' +
        '<form class="v-form" id="vault-form">' +
          '<select id="vf-type"><option value="traffic">交通票务（航班号 / 高铁车厢座位）</option><option value="hotel">住宿订单（酒店名 / 确认号）</option><option value="contact">当地联系人（包车司机 / 领队电话）</option><option value="member">团员购票快查表（姓名 / 证件尾号）</option></select>' +
          '<input id="vf-title" placeholder="标题，如：包车师傅 / 酒店确认单" required>' +
          '<input id="vf-detail" placeholder="详情，如：确认号 / 车牌号 / 座位号" required>' +
          '<input id="vf-phone" type="tel" placeholder="电话（选填，保存后支持一键拨号）">' +
          '<button type="submit" class="btn-add">+ 保存到本机凭证夹</button>' +
        '</form>';
      if (STATE.vault.length) {
        html += STATE.vault.map(function (v) {
          return '<div class="v-card"><div class="v-top"><b>' + esc(v.title) + '</b><span class="badge">' + esc(VAULT_TYPES[v.type] || '凭证') + '</span></div>' +
            '<div class="v-meta">' + esc(v.detail) + (v.phone ? '\n电话：' + esc(v.phone) : '') + '</div>' +
            '<div class="v-acts">' +
              '<button class="v-act" data-copy="' + esc(v.title + '：' + v.detail + (v.phone ? ' 电话 ' + v.phone : '')) + '">一键复制</button>' +
              (v.phone ? '<a class="v-act" href="tel:' + esc(v.phone.replace(/\s+/g, '')) + '">一键拨号</a>' : '') +
              '<button class="v-act del" data-vdel="' + esc(v.id) + '">删除</button>' +
            '</div></div>';
        }).join('');
        html += '<div class="btn-stack"><button class="full-btn" id="btn-copy-vault">一键复制全部凭证备份</button></div>';
      }
    } else {
      if (DATA.sourcesLead) {
        html += '<div class="lead" style="font-size:var(--fs-meta);color:var(--c-text-2);margin-bottom:var(--sp-3);">' + esc(DATA.sourcesLead) + '</div>';
      }
      html += SOURCES.map(function (s) {
        var bCls = s.level === 'hi' ? 'ok' : (s.level === 'low' ? 'low' : '');
        return '<div class="v-card"><div class="v-top"><b>' + esc(s.title) + '</b><span class="badge ' + bCls + '">' + esc(s.levelText) + '</span></div>' +
          '<div class="v-sub">' + esc([s.author, s.date, s.stat].filter(Boolean).join(' · ')) + '</div>' +
          '<div class="v-meta" style="margin-top:var(--sp-2);">' + esc(s.why) + '</div>' +
          (s.link ? '<div class="v-acts"><a class="v-act" href="' + esc(s.link) + '" target="_blank" rel="noopener">打开原帖核验</a></div>' : '') +
        '</div>';
      }).join('');
      if (DATA.sourcesAlert) html += '<div class="alert">' + DATA.sourcesAlert + '</div>';
    }
    return html + '</div>';
  }

  /* ---------- 12. 路线地图（防重叠 + 山区缩放护栏 + Plan B 联动） ---------- */
  var DAY_COLORS = ['#8B98A0', '#0B4F5C', '#C8932F', '#3E7C74', '#A9583E', '#5A6E8C', '#6D597A', '#355070'];
  var mapObj = null, mapLayer = null, mapBuilt = false, mapDay = 'all';

  function dayPoints(di) {
    var items = getActiveDayItems(di), out = [], seen = {};
    items.forEach(function (it) {
      var p = PLACE_MAP[it.placeId];
      if (!p || !p.geo || seen[it.placeId]) return;
      seen[it.placeId] = 1;
      out.push({ id: it.placeId, time: it.time, title: it.title, note: it.note || '', place: p, name: p.name, lng: p.geo[0], lat: p.geo[1], di: di });
    });
    return out;
  }

  function spreadOverlappingPoints(list) {
    var out = list.map(function (pt) { return Object.assign({ dLat: pt.lat, dLng: pt.lng }, pt); });
    var THRESH = 0.008, RADIUS = 0.0042;
    for (var i = 0; i < out.length; i++) {
      var cluster = [i];
      for (var j = i + 1; j < out.length; j++) {
        if (Math.hypot(out[i].lat - out[j].lat, out[i].lng - out[j].lng) < THRESH) cluster.push(j);
      }
      if (cluster.length > 1) {
        cluster.forEach(function (idx, k) {
          var ang = (Math.PI * 2 * k) / cluster.length - Math.PI / 4;
          out[idx].dLat = out[idx].lat + Math.sin(ang) * RADIUS;
          out[idx].dLng = out[idx].lng + Math.cos(ang) * RADIUS;
        });
      }
    }
    return out;
  }

  function renderMapDays() {
    var h = '<button class="md' + (mapDay === 'all' ? ' on' : '') + '" data-md="all">全程</button>';
    DAYS.forEach(function (d, i) {
      var tag = (d.altPlan && STATE.dayPlan[i] === 'alt') ? '·兜底' : '';
      var shortNum = String(d.num || ('D' + i)).replace(/Day\s*/i, 'D');
      h += '<button class="md' + (mapDay === String(i) ? ' on' : '') + '" data-md="' + i + '">' + esc(shortNum) + ' · ' + esc(String(d.date || '').split(' ')[0]) + tag + '</button>';
    });
    return h;
  }

  function buildMap() {
    var el = document.getElementById('map');
    document.getElementById('map-days').innerHTML = renderMapDays();
    if (mapBuilt) { drawMap(); return; }
    mapBuilt = true;
    if (typeof L === 'undefined') {
      el.innerHTML = '<div class="map-fail">地图脚本未加载，下方点位清单与「行程」页路线总览仍可正常使用。</div>';
      renderMapList();
      return;
    }
    var initCenter = [35.0, 105.0];
    if (CITIES.length) initCenter = [CITIES[0].lat, CITIES[0].lng];
    else if (PLACES.length && PLACES[0].geo) initCenter = [PLACES[0].geo[1], PLACES[0].geo[0]];
    mapObj = L.map(el, { zoomControl: true, attributionControl: false, scrollWheelZoom: false }).setView(initCenter, 7);
    var tileErr = 0, tileOk = 0;
    var nl = navLabels();
    var tipEl = document.getElementById('map-tip');
    if (tipEl) tipEl.textContent = '点标记或下方条目精准定位；导航采用精确关键词直达 ' + nl.primaryName + ' / ' + nl.secondaryName + '。' + nl.mapAttribution + '。';
    var tileUrl = IS_INTL
      ? 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}'
      : 'https://webrd0{s}.is.autonavi.com/appmaptile?lang=zh_cn&size=1&scale=1&style=8&x={x}&y={y}&z={z}';
    var tileOpts = IS_INTL
      ? { minZoom: 3, maxNativeZoom: 17, maxZoom: 18 }
      : { subdomains: ['1', '2', '3', '4'], minZoom: 4, maxNativeZoom: 14, maxZoom: 16 };
    L.tileLayer(tileUrl, tileOpts).on('tileload', function () { tileOk++; })
      .on('tileerror', function () {
        tileErr++;
        if (tileErr >= 8 && tileOk === 0) {
          var tip = document.querySelector('.map-tip');
          if (tip) tip.textContent = '底图暂不可用（断网/弱网），点位连线与下方列表仍可正常使用。';
        }
      }).addTo(mapObj);
    drawMap();
  }

  function drawMap() {
    if (!mapObj) { renderMapList(); return; }
    if (mapLayer) mapObj.removeLayer(mapLayer);
    mapLayer = L.layerGroup().addTo(mapObj);
    var all = [];
    if (mapDay === 'all') {
      DAYS.forEach(function (_, di) {
        var seq = dayPoints(di).map(function (x) { return [x.lat, x.lng]; });
        if (seq.length > 1) L.polyline(seq, { color: DAY_COLORS[di % DAY_COLORS.length], weight: 3, opacity: .82, dashArray: '6 5' }).addTo(mapLayer);
        all = all.concat(seq);
      });
      var nlAll = navLabels();
      CITIES.forEach(function (c) {
        var m = L.marker([c.lat, c.lng], {
          icon: L.divIcon({ className: '', html: '<div class="city-pin' + (c.down ? ' down' : '') + '"><span>' + esc(c.name) + '</span><i></i></div>', iconSize: [0, 0], iconAnchor: [0, 0] })
        });
        m.bindPopup('<b>' + esc(c.name) + '</b><br>' + esc(c.note || '') + '<br><a href="' + buildNavUrl({ name: c.name, navKeyword: c.kw || c.name }, nlAll.primaryKey) + '" target="_blank" rel="noopener">' + nlAll.primaryName + ' →</a>', { maxWidth: 230 });
        m.addTo(mapLayer);
        all.push([c.lat, c.lng]);
      });
    } else {
      var di = +mapDay;
      var color = DAY_COLORS[di % DAY_COLORS.length];
      var list = spreadOverlappingPoints(dayPoints(di));
      var seq = list.map(function (x) { return [x.dLat, x.dLng]; });
      if (seq.length > 1) L.polyline(seq, { color: color, weight: 3, opacity: .9, dashArray: '6 5' }).addTo(mapLayer);
      var nlDay = navLabels();
      list.forEach(function (x, k) {
        var m = L.marker([x.dLat, x.dLng], {
          icon: L.divIcon({ className: '', iconSize: [24, 24], iconAnchor: [12, 12], html: '<div class="map-pin" style="--pc:' + color + '">' + (k + 1) + '</div>' })
        });
        m.bindPopup('<b>' + esc(x.name) + '</b><br>' + esc(x.time + ' · ' + x.title) + '<br><a href="' + buildNavUrl(x.place, nlDay.primaryKey) + '" target="_blank" rel="noopener">' + nlDay.primaryName + ' →</a>', { maxWidth: 230 });
        m.__key = di + '-' + k;
        m.addTo(mapLayer);
      });
      all = seq;
    }
    if (all.length) mapObj.fitBounds(L.latLngBounds(all).pad(0.2), { maxZoom: 12 });
    renderMapList();
  }

  function renderMapList() {
    var dias = mapDay === 'all' ? DAYS.map(function (_, i) { return i; }) : [+mapDay];
    var h = '';
    dias.forEach(function (di) {
      var list = dayPoints(di);
      if (!list.length) return;
      var d = DAYS[di], color = DAY_COLORS[di % DAY_COLORS.length];
      var altTag = (d.altPlan && STATE.dayPlan[di] === 'alt') ? '（兜底预案）' : '';
      var shortNum = String(d.num || ('D' + di)).replace(/Day\s*/i, 'D');
      h += '<div class="ml-day" style="--dc:' + color + '"><i></i><b>' + esc(shortNum) + '</b><span>' + esc(d.date + altTag) + '</span></div>';
      list.forEach(function (x, k) {
        h += '<div class="ml-item" data-day="' + di + '" data-k="' + k + '"><em>' + esc(x.time) + '</em><span class="n" style="--dc:' + color + '">' + (k + 1) + '</span><span class="t">' + esc(x.name) + '</span></div>';
      });
    });
    document.getElementById('map-list').innerHTML = h;
  }

  /* ---------- 13. 底部详情 Sheet & Lightbox ---------- */
  var sheetOpen = false;
  function openSheet(placeId, title) {
    var p = PLACE_MAP[placeId] || {};
    var cat = CATEGORIES[p.cat] || CATEGORIES.start;
    var rows = '';
    if (p.dur) rows += '<div class="srow"><span>时长</span><b>' + esc(p.dur) + '</b></div>';
    if (p.price) rows += '<div class="srow"><span>' + (p.cat === 'stay' ? '房价' : '门票') + '</span><b>' + esc(p.price) + '</b></div>';
    if (p.cost) rows += '<div class="srow"><span>人均</span><b>' + esc(p.cost) + '</b></div>';
    if (p.book) rows += '<div class="srow"><span>预约</span><b>' + esc(p.book) + '</b></div>';
    if (p.tip) rows += '<div class="srow"><span>提示</span><b>' + esc(p.tip) + '</b></div>';
    if (!rows) rows = '<div class="srow"><span>说明</span><b>按行程卡执行</b></div>';
    var nlS = navLabels();
    document.getElementById('sheet-body').innerHTML =
      '<div class="sheet-head"><div class="sheet-ico" style="background:' + cat.color + '1A;color:' + cat.color + '">' + cat.icon + '</div>' +
        '<div><h3>' + esc(title || p.name) + '</h3><p>导航词：' + esc(p.navKeyword || p.name || '') + '</p></div>' +
        '<button class="sheet-x" aria-label="关闭">' + icon('x') + '</button></div>' +
      '<div class="sheet-box">' + rows + '</div>' +
      '<div class="sheet-box"><div class="srow"><span>地址</span><b>' + esc(p.addr || p.name || '') + '</b></div></div>' +
      '<div class="sheet-acts">' +
        '<a class="sbtn solid" target="_blank" rel="noopener" href="' + buildNavUrl(p, nlS.primaryKey) + '">' + nlS.primaryName + '</a>' +
        '<a class="sbtn" target="_blank" rel="noopener" href="' + buildNavUrl(p, nlS.secondaryKey) + '">' + nlS.secondaryName + '</a>' +
        '<button class="sbtn" data-copy="' + esc(p.navKeyword || p.addr || p.name) + '">复制地址</button>' +
      '</div>';
    document.getElementById('sheet-mask').classList.add('show');
    document.getElementById('sheet').classList.add('show');
    document.body.classList.add('locked');
    sheetOpen = true;
  }
  function closeSheet() {
    var sh = document.getElementById('sheet');
    document.getElementById('sheet-mask').classList.remove('show');
    sh.classList.remove('show');
    sh.style.transform = '';
    document.body.classList.remove('locked');
    sheetOpen = false;
  }

  function bindSheetDrag() {
    var sheet = document.getElementById('sheet'), startY = 0, dy = 0, dragging = false;
    sheet.addEventListener('touchstart', function (e) {
      if (e.target.closest('.sheet-acts') || sheet.scrollTop > 2) return;
      dragging = true; startY = e.touches[0].clientY; dy = 0; sheet.style.transition = 'none';
    }, { passive: true });
    sheet.addEventListener('touchmove', function (e) {
      if (!dragging) return;
      dy = Math.max(0, e.touches[0].clientY - startY);
      sheet.style.transform = 'translate(-50%,' + dy + 'px)';
    }, { passive: true });
    sheet.addEventListener('touchend', function () {
      if (!dragging) return;
      dragging = false; sheet.style.transition = '';
      if (dy > 84) closeSheet(); else sheet.style.transform = '';
    });
  }

  function loadEditorialSerifFont() {
    if (typeof window === 'undefined' || location.protocol === 'file:') return;
    window.addEventListener('load', function () {
      var link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = 'https://cdn.jsdelivr.net/npm/@chinese-fonts/noto-serif-sc/dist/result.css';
      document.head.appendChild(link);
    });
  }

  function registerPwaSw() {
    if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) return;
    if (location.protocol !== 'https:' && location.hostname !== 'localhost' && location.hostname !== '127.0.0.1') return;
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('./sw.js').catch(function () {});
    });
  }

  function jumpToMapPlace(di, placeId) {
    mapDay = String(di);
    switchPage('page-map');
    setTimeout(function () {
      if (!mapObj || !mapLayer) return;
      var list = spreadOverlappingPoints(dayPoints(di));
      var k = -1;
      for (var i = 0; i < list.length; i++) if (list[i].id === placeId) { k = i; break; }
      if (k < 0) return;
      var pt = list[k];
      mapObj.setView([pt.dLat, pt.dLng], pt.place.zoom || 13, { animate: true });
      mapLayer.getLayers().forEach(function (mm) {
        if (mm.__key === di + '-' + k) { mm.setZIndexOffset(1000); mm.openPopup(); }
      });
    }, 160);
  }

  /* ---------- 14. Toast / 复制 / 折叠 / 滚动 / 初始化 ---------- */
  var toastTimer = null;
  function toast(msg) {
    var el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg; el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('show'); }, 2200);
  }
  function copyText(text, msg) {
    if (!text) return;
    var okMsg = msg || '已复制';
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(function () { toast(okMsg); }, fallback);
    } else fallback();
    function fallback() {
      var ta = document.createElement('textarea');
      ta.value = text; ta.style.cssText = 'position:fixed;top:-1000px;opacity:0;';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); toast(okMsg); } catch (e) { toast('复制失败，请长按手动复制'); }
      document.body.removeChild(ta);
    }
  }

  function applyClamp() {
    document.querySelectorAll('#trip-body .desc').forEach(function (d) {
      var txt = (d.textContent || '').trim();
      if (txt.length <= 52) { d.classList.remove('clamp'); return; }
      d.classList.add('clamp');
      if (d.scrollHeight - d.clientHeight > 14) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'more';
        btn.textContent = '展开全文 ▾';
        d.parentNode.insertBefore(btn, d.nextSibling);
      } else {
        d.classList.remove('clamp');
      }
    });
  }

  var PAGES = [
    { name: '行程', ic: 'flag', el: 'page-trip' },
    { name: '地图', ic: 'map', el: 'page-map' },
    { name: '抢票', ic: 'ticket', el: 'page-ticket' },
    { name: '清单', ic: 'backpack', el: 'page-gear' },
    { name: '工具', ic: 'briefcase', el: 'page-tools' }
  ];
  function switchPage(elId) {
    PAGES.forEach(function (p) { document.getElementById(p.el).classList.toggle('hidden', p.el !== elId); });
    document.querySelectorAll('#tabbar .item').forEach(function (it) { it.classList.toggle('active', it.getAttribute('data-page') === elId); });
    document.body.classList.toggle('subpage', elId !== 'page-trip');
    var targetEl = document.getElementById(elId);
    if (targetEl) {
      targetEl.classList.remove('page-anim');
      void targetEl.offsetWidth;
      targetEl.classList.add('page-anim');
    }
    window.scrollTo(0, 0);
    if (elId === 'page-map') {
      buildMap();
      if (mapObj) setTimeout(function () { mapObj.invalidateSize(); }, 80);
    }
    onScroll();
  }

  var heroH = 260, currentDay = -2;
  function setActiveTab(i) {
    var tabs = document.querySelectorAll('#day-tabs .tab');
    var want = Math.min(tabs.length - 1, i + 1);
    if (want === currentDay) return;
    currentDay = want;
    tabs.forEach(function (t, idx) { t.classList.toggle('active', idx === want); });
    if (tabs[want] && tabs[want].scrollIntoView) tabs[want].scrollIntoView({ block: 'nearest', inline: 'center' });
  }

  function selectTripDay(val, shouldScroll) {
    tripDayFilter = String(val);
    currentDay = tripDayFilter === 'all' ? 0 : (Number(tripDayFilter) + 1);
    document.querySelectorAll('#day-tabs .tab').forEach(function (t) {
      var match = t.getAttribute('data-day-filter') === tripDayFilter;
      t.classList.toggle('active', match);
      if (match && t.scrollIntoView) t.scrollIntoView({ block: 'nearest', inline: 'center' });
    });
    var body = document.getElementById('trip-body');
    if (body) {
      body.innerHTML = renderTrip();
      body.classList.remove('page-anim');
      void body.offsetWidth;
      body.classList.add('page-anim');
    }
    applyClamp();
    if (shouldScroll) {
      var topY = Math.max(0, heroH - 4);
      if ((window.scrollY || 0) > topY) window.scrollTo({ top: topY, behavior: 'smooth' });
    }
    onScroll();
  }

  function onScroll() {
    var y = window.scrollY || 0, tripEl = document.getElementById('page-trip');
    var tripVis = tripEl && !tripEl.classList.contains('hidden');
    var max = document.documentElement.scrollHeight - window.innerHeight;
    var prog = document.getElementById('progress');
    if (prog) prog.style.width = (max > 0 && tripVis ? Math.min(100, (y / max) * 100) : 0) + '%';
    var dtabs = document.getElementById('day-tabs');
    if (dtabs) dtabs.classList.toggle('stuck', y > heroH - 12);
    var hbg = document.getElementById('hero-bg');
    if (hbg && tripVis && y < heroH + 60) hbg.style.transform = 'translate3d(0,' + Math.round(y * 0.22) + 'px,0)';
    var topBtn = document.getElementById('to-top'); if (topBtn) topBtn.classList.toggle('show', y > 480 && tripVis);
    if (!tripVis || tripDayFilter !== 'all') return;
    var days = document.querySelectorAll('#trip-body .day'), idx = -1;
    for (var i = 0; i < days.length; i++) if (days[i].getBoundingClientRect().top - 110 <= 0) idx = i;
    setActiveTab(idx);
  }

  function rerenderTrip() {
    renderNextBar();
    document.getElementById('trip-body').innerHTML = renderTrip();
    applyClamp();
    if (mapBuilt) {
      document.getElementById('map-days').innerHTML = renderMapDays();
      drawMap();
    }
  }

  function init() {
    applyTheme();
    renderHero();
    renderNextBar();
    document.getElementById('day-tabs').innerHTML = renderDayTabs();
    document.getElementById('trip-body').innerHTML = renderTrip();
    document.getElementById('page-ticket').innerHTML = renderTickets();
    document.getElementById('page-gear').innerHTML = renderGear();
    document.getElementById('page-tools').innerHTML = renderTools();
    document.getElementById('tabbar').innerHTML = PAGES.map(function (p, i) {
      return '<button class="item' + (i === 0 ? ' active' : '') + '" type="button" data-page="' + p.el + '">' + icon(p.ic) + '<span>' + p.name + '</span></button>';
    }).join('');
    var heroEl = document.querySelector('.hero');
    heroH = (heroEl && heroEl.offsetHeight) || 260;
    applyClamp();
    checkIncomingSync();
    fetchLiveWeather();
    registerPwaSw();

    var wxChip = document.getElementById('hero-weather');
    if (wxChip) {
      wxChip.addEventListener('click', openWeatherSheet);
    }

    var nextHost = document.getElementById('next-bar-host');
    if (nextHost) {
      nextHost.addEventListener('click', function (e) {
        var bar = e.target.closest('.next-bar');
        if (!bar) return;
        var act = bar.getAttribute('data-next-act');
        if (act === 'ticket') switchPage('page-ticket');
        else if (act === 'gear') switchPage('page-gear');
        else if (act === 'stop') {
          var di = bar.getAttribute('data-di');
          var pid = bar.getAttribute('data-pid');
          var title = bar.getAttribute('data-title');
          if (di != null) selectTripDay(di, true);
          if (pid && PLACE_MAP[pid]) openSheet(pid, title);
        }
      });
    }

    document.getElementById('tabbar').addEventListener('click', function (e) {
      var it = e.target.closest('.item'); if (it) switchPage(it.getAttribute('data-page'));
    });
    document.getElementById('day-tabs').addEventListener('click', function (e) {
      var tab = e.target.closest('.tab'); if (!tab) return;
      var f = tab.getAttribute('data-day-filter');
      if (f != null) selectTripDay(f, true);
    });

    document.getElementById('trip-body').addEventListener('click', function (e) {
      var nav = e.target.closest('[data-day-nav]');
      if (nav) { selectTripDay(nav.getAttribute('data-day-nav'), true); return; }
      var vis = e.target.closest('[data-visit]');
      if (vis) {
        e.stopPropagation();
        var vk = vis.getAttribute('data-visit');
        STATE.visited[vk] = !STATE.visited[vk];
        saveStore(); rerenderTrip();
        toast(STATE.visited[vk] ? '已打卡完成该节点' : '已取消打卡');
        return;
      }
      var jp = e.target.closest('[data-jump-place]');
      if (jp) { e.stopPropagation(); jumpToMapPlace(+jp.getAttribute('data-jump-day'), jp.getAttribute('data-jump-place')); return; }
      var go = e.target.closest('[data-page]');
      if (go) { switchPage(go.getAttribute('data-page')); return; }
      var seg = e.target.closest('[data-day-switch] .seg-btn');
      if (seg) {
        var di = seg.parentNode.getAttribute('data-day-switch');
        STATE.dayPlan[di] = seg.getAttribute('data-mode');
        saveStore(); rerenderTrip();
        toast(STATE.dayPlan[di] === 'alt' ? '已切至兜底预案，地图路线已同步' : '已切回主线方案');
        return;
      }
      var ch = e.target.closest('.choice-bar button');
      if (ch) {
        e.stopPropagation();
        STATE.choices[ch.parentNode.getAttribute('data-group')] = +ch.getAttribute('data-gi');
        saveStore(); rerenderTrip(); return;
      }
      var more = e.target.closest('.more');
      if (more) {
        e.stopPropagation();
        var d = more.closest('.card').querySelector('.desc');
        var clamped = d.classList.toggle('clamp');
        more.textContent = clamped ? '展开全文 ▾' : '收起 ▴';
        return;
      }
      var cp = e.target.closest('.copy');
      if (cp) { e.stopPropagation(); copyText(cp.getAttribute('data-copy'), '已复制精准地址'); return; }
      var card = e.target.closest('.card[data-sheet]');
      if (card) openSheet(card.getAttribute('data-sheet'), card.getAttribute('data-title'));
    });

    var lbItems = [], lbIdx = 0;
    function showLightbox(items, idx) {
      lbItems = items || []; lbIdx = idx || 0;
      if (!lbItems.length) return;
      renderLightbox();
      document.getElementById('lightbox').classList.add('show');
      document.body.classList.add('locked');
    }
    function renderLightbox() {
      var cur = lbItems[lbIdx]; if (!cur) return;
      document.getElementById('lb-img').src = cur.src;
      document.getElementById('lb-cap').textContent = cur.cap || '';
      document.getElementById('lb-idx').textContent = (lbIdx + 1) + ' / ' + lbItems.length;
      document.getElementById('lb-nav').style.display = lbItems.length > 1 ? 'flex' : 'none';
    }
    function closeLightbox() {
      document.getElementById('lightbox').classList.remove('show');
      document.body.classList.remove('locked');
    }

    document.getElementById('page-ticket').addEventListener('click', function (e) {
      if (e.target.closest('[data-share-sync]')) { shareSyncUrl(); return; }
      var cm = e.target.closest('[data-copy-mini]');
      if (cm) { copyText(cm.getAttribute('data-copy-mini'), '已复制小程序名，打开微信搜索即可直达购票'); return; }
      var lb = e.target.closest('[data-lb-list]');
      if (lb) {
        try { showLightbox(JSON.parse(decodeURIComponent(lb.getAttribute('data-lb-list'))), +lb.getAttribute('data-lb-i')); } catch (err) {}
        return;
      }
      var ics = e.target.closest('[data-ics]');
      if (ics) {
        var id = ics.getAttribute('data-ics'), found = null;
        (TICKET.secs || []).forEach(function (s) { (s.rows || []).forEach(function (r) { if (r.id === id) found = r; }); });
        if (found) downloadIcs(found);
        return;
      }
      var tk = e.target.closest('[data-tk]');
      if (tk) {
        var tid = tk.getAttribute('data-tk'), delta = +tk.getAttribute('data-delta'), total = META.teamSize || 2;
        (TICKET.secs || []).forEach(function (s) { (s.rows || []).forEach(function (r) { if (r.id === tid && r.total) total = r.total; }); });
        STATE.tickets[tid] = Math.min(total, Math.max(0, (STATE.tickets[tid] || 0) + delta));
        saveStore();
        renderNextBar();
        document.getElementById('page-ticket').innerHTML = renderTickets();
      }
    });

    document.getElementById('page-gear').addEventListener('click', function (e) {
      if (e.target.closest('[data-share-sync]')) { shareSyncUrl(); return; }
      var gf = e.target.closest('[data-gf]');
      if (gf) { gearFilter = gf.getAttribute('data-gf'); document.getElementById('page-gear').innerHTML = renderGear(); return; }
      var oo = e.target.closest('[data-open-owner]');
      if (oo) {
        var gid = oo.getAttribute('data-open-owner');
        openOwnerId = (openOwnerId === gid) ? null : gid;
        document.getElementById('page-gear').innerHTML = renderGear();
        return;
      }
      var so = e.target.closest('[data-set-owner]');
      if (so) {
        var pid = so.closest('[data-picker]').getAttribute('data-picker');
        var name = so.getAttribute('data-set-owner');
        if (name) STATE.owners[pid] = name; else delete STATE.owners[pid];
        openOwnerId = null; saveStore();
        document.getElementById('page-gear').innerHTML = renderGear();
        toast(name ? '已指派给 ' + name : '已清除认领人');
        return;
      }
      var tg = e.target.closest('[data-toggle]');
      if (tg) {
        var id = tg.getAttribute('data-toggle');
        STATE.checked[id] = !STATE.checked[id];
        saveStore();
        renderNextBar();
        document.getElementById('page-gear').innerHTML = renderGear();
        return;
      }
      if (e.target.closest('#btn-copy-todo')) {
        var todo = allGearRows().filter(function (r) { return !STATE.checked[r.id]; }).map(function (r) {
          var o = STATE.owners[r.id] ? '（' + STATE.owners[r.id] + '带）' : '';
          return '- ' + r.t + o;
        });
        var title = META.title ? ('【' + META.title + ' 未准备清单】\n') : '【未准备清单】\n';
        copyText(todo.length ? title + todo.join('\n') : '所有行前物资已准备完毕！', '已复制未完成清单');
      }
    });
    document.getElementById('page-gear').addEventListener('keydown', function (e) {
      if (e.key === 'Enter' && e.target.matches('[data-custom-owner]')) {
        var pid = e.target.getAttribute('data-custom-owner'), v = e.target.value.trim();
        if (v) STATE.owners[pid] = v; else delete STATE.owners[pid];
        openOwnerId = null; saveStore();
        document.getElementById('page-gear').innerHTML = renderGear();
        toast(v ? '已指派给 ' + v : '已清除认领人');
      }
    });

    document.getElementById('page-tools').addEventListener('click', function (e) {
      var tt = e.target.closest('[data-tt]');
      if (tt) { toolTab = tt.getAttribute('data-tt'); document.getElementById('page-tools').innerHTML = renderTools(); return; }
      var del = e.target.closest('[data-vdel]');
      if (del) {
        var id = del.getAttribute('data-vdel');
        STATE.vault = STATE.vault.filter(function (v) { return v.id !== id; });
        saveStore(); document.getElementById('page-tools').innerHTML = renderTools();
        toast('已从本机删除'); return;
      }
      if (e.target.closest('#btn-copy-vault')) {
        var txt = STATE.vault.map(function (v) {
          return '[' + (VAULT_TYPES[v.type] || '凭证') + '] ' + v.title + '：' + v.detail + (v.phone ? '（电话 ' + v.phone + '）' : '');
        }).join('\n');
        copyText(txt, '已复制全部凭证'); return;
      }
      var cp = e.target.closest('[data-copy]');
      if (cp) copyText(cp.getAttribute('data-copy'), '已复制凭证');
    });
    document.getElementById('page-tools').addEventListener('submit', function (e) {
      if (e.target.id !== 'vault-form') return;
      e.preventDefault();
      var title = document.getElementById('vf-title').value.trim();
      var detail = document.getElementById('vf-detail').value.trim();
      if (!title || !detail) return;
      STATE.vault.unshift({
        id: 'v_' + Date.now(), type: document.getElementById('vf-type').value,
        title: title, detail: detail, phone: document.getElementById('vf-phone').value.trim()
      });
      saveStore(); document.getElementById('page-tools').innerHTML = renderTools();
      toast('已保存到本机凭证夹');
    });

    document.getElementById('map-days').addEventListener('click', function (e) {
      var b = e.target.closest('.md'); if (!b) return;
      mapDay = b.getAttribute('data-md');
      document.getElementById('map-days').innerHTML = renderMapDays();
      drawMap();
    });
    document.getElementById('map-list').addEventListener('click', function (e) {
      var it = e.target.closest('.ml-item'); if (!it || !mapObj) return;
      var di = +it.getAttribute('data-day'), k = +it.getAttribute('data-k');
      if (mapDay === 'all') { mapDay = String(di); document.getElementById('map-days').innerHTML = renderMapDays(); drawMap(); }
      var list = spreadOverlappingPoints(dayPoints(di)), pt = list[k];
      if (!pt) return;
      mapObj.setView([pt.dLat, pt.dLng], pt.place.zoom || 13, { animate: true });
      mapLayer.getLayers().forEach(function (mm) {
        if (mm.__key === di + '-' + k) { mm.setZIndexOffset(1000); mm.openPopup(); }
      });
      document.getElementById('map').scrollIntoView({ block: 'start', behavior: 'smooth' });
    });

    document.getElementById('sheet-mask').addEventListener('click', closeSheet);
    document.getElementById('sheet').addEventListener('click', function (e) {
      if (e.target.closest('.sheet-x')) { closeSheet(); return; }
      var wxAlt = e.target.closest('[data-wx-alt]');
      if (wxAlt) {
        var di = wxAlt.getAttribute('data-wx-alt');
        STATE.dayPlan[di] = 'alt';
        saveStore();
        closeSheet();
        selectTripDay(String(di), true);
        if (mapBuilt) {
          document.getElementById('map-days').innerHTML = renderMapDays();
          drawMap();
        }
        var altLbl = String((DAYS[di] && DAYS[di].num) || ('D' + di)).replace(/Day\s*/i, 'D');
        toast('已按天气预警切至 ' + altLbl + ' 兜底预案，地图路线已同步');
        return;
      }
      var cp = e.target.closest('[data-copy]');
      if (cp) copyText(cp.getAttribute('data-copy'), '已复制精准地址');
    });
    document.getElementById('page-ticket').addEventListener('scroll', function (e) {
      var gal = e.target;
      if (!gal.classList || !gal.classList.contains('tk-gallery')) return;
      var gid = gal.getAttribute('data-gid'), w = gal.clientWidth || 1;
      var idx = Math.round(gal.scrollLeft / w);
      var cnt = document.querySelector('[data-cnt="' + gid + '"]');
      if (cnt) cnt.textContent = (idx + 1) + ' / ' + gal.children.length;
      var dots = document.querySelector('[data-dots="' + gid + '"]');
      if (dots) Array.prototype.forEach.call(dots.children, function (d, i) { d.classList.toggle('on', i === idx); });
    }, true);

    document.getElementById('lightbox').addEventListener('click', function (e) {
      if (e.target.closest('#lb-prev')) { lbIdx = (lbIdx - 1 + lbItems.length) % lbItems.length; renderLightbox(); return; }
      if (e.target.closest('#lb-next')) { lbIdx = (lbIdx + 1) % lbItems.length; renderLightbox(); return; }
      if (e.target.id === 'lightbox' || e.target.id === 'lb-img') closeLightbox();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        if (sheetOpen) closeSheet();
        if (document.getElementById('lightbox').classList.contains('show')) closeLightbox();
      } else if (document.getElementById('lightbox').classList.contains('show')) {
        if (e.key === 'ArrowLeft') { lbIdx = (lbIdx - 1 + lbItems.length) % lbItems.length; renderLightbox(); }
        else if (e.key === 'ArrowRight') { lbIdx = (lbIdx + 1) % lbItems.length; renderLightbox(); }
      }
    });
    bindSheetDrag();
    loadEditorialSerifFont();
    document.getElementById('to-top').addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });

    var ticking = false;
    window.addEventListener('scroll', function () {
      if (ticking) return; ticking = true;
      requestAnimationFrame(function () { onScroll(); ticking = false; });
    }, { passive: true });
    onScroll();
  }

  if (typeof window !== 'undefined') {
    window.__TRAVEL_ENGINE__ = {
      STATE: STATE,
      IS_INTL: IS_INTL,
      navLabels: navLabels,
      buildEditorialFallbackSvg: buildEditorialFallbackSvg,
      buildNavUrl: buildNavUrl,
      spreadOverlappingPoints: spreadOverlappingPoints,
      encodeSyncState: encodeSyncState,
      decodeSyncState: decodeSyncState,
      applySyncPayload: applySyncPayload,
      renderWeatherData: renderWeatherData,
      openWeatherSheet: openWeatherSheet,
      selectTripDay: selectTripDay,
      dayPoints: dayPoints,
      getActiveDayItems: getActiveDayItems
    };
  }
  if (typeof document !== 'undefined') document.addEventListener('DOMContentLoaded', init);
})();
