# APD-188 – Bild und Gerät weichen ab: Befund und Messplan

Sitzung AppDesign 0064 · 22.12.2026 · **nichts gebaut** · Rückmeldung des Nutzers: Am iPad steht das Mehr-Menü nicht so weit oben wie im Bild zu APD-187
Vergleichsbild: `arbeit/APD-188 0064 iPad quer berechnet.png`

## Was an meinem Bild falsch war

| | mein Bild | dein iPad |
|---|---|---|
| Statusleiste | fehlt | 32 px über der Seite (Messung 20.10. und 02.11.) |
| Größe der Seite | 1180 × 820 | 1194 × 802 (Messung) |
| Fassung | AppDesign 5.19.0, noch nicht veröffentlicht | veröffentlicht ist AppDesign 5.16.1 |
| Browser | Chromium | Safari |

- **Statusleiste:** Auf dem Bildschirm steht bei dir alles 32 px tiefer als in meinem Bild. Das erklärt ‚so weit oben‘ zumindest teilweise.
- **Größe, Fassung, Browser** ändern an der Lage fast nichts. Nachgemessen in WebKit, 1194 × 802, veröffentlichte Fassung:

| Mehr-Menü | Schaltfläche endet | Leiste endet | Menü beginnt |
|---|---|---|---|
| Kopfzeile des Reiselogbuchs | 54 px | 64,5 px | 61,5 px |
| Kopf der Seitenleiste | 64,5 px | 74,5 px | 72 px |

Nach der Rechnung beginnt das Menü also auch bei dir 2,5 bis 3 px über dem Ende der Leiste. **Siehst du etwas anderes, fehlt in der Nachbildung noch etwas.** Was, weiß ich
ohne Messung am Gerät nicht.

- **Durchscheinen:** Im WebKit der Prüfumgebung ist die Schrift hinter dem Menü scharf zu lesen, in Chromium verschwommen. Welches Bild deinem iPad entspricht, zeigt auch
  erst das Foto.

## Messung: zwei Bildschirmfotos genügen

Der Messmodus der App zeichnet die Lage eines Menüs heute nicht auf. Ein Bildschirmfoto ist genauer, darin zähle ich die Pixel nach.

1. Reiselogbuch vom Home-Bildschirm öffnen, iPad quer, ein Reiselogbuch mit mehreren Tagen wählen und etwas nach unten rollen.
2. Oben rechts auf ‚Mehr‘ (drei Punkte) tippen und das Menü offen lassen. Erwartet: Menü offen, Schaltfläche blau getönt.
3. Bildschirmfoto machen: obere Taste und eine Lautstärketaste zugleich drücken (iPad mit Home-Taste: obere Taste und Home-Taste).
4. Menü schließen, in der Seitenleiste auf ‚Mehr‘ tippen, zweites Foto. Erwartet: Unten im Menü steht die Version.
5. Beide Fotos unbeschnitten hier in den Chat geben. Stehen private Reisedaten darauf, nimm ein Reiselogbuch ohne solche.

## Bessere Prüfungen (alle vier entschieden, Nutzer 22.12.2026 im Fenster; Bau erst nach Ja)

1. **Messmodus:** Beim Öffnen eines Menüs schreibt er die Lage von Menü, Schaltfläche und Leiste mit.
2. **Prüfgrößen wie dein Gerät:** iPad 1194 × 802 und 834 × 1162 statt 1180 × 820 und 820 × 1180. Beim iPhone ebenso (gemessen 402 px breit, geprüft wird mit 393 px).
3. **Abgleich mit dem Gerät:** Die Maße aus deinem Foto werden zum Sollwert einer Prüfung. Weicht die Nachbildung ab, wird sie rot.
4. **Bilder für dich:** immer in der Größe deines Geräts, mit Statusleiste, in WebKit und mit der Fassung, die du hast. Gemessen wird erst nach dem Ende der Bewegung:
   Einmal habe ich mitten im Aufwachsen des Menüs gemessen und 48,8 statt 72 px erhalten.

## Ergebnis der Messung (zwei Bildschirmfotos des Nutzers, 22.12.2026, iPad quer, Reiselogbuch 3.73.1 mit AppDesign 5.16.1)

Die Fotos liegen nicht im Repo, nur die abgelesenen Maße (Seite ohne die 32 px Statusleiste):

| Mehr-Menü | Leiste endet | Menü beginnt | Streifen | Menü links bis rechts |
|---|---|---|---|---|
| Kopfzeile, **am iPad** | 64,5 | **68,0** | **3,5** | 842 bis 1182 |
| Kopfzeile, gerechnet mit Antippen ohne Dauer | 65 | 61 bis 63 | keiner | 839 bis 1179 |
| Kopfzeile, gerechnet mit **Finger 120 ms** | 65 | **67,8** | **2,8** | 842 bis 1182 |
| Seitenleiste, **am iPad** | 75,0 | **76,0** | **1,0** | nicht abgelesen |
| Seitenleiste, gerechnet mit Finger 60 bis 400 ms | 75,6 | 77,8 bis 79,0 | 2,3 bis 3,4 | 238 bis 578 |

**Ursache:** Unter dem Finger wächst die Schaltfläche auf das 1,3-Fache (R-3.6). `placeAt` in `v5/ui.js` misst sie in diesem Augenblick mit `getBoundingClientRect()` und nimmt die
vergrößerte Unterkante. Das Menü rutscht dadurch bis zu 7 px nach unten und zur Seite. Wie weit, hängt davon ab, wie groß die Schaltfläche beim Öffnen gerade ist. Das passt zu den
verschiedenen Werten auf den beiden Fotos.

**Warum die Prüfungen es nicht sehen:** Sie tippen ohne Dauer. Die Schaltfläche ist dann beim Messen noch nicht gewachsen.

**Glas:** Auf den Fotos ist das Menü voll deckend (reines Weiß, auch über Gelb und Blau). Bei diesem Nutzer scheint nichts durch das Menü, nur im Streifen darüber.

**Fünfter Punkt für bessere Prüfungen (entschieden, Nutzer 22.12.2026 im Fenster):** Prüfungen zur Lage tippen wie ein echter Finger (120 ms statt ohne Dauer), Sollwerte aus der Tabelle oben.
