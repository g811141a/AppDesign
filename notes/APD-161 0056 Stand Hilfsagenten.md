# APD-161 / APD-176 – Stand des Hilfsagenten (Sitzung AppDesign 0056)

## Erledigt

- **APD-176** in `tests/ablauf.mjs`: `oeffne` in `checkNavigation` wartet auf ‚Zeile sichtbar und ruhig‘ (höchstens 5 s), sonst Meldung ‚APD-61 Startliste nach <Schritt> nicht
  sichtbar‘ und geordnetes Ende von `checkNavigation` (bisherige Meldungen bleiben erhalten). Aufrufe `PRUEF_GEGENPROBE=navigation:startlisteSpaet | startlisteWeg | startlisteOhneWarten`.

## Prüfungen APD-176 (iPhone hoch hell, Text 53, nur diese Ansicht)

| Lauf | alter Stand | neuer Stand |
|---|---|---|
| ohne Eingriff, Chromium | grün, 36,8 s | grün, 37,0 s |
| ohne Eingriff, WebKit | grün, 40,2 s | grün, 37,4 s |
| APD-176/T-1 (Liste 1 s später), Chromium | **grün** (Playwright wartet selbst, 1,45 s je Klick) | grün (1027–1051 ms gewartet) |
| APD-176/T-1, WebKit | – | grün (1018–1044 ms gewartet) |
| APD-176/T-2 (Liste bleibt weg), Chromium | rot: Abbruch `locator.click` nach 30 s, bisherige Meldungen verloren | rot nach 5036 ms mit eigener Meldung |
| APD-176/T-2, WebKit | – | rot nach 5039 ms mit eigener Meldung |
| Gegenprobe `startlisteOhneWarten`, Chromium | – | rot, 14 Fehler (‚vor dem Antippen nicht sichtbar‘) |

Folgerung: Die Vermutung der Vorlage ‚Zurückgleiten endete unter Last später‘ erklärt den Wackler nicht – ein Klick von Playwright wartet selbst bis zu 30 s auf die Zeile.

`ablauf-navigation` ganz (normale Schrift, neuer Stand, beide Browser zugleich): Chromium grün 3:58 min, WebKit grün 3:57 min.

## APD-161 (`ReiseLogBuch/tests/ablauf-feld-rollen.mjs`, `pfeilFaelle`) – fertig, APD-161/T-10 rot wegen eines Fehlers in `v5/ui.js`

| Testfall | 5.16.0 (Chromium / WebKit) | Gegenprobe `PRUEF_V=4.71.1` (Chromium / WebKit) |
|---|---|---|
| APD-161/T-1 iPhone quer, Quartier −10 | grün / grün (→ 24,6 / 24,0 px, soll 25, ein Schub −35) | rot (Schübe −10, −25) / grün |
| APD-161/T-2 iPhone quer, Quartier 5 | grün / grün (ein Schub −20) | grün / grün |
| APD-161/T-3 iPhone quer, Quartier 40 | grün / grün (ein Schub +15 bis zum Schatten, Feld zu hoch – Vorlage sagte ‚unverändert‘) | rot (Schübe 28, −13) / grün |
| APD-161/T-4 iPhone hoch, Kommentar −10 | grün / grün (→ 25, ein Schub −35) | rot / rot (bleibt −10, halb verdeckt) |
| APD-161/T-5 iPhone hoch, Kommentar 5 | grün / grün (→ 25, ein Schub −20) | rot / rot (bleibt 5, Schatten abgeschnitten) |
| APD-161/T-6 iPhone hoch, Kommentar 40 | grün / grün (unverändert) | grün / grün |
| APD-161/T-7 iPad quer, Kommentar −10 | grün / grün (→ 25, −35) | rot / rot (halb verdeckt) |
| APD-161/T-8 iPad quer, Kommentar 5 | grün / grün (→ 25, −20) | rot / rot (Schatten abgeschnitten) |
| APD-161/T-9 iPad quer, Kommentar 40 | grün / grün (unverändert) | grün / grün |
| APD-161/T-10 langer Verlauf | **rot / rot**: zwei Schübe – iPhone hoch −22, 33 / −22, 24; iPad quer −22, 96 / −22, 87; iPhone quer −22, 321 / −22, 312 | iPhone quer rot / rot (Cursorzeile 48–73 statt ab 68 px), iPhone hoch und iPad quer grün |

‚Halb verdeckt‘ in APD-115/M-7 (Ort höher als der sichtbare Teil) ist jetzt rot statt ℹ: Gegenprobe WebKit iPhone quer rot (Oberkante 30 px, Fensterinhalt ab 43 px).

**Ursache APD-161/T-10 (gemessen):** Fokus ohne Antippen und ohne Tab (Pfeil, Fokus durch die App): der Hörer zu APD-126/W-2 (`v5/ui.js` Zeile 469–479) setzt den Cursor erst per `setTimeout` ans
Ende. Der `focusin`-Hörer zum Rollen (seit 5.0.0, APD-151, Zeile 4395 → `feldZeigen`) rollt vorher für die Cursorzeile am Anfang (0/322, −22 px); mit der nächsten Meldung von Safari (rund 38 ms)
rollt `feldZeigen` für die Zeile am Ende – zweiter Schub. Probe nur in einer Kopie: vor Zeile 477 `if (f.selectionStart === f.selectionEnd) ceEnde(f);` → APD-161/T-1 bis APD-161/T-10 in beiden
Browsern grün (ein Schub). Nicht eingebaut, nicht gegen `checkCursorEnde` geprüft.

Dauer `ablauf-feld-rollen` (beide Browser zugleich): vorher Chromium 3:28, WebKit 3:47 min; nachher 3:59 und 4:22 min.

`doku-regeln`: in Ordnung.

## Offen

- Entscheidung zu APD-161/T-10 (ui.js berichtigen); bis dahin ist `ablauf-feld-rollen` rot und ein Prüflauf mit `los` bricht dort ab.
- Aufgefallen: Gegenprobe `PRUEF_V=alt` in `ablauf-feld-rollen` wirkt nicht mehr (sie ersetzt `fassung/4.56.0/ui.js`, geladen wird 5.16.0) – die alten Fälle bleiben grün. Ebenso gebaut (nicht ausgeführt):
  `regeln-ablauf` (4.57.0).
