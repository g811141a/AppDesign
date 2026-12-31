# Stufe 5: Smiley-Leiste `emojibar` und Hinweisleiste in `notice` – Bau-Vorlage (Sitzung AppDesign 0061)

**Stand 22.12.2026** · Vorarbeit nach 0 Nr. 25, nichts gebaut. Gelesen an 5.16.1 und 3.73.1. **Schon entschieden:** eigene Bean für die Smiley-Leiste, die Hinweisleiste als neue Form von `notice`. Befunde: `APD-142 0058 Entscheidungsvorlage.md`, Abschnitt 5 (APD-142/F-15 bis APD-142/F-17). Voraussetzung ist `textview` aus Stufe 4.

## Was sich für dich ändert

Fast nichts. Der Hinweis über einem gelöschten Reiselogbuch und der über einem gesperrten sehen heute schon fast gleich aus. Danach sind sie es ganz, mit einer kleinen Folge: Beim gelöschten bricht der Text dann an derselben Stelle um wie beim gesperrten.

## Schnittstelle

**`emojibar`** · Ein Vorbild als Baustein gibt es bei Apple nicht. Die Form kommt von der Tapback-Leiste in Nachrichten (Designrichtlinie 15.12), der Name folgt der Aufgabe.

| Teil | Name | Bedeutung |
|---|---|---|
| Anlegen | `AD.createEmojibar(element, { … })` | je Leiste ein Exemplar |
| Eigenschaften | `defaults` (Pflicht) | Smileys in Standardreihenfolge |
| | `usage` (Pflicht) | Funktion, gibt das Objekt mit den Zählern der App |
| | `hidden` (Pflicht) | Funktion, gibt die Liste der entfernten Smileys |
| | `textview` (`null`) | die Bean `textview`, in die ein Tipp einfügt |
| | `label` (`'Smileys'`) | Name für VoiceOver |
| Nur lesen | `items` | die Smileys in der gezeigten Reihenfolge |
| Methoden | `count(before, after)` | Zähler nach einer Textänderung anpassen (heute `countMoods`) |
| | `refresh()` | neu zeichnen, die Lage der Leiste bleibt |
| Ereignisse | `select` | `{ symbol }` |
| | `change` | `{ reason }` mit `'remove'` oder `'reset'`; die App speichert |

**Die Daten bleiben in der App.** `moodUsage`, `hiddenMoods`, `foodUsage` und `hiddenFood` stehen im Backup und heißen weiter so (R-9.2). Die Bean ändert nur ihren Inhalt und meldet `change`.

**`notice`, neue Form** · Vorbild ist der Tipp, der in der Seite steht ([`TipView`](https://developer.apple.com/documentation/tipkit/tipview)): Symbol, kurzer Text, Schaltfläche, x.

| Neu | Bedeutung |
|---|---|
| `style` (`'box'`; `'bar'`) | `'box'` wie bisher mittig; `'bar'` als Leiste mit Symbol links, Text und Schaltfläche in einer Zeile |
| `icon` (`''`) | Symbol der Leiste, z. B. `lock`, `trash` |
| `closable` (aus) | rundes x ‚Hinweis ausblenden‘ |
| Ereignis `close` | das x wurde angetippt |

Die Leiste steht beim Rollen unter der Kopfzeile fest. `recentlydeleted.noticeHtml(id)` baut sie künftig über `notice`, die Methode bleibt.

## Umbau

| Datei | Was |
|---|---|
| `v5/ui.js` | `createEmojibar` neu (rund 90 Zeilen), `createNotice` (2072–2106) erweitert, `noticeHtml` (2436–2442) darauf umgestellt |
| `v5/design.css` | `.ad-notice.bar` mit den Farben und Maßen von `.lockinfo`; `.ad-recentlydeleted-notice…` (622–627) entfällt |
| `ReiseLogBuch/index.html` | `quickMoods`, `countMoods`, `mountMoodRow` und `confirm` entfallen (rund 85 Zeilen), das Markup und CSS von `.lockinfo` und `.lockbar` ebenso (127–145, 954–961, 1000) |
| Katalog | `emojibar.js` neu mit einem Textfeld darunter, `notice.js` um zwei Fälle ergänzt |

**Zum Aufpassen**

- **Nur-Text-Schaltfläche:** `noticeHtml` bindet ‚Wiederherstellen‘ über `data-restore`, `notice` über `action`. Das Ereignis der Bean `recentlydeleted` muss gleich bleiben.
- **Reihenfolge der Leiste:** Sie ändert sich heute erst beim nächsten Öffnen, nicht beim Antippen. Das bleibt so, sonst springen die Smileys unter dem Finger.
- **Zwei Leisten im selben Fenster:** Jede hat eigene Daten, die Abfrage steht an der richtigen Schaltfläche.

## Testfall-Liste

Alle in Chromium und WebKit, iPad quer und iPhone hoch.

| Nr. | Prüfung | Handlung | Erwartet |
|---|---|---|---|
| APD-149/S-90 | `katalog` (neu) | antippen in leerer Zeile, hinter Smiley, mitten im Text | eingefügt wie in Designrichtlinie 8, `select` einmal |
| APD-149/S-91 | `katalog` (neu) | 1 s drücken, ‚Entfernen‘; dasselbe mit ‚Abbrechen‘; nach 0,6 s loslassen | weg und `change`; bleibt; keine Abfrage. **Gegenprobe:** Frist 600 ms, muss rot werden |
| APD-149/S-92 | `katalog` (neu) | entfernten Smiley im Text tippen, `count` | steht wieder in der Leiste |
| APD-149/S-93 | `katalog` (neu) | `count` mit mehr und weniger Smileys | Zähler stimmen, nie unter 0, 0 wird gelöscht |
| APD-149/S-94 | `katalog` (neu) | Leiste nach rechts wischen, antippen, `refresh` | Lage bleibt auf ± 1 px |
| APD-149/S-95 | `katalog` (neu) | ↺, ‚Zurücksetzen‘ | Standardreihenfolge, Zähler leer |
| APD-149/S-96 | `ablauf-smiley-leiste` (vorhanden) | Kommentar und Essen im selben Fenster | wie heute, Daten getrennt |
| APD-149/S-97 | `backup` (vorhanden) | Backup mit Zählern laden | Zähler und entfernte Smileys unverändert, Schlüssel gleich |
| APD-149/S-98 | `katalog` (neu) | `notice` als Leiste, mit und ohne x, Text 17, 33 und 53, hell und dunkel | Farben und Maße wie ‚gesperrt‘ heute, nichts ragt hinaus |
| APD-149/S-99 | `ablauf-sperre` (vorhanden) | Hinweis, ‚Entsperren‘, x, rollen, drehen | wie heute |
| APD-149/S-100 | `ablauf-zuletzt-geloescht` (vorhanden) | Hinweis, ‚Wiederherstellen‘ | wie heute |
| APD-149/S-101 | `schnittstelle` (erweitern) | App lesen | kein `lockinfo`, `mountMoodRow`, `countMoods`. **Muss gegen die vorige Version rot sein** |

## Wortlaut-Entwurf

**R-3.10, alt:** „Ausnahme: Hinweisleisten mit Symbol, Text und x in einer Zeile (z. B. ‚gesperrt‘) bleiben links.“
**neu:** „Ausnahme: Hinweisleisten **(AD-Bean `notice` mit `style: 'bar'`)** mit Symbol, Text und x in einer Zeile (z. B. ‚gesperrt‘, **‚gelöscht‘**) bleiben links.“

**Designrichtlinie 15.12, alt:** „Smiley-Leiste: Verhalten siehe 8; Smileys als runde schwebende 44 × 44-Schaltflächen, Abstand 12 px.“
**neu:** „Smiley-Leiste **(AD-Bean `emojibar`)**: Verhalten siehe 8; **Smileys in einer Auswahl-Kapsel, rechts daneben ↺**.“

Der alte Satz beschreibt einzelne runde Schaltflächen. Gebaut ist seit langem die Kapsel (`mountMoodRow` nutzt `segmentedcontrol.html`). Der neue Satz beschreibt also, was du heute siehst.

**Designrichtlinie 15, Liste:** neue Zeile und Ergänzung

> | `emojibar` | Eingabe | `AD.createEmojibar(element, { … })` | `defaults` (Pflicht, Smileys in Standardreihenfolge) · `usage` (Pflicht, Funktion → Zähler der App) · `hidden` (Pflicht, Funktion → entfernte Smileys) · `textview` (`null`, dort fügt ein Tipp ein) · `label` (`'Smileys'`) | `items` | `count(before, after)` · `refresh()` | `select` (`{ symbol }`) · `change` (`{ reason }`) | R-3.5, R-5.4, R-9.2, R-1.13 | 8, 15.12 |
>
> Zeile `notice`, Eigenschaften ergänzt um: `style` (`'box'`; `'bar'` = Leiste mit Symbol links) · `icon` (`''`, Symbol der Leiste) · `closable` (aus; ein = x ‚Hinweis ausblenden‘); Ereignisse ergänzt um: `close`

## Bau-Frage (Entwurf)

‚Soll ich Version 5.22.0 mit Reiselogbuch 3.79.0 erstellen (Smiley-Leiste als Bean `emojibar`, Hinweisleiste als Form der Bean `notice`; Prüflauf Stufe voll)?‘

- **Umsetzung:** ein Hilfsagent, Schätzung 2 Stunden.
- **Vorprüfungen:** a) voll: APD-149/S-91 (Gegenprobe) und APD-149/S-101 rot, danach `katalog`, `ablauf-smiley-leiste`, `ablauf-sperre`, `ablauf-zuletzt-geloescht` und `backup` grün in beiden Browsern, etwa 25 min **(Empfohlen)** · b) nur WebKit, etwa 15 min · c) keine.
- **Prüflauf:** etwa +3 min.

**Wirkung:** Qualität: Smileys und Hinweise verhalten sich in jeder App gleich. Token: rund 115 Zeilen weniger in der App. Zeit: ein voller Prüflauf.
