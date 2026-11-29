/* HTML-Bausteine für Bierkarten und Detailseiten. Läuft im Browser und in tools/build.js. */
(function (g) {
  function make(N) {
    var R = {};
    R.esc = function (s) {
      return String(s).replace(/[&<>"']/g, function (c) {
        return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
      });
    };
    /* Text mit «[Platzhalter: …]» wird sichtbar als bearbeitbarer Platzhalter markiert. */
    R.txt = function (s) {
      return /^\[Platzhalter/.test(s) ? '<span class="ph">' + R.esc(s) + '</span>' : R.esc(s);
    };
    R.regionName = function (b) {
      var r = b.region && N.region(b.region);
      return r ? r.name : 'Noch nicht zugeordnet';
    };
    R.facts = function (b) {
      return b.sizeCl + '\u00a0cl, ' + String(b.abv).replace('.', ',') + '\u00a0%\u00a0Vol.';
    };
    R.priceRows = function (b) {
      return N.packs.map(function (p) {
        return '<tr><th scope="row">' + R.esc(p.name) + '<small>' + p.bottles + (p.bottles === 1 ? ' Flasche' : ' Flaschen') + '</small></th><td>' + N.chf(b.prices[p.id]) + '</td><td class="num">' + N.chf(N.packTotal(b, p.id)) + '</td></tr>';
      }).join('');
    };

    R.beerCard = function (b, root) {
      var url = root + 'biere/' + b.id + '/';
      return '<article class="bier-karte rahmen">' +
        '<a class="bier-bild" href="' + url + '"><img src="' + root + (b.imageSmall || b.image) + '" width="600" height="599" loading="lazy" alt="Etikette des ' + R.esc(b.name) + '"></a>' +
        '<div class="bier-text"><h3><a href="' + url + '">' + R.esc(b.name) + '</a></h3>' +
        '<p class="fakten">' + R.esc(b.style) + ', ' + R.facts(b) + '</p>' +
        '<p>' + R.txt(b.teaser || '') + '</p>' +
        '<p class="preis-ab">Einzelflasche ' + N.chf(b.prices.single) + ', ab Sixpack ' + N.chf(b.prices.six) + ' pro Flasche</p>' +
        '<p class="knoepfe"><a class="btn" href="' + url + '">Zum Bier</a> <a class="btn btn-hell" href="' + root + 'shop/?add=' + b.id + '">Bestellen</a></p></div></article>';
    };

    R.beerDetail = function (b, root) {
      var url = N.site.url + '/biere/' + b.id + '/';
      var reg = b.region ? R.esc(R.regionName(b)) : '<span class="ph">Noch nicht zugeordnet</span>';
      return '<article class="bier-detail container">' +
        '<div class="bier-detail-bild rahmen"><img src="' + root + b.image + '" width="1200" height="1198" alt="Etikette des ' + R.esc(b.name) + '"></div>' +
        '<div class="bier-detail-text"><h1>' + R.esc(b.name) + '</h1>' +
        '<p class="lead">' + R.txt(b.teaser || '') + '</p>' +
        '<dl class="daten"><div><dt>Bierstil</dt><dd>' + R.esc(b.style) + '</dd></div>' +
        '<div><dt>Flaschengrösse</dt><dd>' + b.sizeCl + '\u00a0cl</dd></div>' +
        '<div><dt>Alkoholgehalt</dt><dd>' + String(b.abv).replace('.', ',') + '\u00a0%\u00a0Vol.</dd></div>' +
        '<div><dt>Herkunftsregion</dt><dd>' + reg + '</dd></div></dl>' +
        '<h2>Beschreibung</h2><p>' + R.txt(b.description) + '</p>' +
        '<h2>Geschichte und Region</h2><p>' + R.txt(b.story) + '</p>' +
        (b.region ? '' : '<p class="hinweis">' + R.esc(b.regionNote || '') + '</p>') +
        '<h2>Preise</h2><div class="tabelle-wrap"><table class="preise"><thead><tr><th>Gebinde</th><th>Pro Flasche</th><th class="num">Total</th></tr></thead><tbody>' + R.priceRows(b) + '</tbody></table></div>' +
        '<p class="knoepfe"><a class="btn" href="' + root + 'shop/?add=' + b.id + '">Zum Shop</a> ' +
        '<a class="btn btn-hell" href="' + root + 'bierkarte/#' + b.id + '">Auf der Bierkarte</a></p>' +
        '<p class="qr-url">Dauerhafte Adresse für den QR-Code auf der Etikette:<br><code>' + R.esc(url) + '</code></p></div></article>';
    };

    R.jsonLd = function (b) {
      var o = {
        '@context': 'https://schema.org', '@type': 'Product', name: b.name,
        description: b.description.indexOf('[Platzhalter') === 0 ? b.name + ', ' + b.style + ' von NOMAD BIER, ' + b.sizeCl + ' cl, ' + b.abv + ' % Vol.' : b.description,
        image: N.site.url + '/' + b.image, brand: { '@type': 'Brand', name: 'NOMAD BIER' },
        url: N.site.url + '/biere/' + b.id + '/',
        offers: { '@type': 'Offer', priceCurrency: 'CHF', price: (b.prices.single / 100).toFixed(2), availability: 'https://schema.org/InStock', url: N.site.url + '/shop/?add=' + b.id }
      };
      return JSON.stringify(o);
    };
    return R;
  }
  if (typeof module !== 'undefined' && module.exports) module.exports = make;
  else g.NOMAD_RENDER = make(g.NOMAD);
})(typeof window !== 'undefined' ? window : this);
