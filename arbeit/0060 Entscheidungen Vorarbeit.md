# Entscheidungen aus der Vorarbeit Priorität 1 (Sitzung AppDesign 0060)

**Stand 22.12.2026** · gesammelt aus den fünf Vorlagen der Sitzungen 0057 bis 0059 und dem Umbau in 0060, in 0061 nachgetragen. Veröffentlicht ist davon nichts. Mit ‚etwa‘ sind Schätzungen gemeint.

**Entschieden am 22.12.2026** (Nutzer, Sitzung AppDesign 0061, im Fenster ‚Alle Empfehlungen‘): 1 ja · 2 a · 3 ja · 4 a · 5 a · 6 a · 7 a · 8 ja · 9 ja · 10 a · 11 a · 12 a · 13 a · 14 a · 15 a · 16 a. Das umfasst das Ja zu Bau und Veröffentlichung von 5.16.1 mit 3.73.1 (sofort) und von 5.17.0 mit 3.74.0 (nach dem Usertest von 5.16.1) und den Wortlaut in Abschnitt 5.

## 1. Zuerst: Das Betragsfeld speichert falsche Beträge

**Was passiert:** Du änderst einen Betrag vorn oder in der Mitte. Ziffern gehen verloren, und der falsche Betrag wird ohne Meldung gespeichert. Es betrifft die Gesamtausgaben und den Preis des Quartiers, auf iPad und iPhone.

| Im Feld steht | Du tippst | Gewollt | Gespeichert wird heute |
|---|---|---|---|
| 234,00 | 15 vor die 2 | 15.234,00 | **1.234,00** |
| 1.234,00 | die 2 löschen, dann 9 | 1.934,00 | **134,00** |

Wer das Feld leert und den Betrag neu tippt, ist nicht betroffen. **Bis zur Korrektur also bitte so ändern.** Ob schon falsche Beträge in deinen Daten stehen, kann ich nicht sehen.

**Ursache:** Beim Setzen des Tausenderpunkts springt der Cursor ans Ende. Die Prüfungen haben es übersehen, weil sie das Feld immer zuerst leeren.

**Behebung:** Der Cursor bleibt an seiner Ziffer. Ich habe sie an Reiselogbuch 3.73.0 ausprobiert, in Chromium und WebKit, iPad- und iPhone-Größe: Alle Beträge stimmen. In der App ist sie noch nicht. Die Sitzung 0056 hat den Fehler ebenfalls nachgestellt. Dabei wackelte der Nachweis in WebKit am iPad in einzelnen Durchgängen, mit und ohne Behebung: Der Cursor stand vor dem ersten Tastendruck schon am Ende. Die festen Prüfungen warten deshalb nach dem Fokus, bis der Cursor ruht, und setzen ihn erst dann.

## 2. Umbau von Vorlage und Bean-Katalog

Der Umbau ist fertig und liegt auf dem Zweig `vorarbeit-prio1`. **Eine vorhandene Prüfung ist seitdem rot** (APD-118/X-8, siehe unten), alle anderen gelaufenen Prüfungen zu Vorlage und Katalog sind grün, in Chromium und WebKit.

**Was sich geändert hat**

- Vorlage: Menüs, Schaltflächen rechts oben und Kontextmenü kommen aus `commands`, Fenster, Sprechblase, Teilen und Meldung aus `presentation`.
- Katalog: Mehr-Menü aus `commands`, die Liste mit `scrollanchor`, fünf Vorführungen ohne alte Wege. Nur `sourcehighlight` zeigt seinen eigenen alten Weg weiter, weil die Datei genau das vorführt.
- Neue Prüfungen melden künftig jeden alten Weg. Vor dem Umbau fanden sie 51 Stellen.

**Was du merkst**

- 52 Bilder vorher und nachher sind gleich (4 Ansichten, nur Chromium).
- In der Vorlage wirkt ‚Ausgabe‘ bei offenem Mehr-Menü beim ersten Tipp, vorher schloss dieser Tipp nur das Menü.
- Die Katalogliste bleibt beim Wählen und Drehen stehen.

**Die rote Prüfung: Menü bleibt offen (iPhone quer, ganz oben)**

Das Mehr-Menü ist offen und du tippst ganz oben (bis 20 px vom Rand) auf ‚Ausgabe‘: Es passiert nichts, das Menü bleibt offen. Safari schickt dort keinen Klick. Etwas tiefer getippt geht es. **Das Reiselogbuch 3.73.0 hat denselben Fehler**, nachgestellt in Chromium und WebKit mit nachgebildetem Safari-Verhalten, nicht am Gerät. Die Ursache liegt in der Bean `presentation`.

**Behebung, in einer Kopie ausprobiert:** Kommt kein Klick, schließt das Menü nach 0,1 Sekunden von selbst. Danach sind X-8 und die Prüfungen der Bean in beiden Browsern grün. Einzelheiten: `arbeit/APD-118 0060 Tipp am oberen Rand.md`.

**Angepasste vorhandene Prüfungen** (beide in `tests/pruefseite.mjs`): Zwei Teile nahmen an, dass ‚Ausgabe‘ bei offenem Menü verdeckt ist. Der verdeckte Fall wird jetzt an anderer Stelle geprüft, der freie zusätzlich.

**Nicht geprüft:** echte Geräte, die übrigen Prüfungen des Reiselogbuchs und der Bildvergleich in WebKit.

## 3. Reihenfolge der Versionen

Die Vorlagen wollten vieles in die Version mit Stufe 2 packen. Das wären vier Themen, erlaubt sind höchstens zwei je Version (0 Nr. 8). Deshalb schlage ich vor:

| Version | Inhalt | Wann |
|---|---|---|
| **5.16.1 mit Reiselogbuch 3.73.1** | Betragsfeld, Vorlage und Katalog aus Beans (mit Tipp am oberen Rand) | nach deinem Ja, 5.16.0 mit 3.73.0 ist seit 22.12.2026 veröffentlicht, P-144 ist ok |
| **5.17.0 mit 3.74.0** | Stufe 2 `quicklook`, Prüfstufe ‚Werkzeug‘ | nach 5.16.1 und deiner Rückmeldung zum Usertest davon |
| danach | Stufe 3, `field`, Stufe 4, Stufe 5, übrige Pakete | je Version eine eigene Bau-Frage |

Das kostet einen vollen Prüflauf mehr (zuletzt rund 119 min). Dafür ist der Fehler früher weg.

**Vor dem Bau von 5.16.1:** 5.16.0 bekam zuletzt noch eine Korrektur in `v5/ui.js` (Commit `bc09668`), die auf `vorarbeit-prio1` fehlt. Sie lässt sich in einem Versuch ohne Konflikt zusammenführen. X-8 und die Prüfungen zu Vorlage und Katalog liefen ohne sie.

## 4. Deine Entscheidungen

Einzelheiten stehen in der genannten Vorlage im Ordner `arbeit/`. Bei jeder Frage steht die Empfehlung zuerst.

**Version 5.16.1 mit 3.73.1**

1. **Soll ich Version 5.16.1 mit Reiselogbuch 3.73.1 erstellen (Betragsfeld, Vorlage und Katalog aus Beans; Prüflauf Stufe voll)?** Empfehlung: ja. Betragsfeld und Tipp am oberen Rand setze ich selbst um (drei Dateien), der Umbau ist schon fertig.
2. **Vorprüfungen dafür:** a) voll: APD-142/T-41 und APD-142/T-42 rot gegen 3.73.0, danach diese und APD-118/X-8 grün in beiden Browsern, etwa 10 min **(Empfohlen)** · b) nur rot in einem Browser, etwa 3 min · c) keine.
3. **Betragsfeld ins Backlog des Reiselogbuchs übernehmen, Priorität 1?** Empfehlung: ja.
4. **Tipp am oberen Rand:** a) in 5.16.1 mitbeheben und ins Backlog eintragen **(Empfohlen)**, ohne die Behebung bleibt der Prüflauf rot · b) Vorlage und Katalog zurückstellen, 5.16.1 nur mit dem Betragsfeld.

**Version 5.17.0 mit 3.74.0** – `APD-149 Stufe 2 0057 Entscheidungsvorlage.md` und `APD-147 0059 Entscheidungsvorlage.md`

5. **Vorschau, Teilen und PDF als Bean `quicklook`:** a) ganzer Ablauf mit Befehlen, Meldung und Backup-Erinnerung **(Empfohlen)** · b) nur Vorschau, Teilen und Drucken.
6. **Lage des PDF:** a) hoch als Standard, Reiselogbuch quer **(Empfohlen)** · b) alles hoch · c) alles quer.
7. **Neue Prüfstufe ‚Werkzeug‘:** a) ja, spart bei etwa jeder fünften Version rund 100 min **(Empfohlen)** · b) grüne Ergebnisse über Versionen mitnehmen · c) nichts ändern.
8. **Wortlaut für 5 a, 6 a und 7 a** (Abschnitt 5) freigeben? Empfehlung: ja.
9. **Soll ich Version 5.17.0 mit 3.74.0 erstellen (Stufe 2 und Prüfstufe ‚Werkzeug‘; Prüflauf Stufe voll), nach deiner Rückmeldung zum Usertest von 5.16.1?** Empfehlung: ja. Ein Hilfsagent setzt sie um (rund 14 Dateien, 2 bis 3 Stunden), mit vollen Vorprüfungen (etwa 35 min).
10. **4 statt 3 Läufe gleichzeitig:** a) beim nächsten vollen Prüflauf einmal versuchen **(Empfohlen)** · b) nein · c) sofort als Standard.

**Danach** – `APD-142 0058 Entscheidungsvorlage.md`, `APD-136 0059 Entscheidungsvorlage.md`, `APD-135 0059 Entscheidungsvorlage.md`

11. **Kopfzeile und Seitenleiste als Beans (Stufe 3):** a) zwei Versionen nacheinander **(Empfohlen)** · b) eine Version · c) nur die Kopfzeile.
12. **Breite der Seitenleiste in ‚Zuletzt gelöscht‘:** a) wie die Hauptliste, dann springt nichts mehr **(Empfohlen)** · b) feste Breite, z. B. 360 px.
13. **Felder und Datum (Stufe 4):** a) zuerst die Grund-Bean `field` in einer eigenen Version **(Empfohlen)** · b) alles zusammen · c) ohne `field`, dafür R-1.13 ändern.
14. **Hinweisleiste ‚gesperrt‘ und ‚gelöscht‘ (Stufe 5):** a) neue Form der Bean `notice` **(Empfohlen)** · b) eigene Bean `tip`.
15. **Übrige Bausteine (APD-136):** a) Pakete 1 bis 4, Tastatur später **(Empfohlen)** · b) nur Pakete 1 und 2 · c) alle fünf.
16. **APD-135 Konsolidierung 3:** a) abschließen, der Rest läuft in APD-136 weiter **(Empfohlen)** · b) zuerst eine Musterseite · c) alle acht Umbauschritte.

**Antwortzeile zum Kopieren** (alle Empfehlungen):

```
1 ja · 2 a · 3 ja · 4 a · 5 a · 6 a · 7 a · 8 ja · 9 ja · 10 a · 11 a · 12 a · 13 a · 14 a · 15 a · 16 a
```

## 5. Wortlaut zu Frage 8

**Vorschau, Teilen und PDF (APD-149 Stufe 2)**

**Designrichtlinie 10, alt:** „PDF im Hochformat, weißer Seitenhintergrund, Dateiname als Seitentitel; das PDF druckt die ganze Ausgabe (R-6.4).“
**neu:** „PDF im Hochformat; **ist der Inhalt breiter als eine Seite im Hochformat, setzt die App `orientation: 'landscape'` (z. B. die Tagestabelle des Reiselogbuchs)**; weißer Seitenhintergrund, Dateiname als Seitentitel; das PDF druckt die ganze Ausgabe (R-6.4).“

**Designrichtlinie 10, neuer Punkt am Ende:** „**Technisch:** AD-Bean `quicklook` (Liste in 15) – Vorschau, HTML über das Teilen-Menü, PDF über das Drucken-Menü, Meldung und Backup-Erinnerung; die App gibt nur Inhalt und Dateinamen. Auch der Abgleichbericht (15.18) nutzt sie.“

**Designrichtlinie 15, neue Zeile der Liste:**

> | `quicklook` | Inhalt | `AD.createQuicklook({ … })` | `item` (Pflicht, Funktion → `{ title, name, html, css }`) · `commands` (Pflicht, dort meldet die Bean ihre Befehle an) · `prefix` (`'output'`, Vorsilbe der Befehle `.preview`, `.html`, `.pdf`, `.share`) · `orientation` (`'portrait'`; `'landscape'` = PDF quer) · `pageWidth` (760 px, Mindestbreite in der Vorschau) · `backup` (`null`; mit der AD-Bean `backup` erinnert die Meldung an ein Backup) | `open` (Vorschau offen) | `preview(source)` · `share(source)` · `print(source)` | `complete` (`{ item, activityType, completed }`) | R-6.2, R-6.3, R-6.4, R-10.8, R-1.13 | 7, 10, 15.18 |

**Reiselogbuch `PROMPT.md` Abschnitt 10, alt:** „Hochformat (Safari ignoriert die Querformat-Vorgabe).“
**neu:** „Querformat (`orientation: 'landscape'` der AD-Bean `quicklook`).“ Dieser Satz erst nach dem Usertest /2, wenn Safari quer druckt.

**Prüfstufe ‚Werkzeug‘ (APD-147), Zusammenarbeit 0 Nr. 2**

**Alt:** „in einer von zwei Stufen: **Stufe Text**, wenn sich nur Texte der App geändert haben (…)“
**Neu:** „in einer von **drei** Stufen: **Stufe Text**, wenn sich nur Texte der App geändert haben (…); **Stufe Werkzeug, wenn `ui.js`, `design.css`, `serviceworker.js`, Vorlage, Bean-Katalog und App ohne Versionsstellen gleich sind wie in der vorigen, voll geprüften Version – dann die Grundprüfungen, die Selbsttests und alle Prüfungen, deren Prüfdatei oder geladenes Modul sich geändert hat, in Chromium und WebKit;**“

**Alt:** „**Eine Bean wird einmal geprüft** (gilt, sobald APD-147 das Werkzeug dafür gebaut hat): Ihre Prüfungen laufen nur, wenn eine AppDesign-Version sie ändert, oder wenn die App eine falsche oder fehlende Reaktion von ihr zeigt; der Prüflauf einer App-Version prüft das Ergebnis in der App.“
**Neu:** entfällt.

Dazu kommen die Stellen, die ‚Stufe Text bzw. voll‘ nennen (0 Nr. 21, AppDesign-`CLAUDE.md`): ‚Stufe Text, Werkzeug bzw. voll‘.

## 6. Auswirkung

- **Qualität:** falsche Beträge und zwei Fehler im Abgleichbericht sind weg, neue Beans werden zuerst an Vorlage und Katalog erprobt.
- **Token:** je Stufe ein Hilfsagent, danach weniger Code in jeder App.
- **Zeit:** ein voller Prüflauf mehr für 5.16.1, etwa +4 min je Prüflauf durch Stufe 2. Die Prüfstufe ‚Werkzeug‘ spart später.
