/* NOMAD BIER – Bierkarte. Stilisierte Schweiz (nicht massstabsgetreu), Regionen aus data.js. */
(function () {
  var N = window.NOMAD, R = window.NOMAD_RENDER;
  var root = document.documentElement.getAttribute('data-root') || '';
  var host = document.getElementById('karte'); if (!host) return;
  var panel = document.getElementById('karte-info'), list = document.getElementById('regionen-liste');
  var NS = 'http://www.w3.org/2000/svg', W = 720, H = 470, K = 205, LON0 = 5.85, LAT0 = 47.9, CX = 0.684;
  function P(lon, lat) { return [Math.round((lon - LON0) * CX * K * 10) / 10, Math.round((LAT0 - lat) * K * 10) / 10]; }

  // Grobe Landesgrenze (Länge, Breite), im Uhrzeigersinn ab Basel
  var BORDER = [[7.59, 47.59], [7.80, 47.56], [8.22, 47.61], [8.42, 47.64], [8.46, 47.72], [8.60, 47.81], [8.72, 47.70], [8.87, 47.66], [9.17, 47.66], [9.38, 47.56], [9.55, 47.52],
    [9.58, 47.33], [9.48, 47.17], [9.53, 47.05], [9.62, 46.94], [9.88, 46.93], [10.10, 46.84], [10.22, 46.87], [10.47, 46.85], [10.47, 46.62], [10.30, 46.55], [10.15, 46.62], [10.05, 46.46],
    [10.17, 46.25], [9.95, 46.30], [9.62, 46.30], [9.28, 46.50], [9.17, 46.38], [9.10, 46.17], [9.03, 45.83], [8.90, 45.83], [8.93, 45.97], [8.72, 46.10], [8.45, 46.23], [8.40, 46.46],
    [8.12, 46.38], [8.03, 46.25], [7.86, 45.92], [7.55, 45.97], [7.17, 45.88], [6.92, 45.94], [6.82, 46.15], [6.80, 46.39], [6.55, 46.45], [6.30, 46.38], [6.15, 46.15], [5.97, 46.13],
    [6.05, 46.28], [6.12, 46.42], [6.28, 46.55], [6.45, 46.72], [6.47, 46.93], [6.72, 47.00], [6.95, 47.20], [7.00, 47.38], [7.15, 47.50], [7.35, 47.43], [7.50, 47.50]];
  var FREIBURG = [[6.77, 46.89], [6.92, 46.93], [7.06, 46.94], [7.14, 46.97], [7.28, 46.95], [7.36, 46.84], [7.33, 46.72], [7.30, 46.60], [7.15, 46.54], [7.02, 46.52], [6.90, 46.50], [6.84, 46.60], [6.80, 46.70], [6.88, 46.80]];

  function el(n, a, kids) {
    var e = document.createElementNS(NS, n);
    for (var k in a) e.setAttribute(k, a[k]);
    (kids || []).forEach(function (c) { e.appendChild(c); });
    return e;
  }
  function pts(arr) { return arr.map(function (p) { var q = P(p[0], p[1]); return q[0] + ',' + q[1]; }).join(' '); }

  // Landesteile als Voronoi-Zellen um die Regionsmittelpunkte (abgeschnitten an der Landesgrenze)
  function clip(poly, a, b) { // Halbebene: näher an a als an b
    var mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, nx = b[0] - a[0], ny = b[1] - a[1];
    function inside(p) { return (p[0] - mx) * nx + (p[1] - my) * ny <= 0; }
    var out = [];
    for (var i = 0; i < poly.length; i++) {
      var c = poly[i], d = poly[(i + 1) % poly.length], ci = inside(c), di = inside(d);
      if (ci) out.push(c);
      if (ci !== di) {
        var t = ((mx - c[0]) * nx + (my - c[1]) * ny) / ((d[0] - c[0]) * nx + (d[1] - c[1]) * ny);
        out.push([c[0] + t * (d[0] - c[0]), c[1] + t * (d[1] - c[1])]);
      }
    }
    return out;
  }
  var zones = N.regions.filter(function (r) { return !r.highlight; });
  var cells = {};
  zones.forEach(function (r) {
    var poly = [[0, 0], [W, 0], [W, H], [0, H]], a = P(r.lon, r.lat);
    zones.forEach(function (o) { if (o !== r) poly = clip(poly, a, P(o.lon, o.lat)); });
    cells[r.id] = poly;
  });

  var tints = ['#e9d6ae', '#e3cc9f', '#ecdbb7', '#dfc795'];
  var svg = el('svg', { viewBox: '0 0 ' + W + ' ' + H, role: 'group', 'aria-label': 'Historische Bierkarte der Schweiz', class: 'karte-svg' });
  var defs = el('defs', {}, [
    el('clipPath', { id: 'ch' }, [el('polygon', { points: pts(BORDER) })]),
    el('pattern', { id: 'schraffur', width: 6, height: 6, patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(45)' }, [el('rect', { width: 6, height: 6, fill: '#d6ab72' }), el('line', { x1: 0, y1: 0, x2: 0, y2: 6, stroke: '#9a7433', 'stroke-width': 1.6 })])
  ]);
  svg.appendChild(defs);
  svg.appendChild(el('rect', { x: 8, y: 8, width: W - 16, height: H - 16, fill: 'none', stroke: '#9a7433', 'stroke-width': 1 }));
  svg.appendChild(el('rect', { x: 14, y: 14, width: W - 28, height: H - 28, fill: 'none', stroke: '#9a7433', 'stroke-width': 3 }));

  var gZones = el('g', { 'clip-path': 'url(#ch)' });
  zones.forEach(function (r, i) {
    var cell = el('polygon', { points: cells[r.id].map(function (p) { return p[0] + ',' + p[1]; }).join(' '), fill: tints[i % tints.length], stroke: '#9a7433', 'stroke-width': 0.8, 'stroke-dasharray': '3 3', class: 'zone', 'data-region': r.id, tabindex: 0, role: 'button', 'aria-label': r.name });
    gZones.appendChild(cell);
  });
  svg.appendChild(gZones);
  var fr = N.region('freiburg');
  var frPoly = el('polygon', { points: pts(FREIBURG), fill: 'url(#schraffur)', stroke: '#5b3a14', 'stroke-width': 1.6, class: 'zone freiburg', 'data-region': 'freiburg', tabindex: 0, role: 'button', 'aria-label': fr.name + ' (hervorgehoben)' });
  svg.appendChild(frPoly);
  svg.appendChild(el('polygon', { points: pts(BORDER), fill: 'none', stroke: '#2b1a10', 'stroke-width': 2.2, 'stroke-linejoin': 'round', 'pointer-events': 'none' }));

  // Beschriftungen
  function label(r, dx, dy) {
    var p = P(r.lon, r.lat), t = el('text', { x: p[0] + (dx || 0), y: p[1] + (dy || 0), class: 'k-label' + (r.highlight ? ' k-fr' : ''), 'text-anchor': 'middle', 'pointer-events': 'none' });
    t.textContent = r.id === 'freiburg' ? 'Freiburg' : r.name;
    return t;
  }
  zones.forEach(function (r) { svg.appendChild(label(r, 0, 26)); });
  svg.appendChild(label(fr, 0, 4));

  // Titelkartusche und Kompass
  var title = el('g', { class: 'k-titel' }, [
    el('rect', { x: 28, y: 28, width: 232, height: 58, fill: '#f1e6cc', stroke: '#9a7433', 'stroke-width': 1.5 }),
    el('rect', { x: 33, y: 33, width: 222, height: 48, fill: 'none', stroke: '#9a7433', 'stroke-width': 0.8 })
  ]);
  var t1 = el('text', { x: 144, y: 56, 'text-anchor': 'middle', class: 'k-gross' }); t1.textContent = 'Bierkarte der Schweiz';
  var t2 = el('text', { x: 144, y: 72, 'text-anchor': 'middle', class: 'k-klein' }); t2.textContent = 'NOMAD BIER, stilisierte Darstellung';
  title.appendChild(t1); title.appendChild(t2); svg.appendChild(title);
  var cx = 640, cy = 400, comp = el('g', { class: 'k-kompass', transform: 'translate(' + cx + ' ' + cy + ')' }, [
    el('circle', { r: 30, fill: 'none', stroke: '#9a7433', 'stroke-width': 1 }),
    el('polygon', { points: '0,-38 7,0 0,38 -7,0', fill: '#2b1a10' }), el('polygon', { points: '-38,0 0,-7 38,0 0,7', fill: '#9a7433' })
  ]);
  var nT = el('text', { x: 0, y: -44, 'text-anchor': 'middle', class: 'k-gross' }); nT.textContent = 'N'; comp.appendChild(nT);
  svg.appendChild(comp);

  // Markierungen für Biere mit Region
  var gM = el('g', { class: 'k-marker' });
  var perRegion = {};
  N.beers.forEach(function (b) {
    if (!b.region || !N.region(b.region)) return;
    var r = N.region(b.region), n = perRegion[r.id] = (perRegion[r.id] || 0) + 1, p = P(b.lon || r.lon, b.lat || r.lat);
    var m = el('g', { class: 'marker', transform: 'translate(' + (p[0] + (n - 1) * 20) + ' ' + (p[1] - 12) + ')', tabindex: 0, role: 'button', 'aria-label': 'Bier ' + b.name + ' anzeigen', 'data-beer': b.id }, [
      el('path', { d: 'M0,0 C-11,-14 -11,-26 0,-26 C11,-26 11,-14 0,0 Z', fill: '#8a2b1d', stroke: '#f1e6cc', 'stroke-width': 1.5 }), el('circle', { cy: -17, r: 4, fill: '#f1e6cc' })
    ]);
    gM.appendChild(m);
  });
  svg.appendChild(gM);
  host.appendChild(svg);
  if (!panel) { // Startseite: dieselbe Karte als Vorschau, ohne Info-Feld (Klick führt zur Bierkarte)
    svg.querySelectorAll('[tabindex],[role]').forEach(function (e) { e.removeAttribute('tabindex'); e.removeAttribute('role'); });
    svg.setAttribute('aria-hidden', 'true'); svg.setAttribute('focusable', 'false'); svg.removeAttribute('role');
    return;
  }

  // Info-Panel
  function beersIn(id) { return N.beers.filter(function (b) { return b.region === id; }); }
  function show(regionId, beerId) {
    var r = N.region(regionId), bs = beersIn(regionId);
    if (beerId) bs = bs.filter(function (b) { return b.id === beerId; });
    var h = '<h2 tabindex="-1" id="info-titel">' + R.esc(r.name) + '</h2>';
    if (bs.length) {
      h += bs.map(function (b) { return '<div class="info-bier"><img src="' + root + (b.imageSmall || b.image) + '" width="200" height="200" alt="Etikette des ' + R.esc(b.name) + '"><div><h3>' + R.esc(b.name) + '</h3><p class="fakten">' + R.esc(b.style) + ', ' + R.facts(b) + '</p>' + (b.regionDetail ? '<p class="fakten">' + R.esc(b.regionDetail) + '</p>' : '') + R.firstPara(b.story) + '<p><a class="btn" href="' + root + 'biere/' + b.id + '/">Zum Bier</a></p></div></div>'; }).join('');
    } else {
      h += '<p>In dieser Region ist noch kein Bier eingetragen.</p>';
    }
    panel.innerHTML = h; panel.classList.add('aktiv');
    svg.querySelectorAll('.zone').forEach(function (z) { z.classList.toggle('gewaehlt', z.getAttribute('data-region') === regionId); });
    var t = document.getElementById('info-titel'); if (t) t.focus({ preventScroll: true });
    try { history.replaceState(null, '', '#' + (beerId || regionId)); } catch (e) {}
  }
  function intro() {
    var open = N.beers.filter(function (b) { return !b.region; });
    panel.innerHTML = '<h2>Bierkarte</h2><p>Wählen Sie eine Region oder eine Markierung.</p>' +
      (open.length ? '<h3>Noch nicht zugeordnet</h3><ul class="offen">' + open.map(function (b) { return '<li><a href="' + root + 'biere/' + b.id + '/">' + R.esc(b.name) + '</a><span>' + R.esc(b.regionNote || '') + '</span></li>'; }).join('') + '</ul>' : '');
  }
  intro();

  svg.addEventListener('click', function (e) {
    var m = e.target.closest('.marker'); if (m) { var b = N.beer(m.getAttribute('data-beer')); show(b.region, b.id); return; }
    var z = e.target.closest('.zone'); if (z) show(z.getAttribute('data-region'));
  });
  svg.addEventListener('keydown', function (e) {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    var t = e.target; if (!t.closest) return; e.preventDefault(); t.dispatchEvent(new MouseEvent('click', { bubbles: true }));
  });
  if (list) {
    list.innerHTML = N.regions.map(function (r) { var n = beersIn(r.id).length; return '<li><button type="button" class="chip" data-region="' + r.id + '">' + R.esc(r.name) + (n ? ' (' + n + ')' : '') + '</button></li>'; }).join('');
    list.addEventListener('click', function (e) { var b = e.target.closest('[data-region]'); if (b) show(b.getAttribute('data-region')); });
  }
  var hash = decodeURIComponent(location.hash.slice(1));
  if (hash) { var bb = N.beer(hash); if (bb && bb.region) show(bb.region, bb.id); else if (N.region(hash)) show(hash); }
})();
