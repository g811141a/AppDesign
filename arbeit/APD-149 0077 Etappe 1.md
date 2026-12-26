# Umsetzungsplan: Etappe 1 ‚Ordnen‘

**Stand 25.12.2026** · Sitzung AppDesign 0077 · zum Besprechen, noch keine Bau-Frage

**Konzept:** Die Zentralkern-Architektur ist jetzt 1.0.0 und freigegeben. Text, PDF und Backlog sind nachgezogen, der Umsetzungsplan ist dadurch 0.4.27. Die Prüfungen der Dokumente sind grün. Veröffentlicht ist nichts, alles liegt auf dem Zweig `bau-0063-nacht`.

## Worum es geht

AppDesign besteht heute im Kern aus zwei großen Dateien, `ui.js` und `design.css`. Etappe 1 teilt sie in einen Ordner je Bean auf. **Am Verhalten ändert sich nichts.** Das Reiselogbuch bleibt unberührt auf seiner Fassung 5.26.0.

## Die sechs Schritte

| Schritt | Was geschieht | Was du davon hast |
|---|---|---|
| **1.1 Ordner** | Code je Bean in einen eigenen Ordner, neu unter `v6/` | Wer eine Bean ändert, fasst nur ihren Ordner an. Beweis: Wieder zusammengesetzt ist alles Zeichen für Zeichen gleich wie 5.26.0 |
| **1.2 Steckbriefe** | Für alle 35 Beans eine Datei mit Einstellungen, Regeln, Erfahrungen und Abhängigkeiten. Im Bean-Katalog kommen die Seiten ‚Regeln‘ und ‚Dokumente‘ dazu | Alle Regeln einer Bean an einem Ort. Jeder Chat bekommt mit einem Befehl alles, was er für eine Bean wissen muss |
| **1.3 Prüfumgebung** | Jede Bean wird einzeln geprüft, alt gegen neu verglichen, auch als Bild. Dazu Gitleaks, axe-core, Stryker und ein Versuch mit Oxlint | Fehler beim Umbau fallen sofort auf, nicht erst dir am Gerät |
| **1.4 Safari-Modell** | Alle 29 Erfahrungen mit Messwert an eine Stelle | Einmal gelöste Safari-Fehler kommen nicht wieder |
| **1.5 Quellen** | 184 Quellen, 13 Vergleichsbilder und 17 Abweichungen von Apple zu ihrer Bean, dazu eine Seite ‚Quellen‘ | Du kannst nachsehen, warum etwas so ist |
| **1.6 Namen** | Ordner auf Englisch, Dokumente ohne ‚README - ‘, alle Verweise ziehen mit | Einheitliche Namen, z. B. `Zusammenarbeitsmodell.md` |

## Was du tun musst

Einen Usertest gibt es nicht. Ganz ohne dich geht es aber nicht:

1. **Vor dem Start:** Ja zum ganzen Umsetzungsplan, danach deine Antwort, ob du eine Sicherung des Projekts möchtest, dann das Ja zu Etappe 1.
2. **Regeltexte:** Ja zum neuen Wortlaut, gesammelt in einer Liste. Es geht um die neuen Namen, den Ordner je Bean mit Steckbrief und das getrennte Prüfen von AppDesign und Apps.
3. **Oxlint:** Entscheiden, ob es bleibt. Du bekommst dazu gemessenen Aufwand und Nutzen.

## Was danach fertig ist

- Der Code ist geordnet, und jeder Umbau wird gegen den alten Stand geprüft.
- Die Beans hängen noch voneinander ab wie heute. Das löst erst Etappe 2.
- Erst dann kann ich verlässlich schätzen, wie lange der Rest dauert.

## Noch offen aus Etappe 0

Schritt 0.6, die Sperre gegen das automatische Zusammenfassen, ist nicht gebaut. Sie braucht eine eigene Probe-Sitzung, die nur mit deinem Ja startet. **Empfehlung:** vor Etappe 1 erledigen, denn dort beginnen die langen Arbeiten. Das frage ich dich nach dem Plan.

---

Nächste Version: 0 Punkte bereit · Offen im Backlog: APD-149, APD-136, APD-142, APD-147, APD-202 (Priorität 1), APD-204 (2), APD-70, APD-203 (3)
