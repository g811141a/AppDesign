# Vorschlag: Wer arbeitet in Etappe 2 woran?

**Stand 31.12.2026** · Sitzung AppDesign 0080 · Vorschlag, noch nicht entschieden. Etappe 2 beginnt erst mit deinem Ja.

## Empfehlung

**Hilfsagenten, höchstens zwei zugleich, keine weiteren Chats bis Schritt 2.4.** Vor 2.5 entscheiden wir neu, mit den Zahlen aus 2.1 bis 2.4.

| Schritt | Wer | Zugleich? | Warum |
|---|---|---|---|
| 2.1 Probe `decimal` | ein Hilfsagent, danach ein zweiter für den Versuch mit der Typprüfung | nein | Hier entsteht das Muster für alle weiteren Beans |
| 2.2 Erster Ring, 16 Beans | ein Hilfsagent je Ursache, nacheinander | nein | Die Beans hängen zusammen, fast jede Änderung berührt mehrere |
| 2.2 Zweiter Ring: `backup`, `quicklook`, `recentlydeleted`, `storage`, `sync` | ein Hilfsagent | ja, neben dem ersten Ring | eigene Dateien. Nur was `presentation` betrifft, wartet |
| 2.3 Anschlüsse | ein Hilfsagent für den Speicher, einer für Dateien, Teilen und Netz | ja | getrennte Dateien, der Vertrag der Anschlüsse steht vorher fest |
| 2.4 Ablauf | ein Hilfsagent nach dem anderen | nein | baut auf 2.3 auf |
| 2.5 Übrige Beans | Gruppen mit vier bis fünf Beans | ja, zwei Gruppen | jede Bean hat ihren Ordner und ihre Prüfung |

## Warum nicht mehr

- **Nutzungsgrenze:** Drei Hilfsagenten zugleich haben sie in Etappe 1 jedes Mal nach rund 2 Stunden erreicht, danach stand alles. Mit zweien ist das weniger wahrscheinlich, gemessen ist es nicht.
- **Rechner:** höchstens 3 Browser zugleich. Zwei Agenten mit je einem Browser lassen einen frei für die Gegenprüfung in der Hauptsitzung.
- **Einlesen:** Ein Agent brauchte für Schritt 1.6 bis zu 462.000 Token Kontext. Größere Aufträge teile ich deshalb vorher.

## Wann sich ein weiterer Chat lohnt

Ein weiterer Chat hat einen **eigenen Rechner**, also noch einmal 3 Browser. Das hilft nur, wenn die Prüfungen die Arbeit aufhalten, frühestens in 2.5. Er kostet rund 120.000 bis 150.000 Token allein für Übergabe, Regeln und Plan, und die Hauptsitzung muss seinen Stand zusammenführen.

## Was gleich bleibt

- Die Hauptsitzung prüft jedes Ergebnis stichprobenartig selbst nach, auch einzeln und nicht nur im vollen Lauf.
- Jede fertige Bean kommt sofort auf den Arbeitszweig.
- Nichts kommt ohne dein Ja auf `main`.
