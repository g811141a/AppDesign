# APD-142 – `sw.js`-Basis: Klärung (Sitzung AppDesign 0024)

**P-132:** alles in Ordnung (Nutzer 05.12.2026, im Fenster). Im Backlog des Reiselogbuchs unter ‚Erledigt‘ eingetragen (Commit `0a528da`).

## 1. Ausgangslage

- **Reiselogbuch `sw.js`** hat 69 Zeilen. **B-91** (Zeilen 1–7: `CACHE`, `FILES` mit dem Pfad der Fassung) ist eigener Code der App.
  **B-92** (Zeilen 8–69) wäre in jeder App gleich: Frist 3 s, `install`/`activate`, Netzprotokoll `{ netz }` und `fetch`, wobei die Fassung zuerst aus dem Speicher kommt
  (`arbeit/APD-142 0022 Bestandsaufnahme.md`).
- **Designrichtlinie 15.20** sagt heute: ‚Jede App übernimmt diese Nachrichten in ihren `sw.js` (Vorbild Reiselogbuch)‘. Eine zweite App müsste also 62 Zeilen abschreiben und künftig jede Änderung nachziehen.
- **Angemeldet** wird der Service Worker seit 5.4.0 von `application.launch()` mit `updateViaCache: 'none'` (`v5/ui.js`).
- **Veröffentlichen:** `veroeffentlichen.mjs` setzt in `sw.js` den Cache-Namen und den Pfad der Fassung. `version.mjs` prüft, dass `ui.js` und `design.css` genau einmal aus der eigenen Fassung in `sw.js` stehen.

## 2. Was Safari dazu sagt (Quellen dieser Sitzung)

- `updateViaCache` kann Safari auf iOS ab 11.3 ([caniuse](https://caniuse.com/mdn-api_serviceworkerregistration_updateviacache)).
  Beim Wert `none` geht die Prüfung auf Updates nie über den HTTP-Zwischenspeicher, auch nicht für `importScripts`
  ([MDN](https://developer.mozilla.org/docs/Web/API/ServiceWorkerRegistration/updateViaCache)).
- Laut Chrome prüft Safari bei einem Update auch eingebundene Skripte Byte für Byte
  ([Chrome-Blog](https://developer.chrome.com/blog/fresher-sw)).
- **Aber:** Ein WebKit-Fehlerbericht von 2023 (Safari 15, macOS) sagt, dass `update()` nur `sw.js` neu holt, nicht die mit `importScripts` eingebundene Datei
  ([WebKit 254283](https://onbugs.webkit.org/show_bug.cgi?id=254283)). Ob das auf iOS heute noch so ist, habe ich nicht gefunden.
  WebKit 180826 (‚`importScripts` beachtet `updateViaCache`‘) steht als behoben, die Safari-Version dazu weiß ich nicht
  ([WebKit 180826](https://bugs.webkit.org/show_bug.cgi?id=180826)).
- **Folgerung (Vermutung, deshalb der Versuch):** Uns trifft der Fehler nicht. Die Fassung ändert sich nie, und mit jeder Version ändert sich der Pfad in `sw.js`, also `sw.js` selbst.
  Der neue Service Worker holt dann die neue Datei über ihre neue Adresse. Am Gerät zu klären sind: eine Datei außerhalb des Bereichs des Service Workers einbinden,
  ohne Netz vom Home-Bildschirm starten, und das Update auf eine neue Fassung.

## 3. Möglichkeiten der Umsetzung (0 Nr. 25)

**a) Eigene Datei der Fassung `serviceworker.js`, `sw.js` der App wird ganz kurz (Empfohlen)**
- **Was sie kann:** Der gemeinsame Teil (B-92) steht nur einmal in AppDesign. Jede App bekommt ihn mit der Fassung, auch ohne Netz, denn eingebundene Skripte speichert Safari mit dem Service Worker.
  Eine Änderung am Netzprotokoll erreicht alle Apps mit der nächsten Fassung.
- **Einbau (Skizze, Namen im Muster):** neue Datei `v5/serviceworker.js` mit `AD.createServiceWorker({ cache, files })`. Sie nimmt `ui.js` und `design.css` ihrer eigenen Fassung selbst in den Speicher.
  Die `sw.js` der App hat dann rund 6 Zeilen:
  ```js
  const AD_FASSUNG = '../AppDesign/fassung/5.5.0/';
  importScripts(AD_FASSUNG + 'serviceworker.js');
  AD.createServiceWorker({ cache: 'reiselogbuch-3.63.0', fassung: AD_FASSUNG,
    files: ['./', 'index.html', 'manifest.json', 'icon-180.png', 'icon-512.png'] });
  ```
  - AD-Bean: **neu `serviceworker`**, als eigene Datei der Fassung statt in `ui.js` (im Service Worker gibt es kein DOM), mit Katalogeintrag ohne Vorschau.
  - Anpassen: `veroeffentlichen.mjs` (Pfad nur noch in `AD_FASSUNG`), `version.mjs`, Designrichtlinie 11 und 15.20 (Wortlaut zur Freigabe vor dem Bau), Vorlage.
  - Versionen: AppDesign 5.5.0 mit Reiselogbuch 3.63.0.
- **Neue Testfälle (automatisch), Schätzung:** 3–4:
  - `version.mjs`: `importScripts` aus der eigenen Fassung und die Version der Datei gleich `AD_NEEDED`
  - `offline.mjs`: läuft unverändert gegen den neuen Aufbau, dazu das Update auf eine neue Fassung
  - eine Gegenprobe
- **Voller Prüflauf, Schätzung:** etwa 1 min länger.
- **Voraussetzung:** zuerst der Versuch in Safari (Abschnitt 4).

**b) Vorlage in AppDesign, jede App kopiert, eine Prüfung vergleicht**
- **Was sie kann:** Es gibt kein Laden zur Laufzeit, also kein Risiko in Safari und keinen Versuch.
  Der Code bleibt aber in jeder App doppelt, und jede Änderung muss in jede App kopiert werden (das könnte das Skript übernehmen).
- **Einbau:**
  - `vorlage/sw.js` mit dem gemeinsamen Teil
  - eine Prüfung: die `sw.js` der App ist bis auf `CACHE`/`FILES` gleich der Vorlage ihrer Fassung
  - AD-Bean: keine, weil nichts zur Laufzeit geteilt wird
- **Neue Testfälle (automatisch), Schätzung:** 1–2, voller Prüflauf unter 1 min länger (Schätzung).

**c) Nicht übernehmen**
- **Was sie kann:** `sw.js` bleibt ganz in der App wie heute (15.20 ‚Vorbild Reiselogbuch‘). Es gibt keinen Aufwand, aber eine zweite App schreibt 62 Zeilen ab, und Änderungen laufen auseinander.
- **Neue Testfälle:** keine.

**So macht es Apple:** Eine App bindet Systembausteine (UIKit) ein, statt sie zu kopieren, und bekommt Verbesserungen mit dem System. Das entspricht a.
Offline ist bei Apple-Apps selbstverständlich. Im Web ersetzt der Service Worker das, und das ist eine Abweichung wie bisher (R-1.5).

## 4. Versuch in Safari (für a, vor dem Muster)

- **Ort:** in AppDesign
  - `arbeit/APD-142/app/`: kleine Seite mit `index.html`, `manifest.json`, `sw.js` von rund 6 Zeilen
  - `arbeit/APD-142/basis-1/serviceworker.js`: liegt außerhalb des Bereichs des Service Workers, wie später `fassung/` neben dem App-Repo
- **Was die Seite zeigt:** drei Zeilen
  - ‚Service Worker: steuert die Seite / fehlt‘
  - ‚Basis: 1‘ (meldet die eingebundene Datei)
  - ‚Netz: an / aus‘ (Netzprotokoll `{ netz }` wie in der App, Frage alle 10 s)
- **Zuerst automatisch geprüft:** in Chromium und WebKit (Start, ohne Netz, Netzprotokoll, Update auf Basis 2). Erst dann bekommst du den Link.
- **Zwei Stufen:** Stufe 1 (V/1–V/4) und Stufe 2 (V/5, ich lade dafür `basis-2/` und eine geänderte `sw.js` hoch).
- **Link nach dem Hochladen:** https://g811141a.github.io/AppDesign/arbeit/APD-142/app/
- Umfang klein (3 Dateien und eine Prüfung). Den Versuch baue ich selbst, ohne Hilfsagenten.

**Schritte am Gerät (Entwurf):**

**V/1 – Öffnen in Safari (iPhone)**
1. Den Link in Safari öffnen, einmal neu laden.
2. Erwartet: ‚Service Worker: steuert die Seite‘ · ‚Basis: 1‘ · ‚Netz: an‘.

**V/2 – Vom Home-Bildschirm (iPhone)**
1. Teilen → ‚Zum Home-Bildschirm‘, von dort öffnen.
2. Erwartet: dieselben drei Zeilen wie V/1.

**V/3 – Start ohne Netz (iPhone)**
1. Die App ganz schließen, Flugmodus ein, vom Home-Bildschirm öffnen.
2. Erwartet: Die Seite erscheint nach höchstens etwa 3 s mit ‚Basis: 1‘ · ‚Netz: aus‘.

**V/4 – Netz kommt zurück (iPhone)**
1. Bei offener App den Flugmodus ausschalten und bis zu 15 s warten.
2. Erwartet: ‚Netz: an‘.

**V/5 – Update auf eine neue Basis (Stufe 2, iPhone)**
1. Nachdem ich Stufe 2 hochgeladen habe: die App ganz schließen und mit Netz zweimal öffnen.
2. Erwartet: ‚Basis: 2‘. Danach mit Flugmodus öffnen. Erwartet: ‚Basis: 2‘ · ‚Netz: aus‘.

## 5. Fragen

1. Welche Möglichkeit? a (Empfohlen) · b · c
2. Den Versuch in Safari so bauen und in AppDesign hochladen (nur `arbeit/APD-142/`, keine Version)?

---
Nächste Version: keine Punkte bereit · Offen im Backlog: APD-142 (`sw.js`-Basis in Klärung, dann `searchfield`, `scrollanchor`), APD-135, APD-136, APD-148, APD-149 (Priorität 1).
