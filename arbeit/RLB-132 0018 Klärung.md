# Klärung Reiselogbuch 3.61.0 – Fassung 5.2.0 mit RLB-132 und RLB-133

**04.12.2026** · Sitzung AppDesign 0018 · Quellen: `ReiseLogBuch/index.html` (Zeilen 1488, 2399–2427), `AppDesign/v5/ui.js` (`openMenu` 896, `choosePop` 1039,
`createSourcehighlight` 1404, `createPresentation` 3937), `ReiseLogBuch/tests/ablauf-zuletzt-geloescht.mjs`, `tests/ablauf-seitenleiste-drehen.mjs`,
`arbeit/APD-158 0014 Vorschläge Backlog.md`

## Inhalt der Version

- **Reiselogbuch 3.61.0** (nur die App, AppDesign bleibt 5.2.0): `vorbereiten --app reiselogbuch=3.61.0` ohne `--ad`.
- **Fassung 5.0.0 → 5.2.0 heben** (0 Nr. 10, Rückfrage mit deiner Wahl in der Startfrage beantwortet). Zwischen 5.0.0 und 5.2.0 hat sich in `ui.js` und
  `design.css` nur die Versionsnummer geändert (`diff fassung/5.0.0 fassung/5.2.0`). Neu läuft in der App `checkBacklogHeads` (Teil von `doku-regeln`, seit 5.1.0).
  Der Probe-Prüflauf in 0017 war mit 3.60.0 und Fassung 5.2.0 grün (200 Läufe).
- **RLB-132** robusteres `sideMenuRow()` und **RLB-133** Prüfung ‚nach Abbrechen ist keine Kachel blau‘.
- **Prüflauf:** Stufe **voll** (`index.html` ändert Code, die Fassung wechselt). Der letzte volle Lauf brauchte 103 min.
- **Umsetzung:** ein Hilfsagent (Opus 5.5, Aufwand hoch) mit Stand-Datei und 2-h-Erinnerung (0 Nr. 30); die Texte schreibe ich.

## Befund zu RLB-132

Heute (`index.html:1488`):

```js
const sideMenuRow = () => document.querySelector('.menu, .pop') ? side.querySelector('.side-list [data-id].on') : null;
```

Der Backlog-Vorschlag war, die Kachel über die Bean `presentation` zu bestimmen (`AD.presentation.top?.source`). **Das geht heute nicht:** Das Reiselogbuch öffnet
seine Kontextmenüs und Sprechblasen mit `AD.openMenu` bzw. `AD.confirmPop`. Diese laufen nicht über den Stapel der Bean `presentation`, sondern halten ihre
Kachel über die Bean `sourcehighlight` (`hold`/`release`). Der Stapel ist deshalb leer, und `top` wäre `null`.

## Möglichkeiten für RLB-132

**a) Über `AD.sourcehighlight.heldItems` (Empfohlen)**
- **Was sie kann:** Die Funktion nimmt die zuletzt gehaltene Quelle, die eine Kachel der Seitenleiste ist. Das ist die Kachel des offenen Menüs bzw. der Sprechblase.
  Eine zweite blaue Kachel, die durch einen Fehler früher gehalten wurde, stört nicht mehr. Nach einem Neuaufbau findet die Funktion die Kachel über `data-id`
  wieder (wie die Bean selbst).
- **Einbau:** nur in der App, `sideMenuRow()` in `index.html`. `heldItems` ist Schnittstelle der AD-Bean `sourcehighlight` seit 4.67.0 und steht in Fassung 5.2.0.
  AD-Bean: keine neue Eigenschaft.
- **Neue Testfälle (automatisch):** 2 (RLB-132/T-1, T-2 unten). Schätzung: gut 10 s je Browser länger in `ablauf-seitenleiste-drehen`, der volle Prüflauf kaum länger
  (die Läufe laufen parallel).

**b) Über `AD.presentation.top?.source` (wie im Backlog)**
- **Was sie kann:** dasselbe, aber erst, wenn das Reiselogbuch seine Menüs und Sprechblasen über die Bean `presentation` öffnet.
- **Einbau:** zuerst die Umstellung der App auf `presentation`/`commands`. Die gehört zu APD-149/APD-142 und ist viel größer als dieses Thema.
- **Testfälle:** dieselben 2, dazu alle Prüfungen der Umstellung.

## So macht es Apple

Sichtbar ändert sich nichts. Vermutung, in dieser Sitzung nicht belegt: In Dateien und Notizen bleibt die Zeile eines offenen Kontextmenüs beim Drehen
sichtbar, und nach dem Abbrechen einer Löschabfrage ist keine Zeile mehr hervorgehoben. Das verlangen auch R-8.1 und R-3.3. Kein HIG-Punkt betroffen.
**Allgemein oder App:** App (RLB). Keine neue allgemeine Regel.

## Testfall-Liste (automatisch)

Die Prüfungen laufen in Chromium und WebKit. Jede erweitert eine vorhandene Prüfung, es kommt keine neue Datei dazu (0 Nr. 1). Nach jedem Schritt gelten die Grundregeln (`t.schritt`).

| Nr. | Prüfung | Ablauf | Erwartet | Gegenprobe |
|---|---|---|---|---|
| RLB-132/T-1 | `ablauf-seitenleiste-drehen` (erweitert RLB-128/T-4) | iPad, ‚Zuletzt gelöscht‘ gerollt. Eine Kachel weiter oben wird zusätzlich gehalten (`AD.sourcehighlight.hold`, das stellt die zweite blaue Kachel aus 0012/0013 nach). Dann Kontextmenü an der untersten sichtbaren Kachel öffnen, quer → hoch → quer drehen | Die Kachel des Menüs bleibt nach jedem Drehen ganz sichtbar, das Menü steht daneben (R-8.1) | rot gegen 3.60.0 |
| RLB-132/T-2 | `ablauf-seitenleiste-drehen` (erweitert RLB-128/T-5) | Wie T-1, aber mit der Sprechblase ‚Endgültig löschen‘ an einer Kachel in der Mitte | Die Kachel der Sprechblase bleibt ganz sichtbar, die Sprechblase steht daneben | rot gegen 3.60.0 |
| RLB-133/T-1 | `ablauf-zuletzt-geloescht` (erweitert RLB-126/T-7, T-12) | Abfrage ‚Endgültig löschen‘ mit Esc, ‚Abbrechen‘ und ⌘. schließen, dazu ‚Abbrechen‘ nach dem Wischen; iPad quer hell und iPhone hoch dunkel | Danach ist keine Kachel der Liste blau (Klasse `on`, R-3.3) | – (heute grün) |
| RLB-133/T-2 | `ablauf-zuletzt-geloescht` (erweitert RLB-126/T-11) | Kontextmenü an einer Kachel öffnen, drehen, ‚Endgültig löschen‘ | Die Sprechblase steht neben der Kachel. Nach ‚Abbrechen‘ ist keine Kachel blau, und auch nach erneutem Drehen bleibt keine blau | rot gegen 3.59.3 mit 4.71.1 (`tests/alt-3.59.3.json`) |

Vorausgesetzt (wie im Vorschlag aus 0014 offen): Die gewählte Kachel in ‚Zuletzt gelöscht‘ trägt die Klasse `current`, nicht `on`
(`index.html:1351`, `design.css` `#side .side-row.on`). ‚Blau‘ heißt deshalb `.side-row.on`.

## Testfälle (User), Entwurf P-131

- **P-131/0 Version prüfen:** 1. Auf iPad und iPhone die App neu starten und die Versionszeile ansehen. Erwartet: ‚Reiselogbuch 3.61.0‘ und ‚AppDesign 5.2.0‘.
- **P-131/1 Abbrechen nach dem Drehen (iPad):** 1. iPad quer, hell, Seitenleiste ‚Zuletzt gelöscht‘. 2. Eine Kachel lange drücken (Kontextmenü), das iPad hoch drehen, ‚Endgültig löschen‘ tippen,
  dann ‚Abbrechen‘. 3. Zurück auf quer drehen. Erwartet: Die Sprechblase steht neben der Kachel; nach ‚Abbrechen‘ ist keine Kachel blau, auch nach dem Drehen nicht.

Die endgültigen Texte kommen ins CHANGELOG.

## Entscheidung (Nutzer 04.12.2026, Sitzung AppDesign 0018, im Fenster)

- RLB-132: **Möglichkeit a** (`AD.sourcehighlight.heldItems`).
- Testfall-Liste RLB-132/T-1, T-2 und RLB-133/T-1, T-2: **so übernommen**.
- RLB-132 und RLB-133 stehen im Backlog des Reiselogbuchs unter ‚0. Nächste Version‘ (bereit seit 04.12.2026).
