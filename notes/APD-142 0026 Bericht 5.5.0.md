# Bericht AppDesign 5.5.0 mit Reiselogbuch 3.63.0 (Sitzung AppDesign 0026)

**Bericht:** AppDesign 5.5.0 und Reiselogbuch 3.63.0 sind veröffentlicht.
- **Commits:** AppDesign `d1b4b59`, Reiselogbuch `847df31`.
- **Pages:** beide Läufe ‚success‘ (78 s bzw. 47 s). Das Skript meldet: ‚main enthält die neuen Versionen‘.
- **AD-Bean `serviceworker`:** bringt den gemeinsamen Teil des Service Workers aus der festen Fassung mit. Die `sw.js` des Reiselogbuchs hat jetzt 5 Zeilen statt 69.
  Nach einem Update bleibt kein alter Speicher mehr stehen.
- **Prüflauf voll:** alle 200 Läufe grün in 100:31 min. Zwei Läufe wackeln (rot unter Last, allein grün): `bean-katalog (presentation)` und
  `bausteine-pruefseite (titel-oben)`, beide in WebKit. Beide Prüfungen betreffen nicht den Service Worker.
- **github.io:** Aus dieser Umgebung ist die Seite nicht erreichbar (`curl` ohne Antwort). Die echte Seite prüfst du mit P-133/0.

Bitte die App ganz schließen und neu öffnen.

## Alle Änderungen

**AppDesign 5.5.0**
- **`v5/serviceworker.js`** (neu): `AD.createServiceWorker({ cache, fassung, files })`, nur lesen `timeout` (3000 ms) und `stored`.
  Das Verhalten ist dasselbe wie bisher, die Nachrichten `{ netz }` sind wörtlich gleich. Neu ist `caches.has` vor dem Speichern.
- **Katalog:** `katalog/serviceworker.js` (neu); `katalog/index.html` zeigt bei einer Bean ohne ‚Ausprobieren‘ den Abschnitt ‚Einbinden‘ mit dem Code.
- **`vorlage/index.html`:** Kommentar mit den 5 Zeilen der `sw.js`.
- **`werkzeug/veroeffentlichen.mjs`:** setzt `AD_FASSUNG` in `sw.js` und `AD_VERSION` in `serviceworker.js`.
- **Designrichtlinie 5.5.0:** 11, 14, 15.20, Liste 15, R-1.13, R-10.3 (Wortlaut APD-142/J-6). `README.md`: Wortlaut bestätigt.
- **Prüfungen:**
  - `version.mjs`: APD-142/S-1, Gegenprobe S-2
  - `offline.mjs`: S-3 bis S-5, Gegenprobe S-6 (neu `--gegenprobe offline`)
  - `doku.mjs`: `checkBeans` liest `serviceworker.js`; der Name zum Anlegen gilt ohne Rücksicht auf Groß- und Kleinschreibung (bestätigt)
  - außerdem `schnittstelle.mjs`, `katalog.mjs`, Selbsttest S-8, `tests/README.md`

**Reiselogbuch 3.63.0**
- **`sw.js`:** 5 Zeilen mit der Bean `serviceworker`.
- **`index.html` und Prüfdateien:** Fassung 5.5.0.
- **`CLAUDE.md` 3.11.0:** Wortlaut bestätigt.

## Apple-Review

- **Keine sichtbare Änderung.** Offline arbeiten wie in den Apple-Apps; die Zeile ‚Offline – alles bleibt auf diesem Gerät‘ und die Meldungen
  ‚Du bist offline‘ / ‚Wieder online‘ bleiben unverändert. Das entspricht der HIG (Feedback ruhig zeigen).
- **Prüfskripte:** `hig` und alle Regel-Prüfungen des Katalogs sind im vollen Lauf grün.

## Durchgerutscht und vor der Veröffentlichung gefunden

- **`tests/doku.mjs` (vom Hilfsagenten):** Ein Kommentar stand in derselben Zeile wie der Vergleich der Spalte ‚Methoden‘ und schaltete ihn ab.
  Keine Prüfung meldet, wenn ein Vergleich wegfällt. Gefunden habe ich es beim Durchsehen des Unterschieds, und vor dem Prüflauf behoben.
- **Nummern ohne Elternnummer:** in meinem CHANGELOG und Zwischenbericht. Der erste `los` brach deshalb vor dem Prüflauf ab, veröffentlicht war nichts.
  Ich hatte `doku-regeln` vor dem Schreiben des CHANGELOG geprüft, nicht danach.

## Usertest P-133 (wörtlich wie im CHANGELOG des Reiselogbuchs)

Link der App: https://g811141a.github.io/ReiseLogBuch/ – bitte in der **App vom Home-Bildschirm**, zuerst die App ganz schließen und neu öffnen.

**P-133/0 – Version prüfen**
1. Auf iPhone und iPad die App ganz schließen (vom unteren Rand nach oben wischen und wegschieben) und mit Netz neu öffnen; steht danach noch die alte Version da,
   die App noch einmal ganz schließen und neu öffnen.
2. In der Startliste (iPhone) bzw. Seitenleiste (iPad) ‚Reiselogbücher‘ oben auf ‚…‘ (Mehr) tippen.
3. Erwartet auf beiden Geräten: unten grau ‚Reiselogbuch · Version 3.63.0 · erstellt am … · AppDesign 5.5.0‘ und kein Fenster ‚Neue Version wird geladen‘. Automatisch geprüft in `version-regeln` und `ablauf-markierung-menues`.

**P-133/1 – Update von 3.62.0: alles noch da (iPad und iPhone)**
1. Nach P-133/0 auf iPad und iPhone die Liste ‚Reiselogbücher‘ ansehen.
2. Ein Reiselogbuch öffnen, das schon vor dem Update da war.
3. Erwartet auf beiden Geräten: alle Reiselogbücher und ihre Einträge sind unverändert da; kein Fenster ‚Neue Version wird geladen‘. Automatisch geprüft in `offline-regeln` (Update auf eine neue Fassung, APD-142/S-5).

**P-133/2 – Start ohne Netz (iPad)**
1. iPad quer, hell: die App mit Netz einmal öffnen (Version 3.63.0 wie in P-133/0) und ganz schließen.
2. Flugmodus ein, die App vom Home-Bildschirm öffnen.
3. Erwartet: die App startet nach höchstens etwa 3 s aus dem Speicher mit der Seitenleiste; unten weiß die Meldung ‚Du bist offline‘ mit ‚Die App arbeitet weiter; alles
   bleibt auf diesem Gerät.‘ und unten in der Seitenleiste grau ‚Offline – alles bleibt auf diesem Gerät‘. Flugmodus bleibt für P-133/4 an. Automatisch geprüft in `offline-regeln`.

**P-133/3 – Start ohne Netz (iPhone)**
1. iPhone hoch, hell: die App mit Netz einmal öffnen (Version 3.63.0 wie in P-133/0) und ganz schließen.
2. Flugmodus ein, die App vom Home-Bildschirm öffnen.
3. Erwartet: die App startet nach höchstens etwa 3 s aus dem Speicher mit der Startliste; unten weiß die Meldung ‚Du bist offline‘ mit ‚Die App arbeitet weiter; alles
   bleibt auf diesem Gerät.‘ und unten in der Startliste grau ‚Offline – alles bleibt auf diesem Gerät‘. Automatisch geprüft in `offline-regeln`.

**P-133/4 – Netz kommt zurück (iPad)**
1. Nach P-133/2 die App auf dem iPad offen lassen (Zeile ‚Offline – alles bleibt auf diesem Gerät‘ sichtbar).
2. Flugmodus aus und bis zu etwa 10 s warten.
3. Erwartet: unten die Meldung ‚Wieder online‘; die Zeile ‚Offline – alles bleibt auf diesem Gerät‘ verschwindet. Automatisch geprüft in `offline-regeln`.

**Offene Usertests:** nur P-133 (oben vollständig).

Bitte zuerst alle Testfälle des Usertests prüfen – neue Punkte setze ich erst um, wenn der Usertest erledigt und gefundene Fehler beseitigt sind.

---
Nächste Version: keine Punkte bereit · Offen im Backlog: Usertest P-133 (Reiselogbuch); APD-142 (nächster Schritt `searchfield`, danach `scrollanchor`), APD-135, APD-136, APD-148, APD-149 (Priorität 1).
