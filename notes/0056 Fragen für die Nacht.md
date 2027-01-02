# Fragen für die Nacht (Sitzung AppDesign 0056)

**Stand 22.12.2026** · Du möchtest schlafen, ich soll selbstständig weiterarbeiten und die nächsten Sitzungen starten.

## Was ich ohne weitere Frage mache

- Paket C fertigstellen (der Hilfsagent arbeitet daran), CHANGELOG, Backlog und P-144 ergänzen, alles auf den Vorbereitungs-Zweigen sichern.
- An die Sitzung AppDesign 0057 übergeben und sie selbst starten (0 Nr. 13).
- Vorarbeit in dieser Reihenfolge: APD-149 Stufe 2 (`quicklook`), APD-142, APD-135, APD-136, APD-147. Je Thema eine Entscheidungsvorlage.

## Was ich in keinem Fall mache

- Eine Regel ändern: Jeder neue Wortlaut bleibt ein Entwurf, bis du ihn freigibst (0 Nr. 29).
- Etwas auf `main` hochladen, das nicht in Frage 1 steht.

## Die vier Fragen

**1. Veröffentlichung von AppDesign 5.16.0 und Reiselogbuch 3.73.0 über Nacht**
Vorhin hast du entschieden, dass 5.16.0 auf die Vorarbeit wartet. Ich frage noch einmal, weil der volle Prüflauf (zuletzt 121:52 min) gut in die Nacht passt.
- *Ja, wenn alles grün ist (Empfohlen):* Mit Paket A, B und C, Stufe voll. Ist der Prüflauf rot, geht nichts auf `main`. Am Morgen prüfst du P-144.
- *Nein, 5.16.0 wartet:* Es bleibt bei deiner Entscheidung.

**2. Umfang der Arbeit an Priorität 1**
- *Nur Vorarbeit (Empfohlen):* Am Morgen liegt eine Sammeldatei mit allen Entscheidungen da.
- *Auch APD-149 Stufe 2 bauen:* Nach meiner Empfehlung, nur auf neuen Vorbereitungs-Zweigen, ohne Veröffentlichung. Schnittstelle und Wortlaut siehst du erst danach; änderst du sie, ist ein Teil der Arbeit umsonst. Außerdem wäre es Neues vor dem Usertest P-144 (Ausnahme von 0 Nr. 22).

**3. Neue Sitzungen über Nacht**
Die Kette erlaubt 8, diese Sitzung hat Tiefe 1. Jede Sitzung verbraucht dein Nutzungskontingent; in Sitzung 0053 stand die Sieben-Tage-Grenze auf ‚Warnung‘ (Rücksetzung 24.12.2026 08:00 MEZ). Den heutigen Stand kann ich nicht ablesen.
- *Bis zu 3 (Empfohlen)*, *nur eine* oder *so viele wie nötig* (höchstens bis zum Limit der Kette).

**4. Wenn eine Prüfung rot wird oder Paket C einen echten Fehler findet**
- *Prüfungen und Werkzeuge selbst beheben, sonst anhalten (Empfohlen):* Fehler in Prüfungen und Werkzeugen von 5.16.0 behebe ich und prüfe neu. Liegt der Fehler in `ui.js`, `design.css` oder in der App, veröffentliche ich nicht und lege dir Befund und Vorschlag vor.
- *Auch Fehler in App und `ui.js` beheben:* mit Gegenprobe, auf den Vorbereitungs-Zweigen; veröffentlicht wird nur nach Frage 1.
- *Immer anhalten:* Ich lege nur den Befund vor.

Die Vorarbeit läuft in jedem dieser Fälle weiter.

## Entscheidung (Nutzer 22.12.2026, Sitzung AppDesign 0056, im Fenster)

1. **‚Ja, wenn alles grün‘:** AppDesign 5.16.0 (mit Paket A, B und C) und Reiselogbuch 3.73.0 dürfen über Nacht auf `main`, wenn der volle Prüflauf grün ist. Das macht die Sitzung AppDesign 0056. Ein ‚Ja‘ für andere Versionen oder andere Inhalte auf `main` ist das nicht.
2. **‚Nur Vorarbeit‘** zu Priorität 1: nichts davon bauen.
3. **‚So viele wie nötig‘:** neue Sitzungen selbst starten, höchstens bis zum Limit der Kette.
4. **‚Auch App und ui.js beheben‘:** Wird für 5.16.0 bzw. 3.73.0 eine Prüfung rot oder findet Paket C einen echten Fehler, darf er auch in der App, in `ui.js` und `design.css` behoben werden, mit Gegenprobe, auf den Vorbereitungs-Zweigen. Auf `main` geht es nur nach Punkt 1.
