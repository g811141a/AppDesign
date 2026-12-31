# APD-142 – Muster der AD-Bean `serviceworker` (Sitzung AppDesign 0025)

**Bericht:** Der Versuch in Safari ist bestanden: V/1–V/5 am iPhone alles ok (Nutzer 05.12.2026, im Fenster; im Backlog eingetragen). Damit ist belegt:
Eine Datei außerhalb des Bereichs des Service Workers lässt sich einbinden, die App startet damit ohne Netz vom Home-Bildschirm, und das Update auf eine neue Basis kommt an.
Das Muster unten überträgt den Versuch auf die feste Fassung: neue AD-Bean `serviceworker` in `v5/serviceworker.js`, die `sw.js` der App hat 5 Zeilen. Gebaut wird erst nach der Bau-Frage.

## 1. Apple-Abgleich

- **So macht es Apple:** Die App bindet Systembausteine ein (UIKit), statt sie zu kopieren, und bekommt Verbesserungen mit dem System. Offline arbeiten ist bei Apple-Apps selbstverständlich; im Web übernimmt das der Service Worker. Das ist eine Abweichung wie bisher (R-1.5).
- **HIG:** Es gibt keine Oberfläche. Die Zeile und die Meldung ‚Du bist offline‘ (15.20) bleiben unverändert.
- **Katalog:** R-1.5 (Offline), R-10.3 (Versionskopplung), R-1.13 (AD-Beans).

## 2. Schnittstelle (neue Zeile der Liste der AD-Beans, Designrichtlinie 15)

| Kennung | Bereich | Anlegen | Eigenschaften (Standard) | Nur lesen | Methoden | Ereignisse | Regeln | Abschnitt |
|---|---|---|---|---|---|---|---|---|
| `serviceworker` | Dienste | `AD.createServiceWorker({ … })` | `cache` (Pflicht, Name des Speichers mit der App-Version) · `fassung` (Pflicht, Pfad der eigenen Fassung) · `files` (Pflicht, eigene Dateien der App) | `timeout` (3000 ms) · `stored` (alle Dateien im Speicher) | – | – | R-1.5, R-10.3, R-1.13 | 11, 15.20 |

- Die Bean steht in einer **eigenen Datei der Fassung** `serviceworker.js`, nicht in `ui.js`, denn im Service Worker gibt es kein DOM. `serviceworker.js` nennt ihre Version in `AD_VERSION` (setzt das Skript).
- Sie nimmt `ui.js` und `design.css` **ihrer eigenen Fassung** selbst in den Speicher: `stored` = `files` + diese beiden.
- Die Nachrichten mit der Seite bleiben **wörtlich gleich** (`{ netz: '?' | 'pruefe' }`, Antwort `{ netz: 'an' | 'aus', id }`).
  Grund: Beim Update übernimmt der neue Service Worker sofort die offene Seite (`skipWaiting`, `clients.claim`). Diese Seite läuft noch mit der `ui.js` der alten Fassung.
  Ein umbenanntes Protokoll würde sie nicht mehr verstehen (Vermutung aus dem Ablauf, nicht gemessen).

## 3. `sw.js` der App (Reiselogbuch 3.63.0, ersetzt 69 Zeilen)

```js
// Offline-Speicher der App (R-1.5): der gemeinsame Teil kommt aus der festen Fassung – AD-Bean serviceworker (Designrichtlinie 11, 15).
const CACHE = 'reiselogbuch-3.63.0';
const AD_FASSUNG = '../AppDesign/fassung/5.5.0/';
importScripts(AD_FASSUNG + 'serviceworker.js');
AD.createServiceWorker({ cache: CACHE, fassung: AD_FASSUNG, files: ['./', 'index.html', 'manifest.json', 'icon-180.png', 'icon-512.png'] });
```

- `CACHE` bleibt eine eigene Zeile, so wie das Skript sie heute setzt und die Stufe sie erkennt (`pruefstufe.mjs`). Neu setzt das Skript `AD_FASSUNG`.

## 4. Verhalten gegenüber Reiselogbuch 3.62.0

- **Gleich:** Frist 3 s, `install` (alle Dateien frisch, `cache: 'reload'`) und `activate` (fremde Speicher löschen, `clients.claim`), ‚network first‘ mit `no-cache`, ohne Netz unter anderer Adresse die gespeicherte App,
  jede Datei unter `AppDesign/fassung/` zuerst aus dem Speicher, Netzprotokoll `{ netz }` mit `HEAD` auf `./`.
- **Neu:** `ui.js` und `design.css` nimmt die Bean selbst auf; die App nennt sie nicht mehr.
- **Befund aus 0024, zur Entscheidung (Frage 2):** Im ersten Prüflauf blieb in Chromium nach dem Update der alte Speicher neben dem neuen stehen.
  - **Vermutung:** Der alte Service Worker legt noch eine Antwort in seinen Speicher (`merke`), nachdem der neue ihn gelöscht hat, und legt ihn damit neu an.
  - **Behebung in der Bean:** nur in einen Speicher legen, den es noch gibt (`caches.has(cache)` vor `put`). Neuer Testfall S-5.
  - **Folge ohne Behebung:** ein übrig gebliebener alter Speicher bis zur nächsten Version.

## 5. Dateien und Anpassungen (Umsetzung über einen Hilfsagenten, 0 Nr. 30)

- **AppDesign 5.5.0:**
  - neu `v5/serviceworker.js` (aus `arbeit/APD-142/basis-2/serviceworker.js`, ohne die Versuchsteile `BASIS` und `fassungFiles`)
  - `katalog/serviceworker.js` (Bereich Dienste, ohne ‚Ausprobieren‘, zeigt die Schnittstelle und die `sw.js` aus Abschnitt 3)
  - Liste 15, Designrichtlinie 11, 14, 15.20 sowie R-1.13 und R-10.3 (Wortlaut Abschnitt 7)
  - `werkzeug/veroeffentlichen.mjs`: `AD_FASSUNG` in `sw.js`, `AD_VERSION` in `serviceworker.js`; Selbsttest V-1 und F-1 nachziehen
  - `tests/version.mjs`, `tests/offline.mjs`, `tests/doku.mjs` (`checkBeans` liest auch `serviceworker.js`), `tests/schnittstelle.mjs` (`sw.js` darf `AD.createServiceWorker` nutzen), `tests/README.md`
  - `vorlage/index.html`: Kommentar ‚sw.js ergänzen‘ zeigt auf die 5 Zeilen aus Abschnitt 3
- **Reiselogbuch 3.63.0:** `sw.js` wie Abschnitt 3; App-Richtlinie, README und CHANGELOG wie üblich.
- **Versuch `arbeit/APD-142/`:** bleibt bis nach dem Bau stehen; danach frage ich, ob er gelöscht wird.

## 6. Testfall-Liste (automatisch), APD-142/S-n

| Nr. | Fall | Prüfung | neu? |
|---|---|---|---|
| S-1 | `sw.js` nennt `AD_FASSUNG` genau einmal = `../AppDesign/fassung/<AD_NEEDED>/`, bindet `AD_FASSUNG + 'serviceworker.js'` ein und nennt `ui.js`/`design.css` nicht mehr; `serviceworker.js` der Fassung hat `AD_VERSION` = `AD_NEEDED` | `version.mjs` | erweitert |
| S-2 | Gegenprobe: `AD_FASSUNG` zeigt auf eine andere Fassung → rot | `version.mjs` | erweitert |
| S-3 | APD-6/F-1 bis F-17 laufen unverändert gegen den neuen Aufbau (Start ohne Netz, Netz hängt 3 s, andere Adresse, Netzprotokoll), Chromium und WebKit | `offline.mjs` | vorhanden |
| S-4 | Nach dem Einrichten liegen genau `stored` im Speicher: die Dateien der App, `ui.js` und `design.css` der eigenen Fassung | `offline.mjs` | neu |
| S-5 | Update auf eine neue Fassung (`sw.js` mit Fassung A → B): der neue Service Worker steuert die Seite, nur noch der neue Speicher (auch nach einem späten Abruf über den alten), danach ohne Netz `ui.js` aus B | `offline.mjs` | neu |
| S-6 | Gegenprobe: `sw.js` bindet eine fehlende `serviceworker.js` ein → kein Service Worker → rot | `offline.mjs` | neu |
| S-7 | Liste ↔ `serviceworker.js` ↔ `katalog/serviceworker.js`; `sw.js` nutzt nur `AD.createServiceWorker` | `doku.mjs` (`checkBeans`), `schnittstelle.mjs` (APD-145/T-3) | erweitert |
| S-8 | `vorbereiten` setzt `CACHE` und `AD_FASSUNG`, die Probe-Kopie lädt `fassung/X/` auch in `sw.js` | `veroeffentlichen-selbsttest.mjs` (APD-164/V-1, APD-162/F-1) | erweitert |
| S-9 | Katalog öffnet `serviceworker` fehlerfrei, Grundregeln | `katalog.mjs` | vorhanden |

- **Neue Testfälle (automatisch):** 3 neue (S-4 bis S-6), 4 erweiterte. **Voller Prüflauf:** etwa 1 min länger (Schätzung; das Update dauerte im Versuch 1,0–1,6 s je Browser).
- **Testfälle (User) für den Usertest nach dem Bau** (Gerät, nicht automatisch prüfbar): /0 Version prüfen (Reiselogbuch 3.63.0, AppDesign 5.5.0) · Update von 3.62.0 am iPad und iPhone · Start ohne Netz vom Home-Bildschirm (iPad und iPhone) · Netz kommt zurück.

## 7. Wortlaut zur Freigabe (0 Nr. 29)

**Designrichtlinie 11, Punkt ‚Service Worker‘** – angehängt wird ein Satz:
- alt: ‚… **Angemeldet wird er beim Start von der AD-Bean `application` (`launch()`, nur unter https).** Regel R-1.5.‘
- neu: ‚… **Angemeldet wird er beim Start von der AD-Bean `application` (`launch()`, nur unter https).** **Den gemeinsamen Teil bringt die AD-Bean `serviceworker` aus der festen Fassung mit (`serviceworker.js`, eingebunden mit `importScripts`); die `sw.js` der App nennt nur Cache-Name, Pfad der Fassung (`AD_FASSUNG`) und ihre eigenen Dateien (15).** Regel R-1.5.‘

**Designrichtlinie 11, Punkt ‚Versionskopplung‘**
- alt: ‚`ui.js` und `design.css` kommen aus der festen Fassung der App, `../AppDesign/fassung/X.Y.Z/` – in `index.html` und in der Dateiliste von `sw.js`, ohne Versionsanhang (der Pfad enthält die Version; kein alter Zwischenspeicher).‘
- neu: ‚`ui.js` und `design.css` kommen aus der festen Fassung der App, `../AppDesign/fassung/X.Y.Z/` – in `index.html` und, über `AD_FASSUNG`, in `sw.js` (`serviceworker.js` derselben Fassung nimmt beide in den Speicher), ohne Versionsanhang (der Pfad enthält die Version; kein alter Zwischenspeicher).‘

**Designrichtlinie 14, ‚Einbindung‘**
- alt: ‚Der Service Worker der App nimmt beide Dateien in seinen Cache auf (offline).‘
- neu: ‚Der Service Worker der App bindet `../AppDesign/fassung/X.Y.Z/serviceworker.js` ein; diese nimmt beide Dateien in seinen Cache auf (offline).‘

**Designrichtlinie 14, ‚Feste Fassung‘** – Aufzählung der Dateien:
- alt: ‚(`design.css`, `ui.js`, `schnittstelle.json`, …)‘
- neu: ‚(`design.css`, `ui.js`, `serviceworker.js`, `schnittstelle.json`, …)‘

**Designrichtlinie 15.20, ‚Technisch‘, letzter Satz**
- alt: ‚Jede App übernimmt diese Nachrichten in ihren `sw.js` (Vorbild Reiselogbuch).‘
- neu: ‚Diese Nachrichten beantwortet die AD-Bean `serviceworker` (11); die `sw.js` der App legt sie nur an.‘

**R-1.13** (Katalog 17), erster Satz:
- alt: ‚… ist eine **AD-Bean** in `ui.js` – die App legt sie mit `AD.create<Kennung>(…)` an …‘
- neu: ‚… ist eine **AD-Bean** in `ui.js` (ein Dienst im Service Worker in `serviceworker.js`) – die App legt sie mit `AD.create<Kennung>(…)` an …‘; bei der Prüfung `checkBeans` (Liste ↔ `ui.js`, `serviceworker.js` und `design.css`, …).

**R-10.3** (Katalog 17):
- alt: ‚ui.js/design.css aus der festen Fassung `fassung/X.Y.Z/` (index.html, sw.js), …‘
- neu: ‚ui.js/design.css aus der festen Fassung `fassung/X.Y.Z/` (index.html; sw.js über `AD_FASSUNG` und `serviceworker.js` derselben Fassung), …‘

**Liste der AD-Beans (15):** neue Zeile wie in Abschnitt 2.

## 8. Fragen

1. Muster und Schnittstelle so? (Empfohlen: ja)
2. Befund alter Speicher in der Bean mit beheben (S-5)? (Empfohlen: ja – der Code wird ohnehin verschoben, die Prüfung kommt mit)
3. Entwurf im Bean-Katalog (Designrichtlinie 14): Der Versuch `arbeit/APD-142/basis-2/` gilt als Entwurf, die Katalogdatei entsteht beim Bau (Empfohlen – die Bean hat keine Oberfläche zum Ausprobieren, und der Versuch ist am Gerät bestätigt) · oder vorher `katalog/entwurf/serviceworker.js` anlegen
4. Wortlaut Abschnitt 7 freigeben?

Danach kommt die Bau-Frage: AppDesign 5.5.0 mit Reiselogbuch 3.63.0, Prüflauf voll.

---
Nächste Version: keine Punkte bereit · Offen im Backlog: APD-142 (`sw.js`-Basis, Muster `serviceworker`; danach `searchfield`, `scrollanchor`), APD-135, APD-136, APD-148, APD-149 (Priorität 1).
