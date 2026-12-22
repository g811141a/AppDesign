# APD-187 – Mehr-Menü unter der festen Leiste: Befund und Vorschläge

Sitzung AppDesign 0064 · 22.12.2026 · **nichts gebaut** · gemessen am Reiselogbuch (Stand 5.19.0) in Chromium, nicht am Gerät
Bild: `arbeit/APD-187 0064 Mehr-Menü.png`

> **Überholt durch die Messung am iPad** (`arbeit/APD-188 0064 Messung am Gerät.md`, Abschnitt ‚Ergebnis der Messung‘): Die Tabelle und das erste Bild galten nur für Antippen ohne
> Dauer. Am iPad steht das Menü 1 bis 3,5 px **unter** der Leiste, dort blitzt die Seite durch. Neues Bild: `arbeit/APD-187 0064 Mehr-Menü wie am iPad.png`. B und C entfallen als
> Vorschlag (Menü ist beim Nutzer schon deckend), neu ist D: immer 8 px unter der Schaltfläche in Ruhegröße; am iPhone quer bleibt dabei ein Streifen von 5 px (heute 9 px).

## Entscheidung (Nutzer 22.12.2026, im Fenster: ‚A – bündig zur Leiste‘)

Vorher im Chat, wörtlich: ‚Du brauchst zum öffnen des mehrmenüs nicht eine position berechnen sondern unterhalb der schaltfläche mit einem passenden abstand das mehrmenü so öffnen, dass bei einer
fixierten Titelzeile der seitenhintergund nicht durchblitzt‘

- Umgesetzt wird **A**: Das Menü beginnt am Ende der festen Leiste. Die Höhe der Schaltfläche spielt dafür keine Rolle mehr.
- Abstand zur Schaltfläche: am iPad 11 px, am iPhone quer 3 px (aus der Höhe der Leiste).
- Noch keine Freigabe zum Bau und zum Wortlaut.

## Wunsch (Nutzer, im Chat)

- Das Mehr-Menü geht knapp unter der Schaltfläche auf, ohne dass oben die Seite durchscheint. Die Schaltflächen bleiben voll sichtbar.
- Es kommt nach AppDesign, nicht in die App, und steht künftigen Apps zur Verfügung.

## Was heute passiert

Das Menü öffnet immer 8 px unter der Schaltfläche, egal wo die feste Leiste endet.

| Ansicht | Menü beginnt |
|---|---|
| iPad, Kopfzeile des Reiselogbuchs | 4 px **über** dem Ende der Leiste |
| iPad, Kopf der Seitenleiste | 3 px **über** dem Ende der Leiste |
| iPhone hoch | 1 bis 2 px **über** dem Ende der Leiste |
| iPhone quer, geöffnetes Reiselogbuch | 4 px **unter** der Leiste |

- **iPhone quer:** Zwischen Leiste und Menü bleibt ein 4 px hoher Streifen, darin sieht man die Seite.
- **Überall:** Das Menü ist aus Glas (75 % deckend). Farbiges darunter schimmert durch, zum Beispiel die Smileys der Tabelle als gelber Fleck neben ‚Suchen‘.

## Vorschläge

- **A – bündig unter der Leiste:** Das Menü beginnt genau dort, wo die Leiste endet. Der Streifen ist weg, das Glas bleibt, der gelbe Fleck auch.
- **B – bündig und kaum durchsichtig (Empfohlen):** wie A, dazu 96 % statt 75 % deckend. Es blitzt kein Streifen durch, und vom Fleck bleibt fast nichts.
- **C – Lage wie heute, kaum durchsichtig:** Nur das Glas wird dichter. Am iPhone quer bleibt der Streifen.

Ein sichtbarer Abstand zwischen Leiste und Menü ist nicht dabei: Genau in diesem Spalt würde die Seite wieder durchblitzen. Zur Schaltfläche bleibt trotzdem
Abstand, weil die Leiste etwas höher ist: am iPad 11 px, am iPhone quer 3 px.

## Umsetzung in AppDesign

- Eine Stelle: die Platzierung, die alle Menüs nutzen (AD-Bean `presentation`, `v5/ui.js`). Die App ändert nichts.
- Die Bean erkennt die feste Leiste der Schaltfläche selbst: Kopfzeile, Kopf der Seitenleiste, Fensterkopf.
- Steht die Schaltfläche nicht in einer festen Leiste, bleibt es bei 8 px Abstand.
- Bei B gilt die dichtere Fläche für alle Menüs, auch Untermenü und Kontextmenü. Die Kapsel Nach oben / Ans Ende bleibt wie heute.
- Neue Prüfung auf der Prüfseite: kein Spalt und keine Überlappung zwischen Leiste und Menü, iPad und iPhone, hoch und quer.
- Regeln: R-4.1 und 15.6 (Lage), bei B und C auch R-3.9 (Glas). Wortlaut vor dem Bau.

## Apple

Apple beschreibt Glas als eigene Ebene, unter der Inhalt durchscheinen darf, die Bedienung muss aber lesbar bleiben (HIG – Materials). Zur genauen Lage eines Menüs unter
der Schaltfläche habe ich nichts gefunden.
