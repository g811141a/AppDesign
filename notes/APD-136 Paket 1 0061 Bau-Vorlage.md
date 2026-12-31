# APD-136 Paket 1: Die alten Wege entfallen – Bau-Vorlage (Sitzung AppDesign 0061)

**Stand 22.12.2026** · Vorarbeit nach 0 Nr. 25, nichts gebaut. Gelesen an 5.16.1 und 3.73.1. **Schon entschieden:** Bau mit der ersten Version von Stufe 3 (`navigationbar`). Hintergrund: `APD-136 0059 Entscheidungsvorlage.md`.

## Worum es geht

Fenster, Menüs, Sprechblasen und Hinweise kann man in AppDesign auf zwei Arten öffnen. Neu ist `AD.presentation.present(…)`. Alt sind `openMenu`, `openDialog`, `confirmPop`, `choosePop`, `inform` und `dlgDirty`. Seit 5.16.1 nutzen App, Vorlage und Katalog die alten Namen nicht mehr. Nur `ui.js` selbst ruft sie noch auf, und dafür gibt es 32 Zeilen mit Sonderfällen.

**Für dich ändert sich nichts Sichtbares.** Eine Ausnahme steht unter ‚Zum Aufpassen‘.

## Schnittstelle

Es kommt nichts Neues dazu. Diese Namen fallen aus `v5/schnittstelle.json`:

| Name | Heute innen genutzt | Ersatz |
|---|---|---|
| `openMenu` | nirgends mehr | `present('menu', …)` |
| `openDialog` | Abgleichbericht (1914) | `present('sheet', …)` |
| `confirmPop`, `choosePop` | Abgleich fragen (1809), endgültig löschen (2456), Änderungen verwerfen (2501) | `present('popover', …)` |
| `inform` | 7 Stellen: Bericht (1928, 1936), Abgleich (1942), neue Version (2149), Speichern (2204), Backup (2297, 2315) | `present('alert', …)` |
| `dlgDirty` | Häkchen und Ziehen (2530, 4148, 4163) | bleibt innen als `sheetDirty`, die App gibt `dirty` an `present` |
| `dlg`, `sourcehighlight` | innen und in Prüfungen | aus `app` nach `pruefungen`, keine Seite nutzt sie mehr |

Danach entfallen `ALTER_WEG`, `CHOSEN_FROM` und `h.legacy` samt ihren Zweigen in `presentation`. `OHNE_STAPEL` bleibt, denn darüber zeichnet der Stapel das Hinweisfenster selbst.

## Zum Aufpassen: vier Unterschiede zwischen alt und neu

| Nr. | Alter Weg | Neuer Weg | Vorschlag |
|---|---|---|---|
| APD-136/Y-12 | `inform` ersetzt einen offenen Hinweis | Hinweise warten nacheinander | Neuer Weg. ‚Neue Version wird geladen‘ und ‚Speichern fehlgeschlagen‘ können dann hinter einem offenen Hinweis stehen. Das ist wie bei Apple, dort ersetzt ein Hinweis nie still einen anderen (Vermutung, nicht nachgelesen) |
| APD-136/Y-13 | `openDialog` tauscht bei offenem Fenster nur den Inhalt | ein neues Fenster gleitet herein | Im Abgleichbericht `replace` nutzen, wenn schon ein Fenster offen ist |
| APD-136/Y-14 | Beim Zurück bleiben alte Einträge offen | `navPush` und `navPop` leeren den Stapel | Neuer Weg. Prüfen, dass ein Hinweis zum Abgleich nicht mit verschwindet |
| APD-136/Y-15 | Die Sprechblase steht mittig, wenn ihre Schaltfläche nicht zu sehen ist | sie sucht ihre Quelle selbst | `sourceItem` angeben, ohne Quelle mittig wie heute |

## Testfall-Liste

Alle in Chromium und WebKit, iPad quer und iPhone hoch.

| Nr. | Prüfung | Handlung | Erwartet |
|---|---|---|---|
| APD-136/Y-16 | `schnittstelle` (erweitern) | `ui.js` und `schnittstelle.json` lesen | keiner der sechs Namen, kein `ALTER_WEG`, kein `legacy`. **Muss gegen 5.16.1 rot sein** |
| APD-136/Y-17 | `presentation` (neu) | zwei Hinweise kurz nacheinander | der zweite kommt nach dem Schließen des ersten, keiner geht verloren |
| APD-136/Y-18 | `backup`, `ablauf-abgleich-ui` (vorhanden) | Backup laden, abgleichen, Bericht öffnen, teilen, schließen | wie heute, Fokus danach auf der Quelle |
| APD-136/Y-19 | `ablauf-zuletzt-geloescht` (vorhanden) | endgültig löschen, abbrechen und bestätigen | wie heute, Sprechblase an der Kachel |
| APD-136/Y-20 | `ablauf-fenster` (vorhanden) | Änderung, dann x, Escape und Ziehen nach unten | ‚Änderungen verwerfen‘ an derselben Stelle wie heute |
| APD-136/Y-21 | `ablauf-backup-kachel` (erweitern) | Abgleich fertig, Hinweis offen, dann Zurück am iPhone | Ergebnis ist vorher zu sehen gewesen, danach ist nichts mehr offen |

**Prüfungen umstellen:** 11 Prüfdateien nennen die alten Namen. Prüfungen, die nur das Verhalten der alten Wege belegen (in `presentation.mjs`), entfallen. Alle übrigen öffnen über `present`.

## Wortlaut-Entwurf

**Designrichtlinie 10, alt:** „(`inform(titel, text, { action: { label, icon, run } })`, z. B. ‚Abgleichbericht anzeigen‘)“
**neu:** „(`AD.presentation.present('alert', { title, message, action: { label, icon, run } })`, z. B. ‚Abgleichbericht anzeigen‘)“

**Designrichtlinie 14, alt:** „optional `onDialogOpen()` (wird bei jedem `openDialog` aufgerufen)“
**neu:** „optional `onDialogOpen()` (wird bei jedem Öffnen eines Fensters aufgerufen)“

**Designrichtlinie 15, Zeile `swipeactions`, alt:** „Einträge wie bei `openMenu` mit `shortTitle`“
**neu:** „Einträge wie in einem Menü der AD-Bean `presentation`, mit `shortTitle`“

**Designrichtlinie 15.6, alt:** „**Technisch:** `.menu` (öffnen mit `openMenu`).“
**neu:** „**Technisch:** `.menu` (Einträge aus `commands`, geöffnet über die AD-Bean `presentation`).“

**Designrichtlinie 15.7, alt:** „**Technisch:** `.pop` (`confirmPop`, mehrere Wege `choosePop`).“
**neu:** „**Technisch:** `.pop` (AD-Bean `presentation`, Art `popover`).“ Dazu im Punkt ‚Mehrere Wege‘ das Wort ‚(`choosePop`)‘ streichen.

**Designrichtlinie 15.17, alt:** „(öffnen aus `openDialog`, Lage in `placeDialogs`)“
**neu:** „(öffnen über die AD-Bean `presentation`, Lage in `placeDialogs`)“

**R-1.14, alt:** „alles andere hängt daran (`AD.openMenu(…)`, `AD.createSync(…)`, …“
**neu:** „alles andere hängt daran (`AD.setHtml(…)`, `AD.createSync(…)`, …“

## Bau

Kein eigener Bau, Frage und Vorprüfungen stehen in `APD-149 Stufe 3 navigationbar 0061 Bau-Vorlage.md`. Mehraufwand für den Hilfsagenten etwa 60 min. Die 20 min aus der Vorlage 0059 waren zu knapp, weil dort `ui.js` selbst und die vier Unterschiede noch fehlten. Prüflauf: etwa +0 min.
