# Gefundene Fehler aus der Vorarbeit (Sitzung AppDesign 0061)

**Stand 22.12.2026** · beim Lesen für `decimal` (APD-149 Stufe 4) gefunden, nichts behoben. Gelesen an Reiselogbuch 3.73.1 und AppDesign 5.16.1, beide noch nicht veröffentlicht.

**So nachgestellt:** Ich habe die Zeile der App in Node Zeichen für Zeichen ausgeführt. Im Browser habe ich nichts nachgestellt, weil gerade ein Prüflauf läuft. Der rote Nachweis im Browser steht also noch aus.

## 1. Gegangene Kilometer: aus 0,8 km werden 8 km

**Was du merkst:** Du tippst im Schritt ‚Gegangene Kilometer‘ eine Zahl unter 1. Die 0 und das Komma verschwinden, und die falsche Zahl wird ohne Meldung gespeichert. Statistik und Ausgabe rechnen damit weiter.

| Du tippst | Im Feld steht | Gespeichert |
|---|---|---|
| 0,8 | 8 | **8 km** statt 0,8 km |
| ,5 | 5 | **5 km** statt 0,5 km |
| 10,5 | 10,5 | 10,5 km, richtig |

- **Ursache:** `ReiseLogBuch/index.html` Zeile 1698. Der Ausdruck `/^0*(\d{0,2})(,\d?)?/` streicht jede führende 0, auch die vor dem Komma. Danach steht das Feld leer da, und ein Komma ohne Ziffer davor nimmt es nicht an.
- **Nicht gewollt:** Beim Laden lässt die App Werte ab 0,05 km ausdrücklich zu (Zeile 288). In den Testfall-Listen steht nichts von einer Untergrenze.
- **Warum fiel es nicht auf?** `ablauf-preis-km` tippt ‚12,5‘, ‚123‘, ‚1,25‘, ‚a‘, ‚07‘ und ‚12.5‘, aber keine Zahl unter 1.
- **Schon falsch gespeicherte Tage** kann ich nicht sehen. Prüfe Tage, an denen du weniger als 1 km eingetragen hast.
- **Bis zur Behebung:** Der Fehler lässt sich beim Tippen nicht umgehen.

## 2. Gegangene Kilometer: eine Ziffer in der Mitte schneidet den Rest ab

**Was du merkst:** Im Feld steht 12,5. Du tippst eine Ziffer davor oder dazwischen, und der Rest ist weg.

| Im Feld | Cursor | Du tippst | Heute | Richtig |
|---|---|---|---|---|
| 12,5 | vor der 1 | 3 | 31 | 12,5 (dritte Ziffer nicht annehmen) |
| 12,5 | hinter der 2 | 3 | 12 | 12,5 |
| 6,5 | hinter der 6 | Rücktaste, dann 7 | 7 | 7,5 |

- **Ursache:** dieselbe Zeile 1698. Sie liest nur vom Anfang bis zur zweiten Ziffer und wirft alles dahinter weg.
- Es ist dieselbe Art Fehler wie beim Betragsfeld (RLB-138), nur in eigenem Code. 3.73.1 behebt ihn deshalb nicht mit.

## Behebung für 1 und 2

Führende Nullen nur streichen, wenn eine Ziffer folgt, ‚,5‘ zu ‚0,5‘ ergänzen, eine dritte Vorkommaziffer nicht annehmen und den Cursor an seiner Ziffer halten. Das ist derselbe Weg wie in `bindMoney` (Zeile 875–893), eine Datei, etwa 10 Zeilen. In Node stimmen damit alle 12 ausprobierten Eingaben, auch die sechs der vorhandenen Prüfung.

**Keine Frage nötig:** Der Fehler speichert falsche Werte, und das richtige Verhalten ist eindeutig. Nach deiner Entscheidung vom 22.12.2026 (`0061 Fehler selbst beheben und Tempo.md`) behebt die Hauptsitzung ihn ohne Frage und veröffentlicht ihn sofort als eigene Korrektur nach vollem, grünem Prüflauf, also als 3.73.2 nach 3.73.1. AppDesign ändert sich dafür nicht. Der Bericht dazu nennt den Fehler zuerst, mit einem Testfall für dich.

**Prüfung** (`ablauf-preis-km`, iPad und iPhone, Chromium und WebKit):

| Nr. | Handlung | Erwartet | Gegen 3.73.1 |
|---|---|---|---|
| APD-142/T-46 | Kilometer leer, ‚0,8‘ tippen, Fenster mit Häkchen schließen | ‚0,8‘, gespeichert 0,8 | muss rot sein (8) |
| APD-142/T-47 | Kilometer leer, ‚,5‘ tippen | ‚0,5‘, gespeichert 0,5 | muss rot sein (5) |
| APD-142/T-48 | ‚12,5‘, Cursor vor die 1, ‚3‘; danach Cursor hinter die 2, ‚3‘ | beide Male ‚12,5‘ | muss rot sein (31 und 12) |
| APD-142/T-49 | ‚6,5‘, Cursor hinter die 6, Rücktaste, ‚7‘ | ‚7,5‘ | muss rot sein (7) |
| APD-142/T-50 | die sechs vorhandenen Eingaben (RLB-111/M-1) | wie heute | grün, bleibt so |

**Seit wann:** seit Reiselogbuch 3.42.0 (30.10.2026, RLB-111, Commit 451d092). Damit kam die Nachkommastelle dazu.

**Backlog:** Vorschlag Reiselogbuch, Priorität 1. Die Nummer vergibt die Sitzung, die den Eintrag schreibt.

## 3. Betragsfeld: Ein Punkt gilt als Tausenderpunkt

**Was du merkst:** Du tippst ‚12.50‘. Im Feld steht ‚1.250‘, gespeichert werden 1.250 €. Im Kilometerfeld wird derselbe Punkt zum Komma.

- **Ursache:** `bindMoney` streicht jeden Punkt (Zeile 878). Für die eigenen Tausenderpunkte ist das nötig.
- **Betrifft dich das?** Ob deine Tastatur in diesem Feld einen Punkt anbietet, weiß ich nicht. Vermutung: am iPhone mit deutscher Region nicht, an einer angeschlossenen Tastatur schon.
- **Vorschlag:** kein eigener Bau. In `decimal` gilt ein getippter Punkt als Komma, ein eingefügtes ‚1.234,50‘ bleibt richtig (`APD-149 Stufe 4 0061 Bau-Vorlage.md`).

## Bekannt und kein neuer Fehler

Toter Code für die darübergelegte Seitenleiste und die wirkungslosen Größen `--bar-h` und `--pnav-h` stehen schon als APD-142/F-5 und APD-142/F-6 fest. Beides räumt Stufe 3 weg.
