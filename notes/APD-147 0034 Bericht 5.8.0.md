# Bericht – AppDesign 5.8.0 · Reiselogbuch 3.66.0 (Sitzung 0034, 10.12.2026)

**Veröffentlicht:** AppDesign 5.8.0 (Commit `d6225b6`, Pages 78 s), Reiselogbuch 3.66.0 (Commit `6886382`, Pages 63 s).
**Prüflauf voll:** alle 202 Läufe grün in 127:23 (bis zu 3 gleichzeitig, erst Chromium, dann WebKit). **Kein Wackler** – nichts zu melden (Meldepflicht 0 Nr. 2).

## Was sich geändert hat

- **APD-147 A – rote Läufe sofort allein** (`tests/lauf.mjs`): ein roter Lauf wird sofort ohne Last wiederholt (keine neuen Läufe, die laufenden laufen zu Ende).
  Wieder grün = ‚⚠ wackelt‘ (Ausgabe bleibt in `tests/out/wackelt-<Name>-<Browser>.txt`), wieder rot = **bestätigt rot**; Abbruch ab dem 3. bestätigt roten Lauf.
  Die Wiederholung am Ende fällt weg. Selbsttest APD-147/T-1 bis T-9.
- **Meldepflicht** (`werkzeug/veroeffentlichen.mjs`): `los` merkt sich Wackler in `werkzeug/out/wackler.json`; `vorbereiten` bricht ab, solange ein Wackler
  in keinem offenen Backlog-Punkt steht (AppDesign oder App). Selbsttest APD-147/T-10 bis T-12.
- **Regeln:** Zusammenarbeit 3.24.0 (0 Nr. 2, Wortlaut APD-147/W-1), CLAUDE.md 2.18.0 (Wortlaut APD-147/W-2: 130 min, Kerne − 1).
- **Nebenbei behoben** (`tests/doku.mjs`, APD-158/T-1): falscher Alarm ‚statt X steht X‘, wenn ReiseLogBuch-Import daneben liegt – der letzte Block endete mit
  einem Zeilenumbruch. Fiel bisher nicht auf, weil Import vor dieser Sitzung nie daneben geklont war.
- **Reiselogbuch 3.66.0:** nur Fassung 5.7.0 → 5.8.0 und die Texte der Prüfungen. Die App selbst ändert sich nicht.

## Hinweise des Hilfsagenten

- Treffer im Backlog: Prüfname als ganzes Wort, Teil genau, Browser ohne Groß/klein – alles auf derselben Zeile.
- Die Haupt-`README.md` (Zeile 21) und `tests/README.md` (Zeile 175) beschreiben die Wiederholung noch allgemein; nicht geändert, kein Widerspruch.
- Die Meldepflicht-Zeile nennt `los` nur bei grünem Ende.

## Apple-Review

Keine Änderung an der Oberfläche – nichts zu prüfen.

## Usertest P-136

Link: https://g811141a.github.io/ReiseLogBuch/ – in der **App vom Home-Bildschirm**, zuerst die App ganz schließen und neu öffnen.

**P-136/0 – Version prüfen**
1. Auf iPhone und iPad die App ganz schließen (vom unteren Rand nach oben wischen und wegschieben) und mit Netz neu öffnen; steht danach noch die alte Version da,
   noch einmal ganz schließen und neu öffnen.
2. In der Startliste (iPhone) bzw. Seitenleiste (iPad) ‚Reiselogbücher‘ oben auf ‚…‘ (Mehr) tippen.
3. Erwartet auf beiden Geräten: unten grau ‚Reiselogbuch · Version 3.66.0 · erstellt am … · AppDesign 5.8.0‘ und kein Fenster ‚Neue Version wird geladen‘.

Das Ergebnis kannst du auch erst in der nächsten Sitzung melden.

## Aufgeräumt

Lokale Vorbereitungs-Zweige `vorbereitung-5.8.0` und `vorbereitung-3.66.0` gelöscht.

## Weiter

Die Übergabe ist fällig (messung: ‚⚠ Übergabe fällig‘). Nächste Sitzung 0035: Usertest P-136 auswerten, dann APD-147 zählen (jede Prüfung Bean oder App,
mit Zeiten), danach über B, E und eine Regel zum Ausmustern entscheiden.

Nächste Version: offen. Im Backlog: APD-147 zählen, dann B · APD-142 Schritt 3 · RLB-134 · APD-167 · APD-168 …
