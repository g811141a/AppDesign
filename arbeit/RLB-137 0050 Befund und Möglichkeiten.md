# RLB-137 – P-142/4 Befund und Möglichkeiten (Sitzung AppDesign 0050)

Zusammengefasst aus den Dateien der Sitzung 0050 (19.12.2026), Reihenfolge wie im Chat. Bau-Frage zu Möglichkeit c im Fenster mit **Nein** beantwortet.

---

## P-142/4 – Befund (Teilen nicht blau)

**Deine Rückmeldung:** P-142/4 nicht ok – Teilen nicht blau.

## Nachgestellt (Chromium und WebKit, Reiselogbuch 3.71.0 / AppDesign 5.14.0)

Ablauf wie am iPad: Teilen › ‚HTML‘ › Teilen-Menü des Systems (nachgebildet: es bleibt 1,5 s offen und meldet dann ‚gesichert‘) › Meldung ‚Ausgabe V…‘.

| Zeitpunkt | Teilen blau? | Stapel |
|---|---|---|
| App-Menü Teilen offen | ja | `menu` |
| **Teilen-Menü des Systems offen** | **nein** | leer |
| Meldung ‚Ausgabe V…‘ offen | ja | `alert` |
| Meldung zu | nein | leer |

- Auch mit nachgebildeter Rückkehr aus dem Teilen-Menü (Seite verborgen → sichtbar, `blur`/`focus`/`pageshow`) bleibt Teilen getönt, **solange die Meldung offen ist**. Die Lücke liegt also im Zeitraum, in dem das **Teilen-Menü des Systems** offen ist.
- **Warum die Prüfung es übersah:** APD-149/S-22 hat kein Teilen-Menü – in Chromium/WebKit ohne `navigator.share` wird sofort heruntergeladen, die Meldung kommt noch, während das App-Menü schließt, und übernimmt seine Tönung. Den Zeitraum dazwischen gibt es in der Prüfung nicht.
- **Schon in 3.70.0 so:** auch dort wurde erst nach dem Teilen getönt (Vermutung: fiel bisher nicht auf).
- **Uneinheitlich in AppDesign:** ‚Backup erstellen‘ hält seine Schaltfläche während des Teilen-Menüs blau (laufende Aktion auf dem Stapel, Art `activity`, `ui.js` `backup.create`); die Ausgabe der App (`exportHtml` → `AD.shareFiles`) tut das nicht.

## Frage

Wann war Teilen nicht blau – während das **Teilen-Menü des Systems** offen war, während die **Meldung** offen war, oder beides? Davon hängt ab, ob der nachgestellte Fall dein Fehler ist (dann: feste Prüfung mit Teilen-Menü, rot gegen 3.71.0, und Behebung) oder ob ich weiter suchen muss (0 Nr. 1).

---

## P-142/4 – Möglichkeiten, Testfall-Liste, Bau-Frage

**Fehler (bestätigt, nachgestellt):** Teilen › ‚HTML‘ – solange das **Teilen-Menü des Systems** offen ist, ist Teilen nicht blau hinterlegt (Stapel leer). Davor (App-Menü) und danach (Meldung ‚Ausgabe V…‘) stimmt es.
**Regel:** R-3.3 verlangt es schon – Designrichtlinie 3: „… so lange `--sel-bg` mit Haarlinie `--accent`, wie es offen ist – **auch über Folgeschritte (Teilen-Menü, Dateiauswahl, Meldung danach)**, bis alles abgeschlossen ist.“ → **Korrekturversion** (0 Nr. 8), **kein neuer Wortlaut** nötig (0 Nr. 29).
**Warum die Prüfung es übersah:** APD-149/S-22 läuft ohne Teilen-Menü (Chromium/WebKit laden sofort herunter); die Meldung kommt noch, während das App-Menü schließt, und übernimmt dessen Tönung.
**Dieselbe Lücke anderswo (gesucht in `v5/ui.js` und `index.html`):**
- AppDesign, Abgleichbericht › Teilen (`#repShare`): ebenso nicht getönt während des Teilen-Menüs und der Meldung danach.
- AppDesign, ‚Messung beenden und teilen‘ (Mehr-Menü, nur für Claude): ‚…‘ während des Teilen-Menüs nicht getönt – nur genannt, nicht in dieser Version (Messmodus).
- Richtig schon: ‚Backup erstellen‘ (laufende Aktion auf dem Stapel, `backup.create`).

## Möglichkeiten

**a) (Empfohlen) AppDesign: `AD.shareFiles(files, { sourceItem })`** – neue Option: das Teilen-Menü wird wie bisher direkt aus dem Antippen geöffnet (Safari), dazu liegt die Quelle als laufende Aktion auf dem Stapel (AD-Bean `presentation`, Art `activity`), bis das Teilen-Menü zu ist – wie ‚Backup erstellen‘. Reiselogbuch übergibt die Quelle (Teilen bzw. ‚Teilen‘ der Vorschau); AppDesign nutzt sie auch im Abgleichbericht (dort auch für die Meldung danach, `inform(…, { sourceItem })`).
- Kann: jede App bekommt die Tönung beim Teilen mit einer Option; eine Stelle statt Code je App.
- Einbau: AppDesign 5.14.1 (`v5/ui.js`), Reiselogbuch 3.71.1 (`index.html`, eine Zeile).
- AD-Bean: keine neue – `shareFiles` ist eine Hilfsfunktion; getönt wird über die AD-Bean `presentation` (Art `activity`).
- Neue Testfälle (automatisch): 6 (unten), alle als Erweiterung vorhandener Prüfungen; voller Prüflauf etwa +1 min (Schätzung).

**b) Nur die App:** `exportHtml` legt selbst eine laufende Aktion auf den Stapel (wie `backup.create`).
- Kann: behebt P-142/4; der Abgleichbericht bleibt falsch; Code in der App, der eigentlich allgemein ist (gegen APD-142).
- Einbau: Reiselogbuch 3.71.1; 4 neue Testfälle; etwa +1 min.

Wirkung (0 Nr. 31): a – Qualität höher (eine Stelle, Abgleichbericht mit behoben), Token und Zeit wie b bis auf den Abgleichbericht.

## Testfall-Liste (Möglichkeit a)

Das Teilen-Menü wird in den Prüfungen nachgebildet (`navigator.canShare`/`navigator.share`, bleibt offen, bis die Prüfung ‚gesichert‘ bzw. ‚abgebrochen‘ meldet).

| Nr. | Prüfung | Gerät, Lage | Handlung | Erwartet |
|---|---|---|---|---|
| T-1 | `ablauf-markierung-menues` (S-22) | iPad quer | Teilen › ‚HTML‘, Teilen-Menü offen, dann ‚gesichert‘ | Teilen-Menü offen: App-Menü zu, Teilen getönt, Stapel `activity`; danach Meldung ‚Ausgabe V…‘, Teilen getönt; Meldung zu → frei, nichts gehalten. **Rot gegen 3.71.0** |
| T-2 | `ablauf-markierung-menues` (S-22) | iPad quer | wie T-1, Teilen-Menü abgebrochen | getönt während des Teilen-Menüs und der Meldung danach; danach frei |
| T-3 | `ablauf-markierung-menues` (S-22) | iPad quer | Vorschau › ‚Teilen‘ mit Teilen-Menü | ‚Teilen‘ der Vorschau getönt, Teilen der Kopfzeile bleibt getönt (Quelle der Vorschau); nach der Meldung wie beim Öffnen |
| T-4 | `ablauf-markierung-menues` (S-22) | iPhone hoch | Teilen › ‚HTML‘ mit Teilen-Menü | wie T-1 |
| T-5 | `ablauf-abgleich` | iPhone hoch | Abgleichbericht › Teilen mit Teilen-Menü | Teilen getönt während des Teilen-Menüs und der Meldung danach; danach frei |
| T-6 | `ablauf-markierung-menues` (S-22) | iPad quer | Teilen › ‚HTML‘ | `navigator.share` läuft im selben Antippen (Safari öffnet das Teilen-Menü sonst nicht) |

Ohne Teilen-Menü (Herunterladen) bleibt alles wie bisher: die bisherigen Fälle von S-22 bleiben grün. Nach jeder Handlung gelten die Grundregeln.
**Testfall (User) für den Usertest:** P-142/4 noch einmal am iPad (Teilen während ‚In Dateien sichern‘ blau) und Abgleichbericht › Teilen am iPhone.

## Bau-Frage

**Soll ich AppDesign 5.14.1 und Reiselogbuch 3.71.1 mit der Korrektur P-142/4 (Möglichkeit a) erstellen (Prüflauf Stufe voll)?**
- Umsetzung: **Hilfsagent** (0 Nr. 30) – 4 Dateien (`v5/ui.js`, `index.html`, `tests/ablauf-markierung-menues.mjs`, `tests/ablauf-abgleich.mjs`), etwa 30–45 min ohne Prüflauf; die Hauptsitzung schreibt CHANGELOG und Backlog und startet `los`.
- Stufe **voll**, weil sich `ui.js` und `index.html` ändern (0 Nr. 2): etwa 130 min.
- **Vorprüfungen vor `los`:**
  - a) voll – T-1 rot gegen 3.71.0, nach der Änderung `ablauf-markierung-menues` und `ablauf-abgleich` in Chromium und WebKit, Gegenproben: etwa 20 min
  - b) **knapp (Empfohlen)** – nur T-1 rot gegen 3.71.0 in Chromium: etwa 5 min; das Grün danach zeigt der Prüflauf
  - c) keine
- **Kontext:** jetzt 186.330; mit dem Hilfsagenten bleibt die Hauptsitzung klein. Liegt der Kontext vor `los` über 250.000, übergebe ich vorher (Vorschlag aus der Übergabe 0049).

**Auffällig, nur genannt:** In der Designrichtlinie, Abschnitt 3 (R-3.3), steht noch „Technisch `setOpener(selector)`“ – heute heißt das `AD.sourcehighlight` bzw. `AD.presentation`. Änderung nur mit deinem Ja (0 Nr. 29), nicht in dieser Version.

---

## P-142/4 – Warum es im AD-Bean-Katalog geht

**Der Katalog nutzt schon den neuen Weg, die App noch den alten.**

| | AD-Bean-Katalog (`katalog/presentation.js`) | Reiselogbuch 3.71.0 (`index.html`, `exportHtml`) |
|---|---|---|
| Teilen | Befehl `output.share`; das Teilen liegt als **laufende Aktion auf dem Stapel**: `p.present('activity', () => AD.shareFiles(…), { command: 'output.share' })` | `await AD.shareFiles([file])` – **nichts auf dem Stapel**, solange das Teilen-Menü offen ist |
| Meldung danach | `p.present('alert', …, { from: h })` – übernimmt die Quelle der Aktion | `AD.inform(…, { sourceItem })` – tönt erst ab der Meldung |
| Teilen blau während des Teilen-Menüs | **ja** | **nein** |

- APD-149 **Schritt 1** (5.14.0 / 3.71.0) hat nur Menüs, Fenster, Sprechblasen und Meldungen der alten Wege auf den Stapel gelegt, **nicht das Teilen selbst**. Erst **Schritt 2** stellt die App auf Befehle (`commands`) und damit auf den Weg des Katalogs um.
- ‚Backup erstellen‘ (AD-Bean `backup`) legt sein Teilen schon als laufende Aktion auf den Stapel – deshalb ist es dort richtig.
- Meine Möglichkeit a von vorhin (neue Option für `AD.shareFiles`) wäre ein dritter Weg neben dem Stapel – **die ziehe ich zurück**.

## Neue Möglichkeiten

**c) (Empfohlen) Reiselogbuch 3.71.1 teilt wie der Katalog:** `exportHtml` legt das Teilen als laufende Aktion auf den Stapel (Quelle: Teilen bzw. ‚Teilen‘ der Vorschau), die Meldung folgt mit `from`. Das Teilen-Menü öffnet weiter direkt im Antippen (wie `backup.create`, Safari). AppDesign bleibt **5.14.0** (Fassung unverändert).
- Kann: behebt P-142/4 jetzt; ist schon der Weg von Schritt 2 – dort wird es nur noch an den Befehl gehängt.
- Einbau: `index.html` und `tests/ablauf-markierung-menues.mjs` – **2 Dateien, selbst umgesetzt** (0 Nr. 30), etwa 20 min ohne Prüflauf.
- AD-Bean: keine neue – die App nutzt die AD-Bean `presentation` (Art `activity`).
- Neue Testfälle (automatisch): 5 (T-1 bis T-4, T-6 der Liste von vorhin), alle in S-22; voller Prüflauf etwa +1 min (Schätzung).
- Abgleichbericht › Teilen (AppDesign, dieselbe Lücke) und ‚Messung teilen‘: kommen in **APD-149 Schritt 2** (vermerke ich dort).

**d) Gleich mit APD-149 Schritt 2:** P-142/4 wird mit der Umstellung der App auf Befehle behoben.
- Kann: alles auf einmal, auch der Abgleichbericht.
- Nachteil: Die Korrektur wartet auf ein großes Thema (gegen 0 Nr. 8 ‚Korrekturen sofort‘).

Wirkung (0 Nr. 31): c – Qualität jetzt, wenig Token und Zeit; d – mehr auf einmal, aber später.

## Testfall-Liste (Möglichkeit c)

Teilen-Menü nachgebildet (`navigator.canShare`/`navigator.share`, bleibt offen, bis die Prüfung ‚gesichert‘ bzw. ‚abgebrochen‘ meldet).

| Nr. | Gerät, Lage | Handlung | Erwartet |
|---|---|---|---|
| T-1 | iPad quer | Teilen › ‚HTML‘, Teilen-Menü offen, dann ‚gesichert‘ | Teilen-Menü offen: App-Menü zu, Teilen getönt, Stapel `activity`; danach Meldung ‚Ausgabe V…‘, Teilen getönt; Meldung zu → frei, nichts gehalten. **Rot gegen 3.71.0** |
| T-2 | iPad quer | wie T-1, abgebrochen | getönt während des Teilen-Menüs und der Meldung danach; danach frei |
| T-3 | iPad quer | Vorschau › ‚Teilen‘ mit Teilen-Menü | ‚Teilen‘ der Vorschau getönt, Teilen der Kopfzeile bleibt getönt; nach der Meldung wie beim Öffnen |
| T-4 | iPhone hoch | Teilen › ‚HTML‘ mit Teilen-Menü | wie T-1 |
| T-6 | iPad quer | Teilen › ‚HTML‘ | `navigator.share` läuft im selben Antippen |

Ohne Teilen-Menü (Herunterladen) bleibt alles wie bisher. **Testfall (User):** P-142/4 noch einmal am iPad.

## Bau-Frage

**Soll ich Reiselogbuch 3.71.1 mit der Korrektur P-142/4 (Möglichkeit c) erstellen (Prüflauf Stufe voll, AppDesign bleibt 5.14.0)?**
- Umsetzung: **selbst** (2 Dateien, etwa 20 min).
- Stufe **voll**, weil sich Code in `index.html` ändert (0 Nr. 2): etwa 130 min.
- **Vorprüfungen vor `los`:** a) voll – T-1 rot gegen 3.71.0, danach S-22 in Chromium und WebKit, Gegenprobe: etwa 15 min · **b) knapp (Empfohlen)** – nur T-1 rot gegen 3.71.0 in Chromium: etwa 5 min · c) keine.

---

## P-142/4 – Warum nicht gleich die Bean in die App?

**Zum Teil tut Möglichkeit c das schon:** Die App teilt dann über die AD-Bean **`presentation`**, so wie der Katalog (`present('activity', …)`, Meldung mit `from`). Was c noch nicht nutzt, ist die AD-Bean **`commands`** (Befehle statt Schaltflächen). Die kommt erst mit APD-149 Schritt 2.

## Warum `commands` nicht schon in dieser Korrektur

1. **`commands` kann das Teilen-Menü der App noch nicht darstellen.** Das Menü hat Untertitel (‚Im Teilen-Menü ‚In Dateien sichern‘ wählen‘, ‚Im Drucken-Menü Teilen, dann …‘) und unten eine graue Zeile ‚N erfasste Tage · Dateiname: …‘ (`index.html`, `openShareMenu`). Ein Befehl kennt heute nur Icon, Namen, gedimmt, Häkchen und rot (`ui.js`, `createCommands` → `itemFor`). Dafür braucht `commands` zuerst eine neue Eigenschaft, also eine AppDesign-Version mit Muster und Wortlaut.
2. **Die Kopfzeile wäre halb neu, halb alt.** `commands.toolbar()` baut eine ganze Kopfzeile aus Befehlen. Mit nur Teilen auf Befehlen bliebe ‚Mehr‘ auf dem alten Weg, bis Schritt 2 auch ‚Mehr‘ umstellt (zusammen mit APD-142).
3. **Korrekturen sofort und klein** (0 Nr. 8): P-142/4 wäre sonst an ein großes Thema gebunden.

**c ist kein Code zum Wegwerfen:** Das Teilen als laufende Aktion auf dem Stapel ist genau der Teil, den der Befehl später ausführt. Im Katalog steht er ebenso in `execute` des Befehls `output.share`. In Schritt 2 wird er nur an den Befehl gehängt.

## Möglichkeiten

- **c) (Empfohlen) Jetzt:** Reiselogbuch 3.71.1 teilt über `presentation` wie der Katalog. AppDesign bleibt 5.14.0, ich setze es selbst um (2 Dateien), Prüflauf voll.
- **e) Teilen-Menü schon auf `commands`:** AppDesign 5.15.0 (`commands` mit Untertitel und grauer Zeile, mit Muster und Wortlaut) und Reiselogbuch 3.72.0 (Teilen-Menü aus Befehlen). Größer, Hilfsagent, erst nach Muster und Wortlaut; die Korrektur kommt später.
- **d) Ganz Schritt 2:** alle Menüs der App auf `commands` (mit APD-142). Die Korrektur kommt noch später.

---

## P-142/4 – Stapel und Befehle im Katalog

**Es gibt das Teilen im Katalog nur einmal.** Die Seiten der beiden AD-Beans **Stapel** (`presentation`) und **Befehle** (`commands`) zeigen **dieselbe Vorführung** (`presentationDemo` in `katalog/presentation.js`; `katalog/commands.js` ruft sie auf: `demo: (el, log) => presentationDemo(el, log)`). Die beiden Beans arbeiten darin zusammen:

| AD-Bean | Aufgabe in der Vorführung | beim Teilen |
|---|---|---|
| **Stapel** (`presentation`) | was gerade offen ist (Menü, Fenster, Meldung, laufende Aktion) – **tönt die Quelle**, bis alles zu ist | `present('activity', () => AD.shareFiles(…))`, danach die Meldung mit `from` → **Teilen bleibt blau** |
| **Befehle** (`commands`) | welche Schaltflächen und Menüpunkte es gibt und wann sie gehen | der Befehl `output.share` ruft das Teilen auf |

**Die blaue Tönung während des Teilen-Menüs kommt aus dem Stapel.** Möglichkeit c nimmt genau **diese** Bean: Die App legt das Teilen auf den Stapel, wie die Vorführung. Nicht übernommen wird nur der Befehl drumherum (Bean Befehle). Den braucht die Tönung nicht, er kommt mit APD-149 Schritt 2.

**Möglichkeit c (Empfohlen):** Reiselogbuch 3.71.1 teilt über den Stapel wie der Katalog. AppDesign bleibt 5.14.0, ich setze es selbst um (`index.html`, `tests/ablauf-markierung-menues.mjs`), Prüflauf Stufe voll (etwa 130 min), Vorprüfung knapp (T-1 rot gegen 3.71.0 in Chromium, etwa 5 min). Testfall-Liste T-1 bis T-4, T-6 wie in der vorigen Datei.
