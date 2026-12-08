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
<p>Schweizer Craft-Bier mit Wanderlust.</p></div>
<div><h2>Seiten</h2><ul>${NAV.map(([h, t]) => `<li><a href="${root}${h}">${t}</a></li>`).join('')}</ul></div>
<div><h2>Kontakt</h2><ul><li><a href="mailto:${N.site.email}">${N.site.email}</a></li>
<li>${ph('Instagram-Link')}</li><li>${ph('Facebook-Link')}</li></ul></div>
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
  desc: 'NOMAD BIER ist eine Schweizer Craft-Bier-Marke. Entdecken Sie das Hintercheer Lager, die Bierkarte der Schweiz und bestellen Sie direkt im Shop.',
  jsonld: JSON.stringify({ '@context': 'https://schema.org', '@type': 'Organization', name: 'NOMAD BIER', url: N.site.url, email: N.site.email, logo: N.site.url + '/assets/logo/nomad-logo.svg' }),
  body: `<section class="hero"><div class="container hero-innen"><div>
<h1>${esc(N.site.slogan)}</h1>
<p class="lead">Mit dem Hintercheer Lager hat die Reise begonnen.</p>
<p class="knoepfe"><a class="btn" href="biere/">Unsere Biere</a> <a class="btn btn-hell" href="geschichte/">Unsere Geschichte</a> <a class="btn btn-hell" href="shop/">Zum Shop</a></p></div>
<figure class="hero-etikett"><img src="assets/img/etikette-600.jpg" width="600" height="599" alt="Etikette von NOMAD BIER mit Planwagen und Damast-Muster"><figcaption>${esc(first.name)}, ${R.facts(first)}</figcaption></figure></div></section>
<section class="abschnitt"><div class="container"><div class="zentriert"><h2>Unser erstes Bier</h2>${ORN}</div><div class="bier-raster" data-bierliste>${N.beers.map((b) => R.beerCard(b, '')).join('')}</div></div></section>
<section class="abschnitt gruen"><div class="container zwei"><div><h2>Bier, Regionen und Geschichten</h2>
<p>NOMAD BIER verbindet Bier mit Orten und Erzählungen. Auf der Bierkarte der Schweiz finden Sie jedes Bier bei seiner Region. Das Hintercheer Lager gehört in den Kanton Freiburg, genauer in den Sensebezirk nach Heitenried. Diese Ecke ist auf der Karte besonders hervorgehoben.</p>
<p class="knoepfe"><a class="btn" href="bierkarte/">Zur Bierkarte</a> <a class="btn btn-hell" href="ueber-uns/">Über NOMAD BIER</a></p></div>
<div class="foto-ph rahmen" style="background-color:var(--perg);color:var(--braun)">${ph('Foto oder Illustration, z. B. Brauerei oder Region')}</div></div></section>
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
<h2>Handwerk und Leidenschaft</h2><p>Gutes Bier entsteht aus Sorgfalt und Geduld. ${ph('Was ist Ihnen beim Bier besonders wichtig? 2 bis 3 Sätze in Ihren Worten')}</p>
<h2>Tradition trifft auf neue Ideen</h2><p>Der Planwagen im Logo steht für das Unterwegssein. Er verbindet Altbewährtes mit dem Mut, neue Wege zu gehen. ${ph('Konkretes Beispiel, wie NOMAD BIER Tradition und Neues verbindet')}</p>
<h2>Die Idee hinter NOMAD BIER</h2><p>${ph('Wie ist die Idee entstanden? Wer steckt dahinter? Bitte nur bestätigte Angaben eintragen')}</p>
<h2>Bier, Regionen und Geschichten</h2><p>Jedes Bier von NOMAD BIER soll einer Schweizer Region und einer eigenen Geschichte zugeordnet werden. Auf der <a href="../bierkarte/">Bierkarte</a> wird diese Verbindung sichtbar.</p></div>
<div><div class="foto-ph rahmen">${ph('Foto: Team oder Brauerei')}</div><p class="fakten zentriert" style="margin-top:1rem">Das Logo trägt das Jahr 2025.</p></div></div>
<div class="container zentriert" style="padding-bottom:4rem"><p class="knoepfe" style="justify-content:center"><a class="btn" href="../biere/">Unsere Biere</a> <a class="btn btn-hell" href="../geschichte/">Unsere Geschichte</a></p></div>`
});

/* ---------- Biere ---------- */
add('biere/', {
  title: 'Unsere Biere', desc: 'Alle Biere von NOMAD BIER im Überblick: Bierstil, Flaschengrösse, Alkoholgehalt und Preise.',
  body: head('Unsere Biere', 'Schweizer Craft-Bier, Flasche für Flasche.') + `<div class="container bier-raster" data-bierliste style="padding-bottom:4rem">${N.beers.map((b) => R.beerCard(b, '../')).join('')}</div>`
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
  body: head('Unsere Geschichte', 'Die Zeitleiste von NOMAD BIER. Bestätigte Angaben stehen fest, alles andere ist als Platzhalter markiert.') +
    `<div class="container"><ol class="zeitleiste">` +
    tl('2025', 'Gründungsjahr', `Das Logo trägt den Zusatz «Est. 2025». ${ph('Monat und Anlass der Gründung bestätigen')}`) +
    tl(ph('Datum'), 'Die erste Idee', ph('Wie begann alles? Wer hatte die Idee?')) +
    tl(ph('Datum'), 'Das erste Bier', `Das ${esc(first.name)} ist das erste Bier von NOMAD BIER. Die ersten Sude entstanden im Hintercheer im Sensebezirk (Kanton Freiburg), in einem alten Wohnwagen. ${ph('Wie ist das Rezept entstanden?')}`) +
    tl(ph('Datum'), 'Nächster Meilenstein', ph('z. B. erste Abfüllung, erster Markt, neues Bier')) +
    `</ol><div class="bier-raster" style="padding-bottom:4rem"><div class="foto-ph rahmen">${ph('Historisches Foto')}</div><div class="foto-ph rahmen">${ph('Foto aus der Brauerei')}</div><div class="foto-ph rahmen">${ph('Foto: Menschen hinter NOMAD BIER')}</div></div></div>`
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
<h2>Weitere Angaben</h2><p>Adresse: ${ph('Adresse der Brauerei, nur wenn öffentlich')}<br>Telefon: ${ph('Telefonnummer, optional')}</p>
<h2>Social Media</h2><p>Instagram: ${ph('Link')}<br>Facebook: ${ph('Link')}</p></div>`
});

/* ---------- Impressum / Datenschutz ---------- */
add('impressum/', {
  title: 'Impressum', desc: 'Impressum von NOMAD BIER.',
  body: head('Impressum') + `<div class="container text-seite"><p class="hinweis">Diese Seite ist eine Vorlage. Bitte alle Platzhalter mit den korrekten Angaben ersetzen und die rechtlichen Pflichtangaben prüfen.</p>
<h2>Betreiber</h2><p>NOMAD BIER<br>Inhaber/in: ${ph('Name')}<br>Rechtsform: ${ph('z. B. Einzelfirma, Verein, GmbH')}<br>Adresse: ${ph('Strasse, PLZ, Ort')}<br>Land: Schweiz</p>
<h2>Kontakt</h2><p>E-Mail: <a href="mailto:${N.site.email}">${N.site.email}</a><br>Telefon: ${ph('optional')}</p>
<h2>Handelsregister und UID</h2><p>${ph('Falls vorhanden: UID-Nummer und Handelsregistereintrag')}</p>
<h2>Haftungsausschluss</h2><p>${ph('Haftungsausschluss und Urheberrechtshinweis nach Bedarf')}</p></div>`
});
add('datenschutz/', {
  title: 'Datenschutz', desc: 'Datenschutzhinweise von NOMAD BIER.',
  body: head('Datenschutz') + `<div class="container text-seite"><p class="hinweis">Diese Seite ist eine Vorlage und ersetzt keine Rechtsberatung. Bitte Platzhalter ausfüllen und den Text prüfen.</p>
<h2>Verantwortlich</h2><p>NOMAD BIER, ${ph('Name und Adresse')}, E-Mail: <a href="mailto:${N.site.email}">${N.site.email}</a></p>
<h2>Besuch der Website</h2><p>Die Website verwendet keine Cookies, keine Analyse-Werkzeuge und keine externen Schriften. Gehostet wird sie bei GitHub Pages. Dabei kann GitHub technische Zugriffsdaten (z. B. IP-Adresse) verarbeiten.</p>
<h2>Warenkorb</h2><p>Der Warenkorb wird nur lokal im Speicher Ihres Browsers abgelegt und nicht an uns übermittelt, bis Sie eine Bestellung absenden.</p>
<h2>Bestellung</h2><p>Bei einer Bestellung erfassen wir Vorname, Nachname, E-Mail-Adresse, Telefonnummer, gewünschte Abholart, den optionalen Kommentar sowie Produkte, Mengen, Preise, Datum und Uhrzeit. Die Angaben werden über Google Apps Script in einer privaten Google-Tabelle gespeichert (Google LLC, Server können ausserhalb der Schweiz stehen) und nur zur Abwicklung der Bestellung verwendet.</p>
<h2>Aufbewahrung</h2><p>${ph('Aufbewahrungsdauer der Bestelldaten festlegen')}</p>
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
