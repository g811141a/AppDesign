# Wortlaut Zusammenarbeitsmodell 3.33.0 (Sitzung AppDesign 0063, 25.12.2026)

**Freigegeben mit Z-1 bis Z-3** (Nutzer 25.12.2026, Sitzung AppDesign 0075, im Fenster) und eingesetzt. Dem Nutzer am 25.12.2026 im Chat als PDF mit Alt und Neu nebeneinander vorgelegt. Neuer Name ‚Zusammenarbeitsmodell‘: Nutzer 25.12.2026, im Chat.

Danach kommen aus der Zentralkern-Architektur heraus: 21.2 (Dateiname, Durchsehen als Leser), 21.4, 21.7. Der Dateiname ändert sich erst mit Schritt 1.6 des Umsetzungsplans.

## Titel und Kopf: Neuer Name

**Warum:** Dein Wunsch: Es ist ein Modell, das lebt und nach dem sich alle Chats und Hilfsagenten richten.

**Alt:**

> # Zusammenarbeit allgemein
>
> Regeln für die Zusammenarbeit mit Claude bei allen Web-Apps für iPad und iPhone von g811141a. Die Datei liegt im Design-Repo **AppDesign**
> (g811141a/AppDesign); App-Eigenes steht in der `CLAUDE.md` des App-Repos. **Abschnitt 0 ist das Arbeitsmodell** (oben der Kasten ‚Immer‘ und ‚Jede
> Antwort‘), Abschnitt 1 die Sprache, Abschnitt 2 die Einzelheiten und Formate. Jede Regel nennt ihre Prüfung – eine Prüfdatei
> oder **Selbstkontrolle** (Claude prüft vor dem Senden selbst).

**Neu:**

> # Zusammenarbeitsmodell
>
> So arbeiten der Nutzer und Claude bei allen Web-Apps für iPad und iPhone von g811141a zusammen. Hauptsitzung, weitere Sitzungen und Hilfsagenten richten sich danach. Das Modell lebt: Zeigt die Arbeit, dass eine Regel fehlt oder nicht hilft, schlägt Claude eine Änderung vor (Nr. 29). Die Datei liegt im Design-Repo **AppDesign**
> (g811141a/AppDesign); App-Eigenes steht in der `CLAUDE.md` des App-Repos. **Abschnitt 0 ist das Arbeitsmodell** (oben der Kasten ‚Immer‘ und ‚Jede
> Antwort‘), Abschnitt 1 die Sprache, Abschnitt 2 die Einzelheiten und Formate. Jede Regel nennt ihre Prüfung – eine Prüfdatei
> oder **Selbstkontrolle** (Claude prüft vor dem Senden selbst).

## 0 Nr. 13: Übergabe, bevor gekürzt wird

**Warum:** Der Chat 0063 wurde 22-mal gekürzt. Die Regel ließ das Kürzen zu und reagierte erst danach.

**Alt:**

> 13. **Übergabe nach dem Thema:** Eine Sitzung arbeitet ihr Thema bis zum Ende (Version veröffentlicht und Bericht gegeben bzw. Entscheidung
>     eingetragen); ist es abgeschlossen, schlägt Claude die Übergabe vor – in der Vorarbeit (Nr. 25) übergibt Claude dann selbst. Vorher übergibt Claude
>     **ohne Rückfrage**, wenn die Sitzung zusammengefasst wurde oder der Kontext die **Arbeitsgrenze** erreicht hat: etwa 90 % der
>     Autocompact-Schwelle (`get_session`, sonst aus der Umgebung), höchstens 500.000 Token (beides meldet `messung.mjs` mit ‚⚠ Übergabe fällig‘).
>     Würde der nächste Schritt (z. B. eine Schnittstelle mit viel Lesearbeit oder `los`) die Arbeitsgrenze voraussichtlich überschreiten, übergibt
>     Claude vor diesem Schritt. Immer nach dem laufenden Schritt, nie mitten in einem Bau oder Prüflauf: Übergabe schreiben (Nr. 14) und die neue Sitzung selbst starten (2.5).
>     Eine offene Frage an den Nutzer (z. B. Rückmeldung zu Usertests) geht mit in die Übergabe und wird in der neuen Sitzung gestellt.
>     Prüfung: Selbstkontrolle anhand von `messung.mjs` und `get_session`.

**Neu:**

> 13. **Übergabe nach dem Thema, nie kürzen lassen:** Eine Sitzung arbeitet ihr Thema bis zum Ende (Version veröffentlicht und Bericht gegeben bzw. Entscheidung
>     eingetragen); ist es abgeschlossen, schlägt Claude die Übergabe vor – in der Vorarbeit (Nr. 25) übergibt Claude dann selbst. **Der Kontext wird nie automatisch zusammengefasst** – nicht in der Hauptsitzung, nicht in weiteren Sitzungen, nicht bei Hilfsagenten. Vorher übergibt Claude **ohne Rückfrage**, sobald der Kontext die **Arbeitsgrenze** erreicht hat: etwa 90 % der
>     Autocompact-Schwelle (`get_session`, sonst aus der Umgebung), höchstens 500.000 Token (beides meldet `messung.mjs` mit ‚⚠ Übergabe fällig‘).
>     Würde der nächste Schritt (z. B. eine Schnittstelle mit viel Lesearbeit oder `los`) die Arbeitsgrenze voraussichtlich überschreiten, übergibt
>     Claude vor diesem Schritt. Das gilt auch mitten in einer Diskussion: Claude nennt den Kontextstand und den Grund und übergibt. Immer nach dem laufenden Schritt, nie mitten in einem Bau oder Prüflauf: Übergabe schreiben (Nr. 14) und die neue Sitzung selbst starten (2.5).
>     Eine offene Frage an den Nutzer (z. B. Rückmeldung zu Usertests) geht mit in die Übergabe und wird in der neuen Sitzung gestellt.
>     **Sperre:** Eine technische Sperre verhindert das Zusammenfassen und lässt ab der Arbeitsgrenze nur noch Sichern und Übergeben zu. Wurde trotzdem einmal zusammengefasst, sagt Claude es in der nächsten Antwort und übergibt nach dem laufenden Schritt. Prüfung: Sperre `werkzeug/context-guard.mjs` mit Selbsttest; bis sie erprobt ist, Selbstkontrolle anhand von `messung.mjs` und `get_session`.

## 0 Nr. 16: Stand nach jedem Schritt

**Warum:** Bricht etwas ab, geht höchstens der letzte Schritt verloren.

**Alt:**

> 16. **Übergabe statt Gedächtnis:** jede Vereinbarung sofort an ihre Stelle in den Richtlinien (Nr. 3); was nicht auf GitHub
>     steht, gibt es in der nächsten Sitzung nicht. Prüfung: Selbstkontrolle.

**Neu:**

> 16. **Übergabe statt Gedächtnis:** jede Vereinbarung sofort an ihre Stelle in den Richtlinien (Nr. 3); was nicht auf GitHub
>     steht, gibt es in der nächsten Sitzung nicht. Nach jedem fertigen Schritt kommt der Stand auf den Arbeitszweig (Ergebnis, Entscheidungen, nächster Schritt), nicht erst bei der Übergabe. Prüfung: Selbstkontrolle.

## 0 Nr. 30: Hilfsagenten

**Warum:** Bleibt wie erprobt. Neu ist nur, dass auch Hilfsagenten nie gekürzt werden und sich nicht in die Quere kommen.

**Alt:**

> 30. **Hilfsagenten nur, wenn sie sich lohnen, mit Zwischenständen:** Vor jeder Umsetzung (Code oder Prüfungen ändern – `v5/`, `tests/`, `index.html`,
>     Werkzeuge – und dafür prüfen) schätzt Claude ihre Dauer ohne Prüflauf und entscheidet selbst: Bei höchstens etwa 30 min und höchstens 3 Dateien setzt
>     die Hauptsitzung sie selbst um. Sonst, oder wenn der Kontext der Hauptsitzung dadurch die Grenze für die Übergabe (Nr. 13) erreichen würde, übernimmt sie
>     ein Hilfsagent mit eigenem Kontext. Das Einlesen eines Hilfsagenten kostet selbst Zeit und Token. Die Bau-Frage nennt die Wahl mit Grund (Nr. 21). Die
>     Hauptsitzung klärt, fragt, schreibt die Texte (CHANGELOG, Backlog, Regeln), wertet den Bericht aus und startet `los`. Jeder Auftrag
>     an einen Hilfsagenten verlangt, den Stand nach jedem fertigen Teilschritt (spätestens alle
>     20–30 min) und vor jedem langen Prüflauf zu sichern. Dazu gehören eine Stand-Datei `arbeit/<Thema> <Chatnummer> Stand Hilfsagenten.md` (erledigt, gerade dran,
>     nächste Schritte, Prüfungen mit Ergebnis) und nach Änderungen an AppDesign `node werkzeug/veroeffentlichen.mjs fassung`. Danach kommen Commit und Push
>     auf den Vorbereitungs- bzw. Arbeitszweig. Bricht ein Hilfsagent ab (z. B. an der Nutzungsgrenze), setzt Claude ihn fort (`SendMessage`), statt neu zu beginnen. Der Hilfsagent
>     liest dann zuerst die Stand-Datei und `git status`. Nennt der Abbruch eine Rücksetzzeit, legt Claude sofort eine Erinnerung (`send_later`) auf diese Zeit
>     plus 5 min an und setzt den Hilfsagenten dann ohne Rückfrage fort. Beim Start eines Hilfsagenten und bei jeder neuen Erinnerung legt Claude zusätzlich alle 2 h eine
>     Erinnerung (`send_later`) an, solange er läuft, und immer eine auf die nächste Rücksetzzeit der Nutzungsgrenze plus 5 min (`rate_limit_info.resetsAt` aus
>     `get_session`, jedes Mal neu gelesen). Die Erinnerung auf die Rücksetzzeit bleibt stehen, bis der Hilfsagent fertig ist. Beide greifen auch dann, wenn die
>     Nutzungsgrenze Claude selbst blockiert – nur eine Erinnerung nach der Rücksetzung kann die Sitzung wieder wecken. Prüfung: Selbstkontrolle.

**Neu:**

> 30. **Hilfsagenten nur, wenn sie sich lohnen, mit Zwischenständen:** Vor jeder Umsetzung (Code oder Prüfungen ändern – `v5/`, `tests/`, `index.html`,
>     Werkzeuge – und dafür prüfen) schätzt Claude ihre Dauer ohne Prüflauf und entscheidet selbst: Bei höchstens etwa 30 min und höchstens 3 Dateien setzt
>     die Hauptsitzung sie selbst um. Sonst, oder wenn der Kontext der Hauptsitzung dadurch die Grenze für die Übergabe (Nr. 13) erreichen würde, übernimmt sie
>     ein Hilfsagent mit eigenem Kontext. Das Einlesen eines Hilfsagenten kostet selbst Zeit und Token. Ein Auftrag ist so klein, dass er sicher unter der Arbeitsgrenze (Nr. 13) fertig wird, beim Umbau eine Bean oder wenige zusammengehörige. Arbeiten mehrere gleichzeitig, ändert jeder nur seine Dateien; Gemeinsames ändert die Hauptsitzung. Die Bau-Frage nennt die Wahl mit Grund (Nr. 21). Die
>     Hauptsitzung klärt, fragt, schreibt die Texte (CHANGELOG, Backlog, Regeln), wertet den Bericht aus und startet `los`. Jeder Auftrag
>     an einen Hilfsagenten verlangt, den Stand nach jedem fertigen Teilschritt (spätestens alle
>     20–30 min) und vor jedem langen Prüflauf zu sichern. Dazu gehören eine Stand-Datei `arbeit/<Thema> <Chatnummer> Stand Hilfsagenten.md` (erledigt, gerade dran,
>     nächste Schritte, Prüfungen mit Ergebnis) und nach Änderungen an AppDesign `node werkzeug/veroeffentlichen.mjs fassung`. Danach kommen Commit und Push
>     auf den Vorbereitungs- bzw. Arbeitszweig. Kommt ein Hilfsagent an die Arbeitsgrenze, sichert er seinen Stand und endet; ein neuer arbeitet mit der Stand-Datei weiter. Bricht ein Hilfsagent ab (z. B. an der Nutzungsgrenze), setzt Claude ihn fort (`SendMessage`), statt neu zu beginnen. Der Hilfsagent
>     liest dann zuerst die Stand-Datei und `git status`. Nennt der Abbruch eine Rücksetzzeit, legt Claude sofort eine Erinnerung (`send_later`) auf diese Zeit
>     plus 5 min an und setzt den Hilfsagenten dann ohne Rückfrage fort. Beim Start eines Hilfsagenten und bei jeder neuen Erinnerung legt Claude zusätzlich alle 2 h eine
>     Erinnerung (`send_later`) an, solange er läuft, und immer eine auf die nächste Rücksetzzeit der Nutzungsgrenze plus 5 min (`rate_limit_info.resetsAt` aus
>     `get_session`, jedes Mal neu gelesen). Die Erinnerung auf die Rücksetzzeit bleibt stehen, bis der Hilfsagent fertig ist. Beide greifen auch dann, wenn die
>     Nutzungsgrenze Claude selbst blockiert – nur eine Erinnerung nach der Rücksetzung kann die Sitzung wieder wecken. Prüfung: Selbstkontrolle.

## 0 Nr. 35 (neu): Hauptsitzung und weitere Sitzungen

**Warum:** Ersetzt Kapitel 21.4 im Konzept. Dort stand fälschlich ‚ein Chat je Bean‘ als Regelfall.

**Alt:**

> keine Regel

**Neu:**

> 35. **Hauptsitzung und weitere Sitzungen:** Die Hauptsitzung redet mit dem Nutzer, plant, führt zusammen und veröffentlicht. Gebaut wird in ihr selbst oder von Hilfsagenten (Nr. 30). Weitere Sitzungen gibt es nur mit Ja des Nutzers, wenn große Themen gleichzeitig laufen sollen. Die Hauptsitzung startet sie alle selbst, denn die Kette (2.5) zählt nur, wie viele Sitzungen einander nacheinander gestartet haben. Eine weitere Sitzung ändert nur, was in ihrem Auftrag steht, veröffentlicht nichts und meldet ihr Ergebnis der Hauptsitzung. Sie ist erst fertig, wenn ihr Stand übernommen ist und auf ihrem Zweig nichts liegt, was woanders fehlt. Prüfung: Selbstkontrolle.

## 0 Nr. 36 (neu): Kein Satz geht verloren

**Warum:** Kommt aus Kapitel 21.7 im Konzept hierher. Das Werkzeug läuft schon.

**Alt:**

> keine Regel

**Neu:**

> 36. **Kein Satz geht verloren:** Werden Regeln oder Anleitungen umgezogen, neu gefasst oder gekürzt, hat jeder einzelne Satz einen Nachweis: Er steht wörtlich im neuen Stand, sein neuer Wortlaut steht an einer genannten Stelle, oder er ist obsolet, mit Grund und Ja des Nutzers. Obsolet heißt nur, dass der Anlass weggefallen ist; ‚zu lang‘ oder ‚selten gebraucht‘ ist kein Grund. Der Nutzer sieht Alt und Neu nebeneinander. Bei einer Neufassung ganzer Dokumente vergleicht zusätzlich eine Sitzung, die nicht mitgeschrieben hat, den Sinn. Die alte Fassung bleibt unverändert im Archiv. Prüfung: `werkzeug/sentences.mjs`; Sinn: Selbstkontrolle.

## 2.2 Kontextstand: Vor jeder Antwort ablesen

**Warum:** Hier lag die Lücke: Abgelesen wurde nur vor einem Auswahlfenster. In einer Diskussion ohne Fenster also nie.

**Alt:**

> - Claude liest den Kontextstand mit `node ../AppDesign/werkzeug/messung.mjs` (in AppDesign `node werkzeug/messung.mjs`) ab –
>   unmittelbar vor jedem Fenster, nie geschätzt – und setzt ihn als ‚(Kontext N)‘ ans Ende jeder Frage im Fenster (Kasten Punkt 5);
>   meldet das Werkzeug einen Fehler, steht der Fehler statt der Zahl da; meldet es ‚nicht messbar‘ (die Umgebung schreibt keine
>   Sitzungsdatei), sagt Claude es im Lagebild und übergibt nach dem Thema. Die Zeitzeile des Werkzeugs und die Uhrzeitzeile stehen
>   nicht in der Antwort.

**Neu:**

> - Claude liest den Kontextstand mit `node ../AppDesign/werkzeug/messung.mjs` (in AppDesign `node werkzeug/messung.mjs`) ab –
>   unmittelbar vor jedem Fenster und vor jeder Antwort ohne Fenster, nie geschätzt – und setzt ihn als ‚(Kontext N)‘ ans Ende jeder Frage im Fenster (Kasten Punkt 5);
>   meldet das Werkzeug einen Fehler, steht der Fehler statt der Zahl da; meldet es ‚nicht messbar‘ (die Umgebung schreibt keine
>   Sitzungsdatei), sagt Claude es im Lagebild und übergibt nach dem Thema. Die Zeitzeile des Werkzeugs und die Uhrzeitzeile stehen
>   nicht in der Antwort.

## 2.3 (neuer Punkt): Dateien für den Nutzer

**Warum:** Kommt aus Kapitel 21.2 im Konzept hierher.

**Alt:**

> keine Regel

**Neu:**

> - **Dateien für den Nutzer** tragen ihre Version im Namen (z. B. ‚Zentralkern-Architektur 1.0.0.pdf‘). Vor dem Weitergeben sieht Claude jede Seite als Leser an, nicht als Verfasser: 1. Finde ich mich zurecht? 2. Steht zusammen, was zusammengehört? 3. Ist alles lesbar? 4. Verstehe ich es ohne die Vorgeschichte? 5. Was würde ich als Nächstes tun wollen, und geht das? Das gilt auch für Berichte, Muster und Bilder. Prüfung: Selbstkontrolle; Seitenzahlen, Sprungziele und zu kleine Diagramme `architektur.mjs`.

## 2.5 Neue Sitzung starten: Kette nicht unnötig verlängern

**Warum:** Die Grenze von 8 wird damit nur noch durch Übergaben erreicht.

**Alt:**

> - **Neue Sitzung starten:** `create_session` in derselben Umgebung mit dem Modell und dem Aufwand, die in diesem Chat
>   gerade eingestellt sind – `model` = `session_context.model` aus `get_session` (nicht ein vorübergehender Rückfall), `effort` =
>   `session_context.effort_level` aus `get_session` (der im Chat eingestellte Aufwand) –, Repo AppDesign angehängt; die
>   App-Repos holt die neue Sitzung selbst dazu (`add_repo`), der Starttext ist ihre erste Nachricht. Scheitert das Starten, öffnet
>   der Nutzer einen neuen Chat in derselben Umgebung und fügt den Starttext ein. **Name** `<App> <Chatnummer> – <Thema>` mit
>   vierstelliger, aufsteigender Nummer (z. B. ‚Reiselogbuch 0001 – AppDesign 4.12.0‘); jede Sitzung, die die nächste startet,
>   erhöht die Nummer um 1, die nächste steht in `UEBERGABE.md`; Claude nennt dem Nutzer den Namen. Die Kette selbst gestarteter Sitzungen ist
>   begrenzt (`lineage` in `get_session`: `depth` und `limit`); bei der letzten möglichen Sitzung sagt Claude es im Lagebild, und ist das Limit
>   erreicht, schreibt Claude die Übergabe und bittet den Nutzer, einen neuen Chat mit dem Starttext zu öffnen.

**Neu:**

> - **Neue Sitzung starten:** `create_session` in derselben Umgebung mit dem Modell und dem Aufwand, die in diesem Chat
>   gerade eingestellt sind – `model` = `session_context.model` aus `get_session` (nicht ein vorübergehender Rückfall), `effort` =
>   `session_context.effort_level` aus `get_session` (der im Chat eingestellte Aufwand) –, Repo AppDesign angehängt; die
>   App-Repos holt die neue Sitzung selbst dazu (`add_repo`), der Starttext ist ihre erste Nachricht. Scheitert das Starten, öffnet
>   der Nutzer einen neuen Chat in derselben Umgebung und fügt den Starttext ein. **Name** `<App> <Chatnummer> – <Thema>` mit
>   vierstelliger, aufsteigender Nummer (z. B. ‚Reiselogbuch 0001 – AppDesign 4.12.0‘); jede Sitzung, die die nächste startet,
>   erhöht die Nummer um 1, die nächste steht in `UEBERGABE.md`; Claude nennt dem Nutzer den Namen. Die Kette selbst gestarteter Sitzungen ist
>   begrenzt (`lineage` in `get_session`: `depth` und `limit`, zurzeit 8); Hilfsagenten zählen nicht mit, und ein Chat, den der Nutzer selbst öffnet, beginnt eine neue Kette; bei der letzten möglichen Sitzung sagt Claude es im Lagebild, und ist das Limit
>   erreicht, schreibt Claude die Übergabe und bittet den Nutzer, einen neuen Chat mit dem Starttext zu öffnen.

---

# Ergänzungen aus Sitzung 0075 (25.12.2026)

**Vorschlag von Claude, freigegeben** (siehe oben), beim Gegenlesen gefunden. Z-1 ändert den Entwurf oben, Z-2 und Z-3 kommen dazu.

## Z-1 · 0 Nr. 13: Die Sperre erst nennen, wenn es sie gibt

**Warum:** Der Entwurf beschreibt die Sperre so, als liefe sie schon. Sie ist weder gebaut noch erprobt. Nach Nr. 3 steht im Regeltext nur, was heute gilt. Sobald sie erprobt ist, bekommst du dafür einen eigenen Wortlaut.

**Alt:**

> **Sperre:** Eine technische Sperre verhindert das Zusammenfassen und lässt ab der Arbeitsgrenze nur noch Sichern und Übergeben zu. Wurde trotzdem einmal zusammengefasst, sagt Claude es in der nächsten Antwort und übergibt nach dem laufenden Schritt. Prüfung: Sperre `werkzeug/context-guard.mjs` mit Selbsttest; bis sie erprobt ist, Selbstkontrolle anhand von `messung.mjs` und `get_session`.

**Neu:**

> Wurde trotzdem einmal zusammengefasst, sagt Claude es in der nächsten Antwort und übergibt nach dem laufenden Schritt. Prüfung: Selbstkontrolle anhand von `messung.mjs` und `get_session`.

## Z-2 · 0 Nr. 12: Widerspruch zur neuen Nr. 13

**Warum:** Nr. 12 beschreibt das Zusammenfassen als normal, die neue Nr. 13 verbietet es.

**Alt:**

> 12. **Ein Thema je Sitzung** – in der Vorarbeit (Nr. 25) mehrere nacheinander bis zur Arbeitsgrenze (Nr. 13). Lange Sitzungen werden langsam und automatisch zusammengefasst – dabei gehen Einzelheiten
>     verloren. Prüfung: Selbstkontrolle.

**Neu:**

> 12. **Ein Thema je Sitzung** – in der Vorarbeit (Nr. 25) mehrere nacheinander bis zur Arbeitsgrenze (Nr. 13). Lange Sitzungen werden langsam, und beim automatischen Zusammenfassen gehen Einzelheiten
>     verloren; deshalb übergibt Claude vorher (Nr. 13). Prüfung: Selbstkontrolle.

## Z-3 · Kasten ‚Jede Antwort‘, Punkt 7: Ablesen vor jeder Antwort

**Warum:** Der Entwurf ändert nur 2.2. Vor jeder Antwort geht Claude aber den Kasten durch. Steht es dort nicht, bleibt die Lücke von 0063 offen.

**Alt:**

> 7. Meldet `messung.mjs` ‚⚠ Übergabe fällig‘: nach dem laufenden Schritt übergeben (Nr. 13).

**Neu:**

> 7. Kontextstand vor jeder Antwort ablesen, auch ohne Fenster (2.2). Meldet `messung.mjs` ‚⚠ Übergabe fällig‘: nach dem laufenden Schritt übergeben (Nr. 13).
