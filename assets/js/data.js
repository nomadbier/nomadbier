/*
 * NOMAD BIER – zentrale Daten
 * Hier werden Biere, Preise und Regionen gepflegt. Alle Seiten (Übersicht, Shop,
 * Bierkarte, Detailseiten) lesen aus dieser Datei.
 * Preise sind in Rappen angegeben (390 = CHF 3.90), damit nie Rundungsfehler entstehen.
 * Wichtig: Dieselben Preise stehen auch in apps-script/Code.gs (dort gelten sie verbindlich).
 */
(function (g) {
  var NOMAD = {
    site: {
      name: 'NOMAD BIER',
      url: 'https://nomadbier.ch',
      email: 'nomadbier@gmail.com',
      slogan: 'Schweizer Bier mit Wanderlust.'
    },
    maxQty: 50,

    pickup: [
      { id: 'uebergabe', name: 'Private Übergabe nach Vereinbarung' },
      { id: 'brauerei', name: 'Abholung bei der Brauerei nach Vereinbarung' }
    ],

    packs: [
      { id: 'single', name: 'Einzelflasche', bottles: 1 },
      { id: 'six', name: 'Sixpack', bottles: 6 },
      { id: 'crate', name: '24er-Kiste', bottles: 24 }
    ],

    /* Regionen der Bierkarte. lon/lat = Lage der Markierung.
       "freiburg" ist hervorgehoben, die übrigen bilden die Landesteile. */
    regions: [
      { id: 'freiburg', name: 'Kanton Freiburg', lon: 7.12, lat: 46.76, highlight: true },
      { id: 'genfersee', name: 'Genferseeregion', lon: 6.45, lat: 46.42 },
      { id: 'jura', name: 'Jura und Neuenburg', lon: 6.95, lat: 47.12 },
      { id: 'mittelland', name: 'Mittelland', lon: 7.62, lat: 46.98 },
      { id: 'nordwest', name: 'Nordwestschweiz', lon: 7.95, lat: 47.44 },
      { id: 'zuerich-ost', name: 'Zürich und Ostschweiz', lon: 8.95, lat: 47.40 },
      { id: 'zentral', name: 'Zentralschweiz', lon: 8.40, lat: 46.95 },
      { id: 'berner-oberland', name: 'Berner Oberland', lon: 7.72, lat: 46.56 },
      { id: 'wallis', name: 'Wallis', lon: 7.62, lat: 46.14 },
      { id: 'graubuenden', name: 'Graubünden', lon: 9.62, lat: 46.72 },
      { id: 'tessin', name: 'Tessin', lon: 8.95, lat: 46.25 }
    ],

    /* Neues Bier = neuer Eintrag. Siehe docs/ANLEITUNG.md, Kapitel «Weitere Biere ergänzen».
       region: null = Herkunft noch nicht bestätigt (erscheint nicht als Markierung auf der Karte).
       regionDetail (optional) = Ort/Bezirk als Text; lon/lat (optional) = genaue Lage der Markierung. */
    beers: [
      {
        id: 'hintercheer-lager',
        name: 'Hintercheer Lager',
        style: 'Lager',
        sizeCl: 33,
        abv: 5,
        image: 'assets/img/etikette.jpg',
        imageSmall: 'assets/img/etikette-600.jpg',
        prices: { single: 390, six: 360, crate: 330 }, // Rappen pro Flasche
        region: 'freiburg',
        regionDetail: 'Sensebezirk, Heitenried',
        regionLabel: 'Freiburg, Sensebezirk, Heitenried', // Anzeige auf der Detailseite
        logoImage: 'assets/img/logo-etikette.jpg',        // Logo-Ausschnitt der Etikette (Startseite)
        hops: [
          { name: 'CH-BIO Magnum ES 12.7%', url: 'https://www.brauundrauchshop.ch/ch-bio-magnum-es-127-2' },
          { name: 'Tettnanger 3.2% CH', url: 'https://www.brauundrauchshop.ch/tettnanger-32-ch' }
        ],
        lon: 7.29, lat: 46.84, // Lage der Markierung (Heitenried)
        available: true,
        teaser: 'Hell, süffig, handgebraut.',
        description: 'Manchmal braucht es nicht viel: gutes Malz, feinen Hopfen und Zeit. Unser Hintercheer Lager ist ein helles Bier mit sanfter Malznote, dezenter Bittere und einem blumig-würzigen Hauch von Tettnanger Hopfen. Frisch, unkompliziert und mit trockenem Abgang, der Lust auf den nächsten Schluck macht.\n\nWir brauen in kleinen Suden. Nach der Gärung reift unser Lager in der Flasche weiter, wo auch seine natürliche Kohlensäure entsteht.\n\nPasst zu: Grillabend, Käseplatte, Brezel oder einfach zum Feierabend.',
        story: '### Hintercheer Lager – Eine Bande mit Geschichte.\n\nEnde der 1930er-Jahre war im Sensebezirk nicht gerade Goldgräberstimmung angesagt. Im kleinen Einzelgehöft Hintercher bei Heitenried schlossen sich deshalb fünf junge Männer um den Hintercher-Franz zusammen. Was aus Armut und einer gehörigen Portion Trotz entstand, wurde bald als Hintercher-Bande bekannt.\n\nMit dem Velo zogen sie Nacht für Nacht los – durchs Freiburgerland, ins Bernbiet und noch weiter. Ihr Zuhause blieb aber immer der Sensebezirk. Zwischen 1936 und 1938 gingen fast 190 Delikte auf ihr Konto. Was mit Mundraub begann, entwickelte sich zu einer beachtlichen Einbruchserie. Bald waren auch Postbüros, Banken und Kirchen nicht mehr sicher.\n\nEine Heldengeschichte? Nicht wirklich. Der öffentliche Druck wurde grösser, die Polizei zog die Schlinge enger und am Ende standen neben den fünf Haupttätern weitere zehn Männer und Frauen vor Gericht.\n\nWas bleibt, ist ein ziemlich eigenwilliges Stück Sensler Geschichte. Eine Geschichte über knappe Zeiten, grosse Pläne und eine Bande, die es mit dem Gesetz nicht ganz so genau nahm.\n\nUnser Hintercheer Lager ist deshalb kein Bier auf die Einbrecher. Sondern eine Hommage an eine Gegend mit Ecken, Kanten, eigenem Dialekt und einem verdammt guten Gedächtnis.\n\n**Prost auf den Sensebezirk. Und auf Geschichten, die man nicht vergisst.**',
        note: 'Hinweis: Weil unser Lager in der Flasche nachreift, kann sich am Flaschenboden ein feiner Bodensatz aus Hefe bilden. Das ist natürlich und unbedenklich. Am besten kühl und aufrecht lagern und vorsichtig einschenken.',
        regionNote: ''
      }
    ]
  };

  /* Preisberechnung (Rappen). Gleiche Logik wie im Apps Script. */
  NOMAD.beer = function (id) { return NOMAD.beers.filter(function (b) { return b.id === id; })[0]; };
  NOMAD.pack = function (id) { return NOMAD.packs.filter(function (p) { return p.id === id; })[0]; };
  NOMAD.region = function (id) { return NOMAD.regions.filter(function (r) { return r.id === id; })[0]; };
  NOMAD.lineTotal = function (beerId, packId, qty) {
    var b = NOMAD.beer(beerId), p = NOMAD.pack(packId);
    if (!b || !p || !b.prices[packId]) return null;
    return p.bottles * b.prices[packId] * qty;
  };
  NOMAD.packTotal = function (b, packId) { return NOMAD.pack(packId).bottles * b.prices[packId]; };
  NOMAD.chf = function (rappen) { return 'CHF\u00a0' + (rappen / 100).toFixed(2); };

  if (typeof module !== 'undefined' && module.exports) module.exports = NOMAD;
  else g.NOMAD = NOMAD;
})(typeof window !== 'undefined' ? window : this);
