/* NOMAD BIER – Shop. Warenkorb im Browser, Bestellung per Google Apps Script. */
(function () {
  var N = window.NOMAD, R = window.NOMAD_RENDER, CFG = window.NOMAD_CONFIG || {};
  var KEY = 'nomad_cart_v1';
  var root = document.documentElement.getAttribute('data-root') || '';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var esc = R.esc, chf = N.chf;

  var cart = load();
  var step = 'cart';            // cart | details | review | done
  var form = { vorname: '', nachname: '', email: '', telefon: '', pickup: '', comment: '' };
  var errors = {}, submitError = '', busy = false, done = null, consent = false;
  var orderId = newId();

  function newId() {
    try { return (crypto.randomUUID && crypto.randomUUID()) || String(Date.now()) + '-' + Math.random().toString(16).slice(2); }
    catch (e) { return String(Date.now()) + '-' + Math.random().toString(16).slice(2); }
  }
  function valid(l) { return l && N.beer(l.beerId) && N.pack(l.packId) && l.qty >= 1; }
  function load() {
    try { var a = JSON.parse(localStorage.getItem(KEY)); return Array.isArray(a) ? a.filter(valid).map(function (l) { return { beerId: l.beerId, packId: l.packId, qty: clamp(l.qty) }; }) : []; }
    catch (e) { return []; }
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(cart)); } catch (e) {}
    window.dispatchEvent(new Event('nomad:cart'));
  }
  function clamp(q) { q = Math.floor(Number(q)); return isNaN(q) ? 1 : Math.max(1, Math.min(N.maxQty, q)); }
  function total() { return cart.reduce(function (s, l) { return s + N.lineTotal(l.beerId, l.packId, l.qty); }, 0); }
  function add(beerId, packId, qty) {
    var l = cart.filter(function (x) { return x.beerId === beerId && x.packId === packId; })[0];
    if (l) l.qty = clamp(l.qty + qty); else cart.push({ beerId: beerId, packId: packId, qty: clamp(qty) });
    save(); step = step === 'done' ? 'cart' : step; renderCart();
  }

  /* ---------- Produkte ---------- */
  function renderProducts() {
    var el = $('#produkte'); if (!el) return;
    el.innerHTML = N.beers.filter(function (b) { return b.available; }).map(function (b) {
      var packs = N.packs.map(function (p, i) {
        return '<label class="gebinde"><input type="radio" name="pack-' + b.id + '" value="' + p.id + '"' + (i === 0 ? ' checked' : '') + '>' +
          '<span class="gebinde-text"><strong>' + esc(p.name) + '</strong><span>' + p.bottles + (p.bottles === 1 ? ' Flasche' : ' Flaschen') + ', ' + chf(b.prices[p.id]) + ' pro Flasche</span></span>' +
          '<span class="gebinde-preis">' + chf(N.packTotal(b, p.id)) + '</span></label>';
      }).join('');
      return '<article class="shop-bier rahmen" id="p-' + b.id + '" data-beer="' + b.id + '">' +
        '<img src="' + root + (b.imageSmall || b.image) + '" width="900" height="900" alt="Etikette des ' + esc(b.name) + '" loading="lazy">' +
        '<div><h3><a href="' + root + 'biere/' + b.id + '/">' + esc(b.name) + '</a></h3><p class="fakten">' + esc(b.style) + ', ' + R.facts(b) + '</p>' +
        '<fieldset><legend>Gebinde wählen</legend>' + packs + '</fieldset>' +
        '<div class="zeile"><div class="stepper" role="group" aria-label="Anzahl Gebinde"><button type="button" data-act="minus" aria-label="Weniger">−</button>' +
        '<input type="number" inputmode="numeric" min="1" max="' + N.maxQty + '" value="1" aria-label="Anzahl Gebinde" data-qty><button type="button" data-act="plus" aria-label="Mehr">+</button></div>' +
        '<button type="button" class="btn" data-act="add">In den Warenkorb</button></div></div></article>';
    }).join('');
  }

  /* ---------- Warenkorb und Schritte ---------- */
  var panel;
  function steps() {
    var names = { cart: 'Warenkorb', details: 'Angaben', review: 'Prüfen', done: 'Fertig' }, order = ['cart', 'details', 'review'];
    return '<ol class="schritte" aria-label="Bestellschritte">' + order.map(function (s, i) {
      return '<li' + (s === step ? ' aria-current="step" class="aktiv"' : '') + '>' + (i + 1) + '. ' + names[s] + '</li>';
    }).join('') + '</ol>';
  }
  function lines(editable) {
    return cart.map(function (l, i) {
      var b = N.beer(l.beerId), p = N.pack(l.packId);
      return '<li class="pos"><div class="pos-name"><strong>' + esc(b.name) + '</strong><span>' + esc(p.name) + ' (' + p.bottles + ' Fl.), ' + chf(b.prices[p.id]) + ' pro Flasche</span></div>' +
        (editable
          ? '<div class="stepper klein" role="group" aria-label="Anzahl ' + esc(b.name) + ' ' + esc(p.name) + '"><button type="button" data-act="cminus" data-i="' + i + '" aria-label="Weniger">−</button>' +
            '<input type="number" min="1" max="' + N.maxQty + '" value="' + l.qty + '" data-cqty="' + i + '" aria-label="Anzahl"><button type="button" data-act="cplus" data-i="' + i + '" aria-label="Mehr">+</button></div>'
          : '<span class="menge">' + l.qty + ' x</span>') +
        '<span class="pos-total">' + chf(N.lineTotal(l.beerId, l.packId, l.qty)) + '</span>' +
        (editable ? '<button type="button" class="link" data-act="remove" data-i="' + i + '" aria-label="' + esc(b.name) + ' ' + esc(p.name) + ' entfernen">Entfernen</button>' : '') + '</li>';
    }).join('');
  }
  function sum() { return '<p class="summe"><span>Gesamtbetrag</span><strong>' + chf(total()) + '</strong></p>'; }
  var note = '<p class="klein-text">Kein Versand. Abholung nach Vereinbarung, Bezahlung nach individueller Vereinbarung (keine Online-Zahlung).</p>';

  function renderCart() {
    panel = panel || $('#kasse'); if (!panel) return;
    var h = '<h2 id="kasse-titel" tabindex="-1">' + ({ cart: 'Ihr Warenkorb', details: 'Ihre Angaben', review: 'Bestellung prüfen', done: 'Vielen Dank!' })[step] + '</h2>' + (step === 'done' ? '' : steps());
    if (step === 'cart') {
      h += cart.length
        ? '<ul class="positionen">' + lines(true) + '</ul>' + sum() + note + '<p><button type="button" class="btn breit" data-act="to-details">Weiter zu den Angaben</button></p>'
        : '<p class="leer">Der Warenkorb ist leer. Wählen Sie ein Bier und ein Gebinde aus.</p>';
    } else if (step === 'details') {
      h += detailsForm();
    } else if (step === 'review') {
      h += reviewView();
    } else if (step === 'done') {
      h += doneView();
    }
    panel.innerHTML = h;
    panel.setAttribute('aria-busy', 'false');
  }
  function focusTitle() { var t = $('#kasse-titel'); if (t) t.focus({ preventScroll: false }); }

  function field(id, label, type, auto, extra) {
    return '<div class="feld' + (errors[id] ? ' fehler' : '') + '"><label for="f-' + id + '">' + label + '</label>' +
      '<input id="f-' + id + '" name="' + id + '" type="' + type + '" autocomplete="' + auto + '" value="' + esc(form[id]) + '" required ' + (extra || '') +
      (errors[id] ? ' aria-invalid="true" aria-describedby="e-' + id + '"' : '') + '>' +
      (errors[id] ? '<p class="fehlertext" id="e-' + id + '">' + esc(errors[id]) + '</p>' : '') + '</div>';
  }
  function detailsForm() {
    return '<form id="angaben" novalidate>' +
      '<div class="feld-paar">' + field('vorname', 'Vorname', 'text', 'given-name', 'maxlength="60"') + field('nachname', 'Nachname', 'text', 'family-name', 'maxlength="80"') + '</div>' +
      field('email', 'E-Mail-Adresse', 'email', 'email', 'maxlength="120"') +
      field('telefon', 'Telefonnummer', 'tel', 'tel', 'maxlength="30"') +
      '<fieldset class="feld' + (errors.pickup ? ' fehler' : '') + '"><legend>Gewünschte Abholart</legend>' +
      N.pickup.map(function (p) { return '<label class="auswahl"><input type="radio" name="pickup" value="' + p.id + '"' + (form.pickup === p.id ? ' checked' : '') + ' required> ' + esc(p.name) + '</label>'; }).join('') +
      (errors.pickup ? '<p class="fehlertext">' + esc(errors.pickup) + '</p>' : '') + '</fieldset>' +
      '<div class="feld"><label for="f-comment">Kommentar (optional)</label><textarea id="f-comment" name="comment" rows="3" maxlength="500">' + esc(form.comment) + '</textarea></div>' +
      '<div class="falle" aria-hidden="true"><label>Bitte leer lassen <input type="text" name="website" tabindex="-1" autocomplete="off"></label></div>' +
      '<p class="knoepfe"><button type="button" class="btn btn-hell" data-act="to-cart">Zurück</button> <button type="submit" class="btn">Bestellung prüfen</button></p></form>';
  }
  function reviewView() {
    var pick = N.pickup.filter(function (p) { return p.id === form.pickup; })[0];
    return '<h3>Bestellte Produkte</h3><ul class="positionen">' + lines(false) + '</ul>' + sum() +
      '<h3>Ihre Angaben</h3><dl class="daten kompakt"><div><dt>Name</dt><dd>' + esc(form.vorname + ' ' + form.nachname) + '</dd></div>' +
      '<div><dt>E-Mail</dt><dd>' + esc(form.email) + '</dd></div><div><dt>Telefon</dt><dd>' + esc(form.telefon) + '</dd></div>' +
      '<div><dt>Abholart</dt><dd>' + esc(pick ? pick.name : '') + '</dd></div>' +
      (form.comment ? '<div><dt>Kommentar</dt><dd>' + esc(form.comment) + '</dd></div>' : '') + '</dl>' + note +
      '<label class="auswahl zustimmung"><input type="checkbox" id="zustimmung"' + (consent ? ' checked' : '') + '><span>Ich habe die <a href="' + root + 'datenschutz/" target="_blank" rel="noopener">Datenschutzhinweise</a> gelesen und bin mit der Bearbeitung meiner Angaben zur Bestellung einverstanden.</span></label>' +
      (!CFG.orderEndpoint ? '<p class="meldung warn" role="alert">Die Bestellfunktion ist noch nicht mit Google Sheets verbunden (siehe Anleitung, Kapitel 3). Bestellungen können erst nach dieser Einrichtung abgesendet werden.</p>' : '') +
      '<div id="sende-fehler" role="alert">' + (submitError ? '<p class="meldung fehlertext-box">' + esc(submitError) + '</p>' : '') + '</div>' +
      '<p class="knoepfe"><button type="button" class="btn btn-hell" data-act="to-details" ' + (busy ? 'disabled' : '') + '>Angaben ändern</button> ' +
      '<button type="button" class="btn" data-act="send" ' + (busy ? 'disabled' : '') + '>' + (busy ? 'Wird gesendet …' : 'Verbindlich bestellen') + '</button></p>';
  }
  function doneView() {
    return '<div class="meldung ok" role="status"><p><strong>Ihre Bestellung ist bei uns eingegangen.</strong></p>' +
      '<p>Bestellnummer: <strong>' + esc(done.orderNumber) + '</strong><br>Gesamtbetrag: <strong>' + chf(done.total) + '</strong></p></div>' +
      '<p>Vielen Dank, ' + esc(done.vorname) + '! Wir melden uns bei Ihnen per E-Mail oder Telefon, um die Abholung und die Bezahlung zu vereinbaren.</p>' +
      '<p class="knoepfe"><a class="btn" href="' + root + 'biere/">Weitere Biere ansehen</a> <button type="button" class="btn btn-hell" data-act="neu">Neue Bestellung</button></p>';
  }

  /* ---------- Prüfen und Senden ---------- */
  function validate() {
    errors = {};
    if (!form.vorname.trim()) errors.vorname = 'Bitte den Vornamen angeben.';
    if (!form.nachname.trim()) errors.nachname = 'Bitte den Nachnamen angeben.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email.trim())) errors.email = 'Bitte eine gültige E-Mail-Adresse angeben.';
    if (!/^[0-9 +().\/-]{6,30}$/.test(form.telefon.trim())) errors.telefon = 'Bitte eine gültige Telefonnummer angeben, z. B. 079 123 45 67.';
    if (!form.pickup) errors.pickup = 'Bitte eine Abholart wählen.';
    return Object.keys(errors).length === 0;
  }
  function readForm() {
    var f = $('#angaben'); if (!f) return;
    ['vorname', 'nachname', 'email', 'telefon', 'comment'].forEach(function (k) { form[k] = f.elements[k].value; });
    var r = f.querySelector('input[name=pickup]:checked'); form.pickup = r ? r.value : '';
    form.website = f.elements.website ? f.elements.website.value : '';
  }
  async function send() {
    submitError = '';
    if (!consent) { submitError = 'Bitte bestätigen Sie die Datenschutzhinweise.'; renderCart(); return; }
    if (!CFG.orderEndpoint) { submitError = 'Die Bestellung wurde nicht gesendet: Die Verbindung zu Google Sheets ist noch nicht eingerichtet.'; renderCart(); return; }
    busy = true; renderCart();
    var payload = {
      orderId: orderId, website: form.website || '',
      customer: { vorname: form.vorname.trim(), nachname: form.nachname.trim(), email: form.email.trim(), telefon: form.telefon.trim(), pickup: form.pickup },
      items: cart.map(function (l) { return { beerId: l.beerId, packId: l.packId, qty: l.qty }; }),
      comment: form.comment.trim(), clientTotal: total()
    };
    var ctrl = new AbortController(), timer = setTimeout(function () { ctrl.abort(); }, 25000);
    try {
      var res = await fetch(CFG.orderEndpoint, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(payload), signal: ctrl.signal, redirect: 'follow' });
      var data = await res.json();
      if (!data || data.ok !== true || !data.orderNumber) throw new Error((data && data.error) || 'Unbekannter Fehler');
      done = { orderNumber: data.orderNumber, total: data.total, vorname: form.vorname.trim() };
      cart = []; save(); orderId = newId(); step = 'done'; busy = false;
      renderCart(); focusTitle();
    } catch (err) {
      busy = false;
      var msg = err && err.name === 'AbortError' ? 'Die Anfrage hat zu lange gedauert.' : (err && err.message && err.message !== 'Failed to fetch' && !/NetworkError|Load failed|JSON/i.test(err.message) ? err.message : 'Die Verbindung zum Bestellsystem ist fehlgeschlagen.');
      submitError = 'Die Bestellung wurde NICHT übermittelt. ' + msg + ' Ihr Warenkorb ist gespeichert. Bitte versuchen Sie es erneut oder schreiben Sie an ' + N.site.email + '.';
      renderCart();
    } finally { clearTimeout(timer); }
  }

  /* ---------- Ereignisse ---------- */
  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-act]'); if (!t) return;
    var act = t.getAttribute('data-act'), i = Number(t.getAttribute('data-i'));
    var card = t.closest('.shop-bier');
    if (act === 'plus' || act === 'minus') { var q = card.querySelector('[data-qty]'); q.value = clamp(Number(q.value) + (act === 'plus' ? 1 : -1)); }
    else if (act === 'add') {
      var pack = card.querySelector('input[type=radio]:checked').value, qty = clamp(card.querySelector('[data-qty]').value);
      add(card.getAttribute('data-beer'), pack, qty);
      t.textContent = 'Hinzugefügt'; setTimeout(function () { t.textContent = 'In den Warenkorb'; }, 1400);
      var live = $('#live'); if (live) live.textContent = qty + ' x ' + N.pack(pack).name + ' in den Warenkorb gelegt.';
    }
    else if (act === 'cplus') { cart[i].qty = clamp(cart[i].qty + 1); save(); renderCart(); }
    else if (act === 'cminus') { cart[i].qty = clamp(cart[i].qty - 1); save(); renderCart(); }
    else if (act === 'remove') { cart.splice(i, 1); save(); renderCart(); }
    else if (act === 'to-details') { step = 'details'; renderCart(); focusTitle(); }
    else if (act === 'to-cart') { readForm(); step = 'cart'; renderCart(); focusTitle(); }
    else if (act === 'send') { send(); }
    else if (act === 'neu') { step = 'cart'; done = null; consent = false; renderCart(); focusTitle(); }
  });
  document.addEventListener('change', function (e) {
    if (e.target.matches('[data-cqty]')) { cart[Number(e.target.getAttribute('data-cqty'))].qty = clamp(e.target.value); save(); renderCart(); }
    if (e.target.matches('[data-qty]')) e.target.value = clamp(e.target.value);
    if (e.target.id === 'zustimmung') consent = e.target.checked;
  });
  document.addEventListener('submit', function (e) {
    if (e.target.id !== 'angaben') return;
    e.preventDefault(); readForm();
    if (!validate()) { renderCart(); var first = $('.fehler input, .fehler textarea'); if (first) first.focus(); return; }
    if (!cart.length) { step = 'cart'; renderCart(); return; }
    step = 'review'; submitError = ''; renderCart(); focusTitle();
  });

  renderProducts(); renderCart();
  var add_ = new URLSearchParams(location.search).get('add');
  if (add_ && N.beer(add_)) { var el = document.getElementById('p-' + add_); if (el) { el.classList.add('markiert'); setTimeout(function () { el.scrollIntoView({ block: 'center' }); }, 100); } }

  // Test-Schnittstelle (nur lesend), für den automatischen Funktionstest
  window.NOMAD_SHOP = { total: total, cart: function () { return cart.slice(); }, add: add };
})();
