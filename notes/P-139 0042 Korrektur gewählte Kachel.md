# P-139/1 nicht ok – Text der gewählten Kachel wird grau (AppDesign 0042)

**Stand 17.12.2026** · Rückmeldung: P-139/0, /2, /3 und /4 ok, **P-139/1 nicht ok**

## Rückmeldung

Eine gewählte Kachel hat einen dunkelblauen Hintergrund. Drückt man lange auf sie, wird der kleine Text der Kachel von Weiß zu Dunkelgrau. Auf dem Blau ist er dann unlesbar. Die Schriftfarbe soll sich dabei nicht ändern.

## Nachgestellt (in dieser Sitzung, iPad quer, Seitenleiste, Reiselogbuch ‚Australien‘ gewählt)

| Zeitpunkt | Klassen der Kachel | Titel | kleiner Text | Hintergrund |
|---|---|---|---|---|
| vorher | `side-row current` | weiß | weiß 85 % | Blau |
| 100 ms gedrückt | `+ highlighted` | weiß | weiß 85 % | Blau |
| 300 ms (angehoben) | `+ lifted` | weiß | weiß 85 % | Blau |
| Kontextmenü offen | `side-row current on` | weiß | **grau `rgb(110,110,115)`**, dunkel `rgb(152,152,157)` | Blau |

- Der Fehler steckt im **Zustand ‚Kontextmenü offen‘**. Das Anheben ist nicht beteiligt.
- Hell und dunkel sind betroffen (WebKit).
- **Schon in 3.68.0 genauso** (Lauf gegen `a7aca2e`). Das ist kein neuer Fehler von 5.12.0, P-139/1 hat ihn nur zum ersten Mal sichtbar gemacht.

## Ursache

In `design.css` sind zwei Regeln verschieden stark:
- `#side .side-row.on small { color: var(--muted); }` (Zeile 389, Kachel mit offenem Kontextmenü) ist stärker als
- `.side-row.current small { color: rgba(255,255,255,.85); }` (Zeile 397, gewählte Kachel), weil dort `#side` fehlt.

Beim Hintergrund und beim Titel hat die Regel für `.current` dagegen `#side` und steht später, sie gewinnt dort. Deshalb bleiben Kachel blau und Titel weiß, nur der kleine Text wird grau.

**Dieselbe Lücke anderswo:**
- Mit ‚Kontrast erhöhen‘ ist die Kachel nicht betroffen: Zeile 909 nennt schon `#side .side-row.current small`.
- Die Zeilen der Liste (`.irow`) sind nicht betroffen: `.irow.on` setzt nur den Hintergrund, und `.irow.current` gewinnt.
- Gefunden habe ich das durch Lesen von `design.css`. Am Gerät und automatisch geprüft ist es nur für die Seitenleiste.

**Warum die Prüfungen es übersahen:** Keine Prüfung drückt lange auf die **gewählte** Kachel und prüft dann die Farben. `ablauf-bausteine` drückt auf irgendeine Kachel, `ablauf-beruehren` auf eine nicht gewählte. Die Kontrastprüfung (`hig`, R-10.2) läuft nie mit offenem Kontextmenü über der gewählten Kachel.

## Möglichkeiten

### a) In AppDesign beheben: Korrekturversion AppDesign 5.12.1 / Reiselogbuch 3.69.1 (Empfohlen)

- **Was sie kann:** Die gewählte Kachel behält ihre Farben, auch während ihr Kontextmenü offen ist. Das gilt für alle Apps mit Seitenleiste.
- **Einbau:** `design.css`, Zeile 397 bekommt zusätzlich `#side .side-row.current small`. Es ist eine Zeile, alles andere bleibt.
- **AD-Bean:** keine, weil es nur eine Farbregel der Seitenleiste ist (Baustein 15.4), keine neue Funktion.
- **Reiselogbuch 3.69.1** hebt auf Fassung 5.12.1, sonst ändert sich in der App nichts.
- **Testfälle (automatisch):** 2 neue Schritte in `ablauf-beruehren`, also keine neue Prüfdatei. Die Liste steht unten.
- **Umsetzung:** nach 0 Nr. 30 durch einen Hilfsagenten (Opus 5.5, Aufwand hoch), mit Stand-Datei. Ich schreibe die Texte und starte `los`.
- **Prüflauf:** Stufe **voll**, weil `design.css` sich ändert und damit die Prüfsumme jeder Prüfung. Das sind etwa 140 min wie beim 1. Lauf von 5.12.0 (137 min), dazu das Warten auf Pages. Das ist eine Schätzung.
- **Wirkung:**
  - *Qualität:* Der Fehler ist behoben, und eine feste Prüfung verhindert, dass er wiederkommt.
  - *Token:* mittel, durch den Hilfsagenten und den vollen Lauf.
  - *Zeit:* etwa 2,5 h.

### b) Nur im Reiselogbuch überschreiben

- `index.html` bekommt eine eigene Regel.
- **Nicht empfohlen:** Die Regel gehört nach AppDesign (allgemein, 0 Nr. 10). Andere Apps hätten den Fehler weiter. Auch das ändert die Prüfsumme aller Prüfungen, es bringt also keine Zeit.

## Testfall-Liste (Möglichkeit a)

| Nr. | Gerät, Lage, Darstellung | Handlung | Erwartet | Prüfung |
|---|---|---|---|---|
| P-139/F-1 | iPad quer, hell | gewählte Kachel der Seitenleiste lange drücken, bis das Kontextmenü offen ist | Titel und kleiner Text haben dieselbe Farbe wie vorher, der Hintergrund bleibt blau | `ablauf-beruehren`, neuer Schritt; dazu die Grundregeln mit Kontrast (R-10.2) |
| P-139/F-2 | iPad quer, dunkel | wie F-1 | wie F-1 | `ablauf-beruehren` |
| P-139/F-3 | iPad quer, hell und dunkel | Menü schließen | Die Kachel sieht aus wie vorher (gewählt, Farben gleich) | `ablauf-beruehren` |

- **Gegenprobe:** gegen 3.69.0 (veröffentlicht) rot für F-1 und F-2.
- **Usertest P-140:**
  - /0 Version prüfen.
  - /1 iPad: gewählte Kachel lange drücken, der kleine Text bleibt weiß und lesbar.

## Als allgemeine Regel festhalten? (0 Nr. 4, Wortlaut nach 0 Nr. 29)

Empfehlung: **Ja**, als Ergänzung von R-7.1 (Designrichtlinie allgemein 17), mit dem Test als Prüfung.

- **alt:** `| R-7.1 | **Zentrale Liste als Kacheln:** höchstens ein Eintrag blau; je Kachel ‚geändert am … · Gerät‘; Kacheln laufen unter dem Kopf und hinter der Backup-Kachel durch; Position bleibt beim Neuaufbau, der gewählte Eintrag bleibt sichtbar | hig.mjs | – | 15.4 |`
- **neu:** `| R-7.1 | **Zentrale Liste als Kacheln:** höchstens ein Eintrag blau; je Kachel ‚geändert am … · Gerät‘; Kacheln laufen unter dem Kopf und hinter der Backup-Kachel durch; Position bleibt beim Neuaufbau, der gewählte Eintrag bleibt sichtbar; **der blaue Eintrag behält Hintergrund und Schriftfarben, auch während sein Kontextmenü offen ist** | hig.mjs; Reiselogbuch `ablauf-beruehren` (P-139/F-1 bis P-139/F-3) | – | 15.4 |`

## Noch offen von vorher

Wackler `hig (Text 23)` · WebKit (im 3. Start unter Last rot, allein und im 4. Start grün): Soll er ins Backlog von AppDesign? Empfehlung: Ja, Priorität 2.
