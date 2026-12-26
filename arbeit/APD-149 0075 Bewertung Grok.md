# Einschätzung der Bewertung von Grok

**Version 0.1.0** · Stand 25.12.2026 · Sitzung AppDesign 0075 · bewertet wurde Konzept 0.24.0

## Kurz

**Brauchbar, aber eher oberflächlich.** Die Stärken und das Hauptrisiko (viel Eigenbau, viel Prozess) sind richtig erkannt. Mehrere Verbesserungen stehen aber schon im Konzept, und die fünf Bücher sind nur genannt: Es gibt keine Seitenzahl und kein Zitat, das einen Punkt belegt. Drei Punkte bringen uns wirklich weiter. Einen Grund, etwas umzuwerfen, sehe ich nicht.

## Punkt für Punkt

| Grok sagt | Meine Einschätzung | Folge |
|---|---|---|
| Werkzeuggrenzen und Eval-Loops für den Agenten | **richtig** | erledigt in 0.25.0 (19.5, 19.6) |
| Architektur automatisch prüfen (‚Fitness Functions‘) | **richtig.** Ringe und Schnittstellen werden geprüft (15.1). Dass jede Schicht nur benutzt, was sie darf (4.1), steht nirgends ausdrücklich als Prüfung | **Vorschlag A** |
| Starke Typen: TypeScript oder JSDoc mit CheckJS | **richtig.** Ein Versuch ist geplant (22.3), aber mit einem eigenen Werkzeug. Der fertige TypeScript-Prüfer kann das schon, der Code bleibt JavaScript | **Vorschlag B** |
| Bildvergleich und Safari-Modell sind fragil | **teilweise richtig.** Gleicher Browser, gleiche Schrift und angehaltene Bewegung sind geregelt (15.7), echte Geräte auch (15.9). Offen ist, was bei einer neuen Browser-Version geschieht | **Vorschlag C** |
| Zu viel Prozess | **teilweise richtig.** Satzliste, Bestandsliste und Plan enden mit dem Umbau (4.5). Bis dahin schützen sie, was du erarbeitet hast. Dauerhaft bleiben Konzept, Designmodell und Zusammenarbeitsmodell | im Auge behalten |
| Eigener Container statt fertiger Bibliothek | **nicht überzeugend.** Der erprobte Container hat 57 Zeilen. Eine Bibliothek würde eine Abhängigkeit bringen, aber kaum Arbeit sparen. Du hast außerdem entschieden: kein fremdes Framework im ausgelieferten Code (Nucleus/E-3) | nichts |
| Eigenbau insgesamt ist teuer | **richtig,** das ist der Preis für Bedienung wie bei Apple und Betrieb ohne Netz | früh mit der Packliste beweisen (Etappe 3) |
| OpenAPI, Vertragsprüfungen, Konflikte testen | **steht schon da** (18.3, 11.3, Plan 2.3) | nichts |
| Eigene Adresse für sensible Daten | **steht schon da** (16.1) | nichts |
| Zweite App früh | **steht schon da** (23, Packliste) | nichts |
| Grenzwerte nachmessen | **steht schon da** (15.8) | nichts |
| Datenleck-Risiko unter gemeinsamer Adresse ‚hoch‘ | **übertrieben** für deine eigenen Apps: ein Benutzer, eigener Code, kein fremdes Skript | nichts |
| ‚Sandbox‘ als vorbildliche Regel des Agenten | **stimmt nicht,** das Wort kommt im Konzept nicht vor. Gemeint sind wohl die freigegebenen Ordner | nichts |

## Drei Vorschläge

**A. Schichten automatisch prüfen (4.1, 15.1).** Ein Werkzeug liest den Code und wird rot, sobald eine Schicht etwas benutzt, das ihr die Tabelle in 4.1 verbietet, zum Beispiel wenn eine App direkt auf `document` oder den Speicher zugreift. Mit Gegenprobe. Läuft in Sekunden bei jeder Änderung.

**B. Typprüfung mit dem fertigen Prüfer (22.3, Plan 2.1).** Der Versuch mit `decimal` benutzt JSDoc-Kommentare und den TypeScript-Prüfer statt eines eigenen Werkzeugs. Der Steckbrief nennt den Typ jeder Einstellung. Ausgeliefert wird weiter normales JavaScript. Bringt der Versuch nichts, entfällt er wie geplant. **Nachtrag 25.12.2026:** gilt, mit drei Grenzen (Nucleus/E-50).

**C. Neue Browser-Version beim Bildvergleich (15.7).** Wechselt der Prüf-Browser, werden zuerst alle Vergleichsbilder aus dem unveränderten Stand neu erzeugt, erst danach wird weitergebaut. So vermischt sich nie eine Änderung am Browser mit einer an der Bean.

**Nachteil:** A ist ein weiteres Werkzeug zum Pflegen, B braucht Typ-Kommentare im Code. **Alternative:** nur A aufnehmen, das hat den größten Nutzen.
