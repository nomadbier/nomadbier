#!/usr/bin/env node
/*
 * NOMAD BIER – Seiten erzeugen.   Aufruf im Projektordner:   node tools/build.js
 * Erzeugt alle HTML-Seiten aus assets/js/data.js (Biere, Preise, Regionen) neu.
 * Nach dem Hinzufügen eines Biers in data.js einmal ausführen (siehe docs/ANLEITUNG.md).
 * Es wird nur Node.js benötigt (keine Pakete, keine Kosten).
 */
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const N = require(path.join(ROOT, 'assets/js/data.js'));
const R = require(path.join(ROOT, 'assets/js/render.js'))(N);
const esc = R.esc;

const NAV = [['biere/', 'Biere'], ['bierkarte/', 'Bierkarte'], ['geschichte/', 'Geschichte'], ['ueber-uns/', 'Über uns'], ['shop/', 'Shop'], ['kontakt/', 'Kontakt']];
const ORN = '<div class="orn" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M12 1l3.2 8.8L24 12l-8.8 2.2L12 23l-3.2-8.8L0 12l8.8-2.2z"/></svg></div>';
const ph = (t) => `<span class="ph">[Platzhalter: ${esc(t)}]</span>`;
const pages = [];
const TEAM = ['Sandro Glauser', 'Fabian Portmann', 'Sven Vonlanthen'];

function layout(o) {
  const root = o.root !== undefined ? o.root : '../'.repeat(o.depth || 0);
  const url = N.site.url + '/' + (o.path || '');
  const title = o.path === '' ? 'NOMAD BIER – Schweizer Craft-Bier' : `${o.title} – NOMAD BIER`;
  const scripts = ['data.js', 'render.js'].concat(o.config ? ['config.js'] : [], ['site.js'], o.scripts || []);
  const nav = NAV.map(([h, t]) => `<li><a href="${root}${h}"${o.path === h ? ' aria-current="page"' : ''}>${t}</a></li>`).join('');
  return `<!DOCTYPE html>
<html lang="de-CH" data-root="${root}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(o.desc)}">
<link rel="canonical" href="${url}">
<meta name="theme-color" content="#2b1a10">
${o.noindex ? '<meta name="robots" content="noindex">' : ''}
<meta property="og:type" content="website"><meta property="og:locale" content="de_CH"><meta property="og:site_name" content="NOMAD BIER">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(o.desc)}">
<meta property="og:url" content="${url}"><meta property="og:image" content="${N.site.url}/assets/img/etikette.jpg">
<link rel="icon" type="image/png" sizes="48x48" href="${root}assets/img/favicon-48.png">
<link rel="apple-touch-icon" href="${root}assets/img/icon-192.png">
<link rel="stylesheet" href="${root}assets/css/style.css">
${o.jsonld ? `<script type="application/ld+json">${o.jsonld}</script>` : ''}
</head>
<body>
<a class="skip" href="#inhalt">Zum Inhalt springen</a>
<header class="kopf"><div class="container kopf-innen">
<a class="logo" href="${root}" aria-label="NOMAD BIER, zur Startseite"><img src="${root}assets/logo/nomad-logo.svg" width="84" height="84" alt="NOMAD BIER"></a>
<nav class="nav" id="hauptnav" aria-label="Hauptnavigation"><ul>${nav}</ul>
<a class="warenkorb" href="${root}shop/#kasse" aria-label="Warenkorb"><span aria-hidden="true">Warenkorb</span> <span data-cart-count hidden>0</span></a></nav>
<button class="nav-toggle" type="button" aria-expanded="false" aria-controls="hauptnav">Menü</button>
</div></header>
<main id="inhalt"${o.mainAttr || ''}>
${o.body}
</main>
<footer class="fuss"><div class="container"><div class="fuss-raster">
<div><a class="fuss-logo" href="${root}" aria-label="NOMAD BIER, zur Startseite"><img src="${root}assets/logo/nomad-logo.svg" width="96" height="96" alt="NOMAD BIER"></a>
<p>Schweizer Craft-Bier mit Wanderlust.</p>
<p class="fuss-namen">${TEAM.join(', ')}</p></div>
<div><h2>Seiten</h2><ul>${NAV.map(([h, t]) => `<li><a href="${root}${h}">${t}</a></li>`).join('')}</ul></div>
<div><h2>Kontakt</h2><ul><li><a href="mailto:${N.site.email}">${N.site.email}</a></li>
<li><a href="https://www.instagram.com/nomad_bier/" target="_blank" rel="noopener">Instagram: nomad_bier</a></li></ul></div>
</div><p class="fuss-unten">© ${new Date().getFullYear()} NOMAD BIER. <a href="${root}impressum/">Impressum</a>, <a href="${root}datenschutz/">Datenschutz</a>. Alkoholhaltige Getränke: Abgabe nur an Personen ab 18 Jahren.</p></div></footer>
${scripts.map((s) => `<script src="${root}assets/js/${s}" defer></script>`).join('\n')}
</body>
</html>
`;
}
function add(p, o) { pages.push({ p, html: layout(Object.assign({ path: p, depth: p === '' ? 0 : p.split('/').filter(Boolean).length }, o)), sm: !o.noindex }); }
const head = (t, lead) => `<div class="container seitenkopf"><h1>${t}</h1>${lead ? `<p class="lead">${lead}</p>` : ''}${ORN}</div>`;
const first = N.beers[0];

/* ---------- Startseite ---------- */
add('', {
  scripts: ['map.js'],
  desc: 'NOMAD BIER ist eine Schweizer Craft-Bier-Marke. Entdecken Sie das Hintercheer Lager, die Bierkarte der Schweiz und bestellen Sie direkt im Shop.',
  jsonld: JSON.stringify({ '@context': 'https://schema.org', '@type': 'Organization', name: 'NOMAD BIER', url: N.site.url, email: N.site.email, sameAs: ['https://www.instagram.com/nomad_bier/'], logo: N.site.url + '/assets/logo/nomad-logo.svg' }),
  body: `<section class="hero"><div class="container hero-innen"><div>
<h1>${esc(N.site.slogan)}</h1>
<p class="lead">Mit dem Hintercheer Lager hat die Reise begonnen.</p>
<p class="knoepfe"><a class="btn" href="biere/">Unsere Biere</a> <a class="btn btn-hell" href="geschichte/">Unsere Geschichte</a> <a class="btn btn-hell" href="shop/">Zum Shop</a></p></div>
<figure class="hero-etikett"><img src="assets/img/logo-etikette.jpg" width="1000" height="1000" alt="NOMAD BIER Logo mit Planwagen vor Ornament-Hintergrund"><figcaption>${esc(first.name)}, ${R.facts(first)}</figcaption></figure></div></section>
<section class="abschnitt"><div class="container"><div class="zentriert"><h2>Unser erstes Bier</h2>${ORN}</div><div class="bier-raster" data-bierliste>${N.beers.map((b) => R.beerCard(b, '', true)).join('')}</div></div></section>
<section class="abschnitt gruen"><div class="container zwei"><div><h2>Bier, Regionen und Geschichten</h2>
<p>NOMAD BIER verbindet Bier mit Orten und Erzählungen. Auf der Bierkarte der Schweiz finden Sie jedes Bier bei seiner Region.</p>
<p class="knoepfe"><a class="btn" href="bierkarte/">Zur Bierkarte</a> <a class="btn btn-hell" href="ueber-uns/">Über NOMAD BIER</a></p></div>
<a class="karte-link" href="bierkarte/" aria-label="Zur Bierkarte der Schweiz"><div class="karte-wrap" id="karte"></div></a></div></section>
<section class="abschnitt"><div class="container zwei"><div><h2>Direkt bei uns bestellen</h2>
<p>Bestellen Sie das ${esc(first.name)} als Einzelflasche, Sixpack oder 24er-Kiste. Bezahlt wird nach Vereinbarung, ein Versand ist nicht vorgesehen. Die Abholung erfolgt nach Vereinbarung per privater Übergabe oder bei der Brauerei.</p>
<p class="knoepfe"><a class="btn" href="shop/">Zum Shop</a></p></div>
<div class="tabelle-wrap rahmen"><table class="preise"><caption class="sr-only">Preise ${esc(first.name)}</caption><thead><tr><th>Gebinde</th><th>Pro Flasche</th><th class="num">Total</th></tr></thead><tbody>${R.priceRows(first)}</tbody></table></div></div></section>`
});

/* ---------- Über uns ---------- */
add('ueber-uns/', {
  title: 'Über NOMAD BIER', desc: 'NOMAD BIER ist eine Schweizer Craft-Bier-Marke: Handwerk, Tradition und neue Ideen, verbunden mit Regionen und Geschichten.',
  body: head('Über NOMAD BIER', 'Eine Schweizer Craft-Bier-Marke, die Bier, Regionen und Geschichten verbindet.') + `<div class="container zwei"><div class="text-seite">
<h2>Schweizer Bierkultur</h2><p>Bier gehört in der Schweiz zu Festen, Vereinen und dem Feierabend. Handwerkliche Biere stehen für Vielfalt und Eigenständigkeit. NOMAD BIER versteht sich als Teil dieser Kultur.</p>
<h2>Handwerk und Leidenschaft</h2><p>Gutes Bier entsteht aus Sorgfalt und Geduld.</p>
<p>Wir brauen unser Bier möglichst regional und von Hand. Dabei setzen wir bewusst auf kleine Mengen statt auf Massenproduktion. Jedes Bier entsteht mit viel handwerklichem Können, Sorgfalt und Herzblut.</p>
<h2>Vision</h2><p>Unsere Vision ist es, wie Nomaden mit unserem Planwagen und unserer Brauerei immer wieder aufzubrechen, neue Biersorten zu entdecken und dabei neue Regionen der Schweiz zu erforschen.</p>
<p>Jedes neue Rezept soll seine eigene Geschichte erzählen – inspiriert von einer Region, ihren Besonderheiten und einer Idee, die uns begeistert.</p>
<p>So verbinden wir Bier, Handwerk und Geschichten und nehmen euch mit auf unsere Reise durch die Schweiz.</p>
<h2>Bier, Regionen und Geschichten</h2><p>Jedes Bier von NOMAD BIER soll einer Schweizer Region und einer eigenen Geschichte zugeordnet werden. Auf der <a href="../bierkarte/">Bierkarte</a> wird diese Verbindung sichtbar.</p>
<p class="fakten">Hinter NOMAD BIER stehen Sandro Glauser, Fabian Portmann und Sven Vonlanthen.</p></div>
<div><div class="rahmen team-illu"><img src="../assets/img/team.svg" width="640" height="480" alt="Stilisierte Illustration des NOMAD-BIER-Teams: drei Männer, ein grosser mit blonden Haaren und Oberlippenbart, ein kleinerer mit Mütze und kurzem Vollbart, einer mit Hut und feinem Vollbart" loading="lazy"></div></div></div>
<div class="container zentriert" style="padding-bottom:4rem"><p class="knoepfe" style="justify-content:center"><a class="btn" href="../biere/">Unsere Biere</a> <a class="btn btn-hell" href="../geschichte/">Unsere Geschichte</a></p></div>`
});

/* ---------- Biere ---------- */
add('biere/', {
  title: 'Unsere Biere', desc: 'Alle Biere von NOMAD BIER im Überblick: Bierstil, Flaschengrösse, Alkoholgehalt und Preise.',
  body: head('Unsere Biere', 'Schweizer Craft-Bier, Flasche für Flasche.') + `<div class="container bier-raster" data-bierliste style="padding-bottom:4rem">${N.beers.map((b) => R.beerCard(b, '../', true)).join('')}</div>`
});
N.beers.forEach((b) => add(`biere/${b.id}/`, {
  title: b.name, desc: `${b.name}: ${b.style} von NOMAD BIER, ${b.sizeCl} cl, ${String(b.abv).replace('.', ',')} % Vol. Ab CHF ${(b.prices.crate / 100).toFixed(2)} pro Flasche.`,
  jsonld: R.jsonLd(b), mainAttr: ` data-bier="${b.id}"`, depth: 2, body: R.beerDetail(b, '../../')
}));

/* ---------- Bierkarte ---------- */
add('bierkarte/', {
  title: 'Bierkarte der Schweiz', desc: 'Die stilisierte Bierkarte der Schweiz von NOMAD BIER: Der Kanton Freiburg ist hervorgehoben, jedes Bier wird seiner Region zugeordnet.',
  scripts: ['map.js'],
  body: head('Bierkarte der Schweiz', 'Wählen Sie eine Region, um das Bier und seine Geschichte zu sehen.') +
    `<div class="container karte-layout"><div><div class="karte-wrap" id="karte"></div><ul class="chips" id="regionen-liste" aria-label="Regionen"></ul><p class="klein-text">Stilisierte Darstellung, nicht massstabsgetreu.</p></div><aside id="karte-info" aria-live="polite"></aside></div>
<noscript><div class="container"><p>Für die interaktive Karte wird JavaScript benötigt. Alle Biere finden Sie unter <a href="../biere/">Unsere Biere</a>.</p></div></noscript>`
});

/* ---------- Geschichte ---------- */
const tl = (j, t, d) => `<li><span class="zeit-jahr">${j}</span><h3>${t}</h3><p>${d}</p></li>`;
add('geschichte/', {
  title: 'Unsere Geschichte', desc: 'Die Geschichte von NOMAD BIER: Zeitleiste von der ersten Idee bis zum ersten Bier.',
  body: head('Unsere Geschichte', 'Die Zeitleiste von NOMAD BIER.') +
    `<div class="container"><ol class="zeitleiste">` +
    tl('2025', 'Gründungsjahr', 'NOMAD BIER wird gegründet.') +
    tl('2025–2026', 'Probephase', 'Wir tasten uns an Rezept und Handwerk heran.') +
    tl('Juli 2026', 'Neues Team', 'Wir sind jetzt zu dritt: Sandro Glauser, Fabian Portmann und Sven Vonlanthen.') +
    tl('September 2026', 'Neuer Standort', 'Unsere Brauerei zieht um: nach Tasberg in St. Ursen.') +
    tl('Januar 2027', 'Unser erstes Bier', `${esc(first.name)}. <a href="../biere/${first.id}/">Zum Bier</a>`) +
    `</ol></div>`
});

/* ---------- Shop ---------- */
add('shop/', {
  title: 'Shop', desc: 'Hintercheer Lager bestellen: Einzelflasche, Sixpack oder 24er-Kiste. Abholung nach Vereinbarung, Bezahlung nach Vereinbarung.',
  config: true, scripts: ['shop.js'],
  body: head('Shop', 'Biere auswählen, Bestellung prüfen und absenden. Kein Versand, keine Online-Zahlung.') +
    `<div class="container shop-raster"><section aria-labelledby="produkte-titel"><h2 id="produkte-titel" class="sr-only">Biere</h2><div id="produkte"></div>
<noscript><p class="meldung warn">Für den Shop wird JavaScript benötigt. Alternativ bestellen Sie per E-Mail an <a href="mailto:${N.site.email}">${N.site.email}</a>.</p></noscript></section>
<aside id="kasse" aria-labelledby="kasse-titel" aria-live="polite"></aside><div id="live" class="sr-only" role="status"></div></div>`
});

/* ---------- Kontakt ---------- */
add('kontakt/', {
  title: 'Kontakt', desc: 'Kontakt zu NOMAD BIER: Fragen, Bestellungen und Abholung nach Vereinbarung.',
  body: head('Kontakt', 'Fragen zu unseren Bieren oder zu Ihrer Bestellung?') +
    `<div class="container text-seite"><h2>E-Mail</h2><p><a href="mailto:${N.site.email}">${N.site.email}</a></p>
<h2>Abholung</h2><p>Die Abholung erfolgt nach Vereinbarung, entweder als private Übergabe oder bei der Brauerei. Nach Ihrer Bestellung melden wir uns bei Ihnen.</p>
<h2>Adresse</h2><p>NOMAD BIER<br>Tasberg 31A<br>1717 St. Ursen<br>Schweiz</p>
<h2>Social Media</h2><p><a href="https://www.instagram.com/nomad_bier/" target="_blank" rel="noopener">Instagram: nomad_bier</a></p></div>`
});

/* ---------- Impressum / Datenschutz ---------- */
add('impressum/', {
  title: 'Impressum', desc: 'Impressum von NOMAD BIER.',
  body: head('Impressum') + `<div class="container text-seite">
<h2>Betreiber</h2><p>NOMAD BIER<br>Inhaber/in: ${ph('Name')}<br>Rechtsform: ${ph('z. B. Einzelfirma, Verein, GmbH')}<br>Adresse: Tasberg 31A, 1717 St. Ursen<br>Land: Schweiz</p>
<h2>Kontakt</h2><p>E-Mail: <a href="mailto:${N.site.email}">${N.site.email}</a></p></div>`
});
add('datenschutz/', {
  title: 'Datenschutz', desc: 'Datenschutzhinweise von NOMAD BIER.',
  body: head('Datenschutz') + `<div class="container text-seite">
<h2>Verantwortlich</h2><p>NOMAD BIER, Tasberg 31A, 1717 St. Ursen, E-Mail: <a href="mailto:${N.site.email}">${N.site.email}</a></p>
<h2>Besuch der Website</h2><p>Die Website verwendet keine Cookies, keine Analyse-Werkzeuge und keine externen Schriften. Gehostet wird sie bei GitHub Pages. Dabei kann GitHub technische Zugriffsdaten (z. B. IP-Adresse) verarbeiten.</p>
<h2>Warenkorb</h2><p>Der Warenkorb wird nur lokal im Speicher Ihres Browsers abgelegt und nicht an uns übermittelt, bis Sie eine Bestellung absenden.</p>
<h2>Bestellung</h2><p>Bei einer Bestellung erfassen wir Vorname, Nachname, E-Mail-Adresse, Telefonnummer, gewünschte Abholart, den optionalen Kommentar sowie Produkte, Mengen, Preise, Datum und Uhrzeit. Die Angaben werden über Google Apps Script in einer privaten Google-Tabelle gespeichert (Google LLC, Server können ausserhalb der Schweiz stehen) und nur zur Abwicklung der Bestellung verwendet.</p>
<h2>Aufbewahrung</h2><p>Bestelldaten, die zugleich Geschäfts- oder Buchhaltungsunterlagen sind (zum Beispiel Buchungsbelege und Geschäftskorrespondenz zu einer Bestellung), bewahren wir während zehn Jahren auf. Diese Frist ergibt sich aus Art. 958f des Obligationenrechts (OR) und beginnt mit dem Ablauf des Geschäftsjahres, in dem der Beleg entstanden oder die Korrespondenz ein- oder ausgegangen ist.</p>
<p>Alle übrigen personenbezogenen Bestelldaten, insbesondere Telefonnummer, E-Mail-Adresse und Kommentar, speichern wir nur so lange, wie es für die Abwicklung der Bestellung und für allfällige Rückfragen erforderlich ist. Danach löschen oder anonymisieren wir sie, soweit keine gesetzliche Aufbewahrungspflicht entgegensteht.</p>
<h2>Ihre Rechte</h2><p>Sie können Auskunft, Berichtigung und Löschung Ihrer Daten verlangen. Schreiben Sie dazu an <a href="mailto:${N.site.email}">${N.site.email}</a>.</p></div>`
});

/* ---------- 404 ---------- */
pages.push({ p: '404.html', sm: false, html: layout({ path: '404.html', root: '/', noindex: true, title: 'Seite nicht gefunden', desc: 'Seite nicht gefunden.',
  body: head('Seite nicht gefunden', 'Diesen Weg hat der Wagen nicht genommen.') + `<div class="container zentriert" style="padding-bottom:5rem"><p class="knoepfe" style="justify-content:center"><a class="btn" href="/">Zur Startseite</a> <a class="btn btn-hell" href="/biere/">Unsere Biere</a></p></div>` }) });

/* ---------- Schreiben ---------- */
pages.forEach(({ p, html }) => {
  const file = p.endsWith('.html') ? p : path.join(p, 'index.html');
  fs.mkdirSync(path.dirname(path.join(ROOT, file)), { recursive: true });
  fs.writeFileSync(path.join(ROOT, file), html);
});
const urls = pages.filter((x) => x.sm).map((x) => `  <url><loc>${N.site.url}/${x.p}</loc></url>`).join('\n');
fs.writeFileSync(path.join(ROOT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`);
fs.writeFileSync(path.join(ROOT, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${N.site.url}/sitemap.xml\n`);
fs.writeFileSync(path.join(ROOT, 'CNAME'), 'nomadbier.ch\n');
fs.writeFileSync(path.join(ROOT, '.nojekyll'), '');
console.log(`${pages.length} Seiten erzeugt.`);
