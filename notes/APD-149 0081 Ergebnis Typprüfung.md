# Ergebnis der Typprüfung

**Stand 31.12.2026** · AppDesign 0081 · Einzelheiten: `notes/APD-149 0081 Versuch Typprüfung.md`

**Worum es geht:** Ein fertiges Werkzeug (TypeScript) prüft vor dem ersten Test, ob Namen und Werte zusammenpassen, z. B. Text statt Zahl. In den Apps steckt davon nichts, es läuft nur beim Entwickeln.

## Ergebnis

| Frage | Gemessen |
|---|---|
| Echte Fehler im heutigen Code von `v6/`? | **keiner,** bei 260 Meldungen: 247 Fehlalarme, 13 unschön ohne Wirkung |
| 32 eingebaute Fehler in drei Beans | Unsere Bean-Prüfungen finden 30, die Typprüfung je nach Strenge 18 oder 23. **Keinen findet nur sie** |
| 8 eingebaute Fehler in einer App, z. B. falsch geschriebene Einstellung | Sie findet **alle 8,** unsere Prüfung der Schichten keinen |
| 40 behobene Fehler der letzten 15 Versionen | **1** hätte sie gefunden, den meldet unsere eigene Prüfung heute auch |
| Einstellungen im Reiselogbuch 3.83.0 | keine falsche gefunden |

**In den Beans bringt sie nichts, in den Apps schon:** Ist dort eine Einstellung falsch geschrieben, passiert heute einfach nichts, und niemand meldet es.

## Möglichkeiten

| | a) Nur Schnittstellen | b) Alle Beans | c) Gar nicht |
|---|---|---|---|
| **Was** | Die Typen entstehen von selbst aus den Steckbriefen und prüfen die Apps | dazu Typen als Kommentar im Code jeder Bean | – |
| **Qualität** | falsche Namen und Werte in Apps fallen sofort auf | im Versuch in den Beans kein Fehler mehr als mit a | Tippfehler in Apps bleiben still |
| **Token, geschätzt** | einmal rund 40.000, dazu ein kleines Werkzeug | einmal rund 200.000, danach 4 bis 10 % mehr Code bei jedem Lesen | 0 |
| **Wann** | Angaben beim Umbau jeder Bean, Werkzeug in Schritt 3.3, vor der Packliste | in Etappe 2 | – |

**Empfehlung: a.** Der Nutzen kommt, wenn die Packliste entsteht und das Reiselogbuch auf die neuen Namen umzieht.

## Grenzen

- Kommen Einstellungen über ein eigenes Objekt dazu, bleibt ein falscher Name darin unbemerkt, sobald ein anderer stimmt.
- Nicht gemessen: ob die Prüfungen des Reiselogbuchs die acht App-Fehler auch fänden.
- Nachgeprüft von der Hauptsitzung: die 260 Meldungen und drei eigene Fehler in einer Probe-App, alle gefunden. Dass die 247 wirklich Fehlalarme sind, hat der Hilfsagent eingeordnet, 111 davon nur nach ihrem Muster.
