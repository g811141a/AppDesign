# Entscheidungen aus der Vorarbeit (Sitzung AppDesign 0061)

**Stand 22.12.2026** · angepasst an das Bündeln in vier Versionen (`0061 Bündeln Auftrag Sitzungen.md`). Einzelheiten stehen in der genannten Datei im Ordner `arbeit/`.

## 1. Deine Entscheidungen

**Entschieden am 22.12.2026 im Fenster: alle Empfehlungen** (1 a · 2 a · 3 a · 4 a · 5 a · 6 a · 7 a · 8 a). Darin steckt das Ja zum Wortlaut und zur Veröffentlichung von
5.18.0, 5.19.0 und 5.20.0 mit Reiselogbuch 3.75.0, 3.76.0 und 3.77.0, jeweils nach vollem, grünem Prüflauf und der Rückmeldung zur vorigen Version. Noch einzutragen im
Backlog: APD-141 schließen, APD-139 und APD-70 mit Zeitpunkt, ‚Später‘ nach `0061 Sichtung Später.md`.

Die Empfehlung steht zuerst.

1. **5.18.0, 5.19.0 und 5.20.0 veröffentlichen** (mit Reiselogbuch 3.75.0, 3.76.0 und 3.77.0)?
   a) ja, jede nach vollem, grünem Prüflauf und nach deiner Rückmeldung zur vorigen Version **(Empfohlen)** · b) vor jeder Version neu fragen.
2. **Wortlaut** aus Abschnitt 4 und die Technik-Sätze in `0061 Wortlaut gesammelt.md` freigeben? a) ja **(Empfohlen)** · b) nein, mit Änderungswunsch.
3. **Zurückwischen vom linken Rand (APD-155):** a) geht am iPhone immer zurück, 24 px breit, weiter innen rollt der Inhalt **(Empfohlen)** · b) innen auch, wenn der Inhalt ganz links steht · c) wie heute.
4. **Punkt im Betragsfeld:** ‚12.50‘ wird heute 1.250 €. a) mit 5.19.0 beheben, ein getippter Punkt gilt dann als Komma **(Empfohlen)** · b) sofort als eigene Korrektur, kostet einen Prüflauf mehr · c) lassen.
5. **Bearbeiten-Menü (APD-141):** a) schließen, iOS bringt das Menü mit **(Empfohlen)** · b) formatierter Text (Fett, Kursiv) als neues Thema · c) eigene Kapsel für reinen Text.
6. **Geführte Erfassung (APD-139):** a) Muster nach 5.19.0 mit den fertigen Beans, Icon in der Kopfzeile des Fensters, nicht merken, zuerst nur Tageserfassung **(Empfohlen)** · b) Muster sofort, mit nachgebauten Feldern.
7. **Mehrsprachfähigkeit (APD-70):** a) nach den Beans, Sprachen nennst du dann **(Empfohlen)** · b) jetzt alle Texte in eine Tabelle · c) streichen.
8. **‚Später‘ aufräumen:** a) 7 streichen, 3 gehen in anderen Punkten auf, 10 bleiben **(Empfohlen)** · b) nichts ändern. Liste in `0061 Sichtung Später.md`.

**Antwortzeile zum Kopieren** (alle Empfehlungen):

```
1 a · 2 a · 3 a · 4 a · 5 a · 6 a · 7 a · 8 a
```

## 2. Die vier Versionen

| Version | Inhalt | Dein Test |
|---|---|---|
| 5.17.0 / 3.74.0 | Vorschau, Teilen und PDF als Bean `quicklook`, Prüfstufe ‚Werkzeug‘ (schon freigegeben) | PDF und Teilen |
| 5.18.0 / 3.75.0 | Kopfzeile `navigationbar` mit Paket 1, Seitenleiste `splitview` (APD-156, APD-155), Grund-Bean `field`, Treffer in der Vorlage (APD-166) | Wischen und Drehen |
| 5.19.0 / 3.76.0 | Zahlen, Datum und Eingabehilfen (Stufe 4), Smiley-Leiste und Hinweisleiste (Stufe 5) | Tastatur, Zahlen, Datum |
| 5.20.0 / 3.77.0 | Paket 4 (kleine Beans), Paket 3 `scrollview` | Drehen mit Tastatur und Fenster, Schnellroll-Griff |

Paket 1 kommt mit der Kopfzeile, Paket 2 ist `field`. Deshalb bleiben für 5.20.0 nur die Pakete 3 und 4.

## 3. Was du siehst

Fast alles ist ein Umzug ohne sichtbare Änderung. Sichtbar wird nur das:

- **5.18.0:** Die Seitenleiste springt beim Öffnen von ‚Zuletzt gelöscht‘ nicht mehr. Am iPad gleitet sie auch dann, wenn kein Reiselogbuch offen ist. Ein zweiter Hinweis wartet, bis der erste geschlossen ist, statt ihn zu ersetzen. Mit Frage 3 a geht das Zurückwischen vom Rand auch über der Vorschau.
- **5.19.0:** Das leere Kilometerfeld zeigt hellgrau ‚0,0‘. Eine Ziffer zu viel nimmt kein Zahlenfeld an. Mit Frage 4 a gilt der Punkt als Komma. Der Hinweis über einem gelöschten Reiselogbuch bricht um wie der über einem gesperrten.
- **5.20.0:** nichts.

## 4. Wortlaut zu Frage 2

**R-7.5 (APD-155, nur bei 3 a), alt:** „**Zurückwischen von überall im Inhalt** folgt dem Finger“
**neu:** „**Zurückwischen von überall im Inhalt** folgt dem Finger, **vom linken Rand (24 px) auch über seitlich rollendem Inhalt**“
Dazu „eigenes waagrechtes Rollen“ → „eigenes waagrechtes Rollen **(außer am linken Rand)**“.

**R-7.1 (APD-156), Ergänzung am Ende:** „**die Seitenleiste behält ihre Breite, wenn eine Unterliste (z. B. ‚Zuletzt gelöscht‘) die Hauptliste ablöst**“

**R-5.1 (`decimal`), Ergänzung nach ‚(‚,00‘)‘:** „**jedes leere Zahlenfeld zeigt hellgrau sein Muster (‚0,00‘, ‚0,0‘), ein getippter Punkt gilt als Komma, eine Ziffer über der Höchstzahl nimmt es nicht an, der Cursor bleibt beim Tippen an seiner Stelle**“ (der Teil zum Punkt nur bei 4 a oder b)

**R-3.10 (Hinweisleiste), alt:** „Hinweisleisten mit Symbol, Text und x in einer Zeile (z. B. ‚gesperrt‘) bleiben links.“
**neu:** „Hinweisleisten **(AD-Bean `notice` mit `style: 'bar'`)** mit Symbol, Text und x in einer Zeile (z. B. ‚gesperrt‘, **‚gelöscht‘**) bleiben links.“

**Nur Namen der Bausteine** ändern sich in R-1.14, R-5.3 und den Abschnitten 8, 10, 14, 15 der Designrichtlinie, dazu je eine Zeile je Bean in der Liste in 15. Alt und neu stehen alle in `0061 Wortlaut gesammelt.md`.

## 5. Zeit

Vier volle Prüfläufe zu je rund zwei Stunden, dazu 5.16.1, die gerade läuft: zusammen etwa 10 Stunden. Dazu kommen deine vier Rückmeldungen. **24 Stunden sind möglich, aber knapp.** Ein roter Prüflauf oder ein Fehler am Gerät kostet jeweils Stunden.

## 6. Auswirkung (alle Empfehlungen)

- **Qualität:** jede App bekommt Kopfzeile, Spalten, Felder und Rollen aus einer geprüften Stelle. Größere Versionen erschweren die Fehlersuche.
- **Token:** drei Sitzungen mehr, danach rund 315 Zeilen weniger im Reiselogbuch.
- **Zeit:** vier statt acht volle Prüfläufe.

## 7. Entscheidungen zum Aussehen (Nutzer 22.12.2026, Sitzung AppDesign 0061, im Chat: ‚Ja, bei allen drei die rechten Bilder‘)

Vorgelegt als Bilder vorher (b) und nachher (a), alle drei a):

- **A, Hinweis ‚gesperrt‘ bei großer Schrift (5.19.0):** rollt ab AX1 mit. Commit 3191f13 bleibt.
- **B, Hinweis ‚gelöscht‘ (5.19.0):** sieht aus wie ‚gesperrt‘ (Symbol 26 px, ‚Wiederherstellen‘ bündig unter dem Text). Commits a03e7f0, ae82f66 und 9b66183 bleiben.
- **C, Vorschau gesperrter und gelöschter Reiselogbücher am iPad hoch neben der Seitenleiste (5.18.0):** Tabelle 960 px breit, seitlich wischen wie am iPhone (APD-149/S-67).

**Freigegeben (Nutzer 22.12.2026, Sitzung AppDesign 0063, im Chat ‚Alles ok‘ auf die Frage nach Satz und Ort):** der Satz zu A für Designrichtlinie 4, ‚Hinweise mittig‘ (nicht 7): ‚Eine Hinweisleiste steht beim Rollen unter der Kopfzeile fest; ab der Textgröße AX1 rollt sie mit, sonst verdeckte sie den Inhalt.‘ **P-145 bestanden** (Sitzung AppDesign 0061, im Chat ‚Alles ok‘); 5.17.0 / 3.74.0 wird veröffentlicht.

## 8. Import kennt ‚Bus‘ (Nutzer 22.12.2026, Sitzung AppDesign 0061, im Chat: ‚Ja, Bus auch im Import ergänzen‘)

ReiseLogBuch-Import bekommt eine neue Version zusammen mit Reiselogbuch 3.77.0: Liste der Reisemittel in `PROMPT.md`, K-7 in `ERKENNTNISSE.md`, Selbsttest in `werkzeug/pruefen.mjs`. Vorbereitet von Sitzung 0063
auf dem Zweig `vorbereitung-bus`.
