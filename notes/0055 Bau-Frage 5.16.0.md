# Bau-Frage AppDesign 5.16.0 – Sitzung AppDesign 0055

**Stand 21.12.2026** · Themen APD-174 und APD-171 (Werkzeuge Lagebild und Messung). Noch nichts gebaut.

## Lagebild kurz

- Reiselogbuch **3.72.0** (Fassung 5.15.0), AppDesign **5.15.0**, Zusammenarbeit **3.28.0**. Offene Usertests: **keine**.
- Modell `claude-opus-5-6` (die Übergabe nannte `claude-opus-5-5`), Aufwand hoch, kein Rückfall. Arbeitsgrenze 331.200.
- Nutzungsgrenze: Fünf-Stunden-Grenze ‚allowed‘, Rücksetzung 22.12.2026 03:50 MEZ.
- Einzelheiten: `arbeit/Lagebild 0055.md`.

## Was die Version ändert (beide Möglichkeit a, entschieden in 0054)

1. **APD-174 – ‚nicht messbar‘:** Schreibt die Umgebung keine Sitzungsdatei (Kennung gesetzt, Ordner `projects` fehlt), melden `messung.mjs` und `lagebild.mjs` ‚in dieser Umgebung nicht messbar – Übergabegrenze nicht überwacht, nach dem Thema übergeben‘. Fehlt nur die Datei zur Kennung, sagt eine ℹ-Zeile, dass die neueste andere Datei genommen wurde.
2. **APD-171 – `main` selbst holen:** `lagebild.mjs` holt vor dem Lesen `origin/main` in beiden Repos (Zeitgrenze 30 s). Scheitert das, steht ‚⚠ main nicht geholt (Stand von …)‘ unter ‚Auffälligkeiten‘. Mit `--ohne-netz` wird nichts geholt.
3. **Zusammenarbeit 3.29.0, Abschnitt 2.2** (Wortlaut in 0054 freigegeben):
   - Alt: „… meldet das Werkzeug einen Fehler, steht der Fehler statt der Zahl da.“
   - Neu: „… meldet das Werkzeug einen Fehler, steht der Fehler statt der Zahl da; meldet es ‚nicht messbar‘ (die Umgebung schreibt keine Sitzungsdatei), sagt Claude es im Lagebild und übergibt nach dem Thema.“

**AD-Bean:** keine, weil nur Werkzeuge geändert werden. **Apple-Abgleich:** nicht betroffen (keine Oberfläche). **Usertest:** keiner – in der App ändert sich nichts.

## Testfall-Liste (7 Testfälle (automatisch), dazu Gegenproben)

| Testfall | Ausgang | Erwartet |
|---|---|---|
| APD-174/T-1 | Kennung gesetzt, Ordner `projects` fehlt | `messung.mjs`: Rückgabewert 1, genau ‚nicht messbar …‘, keine ⏱-Zeile |
| APD-174/T-2 | Ordner da, keine Datei | wie bisher ‚keine Sitzungsdaten gefunden‘ |
| APD-174/T-3 | nur Dateien anderer Kennung | Messung wie bisher, dazu ℹ ‚Datei zur Kennung fehlt – neueste genommen‘ |
| APD-174/T-4 | `lagebild.mjs` ohne Ordner | ‚⚠ in dieser Umgebung nicht messbar …‘ unter ‚Auffälligkeiten‘ |
| APD-171/T-1 | `origin` hat einen neueren Commit als der Klon | das Lagebild nennt den neueren Commit |
| APD-171/T-2 | `origin` nicht erreichbar | ‚⚠ main nicht geholt‘, das Lagebild entsteht trotzdem |
| APD-171/T-3 | `--ohne-netz` | kein Holen, keine Warnung |

**Gegenproben:** alte Meldung (APD-174/T-1), alter Hinweis (APD-174/T-4) und fehlendes Holen (APD-171/T-1) bleiben rot.

## Ablauf und Prüfungen

- **Vorprüfung:** knapp, wie in 0054 entschieden – die neuen Testfälle rot gegen den veröffentlichten Stand. Die beiden Prüfdateien brauchen keinen Browser und laufen heute zusammen in unter 1 s.
- **Prüflauf:** Stufe **voll**, `los` ohne `--app` – das Skript prüft 5.16.0 in einer Kopie des Reiselogbuchs. Zuletzt dauerte ein voller Lauf 121:52 min (5.15.0).
- **Veröffentlichen:** nur im Repo AppDesign, über den Zweig `vorbereitung-5.16.0` auf `main`. Dein ‚Ja‘ gilt auch für das Hochladen auf diese beiden Zweige. Das Reiselogbuch bleibt bei 3.72.0 mit Fassung 5.15.0.

## Wer setzt um?

- **a) Ich selbst (Empfohlen):** 4 Dateien mit zusammen 585 Zeilen, rund 10 min. Ein Hilfsagent müsste sich erst einlesen und kostet dadurch mehr Token, ohne die Qualität zu erhöhen. Das ist eine Ausnahme von 0 Nr. 30, denn dort liegt die Grenze bei 3 Dateien – deshalb frage ich.
- **b) Hilfsagent:** wie in der Übergabe vorgesehen und nach dem Wortlaut von 0 Nr. 30.

## Fragen im Fenster

1. Soll ich AppDesign 5.16.0 mit APD-174 und APD-171 erstellen und auf `main` veröffentlichen (Prüflauf Stufe voll)?
2. Wer setzt um – ich selbst oder ein Hilfsagent?
