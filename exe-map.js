/* Dhivehi Weather APK — exact exe forecast map port.
   Ported from chromium-exe client bundle (index-q8snjh6s.js) map component
   + server/actions-src.ts grid fetch:
   - dark base gradient #0c2040/#081831/#050f22, graticule, Natural Earth
     coastline (exe-coast.js, extracted verbatim), land #1f4066
   - rain wash: same purple->pink->orange->yellow ramp, noise texture,
     per-pixel bilinear/catmull-rom interpolation, sqrt time blend
   - wind particles: same streak advection, fade, speed alpha buckets
   - pressure isobars + L/H centres, place/sea labels, home marker
   - detail grid 25x31 (12x15 deg, 0.5 deg) over the Maldives +
     WIDE coverage grid 39x41 (56x52 deg, ~1.45 deg) covering the
     whole visible map (v1.4.68, kodi: rain only filled a small box;
     old 6-deg world grid was too coarse / often missing, so outside
     the detail box looked blank). Detail feathers over wide, wide
     feathers at its own edge — no hard rectangle anywhere. Pan far
     beyond the wide grid and it refetches centred on the view
     (debounced, cached, 429 never retried). Open-Meteo,
     ECMWF ensemble-mean fallback, 429 never retried, frame offsets
     0..60h, timeline Now..+48h with play
   - layers: Wind+rain / Rain / Wind / Fishing spots, Satellite, Cloud
   Crash guards: DPR<=2, rain canvas <=900px, particles <=700,
   pause offscreen/hidden, reduced-motion = static arrows. No Windy. */
(function () {
"use strict";
var root = document.getElementById("exeMap");
if (!root) return;

/* ---------- helpers (exe bundle: wt/kt/La/Hl/d1/hu/lu/u1) ---------- */
function wt(t, e, a) { return Math.max(e, Math.min(a, t)); }
function kt(t, e, a) { return t + (e - t) * a; }
function La(t, e) { var a = wt(Math.floor(t), 0, Math.max(0, e - 2)); return { i0: a, i1: Math.min(e - 1, a + 1), t: wt(t - a, 0, 1) }; }
function Hl(t) { return ((t + 180) % 360 + 360) % 360 - 180; }
function d1(t, e) { return Hl(t - e); }
function hu(t, e, a) { var n = wt((a - t) / (e - t), 0, 1); return n * n * (3 - 2 * n); }
function gu(t) { return wt(t * 0.2, 1, 5); }
function lh(t, e, a) {
  var n = (a.lon1 - a.lon0) / 2 - Math.abs(d1(t, (a.lon0 + a.lon1) / 2));
  var l = (a.lat1 - a.lat0) / 2 - Math.abs(e - (a.lat0 + a.lat1) / 2);
  return Math.min(n, l);
}
function lu(t, e, a, n) { var l = gu(n); return hu(-l / 2, l / 2, lh(t, e, a)); }
/* v1.4.68: soft fade inside a grid's own edge so coverage dissolves
   instead of ending in a hard rectangle. */
function edgeFade(g, lon, lat, deg) {
  if (!g) return 0;
  var dx = Math.min(d1(lon, g.lon0), d1(g.lon1, lon));
  var dy = Math.min(lat - g.lat0, g.lat1 - lat);
  return hu(0, deg, Math.min(dx, dy));
}
function u1(t, e, a, n, l, i, r, o) {
  var R = Math.max(1, Math.round(t.length / e)), W = n === 0 && a === e - 1;
  var cx = [W ? (a - 1 + e) % e : Math.max(0, a - 1), a, n, W ? (n + 1) % e : Math.min(e - 1, n + 1)];
  var cy = [Math.max(0, i - 1), i, r, Math.min(R - 1, r + 1)];
  var cr = function (p0, p1, p2, p3, u) { return 0.5 * ((2 * p1) + (-p0 + p2) * u + (2 * p0 - 5 * p1 + 4 * p2 - p3) * u * u + (-p0 + 3 * p1 - 3 * p2 + p3) * u * u * u); };
  var rw = cy.map(function (y) { return cr(t[y * e + cx[0]] || 0, t[y * e + cx[1]] || 0, t[y * e + cx[2]] || 0, t[y * e + cx[3]] || 0, l); });
  var v = cr(rw[0], rw[1], rw[2], rw[3], o);
  var cn = [t[i * e + a] || 0, t[i * e + n] || 0, t[r * e + a] || 0, t[r * e + n] || 0];
  return wt(v, Math.min.apply(null, cn), Math.max.apply(null, cn));
}

/* ---------- rain ramp + noise (exe w6/rh/u4/f2/sh/M6) ---------- */
var RAMP = [[0.1,{r:56,g:132,b:255,a:92}],[0.3,{r:64,g:100,b:240,a:110}],[0.6,{r:109,g:78,b:237,a:128}],[1,{r:147,g:51,b:234,a:146}],[1.5,{r:192,g:38,b:211,a:160}],[2.5,{r:219,g:39,b:180,a:172}],[4,{r:236,g:72,b:153,a:184}],[6,{r:248,g:113,b:60,a:194}],[9,{r:249,g:115,b:22,a:204}],[13,{r:250,g:176,b:21,a:214}],[20,{r:250,g:204,b:21,a:224}],[30,{r:254,g:240,b:138,a:234}]];
function rh(t) { var e = t >>> 0; return function () { e = e + 1831565813 | 0; var a = Math.imul(e ^ e >>> 15, 1 | e); a = a + Math.imul(a ^ a >>> 7, 61 | a) ^ a; return ((a ^ a >>> 14) >>> 0) / 4294967296; }; }
function u4(t, e) { var a = rh(e), n = new Float32Array(t * t); for (var l = 0; l < n.length; l++) n[l] = a(); return n; }
var NX = u4(256, 1337), NW = u4(48, 7211), NO = u4(14, 9043);
function f2(t, e, a, n) {
  var l = (a * e % e + e) % e, i = (n * e % e + e) % e;
  var r = Math.floor(l) % e, o = Math.floor(i) % e, s = (r + 1) % e, u = (o + 1) % e;
  var y = l - Math.floor(l), d = i - Math.floor(i), f = y * y * (3 - 2 * y), g = d * d * (3 - 2 * d);
  var S = t[o * e + r] || 0, M = t[o * e + s] || 0, p = t[u * e + r] || 0, h = t[u * e + s] || 0;
  return S + (M - S) * f + (p - S) * g + (S - M - p + h) * f * g;
}
function M6(t, e, a, n, l, i) {
  var r = wt(i, 0, 1); if (r <= 0) return;
  var o = (t[e + 3] || 0) / 255, s = r + o * (1 - r); if (s <= 0) return;
  t[e] = (a * r + (t[e] || 0) * o * (1 - r)) / s;
  t[e + 1] = (n * r + (t[e + 1] || 0) * o * (1 - r)) / s;
  t[e + 2] = (l * r + (t[e + 2] || 0) * o * (1 - r)) / s;
  t[e + 3] = s * 255;
}
function sh(t, e, a, n, l, i, r, o) {
  o = o == null ? 1 : o;
  if (a < 0.1) return;
  var s = f2(NO, 14, n / 35, l / 35), u = f2(NW, 48, (n + i) / 21.6, (l - i * 0.4) / 21.6), y = f2(NX, 256, (n + i * 1.7) / 28.2, (l + i) / 28.2);
  var d = s * 0.14 + u * 0.44 + y * 0.42, f = Math.min(1, 0.18 + a / 2.4) * r, g = a * Math.pow(2, (d - 0.5) * 1.75 * f);
  if (g < 0.1) return;
  var S = -1;
  for (var O = 0; O < RAMP.length; O++) if (g >= RAMP[O][0]) S = O;
  if (S < 0) return;
  var M = RAMP[S], p = M[1], h = RAMP[S + 1];
  var x = wt(Math.log(g / 0.1) / Math.log(60), 0, 1) * (0.74 + d * 0.42) * o;
  if (!h) { M6(t, e, p.r, p.g, p.b, Math.min(245, p.a * x) / 255); return; }
  var A = Math.log(M[0]), E = Math.log(h[0]), D = wt((Math.log(g) - A) / (E - A), 0, 1) * 0.38, C = h[1];
  M6(t, e, p.r + (C.r - p.r) * D, p.g + (C.g - p.g) * D, p.b + (C.b - p.b) * D, Math.min(245, (p.a + (C.a - p.a) * D) * x) / 255);
}

/* ---------- labels (exe yh/pu, regional subset + world) ---------- */
var LAND_LABELS = [
  {lon:77.1,lat:8.55,text:"INDIA",kind:"land",minSpan:0.7,maxSpan:55},
  {lon:80.35,lat:7.65,text:"SRI LANKA",kind:"land",minSpan:0.7,maxSpan:55},
  {lon:71.9,lat:5.9,text:"MALDIVES",kind:"land",minSpan:0.7,maxSpan:55},
  {lon:70.5,lat:7.8,text:"Laccadive Sea",kind:"sea",minSpan:0.7,maxSpan:30},
  {lon:68.9,lat:4,text:"INDIAN OCEAN",kind:"sea",minSpan:0.7,maxSpan:55},
  {lon:62.5,lat:12.5,text:"ARABIAN SEA",kind:"sea",minSpan:0.7,maxSpan:55},
  {lon:102,lat:15,text:"THAILAND",kind:"land",minSpan:12,maxSpan:60},
  {lon:107,lat:-2,text:"INDONESIA",kind:"land",minSpan:18,maxSpan:90},
  {lon:47,lat:24,text:"SAUDI ARABIA",kind:"land",minSpan:16,maxSpan:80},
  {lon:104,lat:33,text:"CHINA",kind:"land",minSpan:22,maxSpan:110},
  {lon:78,lat:21,text:"INDIA",kind:"land",minSpan:22,maxSpan:110},
  {lon:21,lat:6,text:"AFRICA",kind:"land",minSpan:70,maxSpan:361},
  {lon:102,lat:52,text:"ASIA",kind:"land",minSpan:80,maxSpan:361},
  {lon:134,lat:-25,text:"AUSTRALIA",kind:"land",minSpan:55,maxSpan:361},
  {lon:78,lat:-24,text:"INDIAN OCEAN",kind:"sea",minSpan:55,maxSpan:361}
];
var CITY_LABELS = [
  {lon:79.86,lat:6.93,text:"Colombo",maxSpan:55},{lon:76.27,lat:9.97,text:"Kochi",maxSpan:55},
  {lon:76.94,lat:8.48,text:"Trivandrum",maxSpan:55},{lon:73.07,lat:6.62,text:"Kulhudhuffushi",maxSpan:55},
  {lon:73.16,lat:-0.69,text:"Addu City",maxSpan:55},{lon:55.27,lat:25.2,text:"Dubai",maxSpan:80},
  {lon:67,lat:24.86,text:"Karachi",maxSpan:80},{lon:72.88,lat:19.08,text:"Mumbai",maxSpan:80},
  {lon:90.41,lat:23.81,text:"Dhaka",maxSpan:80},{lon:100.5,lat:13.76,text:"Bangkok",maxSpan:80},
  {lon:103.85,lat:1.29,text:"Singapore",maxSpan:80},{lon:106.85,lat:-6.21,text:"Jakarta",maxSpan:90}
];
var FISH_SPOTS = [[4.45,73.75,"Hulhidhoo sport FAD"],[4.21,73.75,"Kaafu east"],[3.2,73.9,"Vaavu east"],[1.9,73.8,"Laamu east"],[-0.6,73.6,"Addu east"],[6.6,73.5,"Kulhudhuffushi east"],[5.4,73.9,"Lhaviyani east"]];

/* ---------- view (exe bu/iu/k7/ih/l4) ---------- */
var HOME = { cLon: 75, cLat: 3 }, SPAN0 = 44; /* Maldives centre/focus, India+Sri Lanka+ocean all in frame */
var view = { cLon: HOME.cLon, cLat: HOME.cLat, span: SPAN0 };
function clampView(v, w, h) {
  var n = wt(v.span, 0.006, 50), l = w > 0 ? n * h / w : n;
  var i = l >= 180 ? 0 : wt(v.cLat, -90 + l / 2, 90 - l / 2);
  return { cLon: Hl(v.cLon), cLat: i, span: n };
}
function homeView(lat, lon, w, h) {
  var i = (lat >= 1.5 && lat <= 7.5 && lon >= 72.5 && lon <= 74) ? HOME : { cLon: lon, cLat: lat };
  return clampView({ cLon: i.cLon, cLat: i.cLat, span: SPAN0 }, w, h);
}

/* ---------- coastline paths (exe vu/x6) ---------- */
function bounds(list) {
  return list.map(function (e) {
    var a = 1 / 0, n = 1 / 0, l = -1 / 0, i = -1 / 0;
    for (var r = 0; r + 1 < e.length; r += 2) {
      var o = e[r] || 0, s = e[r + 1] || 0;
      if (o < a) a = o; if (o > l) l = o; if (s < n) n = s; if (s > i) i = s;
    }
    return [a, n, l, i];
  });
}
var WORLD = window.EXE_COAST_WORLD || [], REGIONAL = window.EXE_COAST_REGIONAL || [];
var WORLD_B = bounds(WORLD), REGIONAL_B = bounds(REGIONAL);
function coastPath(list, bnds, skipRegional, v, w, h) {
  var r = new Path2D(), o = w / v.span, s = v.span * (h / w);
  var u = v.cLat - s / 2 - 2, y = v.cLat + s / 2 + 2;
  for (var d = 0; d < list.length; d++) {
    var f = list[d], g = bnds[d];
    if (!f || !g || f.length < 4) continue;
    if (g[3] < u || g[1] > y) continue;
    if (skipRegional && g[0] >= 57 && g[2] <= 93 && g[1] >= -15 && g[3] <= 19) continue;
    var shifts = [-360, 0, 360];
    for (var si = 0; si < 3; si++) {
      var S = shifts[si], M = (g[0] + g[2]) / 2 + S;
      if (Math.abs(M - v.cLon) > v.span / 2 + (g[2] - g[0]) / 2 + 2) continue;
      for (var p = 0; p + 1 < f.length; p += 2) {
        var hx = w / 2 + ((f[p] || 0) + S - v.cLon) * o, my = h / 2 - ((f[p + 1] || 0) - v.cLat) * o;
        if (p === 0) r.moveTo(hx, my); else r.lineTo(hx, my);
      }
      r.closePath();
    }
  }
  return r;
}

/* ---------- satellite tiles (exe ch/uh/dh/cu/r4/uu) ---------- */
var tileCache = new Map();
function tileImg(kind, z, x, y, onload) {
  var i = kind + "/" + z + "/" + y + "/" + x, r = tileCache.get(i);
  if (r instanceof HTMLImageElement) return r;
  if (r) return null;
  tileCache.set(i, "loading");
  if (tileCache.size > 400) { var s = tileCache.keys().next().value; if (s) tileCache.delete(s); }
  var o = new Image(); o.crossOrigin = "anonymous";
  o.onload = function () { tileCache.set(i, o); onload(); };
  o.onerror = function () { tileCache.set(i, "error"); onload(); };
  o.src = kind === "imagery"
    ? "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/" + z + "/" + y + "/" + x
    : kind === "transport"
      ? "https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Transportation/MapServer/tile/" + z + "/" + y + "/" + x
      : "https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/" + z + "/" + y + "/" + x;
  return null;
}
function tileReady(kind, z, x, y) { return tileCache.get(kind + "/" + z + "/" + y + "/" + x) instanceof HTMLImageElement; }
function tileRange(z, v, w, h) {
  var l = Math.pow(2, z), step = 360 / l;
  var r = v.cLon - v.span / 2, o = v.cLon + v.span / 2, s = v.span * (h / w);
  var u = Math.min(85.05, v.cLat + s / 2), y = Math.max(-85.05, v.cLat - s / 2);
  var d = function (f) { return Math.floor((1 - Math.asinh(Math.tan(f * Math.PI / 180)) / Math.PI) / 2 * l); };
  return { n: l, step: step, xStart: Math.floor((r + 180) / step), xEnd: Math.floor((o + 180) / step), yStart: wt(d(u), 0, l - 1), yEnd: wt(d(y), 0, l - 1) };
}
function tileLat(z, y) { var a = Math.pow(2, z); return Math.atan(Math.sinh(Math.PI * (1 - 2 * y / a))) * 180 / Math.PI; }
function drawTiles(ctx, kind, z, v, w, h, onload) {
  var o = w / v.span, ys = z > 0 ? [z, z - 1] : [z], yi, d, f, g;
  for (yi = 0; yi < ys.length; yi++) {
    d = tileRange(ys[yi], v, w, h);
    for (f = d.yStart; f <= d.yEnd; f++) for (g = d.xStart; g <= d.xEnd; g++) tileImg(kind, ys[yi], ((g % d.n) + d.n) % d.n, f, onload);
  }
  var s = -1, u = null;
  for (yi = z; yi >= Math.max(0, z - 3); yi--) {
    d = tileRange(yi, v, w, h); var ok = true;
    for (f = d.yStart; f <= d.yEnd && ok; f++) for (g = d.xStart; g <= d.xEnd; g++)
      if (!tileReady(kind, yi, ((g % d.n) + d.n) % d.n, f)) { ok = false; break; }
    if (ok) { s = yi; u = d; break; }
  }
  if (!u || s < 0) return;
  ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = "high";
  for (f = u.yStart; f <= u.yEnd; f++) {
    var dLat = tileLat(s, f), fLat = tileLat(s, f + 1);
    var gy = h / 2 - (dLat - v.cLat) * o, gh = h / 2 - (fLat - v.cLat) * o - gy;
    for (g = u.xStart; g <= u.xEnd; g++) {
      var p = ((g % u.n) + u.n) % u.n, hx = w / 2 + (-180 + g * u.step - v.cLon) * o, mw = u.step * o;
      var img = tileCache.get(kind + "/" + s + "/" + f + "/" + p);
      if (img instanceof HTMLImageElement) ctx.drawImage(img, hx, gy, mw + 1, gh + 1);
    }
  }
}

/* ---------- grid fetch (server fetchGrid/fetchWorldGrid port) ---------- */
var OFFSETS = [0,1,2,3,4,5,6,7,8,10,12,14,16,20,24,28,32,36,40,44,48,52,56,60];
function fetchJson(url) {
  return new Promise(function (resolve) {
    var done = false;
    var to = setTimeout(function () { if (!done) { done = true; resolve(null); } }, 15000);
    fetch(url).then(function (r) {
      if (!r.ok) { clearTimeout(to); if (!done) { done = true; resolve(null); } return null; }
      return r.json();
    }).then(function (j) { clearTimeout(to); if (!done) { done = true; resolve(j || null); } })
      .catch(function () { clearTimeout(to); if (!done) { done = true; resolve(null); } });
  });
}
function buildFrames(locations, rows, cols, withTemp) {
  var times = (locations[0] && locations[0].hourly && locations[0].hourly.time) || [];
  if (!times.length) return null;
  var nowMs = Date.now(), startIdx = -1, i;
  for (i = 0; i < times.length; i++) if (Date.parse(times[i] + "Z") > nowMs - 3600000) { startIdx = i; break; }
  if (startIdx < 0) startIdx = 0;
  var frames = [];
  for (var oi = 0; oi < OFFSETS.length; oi++) {
    var idx = startIdx + OFFSETS[oi], time = times[idx];
    if (time == null) break;
    var u = [], v = [], precipMm = [], tempC = [], pressureHpa = [], cloudCover = [];
    for (var li = 0; li < locations.length; li++) {
      var h = locations[li].hourly || {};
      var speed = h.wind_speed_10m ? h.wind_speed_10m[idx] : null;
      var dir = h.wind_direction_10m ? h.wind_direction_10m[idx] : null;
      if (speed != null && dir != null) {
        var rad = dir * Math.PI / 180;
        u.push(Math.round(-speed * Math.sin(rad))); v.push(Math.round(-speed * Math.cos(rad)));
      } else { u.push(null); v.push(null); }
      var mm = h.precipitation ? h.precipitation[idx] : null;
      precipMm.push(mm == null ? null : Math.round(mm * 100) / 100);
      var tc = withTemp && h.temperature_2m ? h.temperature_2m[idx] : null;
      tempC.push(tc == null ? null : Math.round(tc * 10) / 10);
      var pr = h.pressure_msl ? h.pressure_msl[idx] : null;
      pressureHpa.push(pr == null ? null : Math.round(pr * 10) / 10);
      var cc = h.cloud_cover ? h.cloud_cover[idx] : null;
      cloudCover.push(cc == null ? null : Math.round(cc));
    }
    frames.push({ time: time + "Z", u: u, v: v, precipMm: precipMm, tempC: tempC, pressureHpa: pressureHpa, cloudCover: cloudCover });
  }
  if (frames.length < 2) return null;
  var first = Date.parse(frames[0].time), last = Date.parse(frames[frames.length - 1].time);
  if (!(first <= nowMs + 3600000 && last >= nowMs + 47.5 * 3600000)) return null;
  return frames;
}
function gridWindow(frames) {
  if (!frames.length) return frames;
  var now = Date.now(), start = -1, i;
  for (i = 0; i < frames.length; i++) if (Date.parse(frames[i].time) > now - 3600000) { start = i; break; }
  if (start < 0) start = frames.length - 1;
  var endTarget = now + 48 * 3600000, end = -1;
  for (i = start; i < frames.length; i++) if (Date.parse(frames[i].time) >= endTarget - 1800000) { end = i; break; }
  if (end < 0) end = frames.length - 1;
  return frames.slice(start, end + 1);
}
function fetchChunks(points, hourly, source) {
  var chunks = [], i;
  for (i = 0; i < points.length; i += 300) chunks.push(points.slice(i, i + 300));
  return Promise.all(chunks.map(function (chunk) {
    var params = new URLSearchParams({
      latitude: chunk.map(function (p) { return p.lat.toFixed(4); }).join(","),
      longitude: chunk.map(function (p) { return p.lon.toFixed(4); }).join(","),
      hourly: hourly, timezone: "GMT", forecast_days: "4"
    });
    if (source === "ensemble") params.set("models", "ecmwf_ifs025_ensemble_mean");
    var url = (source === "ensemble" ? "https://ensemble-api.open-meteo.com/v1/ensemble?" : "https://api.open-meteo.com/v1/forecast?") + params.toString();
    return fetchJson(url).then(function (data) {
      if (!data) return null;
      var locs = Array.isArray(data) ? data : [data];
      return locs.length === chunk.length ? locs : null;
    });
  })).then(function (results) {
    if (results.some(function (c) { return c == null; })) return null;
    var out = []; results.forEach(function (c) { out = out.concat(c); });
    return out;
  });
}
function fetchRegional(place, source) {
  var lat0 = Math.max(-84, place.lat - 6), lat1 = Math.min(84, place.lat + 6);
  var lon0 = Math.max(-180, place.lon - 7.5), lon1 = Math.min(180, place.lon + 7.5);
  var ROWS = 25, COLS = 31, points = [], r, c;
  for (r = 0; r < ROWS; r++) for (c = 0; c < COLS; c++)
    points.push({ lat: lat1 - ((lat1 - lat0) * r) / (ROWS - 1), lon: lon0 + ((lon1 - lon0) * c) / (COLS - 1) });
  return fetchChunks(points, "temperature_2m,wind_speed_10m,wind_direction_10m,precipitation,pressure_msl,cloud_cover", source)
    .then(function (locs) {
      if (!locs || locs.length !== ROWS * COLS) return null;
      var frames = buildFrames(locs, ROWS, COLS, true);
      if (!frames) return null;
      return { lat0: lat0, lat1: lat1, lon0: lon0, lon1: lon1, rows: ROWS, cols: COLS,
        centerLat: place.lat, centerLon: place.lon, fetchedAt: new Date().toISOString(),
        source: source === "ensemble" ? "ECMWF ensemble mean" : "Open-Meteo", frames: frames };
    });
}
function fetchWide(cLat, cLon, source) {
  var lat1 = Math.min(84, cLat + 28), lat0 = Math.max(-84, cLat - 28);
  var lon0 = cLon - 26, lon1 = cLon + 26;
  var ROWS = 39, COLS = 41, points = [], r, c;
  for (r = 0; r < ROWS; r++) for (c = 0; c < COLS; c++)
    points.push({ lat: lat1 - ((lat1 - lat0) * r) / (ROWS - 1),
                  lon: Hl(lon0 + ((lon1 - lon0) * c) / (COLS - 1)) });
  return fetchChunks(points, "wind_speed_10m,wind_direction_10m,precipitation,pressure_msl,cloud_cover", source)
    .then(function (locs) {
      if (!locs || locs.length !== ROWS * COLS) return null;
      var frames = buildFrames(locs, ROWS, COLS, false);
      if (!frames) return null;
      return { lat0: lat0, lat1: lat1, lon0: lon0, lon1: lon1, rows: ROWS, cols: COLS,
        centerLat: cLat, centerLon: cLon, wrap: false,
        fetchedAt: new Date().toISOString(),
        source: source === "ensemble" ? "ECMWF ensemble mean" : "Open-Meteo", frames: frames };
    });
}
function cacheGet(key, ttlMs) {
  try {
    var raw = localStorage.getItem(key); if (!raw) return null;
    var g = JSON.parse(raw);
    if (!g || !g.frames || Date.now() - Date.parse(g.fetchedAt) > ttlMs) return null;
    var now = Date.now();
    if (!(Date.parse(g.frames[0].time) <= now + 3600000 && Date.parse(g.frames[g.frames.length - 1].time) >= now + 47.5 * 3600000)) return null;
    return g;
  } catch (e) { return null; }
}
function cacheSet(key, g) { try { localStorage.setItem(key, JSON.stringify(g)); } catch (e) {} }

/* ---------- DOM ---------- */
root.innerHTML =
  '<canvas class="xm-base"></canvas><canvas class="xm-rain"></canvas>' +
  '<canvas class="xm-labels"></canvas><canvas class="xm-wind"></canvas>' +
  '<div class="xm-readout"><div class="xm-when">Loading the map…</div><div class="xm-vals"></div></div>' +
  '<div class="xm-zoom"><button type="button" data-z="in" aria-label="Zoom in">+</button>' +
  '<button type="button" data-z="out" aria-label="Zoom out">−</button>' +
  '<button type="button" data-z="home" aria-label="Back to home">◎</button></div>' +
  '<div class="xm-legend"><div class="xm-leg-title">🌧 (mm/h)</div><div class="xm-leg-bar"></div>' +
  '<div class="xm-leg-nums"><span>0.5</span><span>2</span><span>5</span><span>10</span><span>20+</span></div>' +
  '<div class="xm-leg-lh"><span class="xm-l">L</span> low · <span class="xm-h">H</span> high pressure</div>' +
  '<div class="xm-src">Natural Earth · Open-Meteo</div></div>' +
  '<div class="xm-tabs" role="tablist">' +
  '<button type="button" data-layer="both" class="active">Wind + rain</button>' +
  '<button type="button" data-layer="rain">🌧 Rain</button>' +
  '<button type="button" data-layer="wind">💨 Wind</button>' +
  '<button type="button" data-layer="fishing">🎣 Fishing</button>' +
  '<button type="button" data-toggle="sat">🛰 Satellite</button>' +
  '<button type="button" data-toggle="cloud">☁ Cloud</button></div>';
var timeline = document.getElementById("exeMapTimeline");
if (timeline) timeline.innerHTML =
  '<button type="button" class="xm-play" aria-label="Play the forecast animation">▶</button>' +
  '<input type="range" class="xm-scrub" min="0" max="20" step="0.01" value="0" aria-label="Forecast time">' +
  '<span class="xm-timepill"></span>';

var baseC = root.querySelector(".xm-base"), rainC = root.querySelector(".xm-rain");
var labelC = root.querySelector(".xm-labels"), windC = root.querySelector(".xm-wind");
var whenEl = root.querySelector(".xm-when"), valsEl = root.querySelector(".xm-vals");
var scrub = timeline ? timeline.querySelector(".xm-scrub") : null;
var playBtn = timeline ? timeline.querySelector(".xm-play") : null;
var pill = timeline ? timeline.querySelector(".xm-timepill") : null;

var place = { lat: 4.21, lon: 73.53, name: "Hulhumalé" };
try {
  var saved = JSON.parse(localStorage.getItem("kw-place") || "null");
  if (saved && isFinite(saved.lat) && isFinite(saved.lon)) place = { lat: +saved.lat, lon: +saved.lon, name: saved.name || place.name };
} catch (e) {}

var regional = null, world = null, layer = "both", satellite = false, cloud = false;
var frameFloat = 0, playing = false, visible = true;
var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
var W = 0, H = 0, DPR = Math.min(2, window.devicePixelRatio || 1);
var particles = [], lastView = null, dirtyBase = true, dirtyRain = true, dirtyLabels = true;

function resize() {
  var r = root.getBoundingClientRect();
  W = Math.max(280, Math.round(r.width)); H = Math.max(320, Math.round(r.height));
  [baseC, labelC, windC].forEach(function (c) {
    if (c.width !== Math.round(W * DPR) || c.height !== Math.round(H * DPR)) {
      c.width = Math.round(W * DPR); c.height = Math.round(H * DPR);
    }
  });
  view = clampView(view, W, H);
  dirtyBase = dirtyRain = dirtyLabels = true;
  particles = [];
}
if (window.ResizeObserver) new ResizeObserver(resize).observe(root);
window.addEventListener("resize", resize);
resize();
view = homeView(place.lat, place.lon, W, H);

/* ---------- sampling (exe te/oe) ---------- */
function framePair(frames, t) {
  var n = frames.length, i = ((Math.floor(t) % n) + n) % n;
  return { i: i, j: (i + 1) % n, t: t - Math.floor(t) };
}
function sampleGrid(g, f0, f1, mix, lon, lat, wrap, field) {
  if (!g || !f0 || !f1 || !f0[field] || !f1[field]) return null;
  var cx, cy = La((g.lat1 - lat) / ((g.lat1 - g.lat0) / (g.rows - 1)), g.rows);
  if (wrap) {
    var q = (lon + 180) / (360 / g.cols);
    var qi = ((Math.floor(q) % g.cols) + g.cols) % g.cols;
    cx = { i0: qi, i1: (qi + 1) % g.cols, t: q - Math.floor(q) };
  } else cx = La(d1(lon, g.lon0) / (g.lon1 - g.lon0) * (g.cols - 1), g.cols);
  return kt(u1(f0[field], g.cols, cx.i0, cx.i1, cx.t, cy.i0, cy.i1, cy.t),
            u1(f1[field], g.cols, cx.i0, cx.i1, cx.t, cy.i0, cy.i1, cy.t), mix);
}
function windAt(x, y, t) {
  if (!regional) return null;
  var scale = W / view.span;
  var lon = Hl(view.cLon + (x - W / 2) / scale), lat = view.cLat - (y - H / 2) / scale;
  if (lat > 86 || lat < -86) return null;
  var fp = framePair(regional.frames, t);
  var blend = lu(lon, lat, regional, view.span);
  var ru = null, rv = null, wu = null, wv = null;
  if (blend > 0) {
    ru = sampleGrid(regional, regional.frames[fp.i], regional.frames[fp.j], fp.t, lon, lat, false, "u");
    rv = sampleGrid(regional, regional.frames[fp.i], regional.frames[fp.j], fp.t, lon, lat, false, "v");
  }
  if (world) {
    var wi = world.frames.findIndex(function (f) { return f.time === regional.frames[fp.i].time; });
    var wj = world.frames.findIndex(function (f) { return f.time === regional.frames[fp.j].time; });
    if (wi >= 0 && wj >= 0) {
      wu = sampleGrid(world, world.frames[wi], world.frames[wj], fp.t, lon, lat, !!world.wrap, "u");
      wv = sampleGrid(world, world.frames[wi], world.frames[wj], fp.t, lon, lat, !!world.wrap, "v");
      var wf = edgeFade(world, lon, lat, 4); if (wu != null) { wu *= wf; wv *= wf; }
    }
  }
  if (ru != null && wu != null) return { u: kt(wu, ru, blend), v: kt(wv, rv, blend) };
  if (ru != null) return { u: ru * blend, v: rv * blend };
  if (wu != null) return { u: wu, v: wv };
  return null;
}

/* ---------- base + labels ---------- */
function drawBase() {
  var ctx = baseC.getContext("2d");
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  var grad = ctx.createLinearGradient(0, 0, W * 0.35, H);
  grad.addColorStop(0, "#0c2040"); grad.addColorStop(0.55, "#081831"); grad.addColorStop(1, "#050f22");
  ctx.fillStyle = grad; ctx.fillRect(0, 0, W, H);
  var scale = W / view.span;
  var X = function (lon) { return W / 2 + d1(lon, view.cLon) * scale; };
  var Y = function (lat) { return H / 2 - (lat - view.cLat) * scale; };
  if (!satellite) {
    var step = view.span > 140 ? 30 : view.span > 60 ? 20 : view.span > 24 ? 10 : view.span > 9 ? 5 : view.span > 3.5 ? 2 : view.span > 1 ? 1 : view.span > 0.2 ? 0.2 : view.span > 0.05 ? 0.05 : 0.01;
    ctx.lineWidth = 1; ctx.strokeStyle = "rgba(140, 190, 255, 0.075)"; ctx.beginPath();
    var lonStart = Math.ceil((view.cLon - view.span / 2) / step) * step, g;
    for (g = lonStart; g <= view.cLon + view.span / 2; g += step) { ctx.moveTo(X(g), 0); ctx.lineTo(X(g), H); }
    var latSpan = view.span * (H / W), latStart = Math.ceil((view.cLat - latSpan / 2) / step) * step;
    for (g = latStart; g <= view.cLat + latSpan / 2; g += step) {
      if (g < -85 || g > 85) continue;
      ctx.moveTo(0, Y(g)); ctx.lineTo(W, Y(g));
    }
    ctx.stroke();
    var worldPath = coastPath(WORLD, WORLD_B, view.span < 25, view, W, H);
    var regPath = view.span < 70 ? coastPath(REGIONAL, REGIONAL_B, false, view, W, H) : null;
    [worldPath, regPath].forEach(function (p) {
      if (!p) return;
      ctx.fillStyle = "#1f4066"; ctx.fill(p, "evenodd");
      ctx.strokeStyle = "rgba(125, 185, 255, 0.16)"; ctx.lineWidth = 3; ctx.stroke(p);
    });
  } else {
    var z = wt(Math.ceil(Math.log2(360 * scale * DPR / 256)), 1, 18), zm = wt(z - 1, 0, 17);
    var redraw = function () { dirtyBase = true; };
    drawTiles(ctx, "imagery", z, view, W, H, redraw);
    if (zm >= 10) drawTiles(ctx, "transport", zm, view, W, H, redraw);
    drawTiles(ctx, "labels", zm, view, W, H, redraw);
    ctx.fillStyle = view.span <= 5 ? "rgba(4, 12, 26, 0.08)" : "rgba(4, 12, 26, 0.15)";
    ctx.fillRect(0, 0, W, H);
  }
}
function pressureField(g, fp, wrap) {
  if (!g) return null;
  var f0 = g.frames[fp.i], f1 = g.frames[fp.j];
  if (!f0 || !f1 || !f0.pressureHpa || !f1.pressureHpa) return null;
  var out = new Float32Array(g.rows * g.cols), i;
  for (i = 0; i < out.length; i++) {
    var a = f0.pressureHpa[i], b = f1.pressureHpa[i];
    out[i] = a == null || b == null ? NaN : kt(a, b, fp.t);
  }
  return { values: out, g: g, wrap: wrap };
}
function drawIsobars(ctx, X, Y, t) {
  if (!regional) return;
  var fp = framePair(regional.frames, t);
  var reg = pressureField(regional, fp, false);
  var wor = null;
  if (world) {
    var wi = world.frames.findIndex(function (f) { return f.time === regional.frames[fp.i].time; });
    if (wi >= 0) wor = pressureField(world, { i: wi, j: Math.min(world.frames.length - 1, wi + 1), t: fp.t }, !!world.wrap);
  }
  var cell = wt(W / 46, 14, 30), cols = Math.ceil(W / cell) + 1, rows = Math.ceil(H / cell) + 1;
  var vals = new Float32Array(cols * rows), scale = W / view.span, r, c;
  function sampleP(pf, lon, lat) {
    if (!pf) return NaN;
    var g = pf.g, cx, cy = La((g.lat1 - lat) / ((g.lat1 - g.lat0) / (g.rows - 1)), g.rows);
    if (pf.wrap) {
      var q = (lon + 180) / (360 / g.cols), qi = ((Math.floor(q) % g.cols) + g.cols) % g.cols;
      cx = { i0: qi, i1: (qi + 1) % g.cols, t: q - Math.floor(q) };
    } else cx = La(d1(lon, g.lon0) / (g.lon1 - g.lon0) * (g.cols - 1), g.cols);
    var a = kt(pf.values[cy.i0 * g.cols + cx.i0], pf.values[cy.i0 * g.cols + cx.i1], cx.t);
    var b = kt(pf.values[cy.i1 * g.cols + cx.i0], pf.values[cy.i1 * g.cols + cx.i1], cx.t);
    return kt(a, b, cy.t);
  }
  for (r = 0; r < rows; r++) for (c = 0; c < cols; c++) {
    var lon = Hl(view.cLon + (c * cell - W / 2) / scale), lat = view.cLat - (r * cell - H / 2) / scale, val = NaN;
    if (lat <= 86 && lat >= -86) {
      var blend = lu(lon, lat, regional, view.span);
      var rv = blend > 0 ? sampleP(reg, lon, lat) : NaN, wv = edgeFade(world, lon, lat, 3) > 0.05 ? sampleP(wor, lon, lat) : NaN;
      val = !isNaN(rv) && !isNaN(wv) ? kt(wv, rv, blend) : isNaN(rv) ? wv : rv;
    }
    vals[r * cols + c] = val;
  }
  var interval = view.span < 4 ? 1 : view.span < 14 ? 2 : 4;
  var thin = new Path2D(), thick = new Path2D();
  for (r = 0; r < rows - 1; r++) for (c = 0; c < cols - 1; c++) {
    var x0 = c * cell, x1 = x0 + cell, y0 = r * cell, y1 = y0 + cell;
    var M = vals[r * cols + c], P = vals[r * cols + c + 1], Q = vals[(r + 1) * cols + c + 1], S = vals[(r + 1) * cols + c];
    if (isNaN(M) || isNaN(P) || isNaN(Q) || isNaN(S)) continue;
    var lo = Math.min(M, P, Q, S), hi = Math.max(M, P, Q, S);
    for (var D = Math.ceil(lo / interval) * interval; D <= hi; D += interval) {
      var pts = [];
      if ((M < D) !== (P < D)) pts.push([kt(x0, x1, (D - M) / (P - M)), y0]);
      if ((P < D) !== (Q < D)) pts.push([x1, kt(y0, y1, (D - P) / (Q - P))]);
      if ((S < D) !== (Q < D)) pts.push([kt(x0, x1, (D - S) / (Q - S)), y1]);
      if ((M < D) !== (S < D)) pts.push([x0, kt(y0, y1, (D - M) / (S - M))]);
      if (pts.length < 2) continue;
      var path = Math.round(D) % 10 === 0 ? thick : thin;
      path.moveTo(pts[0][0], pts[0][1]); path.lineTo(pts[1][0], pts[1][1]);
      if (pts.length === 4) { path.moveTo(pts[2][0], pts[2][1]); path.lineTo(pts[3][0], pts[3][1]); }
    }
  }
  ctx.lineWidth = 1; ctx.strokeStyle = "rgba(255,255,255,0.17)"; ctx.stroke(thin);
  ctx.lineWidth = 1.25; ctx.strokeStyle = "rgba(255,255,255,0.32)"; ctx.stroke(thick);
  /* L/H centres from regional pressure (exe mh, simplified) */
  if (reg) {
    var g2 = regional, dLat = (g2.lat1 - g2.lat0) / (g2.rows - 1), dLon = (g2.lon1 - g2.lon0) / (g2.cols - 1);
    var lows = [], highs = [];
    for (r = 1; r < g2.rows - 1; r++) for (c = 1; c < g2.cols - 1; c++) {
      var m = reg.values[r * g2.cols + c]; if (isNaN(m)) continue;
      var isMin = true, isMax = true, dr, dc;
      for (dr = -1; dr <= 1; dr++) for (dc = -1; dc <= 1; dc++) {
        if (!dr && !dc) continue;
        var q2 = reg.values[(r + dr) * g2.cols + c + dc];
        if (isNaN(q2)) continue;
        if (q2 < m) isMin = false;
        if (q2 > m) isMax = false;
      }
      var lon2 = g2.lon0 + c * dLon, lat2 = g2.lat1 - r * dLat;
      if (isMin && m <= 1014) lows.push({ lon: lon2, lat: lat2, hpa: m, kind: "L" });
      if (isMax && m >= 1016) highs.push({ lon: lon2, lat: lat2, hpa: m, kind: "H" });
    }
    lows.sort(function (a, b) { return a.hpa - b.hpa; });
    highs.sort(function (a, b) { return b.hpa - a.hpa; });
    ctx.textAlign = "center";
    lows.slice(0, 2).concat(highs.slice(0, 2)).forEach(function (pt) {
      var px = X(pt.lon), py = Y(pt.lat);
      if (px < 16 || px > W - 16 || py < 16 || py > H - 16) return;
      ctx.beginPath(); ctx.arc(px, py, 11, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(6,16,34,0.62)"; ctx.fill();
      ctx.strokeStyle = pt.kind === "L" ? "rgba(255,122,122,0.85)" : "rgba(122,184,255,0.85)";
      ctx.lineWidth = 1.4; ctx.stroke();
      ctx.font = "800 13px system-ui, sans-serif";
      ctx.fillStyle = pt.kind === "L" ? "#ff8a8a" : "#8ac2ff";
      ctx.fillText(pt.kind, px, py + 4.5);
      ctx.font = "600 10px system-ui, sans-serif"; ctx.textAlign = "left";
      ctx.strokeStyle = "rgba(4,14,28,0.9)"; ctx.lineWidth = 3;
      ctx.strokeText(String(Math.round(pt.hpa)), px + 14, py + 3.5);
      ctx.fillStyle = "rgba(255,255,255,0.95)";
      ctx.fillText(String(Math.round(pt.hpa)), px + 14, py + 3.5);
      ctx.textAlign = "center";
    });
  }
}
function drawLabels(t) {
  var ctx = labelC.getContext("2d");
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  ctx.clearRect(0, 0, W, H);
  var scale = W / view.span;
  var X = function (lon) { return W / 2 + d1(lon, view.cLon) * scale; };
  var Y = function (lat) { return H / 2 - (lat - view.cLat) * scale; };
  if (!satellite) {
    var wp = coastPath(WORLD, WORLD_B, view.span < 25, view, W, H);
    var rp = view.span < 70 ? coastPath(REGIONAL, REGIONAL_B, false, view, W, H) : null;
    [wp, rp].forEach(function (p) {
      if (!p) return;
      ctx.fillStyle = "rgba(74,116,156,0.36)"; ctx.fill(p, "evenodd");
    });
  }
  drawIsobars(ctx, X, Y, t);
  if (!satellite || view.span >= 0.35) {
    var wp2 = coastPath(WORLD, WORLD_B, view.span < 25, view, W, H);
    var rp2 = view.span < 70 ? coastPath(REGIONAL, REGIONAL_B, false, view, W, H) : null;
    [wp2, rp2].forEach(function (p) {
      if (!p) return;
      ctx.strokeStyle = satellite ? "rgba(4,14,28,0.45)" : "rgba(4,14,28,0.8)";
      ctx.lineWidth = 2.4; ctx.stroke(p);
      ctx.strokeStyle = satellite ? "rgba(196,230,255,0.55)" : "rgba(196,230,255,0.9)";
      ctx.lineWidth = 1.15; ctx.stroke(p);
    });
  }
  var boxes = [[0, 0, Math.min(W, 320), 94], [W - 50, H * 0.26, 50, H * 0.48], [0, H - 96, 168, 96], [W - 196, H - 50, 196, 50]];
  function claim(x, y, w, h) {
    for (var i = 0; i < boxes.length; i++) {
      var b = boxes[i];
      if (x < b[0] + b[2] && x + w > b[0] && y < b[1] + b[3] && y + h > b[1]) return false;
    }
    boxes.push([x, y, w, h]); return true;
  }
  ctx.textAlign = "center";
  LAND_LABELS.forEach(function (L) {
    if (view.span < L.minSpan || view.span > L.maxSpan) return;
    var px = X(L.lon), py = Y(L.lat);
    if (px < -36 || px > W + 36 || py < -18 || py > H + 18) return;
    ctx.font = L.kind === "land" ? "600 10px system-ui, sans-serif" : "italic 10px system-ui, sans-serif";
    var tw = ctx.measureText(L.text).width;
    var lx = wt(px, tw / 2 + 8, Math.max(tw / 2 + 8, W - tw / 2 - 8));
    var ly = wt(py, 14, Math.max(14, H - 10));
    if (!claim(lx - tw / 2 - 6, ly - 9, tw + 12, 15)) return;
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(lx - tw / 2 - 6, ly - 9, tw + 12, 15, 7); else ctx.rect(lx - tw / 2 - 6, ly - 9, tw + 12, 15);
    ctx.fillStyle = "rgba(6,16,34,0.66)"; ctx.fill();
    ctx.fillStyle = L.kind === "land" ? "rgba(255,255,255,0.92)" : "rgba(170,212,252,0.9)";
    ctx.fillText(L.text, lx, ly + 3.5);
  });
  ctx.font = "500 9px system-ui, sans-serif";
  CITY_LABELS.forEach(function (L) {
    if (view.span > L.maxSpan) return;
    var px = X(L.lon), py = Y(L.lat);
    if (px < 4 || px > W - 4 || py < 8 || py > H - 6) return;
    ctx.beginPath(); ctx.arc(px, py, 2.1, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(255,255,255,0.9)"; ctx.fill();
    var tw = ctx.measureText(L.text).width, flip = px + 5 + tw > W - 4;
    var tx = flip ? px - 5 - tw : px + 5;
    if (!claim(tx - 2, py - 6, tw + 4, 12)) return;
    ctx.textAlign = flip ? "right" : "left";
    ctx.strokeStyle = "rgba(4,14,28,0.9)"; ctx.lineWidth = 3;
    ctx.strokeText(L.text, flip ? px - 5 : px + 5, py + 3);
    ctx.fillStyle = "rgba(255,255,255,0.92)";
    ctx.fillText(L.text, flip ? px - 5 : px + 5, py + 3);
  });
  ctx.textAlign = "center";
  if (layer === "fishing") {
    ctx.font = "16px system-ui, sans-serif";
    FISH_SPOTS.forEach(function (sp) {
      var px = X(sp[1]), py = Y(sp[0]);
      if (px < 0 || px > W || py < 0 || py > H) return;
      ctx.fillText("🎣", px, py);
      ctx.font = "600 9px system-ui, sans-serif";
      ctx.strokeStyle = "rgba(4,14,28,0.9)"; ctx.lineWidth = 3;
      ctx.strokeText(sp[2], px, py + 14);
      ctx.fillStyle = "#fff"; ctx.fillText(sp[2], px, py + 14);
      ctx.font = "16px system-ui, sans-serif";
    });
  }
  /* home marker */
  var hx = X(place.lon), hy = Y(place.lat);
  if (hx >= -10 && hx <= W + 10 && hy >= -10 && hy <= H + 10) {
    ctx.font = "600 11px system-ui, sans-serif";
    var name = place.name || "Home", nw = ctx.measureText(name).width + 16;
    var bx = wt(hx - nw / 2, 4, Math.max(4, W - nw - 4)), by = Math.max(4, hy - 33);
    ctx.beginPath(); ctx.arc(hx, hy, 8.5, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(255,255,255,0.25)"; ctx.fill();
    ctx.beginPath(); ctx.arc(hx, hy, 4, 0, Math.PI * 2);
    ctx.fillStyle = "#fff"; ctx.fill();
    ctx.strokeStyle = "rgba(10,24,48,0.65)"; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(bx, by, nw, 20, 10); else ctx.rect(bx, by, nw, 20);
    ctx.fillStyle = "rgba(6,16,34,0.78)"; ctx.fill();
    ctx.fillStyle = "#fff"; ctx.fillText(name, bx + nw / 2, by + 13.5);
  }
  var vg = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.42, W / 2, H / 2, Math.max(W, H) * 0.78);
  vg.addColorStop(0, "rgba(0,0,0,0)"); vg.addColorStop(1, "rgba(2,8,20,0.22)");
  ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
}

/* ---------- rain + cloud wash (exe wa) ---------- */
function drawRain(t) {
  var ctx = rainC.getContext("2d");
  if (!regional || layer === "wind") { ctx.clearRect(0, 0, rainC.width, rainC.height); return; }
  var rw = wt(Math.round(W * Math.min(DPR, 1.5)), 360, 900);
  var rh2 = Math.max(2, Math.round(rw * H / W));
  if (rainC.width !== rw || rainC.height !== rh2) { rainC.width = rw; rainC.height = rh2; }
  var img = ctx.createImageData(rw, rh2), data = img.data;
  var scale = W / view.span, zoomFade = wt((scale - 2.5) / 16, 0, 1), noiseT = t * 0.035;
  var fp = framePair(regional.frames, t);
  var rf0 = regional.frames[fp.i], rf1 = regional.frames[fp.j];
  var wf0 = null, wf1 = null;
  if (world) {
    var wi = world.frames.findIndex(function (f) { return f.time === rf0.time; });
    var wj = world.frames.findIndex(function (f) { return f.time === rf1.time; });
    if (wi >= 0 && wj >= 0) { wf0 = world.frames[wi]; wf1 = world.frames[wj]; }
  }
  function sqrtBlend(a, b, mix) {
    var sa = Math.sqrt(Math.max(0, a || 0));
    return Math.pow(sa + (Math.sqrt(Math.max(0, b || 0)) - sa) * mix, 2);
  }
  for (var py = 0; py < rh2; py++) {
    var lat = view.cLat - ((py + 0.5) / rh2 * H - H / 2) / scale;
    if (lat > 86 || lat < -86) continue;
    for (var px = 0; px < rw; px++) {
      var lon = Hl(view.cLon + ((px + 0.5) / rw * W - W / 2) / scale);
      var idx = (py * rw + px) * 4;
      var blend = lu(lon, lat, regional, view.span);
      if (cloud) {
        var rc = blend > 0 ? kt(sampleGrid(regional, rf0, rf1, fp.t, lon, lat, false, "cloudCover") || 0,
                                sampleGrid(regional, rf0, rf1, fp.t, lon, lat, false, "cloudCover") || 0, 0) : null;
        var wc = wf0 ? sampleGrid(world, wf0, wf1, fp.t, lon, lat, !!world.wrap, "cloudCover") : null;
        if (wc != null) wc *= edgeFade(world, lon, lat, 4);
        var cov = rc != null && wc != null ? kt(wc, rc, blend) : rc != null ? rc : wc;
        if (cov != null && cov > 5) {
          var n1 = f2(NW, 48, (lon + noiseT) / 21.6, (lat - noiseT * 0.4) / 21.6);
          var n2 = f2(NX, 256, (lon + noiseT * 1.7) / 28.2, (lat + noiseT) / 28.2);
          var nn = n1 * 0.55 + n2 * 0.45, zn = wt((cov - 5) / 95, 0, 1);
          var alpha = wt(zn * 0.88 * (0.68 + 0.55 * nn) * (satellite ? 0.8 : 1), 0, 0.93);
          var shade = wt(242 - zn * 34 + (nn - 0.5) * 22, 190, 252);
          M6(data, idx, shade - 6, shade - 2, shade + 4, alpha);
        }
      }
      var rRain = null, wRain = null;
      if (blend > 0) {
        var a0 = sampleGrid(regional, rf0, rf0, 0, lon, lat, false, "precipMm");
        var a1 = sampleGrid(regional, rf1, rf1, 0, lon, lat, false, "precipMm");
        rRain = sqrtBlend(a0, a1, fp.t);
      }
      if (wf0) {
        var b0 = sampleGrid(world, wf0, wf0, 0, lon, lat, !!world.wrap, "precipMm");
        var b1 = sampleGrid(world, wf1, wf1, 0, lon, lat, !!world.wrap, "precipMm");
        wRain = Math.pow(sqrtBlend(b0, b1, fp.t), 0.9); /* wide cells smooth peaks; mild lift so real rain still shows */
      }
      var rain = null, gain = satellite ? 1.3 : 1;
      if (rRain != null && wRain != null) rain = Math.pow(kt(Math.sqrt(wRain), Math.sqrt(rRain), blend), 2);
      else if (rRain != null) { rain = rRain; gain *= blend; }
      else { rain = wRain; gain *= edgeFade(world, lon, lat, 4); }
      if (rain == null || rain < 0.1) continue;
      sh(data, idx, rain, lon, lat, noiseT, zoomFade, gain);
    }
  }
  ctx.putImageData(img, 0, 0);
}

/* ---------- wind particles (exe Ku/Vu) ---------- */
function respawn(p) {
  p.x = Math.random() * W; p.y = Math.random() * H; p.px = p.x; p.py = p.y;
  p.age = 0; p.maxAge = 70 + Math.random() * 130; p.calm = 0;
}
function stepParticles(dt, t) {
  var ctx = windC.getContext("2d");
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  if (layer === "rain" || !regional) { ctx.clearRect(0, 0, W, H); return; }
  var count = wt(Math.round(W * H / 780), 320, 700);
  if (Math.abs(particles.length - count) > count * 0.3) {
    particles = [];
    for (var i = 0; i < count; i++) { var p = {}; respawn(p); p.age = Math.random() * p.maxAge; particles.push(p); }
    ctx.clearRect(0, 0, W, H);
  }
  if (reduced) { /* static arrows */
    ctx.clearRect(0, 0, W, H); ctx.lineCap = "round";
    var cell = wt(W / 13, 40, 58);
    for (var gy = cell * 0.55; gy < H; gy += cell) for (var gx = cell * 0.55; gx < W; gx += cell) {
      var w0 = windAt(gx, gy, t);
      if (!w0 || Math.hypot(w0.u, w0.v) < 0.8) continue;
      var ang = Math.atan2(-w0.v, w0.u), len = 14;
      ctx.strokeStyle = "rgba(255,255,255,0.72)"; ctx.lineWidth = 1.25; ctx.beginPath();
      ctx.moveTo(gx, gy); ctx.lineTo(gx + Math.cos(ang) * len, gy + Math.sin(ang) * len); ctx.stroke();
    }
    return;
  }
  ctx.save();
  ctx.globalCompositeOperation = "destination-out";
  ctx.fillStyle = "rgba(0,0,0," + Math.min(0.55, 0.24 * dt) + ")";
  ctx.fillRect(0, 0, W, H);
  ctx.restore();
  var yu = wt(W / 430, 0.85, 1.35);
  function vel(u, v) {
    var sp = Math.hypot(u, v);
    if (sp < 0.01) return { vx: 0, vy: 0, speed: sp };
    var f = (0.16 + Math.min(sp, 55) * 0.082) * yu;
    return { vx: u / sp * f, vy: -v / sp * f, speed: sp };
  }
  var buckets = [[], [], [], []];
  particles.forEach(function (p) {
    p.age += dt;
    var w0 = windAt(p.x, p.y, t);
    if (!w0 || Math.hypot(w0.u, w0.v) < 0.8) {
      p.calm += dt;
      if (p.calm > 36 || p.age > p.maxAge) respawn(p);
      return;
    }
    p.calm = 0;
    var v0 = vel(w0.u, w0.v);
    var w1 = windAt(p.x + v0.vx * dt * 0.5, p.y + v0.vy * dt * 0.5, t);
    var v1 = w1 ? vel(w1.u, w1.v) : v0;
    p.px = p.x; p.py = p.y;
    p.x += v1.vx * dt; p.y += v1.vy * dt;
    if (p.age > p.maxAge || p.x < -4 || p.x > W + 4 || p.y < -4 || p.y > H + 4) { respawn(p); return; }
    var fade = Math.min(1, p.age / 16) * Math.min(1, Math.max(0, (p.maxAge - p.age) / 22));
    var alpha = wt(v1.speed / 30, 0.22, 1) * fade;
    buckets[Math.min(3, Math.floor(alpha * 4))].push([p.px, p.py, p.x, p.y]);
  });
  ctx.lineCap = "round";
  var alphas = satellite ? [0.3, 0.45, 0.62, 0.85] : [0.17, 0.3, 0.45, 0.66];
  var passes = satellite
    ? [[2.3, function (a) { return "rgba(5,16,32," + (a * 0.55) + ")"; }], [1.05, function (a) { return "rgba(240,250,255," + a + ")"; }]]
    : [[1, function (a) { return "rgba(232,246,255," + a + ")"; }]];
  passes.forEach(function (pass) {
    ctx.lineWidth = pass[0];
    for (var b = 0; b < 4; b++) {
      if (!buckets[b].length) continue;
      ctx.strokeStyle = pass[1](alphas[b]); ctx.beginPath();
      buckets[b].forEach(function (s) { ctx.moveTo(s[0], s[1]); ctx.lineTo(s[2], s[3]); });
      ctx.stroke();
    }
  });
}

/* ---------- readout / timeline ---------- */
function fmtWhen(ms) {
  var d = new Date(ms);
  var mon = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"][d.getMonth()];
  var hr = d.getHours(), ap = hr >= 12 ? "PM" : "AM", h12 = hr % 12 === 0 ? 12 : hr % 12;
  return mon + " " + d.getDate() + " · " + h12 + " " + ap;
}
function frameMs(t) {
  if (!regional) return Date.now();
  var fp = framePair(regional.frames, t);
  var a = Date.parse(regional.frames[fp.i].time), b = Date.parse(regional.frames[fp.j].time);
  if (fp.j === 0) return a;
  return kt(a, b, fp.t);
}
function updateReadout(t) {
  var ms = frameMs(t);
  whenEl.textContent = fmtWhen(ms);
  if (pill) pill.textContent = "🌧 " + fmtWhen(ms);
  if (!regional) { valsEl.textContent = ""; return; }
  var fp = framePair(regional.frames, t);
  var temp = sampleGrid(regional, regional.frames[fp.i], regional.frames[fp.j], fp.t, place.lon, place.lat, false, "tempC");
  var u = sampleGrid(regional, regional.frames[fp.i], regional.frames[fp.j], fp.t, place.lon, place.lat, false, "u");
  var v = sampleGrid(regional, regional.frames[fp.i], regional.frames[fp.j], fp.t, place.lon, place.lat, false, "v");
  var rain24 = 0, prevMs = null;
  regional.frames.forEach(function (f) {
    var fms = Date.parse(f.time);
    if (fms < ms - 1800000 || fms > ms + 24 * 3600000) { prevMs = fms; return; }
    var mm = sampleGrid(regional, f, f, 0, place.lon, place.lat, false, "precipMm") || 0;
    var hrs = prevMs == null ? 1 : Math.min(4, (fms - prevMs) / 3600000);
    rain24 += mm * hrs; prevMs = fms;
  });
  var parts = [];
  if (temp != null) parts.push(temp.toFixed(2) + "°");
  if (u != null && v != null) parts.push("💨 " + Math.hypot(u, v).toFixed(2) + " km/h");
  parts.push("🌧 " + rain24.toFixed(2) + " mm (24h)");
  valsEl.textContent = parts.join(" · ");
}

/* ---------- main loop ---------- */
var lastTs = performance.now(), lastRainKey = "";
function loop(ts) {
  requestAnimationFrame(loop);
  var dtMs = wt(ts - lastTs, 0, 100); lastTs = ts;
  if (!visible || document.hidden) return;
  if (playing && regional && !reduced) {
    var n = regional.frames.length;
    frameFloat = ((frameFloat + dtMs / 950) % n + n) % n;
    if (scrub) scrub.value = String(frameFloat);
  }
  var viewKey = [view.cLon.toFixed(4), view.cLat.toFixed(4), view.span.toFixed(4), layer, satellite, cloud, W, H].join("|");
  if (dirtyBase || viewKey !== lastView) { drawBase(); dirtyBase = false; }
  var rainKey = viewKey + "|" + frameFloat.toFixed(3) + "|" + (regional ? regional.fetchedAt : "") + "|" + (world ? world.fetchedAt : "");
  if (dirtyRain || rainKey !== lastRainKey) {
    if (ts - (loop._lastRain || 0) >= 40 || dirtyRain) {
      drawRain(frameFloat); drawLabels(frameFloat); updateReadout(frameFloat);
      lastRainKey = rainKey; loop._lastRain = ts; dirtyRain = false; dirtyLabels = false;
    }
  }
  if (viewKey !== lastView) maybeCoverage();
  lastView = viewKey;
  stepParticles(wt(dtMs / 16.7, 0.2, 2.4), frameFloat);
}
/* APK v1.4.66: map loop deferred behind welcome slides. */
window.__apkStartExeMap = function () {
  if (window.__apkExeMapStarted) return; window.__apkExeMapStarted = true;
  var ph = root.querySelector(".xm-tapload"); if (ph) ph.remove();
  startGridsOnce();
  requestAnimationFrame(loop);
  if (window.IntersectionObserver) {
    new IntersectionObserver(function (es) { visible = es[0].isIntersecting; }, { threshold: 0.05 }).observe(root);
  }
};
/* v1.4.67 LIGHT APK: map never auto-starts — tap placeholder only. */

/* ---------- controls ---------- */
root.querySelectorAll("[data-layer]").forEach(function (b) {
  b.addEventListener("click", function () {
    layer = b.dataset.layer;
    root.querySelectorAll("[data-layer]").forEach(function (x) { x.classList.toggle("active", x === b); });
    dirtyRain = true; particles = [];
    var ctx = windC.getContext("2d"); ctx.setTransform(DPR, 0, 0, DPR, 0, 0); ctx.clearRect(0, 0, W, H);
  });
});
root.querySelectorAll("[data-toggle]").forEach(function (b) {
  b.addEventListener("click", function () {
    if (b.dataset.toggle === "sat") satellite = !satellite; else cloud = !cloud;
    b.classList.toggle("active", b.dataset.toggle === "sat" ? satellite : cloud);
    dirtyBase = dirtyRain = true; particles = [];
  });
});
function zoomBy(factor, cx, cy) {
  cx = cx == null ? W / 2 : cx; cy = cy == null ? H / 2 : cy;
  var span = wt(view.span * factor, 0.006, 50);
  var scaleOld = W / view.span, scaleNew = W / span;
  var lon = view.cLon + (cx - W / 2) / scaleOld, lat = view.cLat - (cy - H / 2) / scaleOld;
  view = clampView({ cLon: lon - (cx - W / 2) / scaleNew, cLat: lat + (cy - H / 2) / scaleNew, span: span }, W, H);
  dirtyBase = dirtyRain = true;
}
root.querySelectorAll("[data-z]").forEach(function (b) {
  b.addEventListener("click", function () {
    if (b.dataset.z === "in") zoomBy(0.6);
    else if (b.dataset.z === "out") zoomBy(1.7);
    else { view = homeView(place.lat, place.lon, W, H); dirtyBase = dirtyRain = true; particles = []; }
  });
});
if (scrub) scrub.addEventListener("input", function () {
  frameFloat = parseFloat(scrub.value) || 0; playing = false;
  if (playBtn) playBtn.textContent = "▶";
});
if (playBtn) playBtn.addEventListener("click", function () {
  playing = !playing; playBtn.textContent = playing ? "⏸" : "▶";
});
/* pan + pinch */
var pointers = new Map(), pinchDist = 0;
root.style.touchAction = "none";
root.addEventListener("pointerdown", function (e) {
  if (e.target.closest("button")) return;
  root.setPointerCapture(e.pointerId);
  pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (pointers.size === 2) {
    var ps = Array.from(pointers.values());
    pinchDist = Math.hypot(ps[0].x - ps[1].x, ps[0].y - ps[1].y);
  }
});
root.addEventListener("pointermove", function (e) {
  var prev = pointers.get(e.pointerId);
  if (!prev) return;
  var cur = { x: e.clientX, y: e.clientY };
  pointers.set(e.pointerId, cur);
  if (pointers.size === 1) {
    var scale = W / view.span;
    view = clampView({ cLon: view.cLon - (cur.x - prev.x) / scale, cLat: view.cLat + (cur.y - prev.y) / scale, span: view.span }, W, H);
    dirtyBase = dirtyRain = true;
  } else if (pointers.size === 2) {
    var ps = Array.from(pointers.values());
    var dist = Math.hypot(ps[0].x - ps[1].x, ps[0].y - ps[1].y);
    if (pinchDist > 0 && dist > 0) {
      var rect = root.getBoundingClientRect();
      zoomBy(pinchDist / dist, (ps[0].x + ps[1].x) / 2 - rect.left, (ps[0].y + ps[1].y) / 2 - rect.top);
    }
    pinchDist = dist;
  }
});
function endPointer(e) { pointers.delete(e.pointerId); pinchDist = 0; }
root.addEventListener("pointerup", endPointer);
root.addEventListener("pointercancel", endPointer);
root.addEventListener("wheel", function (e) {
  e.preventDefault();
  var rect = root.getBoundingClientRect();
  zoomBy(Math.exp(e.deltaY * 0.0016), e.clientX - rect.left, e.clientY - rect.top);
}, { passive: false });

/* ---------- load grids ---------- */
function applyRegional(g) {
  regional = Object.assign({}, g, { frames: gridWindow(g.frames) });
  frameFloat = 0;
  if (scrub) { scrub.max = String(Math.max(0, regional.frames.length - 1)); scrub.value = "0"; }
  dirtyBase = dirtyRain = true; particles = [];
  updateReadout(0);
}
var wideMem = {}, wideBusy = false, wideTimer = null, wideLastFetch = 0;
function wideKey(cLat, cLon) { return "kw-exe-widegrid|" + cLat.toFixed(1) + "|" + cLon.toFixed(1); }
function applyWide(g) {
  world = Object.assign({}, g, { frames: gridWindow(g.frames) });
  dirtyRain = true; particles = [];
}
function loadWide(cLat, cLon) {
  var key = wideKey(cLat, cLon);
  if (wideMem[key]) { applyWide(wideMem[key]); return Promise.resolve(); }
  var cached = cacheGet(key, 6 * 3600000);
  if (cached) { wideMem[key] = cached; applyWide(cached); return Promise.resolve(); }
  if (wideBusy) return Promise.resolve();
  wideBusy = true; wideLastFetch = Date.now();
  return fetchWide(cLat, cLon, "forecast").then(function (g) {
    if (g) return g;
    return fetchWide(cLat, cLon, "ensemble");
  }).then(function (g) {
    wideBusy = false;
    if (g) { var slim = Object.assign({}, g, { frames: gridWindow(g.frames) });
      wideMem[key] = slim; cacheSet(key, slim); applyWide(slim); }
  }).catch(function () { wideBusy = false; });
}
/* Pan/zoom beyond the wide grid: refetch centred on the view,
   debounced 1.2s, at most one fetch per 20s, cached per centre. */
function maybeCoverage() {
  if (!gridsStarted || !world || wideBusy) return;
  var latSpan = view.span * (H / W);
  var needLon = view.cLon - view.span / 2 < world.lon0 + 2 || view.cLon + view.span / 2 > world.lon1 - 2;
  var needLat = view.cLat - latSpan / 2 < world.lat0 + 2 || view.cLat + latSpan / 2 > world.lat1 - 2;
  if (!needLon && !needLat) return;
  if (Date.now() - wideLastFetch < 20000) return;
  clearTimeout(wideTimer);
  wideTimer = setTimeout(function () {
    loadWide(Math.round(view.cLat / 5) * 5, Math.round(view.cLon / 5) * 5);
  }, 1200);
}
function loadGrids() {
  var regKey = "kw-exe-grid|" + place.lat.toFixed(2) + "|" + place.lon.toFixed(2);
  var cached = cacheGet(regKey, 6 * 3600000);
  var detail;
  if (cached && place.lat >= cached.lat0 && place.lat <= cached.lat1 && place.lon >= cached.lon0 && place.lon <= cached.lon1) {
    applyRegional(cached); detail = Promise.resolve();
  } else {
    detail = fetchRegional(place, "forecast").then(function (g) {
      if (g) { cacheSet(regKey, g); applyRegional(g); return null; }
      return fetchRegional(place, "ensemble");
    }).then(function (g) {
      if (g) { cacheSet(regKey, g); applyRegional(g); }
      else if (!regional) whenEl.textContent = "The forecast map isn't available right now.";
    }).catch(function () {
      if (!regional) whenEl.textContent = "The forecast map isn't available right now.";
    });
  }
  /* Wide grid after detail settles — sequential, not a parallel burst
     (the old parallel world fetch likely died on rate limits and the
     map outside the detail box stayed blank). */
  detail.then(function () {
    var cLat = (place.lat >= 1.5 && place.lat <= 7.5) ? HOME.cLat : place.lat;
    var cLon = (place.lon >= 72.5 && place.lon <= 74) ? HOME.cLon : place.lon;
    loadWide(cLat, cLon);
  });
}
/* Stability: do not fetch/parse the big forecast grids at app start.
   Load them the first time the map scrolls into view. */
var gridsStarted = false;
function startGridsOnce() {
  if (gridsStarted) return;
  gridsStarted = true;
  loadGrids();
}
/* v1.4.67: grids load only from __apkStartExeMap (user tap). */
(function () {
  var dv = true;
  try { dv = (localStorage.getItem("kw-lang2") || "dv") === "dv"; } catch (e) {}
  var ph = document.createElement("button");
  ph.type = "button"; ph.className = "xm-tapload";
  ph.textContent = dv ? "🗺 މެޕް ބަލަން ޖަހާ" : "🗺 Tap to load map";
  ph.addEventListener("click", function () { window.__apkStartExeMap(); });
  root.appendChild(ph);
})();
/* follow place changes from the page */
setInterval(function () {
  if (!gridsStarted) return;
  try {
    var saved = JSON.parse(localStorage.getItem("kw-place") || "null");
    if (saved && isFinite(saved.lat) && isFinite(saved.lon) &&
        (Math.abs(saved.lat - place.lat) > 0.5 || Math.abs(saved.lon - place.lon) > 0.5)) {
      place = { lat: +saved.lat, lon: +saved.lon, name: saved.name || place.name };
      view = homeView(place.lat, place.lon, W, H);
      loadGrids();
    } else if (saved && saved.name) place.name = saved.name;
  } catch (e) {}
}, 10000);
})();
