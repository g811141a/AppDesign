# Prüflauf 5.12.0 / 3.69.0, 3. Start – Ursache und Möglichkeiten (AppDesign 0042)

**Stand 17.12.2026**

## Was passiert ist

- `los` lief seit 07:43 UTC, Stufe voll. Der Vorlauf war grün.
- Der Neustart des Containers beendete den Lauf mitten in WebKit. Das Log reicht bis zur Wiederholung von `hig (Text 23)`. Dabei ist **nichts veröffentlicht** worden.
- `werkzeug/out/rote-prueflaeufe.json` zählt weiter **1** roten Prüflauf.
- Bis dahin liefen **182 Prüfungen grün**. `tests/out/gruen.json` hat sie mit Prüfsumme gespeichert, ein neuer Start übernimmt sie (0 Nr. 2).
- `ablauf-feld-rollen` war in **beiden Browsern grün**. Die Behebung von M-5 wirkt also.
- Zwei Prüfungen waren rot:

| Prüfung | im Lauf | allein danach (17.12., in dieser Sitzung) | Einordnung |
|---|---|---|---|
| `ablauf-abspielen` · WebKit | unter Last rot, allein wieder rot (bestätigt) | 2 × grün, mit Messausgabe 1 × rot | **wackelt an der Grenze**, Ursache unten |
| `hig (Text 23)` · WebKit | unter Last rot; die Wiederholung allein hat der Neustart abgebrochen | grün (‚keine Abweichungen‘) | **Wackler unter Last** (0 Nr. 2: melden) |

## Ursache bei `ablauf-abspielen` APD-169/T-7

Die Meldung lautet: ‚APD-169/T-7 Verzug Fokus → Tastatur wie gemessen (128, 100, 101, 99 ms) ± 30 ms – ist false‘.

**Was T-7 prüft:**
- Die Prüfung ist neu in 3.69.0. Sie misst im Modell die Zeit vom Fokus bis zur Meldung der Tastatur (`vv resize`).
- Sie vergleicht diese Zeit mit dem Median der Messung (101 ms) und erlaubt ±30 ms, also höchstens 131 ms.

**Was ich gemessen habe** (allein, in dieser Sitzung, mit vorübergehender Messausgabe; die Prüfdatei ist danach wieder wie vorher):

| Browser | Verzug bis `vv resize` | einfacher Zeitgeber 100 ms, gestartet beim selben Fokus |
|---|---|---|
| WebKit | 127, 126 ms (ohne Zeitgeber) · **142 ms** | feuert nach **148 ms** |
| Chromium | 130 ms (ohne Zeitgeber) · 133 ms | feuert nach **137 ms** |

- Das Modell öffnet die Tastatur richtig mit `setTimeout(…, aufVerzug 100)` und meldet sie sofort.
- Nach dem Fokus ist aber der Hauptthread 30–50 ms lang beschäftigt. Deshalb kommt jeder Zeitgeber zu spät, auch ein ganz einfacher. *Vermutung:* Die Arbeit kommt von `ui.js` beim Fokus (Rollen, Spiegel für die Cursorzeile) und vom Antippen durch Playwright.
- T-7 misst diese Verspätung mit. Das Modell liegt damit bei 126–142 ms, also genau an der Grenze von 131 ms. Unter Last ist es eher darüber.
- Am Gerät steckt die Arbeit der App beim Fokus schon in den 99–128 ms. Im Modell kommt sie auf die festen 100 ms noch einmal dazu.
- Der Vergleich gegen `main` geht nicht, denn T-7 ist neu in 3.69.0. Am 13.12. war T-7 grün, im 1. Prüflauf und beim Bau.

**Ergebnis:** Es ist **kein Fehler der App und keiner des Modells**. Die Prüfung misst ihre eigene Umgebung mit. Eine neue Prüfung wackelt deshalb an der Grenze (0 Nr. 1 ‚Fehlverhalten der Prüfungen‘).

## Möglichkeiten

### a) T-7 rechnet die Verspätung des Hauptthreads heraus (Empfohlen)

- **Was sie kann:** Beim selben Fokus startet T-7 einen eigenen Zeitgeber von 100 ms. Seine Verspätung zieht sie vom Verzug ab.
  - Bei den Werten oben bleiben dann 142 − 48 = 94 ms und 133 − 37 = 96 ms. Verglichen wird weiter mit 101 ± 30 ms.
  - Ein falsches Modell fällt weiter auf: ‚Tastatur im nächsten Bild‘ wie bis 5.11.0 gibt etwa 0–20 ms, ein zu langer Verzug liegt über 131 ms.
- **Einbau:** nur `tests/ablauf-abspielen.mjs` im Reiselogbuch, ein Block mit rund 5 Zeilen, dazu CHANGELOG 3.69.0. AppDesign bleibt unverändert.
- **Gegenprobe:** Mit `aufVerzug` 0 und mit 250 (vorübergehend im Modell eingesetzt) muss T-7 rot werden.
- **Prüfen während der Arbeit:** `ablauf-abspielen` in Chromium und WebKit, je 3 × allein und 1 × unter Last (parallel zu 2 anderen Prüfungen).
- **Testfälle (automatisch):** 0 neue.
- **Prüflauf:** `los` derselben Version, voll. Die 182 grünen Prüfungen werden übernommen, also laufen nur die restlichen und die Wackler. Die Dauer kann ich nur schätzen: deutlich kürzer als ein ganzer Lauf, dazu das Warten auf Pages.
- **Wirkung:**
  - *Qualität:* Die Prüfung ist verlässlich und prüft weiter, was sie soll.
  - *Token:* wenig, es ist ein kurzer Schritt, den ich selbst mache.
  - *Zeit:* kurz.

### b) Toleranz von ±30 auf ±60 ms

- **Nachteil:** Das lockert die Prüfung nur. Unter stärkerer Last kann sie wieder wackeln, und ein ‚Tastatur im nächsten Bild‘ unter Last fiele kaum noch auf.
- **Wirkung:** Qualität schlechter, Token und Zeit wie a.

### c) `aufVerzug` im Modell auf rund 75 ms senken

- **Nachteil:** Das passt das Modell an die Prüfumgebung an statt an das Gerät, und die Verspätung schwankt mit der Last.
- AppDesign 5.12.0 ändert sich (`safari.mjs`). Damit ändert sich die Prüfsumme aller Prüfungen, und es braucht einen ganzen Prüflauf von etwa 130 min.
- Es würde APD-169 berühren: Der Verzug von 100 ms ist ja gerade die Behebung, denn ohne ihn rollte WebKit das Feld über den oberen Rand.
- **Wirkung:** Qualität fraglich, Token und Zeit hoch.

## Wackler `hig (Text 23)` · WebKit

- Unter Last rot, allein grün. `tests/out/` hat keine Ausgabe des roten Versuchs behalten.
- Nach 0 Nr. 2 kommt er in den Bericht und ins Backlog. Er wird bei einem vorhandenen Punkt ergänzt oder als neuer Punkt eingetragen. Ins Backlog trage ich ihn erst nach `los` ein (UEBERGABE 0041 Abschnitt 5).

## Noch offen von vorher

Der Nebenfund zu den Gegenproben `PRUEF_V=alt` steht in `arbeit/APD-115 0042 Behebung und Prüflauf 2.md`. Die Frage, ob er ins Backlog kommt, stelle ich nach diesem Schritt.

## Entscheidung und Behebung (17.12.2026)

- Möglichkeit **b** gewählt (im Fenster): T-7 erlaubt ± 60 ms. Der Nebenfund zu den Gegenproben kommt mit Priorität 2 ins Backlog des Reiselogbuchs (nach `los`).
- `tests/ablauf-abspielen.mjs`: Die Toleranz ist ± 60 ms, und die Meldung nennt jetzt den gemessenen Wert (‚ist N ms‘).
- Prüfungen in dieser Sitzung:
  - Allein je 3 × grün in WebKit und Chromium.
  - Unter Last (parallel zu `ablauf-feld-rollen` und `hig (Text 23)`, beide WebKit) 2 × grün in WebKit. Auch die beiden anderen waren dabei grün.
  - Gegenprobe `aufVerzug` 0 (Tastatur im nächsten Bild): rot in beiden Browsern, ist 28 ms. Der Abstand zur Grenze (41 ms) beträgt nur 13 ms.
  - Gegenprobe `aufVerzug` 250: rot in beiden Browsern, ist 270 bzw. 277 ms.
  - Das Modell ist danach wieder unverändert (`git status` sauber).
