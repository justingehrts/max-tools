// The public page: everything a station needs day to day, no login. Uses LIB (configurator/src/lib.js) for the address lists.
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var BASE = CFG.base.replace(/\/$/, '');
  var MARKETS = CFG.markets, byId = {};
  MARKETS.forEach(function (m) { byId[m.id] = m; });
  var STORE = 'maxtools.public.market';
  var market = null;

  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function store(get, val) { try { if (get) return localStorage.getItem(STORE); localStorage.setItem(STORE, val); } catch (e) { /* private mode etc. */ } return null; }

  // ---------------------------------------------------------------- copy + toast
  var toastTimer;
  function toast(msg) { var t = $('toast'); t.textContent = msg; t.hidden = false; clearTimeout(toastTimer); toastTimer = setTimeout(function () { t.hidden = true; }, 1800); }
  function copy(text, what) {
    function ok() { toast('Copied ' + what); }
    function fallback() {
      var ta = document.createElement('textarea'); ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); ok(); } catch (e) { toast('Copy failed. Select the text and press Ctrl+C.'); }
      document.body.removeChild(ta);
    }
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(ok, fallback); else fallback();
  }
  document.addEventListener('click', function (ev) {
    var b = ev.target.closest('[data-copy]'); if (b) copy(b.getAttribute('data-copy'), b.getAttribute('data-what'));
  });
  $('copy-all').addEventListener('click', function () { copy(LIB.allRecordUrls(CFG.recordsBase).join('\n'), 'all 28 links'); });

  // ---------------------------------------------------------------- freshness of each layer (one line at the top of its tab)
  function fmtTime(iso) {
    var d = new Date(iso); if (isNaN(d)) return 'unknown';
    var t = d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
    return d.toDateString() === new Date().toDateString() ? t : d.toLocaleDateString([], { month: 'short', day: 'numeric' }) + ', ' + t;
  }
  function fetchJson(url) { return fetch(url, { cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; }); }
  /** iso = time of the last successful run (or null if the status page could not be read); limit = hours before it counts as outdated; extra = optional second line; forceBad = outdated for another reason */
  function showFresh(id, iso, limit, extra, forceBad, warn) {
    var el = $(id); if (!el) return;
    var h = iso ? LIB.hoursOld(iso) : Infinity, bad = forceBad || !(h <= limit);
    el.textContent = '';
    var main = document.createElement('span');
    if (!iso) main.textContent = "⚠️ Warning: can't read the status page, so it is unknown whether this data is current.";
    else if (bad) main.textContent = '⚠️ Warning: Outdated data. Last successful run: ' + fmtTime(iso) + ' (' + LIB.agoText(h) + ')';
    else { var dot = document.createElement('span'); dot.className = 'dot'; dot.setAttribute('aria-hidden', 'true'); el.appendChild(dot); main.textContent = 'Updated ' + fmtTime(iso) + ' (' + LIB.agoText(h) + ')'; }
    el.appendChild(main);
    [].concat(extra || []).forEach(function (line) { var s = document.createElement('span'); s.className = 'sub'; s.textContent = line; el.appendChild(s); });
    el.classList.toggle('bad', bad);
    el.classList.toggle('warn', !bad && !!warn);
  }
  /** Names of the markets whose files failed to render in the last build (their last good files are still being served). */
  function olderMarkets(failed) {
    var names = {}, out = [];
    CFG.markets.forEach(function (m) { names[m.id] = m.name; });
    (Array.isArray(failed) ? failed : []).forEach(function (f) {
      var m = /^markets\/([a-z0-9-]+)\//.exec(f && f.file || ''), n = m ? (names[m[1]] || m[1]) : 'Ohio (original addresses)';
      if (out.indexOf(n) < 0) out.push(n);
    });
    return out.sort();
  }
  function loadStatus() {
    fetchJson(BASE + '/ffg/status.json').then(function (st) {
      if (!st) return showFresh('fresh-ffg', null, 0);
      var dt = LIB.ffgDataTime(st.grib), extra = dt ? 'Rainfall data from ' + (st.source || '').replace(/\s*\S*$/, '').trim() + ' valid ' + fmtTime(dt) + ' (' + LIB.agoText(LIB.hoursOld(dt)) + ')' : '';
      var lines = extra ? [extra] : [], older = olderMarkets(st.failed);
      if (older.length) lines.push('\u26a0\ufe0f ' + older.length + (older.length === 1 ? ' market is' : ' markets are') + ' using older files because the newest build failed for them: ' + older.join('; ') + '.');
      showFresh('fresh-ffg', st.generatedUtc, LIB.STALE_AFTER.ffg, lines, !!dt && LIB.hoursOld(dt) > LIB.FFG_DATA_STALE_HOURS, older.length > 0);
    });
    fetchJson(CFG.recordsBase + '/status.json').then(function (st) { showFresh('fresh-records', st && st.generatedUtc, LIB.STALE_AFTER.records); });
    // river flood dots: its own repo and status file (updated_utc is "YYYY-MM-DD HH:MM UTC")
    fetchJson(CFG.riverBase + '/status.json').then(function (st) {
      var m = st && /^(\d{4}-\d{2}-\d{2}) (\d{2}:\d{2}) UTC$/.exec(st.updated_utc || '');
      showFresh('fresh-river', m ? m[1] + 'T' + m[2] + ':00Z' : null, LIB.STALE_AFTER.river, m ? (st.gauges_shown || 0) + ' gauges shown' : '');
    });
  }

  // ---------------------------------------------------------------- the default color ramp and the presets
  (function () {
    var short = ['<0.5', '0.5-0.75', '0.75-1', '1-1.5', '1.5-2', '2-3', '3+'];
    var sc = $('ramp-scale'), list = $('ramp-list'); if (!sc || !list) return;
    short.forEach(function (s) { var e = document.createElement('span'); e.textContent = s; sc.appendChild(e); });
    var cap = document.createElement('div'); cap.className = 'rscale'; cap.style.margin = '0 0 .6rem'; cap.textContent = 'Flash flood guidance, inches of rain (most urgent band on the left)';
    sc.parentNode.insertBefore(cap, sc);
    LIB.PRESETS.forEach(function (p) {
      var d = document.createElement('div'); d.className = 'ramp';
      var n = document.createElement('div'); var nm = document.createElement('span'); nm.className = 'rname'; nm.textContent = p.name; n.appendChild(nm);
      if (p.id === 'standard') { var b = document.createElement('span'); b.className = 'rbadge'; b.textContent = 'Default'; n.appendChild(b); }
      var note = document.createElement('div'); note.className = 'rnote'; note.textContent = p.note;
      var strip = document.createElement('div'); strip.className = 'rstrip'; strip.setAttribute('role', 'img');
      strip.setAttribute('aria-label', p.name + ' colors for the seven bands, most urgent first: ' + p.colors.join(', '));
      p.colors.forEach(function (c, i) { var s = document.createElement('span'); s.style.background = c; s.title = LIB.bandLabel(i); strip.appendChild(s); });
      var pic = document.createElement('img'); pic.className = 'rpic'; pic.loading = 'lazy'; pic.width = 1100; pic.height = 619;
      pic.alt = 'The ' + p.name + ' colors on a sample 6-hour flash flood threshold map of central Ohio, as seen in Max';
      pic.src = CFG.base + '/help/images/ffg-sample-' + p.id + '.jpg'; pic.onerror = function () { pic.remove(); };
      d.appendChild(n); d.appendChild(note); d.appendChild(strip); d.appendChild(pic); list.appendChild(d);
    });
  })();


  // ---------------------------------------------------------------- probabilistic precipitation (own repo + Pages site: nws-prob-precip)
  // Fixed addresses <pppBase>/co/<24hr|48hr>/<product>/12z_dayN.kmz. A KMZ is a zip holding one .kml of colored polygons (KML colors are aabbggrr).
  // The preview fetches the selected KMZ, unzips it here, and draws the polygons with Leaflet (loaded from a CDN when the tab is first opened).
  var LEAFLET = { js: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.js', jsHash: 'sha384-cxOPjt7s7Iz04uaHJceBmS+qpjv2JkIHNVcuOrM+YHwZOmJGBXI00mdUXEq65HTH',
                  css: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.css', cssHash: 'sha384-sHL9NAb7lN7rfvG5lfHpm643Xkcjzp4jFvuavGOndn6pjVqS6ny56CAt3nsEVT4H' };
  var TILES = { base: 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}',
                ref: 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Reference/MapServer/tile/{z}/{y}/{x}',
                attr: 'Tiles &copy; Esri &mdash; Esri, DeLorme, NAVTEQ' };
  var PPP_HAZ = { snow: { label: 'Snow', amounts: ['2', '4', '6', '8'] }, rain: { label: 'Rain', amounts: ['0p25', '0p50', '1', '2'] }, ice: { label: 'Ice (freezing rain)', amounts: ['0p01', '0p10', '0p25'] } };
  var PPP_WIN = [['24hr', '12z_day1', '24 hours'], ['24hr', '12z_day2', '24 hours'], ['48hr', '12z_day2', '48 hours']];
  var ppp = { haz: 'snow', prod: 'expected', win: 0, status: null, map: null, layer: null, items: [], token: 0, opened: false, leaflet: null };
  function pppSlug(haz, prod) { return prod === 'expected' ? haz + '_expected' : haz + '_prob_gt_' + prod + 'in'; }
  function pppAmt(a) { return a.replace('p', '.'); }
  function pppUrl(haz, prod, w) { var W = PPP_WIN[w]; return CFG.pppBase + '/co/' + W[0] + '/' + pppSlug(haz, prod) + '/' + W[1] + '.kmz'; }
  function pppWinText(w) {
    var W = PPP_WIN[w], s = ppp.status && ppp.status.windows && ppp.status.windows[W[0]] && ppp.status.windows[W[0]][W[1]];
    if (ppp.status && !s) return W[2] + ' (none this cycle)';
    if (!s) return W[2] + ' ending 12Z day ' + W[1].slice(-1);
    var d = new Date(s.endsUtc); return W[2] + ' ending ' + (isNaN(d) ? s.endsUtc : d.toLocaleString([], { weekday: 'short', hour: 'numeric' }));
  }
  function pppFill(sel, rows, value) {
    sel.textContent = '';
    rows.forEach(function (r) { var o = document.createElement('option'); o.value = r[0]; o.textContent = r[1]; sel.appendChild(o); });
    sel.value = value;
  }
  function pppControls() {
    pppFill($('ppp-haz'), Object.keys(PPP_HAZ).map(function (h) { return [h, PPP_HAZ[h].label]; }), ppp.haz);
    var prods = [['expected', 'Expected amount']].concat(PPP_HAZ[ppp.haz].amounts.map(function (a) { return [a, 'Chance of ' + pppAmt(a) + ' in or more']; }));
    if (!prods.some(function (p) { return p[0] === ppp.prod; })) ppp.prod = 'expected';
    pppFill($('ppp-prod'), prods, ppp.prod);
    pppFill($('ppp-win'), PPP_WIN.map(function (w, i) { return [String(i), pppWinText(i)]; }), String(ppp.win));
    var url = pppUrl(ppp.haz, ppp.prod, ppp.win);
    $('ppp-url').textContent = url; $('ppp-copy').setAttribute('data-copy', url); $('ppp-copy').setAttribute('data-what', 'the probabilistic precip link');
    var W = PPP_WIN[ppp.win], none = ppp.status && !(ppp.status.windows && ppp.status.windows[W[0]] && ppp.status.windows[W[0]][W[1]]);
    $('ppp-note').textContent = none ? 'This period has no forecast in the current cycle, so the address returns an empty layer (nothing is drawn) until one exists.' : '';
  }
  function pppAll() {
    var t = $('ppp-all'); if (t.childNodes.length) return;
    Object.keys(PPP_HAZ).forEach(function (h) {
      ['expected'].concat(PPP_HAZ[h].amounts).forEach(function (p) {
        PPP_WIN.forEach(function (W, w) {
          var url = pppUrl(h, p, w), tr = document.createElement('tr'), th = document.createElement('th'), td = document.createElement('td'), tb = document.createElement('td'), b = document.createElement('button');
          th.textContent = PPP_HAZ[h].label + ' - ' + (p === 'expected' ? 'expected' : pppAmt(p) + ' in or more') + ' - ' + PPP_WIN[w][2] + (w === 1 ? ' (day 2)' : w === 0 ? ' (day 1)' : ' (day 2)');
          td.className = 'url'; td.textContent = url; b.type = 'button'; b.className = 'small'; b.textContent = 'Copy'; b.setAttribute('data-copy', url); b.setAttribute('data-what', 'the address');
          b.setAttribute('aria-label', 'Copy ' + th.textContent); tb.appendChild(b); tr.appendChild(th); tr.appendChild(td); tr.appendChild(tb); t.appendChild(tr);
        });
      });
    });
  }
  function pppEnsureLeaflet() {
    if (ppp.leaflet) return ppp.leaflet;
    ppp.leaflet = new Promise(function (resolve, reject) {
      if (window.L && window.L.map) return resolve();
      var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = LEAFLET.css; l.integrity = LEAFLET.cssHash; l.crossOrigin = 'anonymous'; document.head.appendChild(l);
      var s = document.createElement('script'); s.src = LEAFLET.js; s.integrity = LEAFLET.jsHash; s.crossOrigin = 'anonymous';
      s.onload = function () { resolve(); }; s.onerror = function () { ppp.leaflet = null; reject(new Error('map library')); }; document.head.appendChild(s);
    });
    return ppp.leaflet;
  }
  function pppMap() {
    if (ppp.map) { ppp.map.invalidateSize(); return ppp.map; }
    var m = window.L.map('ppp-map', { preferCanvas: true, worldCopyJump: false }).setView([38.5, -96], 4);
    window.L.tileLayer(TILES.base, { attribution: TILES.attr, maxZoom: 10 }).addTo(m);
    m.createPane('pppLabels'); m.getPane('pppLabels').style.zIndex = 650; m.getPane('pppLabels').style.pointerEvents = 'none';
    window.L.tileLayer(TILES.ref, { pane: 'pppLabels', maxZoom: 10 }).addTo(m);
    ppp.map = m; return m;
  }
  // Read the first file of a zip (a KMZ holds one .kml) with the browser's own inflate; no library needed.
  function pppUnzip(buf) {
    var v = new DataView(buf), n = v.byteLength, i = n - 22;
    for (; i >= 0 && v.getUint32(i, true) !== 0x06054b50; i--) { /* find the end-of-central-directory record */ }
    if (i < 0) throw new Error('not a zip file');
    var cd = v.getUint32(i + 16, true);
    if (v.getUint32(cd, true) !== 0x02014b50) throw new Error('bad zip directory');
    var method = v.getUint16(cd + 10, true), csize = v.getUint32(cd + 20, true), lo = v.getUint32(cd + 42, true);
    if (v.getUint32(lo, true) !== 0x04034b50) throw new Error('bad zip entry');
    var start = lo + 30 + v.getUint16(lo + 26, true) + v.getUint16(lo + 28, true), data = new Uint8Array(buf, start, csize);
    if (method === 0) return Promise.resolve(new TextDecoder().decode(data));
    if (method !== 8 || typeof DecompressionStream === 'undefined') return Promise.reject(new Error('this browser cannot unzip the file'));
    return new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text();
  }
  function pppParse(kml) {
    var doc = new DOMParser().parseFromString(kml, 'application/xml');
    if (doc.getElementsByTagName('parsererror').length) throw new Error('could not read the layer');
    var colors = {}, styles = doc.getElementsByTagName('Style'), k, out = [];
    function bgr(c) { c = String(c || '').trim(); return /^[0-9a-fA-F]{8}$/.test(c) ? '#' + c.slice(6, 8) + c.slice(4, 6) + c.slice(2, 4) : '#888888'; }
    for (k = 0; k < styles.length; k++) { var cn = styles[k].getElementsByTagName('color')[0]; if (cn) colors[styles[k].getAttribute('id')] = bgr(cn.textContent); }
    function ring(node) {
      var c = node && node.getElementsByTagName('coordinates')[0]; if (!c) return null;
      var pts = c.textContent.trim().split(/\s+/), r = [];
      for (var q = 0; q < pts.length; q++) { var p = pts[q].split(','), lo = parseFloat(p[0]), la = parseFloat(p[1]); if (isFinite(lo) && isFinite(la)) r.push([la, lo]); }
      return r.length > 2 ? r : null;
    }
    var pms = doc.getElementsByTagName('Placemark');
    for (k = 0; k < pms.length; k++) {
      var pm = pms[k], su = pm.getElementsByTagName('styleUrl')[0], nm = pm.getElementsByTagName('name')[0], ds = pm.getElementsByTagName('description')[0];
      var polys = pm.getElementsByTagName('Polygon');
      for (var pi = 0; pi < polys.length; pi++) {
        var outer = ring(polys[pi].getElementsByTagName('outerBoundaryIs')[0]); if (!outer) continue;
        var rings = [outer], inner = polys[pi].getElementsByTagName('innerBoundaryIs');
        for (var ii = 0; ii < inner.length; ii++) { var h = ring(inner[ii]); if (h) rings.push(h); }
        out.push({ name: nm ? nm.textContent : '', desc: ds ? ds.textContent : '', color: colors[su ? su.textContent.replace('#', '') : ''] || '#888888', rings: rings });
      }
    }
    return out;
  }
  function pppLegend(items) {
    var seen = {}, rows = [], ul = $('ppp-legend'); ul.textContent = '';
    items.forEach(function (it) { var key = it.name + '|' + it.color; if (!seen[key]) { seen[key] = 1; rows.push(it); } });
    rows.sort(function (a, b) { return (parseFloat(a.name) || 0) - (parseFloat(b.name) || 0); });
    rows.forEach(function (it) { var li = document.createElement('li'), sw = document.createElement('i'), tx = document.createElement('span'); sw.style.background = it.color; tx.textContent = it.name; li.appendChild(sw); li.appendChild(tx); ul.appendChild(li); });
  }
  function pppDraw(items) {
    if (ppp.layer) { ppp.map.removeLayer(ppp.layer); ppp.layer = null; }
    var L = window.L, rend = L.canvas({ padding: 0.3 }), op = parseFloat($('ppp-op').value) || 0.8, g = L.layerGroup();
    items.forEach(function (it) {
      var poly = L.polygon(it.rings, { renderer: rend, stroke: false, fillColor: it.color, fillOpacity: op });
      poly.on('click', function (e) { var d = document.createElement('div'); d.textContent = it.name; L.popup().setLatLng(e.latlng).setContent(d).openOn(ppp.map); });
      g.addLayer(poly);
    });
    g.addTo(ppp.map); ppp.layer = g;
  }
  function pppLoad() {
    var my = ++ppp.token, st = $('ppp-status'), url = pppUrl(ppp.haz, ppp.prod, ppp.win);
    st.textContent = 'Loading the layer...'; $('ppp-legend').textContent = '';
    pppEnsureLeaflet().then(function () { if (my !== ppp.token) return; pppMap(); return fetch(url, { cache: 'no-cache' }); }).then(function (r) {
      if (!r || my !== ppp.token) return null; if (!r.ok) throw new Error('the layer could not be loaded (' + r.status + ')'); return r.arrayBuffer();
    }).then(function (buf) { return buf && my === ppp.token ? pppUnzip(buf) : null; }).then(function (kml) {
      if (kml === null || my !== ppp.token) return;
      var items = pppParse(kml); ppp.items = items; pppDraw(items); pppLegend(items);
      if (!items.length) { st.textContent = 'Nothing is forecast for this layer in the current cycle (an empty layer: Max shows nothing).'; return; }
      var m = /ValidEnd\s+(\d{4}-\d\d-\d\d) (\d\d:\d\d)/.exec(items[0].desc), when = '';
      if (m) { var d = new Date(m[1] + 'T' + m[2] + ':00Z'); when = ' Valid until ' + d.toLocaleString([], { weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric' }) + '.'; }
      st.textContent = items.length.toLocaleString() + ' areas.' + when + ' Click an area for its value.';
    }).catch(function (e) { if (my === ppp.token) st.textContent = 'Preview unavailable: ' + (e && e.message ? e.message : 'unknown error') + '. The address itself still works.'; });
  }
  function pppOpen() {
    if (!ppp.opened) { ppp.opened = true; pppLoad(); } else if (ppp.map) { ppp.map.invalidateSize(); }
  }
  function pppChanged() { pppControls(); pppLoad(); }
  $('ppp-haz').addEventListener('change', function () { ppp.haz = this.value; ppp.prod = 'expected'; pppChanged(); });
  $('ppp-prod').addEventListener('change', function () { ppp.prod = this.value; pppChanged(); });
  $('ppp-win').addEventListener('change', function () { ppp.win = parseInt(this.value, 10) || 0; pppChanged(); });
  $('ppp-op').addEventListener('input', function () { var v = parseFloat(this.value) || 0.8; if (ppp.layer) ppp.layer.eachLayer(function (l) { l.setStyle({ fillOpacity: v }); }); });
  $('ppp-all-d').addEventListener('toggle', function () { if (this.open) pppAll(); });
  pppControls();
  fetchJson(CFG.pppBase + '/status.json').then(function (st) {
    ppp.status = st; pppControls();
    var extra = [];
    if (st && st.cycleUtc) { var cd = new Date(st.cycleUtc); extra.push('Forecast cycle ' + String(st.cycle || '').slice(-2) + 'Z' + (isNaN(cd) ? '' : ', ' + cd.toLocaleString([], { month: 'short', day: 'numeric' }))); }
    if (st && st.missing && st.missing.length) extra.push(st.missing.length + ' of ' + ((st.files || []).length || '') + ' layers are empty this cycle (nothing forecast).');
    showFresh('fresh-ppp', st && st.generatedUtc, LIB.STALE_AFTER.ppp, extra);
  });

  // ---------------------------------------------------------------- tabs
  var tabs = [].slice.call(document.querySelectorAll('[role=tab]'));
  var groupBtns = [].slice.call(document.querySelectorAll('.grp'));
  var tablist = $('tablist'), TABSTORE = 'maxtools.public.tab', lastInGroup = {};
  function tabFromHash() { return tabs.filter(function (t) { return '#' + t.getAttribute('data-hash') === location.hash; })[0]; }
  function inGroup(g) { return tabs.filter(function (t) { return t.getAttribute('data-group') === g; }); }
  function fadeHint() { tablist.classList.toggle('more', tablist.scrollWidth > tablist.clientWidth + tablist.scrollLeft + 4); }
  function showTab(t, focus) {
    var g = t.getAttribute('data-group'); lastInGroup[g] = t;
    groupBtns.forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-group') === g ? 'true' : 'false'); });
    tabs.forEach(function (x) {
      var on = x === t; x.hidden = x.getAttribute('data-group') !== g;
      x.setAttribute('aria-selected', on ? 'true' : 'false'); x.tabIndex = on ? 0 : -1;
      $(x.getAttribute('aria-controls')).hidden = !on;
    });
    if (focus) t.focus();
    if (t.id === 'tab-ppp') pppOpen();
    try { tablist.scrollLeft = Math.max(0, t.offsetLeft - 12); } catch (e) { /* ignore */ }
    fadeHint();
    try { history.replaceState(null, '', location.pathname + location.search + '#' + t.getAttribute('data-hash')); } catch (e) { /* file:// etc. */ }
    try { localStorage.setItem(TABSTORE, t.getAttribute('data-hash')); } catch (e) { /* private mode etc. */ }
  }
  groupBtns.forEach(function (b) {
    b.addEventListener('click', function () { var g = b.getAttribute('data-group'); showTab(lastInGroup[g] || inGroup(g)[0]); });
  });
  tabs.forEach(function (t) {
    t.addEventListener('click', function () { showTab(t); });
    t.addEventListener('keydown', function (ev) {
      var mine = inGroup(t.getAttribute('data-group')), i = mine.indexOf(t), k = ev.key;
      var j = k === 'ArrowRight' ? i + 1 : k === 'ArrowLeft' ? i - 1 : k === 'Home' ? 0 : k === 'End' ? mine.length - 1 : null;
      if (j === null) return; ev.preventDefault(); showTab(mine[(j + mine.length) % mine.length], true);
    });
  });
  tablist.addEventListener('scroll', fadeHint); window.addEventListener('resize', fadeHint);

  // ---------------------------------------------------------------- record dots (the same for everyone)
  $('rec-pattern').textContent = CFG.recordsBase + '/D<day>_<TYPE>.kmz';
  $('rec-urls').innerHTML = '<tr><th></th>' + LIB.TYPES.map(function (t) { return '<th scope="col">' + t + '</th>'; }).join('') + '</tr>' +
    LIB.DAYS.map(function (d) {
      return '<tr><th scope="row">Day ' + d + '</th>' + LIB.TYPES.map(function (t) {
        var u = LIB.recordUrl(CFG.recordsBase, d, t);
        return '<td><button type="button" class="small" data-copy="' + esc(u) + '" data-what="Day ' + d + ' ' + t + '" aria-label="Copy the Day ' + d + ' ' + t + ' address" title="' + esc(u) + '">Copy</button></td>';
      }).join('') + '</tr>';
    }).join('');

  // ---------------------------------------------------------------- flash flood guidance: pick a market, then its addresses
  function renderPicker() {
    var list = LIB.filterMarkets(MARKETS, $('mq').value);
    $('mlist').innerHTML = list.map(function (m) { return '<li><button type="button" data-id="' + esc(m.id) + '">' + esc(m.name) + '</button></li>'; }).join('');
    $('mnone').hidden = list.length > 0;
  }
  function showPicker(focus) {
    $('picker').hidden = false; $('chosen').hidden = true;
    $('pick-cancel').hidden = !market; $('mq').value = ''; renderPicker();
    if (focus === true) $('mq').focus();                       // only when asked for: never steal focus on page load
  }
  function chooseMarket(id) {
    if (!byId[id]) return;
    market = id; store(false, id);
    $('picker').hidden = true; $('chosen').hidden = false;
    $('ffg-title').textContent = 'Flash flood guidance for ' + byId[id].name;
    $('ffg-urls').innerHTML = LIB.ffgUrls(BASE, id).map(function (u) {
      return '<tr><th>' + u.hours + ' hour</th><td class="url">' + esc(u.url) + '</td><td><button type="button" class="small" data-copy="' + esc(u.url) +
        '" data-what="the ' + u.hours + '-hour address" aria-label="Copy the ' + u.hours + '-hour address">Copy</button></td></tr>';
    }).join('');
    if (CFG.configuratorUrl) {
      $('custom').hidden = false;
      $('customize').href = CFG.configuratorUrl + (CFG.configuratorUrl.indexOf('?') < 0 ? '?' : '&') + 'market=' + encodeURIComponent(id);
    }
  }
  $('mq').addEventListener('input', renderPicker);
  $('mq').addEventListener('keydown', function (ev) {
    if (ev.key === 'Enter') { var b = $('mlist').querySelector('button'); if (b) b.click(); }
    if (ev.key === 'ArrowDown') { var f = $('mlist').querySelector('button'); if (f) { ev.preventDefault(); f.focus(); } }
  });
  $('mlist').addEventListener('keydown', function (ev) {
    var btns = [].slice.call($('mlist').querySelectorAll('button')), i = btns.indexOf(document.activeElement);
    if (ev.key === 'ArrowDown' && i < btns.length - 1) { ev.preventDefault(); btns[i + 1].focus(); }
    if (ev.key === 'ArrowUp') { ev.preventDefault(); (i > 0 ? btns[i - 1] : $('mq')).focus(); }
  });
  $('mlist').addEventListener('click', function (ev) { var b = ev.target.closest('button'); if (b) chooseMarket(b.getAttribute('data-id')); });
  $('change').addEventListener('click', function () { showPicker(true); });
  $('pick-cancel').addEventListener('click', function () { if (market) chooseMarket(market); });

  // ---------------------------------------------------------------- start
  var fromLink = (new URLSearchParams(location.search).get('market') || '').toLowerCase();   // sent by the private configurator
  var remembered = byId[fromLink] ? fromLink : store(true);
  if (remembered && byId[remembered]) chooseMarket(remembered); else showPicker();
  var savedTab = null; try { savedTab = localStorage.getItem(TABSTORE); } catch (e) { /* ignore */ }
  showTab(tabFromHash() || tabs.filter(function (x) { return x.getAttribute('data-hash') === savedTab; })[0] || tabs[0]);
  loadStatus(); setInterval(loadStatus, 5 * 60 * 1000);
})();
