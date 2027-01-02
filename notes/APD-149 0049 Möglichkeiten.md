# APD-149 – Framework mit Steuer-Bean: Stand und Möglichkeiten (Sitzung AppDesign 0049)

**Stand 18.12.2026**

## Lagebild (kurz)

| Teil | Stand |
|---|---|
| Reiselogbuch | **3.70.0**, Fassung 5.13.0 · `main` `331f3a8` |
| AppDesign | **5.13.0** · `main` `907877c` (Pages-Lauf lief gerade) |
| Zusammenarbeit · `CLAUDE.md` | 3.27.0 · AppDesign 2.18.0, Reiselogbuch 3.13.0 |
| Offene Usertests | keine |
| Nächste Version | AppDesign und Reiselogbuch: keine Punkte bereit |
| Backlog-Spitze (Prio 1) | APD-135, APD-136, **APD-149**, APD-142, APD-147 |
| Modell, Aufwand | `claude-opus-5-5`, hoch (eingestellt = tatsächlich, 15 von 15), kein Rückfall, `CLAUDE_CODE_EFFORT_LEVEL` ungesetzt |
| Autocompact | an, 92 % (Umgebung); `get_session` meldet diesmal keine Schwelle; Fenster 400.000 → Arbeitsgrenze 330.000 |
| Nutzungsgrenze | Fünf-Stunden-Grenze, ‚allowed‘, Rücksetzung 19.12.2026 05:20 MEZ |

Quelle: `node werkzeug/lagebild.mjs 0049` (`arbeit/Lagebild 0049.md`), `get_session`.

## Stand APD-149

- **Gebaut (AppDesign 5.0.0):** AD-Beans `presentation` (ein Stapel mit Ableitung von Tönung, `aria-expanded`, Sperre mit Durchlass, Escape, Fokus,
  H-1 bis H-9) und `commands` (Befehle, Menüs, Kopfzeile, Darstellung je Ort) – `v5/ui.js`, Prüfung `tests/presentation.mjs` (APD-149/S-1 bis S-18,
  L-1 bis L-4), nur am Bean-Katalog.
- **Offen:** Die App nutzt beide nicht (APD-149/J-9). Daneben gibt es in `ui.js` weiter die **alten Wege** – `openMenu`, `openDialog`,
  `confirmPop`/`choosePop`, `inform`, Dateiauswahl der Backup-Bean – mit **Tönen und Freigeben von Hand** (`sourcehighlight.hold`/`release` an
  17 Zeilen in `ui.js`, davon 2 im Stapel selbst). Die App nutzt nur diese alten Wege: `openMenu` 4-mal, `openDialog` 4-mal, `confirmPop` 2-mal, `inform` 1-mal,
  `sourcehighlight.sourceItem` 7-mal, `sourcehighlight.refresh` 6-mal, `hold`/`release` von Hand 1-mal (`index.html` Zeilen 2063–2064).
  Es gibt also heute **zwei Welten**; der Befund aus dem Start von APD-149 (Fehler P-122/F-1 und P-124/F-2 aus Freigaben von Hand) gilt für die
  App weiter.
- **Dem Stapel fehlt gegenüber `openMenu` noch:** Versionszeile mit langem Drücken → Messmodus (R-1.6), Kontextmenü nach dem Loslassen neu
  ausrichten (R-4.2), langes Menü rollt beim Wandern mit den Pfeiltasten mit (R-4.7).
- **Zurückgestellt:** Kasten ‚Ereignisse‘ (Nutzer meldet sich bei Bedarf). APD-150 (`aria-expanded` nach Neuaufbau) löst der Stapel (S-3) –
  für die App erst, wenn ihre Menüs über den Stapel laufen.

**So macht es Apple** (`arbeit/APD-149 Recherche.md`, developer.apple.com): ein Stapel je Fenster (`present`/`dismiss`,
`presentationControllerShouldDismiss`); eine Schaltfläche hält ihr Menü (`menu`, `showsMenuAsPrimaryAction`); ‚möglich‘ wird vor dem Zeichnen
erfragt (`validate(_:)`, `canPerformAction`) – die App setzt keine Zustände von Hand.

## Möglichkeiten

| | a) Ein Stapel für alles in `ui.js` | b) App auf `commands` und `presentation` | **c) Erst a, dann b mit APD-142 (Empfohlen)** |
|---|---|---|---|
| Was sie kann | Die alten Wege laufen intern über `AD.presentation`: ein Stapel, eine Ableitung für Menü, Fenster, Sprechblase, Meldung, Dateiauswahl. Tönen und Freigeben von Hand entfällt in `ui.js`; APD-150 ist für jede App gelöst. Die drei fehlenden Teile kommen in den Stapel. | Das Reiselogbuch beschreibt Befehle (Neues Reiselogbuch, Einstellen, Vorschau, Teilen, Löschen …); Kopfzeile, Mehr-Menü, Kontextmenü und Wischen kommen aus denselben Befehlen (H-7). `sourceItem`, `refresh` und Freigaben verschwinden aus `index.html`. | a jetzt; b danach zusammen mit APD-142 ‚Mehr-Schaltfläche mit Menü als eine AD-Bean‘ – das ist dieselbe Idee wie `commands.toolbar` (die Schaltfläche hält ihr Menü). |
| Einbau | AD-Bean `presentation` (neue Eigenschaft: trägt die alten Wege); `index.html` nur Zeilen 2063–2064 (Freigabe von Hand entfällt), `sourceItem` bleibt. Verhalten in der App unverändert. | AD-Beans `commands` und `presentation` in der App; großer Eingriff in `index.html`. Die alten Wege in `ui.js` bleiben für andere Apps – zwei Welten bleiben bestehen. | Version 1: AppDesign 5.14.0 mit Reiselogbuch 3.71.0 (wie a). Version 2 später: App auf Befehle, mit APD-142. |
| Neue Testfälle (automatisch) | rund 6, meist Erweiterung von `presentation.mjs` und `ablauf-markierung-menues.mjs` (Schätzung) | rund 10, dazu Anpassung vieler App-Prüfungen (Schätzung) | Version 1 wie a |
| Voller Prüflauf | rund +5 min (Schätzung, heute rund 130 min) | rund +10 min (Schätzung) | Version 1 wie a |
| Umsetzung (0 Nr. 30) | Hilfsagent – über 30 min, `ui.js` und Prüfungen | Hilfsagent | Hilfsagent |
| Qualität · Token · Zeit (0 Nr. 31) | hoch (ein Weg, alle Apps) · mittel · mittel | mittel (zwei Welten, Risiko in der App) · hoch · hoch | am höchsten (kleine Schritte, je mit Gegenprobe) · mittel · mittel |

**Empfehlung c:** Zuerst eine Stelle für alles, was erscheint – ohne Umbau der App, mit kleinem Risiko, und jede künftige App bekommt es mit.
Die Umstellung der App auf Befehle passt zu APD-142 und kommt dann in kleinen Schritten.

**Nach deiner Wahl:** Testfall-Liste (0 Nr. 1), Wortlaut der betroffenen Regeln (0 Nr. 29), Bau-Frage (0 Nr. 21) – je in einer Datei mit Fenster.
