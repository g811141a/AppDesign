# Bericht – AppDesign 5.4.0 · Reiselogbuch 3.62.0 (Sitzung AppDesign 0023)

AppDesign 5.4.0 und Reiselogbuch 3.62.0 sind veröffentlicht: Commit `4272036` (Pages ‚success‘, 78 s) und `3d896e7` (Pages ‚success‘, 47 s).
Der volle Prüflauf war grün: 200 Läufe in 105:44 min, Chromium und WebKit. Zwei Läufe waren unter Last rot und allein grün, gelten also als ‚wackelt‘ (APD-85):
`offline-regeln` in WebKit (Ausgabe `tests/out/wackelt-offline-regeln-webkit.txt`) und `ablauf-blatt (iPhone)` in WebKit (`tests/out/wackelt-ablauf-blatt-iPhone-webkit.txt`).
Neu ist die AD-Bean `application`. Sie übernimmt Versionsprüfung, Versionszeile und Start aus der App. Sichtbar ändert sich nichts. **Bitte die App ganz schließen und neu öffnen.**

## Alle Änderungen

- **`v5/ui.js`:** neu `AD.createApplication({ name, version, built, requires, serviceWorker })`.
  - Beim Anlegen prüft die Bean die geladene Fassung von `ui.js` und `design.css`. Passt sie nicht, erscheint das Fenster ‚Neue Version wird geladen‘ mit einem Text für alle Apps, auch wenn danach im Skript ein Fehler auftritt.
  - `versionItem()` liefert die Versionszeile.
  - `launch()` wendet die Darstellung an, setzt `scrollRestoration` und meldet den Service Worker an (nur unter https).
  - Nur lesen: `loaded`, `outdated`. Ereignis: `mismatch`.
- **Katalog:** neue Datei `katalog/application.js`; `createApplication` steht in `schnittstelle.json`.
- **Vorlage:** nutzt die Bean.
- **Reiselogbuch `index.html`:** 2449 → 2441 Zeilen. Die App nutzt die Bean (`AD.createApplication` direkt nach `AD_NEEDED`, `versionItem()`, `launch()`). `persist` bleibt in der App. Alle Dateien laden Fassung 5.4.0.
- **Designrichtlinie allgemein 5.4.0:** Abschnitt 11 (Service Worker, Versionskopplung) und die neue Zeile `application` in der Liste der AD-Beans (15), Wortlaut wie freigegeben.
- **Prüfungen:**
  - `version.mjs`: APD-142/A-1 bis A-4.
  - `start.mjs` und `offline.mjs`: APD-142/A-5.
  - `pruefseite.mjs`: APD-142/A-8.
  - Neue Gegenprobe `--gegenprobe version` (G-1). Sie wurde vor der Veröffentlichung rot, wie sie soll.

## Apple-Review

- **Versionsprüfung und Hinweis:** weicht ab, weil eine Web-App Teile verschiedener Stände laden kann. Apple braucht so etwas nicht, weil der App Store Updates liefert. Das ist ein Nachbau wie bisher, Text und Aussehen sind unverändert.
- **Versionszeile im Mehr-Menü:** entspricht der bisherigen Regel (R-10.3); unverändert.
- **Start (`launch()`):** entspricht HIG; ohne sichtbare Änderung. Vorbild ist der Start in `UIApplication` (`didFinishLaunching`).
- **HIG- und Regel-Prüfskript:** `hig.mjs` und alle Regeln des Katalogs waren im vollen Lauf grün.

## Offene Usertests

**P-132 – Reiselogbuch 3.62.0 mit AppDesign 5.4.0.** Link: https://g811141a.github.io/ReiseLogBuch/ – in der App vom Home-Bildschirm, vorher die App ganz schließen und neu öffnen.

**P-132/0 – Version prüfen**
1. Auf iPhone und iPad die App ganz schließen (vom unteren Rand nach oben wischen und wegschieben) und mit Netz neu öffnen.
2. In der Startliste (iPhone) bzw. Seitenleiste (iPad) ‚Reiselogbücher‘ oben auf ‚…‘ (Mehr) tippen.
3. Erwartet auf beiden Geräten: unten grau ‚Reiselogbuch · Version 3.62.0 · erstellt am … · AppDesign 5.4.0‘ und kein Fenster ‚Neue Version wird geladen‘.

**P-132/1 – Versionszeile schaltet den Messmodus frei (iPad)**
1. iPad quer, hell; in der Seitenleiste ‚Reiselogbücher‘ oben auf ‚…‘ (Mehr) tippen.
2. Die Versionszeile ‚Reiselogbuch · Version 3.62.0 · …‘ lange drücken.
3. Erwartet: Im Mehr-Menü erscheint der Eintrag zum Messmodus.

**P-132/2 – Start ohne Netz (iPhone)**
1. Auf dem iPhone die App einmal mit Netz öffnen und ganz schließen.
2. Flugmodus ein, die App vom Home-Bildschirm öffnen.
3. Erwartet: Die App startet aus dem Speicher mit der Startliste; unten steht ‚Offline – alles bleibt auf diesem Gerät‘. Danach den Flugmodus ausschalten.

Bitte zuerst alle Testfälle des Usertests prüfen – neue Punkte setze ich erst um, wenn der Usertest erledigt und gefundene Fehler beseitigt sind.

## Auffällig (für später, einzeln vorschlagen)

- Eine geladene `ui.js` ohne `createApplication` bzw. eine fehlende `ui.js` zeigt keinen Hinweis (wie bisher bei fehlender `ui.js`).
- Das Ereignis `mismatch` wird nur im Katalog sichtbar, nicht automatisch geprüft.
- `tests/README.md` nennt die neuen Fälle von `version.mjs` und die Gegenprobe `version` noch nicht.
- Die zwei Wackler oben; ihre Ausgaben lagen nur lokal in `ReiseLogBuch/tests/out/` (nicht im Repo).
