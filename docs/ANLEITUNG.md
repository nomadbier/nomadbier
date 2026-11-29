# NOMAD BIER – Anleitung zur Website

Alles in diesem Projekt ist kostenlos: statische Website auf **GitHub Pages**, Bestellungen über **Google Apps Script** in einer privaten **Google-Tabelle** (Konto `nomadbier@gmail.com`). Keine Online-Zahlung, keine Abos, keine Cookies.

## Inhalt

1. Ordnerstruktur
2. Google-Tabelle und Apps Script einrichten
3. Web-App-URL in der Website hinterlegen
4. Funktionstest der Bestellung
5. Auf GitHub Pages veröffentlichen
6. Domain nomadbier.ch verbinden
7. Weitere Biere und Regionen ergänzen
8. Platzhalter, Logo und Rechtliches
9. Was getestet wurde (und was nicht)

---

## 1. Ordnerstruktur

```
index.html                 Startseite (wird erzeugt)
biere/                     Übersicht und eine Seite pro Bier (biere/<bier-id>/)
bierkarte/  geschichte/  ueber-uns/  shop/  kontakt/  impressum/  datenschutz/
404.html  sitemap.xml  robots.txt  CNAME  .nojekyll
assets/
  css/style.css            Design (Farben oben in :root)
  js/data.js               ← HIER werden Biere, Preise, Regionen gepflegt
  js/config.js             ← HIER kommt die Web-App-URL hinein
  js/shop.js  map.js  site.js  render.js
  logo/nomad-logo.svg      Logo für die Website (Schriftzug als Kurven)
  logo/original/           Ihre Originaldatei Logo_Merch_SVG.svg, unverändert
  img/                     Etikette, Damast-Muster, Icons
apps-script/Code.gs        Code für Google Apps Script
tools/build.js             erzeugt die HTML-Seiten neu (optional, braucht Node.js)
docs/ANLEITUNG.md          diese Anleitung
```

Die HTML-Seiten sind bereits erzeugt und sofort lauffähig. `tools/build.js` brauchen Sie nur nach Änderungen an `data.js` oder an Texten (Kapitel 7).

---

## 2. Google-Tabelle und Apps Script einrichten

Melden Sie sich mit **nomadbier@gmail.com** bei Google an.

1. Öffnen Sie <https://sheets.google.com> und erstellen Sie eine **leere Tabelle**. Nennen Sie sie z. B. «NOMAD BIER Bestellungen». Die Tabelle bleibt **privat** (nicht teilen, keinen Link freigeben).
2. Menü **Erweiterungen > Apps Script**. Ein neuer Tab öffnet sich.
3. Löschen Sie den vorhandenen Beispielcode. Öffnen Sie die Datei `apps-script/Code.gs` aus diesem Projekt, kopieren Sie **den gesamten Inhalt** und fügen Sie ihn ein.
4. Klicken Sie auf das Disketten-Symbol (**Speichern**). Projektname z. B. «NOMAD BIER Bestellannahme».
5. Wählen Sie oben in der Funktionsliste **`einrichten`** und klicken Sie **Ausführen**.
   - Beim ersten Mal fragt Google nach Berechtigungen: **Berechtigungen prüfen**, Konto wählen. Erscheint «Google hat diese App nicht überprüft», klicken Sie auf **Erweitert > Zur Anwendung wechseln (unsicher)**. Das ist normal, da das Script Ihr eigenes ist.
   - Danach hat die Tabelle ein Blatt **«Bestellungen»** mit den Spalten: Bestellnummer, Bestelldatum, Vorname, Nachname, E-Mail, Telefonnummer, Abholart, Produkte, Gebinde, Mengen, Gesamtbetrag, Kommentar, Bestellstatus. Der Status ist eine Auswahlliste (Neu, Bestätigt, Bereit zur Abholung, Abgeschlossen, Storniert); neue Bestellungen erhalten automatisch **«Neu»**.

### Als Web-App bereitstellen

6. Klicken Sie oben rechts auf **Bereitstellen > Neue Bereitstellung**.
7. Zahnrad neben «Typ auswählen» > **Web-App**.
8. Einstellungen:
   - **Beschreibung:** NOMAD BIER Bestellungen
   - **Ausführen als:** *Ich* (nomadbier@gmail.com)
   - **Wer hat Zugriff:** *Jeder*
   
   «Jeder» ist nötig, damit Ihre Kunden bestellen können. Zugriff auf die **Tabelle** erhalten sie dadurch nicht: Das Script nimmt nur Bestellungen entgegen und prüft sie.
9. **Bereitstellen** klicken, **Web-App-URL** kopieren (endet auf `/exec`).

> **Wichtig bei späteren Änderungen am Script:** Nach jeder Änderung an `Code.gs` muss eine **neue Version** bereitgestellt werden (Bereitstellen > Bereitstellungen verwalten > Stift > Version: *Neue Version* > Bereitstellen). Die URL bleibt dabei gleich.

---

## 3. Web-App-URL in der Website hinterlegen

Öffnen Sie `assets/js/config.js` und tragen Sie die URL ein:

```js
window.NOMAD_CONFIG = {
  orderEndpoint: 'https://script.google.com/macros/s/AKfycb.../exec'
};
```

**Zur Sicherheit:** Diese URL ist im Browser sichtbar. Das ist bei jeder Website-Anbindung so und kein Problem, weil:

- die URL kein Passwort ist und keinen Zugriff auf die Tabelle gibt;
- das Script **jede Bestellung selbst prüft** und die **Preise selbst berechnet** (Kunden können im Browser keine Preise ändern);
- Kundendaten **nie** im GitHub-Repository oder in der Website stehen, sondern nur in Ihrer privaten Tabelle.

Tragen Sie hier **niemals** Passwörter, API-Schlüssel oder Tabellen-Links ein. Solange `orderEndpoint` leer ist, zeigt der Shop beim Absenden einen deutlichen Hinweis und sendet nichts. Es wird nie eine Bestellung vorgetäuscht.

---

## 4. Funktionstest der Bestellung

1. **Im Script-Editor:** Funktion **`testBestellung`** auswählen und ausführen. In der Tabelle erscheint eine Testzeile (Sixpack x 2, CHF 43.20). Löschen Sie die Zeile danach. Außerdem kommt eine Benachrichtigungs-Mail an nomadbier@gmail.com.
2. **Über die Website** (nach dem Veröffentlichen, Kapitel 5): Shop öffnen, Bier in den Warenkorb legen, Angaben ausfüllen, prüfen, bestellen. Die Bestätigung zeigt die **Bestellnummer aus dem Script** (z. B. `NB-2026-0001`). Prüfen Sie, dass die Zeile in der Tabelle steht, und löschen Sie die Testbestellung.
3. Kommt eine rote Meldung «NICHT übermittelt», ist die Bestellung wirklich nicht angekommen. Häufige Ursachen: URL falsch kopiert, «Wer hat Zugriff» nicht auf *Jeder*, oder nach einer Script-Änderung keine neue Version bereitgestellt.

**Benachrichtigungs-Mail ausschalten:** In `Code.gs` bei `NOTIFY_EMAIL` einen leeren Text `''` eintragen.

---

## 5. Auf GitHub Pages veröffentlichen

GitHub Pages ist für **öffentliche** Repositories kostenlos. Das Repository enthält nur Website-Code, keine Kundendaten.

1. Konto auf <https://github.com> erstellen (kostenlos, z. B. mit nomadbier@gmail.com).
2. **New repository**: Name z. B. `nomadbier`, **Public**, ohne README. **Create repository**.
3. Auf der nächsten Seite **«uploading an existing file»** wählen. Ziehen Sie den **Inhalt** des Projektordners (nicht den Ordner selbst) ins Fenster. Wichtig: `index.html`, `CNAME`, `assets/` usw. müssen direkt im Hauptverzeichnis liegen. Die Datei `.nojekyll` ist versteckt: Wenn sie nicht mitkommt, ist das unkritisch.
4. **Commit changes**.
5. **Settings > Pages**. Unter «Build and deployment»: **Source: Deploy from a branch**, **Branch: main**, Ordner **/ (root)**, **Save**.
6. Nach 1 bis 2 Minuten ist die Seite unter `https://<benutzername>.github.io/nomadbier/` erreichbar. Hinweis: Unter dieser Adresse (mit `/nomadbier/`) funktionieren alle Links, weil sie relativ sind. Die Canonical-Adressen zeigen bereits auf nomadbier.ch.

**Änderungen später:** Datei im Repository öffnen > Stift-Symbol > ändern > Commit. Oder Dateien erneut hochladen.

**Keine kostenpflichtigen Funktionen anklicken:** Sie brauchen weder GitHub Copilot noch Actions-Pläne noch ein Upgrade.

---

## 6. Domain nomadbier.ch verbinden

Die Datei `CNAME` mit dem Inhalt `nomadbier.ch` liegt bereits im Projekt.

**Reihenfolge einhalten (Sicherheit):** Zuerst die Domain in GitHub eintragen, dann DNS ändern.

1. GitHub: **Settings > Pages > Custom domain**: `nomadbier.ch` eintragen, **Save**.
2. Beim **DNS-Anbieter** der Domain (dort, wo nomadbier.ch verwaltet wird) vorhandene Standard-Einträge für `@`/`www` entfernen und anlegen:

| Typ | Name | Wert |
|---|---|---|
| A | `@` | `185.199.108.153` |
| A | `@` | `185.199.109.153` |
| A | `@` | `185.199.110.153` |
| A | `@` | `185.199.111.153` |
| CNAME | `www` | `<benutzername>.github.io` |

   Optional für IPv6 vier AAAA-Einträge (`2606:50c0:8000::153`, `...8001::153`, `...8002::153`, `...8003::153`). Keine Wildcard-Einträge (`*`) verwenden.
3. Warten (bis zu 24 Stunden, meist deutlich weniger). In GitHub erscheint «DNS check successful».
4. **Settings > Pages > Enforce HTTPS** aktivieren. Das Zertifikat ist kostenlos.

Diese Werte entsprechen der GitHub-Dokumentation (Stand: 28.11.2026). Prüfen Sie bei Problemen die Seite «Managing a custom domain for your GitHub Pages site» auf docs.github.com.

---

## 7. Weitere Biere und Regionen ergänzen

### Neues Bier

1. **Etikette** als `assets/img/<bier-id>.jpg` (ca. 1200 px breit) und `assets/img/<bier-id>-600.jpg` (600 px) ablegen.
2. In `assets/js/data.js` im Bereich `beers` einen Block kopieren und anpassen:

```js
{
  id: 'neues-bier',                 // wird Teil der Adresse: nomadbier.ch/biere/neues-bier/
  name: 'Neues Bier',
  style: 'Pale Ale',
  sizeCl: 33, abv: 5.2,
  image: 'assets/img/neues-bier.jpg',
  imageSmall: 'assets/img/neues-bier-600.jpg',
  prices: { single: 400, six: 380, crate: 350 },   // Rappen pro Flasche
  region: 'freiburg',               // oder null, solange unbestätigt (siehe unten)
  available: true,
  teaser: 'Kurzer Satz.',
  description: 'Beschreibung …',
  story: 'Geschichte und regionale Verbindung …',
  regionNote: ''
}
```
3. **Preise auch in `apps-script/Code.gs`** bei `BEERS` ergänzen (dort gelten sie verbindlich):

```js
'neues-bier': { name: 'Neues Bier', prices: { single: 400, six: 380, crate: 350 } }
```
   Dann in Apps Script **neue Version bereitstellen** (Kapitel 2). Preise in `data.js` und `Code.gs` müssen übereinstimmen, sonst lehnt das Script die Bestellung mit «Preise haben sich geändert» ab.
4. Seiten neu erzeugen: im Projektordner `node tools/build.js` (Node.js von nodejs.org, kostenlos). Das erzeugt `biere/neues-bier/index.html`, Sitemap und alle Übersichten.
   *Ohne Node.js:* Den Ordner `biere/hintercheer-lager/` kopieren, in `biere/neues-bier/` umbenennen und in dessen `index.html` den Wert `data-bier="hintercheer-lager"` durch `data-bier="neues-bier"` ersetzen und **alles zwischen `<main ...>` und `</main>` löschen**. Die leere Seite füllt sich dann beim Laden aus `data.js`. Für Suchmaschinen ist die per `build.js` erzeugte Variante besser.
5. **QR-Code:** Die dauerhafte Adresse lautet `https://nomadbier.ch/biere/<bier-id>/`. Erzeugen Sie daraus mit einem kostenlosen QR-Generator (z. B. dem in Ihrem Druckprogramm) einen QR-Code für die Etikette. Die `bier-id` darf später **nicht mehr geändert** werden, sonst funktionieren gedruckte QR-Codes nicht mehr.

### Region zuordnen

- Setzen Sie `region:` auf eine ID aus `regions` in `data.js`: `freiburg`, `genfersee`, `jura`, `mittelland`, `nordwest`, `zuerich-ost`, `zentral`, `berner-oberland`, `wallis`, `graubuenden`, `tessin`. Dann erscheint die Markierung auf der Bierkarte.
- **Hintercheer Lager** steht bewusst auf `region: null` («noch nicht zugeordnet»). Sobald der Standort bestätigt ist, ID eintragen und `node tools/build.js` ausführen.
- **Neue Region:** Eintrag in `regions` ergänzen (`id`, `name`, `lon`, `lat` = Längen-/Breitengrad der Markierung). Die Karte teilt die Landesteile automatisch auf.

---

## 8. Platzhalter, Logo und Rechtliches

- **Platzhalter** erscheinen auf der Website **gestrichelt und schraffiert** mit dem Text «[Platzhalter: …]». Sie stehen in `data.js` (Biertexte) und in `tools/build.js` (übrige Seiten). Nach dem Ersetzen `node tools/build.js` ausführen. Suchen Sie in den Dateien nach `Platzhalter`, um keinen zu vergessen.
- **Bestätigt** ist nur: Hintercheer Lager, 33 cl, 5 % Vol., Preise, Abholarten und das Jahr 2025 aus dem Logo («Est. 2025»). Alles andere (Beschreibung, Geschichte, Standort, Zeitleiste) ist bewusst offen.
- **Logo:** Im Original war «NOMAD» als Text in *Calisto MT* gespeichert, der je nach Gerät anders dargestellt worden wäre. Auf Ihren Wunsch ist `assets/logo/nomad-logo.svg` daher eine Variante, in der «NOMAD» und «Est. 2025» als **Kurven** gespeichert sind (kein Schriftproblem mehr). Der Wagen ist unverändert. Der Schriftzug wurde der Wortmarke auf Ihrer Etikette nachgezeichnet, «Est. 2025» ist mit einer ähnlichen Serifenschrift gesetzt. Ihre Originaldatei liegt unverändert in `assets/logo/original/`. Für Druck und Merch bleibt Ihre eigene Logo-Datei massgebend.
- **Impressum und Datenschutz** sind Vorlagen mit Platzhaltern. Bitte ausfüllen und rechtlich prüfen lassen (Alkoholabgabe, Preisangaben, Datenschutz nach Schweizer DSG).
- **Social Media:** In `tools/build.js` die Platzhalter im Footer und auf der Kontaktseite durch Links ersetzen.

---

## 9. Was getestet wurde (und was nicht)

Getestet in einem echten Browser (Chromium) mit automatischem Test, **36 Prüfungen bestanden**: alle Seiten laden ohne Fehler, kein seitliches Scrollen auf dem Smartphone, Navigation, Karte (Freiburg, Regionen, Marker), Warenkorb (hinzufügen, Menge ändern, entfernen, Speicherung), Preisberechnung (3.90, 21.60, 79.20 und Summen), Formularprüfung, Prüfseite, Bestätigung, sowie die **Fehlerfälle** (Serverfehler, Netzwerkfehler, fehlende URL: es erscheint nie eine falsche Erfolgsmeldung, der Warenkorb bleibt erhalten).

Die Script-Logik wurde mit **33 Prüfungen** getestet (mit simulierten Google-Diensten): Preisberechnung auf dem Server, Ablehnung manipulierter Preise, ungültiger Mengen, Biere und Gebinde, Schutz vor Formeln in Zellen, Doppelsendungen, Bot-Falle.

**Nicht getestet werden konnte** die echte Verbindung zu Ihrem Google-Konto, weil sie Ihre Anmeldung und Freigabe braucht. Führen Sie dafür Kapitel 4 durch. Ebenso nicht getestet: Darstellung auf echten Smartphones und in Safari/Firefox, sowie die Domain-Verbindung.
