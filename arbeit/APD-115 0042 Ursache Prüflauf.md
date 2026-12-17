# Ursache Prüflauf 5.12.0 / 3.69.0 rot – AppDesign 0042

**Stand 13.12.2026** · Sitzung ‚AppDesign 0042 – Prüflauf 5.12.0 rot‘

## Lagebild (kurz)

| Teil | Stand |
|---|---|
| Reiselogbuch | veröffentlicht 3.68.0 (`main` `a7aca2e`); **3.69.0** vorbereitet, Zweig `vorbereitung-3.69.0` (`4540d14`) |
| AppDesign | veröffentlicht 5.11.0; **5.12.0** vorbereitet, Zweig `vorbereitung-5.12.0` (`7aff935`); `main` `0b50d57` |
| Zusammenarbeit · `CLAUDE.md` | 3.26.0 · AppDesign 2.18.0, Reiselogbuch 3.12.0 |
| Offene Usertests | keine veröffentlichten. Das Werkzeug meldet ‚⚠ P-139‘: Der Test gehört zu 3.69.0 und entsteht erst mit der Veröffentlichung. |
| Backlog | Nächste Version: keine Punkte bereit. Priorität 1: APD-135, APD-136, APD-142, APD-147, APD-149 |
| Modell, Aufwand | `claude-opus-5-5`, Aufwand hoch (eingestellt und tatsächlich), kein Rückfall |
| Nutzungsgrenze | `allowed_warning`, 7-Tage-Fenster, Zurücksetzen **17.12.2026 07:00 UTC** (`get_session`) |
| Autocompact | an, `CLAUDE_AUTOCOMPACT_PCT_OVERRIDE` 80 %. `get_session` nennt diesmal keine Schwelle (in 0041 waren es 784.000, über der Übergabegrenze von 500.000) |
| Sitzungskette | Tiefe 6 von 8 |

Ganzes Lagebild: `arbeit/Lagebild 0042.md`.

## Ergebnis in einem Satz

Die App rollt richtig und genau wie in 3.68.0. Die Prüfung APD-115/M-5 verlangt etwas, das am iPhone quer mit der gemessenen Tastatur (292 px) **nicht möglich** ist. Sie berücksichtigt nicht die festgelegte Rangfolge in `ui.js` bei Platzmangel. Es ist **kein Fehler der App**, sondern eine Lücke der Prüfung, die erst das genauere Modell sichtbar macht.

## Belege (alle in dieser Sitzung gelaufen, nur Chromium, iPhone quer)

| Lauf | `ui.js` | Tastatur im Modell | Ergebnis M-5 |
|---|---|---|---|
| 1. Zweig 3.69.0 / 5.12.0 | 5.12.0 | 292 (neu, gemessen) | **rot**: Cursorzeile 68–105 px (mit ½ Zeile), Fensterkopf 43, Tastatur 101 |
| 2. Zweig 3.69.0 / 5.12.0 | 5.12.0 | 276 (alt) | grün (‚alles in Ordnung‘) |
| 3. `main` 3.68.0 / 5.11.0 | 5.11.0 | 292 (zum Vergleich eingesetzt) | **rot, genau dieselben Zahlen** 68–105 / 43 / 101 |

Die Änderungen am Modell sind danach wieder zurückgenommen (`git status` sauber). Im Prüflauf war die Prüfung auch in WebKit bestätigt rot (Log `werkzeug/out/los-5.12.0.log`, Zeilen 137–141, 221). Alle anderen Fälle von `ablauf-feld-rollen` sind auch mit 292 grün.

## Rechnung

- Sichtbar über der Tastatur: 43 bis 101 px, also **58 px**.
- Benötigt: Fokus-Schatten des Felds **25 px**, dann eine Cursorzeile (rund 24,7 px), dann eine halbe Zeile. Das sind **rund 62 px**.
  - Die 25 px Schatten nennt der Kommentar in `ui.js` bei `fokusRand` (‚Reiselogbuch: Schatten 25 px‘).
  - Die Zeilenhöhe folgt aus 105 − 68 = 37 px für 1½ Zeilen.
  - Dazu passt die gemessene Oberkante der Zeile: 68 = 43 + 25.
- 62 > 58, also passen Schatten, Zeile und halbe Zeile **nicht** zusammen über die Tastatur.
- `ui.js` macht dann seit 5.0.0, was der Kommentar bei `feldZeigen` festlegt (APD-151): ‚Reicht der Platz nicht für beides (am iPhone quer …), bleibt die Zeile mit dem Cursor oben unter Umrandung und Schatten‘.
  - Die Cursorzeile steht ganz sichtbar bei 68–93 px.
  - Die halbe Zeile darunter reicht 4 px unter die Tastatur.
- **Warum es vorher grün war:** Mit der alten Tastatur von 276 px lag die Tastatur bei 117 px. `ui.js` war auch da schon in diesem Notfall-Zweig, denn sein eigener Abstand von 16 px lässt nur 17 px Platz. Die halbe Zeile passte aber zufällig noch über die Tastatur. Die Prüfung war also nur durch Glück grün.
- **Am Gerät:** Seit 5.0.0 sieht der Nutzer genau dieses Bild: Die Cursorzeile ist sichtbar, die halbe Zeile darunter ist 4 px verdeckt. Das hat die Messung von APD-169 nicht einzeln erfasst, sie hat keine Zeilenlage. *Vermutung:* Es ist am Gerät nie aufgefallen, weil die Cursorzeile selbst sichtbar bleibt.

## Möglichkeiten

### a) Prüfung M-5 an die Rangfolge anpassen (Empfohlen)

- **Was sie kann:** Die Prüfung prüft, was `ui.js` festlegt. Reicht der Platz (Tastatur − Fensterkopf − Schatten ≥ 1½ Zeilen), bleibt alles wie bisher. Reicht er nicht, verlangt sie:
  - die Cursorzeile ganz über der Tastatur,
  - ihre Oberkante nicht über dem Schatten (≥ Fensterkopf + Schatten),
  - dazu eine Meldung ‚ℹ halbe Zeile N px unter der Tastatur (Platz M px)‘.
- **Einbau:** nur `tests/ablauf-feld-rollen.mjs` im Reiselogbuch (ein Block, rund 10 Zeilen). Dazu die Zeile M-5 in `arbeit/APD-115 Testfall-Liste.md` und CHANGELOG 3.69.0. AppDesign 5.12.0 bleibt unverändert.
- **Gegenprobe:** Eine Cursorzeile unter der Tastatur oder unter dem Schatten bleibt rot. Dafür setze ich vorübergehend eine falsche Lage ein. Dazu kommt die bestehende Gegenprobe `PRUEF_V=alt`.
- **Testfälle (automatisch):** 0 neue, M-5 bekommt einen zweiten Zweig.
- **Prüfen während der Arbeit:** `ablauf-feld-rollen` in allen 4 Ansichten, Chromium und WebKit, plus Gegenprobe.
- **Prüflauf:** `los` derselben Version, voll. Grüne Ergebnisse werden übernommen (B), also laufen nur die geänderte Prüfung und die Wackler neu. Die Dauer kann ich nur schätzen: deutlich unter den 137 min des 1. Laufs, dazu das Warten auf Pages.
- **Wirkung:**
  - *Qualität:* Die Prüfung ist richtig und nicht mehr vom Zufall abhängig. Ein echter Fehler bleibt rot.
  - *Token:* wenig. Es ist ein kurzer Schritt, den ich selbst mache, ohne Hilfsagent.
  - *Zeit:* am kürzesten.

### b) `ui.js` ändern: halbe Zeile vor dem Schatten

- **Was sie kann:** Wird es knapp, steht die halbe Zeile über der Tastatur, und der Schatten ist oben 4 px abgeschnitten (21 von 25 px sichtbar).
- **Nachteil:** Das widerspricht APD-73 (P-69/3 quer: der Schatten wurde abgeschnitten, Rückmeldung des Nutzers) und der Festlegung APD-151.
- **Einbau:** AppDesign 5.12.0 `v5/ui.js` und `fassung`, dazu CHANGELOG und ein Testfall (User) am Gerät.
- **Wirkung:**
  - *Qualität:* eine neue Abweichung am Gerät.
  - *Token und Zeit:* hoch. `ui.js` ändert die Prüfsumme aller Prüfungen, also wieder ein voller Prüflauf von etwa 130 min.

### c) Modell zurück auf 276 px

- **Nicht empfohlen:** Gemessen sind 292 px (APD-169, fünf Mal gleich). Ein falsches Modell würde den Befund nur verstecken (0 Nr. 20).

## Nach dem Ja (Möglichkeit a)

1. Die Prüfung ändern, dann in 4 Ansichten × 2 Browsern prüfen, dazu die Gegenprobe.
2. Testfall-Liste M-5 und CHANGELOG 3.69.0 ergänzen (Prüfung geändert, Grund). Danach Commit und Push auf beide Vorbereitungs-Zweige.
3. `node werkzeug/veroeffentlichen.mjs stufe --app reiselogbuch`, dann `los --app reiselogbuch` im Hintergrund. Es ist der 2. Prüflauf von 5.12.0. Dazu ein Wächter für höchstens 2 h.
4. Nach Grün: Bericht mit Usertest P-139, dann die lokalen Vorbereitungs-Zweige löschen.

**Zu 0 Nr. 1 ‚Fehlverhalten der Prüfungen‘:** Die Ursache ist eine Lücke der Prüfung (Glückstreffer durch 16 px Spielraum), kein Wackler. Die Behebung ist Möglichkeit a als Korrektur in derselben Version.

## Nachtrag 17.12.2026: Abbruch des Neustarts im Vorlauf

Der Neustart am 13.12. brach nach 1 min im Vorlauf ab. `doku-regeln` beanstandete eine Nummer ohne Elternnummer in `UEBERGABE.md` Zeile 31; die Datei kam erst beim Zusammenführen von `main` in den Zweig. Das ist kein Befund an App oder Prüfungen. Behoben in `UEBERGABE.md`, der Vorlauf ist danach grün. Einzelheiten: `arbeit/APD-115 0042 Behebung und Prüflauf 2.md`.
