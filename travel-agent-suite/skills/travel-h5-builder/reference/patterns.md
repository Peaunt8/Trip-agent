# Travel H5 Builder · Reference (V2)

Detailed rationale and reusable code patterns for V2 capabilities.

## 1. Why PLACES + TRIPS Two-Layer Model?

- **Places** hold geographic & practical facts: `name`, `geo`, `geoPrecision`, `navKeyword`, `addr`, `dur`, `cost`, `price`, `book`, `tip`, `photos`.
- **Itinerary items** hold scheduled events: `time`, `title`, `placeId`, `note`, optional `choiceGroup`/`choiceLabel` (node-level A/B), and optional `photos` override (`undefined` inherit, `[]` hide, `[...]` replace).

## 2. Precision Navigation Deep-Links (`buildNavUrl`)

Never strip parentheses from human-readable `addr` to build map queries. Always resolve in priority order:

```js
function buildNavUrl(place, provider) {
  if (!place) return '';
  var kw = place.navKeyword || place.name || '';
  var g = place.geo;
  if (provider === 'baidu') {
    if (g && place.geoPrecision === 'exact') {
      return 'https://api.map.baidu.com/marker?location=' + g[1] + ',' + g[0] +
        '&title=' + encodeURIComponent(kw) + '&output=html&coord_type=gcj02';
    }
    return 'https://map.baidu.com/mobile/webapp/search/search/qt=s&wd=' + encodeURIComponent(kw);
  }
  // Default: Amap (高德地图)
  if (g && place.geoPrecision === 'exact') {
    return 'https://uri.amap.com/marker?position=' + g[0] + ',' + g[1] +
      '&name=' + encodeURIComponent(kw) + '&callnative=1';
  }
  return 'https://uri.amap.com/search?keyword=' + encodeURIComponent(kw) + '&callnative=1';
}
```

## 3. Map Anti-Overlap Micro-Offset & Mountain Zoom Guardrail

When two POIs in the same day are closer than `0.008°` (~800m), offset only the rendered marker coordinates radially while keeping exact coordinates in popups and links:

```js
function spreadOverlappingPoints(list) {
  var out = list.map(function (pt) { return Object.assign({ dLat: pt.lat, dLng: pt.lng }, pt); });
  var THRESH = 0.008, RADIUS = 0.0032;
  for (var i = 0; i < out.length; i++) {
    var cluster = [i];
    for (var j = i + 1; j < out.length; j++) {
      var dist = Math.hypot(out[i].lat - out[j].lat, out[i].lng - out[j].lng);
      if (dist < THRESH) cluster.push(j);
    }
    if (cluster.length > 1) {
      cluster.forEach(function (idx, k) {
        var ang = (Math.PI * 2 * k) / cluster.length;
        out[idx].dLat = out[idx].lat + Math.sin(ang) * RADIUS;
        out[idx].dLng = out[idx].lng + Math.cos(ang) * RADIUS;
      });
    }
  }
  return out;
}
```

For tiles, always cap `maxNativeZoom: 14` on Amap raster tiles so remote mountain areas (like Changbaishan Tianchi) scale cleanly instead of requesting missing/blurry high-zoom tiles, and honor per-place `place.zoom || 13` when panning from the list.

## 4. Zero-Dependency `.ics` Calendar Export (RFC 5545)

Generates a downloadable `.ics` file with 30-minute and 5-minute alarms for ticket release reminders:

```js
function downloadIcs(task) {
  var dt = new Date(task.deadline);
  if (isNaN(dt.getTime())) return;
  function pad(n) { return String(n).padStart(2, '0'); }
  function fmtUtc(d) {
    return d.getUTCFullYear() + pad(d.getUTCMonth() + 1) + pad(d.getUTCDate()) + 'T' +
      pad(d.getUTCHours()) + pad(d.getUTCMinutes()) + pad(d.getUTCSeconds()) + 'Z';
  }
  var end = new Date(dt.getTime() + 30 * 60000);
  var lines = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//TravelH5Builder//CN',
    'BEGIN:VEVENT',
    'UID:' + task.id + '@travel-h5',
    'DTSTAMP:' + fmtUtc(new Date()),
    'DTSTART:' + fmtUtc(dt),
    'DTEND:' + fmtUtc(end),
    'SUMMARY:' + (task.title || '抢票提醒').replace(/\r?\n/g, ' '),
    'DESCRIPTION:' + (task.icsDesc || '').replace(/\r?\n/g, '\\n'),
    'BEGIN:VALARM', 'TRIGGER:-PT30M', 'ACTION:DISPLAY', 'DESCRIPTION:30分钟后开抢', 'END:VALARM',
    'BEGIN:VALARM', 'TRIGGER:-PT5M', 'ACTION:DISPLAY', 'DESCRIPTION:5分钟后开抢', 'END:VALARM',
    'END:VEVENT', 'END:VCALENDAR'
  ].join('\r\n');
  var blob = new Blob([lines], { type: 'text/calendar;charset=utf-8' });
  var url = URL.createObjectURL(blob);
  var a = document.createElement('a');
  a.href = url; a.download = (task.id || 'ticket') + '.ics';
  document.body.appendChild(a); a.click(); document.body.removeChild(a);
  setTimeout(function () { URL.revokeObjectURL(url); }, 2000);
}
```

## 5. Safe `localStorage` State Helper (Survives `file://`)

```js
function loadState(key, fallback) {
  try {
    var raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (e) { return fallback; }
}
function saveState(key, val) {
  try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) {}
}
```

## 6. Deployment Pre-Flight & No-Badge Hosting

Audience in China:
- Primary: **Cloudflare Pages** / **EdgeOne Pages** / **GitHub Pages** (no injected floating badge occluding mobile bottom tabs).
- Backup: Netlify only with a custom domain (free `*.netlify.app` injects a bottom-right floating bar that overlaps mobile 5-tab bars).
- Always also produce ZIP + single-file offline HTML (`scripts/build_offline.py` now inlines `vendor/leaflet.js` + `vendor/leaflet.css` and escapes `</script>`).
