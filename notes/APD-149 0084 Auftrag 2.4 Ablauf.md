# Auftrag Schritt 2.4: Ablauf, fünf Teilaufträge

**Stand 01.01.2027** · Sitzung AppDesign 0084 · geschrieben aus Dokumenten und Code, noch kein Teil begonnen. Dazu gilt der gemeinsame Auftrag (`notes/APD-149 0081 Auftrag Hilfsagenten.md`).

**Fertig, wenn** (Umsetzungsplan, Kapitel 4): Die Vorlage läuft ohne eigene Verdrahtung. Mit eingebautem Startfehler erscheint die Notansicht, und ihr Backup lässt sich laden.

**Reihenfolge:** zuerst `notes/APD-149 0084 Auftrag Antworten aus 2.3.md`, dann A, B, C, D, E, immer nur ein Agent. Jeder Teil baut auf dem vorigen auf. Warum fünf: Die drei Teile von 2.3 kosteten 296.000 bis 398.000 Token und lagen an der oberen Grenze. Nach jedem Teil prüft die Hauptsitzung mit eigenen eingebauten Fehlern nach.

**Arbeitsplatz:** wie in `notes/APD-149 0083 Auftrag 2.3 Anschlüsse.md`. Vorher muss gehen: `node tools/layers.mjs --check`, `node tests/bean.mjs decimal --view iPad --theme light` in Chromium und mit `--browser webkit`, `node tools/secrets.mjs --check`. Geht eines nicht, fehlt der Umgebung etwas: sagen und aufhören, nichts umgehen.

## Gilt für alle Teile

- **Ort:** `v6/flow/`, eine Datei je Aufgabe. Der Ablauf benutzt von Beans nur `bean.js`, von Anschlüssen den Vertrag, dazu die Grundlage (Zentralkern-Architektur 4.1, `tools/layers.mjs` kennt die Schicht schon). Er enthält nichts, was nur eine App betrifft.
- **Die heutigen Apps merken nichts.** Alles hinter `AD.` bleibt gleich. Das Reiselogbuch läuft bis Etappe 4 ohne Ablauf weiter, mit `createStorage` und `localStorage`.
- **Ein Name ist doppelt:** `AD.createApplication({ name, version, requires, serviceWorker })` gibt es schon als Bean `application`, das Konzept nennt die Beschreibung genauso. Der alte Aufruf muss sich genau wie heute verhalten. Erkannt wird die Beschreibung an `model`. Findet Teil A etwas Besseres, mit Grund in die Stand-Datei.
- **Aus dem Konzept:** Teile aus `notes/rebuild/code/` ziehen mit ihren Prüfungen aus `check.mjs` und `browser.mjs` um, danach `index.json` (`built`), der Block im Konzept wird zum Pfad, `node tools/concept-code.mjs --check`, `tools/mutation.json`. Version und PDF des Konzepts macht die Hauptsitzung.
- **Code ohne Browser** wird mit Node geprüft und mit `tools/mutation.mjs`, alles andere in Chromium und WebKit. Zu jeder Zusage eine Gegenprobe.
- **Sichtbares:** Wortlaute, die in der Zentralkern-Architektur stehen, gelten. Alles andere, was der Benutzer neu sieht, nur als Muster mit Bild und Wortlaut, nicht einbauen.
- **Keine Uhr und kein Gerätezugriff an der Seite vorbei:** Zeit, Speicher und Netz kommen in Prüfungen von außen hinein.

## Teil A: Container, Beschreibung, Einstellungen

**Lesen:** 5.2, 5.5, 5.6, 6.2, 6.5, 7.3, 7.4, 12.4, `tools/beans.mjs` (Kopf).

1. `container.js` und `settings.js` nach `v6/flow/`. Der Container liest die Steckbriefe, es gibt keine zweite Liste der Abhängigkeiten.
2. **Beans anmelden:** heutige Beans entstehen über `create…`-Funktionen und melden sich zum Teil beim Laden der Datei selbst an (`reportViewer`, `extendMenus`, Gesten). Kleinste Lösung suchen, mit der der Container sie anlegt, ohne dass sich ihr Code ändert. Was beim Laden geschieht, als Liste in die Stand-Datei.
3. **`quicklook` und `backup`:** wieder freiwillig. `quicklook` nennt `backup` unter `optional`, der Ablauf verbindet beide. Mit und ohne jede der beiden prüfen.
4. **Prüfung der Beschreibung** vor dem Start: unbekannte Art, unbekannte Bean, unbekannte Einstellung, fehlende Pflichtangabe, doppelte Kennung. Die Meldung nennt Stelle und Vorschlag, z. B. ‚trip.days: Art ‚decimall‘ gibt es nicht, gemeint ist ‚decimal‘?‘ Alle Fehler auf einmal.
5. Eigene Meldung für `create()` mit unbekannter Bean (offen seit `notes/APD-149 0078 Stand Hilfsagenten.md`).
6. **Prüflauf `tests/flow.mjs`,** aufgebaut wie `tests/ports.mjs`, mit `--browser` und `--countercheck`. Alle weiteren Teile benutzen ihn.

## Teil B: Daten, Speichern, Befehle

**Lesen:** 6.1, 6.3, 6.6, 6.9, 8.15, 11.1 bis 11.4, `notes/APD-149 0083 Stand 2.3 Teil S1.md` (‚Was die Umstellung in 2.4 und 4.2 braucht‘), `… Teil S2.md` (Vergleich mit `merge.js`).

1. **Zuerst `merge.js` berichtigen,** sonst kommen geleerte Felder zurück:
   - Hier geleert (Zeitpunkt da, Feld fehlt) bleibt leer, und der Zeitpunkt bleibt erhalten, auch wenn beide Seiten geleert sind.
   - Bei gleichem Zeitpunkt zählt `false` als leer. Ohne Zeitpunkte, hier leer: Der Wert von drüben gilt.
   - Gleicher Zeitpunkt, beide ausgefüllt: Die Regel von `merge.js` bleibt.
   - `tests/generated.mjs` kennt die heutigen Unterschiede und wird bei jedem erledigten rot, die Liste dort mitziehen.
2. **Datenbank:** alle Einträge auf einmal lesen. Reihenfolge beim Start: `recover()`, lesen, erste Ansicht. Die Einstellungen dieses Geräts bleiben in `localStorage`, damit kein falscher Stil aufblitzt.
3. **Ein Stand im Speicher der Seite:** ändern, speichern, nur die betroffenen Ansichten einmal neu zeichnen. Feld mit Fokus und Rollbereich bleiben dieselben Elemente.
4. **`command.js`** nach `v6/flow/`. Sein Rückweg kennt bisher nur einen Eintrag. Befehle, die Einträge anlegen, löschen oder mehrere ändern, müssen bei einem Fehler genauso vollständig zurückgehen: zuerst als Fall, dann bauen. Mit der Bean `commands` verbinden (`available` zeigt den Grund), ihre Schnittstelle bleibt.
5. **Zwei Fenster:** Das andere Fenster erfährt von einer Änderung und zeichnet neu, nie während dort ein Fenster oder Feld offen ist.
6. ‚Noch nicht gespeichert‘ mit ‚Erneut versuchen‘ und ‚Backup erstellen‘ (6.6): Verhalten bauen, Aussehen als Muster.
7. **Nicht hier:** die Übernahme der Daten des Reiselogbuchs (4.2) und gesperrte Einträge. ‚Zuletzt gelöscht‘ muss mit der Datenbank gehen, weil die Vorlage es benutzt.

## Teil C: Uhr, Vorgänge, Protokoll, Notansicht

**Lesen:** 6.1 (Zeitgesteuertes), 6.8, 16.2, 16.4 (Tageswechsel), 16.7.

1. **Eine Uhr** für alles Zeitgesteuerte: Jede Aufgabe läuft höchstens einmal zugleich, Versäumtes wird nach der Rückkehr einmal nachgeholt. Heute stellen `autosave` (10 s), `pathmonitor` (10 s) und `application` (10 min) je ein eigenes `setInterval`. Sie melden sich an, wenn es den Ablauf gibt, sonst bleibt es wie heute. Dazu Tageswechsel und Ablauf von ‚Zuletzt gelöscht‘, auch bei Zeitumstellung und verstellter Uhr.
2. **`task.js`:** Fortschritt und Abbrechen. Anzeige nach 1 und nach 10 Sekunden nur als Muster (APD-49).
3. **`journal.js` und `trail.js`** über den Anschluss `storage`. Im Entwurf steckt noch: Ein unlesbares oder volles Protokoll wirft selbst einen Fehler. Ein Fehler im Protokoll darf nie die App oder das nächste Eintragen stören. Kein Meldungstext, keine Eingabe, kein Titel im Protokoll, als feste Prüfung mit einem auffälligen Wort in allen Feldern.
4. **‚Über diese App‘ und technische Auskunft:** die Angaben sammeln und prüfen, die Oberfläche nur als Muster.
5. **`rescue.js`** in den Rahmen der Seite. Ihr Backup hat heute ein eigenes Format (`rescue`, `entries`, `local`), die Bean `backup` liest es nicht. `backup` muss es laden können, auch wenn die Daten noch in `localStorage` liegen oder ein Teil unlesbar ist. Rundlauf als feste Prüfung: Daten anlegen, Startfehler einbauen, sichern, in einer gesunden App laden, alles wieder da.

## Teil D: Navigation

**Lesen:** 6.7, 16.4, Steckbrief von `splitview`, `presentation`, `application`.

1. Adressen nach der Tabelle in 6.7, nur Kennungen, nie Inhalte. Unbekannte Adresse: Liste mit Hinweis (Wortlaut als Muster).
2. Vor jedem Wechsel fragt der Ablauf offene Fenster, erst nach ihrer Zustimmung geht es weiter. Zurück mit Geste, Schaltfläche und Tastatur nimmt denselben Weg.
3. Lädt sich die App selbst neu, öffnet sie dieselbe Ansicht an derselben Stelle. Jedes andere Laden ist ein Start: schmal mit der Liste, breit mit dem aktuellen Eintrag. Rückkehr aus dem Hintergrund ändert nichts.
4. Drehen und Wechsel zwischen schmal und breit ohne verlorene Stelle. `tests/listener-order.mjs` in beiden Browsern.
5. Mehrere Apps unter derselben Adresse: Eine App darf den Verlauf der anderen nicht stören.

## Teil E: Die Vorlage ohne eigene Verdrahtung

**Lesen:** 5.1 bis 5.4, 8.2, 14.1, `template/index.html`.

1. **Neue Vorlage neben der alten.** `template/index.html` lädt 5.27.0 und ist zugleich die Prüfseite (`tests/pruefseite.mjs`), sie bleibt unverändert. Ort der neuen: `template/v6/`, bis 6.0.0 sie ablöst.
2. Inhalt wie die heutige Vorlage (Einträge mit Unterpunkten, Suche, Kontextmenü, Löschen, Backup, Abgleich), aber nur aus Beschreibung, Fachregeln und Texten. In `app.js` und `rules.js` steht nichts, was 5.4 verbietet: `node tools/layers.mjs --app template/v6`.
3. **Fehlt dem Ablauf dafür etwas,** wird es dort ergänzt, nicht in der Vorlage. Was größer ist als ein kleiner Nachtrag, kommt in die Stand-Datei.
4. Sprachen und Stile kommen in Etappe 3. Texte stehen schon in `texts/de.json`, die Seite lädt alle Beans.
5. **Abläufe als feste Prüfung** in beiden Browsern, iPad und iPhone: anlegen, bearbeiten, verwerfen, löschen und zurückholen, suchen, drehen, Backup erstellen und laden, neu laden, zweites Fenster, Startfehler mit Notansicht, Speicher voll.
6. **Messen für die Entscheidung vor 2.5:** Zeilen eigener Code in alter und neuer Vorlage, Dauer des Starts alt und neu, Größe von `ui.js`.

## Je Teil fertig, wenn

- `tests/flow.mjs` für den eigenen Teil in beiden Browsern grün ist, `--countercheck` ganz rot, `tools/mutation.mjs` ohne unbemerkten Fehler
- geänderte Beans und ihre Benutzer in beiden Browsern grün sind, alt gegen neu
- `bestand`, `beans`, `layers`, `assemble`, `catalog-pages`, `concept-code` mit `--check` grün sind
- Stand-Datei `notes/APD-149 0084 Stand 2.4 Teil <A bis E>.md`, Commit und Push fertig sind

**Die Hauptsitzung danach:** eigene eingebaute Fehler je Teil, alle Muster ansehen und gesammelt vorlegen, voller Lauf aller Beans, Reiselogbuch in einer Kopie mit `v6/`, Zentralkern-Architektur und Umsetzungsplan mit PDF, dann vor 2.5 die Zahlen aus 2.1 bis 2.4 zeigen und neu entscheiden lassen.

## Ergänzt am 01.01.2027 (Sitzung 0086): was A bis B3 für C bis E ergeben haben

**Zuerst lesen:** in `notes/APD-149 0084 Stand 2.4 Teil A.md`, `… Teil B1.md`, `… Teil B2.md`, `… Teil B3.md` jeweils ‚Für Teil …‘. Teil B wurde in drei Aufträge geteilt (B1 Daten, B2 Befehle und Fenster, B3 ‚Zuletzt gelöscht‘ und Backup), sie brauchten 342.000, 370.000 und 456.000 Token.

**Teil C, am besten geteilt:** C1 Uhr und Vorgänge (Punkte 1 und 2), C2 Protokoll, Auskunft und Notansicht (Punkte 3 bis 5). Dazu gehört:
- Die Uhr ruft auf: `app.recentlyDeleted.expire()` beim Tageswechsel, `app.unsaved.retry()` alle paar Minuten, solange etwas offen ist, und löscht die Kopie `previous` nach 30 Tagen. Felder gelöschter Untereinträge räumt sie mit der Frist weg.
- **Datenverlust verhindern:** Geht die Uhr weit vor, löscht `expire()` heute beim Start zu früh und endgültig. Springt die Uhr gegenüber dem letzten Start um mehr als die Frist, wird nichts weggeräumt.
- Die Notansicht schreibt das Format aus `Stand 2.4 Teil B3` (‚Das Format der Datei‘, kurze Form), mit `app`, `format`, den Notizen `<App>.pending.…` und dem Bereich `info`. Ihr altes Format (`rescue`) liest `backup` nicht.
- Fehler beim Start kommen als `unhandledrejection`, eine falsche Beschreibung als `error` am Fenster an.

**Teil D:** `on('change', { ids, other })` sagt, ob ein anderes Fenster den offenen Eintrag gelöscht hat. Ein Fenster der alten Fassung merkt erst beim nächsten Speichern, dass die App anderswo neuer ist: zusammen mit dem Neuladen lösen.

**Teil E:** `flow.text` setzt eine eigene Aufgabe vor `commands`. Das Fenster zum Erfassen benutzt `entryErrors`. Werte aus einem Backup gegen die Feldart prüfen. ‚geändert am … · Gerät‘ siehe Antworten des Nutzers. Ein Paket ohne `presentation` prüfen.

**Nach den Antworten des Nutzers** (`notes/APD-149 0086 Fragen aus 2.4 Teil A und B.html`) baut ein eigener kleiner Auftrag das Sichtbare ein: ‚Noch nicht gespeichert‘, Hinweis nach einem Befehl, unlesbarer Eintrag, Wortlaute beim Laden. Am besten vor Teil E.
