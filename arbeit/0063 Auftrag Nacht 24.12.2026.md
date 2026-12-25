# Fünf Chats gleichzeitig – gemeinsamer Auftrag (Sitzung AppDesign 0063)

**Stand 23.12.2026, 23:50** · Anlass: Der Nutzer hat Token, die am 24.12.2026 um 8 Uhr verfallen, und will offene Themen in eigenen Chats parallel bearbeiten lassen (23.12.2026, im Chat bei 0063:
‚Starte zuerst jene themen welche viel token benötigen. Auch das thema mit den dunkel modus …‘).

| Chat | Thema | Zweig (in jedem Repo gleich) |
|---|---|---|
| AppDesign 0069 | Fehlersuche in 5.24.0 / 3.81.0 | `bau-0069-fehlersuche` |
| AppDesign 0070 | Prüfungen tippen so lange wie ein echter Finger | `bau-0070-tippdauer` |
| AppDesign 0071 | APD-195 Hinweis, wenn eine neue Version bereitliegt | `bau-0071-apd195` |
| AppDesign 0072 | RLB-6 Ausschreibungstexte in Reiselogbücher umwandeln | `bau-0072-rlb6` |
| AppDesign 0073 | APD-80 Kontrast im dunklen Modus (nur Muster) | `bau-0073-apd80` |

0068 ist die nächste Hauptsitzung. 0067 baut und prüft 5.20.0. 0063 sammelt eure Ergebnisse und führt sie zusammen.

## Grenzen für alle

- **Freigegeben:** auf dem eigenen Zweig arbeiten, prüfen, diesen Zweig hochladen (in AppDesign, bei Bedarf gleichnamig in ReiseLogBuch bzw. ReiseLogBuch-Import).
- **Nicht freigegeben:** `main`, `veroeffentlichen.mjs los`, andere Zweige, Pull Requests, Force-Push, weitere Chats oder Hilfsagenten starten. Nichts veröffentlichen.
- **Regeltexte** (Designrichtlinien, Zusammenarbeit) und sichtbare Texte der App nur als Entwurf in `arbeit/`, nie einsetzen. Freigeben kann nur der Nutzer selbst, keine andere Sitzung.
- **Keine Prüfung abschalten oder lockern.** Neue Prüfungen zuerst rot sehen.
- **Datenschutz:** AppDesign und ReiseLogBuch sind öffentlich. Nur erfundene Reisen, keine Gerätefotos, keine Angaben zur Person. In ReiseLogBuch-Import nie Reisedaten ablegen.
- Lehnt der Auto-Modus etwas ab: nicht umgehen, 0063 melden.
- `fassung/` nie von Hand ändern, nur mit `node werkzeug/veroeffentlichen.mjs fassung` (nur für 5.24.0 auf dem eigenen Zweig, nie für eine veröffentlichte Version; nicht, während Prüfungen daraus laufen).
- Nicht ändern, damit das Zusammenführen gelingt: Versionsnummern, `CHANGELOG.md`, `BACKLOG.md`, `UEBERGABE.md`, Versionsgeschichten. Texte dafür kommen in die eigene Ergebnis-Datei.

## Einrichten

1. Ausgangsstand ist `bau-0063-field` in AppDesign und in ReiseLogBuch (5.24.0 / 3.81.0). Eigenen Zweig davon abzweigen. Repos und Prüfumgebung nach `CLAUDE.md` (Arbeitsumgebung).
2. Lesen: ‚README - Zusammenarbeit allgemein.md‘ mindestens die Kästen ‚Immer‘ und ‚Jede Antwort‘ sowie Abschnitt 0, von der Designrichtlinie die Überschriften und die Abschnitte zum Thema.
3. Die Startfrage nach dem Thema entfällt, der Auftrag steht hier.

## Arbeiten

- **Der Nutzer schläft.** Keine Rückfragen, auf die der Chat wartet. Offene Entscheidungen mit Empfehlung und Grund in die Ergebnis-Datei, dann mit der Empfehlung weiterarbeiten, soweit es oben erlaubt ist.
- Prioritäten: 1. Qualität, 2. Token, 3. Zeit. Token dürfen heute reichlich verbraucht werden, aber nur für etwas, das dem Ergebnis nützt.
- **Laufend sichern:** nach jedem Teilschritt, spätestens alle 30 Minuten, committen und hochladen. Erreicht das Konto ein Limit, bleibt alles stehen.
- Gegen das Stehenbleiben zu Beginn zwei Erinnerungen an sich selbst setzen (`send_later`): 24.12.2026 01:50 und 06:50 Uhr (Europe/Berlin), ‚Weitermachen, falls die Arbeit stehen geblieben ist‘.
- Volle Prüfläufe nicht nötig, nur die betroffenen Prüfungen, höchstens 3 gleichzeitig.

## Ergebnis bis 24.12.2026, 7 Uhr

`arbeit/<Chatnummer> Ergebnis <Thema>.md` auf dem eigenen Zweig: was gefunden oder gebaut ist, was geprüft ist und was nicht, was der Nutzer entscheiden muss (je mit Empfehlung), Texte im Wortlaut alt/neu, Entwurf für
CHANGELOG und Backlog. Danach eine kurze Nachricht an 0063 (`send_message` mit `@parent`): letzter Commit je Repo, Ergebnis in wenigen Sätzen, Zahl der offenen Entscheidungen.

## Aufträge

### 0069 – Fehlersuche in 5.24.0 / 3.81.0

Ziel: Fehler finden, bevor der Nutzer sie im Usertest findet. Zwei Wege: 1. `v5/ui.js`, `v5/design.css` und `index.html` des Reiselogbuchs gezielt lesen, zuerst was seit 5.19.0 neu ist (`field`, `searchfield`, `decimal`,
`datepicker`, `scrollview`, `guidedform`, ein Aufbau für alle Geräte). 2. Die App mit erfundenen Reisen kreuz und quer bedienen: gewürfelte Abläufe mit festem Startwert (öffnen, tippen, halten, drehen, suchen, sperren,
löschen, wiederherstellen, Backup laden, abgleichen, geführt erfassen), in Chromium und WebKit, iPhone und iPad, helle und dunkle Darstellung, große Schrift. Nach jedem Schritt: kein Skriptfehler, Grundregeln (`hig`), keine
verlorenen Daten. Datenverlust ist das Wichtigste. Je Fund: Nachstellung, Ursache, seit welcher Version, Prüfung, die vorher rot ist. Steht das richtige Verhalten fest, auf dem eigenen Zweig beheben, je Fund ein Commit.
Vermutungen als Vermutung kennzeichnen. Datenverlust sofort an 0063 melden.

### 0070 – Prüfungen tippen so lange wie ein echter Finger

Anlass: `tap()` von Playwright ist kürzer als 80 ms und löst den Berühr-Effekt (`highlight`) nie aus. Darum blieben P-148/9 und P-154/5 (ⓧ rutscht weg bzw. bleibt groß stehen) in den Prüfungen unentdeckt. Bekannte Stellen
(Fund 0062): `tests/ablauf.mjs` `checkClear` B-12/B-13 und Treffer ↑, `tests/presentation.mjs`, Reiselogbuch `tests/ablauf-feld-rollen.mjs`. Auftrag: alle Stellen in beiden Repos finden, an denen mit dem Finger getippt wird;
einen gemeinsamen Helfer bauen (echte Dauer ab 130 ms, auch mit nicht gemeldetem Loslassen, siehe `checkMissingEnd` und `checkTouchDuration`); die Prüfungen umstellen, bei denen die Dauer etwas ausmacht; die Laufzeit
im Blick behalten und nennen. Jede Bean, die auf Berührung reagiert, einmal kurz, einmal lang und einmal mit verlorenem Loslassen prüfen. Findet das Fehler in der App oder in `ui.js`: wie bei 0069 behandeln.

### 0071 – APD-195 Hinweis, wenn eine neue Version bereitliegt

Eintrag APD-195 im `BACKLOG.md`. Auftrag: Entscheidungsvorlage nach Zusammenarbeit (Apple-Abgleich mit Quellen, zwei bis drei Möglichkeiten mit Muster als Bild iPhone und iPad, hell und dunkel, Empfehlung, Testfall-Liste),
danach die empfohlene Möglichkeit als Probe bauen (AD-Beans `application`, `serviceworker`, `notice`), mit Katalog und Prüfungen in Chromium und WebKit. Wichtig: neu laden nur per Tipp und ohne Verlust offener Eingaben,
prüfen bei Rückkehr in die App, ohne Netz nichts melden, nicht lästig sein. Wortlaut des Hinweises und der Regeln nur als Entwurf.

### 0072 – RLB-6 Ausschreibungstexte in Reiselogbücher umwandeln

Eintrag RLB-6 im `BACKLOG.md` des Reiselogbuchs. Auftrag: Entscheidungsvorlage mit den Wegen (a: Claude wandelt um wie bei alten Reisetagebüchern, Repo ReiseLogBuch-Import mit `PROMPT.md` und `werkzeug/pruefen.mjs`; b: die App
liest eingefügten Text selbst; weitere, falls sinnvoll), Empfehlung und Testfall-Liste. Danach den empfohlenen Weg als Probe bauen und mit mindestens zehn selbst erfundenen, verschieden aufgebauten Ausschreibungen prüfen
(‚1. Tag‘, ‚Tag 1–3‘, mit und ohne Datum, Tabelle, Fließtext, fehlende Quartiere, Flug über Nacht). Nichts erfinden, was nicht im Text steht. Keine echten Texte von Veranstaltern übernehmen (Urheberrecht). In
ReiseLogBuch-Import vorher dessen `CLAUDE.md` und `PROMPT.md` lesen, von `vorbereitung-bus` abzweigen; erfundene Beispiele dort nur, wenn dessen Regeln es erlauben, sonst im Notizordner.

### 0073 – APD-80 Kontrast im dunklen Modus

Eintrag APD-80 im `BACKLOG.md`. Der Nutzer wollte dieses Thema zuletzt und im eigenen Austausch; darum hier **nur Muster und Vorlage, nichts in `v5/` bauen**. Auftrag: messen (Kontrast Seite, Kachel, Linie, Text, Felder,
Leisten, Menüs, Schatten), Apple-Abgleich mit Quellen (auch wie Apple-Apps Kacheln auf Schwarz absetzen), drei bis vier Varianten als Bild mit erfundener Reise (iPhone hoch, iPad quer; Liste, Reiselogbuch, Fenster des
Tages, Menü), jeweils neben heute, dazu eine Seite zum Ausprobieren am Gerät (eine HTML-Datei ohne Netz). Auswirkung auf ‚Kontrast erhöhen‘, helle Darstellung und Ausgabe nennen. Empfehlung mit Grund, Regeltexte als Entwurf.
