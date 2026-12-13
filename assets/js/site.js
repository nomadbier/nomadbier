/* Navigation, Warenkorb-Zähler, Beer-Seiten rendern (falls leer) */
(function () {
  var root = document.documentElement.getAttribute('data-root') || '';
  var btn = document.querySelector('.nav-toggle'), nav = document.getElementById('hauptnav');
  if (btn && nav) {
    btn.addEventListener('click', function () {
      var open = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', String(!open));
      nav.classList.toggle('offen', !open);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('offen')) { btn.setAttribute('aria-expanded', 'false'); nav.classList.remove('offen'); btn.focus(); }
    });
  }
  function badge() {
    var n = 0;
    try { (JSON.parse(localStorage.getItem('nomad_cart_v1')) || []).forEach(function (l) { n += Number(l.qty) || 0; }); } catch (e) {}
    document.querySelectorAll('[data-cart-count]').forEach(function (el) { el.textContent = n; el.hidden = n === 0; });
  }
  badge();
  window.addEventListener('nomad:cart', badge);
  window.addEventListener('storage', badge);

  // Bierliste und Detailseiten aus data.js erzeugen, falls das HTML leer ist
  if (window.NOMAD && window.NOMAD_RENDER) {
    var R = window.NOMAD_RENDER, N = window.NOMAD;
    var list = document.querySelector('[data-bierliste]');
    if (list && !list.children.length) list.innerHTML = N.beers.map(function (b) { return R.beerCard(b, root, true); }).join('');
    var det = document.querySelector('[data-bier]');
    if (det && !det.children.length) {
      var b = N.beer(det.getAttribute('data-bier'));
      if (b) { det.innerHTML = R.beerDetail(b, root); document.title = b.name + ' – NOMAD BIER'; }
    }
  }
})();
