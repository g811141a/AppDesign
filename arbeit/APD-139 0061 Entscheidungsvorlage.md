# APD-139 Geführte Erfassung – Entscheidungsvorlage (Sitzung AppDesign 0061)

**Stand 22.12.2026** · Vorarbeit, nichts gebaut. Deine Festlegungen und die Gestaltung ‚A + E‘ (Seite für Seite, dazu eine Übersicht der Schritte) stehen in `0134 Vorschlag geführte Eingabe.md` und `0134 Wizard Gestaltung Optionen.md`. Sie gelten weiter und stehen hier nicht noch einmal.

## Was noch fehlt

Der nächste Schritt ist ein **Muster fürs iPhone, hoch, hell**. Dafür sind vier Dinge offen. Der Bau selbst kommt erst nach deinem Ok zum Muster.

**Bean-Katalog:** Die Bean hätte Grundlagen, die es noch nicht gibt: `field` (5.20.0) für Felder und Fehler, `textview` (5.21.0) für Vorschläge und Smileys, `emojibar` (5.22.0). Vorher gebaut, müsste sie jedes Mal nachgezogen werden.

## So macht es Apple

- [HIG Sheets](https://developer.apple.com/design/human-interface-guidelines/sheets): Im ersten Schritt steht links Abbrechen, danach ersetzt Zurück es. „Avoid showing all three buttons — Cancel, Done, and Back — together.“ Für mehrstufige Aufgaben nennt Apple auch das ganze Bild.
- [HIG Entering data](https://developer.apple.com/design/human-interface-guidelines/entering-data): Sinnvolle Werte vorgeben, sofort prüfen. Weiter erst freigeben, wenn Pflichtangaben da sind. Bei uns ist in der Tageserfassung nichts Pflicht, also ist Weiter immer frei.

## Möglichkeiten

**1. Wann das Muster?**
- **a) Nach Stufe 5, dann mit den fertigen Beans (Empfohlen).** Das Muster zeigt dann echte Felder.
- b) Sofort, mit nachgebauten Feldern. Du siehst früher etwas, aber ein Teil der Arbeit ist doppelt.

**2. Wo aufrufen?**
- **a) Icon `list-ordered` in der Kopfzeile des Fensters, Name ‚Geführt erfassen‘ (Empfohlen).** Dasselbe Fenster wechselt die Ansicht.
- b) Zusätzlich ein Eintrag im Kontextmenü des Tages.

**3. Merkt sich die App, dass du zuletzt geführt erfasst hast?**
- **a) Nein (Empfohlen),** die gewohnte Maske bleibt der Anfang.
- b) Ja, je Gerät.

**4. Wo im Reiselogbuch?**
- **a) Zuerst nur in der Tageserfassung (Empfohlen).** Die Bean ist trotzdem allgemein.
- b) Auch beim neuen Reiselogbuch und beim Fazit.

## Schnittstelle (Entwurf fürs Muster)

`AD.createGuidedform(form, { … })`, wie `field` für ein vorhandenes Formular. Die Bean zeigt die vorhandenen Felder und kopiert sie nicht.

| Teil | Name |
|---|---|
| Eigenschaften | `pages` (Pflicht, Liste `{ title, hint, elements, when }`) · `active` (aus) |
| Nur lesen | `index` · `count` |
| Methoden | `next()` · `back()` · `show(index)` · `overview()` |
| Ereignisse | `change` (`{ index }`) · `complete` |

## Testfall-Liste

`katalog` mit einem Formular aus drei Seiten, die App nur mit der Tageserfassung. Chromium und WebKit, iPhone hoch und quer, iPad quer.

| Nr. | Prüfung | Handlung | Erwartet |
|---|---|---|---|
| APD-139/T-1 | `katalog` (neu) | einschalten | erste Seite, die übrigen Felder unsichtbar und nicht mit Tab erreichbar |
| APD-139/T-2 | `katalog` (neu) | Weiter, Zurück, Übersicht, Sprung | richtige Seite, Kopfzeile nie mit drei Schaltflächen |
| APD-139/T-3 | `katalog` (neu) | Seite mit `when` ausblenden | Seite fehlt, Zählung ‚2 von 2‘ stimmt |
| APD-139/T-4 | `katalog` (neu) | Eingabetaste im einzeiligen und im mehrzeiligen Feld | Weiter bzw. neue Zeile |
| APD-139/T-5 | `katalog` (neu) | Fehler im Feld, Weiter | bleibt auf der Seite, Fehler sichtbar. **Gegenprobe:** Prüfung auslassen, muss rot werden |
| APD-139/T-6 | `katalog` (neu) | Tastatur offen, Text 33 | Weiter sichtbar über der Tastatur |
| APD-139/T-7 | Reiselogbuch (neu) | Tag geführt ausfüllen, schließen, normal öffnen | alle Werte da, Tageserfassung sieht aus wie vorher |
| APD-139/T-8 | Reiselogbuch (neu) | ausgeblendete Spalten, ‚Quartier wie Vortag‘ | ihre Seiten fehlen bzw. passen sich an |
| APD-139/T-9 | `safari` (erweitern) | von Seite zu Seite, Vorlesen nachbilden | Ansage ‚Schritt 3 von 7, Verlauf‘ |
| APD-139/T-10 | User | iPhone: einen Tag geführt erfassen | Tastatur bleibt ruhig, nichts springt |

## Aufwand

Muster: ein Hilfsagent, Schätzung 1 bis 1,5 Stunden. Bau danach: 3 bis 4 Stunden, ein voller Prüflauf (+3 min). **Wirkung:** Qualität: Erfassen am iPhone wird leichter, die Maske bleibt. Token: nach Stufe 5 deutlich weniger als vorher. Zeit: nicht in den nächsten 24 Stunden.
