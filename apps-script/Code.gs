/**
 * NOMAD BIER – Bestellannahme (Google Apps Script, Web-App)
 *
 * Wird in der Google-Tabelle von nomadbier@gmail.com gespeichert
 * (Erweiterungen > Apps Script). Anleitung: docs/ANLEITUNG.md
 *
 * Sicherheit:
 *  - Preise kommen NUR von hier. Die Website schickt nur Bier, Gebinde und Anzahl.
 *  - Alle Eingaben werden geprüft, gekürzt und als reiner Text gespeichert
 *    (keine Formel-Einschleusung in Google Sheets).
 *  - Doppelte Absendungen (gleiche Bestell-ID) erzeugen keine zweite Zeile.
 */

var CONFIG = {
  SHEET_NAME: 'Bestellungen',
  TIMEZONE: 'Europe/Zurich',
  NOTIFY_EMAIL: 'nomadbier@gmail.com', // Benachrichtigung bei neuer Bestellung ('' = aus)
  MAX_QTY: 50,
  MAX_LINES: 20
};

// Verbindliche Preise in Rappen pro Flasche. Neues Bier = neue Zeile (siehe Anleitung).
var BEERS = {
  'hintercheer-lager': { name: 'Hintercheer Lager', prices: { single: 390, six: 360, crate: 330 } }
};
var PACKS = {
  single: { name: 'Einzelflasche', bottles: 1 },
  six: { name: 'Sixpack', bottles: 6 },
  crate: { name: '24er-Kiste', bottles: 24 }
};
var PICKUP = {
  uebergabe: 'Private Übergabe nach Vereinbarung',
  brauerei: 'Abholung bei der Brauerei nach Vereinbarung'
};
var HEADERS = ['Bestellnummer', 'Bestelldatum', 'Vorname', 'Nachname', 'E-Mail', 'Telefonnummer',
  'Abholart', 'Produkte', 'Gebinde', 'Mengen', 'Gesamtbetrag', 'Kommentar', 'Bestellstatus'];
var STATUS_LIST = ['Neu', 'Bestätigt', 'Bereit zur Abholung', 'Abgeschlossen', 'Storniert'];

/* ---------- Einmalige Einrichtung (im Editor ausführen) ---------- */
function einrichten() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(CONFIG.SHEET_NAME) || ss.insertSheet(CONFIG.SHEET_NAME);
  sh.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]).setFontWeight('bold')
    .setBackground('#2b1a10').setFontColor('#f1e6cc');
  sh.setFrozenRows(1);
  sh.getRange(2, 13, 1000, 1).setDataValidation(
    SpreadsheetApp.newDataValidation().requireValueInList(STATUS_LIST, true).setAllowInvalid(false).build());
  sh.setColumnWidths(1, HEADERS.length, 140);
  sh.setColumnWidth(8, 220); sh.setColumnWidth(9, 220); sh.setColumnWidth(12, 260);
  SpreadsheetApp.flush();
}

/* ---------- Web-App ---------- */
function doGet() {
  return json_({ ok: true, service: 'NOMAD BIER Bestellungen' });
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000);
  } catch (err) {
    return json_({ ok: false, code: 'BUSY', error: 'Der Server ist gerade ausgelastet. Bitte in einer Minute nochmals versuchen.' });
  }
  try {
    var raw = e && e.postData && e.postData.contents;
    if (!raw || raw.length > 20000) return json_({ ok: false, code: 'INVALID', error: 'Ungültige Anfrage.' });
    var data;
    try { data = JSON.parse(raw); } catch (x) { return json_({ ok: false, code: 'INVALID', error: 'Ungültige Anfrage.' }); }

    var res = buildOrder_(data);
    if (!res.ok) return json_(res);

    // Bot-Falle: Das versteckte Feld wird von Menschen nie ausgefüllt.
    if (data.website) return json_({ ok: true, orderNumber: 'NB-0000', total: res.order.total });

    // Doppelte Absendung (gleiche Bestell-ID) erkennen
    var cache = CacheService.getScriptCache();
    var oid = String(data.orderId || '').replace(/[^a-zA-Z0-9-]/g, '').slice(0, 64);
    if (oid) {
      var seen = cache.get('oid_' + oid);
      if (seen) return json_({ ok: true, orderNumber: seen, total: res.order.total, duplicate: true });
    }

    var now = new Date();
    var orderNumber = nextOrderNumber_(now);
    var o = res.order;
    var sh = getSheet_();
    var row = [
      orderNumber,
      Utilities.formatDate(now, CONFIG.TIMEZONE, 'dd.MM.yyyy HH:mm'),
      o.vorname, o.nachname, o.email, o.telefon, o.pickupName,
      o.lines.map(function (l) { return l.beerName; }).join('\n'),
      o.lines.map(function (l) { return l.packName + ' à ' + chf_(l.packTotal) + ' (' + chf_(l.price) + ' pro Flasche)'; }).join('\n'),
      o.lines.map(function (l) { return l.qty + ' x'; }).join('\n'),
      o.total / 100,
      o.comment,
      'Neu'
    ];
    var target = sh.getLastRow() + 1;
    var range = sh.getRange(target, 1, 1, HEADERS.length);
    range.setNumberFormat('@');              // alles als Text: Formeln werden nie ausgeführt
    sh.getRange(target, 11).setNumberFormat('"CHF" 0.00'); // Gesamtbetrag als Zahl
    range.setValues([row]);
    sh.getRange(target, 1, 1, HEADERS.length).setWrap(true).setVerticalAlignment('top');
    SpreadsheetApp.flush();

    if (oid) cache.put('oid_' + oid, orderNumber, 21600);
    notify_(orderNumber, row);
    return json_({ ok: true, orderNumber: orderNumber, total: o.total, date: row[1] });
  } catch (err) {
    console.error(err);
    return json_({ ok: false, code: 'SERVER', error: 'Die Bestellung konnte nicht gespeichert werden. Bitte später nochmals versuchen oder per E-Mail melden.' });
  } finally {
    lock.releaseLock();
  }
}

/* ---------- Prüfung und Preisberechnung (ohne Google-Dienste, testbar) ---------- */
function buildOrder_(d) {
  function fail(msg, code) { return { ok: false, code: code || 'INVALID', error: msg }; }
  if (!d || typeof d !== 'object') return fail('Ungültige Anfrage.');
  var c = d.customer || {};
  function clean(v, max) {
    return String(v == null ? '' : v).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').replace(/\s+/g, ' ').trim().slice(0, max);
  }
  var vorname = clean(c.vorname, 60), nachname = clean(c.nachname, 80);
  var email = clean(c.email, 120).toLowerCase(), telefon = clean(c.telefon, 30);
  if (!vorname) return fail('Bitte den Vornamen angeben.');
  if (!nachname) return fail('Bitte den Nachnamen angeben.');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return fail('Bitte eine gültige E-Mail-Adresse angeben.');
  if (!/^[0-9 +().\/-]{6,30}$/.test(telefon)) return fail('Bitte eine gültige Telefonnummer angeben.');
  if (!PICKUP[c.pickup]) return fail('Bitte eine Abholart wählen.');

  var comment = String(d.comment == null ? '' : d.comment).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim().slice(0, 500);
  var items = d.items;
  if (!Array.isArray(items) || items.length < 1) return fail('Der Warenkorb ist leer.');
  if (items.length > CONFIG.MAX_LINES) return fail('Zu viele Positionen.');

  var lines = [], total = 0, seen = {};
  for (var i = 0; i < items.length; i++) {
    var it = items[i] || {};
    var beer = Object.prototype.hasOwnProperty.call(BEERS, it.beerId) ? BEERS[it.beerId] : null;
    var pack = Object.prototype.hasOwnProperty.call(PACKS, it.packId) ? PACKS[it.packId] : null;
    var qty = it.qty;
    if (!beer || !pack) return fail('Ein Produkt im Warenkorb ist nicht mehr verfügbar.');
    if (typeof qty !== 'number' || qty % 1 !== 0 || qty < 1 || qty > CONFIG.MAX_QTY) return fail('Ungültige Anzahl.');
    var key = it.beerId + '|' + it.packId;
    if (seen[key]) return fail('Ein Produkt kommt doppelt vor.');
    seen[key] = true;
    var price = beer.prices[it.packId];
    var packTotal = pack.bottles * price;
    total += packTotal * qty;
    lines.push({ beerName: beer.name, packName: pack.name, bottles: pack.bottles, qty: qty, price: price, packTotal: packTotal });
  }
  // Vergleich mit der im Browser angezeigten Summe: bei Abweichung abbrechen statt still umrechnen.
  if (typeof d.clientTotal === 'number' && d.clientTotal !== total) {
    return fail('Die Preise haben sich geändert. Bitte Seite neu laden und die Bestellung nochmals prüfen.', 'PRICE_MISMATCH');
  }
  return { ok: true, order: { vorname: vorname, nachname: nachname, email: email, telefon: telefon,
    pickupName: PICKUP[c.pickup], comment: comment, lines: lines, total: total } };
}

/* ---------- Hilfsfunktionen ---------- */
function getSheet_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(CONFIG.SHEET_NAME);
  if (!sh) { einrichten(); sh = ss.getSheetByName(CONFIG.SHEET_NAME); }
  return sh;
}
function nextOrderNumber_(now) {
  var props = PropertiesService.getScriptProperties();
  var year = Utilities.formatDate(now, CONFIG.TIMEZONE, 'yyyy');
  var key = 'counter_' + year;
  var n = Number(props.getProperty(key) || 0) + 1;
  props.setProperty(key, String(n));
  return 'NB-' + year + '-' + ('0000' + n).slice(-4);
}
function chf_(rappen) { return 'CHF ' + (rappen / 100).toFixed(2); }
function notify_(orderNumber, row) {
  if (!CONFIG.NOTIFY_EMAIL) return;
  try {
    MailApp.sendEmail(CONFIG.NOTIFY_EMAIL, 'Neue Bestellung ' + orderNumber,
      HEADERS.map(function (h, i) { return h + ': ' + row[i]; }).join('\n'));
  } catch (err) { console.warn('Benachrichtigung fehlgeschlagen: ' + err); }
}
function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

/* ---------- Test im Editor: schreibt eine Testbestellung in die Tabelle ---------- */
function testBestellung() {
  var r = doPost({ postData: { contents: JSON.stringify({
    orderId: 'test-' + Date.now(),
    customer: { vorname: 'Test', nachname: 'Bestellung', email: 'test@example.com', telefon: '+41 79 000 00 00', pickup: 'uebergabe' },
    items: [{ beerId: 'hintercheer-lager', packId: 'six', qty: 2 }],
    comment: 'Testbestellung – bitte löschen', clientTotal: 4320
  }) } });
  Logger.log(r.getContent());
}
