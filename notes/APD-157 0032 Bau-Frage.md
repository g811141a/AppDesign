# Bau-Frage – AppDesign 5.7.0 und Reiselogbuch 3.65.0

Stand 10.12.2026 · Sitzung AppDesign 0032

## Was gebaut wird (Möglichkeit a, gewählt im Fenster)

**AppDesign 5.7.0** (Stufe voll):
1. **Nachstellen** der vier Wackler in WebKit unter Volllast (4 gleichzeitig) gegen 3.64.0; Ausgabe in `arbeit/` gesichert.
2. **`tests/pruefe.mjs`, `tests/hig.mjs`:** `measure()` prüft im selben Bild, in dem es misst, dass keine Animation läuft – sonst erneut `ruhe()` mit Obergrenze.
3. **`tests/lauf.mjs`:** Standard höchstens Kerne − 1 gleichzeitig (APD-147/W-2), Selbsttest.
4. **`werkzeug/veroeffentlichen.mjs`:** dritter `los` derselben Version nach zwei roten bricht ohne `arbeit/<Thema> <Chatnummer> Ursache Prüflauf.md` ab (APD-147/W-4), Selbsttest.
5. **Zusammenarbeit 3.23.0:** APD-147/W-1 bis W-5 wie genehmigt (`arbeit/APD-147 0031 Wortlaut Regeln.md`).
6. AD-Bean: keine, weil nur Prüfungen und Werkzeuge geändert werden.

**Reiselogbuch 3.65.0** (Stufe voll): Fassung 5.6.0 → 5.7.0 (Rückfrage nach 0 Nr. 10 mit dieser Frage); die vier Prüfdateien `ablauf-markierung-menues`,
`ablauf-blatt`, `ablauf-drehen-iphone` und der Teil `hig (Text 23)` warten auf den Zustand statt fester Zeiten. Usertest P-135 nur mit /0 ‚Version prüfen‘.

Testfall-Liste APD-157/T-1 bis T-12: `arbeit/APD-157 0032 Möglichkeiten und Testfall-Liste.md`.

**Ablauf:** Bau mit einem Hilfsagenten (Opus 5.5, Aufwand hoch, einzeln, Stand-Datei, 2-h-Erinnerung, 0 Nr. 30); danach `los --app reiselogbuch`
(ab 5.7.0 von selbst Kerne − 1, bis dahin `--jobs 3`). Voller Prüflauf zuletzt 129:01 min mit 3 gleichzeitig.

## Priorität (0 Nr. 24)

| Thema | heute | Empfehlung | Grund |
|---|---|---|---|
| APD-147 Schneller prüfen | 2 | **1** | trifft jeden Bau: weniger Fehlalarme (Qualität), weniger Auswertung (Token), kürzere Läufe (Zeit) |
| APD-166 Vorlage: Kacheln mit ‚0 Treffer‘ in der Suche in allen | 3 | **3** (bleibt) | betrifft nur die Vorlage, keine App |

## Backlog

Nächste Version 5.7.0: 2 Punkte bereit (APD-157 F, APD-147 Wortlaut W-1 bis W-5) · Offen im Backlog: Priorität 1 APD-135, APD-136, APD-142 (Schritt 3 `scrollanchor`),
APD-148, APD-149; Reiselogbuch RLB-134 (2).
