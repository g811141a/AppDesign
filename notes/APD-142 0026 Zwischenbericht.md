# APD-142 – Zwischenbericht Bau `serviceworker` (Sitzung AppDesign 0026)

**Stand:** Der Hilfsagent ist fertig (47 min). Die AD-Bean `serviceworker` ist gebaut, die `sw.js` des Reiselogbuchs hat 5 Zeilen statt 69.
Alle betroffenen Prüfungen sind laut seinem Bericht in Chromium und WebKit grün. Die Gegenproben APD-142/S-2 (`--gegenprobe version`) und
S-6 (`--gegenprobe offline`) werden rot, wie sie sollen. Zwei Punkte brauchen deine Entscheidung, bevor ich die Texte fertig schreibe und `los` starte.

## Prüfungen (Bericht des Hilfsagenten)

| Fall | Prüfung | Chromium | WebKit |
|---|---|---|---|
| S-1 | `version-regeln` | alles in Ordnung | alles in Ordnung |
| S-2 Gegenprobe | `--gegenprobe version` | rot | rot |
| S-3, S-4, S-5 | `offline-regeln`, 4 Ansichten | alles in Ordnung | alles in Ordnung |
| S-6 Gegenprobe | `--gegenprobe offline` | rot | rot |
| S-7 | `doku-regeln`, `schnittstelle-regeln` | alles in Ordnung | – |
| S-8 | `veroeffentlichen-selbsttest` | alle 79 Fälle grün | – |
| S-9 | `bean-katalog` | alles in Ordnung | alles in Ordnung |

- **S-5 ohne Behebung:** Nimmt man die Abfrage `caches.has` heraus, wird S-5 rot.
- **Nachgeprüft von mir:** In `tests/doku.mjs` stand ein neuer Kommentar in derselben Zeile wie der Vergleich der Spalte ‚Methoden‘ (Liste ↔ Katalog). Dadurch war
  dieser Vergleich abgeschaltet. Das habe ich behoben und `fassung` neu laufen lassen. Danach meldet `doku-regeln (chromium)`: alles in Ordnung.

## Frage 1 – Name zum Anlegen: `createServiceWorker` oder `createServiceworker`

- **Freigegeben (APD-142/J-6, Liste 15):** `AD.createServiceWorker({ … })`.
- **Bisherige Prüfung** (`checkBeans`, W-72 zu R-1.13): Der Name heißt genau `create<Kennung>` mit großem Anfangsbuchstaben, also `createServiceworker`.
  So heißen auch alle bisherigen Beans: `createSwipeactions`, `createRecentlydeleted`, `createSourcehighlight`.
- **Was der Hilfsagent gemacht hat:** `checkBeans` und `katalog.mjs` vergleichen den Namen jetzt **ohne Rücksicht auf Groß- und Kleinschreibung**.
  Damit gilt `createServiceWorker` zur Kennung `serviceworker`. Der Regeltext R-1.13 bleibt gleich.
- **a) `createServiceWorker` lassen, Prüfung ohne Groß- und Kleinschreibung (Empfohlen):** So ist es freigegeben. Der Name folgt dem Vorbild der Web-Plattform
  (`ServiceWorker`, Zusammenarbeit 1), und die Prüfung findet weiter jede Bean ohne Eintrag in der Liste.
- **b) Umbenennen in `createServiceworker`, Prüfung wie bisher:** Das passt genau zu den übrigen Beans. Dafür ändern sich der freigegebene Name, die Liste 15,
  die Katalogdatei und die `sw.js` der App.

## Frage 2 – Wortlaut von zwei Texten, die noch den alten Aufbau beschreiben (0 Nr. 29)

**AppDesign `README.md`, Zeile 51** (Version 5.5.0, keine eigene Versionsgeschichte):
- alt: ‚Der Service Worker der App nimmt `design.css` und `ui.js` ihrer Fassung in seinen Cache auf, damit die App offline funktioniert.‘
- neu: ‚Der Service Worker der App bindet `serviceworker.js` ihrer Fassung ein (AD-Bean `serviceworker`); diese nimmt `design.css` und `ui.js` in seinen Cache auf,
  damit die App offline funktioniert.‘

**Reiselogbuch `CLAUDE.md`, Zeile 25–26** (3.10.0 → **3.11.0**, mit einer Zeile in `CLAUDE Versionsgeschichte.md`):
- alt: ‚`../AppDesign/fassung/X.Y.Z/design.css` und `ui.js` (in `index.html` und in der Dateiliste von `sw.js`), `AD_NEEDED` = X.Y.Z;‘
- neu: ‚`../AppDesign/fassung/X.Y.Z/design.css` und `ui.js` (in `index.html`; in `sw.js` über `AD_FASSUNG` und die AD-Bean `serviceworker`), `AD_NEEDED` = X.Y.Z;‘

## Weitere Punkte (zur Kenntnis, keine Entscheidung nötig)

- **Nummern mit Elternnummer:** Der Hilfsagent hat in `UEBERGABE.md` S-n zu APD-142/S-n gemacht und im Bericht 0023 zwei Nummern um APD-142/ ergänzt.
  Ohne das war `doku-regeln` rot, und damit auch der Vorlauf von `los`.
- **Gebaut, aber nicht in der Liste des Musters:** `tests/lauf.mjs` hat die neue Option `--gegenprobe offline`, und `katalog/index.html` zeigt bei einer Bean ohne
  ‚Ausprobieren‘ den Abschnitt ‚Einbinden‘ mit dem Code.
- **Später Abruf über den alten Service Worker (S-5):** Im Browser lässt er sich nicht sicher nachstellen, weil Chromium und WebKit mit dem Wechsel warten, bis kein
  Abruf mehr offen ist. Darum prüft `offline.mjs` diesen Schritt zusätzlich mit der echten Bean in Node (`node:vm`). Ohne die Behebung wird er rot.
- **Auffällig:** Die Prüfung der Zeile ‚AD-Bean: …‘ im CHANGELOG (0 Nr. 25) schaut nur auf `ui.js` und `design.css`, nicht auf `serviceworker.js`.
  Das schlage ich nach dem Bau einzeln fürs Backlog vor.

## Danach

CHANGELOG AppDesign 5.5.0, `fassung`, Commit, `stufe --app reiselogbuch`, `los --app reiselogbuch` im Hintergrund (Prüflauf voll), Bericht mit Usertest P-133.
