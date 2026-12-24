# Reiselogbuch auf AD-Beans – was noch fehlt (Sitzung AppDesign 0063)

**Stand 24.12.2026** · gelesen an 3.82.0 / 5.25.0 (`index.html` 1577 Zeilen). Nichts gebaut. Vorgänger: `arbeit/APD-149 0051 Analyse App auf Beans.md`. Zeilen sind Schätzungen.

## Ergebnis

Alle 13 Teile der Analyse vom 19.12.2026 (K-1 bis K-13) laufen über AD-Beans. Beim Lesen des heutigen Codes bleiben sechs Teile mit allgemeinem Verhalten in der App, rund 260 Zeilen:

| Nr. | Teil | Zeilen | heute | Vorschlag | schon besprochen |
|---|---|---|---|---|---|
| N-1 | Automatisches Speichern und Verwerfen in Fenstern (R-5.10): alle 10 s, beim Verlassen der App, Hinweis im Kopf, Stand beim Öffnen wiederherstellen | 75 | `startAutosave`, `persist`, `restore`, zweimal (Tag, Fazit); ‚Reiselogbuch einstellen‘ ohne | neue Bean | nein |
| N-2 | Pflichtfelder und Fehlermeldungen (R-5.3): wann eine Meldung erscheint, Häkchen zeigt alle, Sprung zum ersten Fehler | 60 | `checks`, `touched`, `validate`; dieselbe Logik ein zweites Mal in der Vorlage | Form der Bean `field` oder eigene Bean | nur genannt (APD-142, Bestandsaufnahme B-74), nie entschieden |
| N-3 | Auswahl aus Schaltflächen (Wetter, Reisemittel) | 15 | `aria-pressed` von Hand, zweimal; `segmentedcontrol` liefert nur Aussehen und Wischen | `segmentedcontrol` mit Auswahl und Ereignis | nein |
| N-4 | Listenspalte: Kopf mit Anzahl, ‚ausblenden‘, Zeilen mit Tippen und langem Drücken, Jahre als Köpfe, leerer Zustand | 55 | `renderList`, `renderDeletedSide`; den Kopf baut `recentlydeleted` noch einmal selbst | Liste als Bean, Kopf über `navigationbar` | nein |
| N-5 | Kachel mit Feldern und einfache Liste (R-6.6, Tage, Quartierliste): Aufbau aus Bezeichnung und Wert | 25 | HTML in `dayBoxesHtml`, `staysHtml`; CSS steht in AppDesign | Bean für Kachel und Liste | nein |
| N-6 | Hilfen: Rechnen mit Kalendertagen, Smileys zählen und abtrennen | 30 | eigene Funktionen, der Zeichen-Zerleger steht auch in `ui.js` | reine Funktionen in AppDesign, keine Bean | nein |

**In `ui.js` noch keine Bean:** der Abgleich `createSync` (Baustein, nicht in der Liste der AD-Beans) und die Tastatur (rund 350 Zeilen, vom Nutzer am 22.12.2026 auf später gelegt, APD-136).

**Bleibt bewusst App:** Datenmodell und `normalize`, Regeln für Quartier, Preis und Vortag, Texte und Vorschläge, Inhalt der Ausgabe und Statistik, Sperren, ‚keinen Google-Maps Link‘.

## Nachtrag 24.12.2026

N-1 bis N-6 sind in 5.26.0 / 3.83.0 gebaut (APD-199 bis APD-201). Berichtigung zu N-4: Die Liste stand fast wortgleich auch in der Vorlage, nicht nur einmal. N-5 wurde eine reine Funktion, keine Bean.
Offen bleiben in AppDesign `createSync` und die Tastatur.

## Empfehlung

1. **N-1 zuerst.** Hier steckten zwei der Fehler mit Datenverlust (0069/F-3, 0069/F-4), der zweite im doppelt geschriebenen Teil. Eine Bean gilt für jedes Fenster und jede künftige App.
2. **N-2 und N-3** danach in einer Version: beide klein, beide doppelt vorhanden.
3. **N-4 und N-5** erst mit einer zweiten App oder wenn die Liste ohnehin geändert wird: heute nur einmal vorhanden.
4. **N-6 und `createSync`** nebenher.
