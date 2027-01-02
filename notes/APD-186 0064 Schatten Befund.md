# APD-185 und APD-186 – Farbe beim Drücken und Schatten: Befund und Entscheidung

Sitzung AppDesign 0064 · 22.12.2026 · **nichts gebaut** · gemessen am Reiselogbuch (Stand 5.19.0) in Chromium, iPad quer, nicht am Gerät
Bilder: `arbeit/APD-186 0064 Schatten hell.png`, `arbeit/APD-186 0064 Schatten dunkel.png`

## Entscheidung (Nutzer 22.12.2026, im Fenster)

- **Wunsch (im Chat):** Farbige Schaltflächen behalten beim Drücken ihre Farbe. Alle Schatten sehen gleich aus, oben steht nur eine Abgrenzung. Schatten stehen
  nur im CSS von AppDesign, nie in der App.
- **Licht:** Variante B, gerade von oben. Das ersetzt das ‚von links oben‘ aus dem Chat.
- **Ebenen:** gleiche Form, höher = länger (Fenster, Menüs, gedrückte Schaltflächen).
- **Noch keine Freigabe** zum Bau, zum Wortlaut der Regeln und zu den genauen Werten.

## Probewerte im Bild (B, hell)

- Kachel und Schaltfläche: `0 0 0 .5px rgba(0,0,0,.10), 0 2px 2px rgba(0,0,0,.10), 0 9px 16px -7px rgba(0,0,0,.30)`
- Rot und Blau: dieselbe Form ohne Linie, `rgba(215,0,21,.60)` bzw. `rgba(0,122,255,.60)`
- Gedrückt: `0 14px 20px -8px`, bei Rot in Rot
- Wischaktionen: Kasten schneidet erst 24 px außerhalb ab (`clip-path: inset(-24px)` statt `overflow: hidden`), in WebKit noch nicht geprüft
- Fenster und Menüs: noch ohne Muster

## 1. Farbige Schaltfläche beim Drücken: Fehler bestätigt

- **Löschen in der Wischaktion** verliert beim Drücken das Rot. Hell wird sie weiß, das weiße Icon ist dann nicht mehr zu sehen. Dunkel wird sie grau.
- **Derselbe Fehler** trifft die blaue Schaltfläche im Backup-Hinweis am iPhone: weiße Schrift auf Weiß.
- **In Ordnung** sind die Hauptaktion, Löschen in Sprechblasen und die Backup-Kachel in der Seitenleiste.
- **Ursache:** Beim Drücken bekommt jede Schaltfläche eine helle Fläche. Ausgenommen sind nur zwei Klassen (`.primary`, `.danger`), diese beiden Schaltflächen heißen anders.
- **Vorschlag:** Jede gefüllte Schaltfläche behält ihre Farbe. Eine Prüfung geht alle farbigen Schaltflächen durch.

## 2. Schatten: deine Vermutung stimmt

So weit reicht der Schatten über den Rand hinaus (hell):

| | oben | unten | links und rechts |
|---|---|---|---|
| Weiße Schaltfläche | **25 px** | 31 px | 28 px |
| Kachel | 16 px | 32 px | 24 px |
| Gewählte Kachel (blau) | 13 px | 23 px | 18 px |
| Rote Schaltfläche | **9 px** | 19 px | 14 px |

- **Warum er abgeschnitten wirkt:** Er wird wirklich abgeschnitten. Die Wischaktionen liegen in einem Kasten, der genau so hoch ist wie die Kachel (62 px) und
  alles darüber hinaus abschneidet. Über der Schaltfläche sind nur 2 px frei, der Schatten bräuchte 25 px.
- **Gedrückt** ragt die Schaltfläche selbst 4,6 px über den Kasten und wird oben ebenfalls abgeschnitten.

## 3. Wo die Schatten festgelegt sind

- **App:** keine eigenen Schattenwerte. Die Tabelle nutzt den Wert aus AppDesign. Die Ansicht eines gesperrten Reiselogbuchs hat eine eigene 1-px-Randlinie, keinen Schatten.
- **AppDesign:** alles in `design.css`, aber uneinheitlich. Es gibt vier benannte Schatten (Schaltfläche, Kachel, Blau, Rot) und dazu sechs fest eingetragene
  (gedrückt, angehoben, Smiley-Kreis, Großanzeige, Fenster, Schieben der Ansicht).

## 4. Vorschlag

- **Ein Schatten für alles**, an einer Stelle in `design.css`. Farbige Schaltflächen bekommen dieselbe Form in ihrer Farbe.
- **Oben kein Schatten**, nur eine feine Linie zur Abgrenzung.
- **Wischaktionen** schneiden Schatten und gedrückte Schaltfläche nicht mehr ab.
- **Prüfung:** Kein Schatten außerhalb der gemeinsamen Werte, weder in `design.css` noch in der App.

Zwei Varianten für das Licht:

- **A – von links oben:** wie von dir beschrieben, der Schatten fällt nach rechts unten.
- **B – gerade von oben (gewählt):** näher an Apple. Der Wert, den wir in Apple Mail gemessen haben, fällt gerade nach unten.

Beide lösen das Abschneiden. Im Bild ist der Unterschied klein. Die gewählte Kachel ist in A und B schon flach (APD-184).

## Zu beachten

- Die Designrichtlinie nennt ‚harte, schmale Schatten‘ als verworfen. Der neue Schatten ist schmaler als heute, aber weich. Der Satz muss geklärt werden.
- Im Dunkelmodus sind Schatten auf Schwarz kaum zu sehen, dort trennt vor allem die feine Linie.
- Betroffen sind R-3.2, R-3.6, Abschnitt 1, 2 und 4. Der Wortlaut kommt vor dem Bau.
