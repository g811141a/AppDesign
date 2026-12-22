# Entscheidungen aus der Vorarbeit (Sitzung AppDesign 0061)

**Stand 22.12.2026** · gesammelt aus den Vorlagen des Hilfsagenten. Gebaut ist davon nichts. Einzelheiten stehen in der genannten Datei im Ordner `arbeit/`.

## 1. Deine Entscheidungen

Die Empfehlung steht zuerst.

**Bauen**

1. **Die übrigen Beans in sechs Versionen bauen, in der Reihenfolge aus Abschnitt 2?**
   a) ja, und Paket 4 zusammen mit Stufe 5 statt nach Paket 3, spart einen Prüflauf **(Empfohlen)** · b) ja, aber Paket 4 in einer eigenen Version am Ende · c) nur 5.18.0, danach neu fragen.
   Ein Ja zu a oder b ist das Ja zum Bau und zur Veröffentlichung jeder Version aus der Tabelle, jeweils nach vollem, grünem Prüflauf.
2. **Vorprüfungen dafür:** a) voll, 25 bis 50 min je Version **(Empfohlen)** · b) nur WebKit, 15 bis 30 min · c) keine.
3. **Auf deinen Usertest warten?**
   a) nach 5.20.0 und 5.22.0 nicht, du testest sie mit der nächsten Version zusammen **(Empfohlen)** · b) nach jeder Version, wie es 0 Nr. 22 heute sagt.
   Beide Versionen sind Umzüge ohne gewollte sichtbare Änderung. a ist eine Ausnahme von 0 Nr. 22 nur für diese zwei.
4. **Wortlaut** aus Abschnitt 4 und die Technik-Sätze in den Bau-Vorlagen freigeben? Empfehlung: ja.

**Bedienung**

5. **Zurückwischen vom linken Rand (APD-155):** a) geht am iPhone immer zurück, 24 px breit, weiter innen rollt der Inhalt **(Empfohlen)** · b) innen auch, wenn der Inhalt ganz links steht · c) wie heute.
6. **Punkt im Betragsfeld:** ‚12.50‘ wird heute 1.250 €. a) mit `decimal` in 5.21.0 beheben, ein getippter Punkt gilt dann als Komma **(Empfohlen)** · b) sofort als eigene Korrektur, kostet einen Prüflauf mehr · c) lassen.

**Punkte in Klärung**

7. **Bearbeiten-Menü (APD-141):** a) schließen, iOS bringt das Menü mit **(Empfohlen)** · b) formatierter Text (Fett, Kursiv) als neues Thema · c) eigene Kapsel für reinen Text.
8. **Geführte Erfassung (APD-139):** a) Muster nach 5.22.0 mit den fertigen Beans, Icon in der Kopfzeile des Fensters, nicht merken, zuerst nur Tageserfassung **(Empfohlen)** · b) Muster sofort, mit nachgebauten Feldern.
9. **Mehrsprachfähigkeit (APD-70):** a) nach den Beans, Sprachen nennst du dann **(Empfohlen)** · b) jetzt alle Texte in eine Tabelle · c) streichen.
10. **‚Später‘ aufräumen:** a) 7 streichen, 3 gehen in anderen Punkten auf, 10 bleiben **(Empfohlen)** · b) nichts ändern. Liste in `0061 Sichtung Später.md`.

**Antwortzeile zum Kopieren** (alle Empfehlungen):

```
1 a · 2 a · 3 a · 4 ja · 5 a · 6 a · 7 a · 8 a · 9 a · 10 a
```

Keine Frage mehr brauchen APD-166 (schon entschieden, kommt mit 5.20.0), APD-176 (erledigt mit 5.16.0) und die falschen Kilometer unter 1 (behoben in 3.73.1).

## 2. Verteilung auf Versionen

Höchstens zwei Themen je Version. ‚Bau‘ ist die Schätzung für einen Hilfsagenten.

| Version | Inhalt | Bau | Vorprüfungen | Brauchst du ein Gerät? |
|---|---|---|---|---|
| 5.18.0 / 3.75.0 | Kopfzeile `navigationbar`, Paket 1 (alte Wege entfernen) | 2–3 h | 30 min | kurz: Kopfzeile und Suche ansehen |
| 5.19.0 / 3.76.0 | Spalten `splitview` mit fester Breite (APD-156), Zurückwischen vom Rand (APD-155) | 3–4 h | 45 min | **ja: Wischen, Drehen** |
| 5.20.0 / 3.77.0 | Grund-Bean `field`, Treffer in der Vorlage (APD-166) | 2 h | 25 min | nein, mit der nächsten |
| 5.21.0 / 3.78.0 | Stufe 4: `decimal` · Datum und Eingabehilfen | 2,5–3 h | 30 min | **ja: Tastatur, Zahlen, Datum** |
| 5.22.0 / 3.79.0 | Stufe 5: Smileys und Hinweisleiste · Paket 4 (kleine Beans) | 3,5–4 h | 35 min | nein, mit der nächsten |
| 5.23.0 / 3.80.0 | Paket 3 `scrollview` | 3–4 h | 50 min | **ja: Drehen mit Tastatur und Fenster, Griff** |

5.17.0 mit 3.74.0 (Vorschau und PDF) kommt davor und braucht dich ebenfalls, für PDF und Teilen.

## 3. Geht das in 24 Stunden?

**Nein, nicht alles.** Realistisch sind 5.16.1 bis 5.18.0, mit Glück auch 5.19.0. Die Entscheidungen und Vorlagen für alles andere liegen dann bereit.

| Was | Rechnung | Summe |
|---|---|---|
| Volle Prüfläufe | 8 Versionen (5.16.1 bis 5.23.0) × 119 min | 15,9 h |
| Vorprüfungen | 35 + 30 + 45 + 25 + 30 + 35 + 50 min | 4,2 h |
| **Belegte Prüfumgebung** | nacheinander, weil sich Prüfungen gegenseitig stören | **20,1 h** |
| Bau der sechs Versionen | überlappt nur zum Teil mit dem Prüfen | 16–20 h |

- **Es fehlen darin:** rote Prüfläufe, deine Usertests und die Zeit, in der du schläfst. Ein einziger roter Lauf kostet bis zu zwei Stunden.
- **Der Bau begrenzt genauso:** Jede Version setzt auf der vorigen auf. Vorausbauen hilft um eine Version, nicht um drei.
- **Unsicher:** Die 119 min stammen vom letzten vollen Lauf mit 3 Läufen gleichzeitig. Der laufende nutzt 4. Wird er deutlich kürzer, verbessert sich die Rechnung.
- **Meine Schätzung für alles bis 5.23.0:** zwei bis drei Tage, je nachdem, wie schnell deine Rückmeldungen kommen.
- **Danach offen:** Muster der geführten Erfassung (APD-139), Mehrsprachfähigkeit (APD-70), die Tastatur als letztes Paket und der Rest unter ‚Später‘.

## 4. Wortlaut zu Frage 4

**R-7.5 (APD-155), alt:** „**Zurückwischen von überall im Inhalt** folgt dem Finger“
**neu:** „**Zurückwischen von überall im Inhalt** folgt dem Finger, **vom linken Rand (24 px) auch über seitlich rollendem Inhalt**“
Dazu „eigenes waagrechtes Rollen“ → „eigenes waagrechtes Rollen **(außer am linken Rand)**“.

**R-7.1 (APD-156), Ergänzung am Ende:** „**die Seitenleiste behält ihre Breite, wenn eine Unterliste (z. B. ‚Zuletzt gelöscht‘) die Hauptliste ablöst**“

**R-5.1 (`decimal`), Ergänzung nach ‚(‚,00‘)‘:** „**jedes leere Zahlenfeld zeigt hellgrau sein Muster (‚0,00‘, ‚0,0‘), ein getippter Punkt gilt als Komma, eine Ziffer über der Höchstzahl nimmt es nicht an, der Cursor bleibt beim Tippen an seiner Stelle**“

**R-3.10 (Hinweisleiste), alt:** „Hinweisleisten mit Symbol, Text und x in einer Zeile (z. B. ‚gesperrt‘) bleiben links.“
**neu:** „Hinweisleisten **(AD-Bean `notice` mit `style: 'bar'`)** mit Symbol, Text und x in einer Zeile (z. B. ‚gesperrt‘, **‚gelöscht‘**) bleiben links.“

**Nur Namen der Bausteine** ändern sich in R-1.14, R-5.3 und den Abschnitten 8, 10, 14, 15 der Designrichtlinie, dazu je eine Zeile je Bean in der Liste in 15. Alt und neu stehen am Ende jeder Bau-Vorlage.

## 5. Dateien

| Thema | Datei |
|---|---|
| Kopfzeile, Spalten | `APD-149 Stufe 3 navigationbar 0061 Bau-Vorlage.md`, `APD-149 Stufe 3 splitview 0061 Bau-Vorlage.md` |
| Felder, Zahlen, Datum | `APD-136 field 0061 Bau-Vorlage.md`, `APD-149 Stufe 4 0061 Bau-Vorlage.md` |
| Smileys, Hinweisleiste | `APD-149 Stufe 5 0061 Bau-Vorlage.md` |
| Pakete 1, 3 und 4 | `APD-136 Paket 1 0061 Bau-Vorlage.md`, `APD-136 Paket 3 scrollview 0061 Bau-Vorlage.md`, `APD-136 Paket 4 0061 Bau-Vorlage.md` (Paket 2 ist `field`) |
| In Klärung | `APD-139`, `APD-141`, `APD-155`, `APD-166`, `APD-176`, `APD-70`, je `… 0061 Entscheidungsvorlage.md` |
| Fehler, ‚Später‘ | `0061 Gefundene Fehler.md`, `0061 Sichtung Später.md` |

## 6. Auswirkung (alle Empfehlungen)

- **Qualität:** jede App bekommt Kopfzeile, Spalten, Felder und Rollen aus einer geprüften Stelle.
- **Token:** je Version ein Hilfsagent, danach rund 315 Zeilen weniger im Reiselogbuch.
- **Zeit:** sechs volle Prüfläufe, durch Frage 1 a einer weniger als geplant.
