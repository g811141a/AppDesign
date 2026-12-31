# Wortlaut: Hilfsagenten sichern Zwischenstände (Zusammenarbeit 0 Nr. 29)

**28.11.2026** · Sitzung AppDesign 0011 · Wunsch des Nutzers:
- Die Hilfsagenten sollen regelmäßig Zwischenstände sichern, damit nach einem Abbruch leicht wieder aufgesetzt werden kann.
- Anlass: Hilfsagent 1 (APD-145) brach an der Nutzungsgrenze für 5 Stunden ab und musste fortgesetzt werden.

## Wo

- Neuer Punkt **0 Nr. 30** in Abschnitt **E. Sitzungen und Übergabe**, direkt nach Nr. 17. Er gehört zu Nr. 16 ‚Übergabe statt Gedächtnis‘: Was nicht auf GitHub steht, ist nach einem Abbruch weg.
- Die Regel steht nur an dieser Stelle (0 Nr. 3), der Kasten oben bleibt unverändert.
- Eingetragen mit **Zusammenarbeit 3.21.0**, also mit diesem Bau (AppDesign 5.0.0). 3.21.0 bringt ohnehin APD-153.

## Alt

> (kein Text – neuer Punkt)

## Neu

> 30. **Hilfsagenten sichern Zwischenstände:** Jeder Auftrag an einen Hilfsagenten verlangt, den Stand nach jedem fertigen Teilschritt (spätestens alle
>     20–30 min) und vor jedem langen Prüflauf zu sichern. Dazu gehören eine Stand-Datei `arbeit/<Thema> <Chatnummer> Stand Hilfsagenten.md` (erledigt, gerade dran,
>     nächste Schritte, Prüfungen mit Ergebnis) und nach Änderungen an AppDesign `node werkzeug/veroeffentlichen.mjs fassung`. Danach kommen Commit und Push
>     auf den Vorbereitungs- bzw. Arbeitszweig. Bricht ein Hilfsagent ab (z. B. an der Nutzungsgrenze), setzt Claude ihn fort (`SendMessage`), statt neu zu beginnen. Der Hilfsagent
>     liest dann zuerst die Stand-Datei und `git status`. Prüfung: Selbstkontrolle.

## Schon jetzt in Kraft (vorläufig, als Anweisung an die Hilfsagenten dieses Baus)

- Der Abschnitt ‚Zwischenstand sichern‘ steht in den gemeinsamen Regeln der Aufträge.
- Hilfsagent 3 (APD-151) hält sich ab sofort daran, und für den letzten Auftrag (APD-152, APD-154, APD-153) gilt er auch.
- **Freigegeben** (Nutzer 28.11.2026, Sitzung AppDesign 0011, im Fenster: „Ja, übernehmen“), eingetragen in Zusammenarbeit 3.21.0.

## Nachtrag 03.12.2026: Erinnerung zur Rücksetzzeit

- Anlass: Hilfsagent 3 stand nach der Rücksetzung der 5-Stunden-Grenze (13:00 UTC) still, bis der Nutzer schrieb – Claude wird nur durch Ereignisse geweckt.
- Neu am Ende von 0 Nr. 30, vor ‚Prüfung: Selbstkontrolle.‘:

> Nennt der Abbruch eine Rücksetzzeit, legt Claude sofort eine Erinnerung (`send_later`) auf diese Zeit plus 5 min an und setzt den Hilfsagenten dann ohne Rückfrage fort.

- **Freigegeben** (Nutzer 03.12.2026, Sitzung AppDesign 0011: „Ja, so in 0 Nr. 30 übernehmen“), eingetragen in Zusammenarbeit 3.21.0.

## Nachtrag 03.12.2026 (abends): Erinnerung schon beim Start

- Anlass: Hilfsagent 4 brach um 15:30 UTC an der 5-Stunden-Grenze ab; die Grenze blockierte auch die Hauptsitzung, so dass keine Erinnerung angelegt werden konnte; fortgesetzt erst um 20:53 UTC, als der Nutzer schrieb.
- Neu in 0 Nr. 30, vor ‚Prüfung: Selbstkontrolle.‘:

> Beim Start eines Hilfsagenten legt Claude zusätzlich alle 2 h eine Erinnerung (`send_later`) an, solange er läuft; sie greift auch dann, wenn die Nutzungsgrenze Claude selbst blockiert.

- **Freigegeben** (Nutzer 03.12.2026, Sitzung AppDesign 0011: „Verbessere den Start eines Hilfsagenten permanent, also immer“), eingetragen in Zusammenarbeit 3.21.0.
