# APD-155 Zurückwischen über seitlich rollendem Inhalt – Entscheidungsvorlage (Sitzung AppDesign 0061)

**Stand 22.12.2026** · Vorarbeit, nichts gebaut. Gelesen an 5.16.1. Vorgeschichte: `0168 Aufgefallen Punkt 4.md`.

## Befund

- Am iPhone gibt `navCandidate` (`v5/ui.js` 3236 ff.) das Zurückwischen ab, sobald der Finger in einem seitlich rollenden Bereich aufsetzt (`navEigenesRollen`, 3230). Das gilt auch direkt am linken Rand.
- Betroffen ist die Vorschau eines gelöschten Reiselogbuchs (`.lockpage`, sie rollt seitlich). Dort geht Zurückwischen heute nur über den Hinweis. Das war mit RLB-125/T-11 so gewollt.
- Dieselbe Abfrage steht am iPad beim Hereinholen der Seitenleiste, hoch und quer.

**Bean-Katalog:** kein eigener Baustein. Die Geste gehört ab Stufe 3 zu `splitview`.

## So macht es Apple

- Vom vorderen Rand geht es immer zurück: [`interactivePopGestureRecognizer`](https://developer.apple.com/documentation/uikit/uinavigationcontroller/interactivepopgesturerecognizer), „when a person swipes from the leading screen edge“.
- Aus der ganzen Fläche geht es, wo die Randgeste nicht greift: [`interactiveContentPopGestureRecognizer`](https://developer.apple.com/documentation/uikit/uinavigationcontroller/interactivecontentpopgesturerecognizer).
- Wie breit der Rand bei Apple ist, steht dort nicht.

## Möglichkeiten

- **a) Rand geht immer zurück, 24 px breit (Empfohlen).** Weiter innen rollt der Inhalt wie heute. Am iPad holt derselbe Rand die Seitenleiste. Die 24 px stammen aus dem Muster zu APD-61 (`APD-61 Teil 1 Testfall-Liste.md`).
- **b) Rand, und innen auch, wenn der Inhalt ganz links steht.** Bequemer, aber dieselbe Bewegung hätte je nach Rollstand zwei Bedeutungen.
- **c) Lassen wie heute.** ‹ und der Hinweis genügen dann.

**Grenze:** In Safari selbst gehört der Rand Safari. Es wirkt also nur in der App auf dem Home-Bildschirm (Designrichtlinie 13).

**Heikel beim Bau:** Safari kann den Inhalt schon rollen, bevor nach 10 px entschieden ist. Beginnt der Finger am Rand, muss `ui.js` deshalb schon beim ersten waagrechten `touchmove` entscheiden. Ob das am Gerät reicht, zeigt erst dein Test.

## Testfall-Liste (Möglichkeit a)

Alle in Chromium und WebKit.

| Nr. | Prüfung | Gerät | Handlung | Erwartet |
|---|---|---|---|---|
| APD-155/T-1 | `ablauf-zuletzt-geloescht` (neu) | iPhone hoch | in der Vorschau 12 px vom Rand nach rechts wischen | zurück zur Liste, Vorschau rollt nicht. **Muss gegen die vorige Version rot sein** |
| APD-155/T-2 | `ablauf-zuletzt-geloescht` (neu) | iPhone hoch | Vorschau erst nach rechts rollen, dann wie APD-155/T-1 | zurück |
| APD-155/T-3 | `ablauf-zuletzt-geloescht` (neu) | iPhone hoch | 60 px vom Rand wischen | Vorschau rollt, kein Zurück. **Gegenprobe:** Rand auf 100 px, muss rot werden |
| APD-155/T-4 | `ablauf-zuletzt-geloescht` (neu) | iPhone hoch | am Rand senkrecht wischen | Seite rollt, kein Zurück |
| APD-155/T-5 | `ablauf-zuletzt-geloescht` (neu) | iPhone hoch | am Rand 30 px wischen, zurückziehen, loslassen | federt zurück |
| APD-155/T-6 | `ablauf-zuletzt-geloescht` (neu) | iPad hoch und quer | Seitenleiste aus, am Rand der Vorschau wischen | Seitenleiste kommt herein |
| APD-155/T-7 | `ablauf-smiley-leiste`, `ablauf-navigation` (vorhanden) | iPhone | Smiley-Leiste seitlich rollen, Zurückwischen aus der Mitte | wie heute |
| APD-155/T-8 | User | iPhone, App auf dem Home-Bildschirm | mit dem Daumen vom Rand der Vorschau wischen | zurück, ohne dass die Vorschau vorher ruckt |

## Wortlaut-Entwurf

**R-7.5, alt:** „**Zurückwischen von überall im Inhalt** folgt dem Finger“
**neu:** „**Zurückwischen von überall im Inhalt** folgt dem Finger, **vom linken Rand (24 px) auch über seitlich rollendem Inhalt**“

**R-7.5, alt:** „Vorrang an einer Stelle: senkrechtes Rollen, eigenes waagrechtes Rollen, Felder, …“
**neu:** „Vorrang an einer Stelle: senkrechtes Rollen, eigenes waagrechtes Rollen **(außer am linken Rand)**, Felder, …“

**Designrichtlinie 15.17, alt:** „Vorrang haben das senkrechte Rollen, Bereiche mit eigenem waagrechtem Rollen, Felder, …“
**neu:** „Vorrang haben das senkrechte Rollen, Bereiche mit eigenem waagrechtem Rollen **(nicht in den 24 px am linken Rand)**, Felder, …“

## Aufwand

Etwa 30 min im selben Bau wie `splitview` (5.19.0), Prüflauf etwa +1 min. **Wirkung:** Qualität: die gewohnte Geste geht überall. Token und Zeit: fast nichts zusätzlich, wenn es mit `splitview` kommt.
