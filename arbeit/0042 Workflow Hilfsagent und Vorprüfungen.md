# Workflow-Empfehlung: Hilfsagent nur, wenn er sich lohnt · Vorprüfungen wählst du (AppDesign 0042)

**Stand 17.12.2026** · Anlass: Korrektur P-139/1 (eine CSS-Zeile). Ich hatte dafür einen Hilfsagenten und vorgelagerte Prüfungen vorgesehen, beides ohne Abwägung.

## Was schief lief

- **0 Nr. 30** schickt heute jede Umsetzung, die ‚mehr als einen kurzen Schritt‘ braucht, an einen Hilfsagenten. Die Grenze ist nicht festgelegt, deshalb habe ich sie zu eng gelesen.
  - Ein Hilfsagent muss sich erst einlesen (Zusammenarbeit, Übergabe, Code). Bei einer CSS-Zeile kostet das mehr Zeit und Token als die Arbeit selbst.
- **Vorprüfungen** (vor `los`): Sie laufen heute immer im vollen Umfang. Den Umfang legt Claude fest, und du entscheidest nicht mit.
- **Neu belegt in dieser Sitzung:** Ein roter Prüflauf ist nicht mehr teuer. Der Neustart übernimmt alle grünen Ergebnisse. Der 4. Start dauerte **16:14 min**, davon waren 177 von 202 Läufen übernommen.
  - Ein ‚grün nach der Änderung‘ vor `los` spart also kaum etwas, denn das zeigt der Prüflauf sowieso.
  - Nur ‚**rot gegen den veröffentlichten Stand**‘ kann der Prüflauf nicht ersetzen. Er prüft nur den neuen Stand und würde eine Prüfung, die den Fehler gar nicht findet, als grün melden.

## Empfehlung

1. **Claude entscheidet selbst über den Hilfsagenten**, mit einer festen Grenze:
   - **selbst**, wenn die Umsetzung ohne Prüflauf geschätzt **höchstens etwa 30 min** dauert und **höchstens 3 Dateien** berührt;
   - **Hilfsagent** nur, wenn sie länger dauert, mehr Dateien berührt oder den Kontext der Hauptsitzung über die Grenze für die Übergabe (0 Nr. 13) treiben würde.
   - Die Bau-Frage nennt die Wahl mit Grund.
2. **Du wählst die Vorprüfungen in der Bau-Frage**, mit Dauer und Empfehlung:
   - **a) voll:** die neue bzw. geänderte Prüfung rot gegen den veröffentlichten Stand, nach der Änderung die betroffenen Prüfungen in Chromium und WebKit, dazu die Gegenproben;
   - **b) knapp:** nur rot gegen den veröffentlichten Stand, in einem Browser. Das zeigt, dass die Prüfung den Fehler findet;
   - **c) keine:** gleich `los`.
   - **Meine Empfehlung im Normalfall ist b.** a lohnt sich bei großen oder riskanten Änderungen, c bei Änderungen ohne neue oder geänderte Prüfung.
3. Beides steht an genau einer Stelle (0 Nr. 3): die Wahl des Hilfsagenten in Nr. 30, die Vorprüfungen in der Bau-Frage (Nr. 21). Nr. 1 verweist darauf.
4. Mitbauen als **Zusammenarbeit 3.27.0**, zusammen mit APD-172 (0 Nr. 30 Rücksetzzeit, schon freigegeben) und der Korrektur P-139/1. Das gibt keinen eigenen Lauf, denn Regeltexte kosten keine Prüfzeit.

**Wirkung:**
- *Qualität:* gleich. ‚Rot gegen den veröffentlichten Stand‘ bleibt die Empfehlung, und der volle Prüflauf bleibt unverändert.
- *Token:* weniger, weil kleine Korrekturen ohne Hilfsagent und ohne doppelte Läufe auskommen.
- *Zeit:* Bei P-139/1 sind es etwa 12 statt 20–45 min vor `los`. Der Prüflauf selbst (etwa 137 min) bleibt, bis APD-147 ‚Schneller prüfen‘ ihn kürzt.

## Wortlaut (0 Nr. 29)

### 0 Nr. 30, erster Satz

- **alt:** ‚30. **Hilfsagenten für große Umsetzung, mit Zwischenständen:** Braucht eine Umsetzung mehr als einen kurzen Schritt (Code oder Prüfungen ändern – `v5/`, `tests/`, `index.html`, Werkzeuge – und dafür prüfen), übernimmt sie ein Hilfsagent mit eigenem Kontext.‘
- **neu:** ‚30. **Hilfsagenten nur, wenn sie sich lohnen, mit Zwischenständen:** Vor jeder Umsetzung (Code oder Prüfungen ändern – `v5/`, `tests/`, `index.html`, Werkzeuge – und dafür prüfen) schätzt Claude ihre Dauer ohne Prüflauf und entscheidet selbst: Bei höchstens etwa 30 min und höchstens 3 Dateien setzt die Hauptsitzung sie selbst um. Sonst, oder wenn der Kontext der Hauptsitzung dadurch die Grenze für die Übergabe (Nr. 13) erreichen würde, übernimmt sie ein Hilfsagent mit eigenem Kontext. Das Einlesen eines Hilfsagenten kostet selbst Zeit und Token. Die Bau-Frage nennt die Wahl mit Grund (Nr. 21).‘

### 0 Nr. 30, Satz zur 2-h-Erinnerung (APD-172, schon freigegeben 13.12.2026, unverändert übernommen)

- **alt:** ‚Beim Start eines Hilfsagenten legt Claude zusätzlich alle 2 h eine Erinnerung (`send_later`) an, solange er läuft; sie greift auch dann, wenn die Nutzungsgrenze Claude selbst blockiert.‘
- **neu:** ‚Beim Start eines Hilfsagenten legt Claude zusätzlich alle 2 h eine Erinnerung (`send_later`) an, solange er läuft, und eine auf die nächste Rücksetzzeit der Nutzungsgrenze plus 5 min (`rate_limit_info.resetsAt` aus `get_session`), wenn sie vor der nächsten 2-h-Erinnerung liegt; beide greifen auch dann, wenn die Nutzungsgrenze Claude selbst blockiert.‘

### 0 Nr. 21, Bau-Frage

- **alt:** ‚Vorher immer ‚Soll ich Version X.Y.Z mit … erstellen (Prüflauf Stufe Text bzw. voll)? (Kontext N)‘ mit Ja/Nein – Stufe nach Nr. 2, der Kontextstand steht **in der Frage selbst** (2.2).‘
- **neu:** ‚Vorher immer ‚Soll ich Version X.Y.Z mit … erstellen (Prüflauf Stufe Text bzw. voll)? (Kontext N)‘ mit Ja/Nein – Stufe nach Nr. 2, der Kontextstand steht **in der Frage selbst** (2.2). Die Datei davor nennt, wer umsetzt (selbst oder Hilfsagent, Nr. 30). Dazu gehört eine **zweite Frage zu den Vorprüfungen vor `los`**, die der Nutzer wählt, je mit Dauer und Empfehlung:
  - a) voll: die neue bzw. geänderte Prüfung rot gegen den veröffentlichten Stand, nach der Änderung die betroffenen Prüfungen in Chromium und WebKit, Gegenproben;
  - b) knapp: nur rot gegen den veröffentlichten Stand in einem Browser;
  - c) keine.
  
  Ein Grün nach der Änderung zeigt der Prüflauf selbst, denn ein Neustart übernimmt die grünen Ergebnisse (Nr. 2).‘

### 0 Nr. 1, ‚Nicht ok‘ vom Gerät

- **alt:** ‚… – rot gegen den veröffentlichten Stand, für immer im vollen Lauf; dann beheben, …‘
- **neu:** ‚… – rot gegen den veröffentlichten Stand (Umfang der Vorprüfungen nach Nr. 21), für immer im vollen Lauf; dann beheben, …‘

## Bau-Frage danach (bei Ja zum Wortlaut)

**Soll ich Version AppDesign 5.12.1 / Reiselogbuch 3.69.1 mit der Korrektur P-139/1, APD-172 und Zusammenarbeit 3.27.0 erstellen (Prüflauf Stufe voll)?**

- **Umsetzung:** selbst, ohne Hilfsagent. Es sind eine CSS-Zeile und ein Block in `ablauf-beruehren`, 2 Dateien, geschätzt etwa 12 min.
- **Vorprüfungen, Empfehlung b:** `ablauf-beruehren` gegen 3.69.0 in Chromium, das muss rot sein. Das dauert 2:09 min (belegt aus dem Prüflauf).
- **Prüflauf voll:** etwa 137 min, dann Pages etwa 2 min.
