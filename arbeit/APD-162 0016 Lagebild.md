# Lagebild – AppDesign 0016

**04.12.2026** · Sitzung ‚AppDesign 0016 – Startfrage (Empfehlung APD-162)‘

## Versionen

| Teil | Stand |
|---|---|
| Reiselogbuch | **3.60.0**, lädt Fassung **5.0.0** (main `8b19b8b`) |
| AppDesign | **5.1.0** (main `9b123bd`, letzter Pages-Lauf ‚success‘); `v5/` = 5.1.0, `v4/` = 4.71.1 |
| Zusammenarbeit allgemein | 3.22.0 |
| `CLAUDE.md` | AppDesign 2.15.0 |

## Offene Usertests

Keine (in beiden Backlogs ‚Auf iPad und iPhone prüfen: keine‘).

## Backlog-Spitze (`node werkzeug/backlog.mjs`)

- **AppDesign:** Nächste Version – keine Punkte bereit.
  - Priorität 1: APD-135 Konsolidierung 3 · APD-136 AD-Beans gekapselt · APD-148 AD-Bean `backup` · APD-149 Framework mit Steuer-Bean · **APD-162 `los` ohne App prüft nicht**
  - Priorität 2: APD-139, APD-141, APD-142, APD-147, APD-150, APD-155, APD-157, APD-161
  - Priorität 3: APD-70, APD-156 · Später: 20 Punkte
- **Reiselogbuch:** Nächste Version – keine Punkte bereit.
  - Priorität 2: RLB-132 robusteres `sideMenuRow()` · RLB-133 Prüfung ‚nach Abbrechen ist keine Kachel blau‘
  - Priorität 3: RLB-6

**APD-162:** Wird nur AppDesign veröffentlicht (`los` ohne `--app`), startet `veroeffentlichen.mjs` keinen Prüflauf. Bei 5.1.0 liefen deshalb nur die Selbsttests. Künftig soll es auch ohne App einen Prüflauf in der gewählten Stufe geben oder einen Abbruch mit Hinweis, dazu einen Fall im Selbsttest.

## Modell, Aufwand, Nutzungsgrenze, Hooks

- **Modell:** Opus 5.5, eingestellt (`session_context.model`) und tatsächlich (`last_served_model`, alle Aufrufe in der Sitzungsdatei). Kein Rückfall (`model_fallback`).
- **Aufwand:** hoch, eingestellt (`effort_level`) und tatsächlich (`"effort":"high"` in der Sitzungsdatei). `CLAUDE_CODE_EFFORT_LEVEL` ist ungesetzt.
- **Nutzungsgrenze:** 7-Tage-Fenster, Status ‚allowed_warning‘ (knapp), setzt am **10.12.2026 um 07:00 UTC** zurück.
- **Sitzungskette:** Tiefe 7 von 8. Diese Sitzung kann noch genau eine Sitzung starten. Danach öffnest du einen neuen Chat mit dem Starttext.
- **Hooks:** In den Einstellungsdateien stehen keine (nur die Erlaubnis für `create_session`). Es gibt den Stop-Hook der Umgebung.
- **Kontext jetzt:** 155.677 (`messung.mjs`). Bis zur Übergabegrenze 200.000 bleiben gut 44.000. Teuer waren vor allem die zwei Ergebnis-Meldungen der früheren Sitzungen für den Tokenvergleich.

## Prüfumgebung

- ReiseLogBuch geklont (main `8b19b8b`), Playwright 1.56.1 eingerichtet, Verweise auf Chromium-Revision 1243 angelegt.
- Chromium 158, WebKit vorhanden, 4 Kerne.
- Probe `ablauf-leer`: Chromium ‚alles in Ordnung‘, WebKit ‚alles in Ordnung‘.

## Tokenvergleich zu APD-159 (vorläufig)

Quelle: die letzte Ergebnis-Meldung jeder Sitzung (`list_events`, Feld `modelUsage`, Listenpreis) und die Übergaben.

| Sitzung | Arbeit | Kontext bei Übergabe | Kosten (Listenpreis) | Cache gelesen | Cache geschrieben | Ausgabe |
|---|---|---|---|---|---|---|
| 0015 | Bau 5.1.0, 1 Hilfsagent | 190.480 | 6,96 USD | 14,4 Mio. | 0,38 Mio. | 81.000 |
| 0013 | Bau 5.0.0 Teil 2, 1 Hilfsagent, voller Prüflauf | 205.224 | 15,83 USD | 18,5 Mio. | 1,63 Mio. | 91.000 |
| 0012 | Bau 5.0.0 | 353.379 | noch nicht gelesen | – | – | – |
| 0011 | Bau 5.0.0, 4 Hilfsagenten | rund 260.000, nach Zusammenfassung | noch nicht gelesen | – | – | – |

- **Hilfsagent 0015:** 206.683 Token, 45 Werkzeugaufrufe, 13 min.
- **Ergebnis (vorläufig):** 0015 hat weniger als die Hälfte von 0013 gekostet. Am stärksten gesunken ist das Schreiben in den Zwischenspeicher, von 1,63 auf 0,38 Mio.
- **Noch offen:**
  - Ob die Kosten den Hilfsagenten enthalten, weiß ich nicht – ich prüfe es.
  - Die letzte Meldung von 0013 stammt aus einem fortgesetzten Arbeitsprozess. Ob sie die ganze Sitzung zählt, weiß ich nicht – ich prüfe es.
  - 0011 und 0012 sind noch nicht ausgewertet.
  - Die Sitzungen sind nur bedingt vergleichbar: In 0015 lief kein voller Prüflauf, in 0013 schon.
- **Vorschlag:** Den genauen Vergleich macht der Hilfsagent von APD-162 mit, oder ein eigener kurzer Hilfsagent. Eine Ergebnis-Meldung kostet im Hauptkontext viele Token.

## Startfrage – Möglichkeiten

1. **AppDesign 5.1.0 → APD-162 `los` ohne App prüft nicht (Empfohlen):** Priorität 1 und klein. Es schließt die Lücke, durch die 5.1.0 ohne vollen Prüflauf veröffentlicht wurde. Als Nächstes kämen die Möglichkeiten der Umsetzung (0 Nr. 25), dann übernimmt ein Hilfsagent den Einbau (0 Nr. 30). Dazu gehört der genaue Tokenvergleich.
2. **Reiselogbuch 3.60.0 → auf Fassung 5.1.0 heben,** mit vollem Prüflauf. Dabei kommen RLB-132 und RLB-133 mit (Priorität 2).
3. **Ich schreibe im Chat.**
