/*
 * 青简（com.qingjian.novel）UI 原型交互
 * 无依赖、纯原生 JS：状态机 + 重渲染 + 事件委托
 */
(function () {
  'use strict';

  var D = window.QJ_DATA;
  var app = document.getElementById('app');

  /* ======================================================================
   * 基础工具
   * ==================================================================== */
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function hash(str) {
    var h = 2166136261;
    for (var i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  /* ======================================================================
   * 图标（24x24 线性 SVG）
   * ==================================================================== */
  var ICONS = {
    book: '<path d="M12 6.6C10.4 5.2 8.3 4.5 5.8 4.5H3.5v13.2h2.3c2.5 0 4.6.7 6.2 2.1 1.6-1.4 3.7-2.1 6.2-2.1h2.3V4.5h-2.3c-2.5 0-4.6.7-6.2 2.1Z"/><path d="M12 6.6v13.2"/>',
    library: '<path d="M4.5 5.2h3.2v13.6H4.5zM9.2 3.8h3.2v15H9.2z"/><path d="m13.4 5.4 3.1-.8 3.4 13.3-3.1.8z"/>',
    user: '<circle cx="12" cy="8" r="3.6"/><path d="M5 20c.8-3.6 3.6-5.4 7-5.4s6.2 1.8 7 5.4"/>',
    search: '<circle cx="11" cy="11" r="6.5"/><path d="m20 20-3.9-3.9"/>',
    more: '<circle cx="5.5" cy="12" r="1.2" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.2" fill="currentColor" stroke="none"/><circle cx="18.5" cy="12" r="1.2" fill="currentColor" stroke="none"/>',
    back: '<path d="m15 5-7 7 7 7"/>',
    right: '<path d="m9 5 7 7-7 7"/>',
    down: '<path d="m5 9 7 7 7-7"/>',
    up: '<path d="m5 15 7-7 7 7"/>',
    settings: '<path d="M4 6h8M17 6h3M4 12h2M11 12h9M4 18h6M15 18h5"/><circle cx="15" cy="6" r="2"/><circle cx="8.5" cy="12" r="2"/><circle cx="12.5" cy="18" r="2"/>',
    bookmark: '<path d="M6.5 4.5h11a1 1 0 0 1 1 1V21l-6.5-3.9L5.5 21V5.5a1 1 0 0 1 1-1Z"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.4V12l3.1 2"/>',
    layers: '<path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m3 13 9 5 9-5"/><path d="m3 17 9 5 9-5" opacity=".4"/>',
    tag: '<path d="M3.5 12.2V5a1.5 1.5 0 0 1 1.5-1.5h7.2l8.3 8.3a1.5 1.5 0 0 1 0 2.1l-6.1 6.1a1.5 1.5 0 0 1-2.1 0Z"/><circle cx="8" cy="8" r="1.3"/>',
    backup: '<path d="M12 4v11m0 0 4-4m-4 4-4-4"/><path d="M4 17v2.2a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1V17"/>',
    clean: '<path d="M4 7h16M9 7V4h6v3M6.5 7l1 12.4a1 1 0 0 0 1 .9h7a1 1 0 0 0 1-.9L17.5 7"/><path d="M10 11v5M14 11v5"/>',
    moon: '<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5Z"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.6V5M12 19v2.4M4.4 4.4 6.1 6.1M17.9 17.9l1.7 1.7M2.6 12H5M19 12h2.4M4.4 19.6 6.1 17.9M17.9 6.1l1.7-1.7"/>',
    share: '<circle cx="6" cy="12" r="2.4"/><circle cx="17" cy="6" r="2.4"/><circle cx="17" cy="18" r="2.4"/><path d="m8.1 10.9 6.8-3.7M8.1 13.1l6.8 3.7"/>',
    refresh: '<path d="M20 11a8 8 0 0 0-14.7-3.6M4 4v4h4"/><path d="M4 13a8 8 0 0 0 14.7 3.6M20 20v-4h-4"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    close: '<path d="m6 6 12 12M18 6 6 18"/>',
    check: '<path d="m5 12.5 4.2 4.2L19 7"/>',
    headphones: '<path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="3" y="13.5" width="4" height="6.5" rx="1.5"/><rect x="17" y="13.5" width="4" height="6.5" rx="1.5"/>',
    text: '<path d="M4 6h10M9 6v13M5.5 19h7M14.5 11H21M17.8 11v8M15.8 19h4"/>',
    toc: '<path d="M8.5 6H21M8.5 12H21M8.5 18H21"/><circle cx="4.2" cy="6" r="1" fill="currentColor" stroke="none"/><circle cx="4.2" cy="12" r="1" fill="currentColor" stroke="none"/><circle cx="4.2" cy="18" r="1" fill="currentColor" stroke="none"/>',
    play: '<path d="M8.5 5.5v13l10.5-6.5-10.5-6.5Z"/>',
    pause: '<path d="M8.5 6v12M15.5 6v12"/>',
    file: '<path d="M7 3h7l4 4v14H7z"/><path d="M14 3v4h4M10 12h5M10 16h5"/>',
    clip: '<rect x="6" y="4.5" width="12" height="16" rx="1.8"/><path d="M9.5 4.5V3h5v1.5M9 10h6M9 14h6"/>',
    qr: '<rect x="4" y="4" width="6" height="6" rx="1"/><rect x="14" y="4" width="6" height="6" rx="1"/><rect x="4" y="14" width="6" height="6" rx="1"/><path d="M14 14h2v2h-2zM18 18h2v2h-2zM14 20h2M20 14v2"/>',
    edit: '<path d="M4 20h4l10.5-10.5a2.1 2.1 0 0 0 0-3L17 5a2.1 2.1 0 0 0-3 0L3.5 15.5V20Z"/><path d="m14 6 4 4"/>',
    drag: '<path d="M5 8h14M5 12h14M5 16h14"/>',
    grid: '<rect x="4" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5"/>',
    signal: '<path d="M4 18v-3M9 18v-6M14 18V9M19 18V5"/>',
    wifi: '<path d="M3.5 9.2a12.5 12.5 0 0 1 17 0M6.5 12.6a8 8 0 0 1 11 0M9.6 16a4 4 0 0 1 4.8 0"/><circle cx="12" cy="19" r=".9" fill="currentColor" stroke="none"/>',
    battery: '<rect x="3.5" y="8" width="15" height="8" rx="2"/><path d="M21 11v2"/><rect x="5.5" y="10" width="9" height="4" rx="1" fill="currentColor" stroke="none"/>'
  };

  function icon(name, size, extra) {
    var s = size || 22;
    return '<svg class="icon ' + (extra || '') + '" width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICONS[name] || '') + '</svg>';
  }

  /* ======================================================================
   * 品牌 / 插画 SVG
   * ==================================================================== */
  function logoSVG() {
    return '<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
      '<rect width="200" height="200" rx="44" fill="#F7F1E2"/>' +
      '<circle cx="100" cy="76" r="70" fill="none" stroke="#E6DBC5" stroke-width="1.4"/>' +
      '<circle cx="100" cy="76" r="61" fill="#EFE6D2"/>' +
      '<g fill="none" stroke="#2B1E16" stroke-width="6.4" stroke-linecap="round" stroke-linejoin="round">' +
      '<path d="M100 57C93 50 82 47 68 47H64V98H68C82 98 93 101 100 109"/>' +
      '<path d="M100 57C107 50 118 47 132 47H136V98H132C118 98 107 101 100 109"/>' +
      '<path d="M100 57V114"/>' +
      '</g>' +
      '<text x="100" y="158" text-anchor="middle" font-family="\'Songti SC\',\'STSong\',\'SimSun\',\'Noto Serif SC\',serif" font-size="38" font-weight="700" letter-spacing="5" fill="#2B1E16">青简</text>' +
      '<text x="100" y="180" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="8.5" letter-spacing="2.6" fill="#B3A892">QINGJIAN READER</text>' +
      '</svg>';
  }

  function homeArt() {
    return '<svg class="home-art" viewBox="0 0 390 168" preserveAspectRatio="xMidYMax slice" aria-hidden="true">' +
      '<circle cx="314" cy="52" r="27" fill="#E8D3A4" opacity=".55"/>' +
      '<circle cx="314" cy="52" r="42" fill="none" stroke="#DCC696" stroke-width="1" opacity=".4"/>' +
      '<path d="M0 122 C36 100 62 114 94 94 C124 75 150 106 186 88 C220 71 250 102 286 86 C322 71 356 98 390 84 L390 168 L0 168 Z" fill="#E4D5B7" opacity=".6"/>' +
      '<path d="M0 140 C40 122 72 134 106 118 C140 102 172 128 210 114 C248 100 280 124 318 110 C348 99 372 114 390 106 L390 168 L0 168 Z" fill="#DAC7A4" opacity=".52"/>' +
      '<path d="M0 154 C44 142 84 150 126 138 C170 126 208 146 250 136 C292 126 330 142 390 130 L390 168 L0 168 Z" fill="#CDB68D" opacity=".42"/>' +
      '<path d="M132 52q4-4 8 0M140 52q4-4 8 0M154 45q3-3 6 0M160 45q3-3 6 0" fill="none" stroke="#AE9468" stroke-width="1.3" stroke-linecap="round" opacity=".65"/>' +
      '</svg>';
  }

  function shelfEmptyArt() {
    return '<svg class="empty-art" viewBox="0 0 170 140" aria-hidden="true">' +
      '<ellipse cx="85" cy="122" rx="56" ry="9" fill="#E7DFD0" opacity=".6"/>' +
      '<circle cx="85" cy="66" r="48" fill="#F1E7D2"/>' +
      '<circle cx="85" cy="66" r="36" fill="none" stroke="#E4D5B7" stroke-width="1.2"/>' +
      '<g fill="none" stroke="#B08D48" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">' +
      '<path d="M85 55c-7-6-17-8-28-8h-4v34h4c11 0 21 2 28 8 7-6 17-8 28-8h4V47h-4c-11 0-21 2-28 8Z"/>' +
      '<path d="M85 55v35"/></g>' +
      '<circle cx="118" cy="98" r="14" fill="#C9A962"/>' +
      '<path d="M118 91v14M111 98h14" stroke="#FFF" stroke-width="2.4" stroke-linecap="round"/>' +
      '</svg>';
  }

  function searchEmptyArt() {
    return '<svg class="art" viewBox="0 0 170 140" aria-hidden="true">' +
      '<ellipse cx="85" cy="122" rx="54" ry="9" fill="#E7DFD0" opacity=".55"/>' +
      '<circle cx="78" cy="64" r="42" fill="#F1E7D2"/>' +
      '<g fill="none" stroke="#B08D48" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round">' +
      '<circle cx="76" cy="62" r="24"/>' +
      '<path d="m94 80 22 22"/>' +
      '<path d="M66 56c5-4 10-4 15 0M66 66h20"/></g>' +
      '<circle cx="122" cy="38" r="6" fill="#C9A962" opacity=".5"/>' +
      '</svg>';
  }

  function emptySearchArt() {
    return searchEmptyArt();
  }

  /* ======================================================================
   * 数据与派生
   * ==================================================================== */
  var bookMap = {};
  D.books.forEach(function (b) { bookMap[b.id] = b; });
  var SEED_SHELF = [
    { bookId: 'b02', sourceId: 's01', chapter: 10, page: 0 },
    { bookId: 'b09', sourceId: 's04', chapter: 3, page: 0 }
  ];

  var RTHEMES = [
    { id: 'default', name: '默认', dot: '#F9F9F9' },
    { id: 'parchment', name: '羊皮纸', dot: '#E9D9C9' },
    { id: 'green', name: '护眼', dot: '#E3EFCB' },
    { id: 'pink', name: '浅粉', dot: '#FEE5DE' },
    { id: 'night', name: '夜间', dot: '#181818' }
  ];

  function chapterTitle(n) {
    var t = D.chapterTitles[(n - 1) % D.chapterTitles.length];
    return '第' + n + '章 ' + t;
  }

  function paragraphs(bookId, chapter) {
    var h = hash(bookId + ':' + chapter) % D.prose.length;
    var out = [];
    for (var i = 0; i < 12; i++) {
      var a = D.prose[(h + i * 3) % D.prose.length];
      var b = D.prose[(h + i * 5 + 4) % D.prose.length];
      var c = D.prose[(h + i * 7 + 9) % D.prose.length];
      out.push(a + b + c);
    }
    return out;
  }

  function getChapterPages(bookId, chapter, fontSize, lineHeight) {
    var pars = paragraphs(bookId, chapter);
    var charsPerLine = Math.max(10, Math.floor(342 / fontSize));
    var linesPerPage = Math.max(7, Math.floor(680 / (fontSize * lineHeight)));
    var avgLinesPerPara = Math.ceil(78 / charsPerLine) + 1;
    var perPage = Math.max(1, Math.min(6, Math.floor(linesPerPage / avgLinesPerPara)));
    var pages = [];
    for (var i = 0; i < pars.length; i += perPage) pages.push(pars.slice(i, i + perPage));
    return pages;
  }

  /* ---------- 封面（动态 SVG） ---------- */
  var COVER_PALETTES = [
    { a: '#F1E8D4', b: '#D9C49B', ink: '#2B241B', accent: '#9E7B3C' },
    { a: '#E9DCC7', b: '#C9AE82', ink: '#3A2A1C', accent: '#8F6A36' },
    { a: '#22324A', b: '#0D1725', ink: '#EAF0F7', accent: '#C9A962' },
    { a: '#5C2C2C', b: '#2A1111', ink: '#F6E3D2', accent: '#E0A96D' },
    { a: '#3F5246', b: '#1A2620', ink: '#EDE8D8', accent: '#C9A962' },
    { a: '#3B4D5C', b: '#1B2833', ink: '#EBF1F4', accent: '#C9A962' },
    { a: '#4A3B5C', b: '#221A2C', ink: '#F0E8F7', accent: '#C9A962' },
    { a: '#1F1F22', b: '#0C0C0E', ink: '#EDE6D6', accent: '#C9A962' }
  ];
  var coverCache = {};

  function wrapTitle(t, per, maxLines) {
    var clean = String(t).replace(/\s+/g, '');
    var lines = [];
    for (var i = 0; i < clean.length && lines.length < maxLines; i += per) {
      var seg = clean.slice(i, i + per);
      if (lines.length === maxLines - 1 && i + per < clean.length) seg = clean.slice(i, i + per - 1) + '…';
      lines.push(seg);
    }
    return lines;
  }

  function coverURI(book) {
    if (coverCache[book.id]) return coverCache[book.id];
    var p = COVER_PALETTES[book.cover % COVER_PALETTES.length];
    var lines = wrapTitle(book.title, 4, 3);
    var first = book.title.replace(/[，。！？、\s“”"'’]/g, '').charAt(0) || '书';
    var fs = lines.length >= 3 ? 30 : 34;
    var startY = lines.length >= 3 ? 84 : 102;
    var titleSvg = lines.map(function (ln, i) {
      return '<text x="34" y="' + (startY + i * (fs + 10)) + '" font-family="\'Songti SC\',\'STSong\',\'SimSun\',\'Noto Serif SC\',serif" font-size="' + fs + '" font-weight="700" fill="' + p.ink + '" letter-spacing="1">' + esc(ln) + '</text>';
    }).join('');
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 320">' +
      '<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + p.a + '"/><stop offset="1" stop-color="' + p.b + '"/></linearGradient></defs>' +
      '<rect width="240" height="320" fill="url(#g)"/>' +
      '<circle cx="206" cy="42" r="74" fill="' + p.accent + '" opacity=".12"/>' +
      '<text x="176" y="306" font-family="\'Songti SC\',\'STSong\',\'SimSun\',serif" font-size="170" fill="' + p.accent + '" opacity=".11">' + esc(first) + '</text>' +
      '<rect x="14" y="14" width="212" height="292" rx="6" fill="none" stroke="' + p.accent + '" stroke-width="1" opacity=".45"/>' +
      '<line x1="34" y1="' + (startY - 34) + '" x2="64" y2="' + (startY - 34) + '" stroke="' + p.accent + '" stroke-width="2.5" opacity=".9"/>' +
      '<text x="34" y="44" font-family="\'Songti SC\',\'STSong\',\'SimSun\',serif" font-size="13" letter-spacing="3" fill="' + p.accent + '">青简</text>' +
      titleSvg +
      '<text x="34" y="286" font-family="\'Songti SC\',\'STSong\',\'SimSun\',serif" font-size="15" fill="' + p.ink + '" opacity=".8">' + esc(book.author) + '</text>' +
      '<text x="34" y="304" font-family="Arial, Helvetica, sans-serif" font-size="8" letter-spacing="2" fill="' + p.accent + '" opacity=".8">QINGJIAN</text>' +
      '</svg>';
    var uri = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg).replace(/'/g, '%27');
    coverCache[book.id] = uri;
    return uri;
  }

  /* ======================================================================
   * 状态
   * ==================================================================== */
  var state = {
    screen: 'splash',
    stack: [],
    theme: 'light',

    gender: 'male',
    chip: '全部',
    batch: 0,

    shelf: SEED_SHELF.map(function (e) { return { bookId: e.bookId, sourceId: e.sourceId, chapter: e.chapter, page: e.page }; }),
    shelfLayout: 'grid',

    bookmarks: [
      { id: 'bm1', bookId: 'b02', chapter: 10, excerpt: '星海辽阔，他想守住的东西却很简单。', time: '今天 09:20' }
    ],
    stats: { todayMin: 12, totalMin: 126 },
    records: [
      { bookId: 'b02', chapter: 10, minutes: 32, time: '今天 09:12' },
      { bookId: 'b09', chapter: 3, minutes: 18, time: '昨天 22:40' }
    ],

    searchInput: '',
    searchQuery: '',
    searchScope: 'all',
    searchHistory: ['间客', '宠妃天下', '玄幻'],
    searching: false,
    results: [],
    searchFor: 'query',
    searchTarget: null,

    detail: { bookId: 'b02', sourceId: 's01' },
    introExpanded: false,

    reader: {
      bookId: 'b02', sourceId: 's01', chapter: 10, page: 0,
      menuOpen: false, tts: false, ttsPaused: false,
      fontSize: 19, lineHeight: 1.8, paraSpacing: 0.9,
      font: 'system', pageMode: 'cover', rtheme: 'default', brightness: 88
    },
    _resetReaderScroll: false,

    tocBookId: null,
    tocTab: 'toc',

    sourceTab: 'local',
    sourceQuery: '',
    selectedSources: [],
    sources: D.sources.map(function (s) { return { id: s.id, name: s.name, url: s.url, enabled: s.enabled, status: 'ok' }; }),
    detected: false,

    rssTab: 'sources',
    replaceRules: D.replaceRules.map(function (r) { return { id: r.id, name: r.name, pattern: r.pattern, replacement: r.replacement, scope: r.scope, enabled: r.enabled }; }),

    backupTime: '今天 09:12',
    overlay: null
  };

  /* ======================================================================
   * 查询辅助
   * ==================================================================== */
  function findSource(id) {
    for (var i = 0; i < state.sources.length; i++) if (state.sources[i].id === id) return state.sources[i];
    return state.sources[0];
  }
  function shelfEntry(bookId) {
    for (var i = 0; i < state.shelf.length; i++) if (state.shelf[i].bookId === bookId) return state.shelf[i];
    return null;
  }
  function persistReading() {
    var r = state.reader;
    var e = shelfEntry(r.bookId);
    if (!e) {
      e = { bookId: r.bookId, sourceId: r.sourceId, chapter: r.chapter, page: r.page };
      state.shelf.unshift(e);
    }
    e.chapter = r.chapter;
    e.page = r.page;
    e.sourceId = r.sourceId;
  }
  function touchReading(min) {
    if (!min) return;
    state.stats.todayMin += min;
    state.stats.totalMin += min;
    var r = state.reader;
    var rec = null;
    for (var i = 0; i < state.records.length; i++) if (state.records[i].bookId === r.bookId) { rec = state.records[i]; break; }
    if (rec) { rec.chapter = r.chapter; rec.minutes += min; rec.time = '刚刚'; }
    else state.records.unshift({ bookId: r.bookId, chapter: r.chapter, minutes: min, time: '刚刚' });
  }

  /* ======================================================================
   * Toast
   * ==================================================================== */
  var toastHost = null;
  function showToast(text) {
    if (!toastHost) {
      toastHost = document.getElementById('toast-host');
      if (!toastHost) return;
    }
    var el = document.createElement('div');
    el.className = 'toast';
    el.textContent = text;
    toastHost.appendChild(el);
    setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 2100);
  }

  /* ======================================================================
   * 通用片段
   * ==================================================================== */
  function statusBar(light) {
    return '<div class="statusbar' + (light ? ' is-light' : '') + '">' +
      '<span class="sb-time">9:41</span>' +
      '<span class="sb-cam"></span>' +
      '<span class="sb-icons">' + icon('signal', 15) + icon('wifi', 15) + icon('battery', 21) + '</span>' +
      '</div>';
  }

  function tabbar(active) {
    var items = [
      ['home', '书城', 'book'],
      ['shelf', '书架', 'library'],
      ['my', '我的', 'user']
    ];
    return '<nav class="tabbar" aria-label="主导航">' + items.map(function (it) {
      return '<button class="' + (active === it[0] ? 'on' : '') + '" data-action="tab" data-tab="' + it[0] + '" aria-label="' + it[1] + '">' + icon(it[2], 22) + '<span>' + it[1] + '</span></button>';
    }).join('') + '</nav>';
  }

  function subbar(title, right, opts) {
    opts = opts || {};
    return '<header class="subbar">' +
      '<div class="left"><button class="icon-btn" data-action="' + (opts.backAction || 'back') + '" aria-label="返回">' + icon('back', 24) + '</button></div>' +
      '<h1 class="subbar-title">' + esc(title) + '</h1>' +
      '<div class="right">' + (right || '') + '</div>' +
      '</header>';
  }

  function switchHTML(on, action, extra) {
    return '<button class="switch' + (on ? ' on' : '') + '" role="switch" aria-checked="' + (on ? 'true' : 'false') + '" data-action="' + action + '" ' + (extra || '') + ' aria-label="开关"></button>';
  }

  function chev(size) { return '<span class="chev">' + icon('right', size || 17) + '</span>'; }

  /* ======================================================================
   * 屏幕：启动页
   * ==================================================================== */
  function renderSplash() {
    return '<div class="screen splash" style="animation:none">' +
      statusBar(false) +
      '<div class="splash-logo">' + logoSVG() + '</div>' +
      '<div class="splash-foot">纯 净 阅 读 · 本 地 优 先</div>' +
      '</div>';
  }

  /* ======================================================================
   * 屏幕：书城（首页）
   * ==================================================================== */
  function visibleHomeBooks() {
    var g = state.gender;
    var list = D.books.filter(function (b) { return b.gender === g; });
    if (state.chip !== '全部') {
      var c = state.chip;
      list = list.filter(function (b) {
        return b.kind.indexOf(c) >= 0 || b.title.indexOf(c) >= 0 || b.tags.indexOf(c) >= 0;
      });
    }
    if (!list.length) return [];
    var rot = (state.batch * 2) % list.length;
    return list.slice(rot).concat(list.slice(0, rot));
  }

  function bookCardHTML(b) {
    return '<button class="book-card" data-action="card-search" data-book="' + b.id + '">' +
      '<span class="cover" style="background-image:url(\'' + coverURI(b) + '\')"></span>' +
      '<span class="b-title">' + esc(b.title) + '</span>' +
      '<span class="b-tags">' + icon('tag', 11) + ' 标签：' + esc(b.tags.slice(0, 3).join('，')) + '</span>' +
      '<span class="b-reads">' + esc(b.reads) + '</span>' +
      '</button>';
  }

  function hBookHTML(b) {
    return '<button class="h-book" data-action="card-search" data-book="' + b.id + '">' +
      '<span class="cover" style="background-image:url(\'' + coverURI(b) + '\')"></span>' +
      '<span class="t">' + esc(b.title) + '</span>' +
      '<span class="a">' + esc(b.author) + '</span>' +
      '</button>';
  }

  function renderHome() {
    var g = state.gender;
    var gBooks = D.books.filter(function (b) { return b.gender === g; });
    var gridBooks = visibleHomeBooks().slice(0, 6);
    var chips = D.chips[g];
    var hot = gBooks.slice(0, 6);
    var must = gBooks.slice(2, 8);
    return '<div class="screen home">' +
      '<div class="home-top">' +
      homeArt() +
      statusBar(false) +
      '<div class="home-appbar">' +
      '<div class="tagline">一卷书香，慢渡时光</div>' +
      '<div class="seg" role="tablist" aria-label="频道">' +
      '<button class="' + (g === 'male' ? 'on' : '') + '" role="tab" aria-selected="' + (g === 'male') + '" data-action="gender" data-gender="male">男频</button>' +
      '<button class="' + (g === 'female' ? 'on' : '') + '" role="tab" aria-selected="' + (g === 'female') + '" data-action="gender" data-gender="female">女频</button>' +
      '</div>' +
      '</div>' +
      '<div class="home-search-row">' +
      '<button class="search-box" data-action="go-search" aria-label="搜索">' + icon('search', 18) + '<span>搜索书名、作者</span></button>' +
      '</div>' +
      '</div>' +
      '<div class="home-scroll" data-scroll="home">' +
      '<div class="chips" data-scroll="homeChips">' +
      chips.map(function (c) {
        return '<button class="chip' + (state.chip === c ? ' on' : '') + '" data-action="chip" data-chip="' + esc(c) + '">' + esc(c) + '</button>';
      }).join('') +
      '</div>' +
      '<section class="panel-card">' +
      (gridBooks.length
        ? '<div class="book-grid">' + gridBooks.map(bookCardHTML).join('') + '</div>'
        : '<div class="grid-empty">没有找到「' + esc(state.chip) + '」相关的书籍，换个标签或换一批试试</div>') +
      '<button class="change-batch" data-action="shuffle">' + icon('refresh', 14) + '<span>换一批</span></button>' +
      '</section>' +
      '<section class="panel-card">' +
      '<div class="section-head"><h2>热门推荐</h2><button class="more" data-action="toast" data-text="可在搜索页查找更多好书">更多' + icon('right', 13) + '</button></div>' +
      '<div class="h-scroll">' + hot.map(hBookHTML).join('') + '</div>' +
      '</section>' +
      '<section class="panel-card">' +
      '<div class="section-head"><h2>必读好书</h2><button class="more" data-action="toast" data-text="可在搜索页查找更多好书">更多' + icon('right', 13) + '</button></div>' +
      '<div class="h-scroll">' + must.map(hBookHTML).join('') + '</div>' +
      '</section>' +
      '</div>' +
      tabbar('home') +
      '</div>';
  }

  /* ======================================================================
   * 屏幕：书架
   * ==================================================================== */
  function renderShelfEmpty() {
    return '<div class="empty">' +
      shelfEmptyArt() +
      '<div class="empty-title">书架还是空的</div>' +
      '<div class="empty-desc">去书城挑一本喜欢的书，<br>或导入本地 TXT / EPUB 文件</div>' +
      '<button class="empty-btn" data-action="tab" data-tab="home">去添加书籍</button>' +
      '</div>';
  }

  function renderShelfItems(entries) {
    if (state.shelfLayout === 'list') {
      return entries.map(function (e) {
        var b = bookMap[e.bookId];
        var pct = Math.round(e.chapter / D.chapterCount * 100);
        return '<button class="shelf-item" data-action="open-reader" data-book="' + b.id + '" data-chapter="' + e.chapter + '" data-source="' + e.sourceId + '">' +
          '<span class="cover-wrap"><span class="cover" style="background-image:url(\'' + coverURI(b) + '\')"></span><span class="progress" style="width:' + pct + '%"></span></span>' +
          '<span class="shelf-info">' +
          '<span class="t">' + esc(b.title) + '</span>' +
          '<span class="p">' + esc(b.author) + ' · 已读 ' + pct + '%</span>' +
          '<span class="shelf-last">读到：' + esc(chapterTitle(e.chapter)) + '</span>' +
          '</span>' +
          '</button>';
      }).join('');
    }
    return '<div class="shelf-grid">' + entries.map(function (e) {
      var b = bookMap[e.bookId];
      var pct = Math.round(e.chapter / D.chapterCount * 100);
      return '<button class="shelf-item" data-action="open-reader" data-book="' + b.id + '" data-chapter="' + e.chapter + '" data-source="' + e.sourceId + '">' +
        '<span class="cover-wrap"><span class="cover" style="background-image:url(\'' + coverURI(b) + '\')"></span><span class="progress" style="width:' + pct + '%"></span></span>' +
        '<span class="t">' + esc(b.title) + '</span>' +
        '<span class="p">已读 ' + pct + '%</span>' +
        '</button>';
    }).join('') + '</div>';
  }

  function renderShelf() {
    var entries = state.shelf;
    return '<div class="screen shelf">' +
      statusBar(false) +
      '<header class="shelf-top">' +
      '<div class="shelf-stat">今日已读 <b>' + state.stats.todayMin + '</b> 分钟<span class="total">累计 ' + state.stats.totalMin + ' 分钟</span></div>' +
      '<div class="shelf-actions">' +
      '<button class="icon-btn" data-action="go-search" aria-label="搜索">' + icon('search', 22) + '</button>' +
      '<button class="icon-btn" data-action="open-overlay" data-name="shelfMenu" aria-label="更多">' + icon('more', 22) + '</button>' +
      '</div>' +
      '</header>' +
      '<div class="shelf-body' + (state.shelfLayout === 'list' ? ' list' : '') + '" data-scroll="shelf">' +
      (entries.length ? renderShelfItems(entries) : renderShelfEmpty()) +
      '</div>' +
      tabbar('shelf') +
      '</div>';
  }

  /* ======================================================================
   * 屏幕：我的
   * ==================================================================== */
  function renderMy() {
    return '<div class="screen my">' +
      statusBar(false) +
      '<div class="my-scroll" data-scroll="my">' +
      '<header class="my-head">' +
      '<div class="my-brand">' +
      '<div class="logo-badge">' + logoSVG() + '</div>' +
      '<div><div class="my-name">青简</div><div class="my-sub">QINGJIAN READER</div></div>' +
      '</div>' +
      '<button class="icon-btn" data-action="go" data-to="settings" aria-label="设置">' + icon('settings', 22) + '</button>' +
      '</header>' +
      '<section class="my-quick">' +
      '<button class="quick-item" data-action="go" data-to="bookmarks"><span class="q-icon">' + icon('bookmark', 20) + '</span><span>我的书签</span></button>' +
      '<button class="quick-item" data-action="go" data-to="records"><span class="q-icon">' + icon('clock', 20) + '</span><span>阅读记录</span></button>' +
      '<button class="quick-item" data-action="go" data-to="sources"><span class="q-icon">' + icon('layers', 20) + '</span><span>我的书源</span></button>' +
      '</section>' +
      '<section class="my-list">' +
      '<button class="list-row" data-action="open-overlay" data-name="backup"><span class="row-label">数据备份</span>' + chev() + '</button>' +
      '<button class="list-row" data-action="open-overlay" data-name="clearCache"><span class="row-label">清理缓存</span><span class="row-value">23.4 MB</span>' + chev() + '</button>' +
      '<div class="list-row"><span class="row-label">深色模式</span>' + switchHTML(state.theme === 'dark', 'toggle-theme') + '</div>' +
      '</section>' +
      '<section class="my-list">' +
      '<button class="list-row" data-action="toast" data-text="分享链接已复制：qingjian.app"><span class="row-label">分享软件</span>' + chev() + '</button>' +
      '</section>' +
      '</div>' +
      tabbar('my') +
      '</div>';
  }

  /* ======================================================================
   * 屏幕：搜索
   * ==================================================================== */
  function renderSearch() {
    var hist = state.searchHistory;
    var hot = D.hotSearch;
    return '<div class="screen sub search">' +
      statusBar(false) +
      '<header class="search-head">' +
      '<button class="icon-btn" data-action="back" aria-label="返回">' + icon('back', 24) + '</button>' +
      '<div class="search-field">' + icon('search', 18) +
      '<input type="text" value="' + esc(state.searchInput) + '" placeholder="搜索书名、作者" data-input="search" data-focus="searchInput" autocomplete="off" spellcheck="false">' +
      (state.searchInput ? '<button class="search-clear" data-action="clear-search" aria-label="清空">' + icon('close', 15) + '</button>' : '') +
      '</div>' +
      '<button class="search-submit" data-action="submit-search">搜索</button>' +
      '</header>' +
      '<div class="search-body" data-scroll="search">' +
      '<div class="sec-title"><span>搜索历史</span>' + (hist.length ? '<button class="link" data-action="clear-history">清空</button>' : '') + '</div>' +
      (hist.length
        ? '<div class="tag-cloud">' + hist.map(function (w) { return '<button class="tag-chip" data-action="pick-word" data-word="' + esc(w) + '">' + esc(w) + '</button>'; }).join('') + '</div>'
        : '<div class="search-tip" style="margin-top:0">暂无搜索历史</div>') +
      '<div class="sec-title"><span>热门搜索</span></div>' +
      '<div class="hot-grid">' +
      hot.map(function (w, i) {
        return '<button class="hot-item' + (i < 3 ? ' top' : '') + '" data-action="pick-word" data-word="' + esc(w) + '"><span class="hot-rank">' + (i + 1 < 10 ? '0' : '') + (i + 1) + '</span><span class="hot-word">' + esc(w) + '</span></button>';
      }).join('') +
      '</div>' +
      '<div class="search-scope">' +
      '<span style="font-size:12.5px;color:var(--text-3)">搜索范围</span>' +
      '<button class="scope-chip' + (state.searchScope === 'all' ? ' on' : '') + '" data-action="search-scope" data-scope="all">全部书源</button>' +
      '<button class="scope-chip' + (state.searchScope === 'shelf' ? ' on' : '') + '" data-action="search-scope" data-scope="shelf">仅书架</button>' +
      '</div>' +
      '<p class="search-tip">青简会在已启用的书源中搜索；书源可在「我的 → 我的书源」中随时启用、禁用或删除。</p>' +
      '</div>' +
      '</div>';
  }

  /* ======================================================================
   * 屏幕：搜索结果
   * ==================================================================== */
  function enabledSources() {
    return state.sources.filter(function (s) { return s.enabled && s.status !== 'invalid'; });
  }

  function computeResults(query, targetId) {
    var pool = enabledSources();
    if (!pool.length) return [];
    function pick(bookId, n, offset) {
      var b = bookMap[bookId];
      if (!b) return [];
      var out = [];
      for (var i = 0; i < Math.min(n, pool.length); i++) {
        var s = pool[(i + offset) % pool.length];
        out.push({ key: bookId + '-' + s.id, bookId: bookId, sourceId: s.id, latest: chapterTitle(D.chapterCount) });
      }
      return out;
    }
    if (targetId && bookMap[targetId]) return pick(targetId, 3, 0);
    var q = String(query || '').trim().toLowerCase();
    if (!q) return [];
    function matches(b) {
      return b.title.toLowerCase().indexOf(q) >= 0 ||
        b.author.toLowerCase().indexOf(q) >= 0 ||
        b.kind.toLowerCase().indexOf(q) >= 0 ||
        b.tags.some(function (t) { return t.toLowerCase().indexOf(q) >= 0; });
    }
    if (state.searchScope === 'shelf') {
      var ids = state.shelf.map(function (e) { return e.bookId; }).filter(function (id) { return bookMap[id] && matches(bookMap[id]); });
      return ids.reduce(function (acc, id, idx) { return acc.concat(pick(id, 2, idx)); }, []);
    }
    var found = D.books.filter(matches).slice(0, 3);
    return found.reduce(function (acc, b, idx) { return acc.concat(pick(b.id, idx === 0 ? 3 : 2, idx)); }, []);
  }

  function resultItemHTML(r) {
    var b = bookMap[r.bookId];
    var s = findSource(r.sourceId);
    if (!b || !s) return '';
    var inShelf = !!shelfEntry(b.id);
    return '<div class="result-item" role="button" tabindex="0" data-action="open-detail" data-book="' + b.id + '" data-source="' + s.id + '">' +
      '<span class="result-cover" style="background-image:url(\'' + coverURI(b) + '\')"></span>' +
      '<div class="result-info">' +
      '<div class="result-title">' + esc(b.title) + '</div>' +
      '<div class="result-author">' + esc(b.author) + ' · ' + esc(b.kind) + ' · ' + esc(b.status) + '</div>' +
      '<div class="result-meta"><span class="source-tag">' + esc(s.name) + '</span><span class="result-latest">' + esc(r.latest) + '</span></div>' +
      '<div class="result-intro">' + esc(b.desc) + '</div>' +
      '</div>' +
      '<button class="result-add' + (inShelf ? ' on' : '') + '" data-action="toggle-shelf" data-book="' + b.id + '" data-source="' + s.id + '">' + (inShelf ? '已在书架' : '加入书架') + '</button>' +
      '</div>';
  }

  function renderResults() {
    var body;
    if (state.searching) {
      body = '<div class="search-progress">' +
        '<span>正在搜索 654 / 1744 个书源…</span>' +
        '<div class="track"><div class="bar"></div></div>' +
        '</div>' +
        '<div class="result-list">' +
        [1, 2, 3].map(function () {
          return '<div class="result-item" style="opacity:.55">' +
            '<span class="result-cover" style="background:var(--chip-bg)"></span>' +
            '<div class="result-info">' +
            '<div style="height:14px;width:56%;border-radius:4px;background:var(--chip-bg);margin-bottom:9px"></div>' +
            '<div style="height:11px;width:40%;border-radius:4px;background:var(--chip-bg);margin-bottom:9px"></div>' +
            '<div style="height:11px;width:72%;border-radius:4px;background:var(--chip-bg)"></div>' +
            '</div></div>';
        }).join('') +
        '</div>';
    } else if (state.results.length) {
      body = '<div class="search-progress" style="padding-bottom:8px"><span>已搜索 654 个书源，找到 ' + state.results.length + ' 个结果</span></div>' +
        '<div class="result-list" data-scroll="results">' + state.results.map(resultItemHTML).join('') + '</div>';
    } else {
      var q = state.searchQuery || '';
      body = '<div class="result-empty">' + emptySearchArt() +
        '<div class="t">暂无此书籍</div>' +
        '<div class="d">没有在已启用的书源中找到「' + esc(q) + '」。可以尝试其他关键词，或到书源管理中启用更多书源。</div>' +
        '<button class="btn" data-action="search-retry">立即搜索</button>' +
        '</div>';
    }
    return '<div class="screen sub results">' +
      statusBar(false) +
      subbar('搜索结果', '') +
      body +
      '</div>';
  }

  /* ======================================================================
   * 屏幕：书籍详情
   * ==================================================================== */
  function renderDetail() {
    var d = state.detail || { bookId: 'b02', sourceId: 's01' };
    var b = bookMap[d.bookId] || bookMap.b02;
    var src = findSource(d.sourceId);
    var entry = shelfEntry(b.id);
    var inShelf = !!entry;
    var ch = entry ? entry.chapter : 1;
    var cover = coverURI(b);
    return '<div class="screen sub detail">' +
      '<div class="detail-hero">' +
      '<div class="detail-bg" style="background-image:url(\'' + cover + '\')"></div>' +
      '<div class="detail-shade"></div>' +
      statusBar(true) +
      '<div class="detail-top">' +
      '<button class="icon-btn" data-action="back" aria-label="返回">' + icon('back', 24) + '</button>' +
      '<div class="t">书籍详情</div>' +
      '<button class="icon-btn" data-action="toast" data-text="已复制分享链接" aria-label="分享">' + icon('share', 20) + '</button>' +
      '</div>' +
      '<div class="detail-main">' +
      '<div class="detail-cover" style="background-image:url(\'' + cover + '\')"></div>' +
      '<div class="detail-meta">' +
      '<h1 class="detail-name">' + esc(b.title) + '</h1>' +
      '<div class="detail-author">' + esc(b.author) + ' · ' + esc(b.kind) + '</div>' +
      '<div class="detail-sub">' + esc(b.status) + ' · ' + esc(b.words) + '</div>' +
      '<div class="detail-tags">' + b.tags.slice(0, 4).map(function (t) { return '<span>' + esc(t) + '</span>'; }).join('') + '</div>' +
      '</div>' +
      '</div>' +
      '<div class="detail-source">' +
      '<span class="src">来源：' + esc(src.name) + '</span>' +
      '<button class="chg" data-action="open-overlay" data-name="changeSource">换源' + icon('right', 13) + '</button>' +
      '</div>' +
      '</div>' +
      '<div class="detail-body" data-scroll="detail">' +
      '<div class="detail-card">' +
      '<button class="detail-row" data-action="open-reader" data-book="' + b.id + '" data-source="' + src.id + '" data-chapter="' + D.chapterCount + '">' +
      '<span class="label">最新</span><span class="value gold">' + esc(chapterTitle(D.chapterCount)) + '</span>' + chev(16) +
      '</button>' +
      '<button class="detail-row" data-action="open-toc" data-book="' + b.id + '">' +
      '<span class="label">目录</span><span class="value">共 ' + D.chapterCount + ' 章</span>' + chev(16) +
      '</button>' +
      '</div>' +
      '<div class="detail-card">' +
      '<div class="detail-intro-wrap">' +
      '<div class="detail-intro-title">简介</div>' +
      '<div class="detail-intro' + (state.introExpanded ? '' : ' clamp') + '">' + esc(b.desc) + '</div>' +
      '<button class="detail-intro-toggle" data-action="toggle-intro">' + (state.introExpanded ? '收起' : '展开全部') + ' ' + icon(state.introExpanded ? 'up' : 'down', 13) + '</button>' +
      '</div>' +
      '</div>' +
      '<div class="detail-card">' +
      '<button class="detail-row" data-action="toast" data-text="当前分组：默认分组"><span class="label">分组</span><span class="value">默认分组</span>' + chev(16) + '</button>' +
      '<button class="detail-row" data-action="open-overlay" data-name="changeSource"><span class="label">书源</span><span class="value">' + esc(src.name) + '</span>' + chev(16) + '</button>' +
      '</div>' +
      '</div>' +
      '<div class="detail-actions">' +
      '<button class="btn-outline" data-action="toggle-shelf" data-book="' + b.id + '" data-source="' + src.id + '">' + (inShelf ? icon('check', 17) + ' 已在书架' : icon('plus', 17) + ' 加入书架') + '</button>' +
      '<button class="btn-gold" data-action="open-reader" data-book="' + b.id + '" data-source="' + src.id + '" data-chapter="' + ch + '">' + (inShelf ? '继续阅读' : '开始阅读') + '</button>' +
      '</div>' +
      '</div>';
  }

  /* ======================================================================
   * 屏幕：阅读器
   * ==================================================================== */
  function applyReaderPreview() {
    var r = state.reader;
    var el = app.querySelector('.reader');
    if (!el) return;
    el.style.setProperty('--r-fs', r.fontSize + 'px');
    el.style.setProperty('--r-lh', String(r.lineHeight));
    el.style.setProperty('--r-ps', r.paraSpacing + 'em');
    el.style.setProperty('--dim', String(((100 - r.brightness) / 100) * 0.45));
  }

  function ttsBarHTML(b, r) {
    return '<div class="tts-bar">' +
      '<span class="tts-dot"></span>' +
      '<div class="tts-info">' +
      '<div class="tts-title">' + (r.ttsPaused ? '朗读已暂停' : '正在朗读 · ' + esc(chapterTitle(r.chapter))) + '</div>' +
      '<div class="tts-sub">青简 TTS · 系统语音</div>' +
      '</div>' +
      '<button class="icon-btn" data-action="reader-tts-pause" aria-label="' + (r.ttsPaused ? '继续' : '暂停') + '">' + icon(r.ttsPaused ? 'play' : 'pause', 20) + '</button>' +
      '<button class="icon-btn" data-action="reader-tts-close" aria-label="关闭朗读">' + icon('close', 18) + '</button>' +
      '</div>';
  }

  function readerMenuHTML(b, src, r, pages) {
    var total = D.chapterCount;
    return '<div class="reader-menu">' +
      '<button class="rm-scrim" data-action="reader-toggle-menu" aria-label="关闭菜单"></button>' +
      '<div class="rm-top">' +
      statusBar(true) +
      '<div class="rm-top-row">' +
      '<button class="icon-btn" data-action="reader-exit" aria-label="返回">' + icon('back', 24) + '</button>' +
      '<div class="rm-titles">' +
      '<div class="rm-book">' + esc(b.title) + '</div>' +
      '<div class="rm-chapter">' + esc(chapterTitle(r.chapter)) + '</div>' +
      '</div>' +
      '<button class="icon-btn" data-action="toast" data-text="来源：' + esc(src.name) + '" aria-label="书源">' + icon('layers', 20) + '</button>' +
      '</div>' +
      '</div>' +
      '<div class="rm-bottom">' +
      '<div class="rm-bright">' + icon('sun', 16) +
      '<input type="range" min="20" max="100" step="1" value="' + r.brightness + '" data-live="brightness" aria-label="亮度">' +
      '<span class="val" data-val="brightness">' + r.brightness + '%</span>' +
      '</div>' +
      '<div class="rm-nav">' +
      '<button data-action="reader-prev-chapter">上一章</button>' +
      '<div class="rm-progress">' +
      '<div class="info"><span>第 ' + r.chapter + ' / ' + total + ' 章</span><span>' + (r.pageMode === 'scroll' ? '滚动' : '第 ' + (r.page + 1) + '/' + pages.length + ' 页') + '</span></div>' +
      '<input type="range" min="1" max="' + total + '" step="1" value="' + r.chapter + '" data-change="chapterJump" aria-label="章节进度">' +
      '</div>' +
      '<button data-action="reader-next-chapter">下一章</button>' +
      '</div>' +
      '<div class="rm-tools">' +
      '<button class="rm-tool" data-action="open-toc" data-book="' + b.id + '"><span class="ti">' + icon('toc', 22) + '</span>目录</button>' +
      '<button class="rm-tool" data-action="reader-tts"><span class="ti">' + icon('headphones', 22) + '</span>听书</button>' +
      '<button class="rm-tool" data-action="open-overlay" data-name="readerStyle"><span class="ti">' + icon('text', 22) + '</span>界面</button>' +
      '<button class="rm-tool" data-action="open-overlay" data-name="readerStyle"><span class="ti">' + icon('settings', 22) + '</span>设置</button>' +
      '<button class="rm-tool" data-action="reader-bookmark"><span class="ti">' + icon('bookmark', 22) + '</span>书签</button>' +
      '</div>' +
      '</div>' +
      '</div>';
  }

  function renderReader() {
    var r = state.reader;
    var b = bookMap[r.bookId] || D.books[0];
    var src = findSource(r.sourceId);
    var pages = getChapterPages(b.id, r.chapter, r.fontSize, r.lineHeight);
    if (r.page > pages.length - 1) r.page = pages.length - 1;
    if (r.page < 0) r.page = 0;
    var isScroll = r.pageMode === 'scroll';
    var pars = paragraphs(b.id, r.chapter);
    var style = '--r-fs:' + r.fontSize + 'px;--r-lh:' + r.lineHeight + ';--r-ps:' + r.paraSpacing + 'em;--dim:' + (((100 - r.brightness) / 100) * 0.45).toFixed(3);
    var night = r.rtheme === 'night';
    var content = isScroll
      ? '<div class="reader-scroll" data-scroll="readerScroll">' +
      '<h2 class="r-title">' + esc(chapterTitle(r.chapter)) + '</h2>' +
      '<div class="r-text">' + pars.map(function (p) { return '<p class="r-p">' + esc(p) + '</p>'; }).join('') + '</div>' +
      '<div class="r-foot-space"></div>' +
      '</div>'
      : '<div class="reader-page">' +
      '<h2 class="r-title">' + esc(chapterTitle(r.chapter)) + '</h2>' +
      '<div class="r-text">' + pages[r.page].map(function (p) { return '<p class="r-p">' + esc(p) + '</p>'; }).join('') + '</div>' +
      '</div>';
    return '<div class="screen reader rtheme-' + r.rtheme + ' font-' + r.font + '" style="' + style + ';animation:none">' +
      statusBar(r.menuOpen || night) +
      '<div class="reader-dim"></div>' +
      '<div class="reader-content">' +
      content +
      '<div class="tap-zones">' +
      '<button class="tap-zone left" data-action="reader-prev-page" aria-label="上一页"></button>' +
      '<button class="tap-zone center" data-action="reader-toggle-menu" aria-label="呼出菜单"></button>' +
      '<button class="tap-zone right" data-action="reader-next-page" aria-label="下一页"></button>' +
      '</div>' +
      '<div class="r-footer"><span class="ft">' + esc(b.title) + ' · ' + esc(chapterTitle(r.chapter)) + '</span><span class="ft">' + (isScroll ? '' : (r.page + 1) + '/' + pages.length) + '</span></div>' +
      '</div>' +
      (r.tts ? ttsBarHTML(b, r) : '') +
      (r.menuOpen ? readerMenuHTML(b, src, r, pages) : '') +
      '</div>';
  }

  /* ======================================================================
   * 屏幕：目录
   * ==================================================================== */
  function renderToc() {
    var bookId = state.tocBookId || state.reader.bookId;
    var b = bookMap[bookId] || bookMap.b02;
    var cur = bookId === state.reader.bookId ? state.reader.chapter : (shelfEntry(bookId) ? shelfEntry(bookId).chapter : 1);
    var bms = state.bookmarks.filter(function (m) { return m.bookId === bookId; });
    var body;
    if (state.tocTab === 'toc') {
      body = '<div class="toc-list" data-scroll="toc">' + Array.apply(null, { length: D.chapterCount }).map(function (_, i) {
        var n = i + 1;
        return '<button class="toc-item' + (n === cur ? ' cur' : '') + '" data-action="toc-open" data-book="' + b.id + '" data-chapter="' + n + '">' +
          '<span class="idx">' + (n < 10 ? '0' : '') + n + '</span>' +
          '<span class="t">' + esc(chapterTitle(n)) + '</span>' +
          (n === cur ? '<span class="cur-tag">当前</span>' : '') +
          '</button>';
      }).join('') + '</div>';
    } else {
      body = bms.length
        ? '<div class="toc-list" data-scroll="toc" style="padding:12px">' + bms.map(bookmarkItemHTML).join('') + '</div>'
        : '<div class="toc-empty">这本书还没有书签<br>阅读时点击中间 →「书签」即可添加</div>';
    }
    return '<div class="screen sub toc">' +
      statusBar(false) +
      subbar('目录', '') +
      '<div class="toc-book"><div class="t">' + esc(b.title) + '</div><div class="s">' + esc(b.author) + ' · 共 ' + D.chapterCount + ' 章 · 当前 ' + esc(chapterTitle(cur)) + '</div></div>' +
      '<div class="toc-tabs">' +
      '<button class="toc-tab' + (state.tocTab === 'toc' ? ' on' : '') + '" data-action="toc-tab" data-tab="toc">目录</button>' +
      '<button class="toc-tab' + (state.tocTab === 'bm' ? ' on' : '') + '" data-action="toc-tab" data-tab="bm">书签' + (bms.length ? ' (' + bms.length + ')' : '') + '</button>' +
      '</div>' +
      body +
      '</div>';
  }

  /* ======================================================================
   * 屏幕：书源管理
   * ==================================================================== */
  function renderSources() {
    var tab = state.sourceTab;
    var q = state.sourceQuery.trim().toLowerCase();
    var selected = state.selectedSources;
    var list = state.sources;
    var allSelected = list.length > 0 && selected.length === list.length;
    var rows = list.map(function (s) {
      var on = selected.indexOf(s.id) >= 0;
      var match = !q || s.name.toLowerCase().indexOf(q) >= 0 || s.url.toLowerCase().indexOf(q) >= 0;
      return '<div class="source-item' + (on ? ' on' : '') + (s.enabled ? '' : ' disabled') + '" data-source-row="' + s.id + '" style="' + (match ? '' : 'display:none') + '">' +
        '<button class="cb" data-action="toggle-source" data-id="' + s.id + '" aria-label="选择书源">' + icon('check', 14) + '</button>' +
        '<div class="info" data-action="toggle-source" data-id="' + s.id + '">' +
        '<div class="name"><span class="nm">' + esc(s.name) + '</span>' +
        (s.status === 'invalid' ? '<span class="badge invalid">失效</span>' : '') +
        (s.enabled ? '' : '<span class="badge off">已禁用</span>') +
        '</div>' +
        '<div class="url">' + esc(s.url) + '</div>' +
        '</div>' +
        '<span class="drag" data-action="toast" data-text="长按右侧图标可拖动排序">' + icon('drag', 20) + '</span>' +
        '</div>';
    }).join('');

    var body;
    if (tab === 'external') {
      body = '<div class="source-empty">外部书源为空<br><span style="color:var(--text-4);font-size:12px">可从书源链接、文件或剪贴板导入</span><br><button class="empty-btn" style="margin-top:18px" data-action="open-overlay" data-name="importSource">导入书源</button></div>';
    } else {
      body = '<div class="source-search"><div class="box">' + icon('search', 17) +
        '<input type="text" value="' + esc(state.sourceQuery) + '" placeholder="搜索书源名称" data-live="sourceSearch" data-focus="sourceSearch" autocomplete="off" spellcheck="false">' +
        (state.sourceQuery ? '<button class="search-clear" data-action="clear-source-query" aria-label="清空">' + icon('close', 14) + '</button>' : '') +
        '</div></div>' +
        '<div class="source-list" data-scroll="sourceList">' + rows +
        '<div class="source-empty" id="sourceNoMatch" style="' + (rows && list.some(function (s) { return !q || s.name.toLowerCase().indexOf(q) >= 0 || s.url.toLowerCase().indexOf(q) >= 0; }) ? 'display:none' : '') + '">没有找到匹配的书源</div>' +
        '</div>' +
        '<footer class="source-footer">' +
        '<button class="all' + (allSelected ? ' on' : '') + '" data-action="toggle-all-sources"><span class="cb">' + icon('check', 12) + '</span>全部勾选</button>' +
        '<button class="act danger" data-action="delete-selected"' + (selected.length ? '' : ' disabled') + '>删除</button>' +
        '<button class="act" data-action="enable-selected"' + (selected.length ? '' : ' disabled') + '>启用</button>' +
        '<button class="act" data-action="disable-selected"' + (selected.length ? '' : ' disabled') + '>禁用</button>' +
        '</footer>';
    }

    return '<div class="screen sub sources">' +
      statusBar(false) +
      subbar('书源管理', '<button class="text-btn" data-action="open-overlay" data-name="importSource">导入书源</button>') +
      '<div class="source-tabs">' +
      '<button class="source-tab' + (tab === 'local' ? ' on' : '') + '" data-action="source-tab" data-tab="local">本地书源</button>' +
      '<button class="source-tab' + (tab === 'external' ? ' on' : '') + '" data-action="source-tab" data-tab="external">外部书源</button>' +
      (tab === 'local' ? '<button class="detect-btn" data-action="detect-invalid">' + (state.detected ? '重新检测' : '检测失效') + '</button>' : '') +
      '</div>' +
      body +
      '</div>';
  }

  /* ======================================================================
   * 屏幕：我的书签 / 阅读记录
   * ==================================================================== */
  function bookmarkItemHTML(m) {
    var b = bookMap[m.bookId] || bookMap.b02;
    return '<div class="bm-item">' +
      '<div class="bm-head" data-action="open-bookmark" data-book="' + m.bookId + '" data-chapter="' + m.chapter + '" style="cursor:pointer">' +
      '<span class="bm-book">' + esc(b.title) + '</span>' +
      '<span class="bm-chapter">' + esc(chapterTitle(m.chapter)) + '</span>' +
      '</div>' +
      '<div class="bm-excerpt">' + esc(m.excerpt) + '</div>' +
      '<div class="bm-foot"><span>' + esc(m.time) + '</span><button class="bm-del" data-action="delete-bookmark" data-id="' + m.id + '" aria-label="删除书签">' + icon('clean', 16) + '</button></div>' +
      '</div>';
  }

  function renderBookmarks() {
    var list = state.bookmarks;
    return '<div class="screen sub bookmarks">' +
      statusBar(false) +
      subbar('我的书签', '') +
      (list.length
        ? '<div class="bm-list" data-scroll="bookmarks">' + list.map(bookmarkItemHTML).join('') + '</div>'
        : '<div class="empty" style="padding-top:70px">' +
        '<div class="empty-title">暂无书签</div>' +
        '<div class="empty-desc">阅读时点击屏幕中间，<br>在菜单里点击「书签」即可收藏当前章节</div>' +
        '</div>') +
      '</div>';
  }

  function renderRecords() {
    var vals = [18, 32, 12, 45, 26, 38, state.stats.todayMin];
    var labels = ['一', '二', '三', '四', '五', '六', '日'];
    var maxV = Math.max.apply(null, vals.concat([1]));
    var bars = vals.map(function (v, i) {
      var h = Math.max(6, Math.round(v / maxV * 56));
      return '<div class="bar-col' + (i === 6 ? ' today' : '') + '"><div class="bar" style="height:' + h + 'px"></div>' + labels[i] + '</div>';
    }).join('');
    var list = state.records.map(function (r) {
      var b = bookMap[r.bookId] || bookMap.b02;
      return '<button class="rec-item" data-action="open-reader" data-book="' + b.id + '" data-chapter="' + r.chapter + '" style="width:100%;border:0;text-align:left;color:inherit">' +
        '<span class="rec-cover" style="background-image:url(\'' + coverURI(b) + '\')"></span>' +
        '<span class="rec-info">' +
        '<span class="t">' + esc(b.title) + '</span>' +
        '<span class="s">' + esc(chapterTitle(r.chapter)) + '</span>' +
        '<span class="tm">' + esc(r.time) + '</span>' +
        '</span>' +
        '<span class="rec-min">' + r.minutes + ' 分钟</span>' +
        '</button>';
    }).join('');
    return '<div class="screen sub records">' +
      statusBar(false) +
      subbar('阅读记录', '') +
      '<div class="rec-scroll" data-scroll="records">' +
      '<div class="rec-summary">' +
      '<div class="big"><b>' + state.stats.todayMin + '</b><span>今日已读（分钟）</span></div>' +
      '<div class="sub"><span>累计阅读 ' + state.stats.totalMin + ' 分钟</span><span>已读 ' + state.records.length + ' 本书</span></div>' +
      '<div class="bars">' + bars + '</div>' +
      '</div>' +
      '<div class="rec-list">' + list + '</div>' +
      '</div>' +
      '</div>';
  }

  /* ======================================================================
   * 屏幕：设置 / 订阅 / 替换净化
   * ==================================================================== */
  function renderSettings() {
    var enabledReplace = state.replaceRules.filter(function (r) { return r.enabled; }).length;
    return '<div class="screen sub settings">' +
      statusBar(false) +
      subbar('设置', '') +
      '<div class="settings-body" data-scroll="settings">' +
      '<div class="set-group">' +
      '<h3 class="set-group-title">阅读</h3>' +
      '<button class="set-row" data-action="open-overlay" data-name="readerStyle"><span class="label">阅读界面</span><span class="value">字号 · 主题 · 翻页</span>' + chev() + '</button>' +
      '<div class="set-row"><span class="label">深色模式</span>' + switchHTML(state.theme === 'dark', 'toggle-theme') + '</div>' +
      '</div>' +
      '<div class="set-group">' +
      '<h3 class="set-group-title">内容与书源</h3>' +
      '<button class="set-row" data-action="go" data-to="sources"><span class="label">书源管理</span><span class="value">1744 个书源</span>' + chev() + '</button>' +
      '<button class="set-row" data-action="go" data-to="rss"><span class="label">订阅</span><span class="value">' + D.rssSources.length + ' 个订阅源</span>' + chev() + '</button>' +
      '<button class="set-row" data-action="go" data-to="replace"><span class="label">替换净化</span><span class="value">' + enabledReplace + ' 条启用</span>' + chev() + '</button>' +
      '<button class="set-row" data-action="toast" data-text="词典规则沿用 Legado 原生能力"><span class="label">词典规则</span>' + chev() + '</button>' +
      '</div>' +
      '<div class="set-group">' +
      '<h3 class="set-group-title">数据</h3>' +
      '<button class="set-row" data-action="open-overlay" data-name="backup"><span class="label">数据备份</span><span class="value">上次 ' + esc(state.backupTime) + '</span>' + chev() + '</button>' +
      '<button class="set-row" data-action="open-overlay" data-name="clearCache"><span class="label">清理缓存</span><span class="value">23.4 MB</span>' + chev() + '</button>' +
      '</div>' +
      '<div class="set-group">' +
      '<h3 class="set-group-title">关于</h3>' +
      '<button class="set-row" data-action="open-overlay" data-name="about"><span class="label">关于青简</span><span class="value">v' + D.app.version + '</span>' + chev() + '</button>' +
      '</div>' +
      '</div>' +
      '</div>';
  }

  function renderRss() {
    var body;
    if (state.rssTab === 'sources') {
      body = '<div class="rss-card">' + D.rssSources.map(function (r) {
        return '<button class="rss-item" data-action="toast" data-text="原型：打开订阅源「' + esc(r.name) + '」">' +
          '<span class="rss-avatar">' + esc(r.name.charAt(0)) + '</span>' +
          '<span class="rss-info"><span class="t">' + esc(r.name) + '</span><span class="s">' + esc(r.url) + '</span><span class="grp">' + esc(r.group) + '</span></span>' +
          '<span class="chev">' + icon('right', 16) + '</span>' +
          '</button>';
      }).join('') + '</div><p class="search-tip" style="padding:0 4px">订阅源与 Legado 的 RSS 规则完全兼容，可在「订阅源管理」中导入、编辑或调试。</p>';
    } else {
      body = '<div class="rss-card">' + D.rssArticles.map(function (a) {
        return '<button class="rss-item" data-action="toast" data-text="原型：打开文章《' + esc(a.title) + '》">' +
          '<span class="rss-info"><span class="t" style="white-space:normal;line-height:1.45">' + esc(a.title) + '</span><span class="s">' + esc(a.source) + ' · ' + esc(a.time) + '</span></span>' +
          '<span class="chev">' + icon('right', 16) + '</span>' +
          '</button>';
      }).join('') + '</div>';
    }
    return '<div class="screen sub rss">' +
      statusBar(false) +
      subbar('订阅', '<button class="text-btn" data-action="toast" data-text="原型：订阅源管理（沿用 Legado）">管理</button>') +
      '<div class="rss-tabs">' +
      '<button class="rss-tab' + (state.rssTab === 'sources' ? ' on' : '') + '" data-action="rss-tab" data-tab="sources">订阅源</button>' +
      '<button class="rss-tab' + (state.rssTab === 'articles' ? ' on' : '') + '" data-action="rss-tab" data-tab="articles">文章</button>' +
      '</div>' +
      '<div class="rss-body" data-scroll="rss">' + body + '</div>' +
      '</div>';
  }

  function renderReplace() {
    return '<div class="screen sub replace">' +
      statusBar(false) +
      subbar('替换净化', '<button class="text-btn gold" data-action="toast" data-text="原型：新建替换规则（沿用 Legado）">新建</button>') +
      '<div class="page-scroll" data-scroll="replace">' +
      '<div class="rss-card">' + state.replaceRules.map(function (r) {
        return '<div class="rule-item">' +
          '<div class="rule-info">' +
          '<div class="rule-name">' + esc(r.name) + '</div>' +
          '<code class="rule-regex">' + esc(r.pattern) + '</code>' +
          '<div class="rule-scope">' + esc(r.scope) + ' · ' + (r.replacement === '' ? '替换为（删除）' : '替换为「' + esc(r.replacement) + '」') + '</div>' +
          '</div>' +
          switchHTML(r.enabled, 'toggle-replace', 'data-id="' + r.id + '"') +
          '</div>';
      }).join('') + '</div>' +
      '<p class="search-tip" style="padding:0 4px">替换净化会在阅读时自动作用于章节内容与标题，规则格式与 Legado 一致。</p>' +
      '</div>' +
      '</div>';
  }

  /* ======================================================================
   * 弹层 / 弹窗
   * ==================================================================== */
  function sheetShell(title, body, noHead) {
    return '<div class="overlay" role="presentation">' +
      '<button class="scrim" data-action="close-overlay" aria-label="关闭"></button>' +
      '<div class="sheet" role="dialog" aria-modal="true">' +
      '<div class="sheet-handle"></div>' +
      (noHead ? '' : '<div class="sheet-head"><h3>' + esc(title) + '</h3><button class="icon-btn" data-action="close-overlay" aria-label="关闭">' + icon('close', 19) + '</button></div>') +
      '<div class="sheet-body">' + body + '</div>' +
      '</div>' +
      '</div>';
  }

  function dialogShell(title, message, opts) {
    opts = opts || {};
    var confirmCls = opts.danger ? 'danger' : 'confirm';
    return '<div class="overlay center" role="presentation">' +
      '<div class="scrim" style="position:absolute"></div>' +
      '<div class="dialog-box" role="alertdialog" aria-modal="true">' +
      (opts.logo ? '<div class="dialog-art">' + logoSVG() + '</div>' : '') +
      '<h3>' + esc(title) + '</h3>' +
      '<p>' + message + '</p>' +
      (opts.extra || '') +
      '<div class="dialog-actions">' +
      '<button class="cancel" data-action="close-overlay">' + esc(opts.cancel || '取消') + '</button>' +
      '<button class="' + confirmCls + '" data-action="' + esc(opts.confirmAction || 'close-overlay') + '">' + esc(opts.confirm || '确定') + '</button>' +
      '</div>' +
      '</div>' +
      '</div>';
  }

  function readerStyleHTML() {
    var r = state.reader;
    var fonts = [['system', '系统默认'], ['song', '宋体'], ['kai', '楷体']];
    var modes = [['cover', '覆盖'], ['slide', '滑动'], ['scroll', '滚动'], ['none', '无动画']];
    return '' +
      '<div class="st-row">' +
      '<div class="st-label"><span>字号</span><span class="v" data-val="fontSize">' + r.fontSize + 'px</span></div>' +
      '<div class="st-line">' +
      '<button class="st-round" data-action="font-step" data-step="-1" aria-label="减小字号">A-</button>' +
      '<input type="range" min="14" max="28" step="1" value="' + r.fontSize + '" data-live="fontSize" aria-label="字号">' +
      '<button class="st-round" data-action="font-step" data-step="1" aria-label="增大字号">A+</button>' +
      '</div>' +
      '</div>' +
      '<div class="st-row">' +
      '<div class="st-label"><span>行距</span><span class="v" data-val="lineHeight">' + r.lineHeight.toFixed(1) + '</span></div>' +
      '<div class="st-line"><input type="range" min="1.4" max="2.4" step="0.1" value="' + r.lineHeight + '" data-live="lineHeight" aria-label="行距"></div>' +
      '</div>' +
      '<div class="st-row">' +
      '<div class="st-label"><span>段距</span><span class="v" data-val="paraSpacing">' + r.paraSpacing.toFixed(1) + 'em</span></div>' +
      '<div class="st-line"><input type="range" min="0.4" max="1.6" step="0.1" value="' + r.paraSpacing + '" data-live="paraSpacing" aria-label="段距"></div>' +
      '</div>' +
      '<div class="st-row">' +
      '<div class="st-label"><span>字体</span></div>' +
      '<div class="st-chips">' + fonts.map(function (f) {
        return '<button class="st-chip' + (r.font === f[0] ? ' on' : '') + '" data-action="reader-font" data-font="' + f[0] + '">' + f[1] + '</button>';
      }).join('') + '</div>' +
      '</div>' +
      '<div class="st-row">' +
      '<div class="st-label"><span>翻页模式</span></div>' +
      '<div class="st-chips">' + modes.map(function (m) {
        return '<button class="st-chip' + (r.pageMode === m[0] ? ' on' : '') + '" data-action="reader-page-mode" data-mode="' + m[0] + '">' + m[1] + '</button>';
      }).join('') + '</div>' +
      '</div>' +
      '<div class="st-row">' +
      '<div class="st-label"><span>背景主题</span><span class="v">' + RTHEMES.filter(function (t) { return t.id === r.rtheme; })[0].name + '</span></div>' +
      '<div class="rtheme-dots">' + RTHEMES.map(function (t) {
        return '<button class="rtheme-dot' + (r.rtheme === t.id ? ' on' : '') + '" style="background:' + t.dot + (t.id === 'night' ? ';color:rgba(255,255,255,.5)' : '') + '" data-action="reader-theme" data-theme="' + t.id + '" aria-label="' + t.name + '" title="' + t.name + '"></button>';
      }).join('') + '</div>' +
      '</div>';
  }

  function shelfMenuHTML() {
    function row(ic, label, action, extra) {
      return '<button class="sheet-row" data-action="' + action + '" ' + (extra || '') + '><span class="lead">' + icon(ic, 21) + '</span><span class="label">' + label + '</span>' + chev(16) + '</button>';
    }
    return '<div class="sheet-list">' +
      row('file', '添加本地书籍', 'toast', 'data-text="原型：选择本地 TXT / EPUB 文件导入"') +
      row('refresh', '更新目录', 'toast', 'data-text="已更新全部书籍目录"') +
      row('edit', '书架管理', 'toast', 'data-text="原型：进入书架管理（批量选择 / 分组）"') +
      row('layers', '分组管理', 'toast', 'data-text="分组：全部 / 默认"') +
      row('backup', '导入书籍', 'toast', 'data-text="原型：导入书架备份"') +
      row(state.shelfLayout === 'grid' ? 'toc' : 'grid', '切换为' + (state.shelfLayout === 'grid' ? '列表' : '网格') + '视图', 'toggle-shelf-layout') +
      '<button class="sheet-row danger" data-action="clear-shelf"><span class="lead">' + icon('clean', 21) + '</span><span class="label">清空书架</span>' + chev(16) + '</button>' +
      '</div>';
  }

  function importSourceHTML() {
    return '<p class="sheet-tip">支持 Legado 格式的 JSON 书源。可以粘贴书源链接 / JSON，或从文件导入；导入后自动启用。</p>' +
      '<div class="form-row">' +
      '<input class="form-input" type="text" id="importUrlInput" data-focus="importUrl" placeholder="粘贴书源链接或 JSON" autocomplete="off" spellcheck="false">' +
      '<button class="form-btn" data-action="import-url">导入</button>' +
      '</div>' +
      '<div class="sheet-list">' +
      '<button class="sheet-row" data-action="import-file"><span class="lead">' + icon('file', 21) + '</span><span class="label">从文件导入<span class="sub">选择 .json / .txt 书源文件</span></span>' + chev(16) + '</button>' +
      '<button class="sheet-row" data-action="import-clipboard"><span class="lead">' + icon('clip', 21) + '</span><span class="label">从剪贴板导入<span class="sub">读取剪贴板中的书源内容</span></span>' + chev(16) + '</button>' +
      '<button class="sheet-row" data-action="toast" data-text="原型：请使用手机扫描书源二维码"><span class="lead">' + icon('qr', 21) + '</span><span class="label">二维码导入<span class="sub">扫描书源二维码</span></span>' + chev(16) + '</button>' +
      '</div>' +
      '<input type="file" id="sourceFileInput" accept=".json,.txt,application/json,text/plain" hidden>';
  }

  function changeSourceHTML() {
    var d = state.detail || { bookId: 'b02', sourceId: 's01' };
    var picks = enabledSources().slice(0, 5);
    return '<p class="sheet-tip">选择其他书源加载《' + esc((bookMap[d.bookId] || bookMap.b02).title) + '》，章节与阅读进度保持不变。</p>' +
      '<div class="sheet-list">' + picks.map(function (s) {
        return '<button class="pick-row' + (s.id === d.sourceId ? ' on' : '') + '" data-action="choose-source" data-source="' + s.id + '">' +
          '<span class="nm">' + esc(s.name) + '</span>' +
          (s.id === d.sourceId ? '<span style="font-size:11px;color:var(--text-4)">当前来源</span>' : '') +
          '<span class="radio">' + icon('check', 13) + '</span>' +
          '</button>';
      }).join('') + '</div>';
  }

  function backupHTML() {
    return '<p class="sheet-tip">备份内容：书籍、书源、订阅源、阅读进度、阅读设置。数据仅保存在本机，可随时导出或恢复。</p>' +
      '<div class="sheet-list">' +
      '<button class="sheet-row" data-action="backup-local"><span class="lead">' + icon('backup', 21) + '</span><span class="label">本地备份<span class="sub">上次备份：' + esc(state.backupTime) + '</span></span>' + chev(16) + '</button>' +
      '<button class="sheet-row" data-action="toast" data-text="WebDAV 尚未配置（原型演示）"><span class="lead">' + icon('layers', 21) + '</span><span class="label">WebDAV 备份<span class="sub">同步到自己的 WebDAV 空间</span></span>' + chev(16) + '</button>' +
      '<button class="sheet-row" data-action="restore-backup"><span class="lead">' + icon('refresh', 21) + '</span><span class="label">从备份恢复<span class="sub">恢复最近一次备份数据</span></span>' + chev(16) + '</button>' +
      '</div>';
  }

  function overlayHTML() {
    var o = state.overlay;
    if (!o) return '';
    if (o.name === 'readerStyle') return sheetShell('阅读界面', readerStyleHTML());
    if (o.name === 'shelfMenu') return sheetShell('更多', shelfMenuHTML());
    if (o.name === 'importSource') return sheetShell('导入书源', importSourceHTML());
    if (o.name === 'changeSource') return sheetShell('换源', changeSourceHTML());
    if (o.name === 'backup') return sheetShell('数据备份', backupHTML());
    if (o.name === 'clearCache') {
      return dialogShell('清理缓存', '将清理约 23.4 MB 的封面与章节缓存。<br>不影响书架、书源与阅读进度。', {
        confirm: '确定', confirmAction: 'confirm-clear-cache'
      });
    }
    if (o.name === 'confirmDelete') {
      return dialogShell('删除书源', '确定删除选中的 ' + (o.count || 0) + ' 个书源吗？<br>删除后可在导入书源中重新导入。', {
        confirm: '删除', confirmAction: 'confirm-delete-sources', danger: true
      });
    }
    if (o.name === 'about') {
      return dialogShell('青简', '版本 ' + D.app.version + '（' + D.app.pkg + '）<br>基于 Legado（GPL-3.0）修改的纯净个人阅读器，无广告、无账号，数据仅保存在本机。', {
        logo: true,
        extra: '<div class="dialog-about">参考设计：慕言小说 v1.2.7<br>本原型与最终成品 UI 保持一致</div>',
        cancel: '关闭', confirm: '确定'
      });
    }
    return '';
  }

  /* ======================================================================
   * 渲染
   * ==================================================================== */
  var screens = {
    splash: renderSplash,
    home: renderHome,
    shelf: renderShelf,
    my: renderMy,
    search: renderSearch,
    results: renderResults,
    detail: renderDetail,
    reader: renderReader,
    toc: renderToc,
    sources: renderSources,
    bookmarks: renderBookmarks,
    records: renderRecords,
    settings: renderSettings,
    rss: renderRss,
    replace: renderReplace
  };

  var prevScreen = null;
  var searchTimer = null;
  var splashTimer = null;

  function render() {
    // 1) 记录滚动位置（保持交互后不跳回顶部）
    var scrolls = {};
    $$('[data-scroll]', app).forEach(function (el) {
      var k = el.getAttribute('data-scroll');
      if (state._resetReaderScroll && k === 'readerScroll') return;
      scrolls[k] = el.scrollTop;
    });
    state._resetReaderScroll = false;

    // 2) 记录焦点
    var active = document.activeElement;
    var focusId = active && active.getAttribute ? active.getAttribute('data-focus') : null;

    app.setAttribute('data-theme', state.theme);
    var fn = screens[state.screen] || screens.home;
    var html = fn() + overlayHTML() + '<div id="toast-host"></div><div class="home-indicator"></div>';
    app.innerHTML = html;

    // 3) 恢复滚动
    Object.keys(scrolls).forEach(function (k) {
      var el = app.querySelector('[data-scroll="' + k + '"]');
      if (el && scrolls[k]) el.scrollTop = scrolls[k];
    });

    // 4) 同屏重渲染不重复播放页面进入动画
    if (prevScreen === state.screen) {
      var sc = app.querySelector('.screen');
      if (sc) sc.classList.add('no-anim');
    }
    prevScreen = state.screen;

    // 5) 焦点恢复 / 自动聚焦
    if (focusId) {
      var fe = app.querySelector('[data-focus="' + focusId + '"]');
      if (fe) { fe.focus(); try { fe.setSelectionRange(fe.value.length, fe.value.length); } catch (e) {} }
    } else if (state.screen === 'search' && !state.overlay) {
      var si = app.querySelector('[data-input="search"]');
      if (si) si.focus();
    } else if (state.overlay && state.overlay.name === 'importSource') {
      var iu = app.querySelector('#importUrlInput');
      if (iu) iu.focus();
    }

    toastHost = document.getElementById('toast-host');
    bindLive();
    updatePanel();
  }

  /* ======================================================================
   * 输入绑定（滑块 / 搜索框 / 文件）
   * ==================================================================== */
  function bindLive() {
    $$('input[data-live]', app).forEach(function (inp) {
      inp.addEventListener('input', onLiveInput);
    });
    $$('input[data-change]', app).forEach(function (inp) {
      inp.addEventListener('change', onLiveChange);
    });
    var si = app.querySelector('[data-input="search"]');
    if (si) {
      si.addEventListener('input', function () { state.searchInput = si.value; });
      si.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') { e.preventDefault(); submitSearch(); }
      });
    }
    var fi = app.querySelector('#sourceFileInput');
    if (fi) fi.addEventListener('change', onSourceFile);
  }

  function onLiveInput(e) {
    var el = e.target;
    var kind = el.getAttribute('data-live');
    var v = parseFloat(el.value);
    if (kind === 'fontSize') {
      state.reader.fontSize = v;
      applyReaderPreview();
      var l1 = app.querySelector('[data-val="fontSize"]'); if (l1) l1.textContent = v + 'px';
    } else if (kind === 'lineHeight') {
      state.reader.lineHeight = v;
      applyReaderPreview();
      var l2 = app.querySelector('[data-val="lineHeight"]'); if (l2) l2.textContent = v.toFixed(1);
    } else if (kind === 'paraSpacing') {
      state.reader.paraSpacing = v;
      applyReaderPreview();
      var l3 = app.querySelector('[data-val="paraSpacing"]'); if (l3) l3.textContent = v.toFixed(1) + 'em';
    } else if (kind === 'brightness') {
      state.reader.brightness = v;
      applyReaderPreview();
      var l4 = app.querySelector('[data-val="brightness"]'); if (l4) l4.textContent = Math.round(v) + '%';
    } else if (kind === 'sourceSearch') {
      state.sourceQuery = el.value;
      filterSources();
    }
  }

  function onLiveChange(e) {
    var el = e.target;
    var kind = el.getAttribute('data-change');
    if (kind === 'chapterJump') {
      jumpChapter(parseInt(el.value, 10));
    }
  }

  function filterSources() {
    var q = state.sourceQuery.trim().toLowerCase();
    var any = false;
    $$('.source-item', app).forEach(function (row) {
      var text = row.textContent.toLowerCase();
      var show = !q || text.indexOf(q) >= 0;
      row.style.display = show ? '' : 'none';
      if (show) any = true;
    });
    var no = app.querySelector('#sourceNoMatch');
    if (no) no.style.display = any ? 'none' : '';
  }

  function onSourceFile(e) {
    var f = e.target.files && e.target.files[0];
    if (!f) return;
    var reader = new FileReader();
    reader.onload = function () {
      try {
        var parsed = JSON.parse(String(reader.result));
        var arr = Array.isArray(parsed) ? parsed : (parsed && Array.isArray(parsed.bookSources) ? parsed.bookSources : [parsed]);
        var n = addImportedSources(arr);
        if (n > 0) {
          state.overlay = null;
          render();
          showToast('成功导入 ' + n + ' 个书源');
        } else {
          showToast('文件中没有识别到书源');
        }
      } catch (err) {
        showToast('解析失败：请选择 Legado 格式的书源 JSON');
      }
    };
    reader.readAsText(f, 'utf-8');
  }

  function addImportedSources(arr) {
    var added = 0;
    arr.forEach(function (it) {
      if (!it || typeof it !== 'object') return;
      var name = String(it.bookSourceName || it.name || '').trim();
      var url = String(it.bookSourceUrl || it.url || '').trim();
      if (!name && !url) return;
      var id = 'imp' + Date.now().toString(36) + Math.floor(Math.random() * 1000);
      state.sources.unshift({ id: id, name: name || ('导入书源 ' + url), url: url, enabled: true, status: 'ok' });
      added++;
    });
    return added;
  }

  /* ======================================================================
   * 导航
   * ==================================================================== */
  function go(screen) {
    if (state.screen === screen) { state.overlay = null; render(); return; }
    state.stack.push({ screen: state.screen });
    state.screen = screen;
    state.overlay = null;
    render();
  }

  function goTab(tab) {
    clearTimeout(searchTimer);
    state.searching = false;
    state.screen = tab;
    state.stack = [];
    state.overlay = null;
    render();
  }

  function back() {
    if (state.overlay) { state.overlay = null; render(); return; }
    if (state.screen === 'reader' && state.reader.menuOpen) { state.reader.menuOpen = false; render(); return; }
    if (state.stack.length) {
      var prev = state.stack.pop();
      state.screen = prev.screen;
      state.overlay = null;
      state.searching = false;
      clearTimeout(searchTimer);
      render();
    } else if (state.screen !== 'home') {
      goTab('home');
    }
  }

  function jumpTo(name) {
    clearTimeout(searchTimer);
    clearTimeout(splashTimer);
    state.searching = false;
    state.overlay = null;
    if (name === 'theme') { state.theme = state.theme === 'dark' ? 'light' : 'dark'; render(); return; }
    if (name === 'empty-shelf') { state.shelf = []; state.screen = 'shelf'; state.stack = []; render(); return; }
    if (name === 'seed-shelf') { state.shelf = SEED_SHELF.map(function (e) { return { bookId: e.bookId, sourceId: e.sourceId, chapter: e.chapter, page: e.page }; }); state.screen = 'shelf'; state.stack = []; render(); return; }
    if (name === 'reset') { state.shelf = SEED_SHELF.map(function (e) { return { bookId: e.bookId, sourceId: e.sourceId, chapter: e.chapter, page: e.page }; }); state.theme = 'light'; state.gender = 'male'; state.chip = '全部'; state.batch = 0; state.stats = { todayMin: 12, totalMin: 126 }; state.bookmarks = [{ id: 'bm1', bookId: 'b02', chapter: 10, excerpt: '星海辽阔，他想守住的东西却很简单。', time: '今天 09:20' }]; state.records = [{ bookId: 'b02', chapter: 10, minutes: 32, time: '今天 09:12' }, { bookId: 'b09', chapter: 3, minutes: 18, time: '昨天 22:40' }]; state.sources = D.sources.map(function (s) { return { id: s.id, name: s.name, url: s.url, enabled: s.enabled, status: 'ok' }; }); state.selectedSources = []; state.detected = false; state.replaceRules = D.replaceRules.map(function (r) { return { id: r.id, name: r.name, pattern: r.pattern, replacement: r.replacement, scope: r.scope, enabled: r.enabled }; }); state.searchHistory = ['间客', '宠妃天下', '玄幻']; goTab('home'); showToast('原型已恢复初始状态'); return; }
    if (name === 'splash') {
      state.screen = 'splash'; state.stack = []; render();
      splashTimer = setTimeout(function () { if (state.screen === 'splash') { state.screen = 'home'; render(); } }, 1700);
      return;
    }
    if (name === 'home' || name === 'shelf' || name === 'my') { goTab(name); return; }
    if (name === 'search') { state.searchInput = ''; state.screen = 'search'; state.stack = ['home']; render(); return; }
    if (name === 'results' || name === 'results-empty') {
      state.searchInput = name === 'results' ? '间客' : '不存在的书';
      state.searchScope = 'all';
      state.stack = ['home'];
      state.screen = 'results';
      state.overlay = null;
      state.searchFor = 'query';
      state.searchTarget = null;
      state.searchQuery = state.searchInput;
      runSearch();
      return;
    }
    if (name === 'detail') { state.detail = { bookId: 'b02', sourceId: 's01' }; state.introExpanded = false; state.screen = 'detail'; state.stack = ['home']; render(); return; }
    if (name === 'reader') {
      state.reader.bookId = 'b02'; state.reader.sourceId = 's01'; state.reader.chapter = 10; state.reader.page = 0;
      state.reader.menuOpen = false; state.reader.tts = false;
      persistReading();
      state.screen = 'reader'; state.stack = ['home'];
      render();
      return;
    }
    if (name === 'toc') { state.tocBookId = 'b02'; state.tocTab = 'toc'; state.screen = 'toc'; state.stack = ['home']; render(); return; }
    if (name === 'sources') { state.screen = 'sources'; state.stack = ['my']; render(); return; }
    if (name === 'bookmarks') { state.screen = 'bookmarks'; state.stack = ['my']; render(); return; }
    if (name === 'records') { state.screen = 'records'; state.stack = ['my']; render(); return; }
    if (name === 'settings') { state.screen = 'settings'; state.stack = ['my']; render(); return; }
    if (name === 'rss') { state.screen = 'rss'; state.stack = ['settings']; render(); return; }
    if (name === 'replace') { state.screen = 'replace'; state.stack = ['settings']; render(); return; }
  }

  /* ======================================================================
   * 搜索
   * ==================================================================== */
  function addHistory(q) {
    state.searchHistory = [q].concat(state.searchHistory.filter(function (x) { return x !== q; })).slice(0, 10);
  }

  function beginSearch(query, opts) {
    opts = opts || {};
    var targetId = opts.targetId || null;
    if (opts.push !== false && state.screen !== 'results') state.stack.push({ screen: state.screen });
    state.screen = 'results';
    state.overlay = null;
    state.searchFor = targetId ? 'book' : 'query';
    state.searchTarget = targetId;
    state.searchQuery = query;
    runSearch();
  }

  function runSearch() {
    state.searching = true;
    state.results = [];
    render();
    clearTimeout(searchTimer);
    searchTimer = setTimeout(function () {
      if (state.screen !== 'results') return;
      state.searching = false;
      state.results = computeResults(state.searchQuery, state.searchFor === 'book' ? state.searchTarget : null);
      render();
    }, 900);
  }

  function submitSearch() {
    var q = state.searchInput.trim();
    if (!q) { showToast('请输入书名、作者或关键词'); return; }
    addHistory(q);
    beginSearch(q);
  }

  /* ======================================================================
   * 阅读器逻辑
   * ==================================================================== */
  function openReader(bookId, chapter, sourceId) {
    var b = bookMap[bookId];
    if (!b) return;
    var entry = shelfEntry(bookId);
    var ch = chapter || (entry ? entry.chapter : 1);
    var r = state.reader;
    r.bookId = bookId;
    r.sourceId = sourceId || (entry ? entry.sourceId : state.sources[0].id);
    r.chapter = Math.min(Math.max(1, parseInt(ch, 10) || 1), D.chapterCount);
    r.page = 0;
    r.menuOpen = false;
    r.tts = false;
    r.ttsPaused = false;
    persistReading();
    state._resetReaderScroll = true;
    if (state.screen !== 'reader') state.stack.push({ screen: state.screen });
    state.screen = 'reader';
    state.overlay = null;
    render();
  }

  function readerNextChapter() {
    var r = state.reader;
    if (r.chapter >= D.chapterCount) { showToast('已经是最后一章了'); return; }
    r.chapter++;
    r.page = 0;
    persistReading();
    touchReading(1);
    state._resetReaderScroll = true;
    render();
  }

  function readerPrevChapter() {
    var r = state.reader;
    if (r.chapter <= 1) { showToast('已经是第一章了'); return; }
    r.chapter--;
    var pages = getChapterPages(r.bookId, r.chapter, r.fontSize, r.lineHeight);
    r.page = pages.length - 1;
    persistReading();
    touchReading(1);
    state._resetReaderScroll = true;
    render();
  }

  function jumpChapter(n) {
    var r = state.reader;
    n = Math.min(Math.max(1, parseInt(n, 10) || 1), D.chapterCount);
    if (n === r.chapter) return;
    r.chapter = n;
    r.page = 0;
    persistReading();
    touchReading(1);
    state._resetReaderScroll = true;
    render();
  }

  function readerNextPage() {
    var r = state.reader;
    if (r.pageMode === 'scroll') {
      var sc = app.querySelector('[data-scroll="readerScroll"]');
      if (sc) sc.scrollBy({ top: 320, behavior: 'smooth' });
      return;
    }
    var pages = getChapterPages(r.bookId, r.chapter, r.fontSize, r.lineHeight);
    if (r.page < pages.length - 1) {
      r.page++;
      persistReading();
      render();
    } else {
      readerNextChapter();
    }
  }

  function readerPrevPage() {
    var r = state.reader;
    if (r.pageMode === 'scroll') {
      var sc = app.querySelector('[data-scroll="readerScroll"]');
      if (sc) sc.scrollBy({ top: -320, behavior: 'smooth' });
      return;
    }
    if (r.page > 0) {
      r.page--;
      persistReading();
      render();
    } else {
      readerPrevChapter();
    }
  }

  function readerBookmark() {
    var r = state.reader;
    var exists = state.bookmarks.some(function (m) { return m.bookId === r.bookId && m.chapter === r.chapter; });
    if (exists) { showToast('本章已添加过书签'); return; }
    var pars = paragraphs(r.bookId, r.chapter);
    state.bookmarks.unshift({
      id: 'bm' + Date.now().toString(36),
      bookId: r.bookId,
      chapter: r.chapter,
      excerpt: pars[0].slice(0, 38) + '…',
      time: '刚刚'
    });
    render();
    showToast('已添加书签');
  }

  function toggleShelf(bookId, sourceId) {
    var idx = -1;
    for (var i = 0; i < state.shelf.length; i++) if (state.shelf[i].bookId === bookId) { idx = i; break; }
    if (idx >= 0) {
      state.shelf.splice(idx, 1);
      showToast('已移出书架');
    } else {
      state.shelf.unshift({ bookId: bookId, sourceId: sourceId || state.sources[0].id, chapter: 1, page: 0 });
      showToast('已加入书架');
    }
    render();
  }

  /* ======================================================================
   * 动作分发
   * ==================================================================== */
  function handleAction(action, el) {
    switch (action) {
      case 'tab': goTab(el.getAttribute('data-tab')); break;
      case 'back': back(); break;
      case 'close-overlay': state.overlay = null; render(); break;
      case 'go': go(el.getAttribute('data-to')); break;
      case 'go-search': state.searchInput = ''; go('search'); break;
      case 'gender':
        state.gender = el.getAttribute('data-gender');
        state.chip = '全部';
        state.batch = 0;
        render();
        break;
      case 'chip': state.chip = el.getAttribute('data-chip'); render(); break;
      case 'shuffle': state.batch = (state.batch + 1) % 4; render(); showToast('已为你换一批好书'); break;
      case 'toast': showToast(el.getAttribute('data-text') || '原型演示'); break;

      case 'card-search': {
        var bk = bookMap[el.getAttribute('data-book')];
        if (!bk) break;
        state.searchInput = bk.title;
        beginSearch(bk.title, { targetId: bk.id, push: true });
        break;
      }
      case 'submit-search': submitSearch(); break;
      case 'pick-word':
        state.searchInput = el.getAttribute('data-word') || '';
        submitSearch();
        break;
      case 'clear-search':
        state.searchInput = '';
        render();
        setTimeout(function () { var si = app.querySelector('[data-input="search"]'); if (si) si.focus(); }, 0);
        break;
      case 'clear-history': state.searchHistory = []; render(); showToast('已清空搜索历史'); break;
      case 'search-scope': state.searchScope = el.getAttribute('data-scope'); render(); break;
      case 'search-retry': runSearch(); break;

      case 'open-detail': {
        state.detail = { bookId: el.getAttribute('data-book'), sourceId: el.getAttribute('data-source') };
        state.introExpanded = false;
        go('detail');
        break;
      }
      case 'toggle-shelf': toggleShelf(el.getAttribute('data-book'), el.getAttribute('data-source')); break;
      case 'toggle-intro': state.introExpanded = !state.introExpanded; render(); break;
      case 'choose-source': {
        var sid = el.getAttribute('data-source');
        if (state.detail) state.detail.sourceId = sid;
        state.overlay = null;
        render();
        showToast('已切换书源：' + findSource(sid).name);
        break;
      }

      case 'open-reader': {
        var bId = el.getAttribute('data-book');
        var ch = el.getAttribute('data-chapter');
        var sid2 = el.getAttribute('data-source');
        openReader(bId, ch ? parseInt(ch, 10) : undefined, sid2 || undefined);
        break;
      }
      case 'open-toc':
        state.tocBookId = el.getAttribute('data-book') || state.reader.bookId;
        state.tocTab = 'toc';
        go('toc');
        break;
      case 'toc-tab': state.tocTab = el.getAttribute('data-tab'); render(); break;
      case 'toc-open': {
        var tb = el.getAttribute('data-book');
        var tc = parseInt(el.getAttribute('data-chapter'), 10);
        var te = shelfEntry(tb);
        openReader(tb, tc, te ? te.sourceId : undefined);
        break;
      }
      case 'open-bookmark':
        openReader(el.getAttribute('data-book'), parseInt(el.getAttribute('data-chapter'), 10));
        break;
      case 'delete-bookmark':
        state.bookmarks = state.bookmarks.filter(function (m) { return m.id !== el.getAttribute('data-id'); });
        render();
        showToast('已删除书签');
        break;

      case 'reader-toggle-menu':
        state.reader.menuOpen = !state.reader.menuOpen;
        render();
        break;
      case 'reader-exit':
        state.reader.menuOpen = false;
        state.reader.tts = false;
        state.reader.ttsPaused = false;
        back();
        break;
      case 'reader-next-page': readerNextPage(); break;
      case 'reader-prev-page': readerPrevPage(); break;
      case 'reader-next-chapter': readerNextChapter(); break;
      case 'reader-prev-chapter': readerPrevChapter(); break;
      case 'reader-tts':
        state.reader.tts = true;
        state.reader.ttsPaused = false;
        state.reader.menuOpen = false;
        render();
        showToast('开始朗读');
        break;
      case 'reader-tts-pause':
        state.reader.ttsPaused = !state.reader.ttsPaused;
        render();
        break;
      case 'reader-tts-close':
        state.reader.tts = false;
        state.reader.ttsPaused = false;
        render();
        break;
      case 'reader-bookmark': readerBookmark(); break;

      case 'font-step': {
        var v = Math.min(28, Math.max(14, state.reader.fontSize + parseInt(el.getAttribute('data-step'), 10)));
        state.reader.fontSize = v;
        applyReaderPreview();
        var inp = app.querySelector('input[data-live="fontSize"]');
        if (inp) inp.value = v;
        var lab = app.querySelector('[data-val="fontSize"]');
        if (lab) lab.textContent = v + 'px';
        break;
      }
      case 'reader-font':
        state.reader.font = el.getAttribute('data-font');
        state.reader.lineHeight = state.reader.lineHeight;
        render();
        break;
      case 'reader-page-mode':
        state.reader.pageMode = el.getAttribute('data-mode');
        state.reader.page = 0;
        if (state.reader.pageMode === 'scroll') state._resetReaderScroll = true;
        render();
        break;
      case 'reader-theme':
        state.reader.rtheme = el.getAttribute('data-theme');
        render();
        break;

      case 'open-overlay':
        state.overlay = { name: el.getAttribute('data-name') };
        if (state.overlay.name === 'confirmDelete') state.overlay.count = state.selectedSources.length;
        render();
        break;

      case 'toggle-shelf-layout':
        state.shelfLayout = state.shelfLayout === 'grid' ? 'list' : 'grid';
        state.overlay = null;
        render();
        showToast(state.shelfLayout === 'list' ? '已切换为列表视图' : '已切换为网格视图');
        break;
      case 'clear-shelf':
        state.shelf = [];
        state.overlay = null;
        render();
        showToast('书架已清空');
        break;
      case 'toggle-theme':
        state.theme = state.theme === 'dark' ? 'light' : 'dark';
        render();
        showToast(state.theme === 'dark' ? '已切换至深色模式' : '已切换至浅色模式');
        break;

      case 'source-tab': state.sourceTab = el.getAttribute('data-tab'); render(); break;
      case 'toggle-source': {
        var id = el.getAttribute('data-id');
        var i = state.selectedSources.indexOf(id);
        if (i >= 0) state.selectedSources.splice(i, 1); else state.selectedSources.push(id);
        render();
        break;
      }
      case 'toggle-all-sources':
        state.selectedSources = state.selectedSources.length === state.sources.length ? [] : state.sources.map(function (s) { return s.id; });
        render();
        break;
      case 'clear-source-query':
        state.sourceQuery = '';
        render();
        setTimeout(function () { var si2 = app.querySelector('[data-focus="sourceSearch"]'); if (si2) si2.focus(); }, 0);
        break;
      case 'delete-selected':
        if (!state.selectedSources.length) break;
        state.overlay = { name: 'confirmDelete', count: state.selectedSources.length };
        render();
        break;
      case 'confirm-delete-sources': {
        var n = state.selectedSources.length;
        state.sources = state.sources.filter(function (s) { return state.selectedSources.indexOf(s.id) < 0; });
        state.selectedSources = [];
        state.overlay = null;
        render();
        showToast('已删除 ' + n + ' 个书源');
        break;
      }
      case 'enable-selected':
      case 'disable-selected': {
        var en = action === 'enable-selected';
        var cnt = 0;
        state.sources.forEach(function (s) {
          if (state.selectedSources.indexOf(s.id) >= 0) { s.enabled = en; cnt++; }
        });
        if (!cnt) break;
        render();
        showToast('已' + (en ? '启用' : '禁用') + ' ' + cnt + ' 个书源');
        break;
      }
      case 'detect-invalid': {
        var marked = 0;
        state.sources.forEach(function (s) {
          if (s.status === 'invalid') return;
          if (s.id === 's03' || s.id === 's10') { s.status = 'invalid'; marked++; }
        });
        state.detected = true;
        render();
        showToast(marked ? '检测完成：' + marked + ' 个书源失效，可勾选后删除' : '未发现新的失效书源');
        break;
      }
      case 'import-url': {
        var input = app.querySelector('#importUrlInput');
        var text = input ? input.value.trim() : '';
        if (!text) { showToast('请粘贴书源链接或 JSON'); break; }
        var added = 0;
        if (text.charAt(0) === '[' || text.charAt(0) === '{') {
          try {
            var parsed = JSON.parse(text);
            var arr = Array.isArray(parsed) ? parsed : [parsed];
            added = addImportedSources(arr);
          } catch (e) { showToast('JSON 解析失败，请检查书源格式'); break; }
        } else {
          var url = text;
          var host = url.replace(/^https?:\/\//, '').split('/')[0] || '网络书源';
          state.sources.unshift({ id: 'imp' + Date.now().toString(36), name: '导入书源 · ' + host, url: url, enabled: true, status: 'ok' });
          added = 1;
        }
        if (added) {
          state.overlay = null;
          state.sourceTab = 'local';
          render();
          showToast('成功导入 ' + added + ' 个书源');
        } else {
          showToast('没有识别到有效书源');
        }
        break;
      }
      case 'import-file': {
        var fi = app.querySelector('#sourceFileInput');
        if (fi) fi.click();
        break;
      }
      case 'import-clipboard': {
        if (!navigator.clipboard || !navigator.clipboard.readText) { showToast('当前浏览器不支持读取剪贴板，请使用文件导入'); break; }
        navigator.clipboard.readText().then(function (text) {
          var t = (text || '').trim();
          if (!t) { showToast('剪贴板为空'); return; }
          try {
            var p = JSON.parse(t);
            var arr = Array.isArray(p) ? p : [p];
            var n = addImportedSources(arr);
            if (n) { state.overlay = null; state.sourceTab = 'local'; render(); showToast('成功导入 ' + n + ' 个书源'); }
            else showToast('剪贴板内容不是有效的书源');
          } catch (e) {
            // 也可作为链接处理
            if (/^https?:\/\//.test(t)) {
              state.sources.unshift({ id: 'imp' + Date.now().toString(36), name: '导入书源 · ' + t.replace(/^https?:\/\//, '').split('/')[0], url: t, enabled: true, status: 'ok' });
              state.overlay = null; state.sourceTab = 'local'; render(); showToast('成功导入 1 个书源');
            } else {
              showToast('剪贴板内容不是有效的书源 JSON');
            }
          }
        }).catch(function () { showToast('无法读取剪贴板，请使用文件或链接导入'); });
        break;
      }

      case 'toggle-replace': {
        var rid = el.getAttribute('data-id');
        state.replaceRules.forEach(function (r) { if (r.id === rid) r.enabled = !r.enabled; });
        render();
        break;
      }
      case 'rss-tab': state.rssTab = el.getAttribute('data-tab'); render(); break;

      case 'backup-local':
        state.backupTime = '刚刚';
        state.overlay = null;
        render();
        showToast('本地备份成功：qingjian_backup.zip');
        break;
      case 'restore-backup':
        state.overlay = null;
        render();
        showToast('已从最近一次备份恢复');
        break;
      case 'confirm-clear-cache':
        state.overlay = null;
        render();
        showToast('缓存已清理');
        break;

      default: break;
    }
  }

  /* ======================================================================
   * 事件绑定
   * ==================================================================== */
  app.addEventListener('click', function (e) {
    var t = e.target;
    if (!t || !t.closest) return;
    var btn = t.closest('[data-action]');
    if (!btn) return;
    var action = btn.getAttribute('data-action');
    // 文章/书签内的独立按钮优先（closest 已保证）
    handleAction(action, btn);
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      if (state.overlay) { state.overlay = null; render(); }
      else if (state.screen === 'reader' && state.reader.menuOpen) { state.reader.menuOpen = false; render(); }
      else if (state.screen === 'splash') return;
      else back();
    }
  });

  /* 原型侧栏导航 */
  function updatePanel() {
    $$('.proto-group button[data-jump]').forEach(function (b) {
      var j = b.getAttribute('data-jump');
      var on = false;
      if (j === 'results') on = state.screen === 'results' && !state.searching && state.searchQuery !== '不存在的书';
      else if (j === 'results-empty') on = state.screen === 'results' && state.searchQuery === '不存在的书';
      else if (j === 'theme') on = state.theme === 'dark';
      else if (j === 'empty-shelf') on = false;
      else on = (j === state.screen);
      b.classList.toggle('on', !!on);
    });
  }

  function initPanel() {
    $$('.proto-group button[data-jump]').forEach(function (b) {
      b.addEventListener('click', function () { jumpTo(b.getAttribute('data-jump')); });
    });
  }

  /* ======================================================================
   * 启动
   * ==================================================================== */
  initPanel();
  render();
  splashTimer = setTimeout(function () {
    if (state.screen === 'splash') { state.screen = 'home'; render(); }
  }, 1500);

  // 重开页面时允许侧栏直接定位（#home / #reader / #reader~menu~rt=parchment 等，便于截图验收）
  if (location.hash) {
    var hashParts = location.hash.replace('#', '').split('~');
    var h = hashParts[0];
    if (hashParts.indexOf('dark') >= 0) state.theme = 'dark';
    if (h) {
      clearTimeout(splashTimer);
      jumpTo(h);
      var extra = false;
      var rt = hashParts.filter(function (x) { return x.indexOf('rt=') === 0; })[0];
      if (h === 'reader') {
        if (hashParts.indexOf('menu') >= 0) { state.reader.menuOpen = true; extra = true; }
        if (hashParts.indexOf('style') >= 0) { state.overlay = { name: 'readerStyle' }; extra = true; }
        if (hashParts.indexOf('scroll') >= 0) { state.reader.pageMode = 'scroll'; extra = true; }
      }
      if (rt) { state.reader.rtheme = rt.slice(3); extra = true; }
      if (h === 'sources' && hashParts.indexOf('import') >= 0) { state.overlay = { name: 'importSource' }; extra = true; }
      if (h === 'detail' && hashParts.indexOf('change') >= 0) { state.overlay = { name: 'changeSource' }; extra = true; }
      if (extra) render();
    } else if (hashParts.indexOf('dark') >= 0) { render(); }
  }
})();
