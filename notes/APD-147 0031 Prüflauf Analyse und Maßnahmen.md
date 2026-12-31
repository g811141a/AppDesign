# APD-147 0031 – Prüflauf: Analyse und Maßnahmen

Sitzung AppDesign 0031, 10.12.2026. Zusammengefasst aus den Antworten der Sitzung (in Reihenfolge).

---

## Warum dauert das Veröffentlichen so lange? – Aufstellung und Varianten

Stand 10.12.2026, 10:16 UTC · Der laufende Prozess bleibt unverändert.

### 1. Ehrliche Antwort: kein sichtbarer Erfolg, bisher

Ja: veröffentlicht ist noch nichts. Für 5.6.0/3.64.0 liefen bisher **vier volle Prüfläufe**:

| Lauf | Dauer | Ergebnis |
|---|---|---|
| 1 (Sitzung 0030) | 52:24 min | 3 rot, alle allein grün bzw. Wackler |
| 2 (Sitzung 0030) | 66:06 min | 3 rot, alle allein grün |
| 3 (heute 07:13) | 87:34 min | 179 grün, 3 rot (WebKit), Abbruch |
| 4 (heute 09:14, läuft) | bisher 62 min | Chromium fertig: 97 Läufe, **0 rot**; WebKit läuft (rund 100 Läufe) |

Heute seit 07:00 UTC: 12 min Einzelprüfungen, 88 min Lauf 3, 33 min Auswertung, seit 09:14 Lauf 4. Erwartetes Ende von Lauf 4
(Vermutung, aus den Zeiten von Lauf 3): etwa 11:15–11:30 UTC, danach Pages.

Was gefunden ist: Keiner der roten Läufe liegt an 5.6.0/3.64.0. `hig (Text 23)` ist mit 4 Browsern gleichzeitig auch beim **veröffentlichten
3.63.0** rot (6 von 6), allein und mit 3 Browsern grün (5 von 5).

### 2. Was genau so lange dauert

- **202 Läufe** je vollem Lauf: jede Prüfdatei je Teil (hell, dunkel, Text 14/23/33/53, Bedienungshilfen, iPad/iPhone) × Chromium und WebKit.
- **Summe Browserzeit Lauf 3:** 344 min für 182 Läufe (Chromium 102 / 186 min, WebKit 80 / 159 min). Mit 4 Kernen ergibt das rund 88 min, mit 3 rund 2 h.
- **Größte Blöcke** (beide Browser, alle Teile): `hig` 60 min · `ablauf-navigation` 26 · `ablauf-blatt` 25 · `ablauf-wischen` 14 ·
  `bausteine-pruefseite` 14 · `oeffnen-position` 13 · `ablauf-fenster` 12 · `ablauf-suche-liste` 10.
- **Einzelläufe:** 72 unter 1 min, 62 zwischen 1 und 3 min, 44 zwischen 3 und 5 min, 4 über 5 min (längster `ablauf-blatt (iPhone)` 7,6 min).
- **871 feste Wartezeiten** (`waitForTimeout`) in den Prüfdateien von App und AppDesign.
- **Der eigentliche Zeitfresser sind die Wiederholungen:** Jeder rote Lauf, auch ein Wackler, kostet den **ganzen** Lauf neu. Ab dem 3. roten
  Lauf bricht `lauf.mjs` ab, dann werden die roten nicht mehr allein wiederholt. Alle drei Läufe hatten genau 3 rote, also Abbruch statt Wackler-Prüfung.
- **Wackler kommen von der Last:** WebKit wird unter Volllast (4 Browser auf 4 Kernen) bei Drehen, Tastatur und Menü-Aufgehen ungenau.

### 3. Eigene Fehler heute

- Nach zwei roten Läufen in 0030 habe ich Lauf 3 mit denselben Einstellungen gestartet und vorher nur einzeln (ohne Last) wiederholt.
  Die Prüfung unter Last mit `main` zum Vergleich hätte ich vorher machen müssen, nicht danach. Das hat einen vollen Lauf (88 min) gekostet.

### 4. Alle Varianten

| # | Variante | Wirkung (Schätzung) | Aufwand | berührt Regel |
|---|---|---|---|---|
| A | **Rote Läufe sofort allein wiederholen**, Abbruch erst ab 3 *bestätigt* roten | Lauf 1, 2 und 3 wären grün geworden (alle roten waren allein grün, `offline-regeln` 1 von 2) → schon in 0030 veröffentlicht | klein (`lauf.mjs` + Selbsttest) | 0 Nr. 2 (Wortlaut ‚Abbruch ab dem dritten roten Lauf‘) |
| B | **Grüne Ergebnisse wiederverwenden:** `los` merkt sich je Lauf das Ergebnis mit Prüfsumme (App, Fassung, Prüfdatei); ein neuer `los` prüft nur rote und nicht gestartete | ein Fehlversuch kostet 5–15 min statt 90–120 min | mittel (`lauf.mjs`, `veroeffentlichen.mjs`, Selbsttests) | 0 Nr. 2 (‚genau ein Prüflauf je Version‘) |
| C | Gleichzeitigkeit 3 statt 4 (heute schon genutzt) | stabiler, aber rund +33 % Zeit (≈ 2 h) | keiner (`--jobs 3`) | nein |
| D | Chromium und WebKit **gleichzeitig in zwei Containern** (zwei Cloud-Sitzungen oder GitHub Actions, APD-147 a) | Wandzeit etwa halbiert (≈ 45–60 min) | mittel bis groß, Ergebnisse zusammenführen | nein (0 Nr. 2 erlaubt parallele Sitzungen) |
| E | **Bean einmal prüfen** (APD-149/V-5, 0 Nr. 2 schon freigegeben): unveränderte Fassung → nur App-Prüfungen | bei reinen App-Versionen geschätzt unter die Hälfte; **diese** Version nicht (Fassung neu) | mittel (Zuordnung Prüfung ↔ Bean) | schon freigegeben |
| F | Feste Wartezeiten durch Warten auf einen Zustand ersetzen (APD-147/M-3) | schneller **und** weniger Wackler; Größe unbekannt, erst messen | groß (871 Stellen, mit Gegenproben) | nein |
| G | Browser je Prozess wiederverwenden (APD-147 e) | Startzeit je Lauf weg; Größe erst messen | mittel | nein |
| H | Größere Maschine (mehr Kerne) | weiß ich nicht – ich prüfe, ob die Umgebung das erlaubt | – | nein |
| I | Arbeitsweise: Lauf läuft unbeaufsichtigt, du wirst erst beim Ergebnis geweckt; größere Sammelversionen (weniger volle Läufe je Thema) | deine Wartezeit statt Rechenzeit | keiner | nein |

### 5. Empfehlung

1. **A zuerst** (kleinste Änderung, größte Wirkung nach den heutigen Zahlen), **dann B**: als nächste AppDesign-Version direkt nach dieser
   Veröffentlichung, vor APD-142 Schritt 3. Dafür APD-147 auf Priorität 1 heben.
2. Bis dahin `--jobs 3` für jeden `los` (C), dazu vor einem Neustart die roten Prüfungen **unter Last** gegen `main` vergleichen.
3. D, E, F, G danach nach Messung.

Für A und B sind neue Wortlaute in 0 Nr. 2 nötig. Die lege ich dir nach 0 Nr. 29 alt/neu vor, bevor etwas gebaut wird.

---

## Variante D genauer: Prüflauf auf mehrere Rechner verteilen

Stand 10.12.2026 · Lauf 4 läuft weiter: Chromium 0 rot, WebKit bisher 0 rot (`hig (Text 23)` diesmal grün).

### Grundidee

Heute läuft alles nacheinander auf **einem** Container mit 4 Kernen: erst die rund 100 Chromium-Läufe (≈ 186 min Browserzeit), dann
die rund 100 WebKit-Läufe (≈ 160–195 min). Mehr Gleichzeitigkeit auf diesem Rechner bringt nichts, weil die Kerne schon voll sind (APD-147, im Schnitt 3,9 von 4)
und WebKit unter Volllast wackelt. Schneller geht es nur mit **mehr Rechnern gleichzeitig**: jeder Rechner nimmt einen Teil der Liste.

| Aufteilung | Wandzeit (Schätzung) |
|---|---|
| heute: 1 Rechner, 4 gleichzeitig | ≈ 90 min (bei Wacklern länger) |
| heute: 1 Rechner, 3 gleichzeitig | ≈ 2 h |
| 2 Rechner (Chromium \| WebKit), je 3 gleichzeitig | ≈ 60–65 min |
| 4 Rechner (je Browser 2 Hälften), je 3 gleichzeitig | ≈ 30–35 min |
| 8 Rechner | ≈ 15–20 min (die längste Einzelprüfung, 7,6 min, setzt die Grenze) |

### Zwei Wege

### D1 – weitere Cloud-Sitzungen von Claude

- Ich starte mit `create_session` je Teil eine Sitzung in derselben Umgebung. Jede klont AppDesign und ReiseLogBuch, richtet Playwright ein und
  läuft ihren Teil. Das Ergebnis lädt sie als Datei auf einen Zweig hoch, ich sammle die Ergebnisse und starte dann das Veröffentlichen.
- **Vorteil:** ohne neue Technik, sofort möglich.
- **Nachteile:** Jede Sitzung braucht vorher rund 5 min Einrichtung. Jede ist ein Claude-Modell und verbraucht **deine Nutzungsgrenze**, die heute schon auf ‚Warnung‘ steht.
  Bricht eine Sitzung ab, muss ich sie fortsetzen. Ich muss alles von Hand zusammenführen, und das ist fehleranfällig.

### D2 – GitHub Actions (empfohlen)

- Ein Arbeitsablauf (`.github/workflows/pruefen.yml`) im Repo ReiseLogBuch: Bei Start (`los` stößt ihn über die GitHub-Schnittstelle an) holt er
  den Vorbereitungs-Zweig der App und den von AppDesign. Die Matrix teilt die Läufe auf 2–8 Rechner gleichzeitig auf (Browser × Teil). Am Ende steht je Teil ein
  Ergebnis mit Protokoll.
- `los` wartet auf das Gesamtergebnis (wie heute auf Pages): **grün** → veröffentlichen, **rot** → Abbruch mit den roten Läufen und Protokollen.
- **Kosten:** beide Repos sind **öffentlich** (gerade geprüft). Nach meinem Wissen sind Actions-Minuten für öffentliche Repos frei, und die Rechner haben
  4 Kerne. Das prüfe ich vor dem Bau.
- **Vorteile:** Es braucht keine Claude-Sitzung und keine Nutzungsgrenze. Es läuft weiter, auch wenn mein Container neu startet. Geprüft wird genau der hochgeladene Stand, der
  veröffentlicht wird. Später ist auch ein Teil auf macOS möglich (WebKit näher an Safari, APD-147 b).
- **Nachteile:** Einmaliger Bau (Arbeitsablauf, `lauf.mjs` mit Teil-Auswahl `--teil k/n`, `los` mit Warten auf Actions, Selbsttests).
  **Unklar:** ob das Hochladen einer Datei unter `.github/workflows/` aus der Cloud erlaubt ist. Das braucht eine eigene Berechtigung der GitHub-App,
  ich prüfe es vorher. Notfalls legst du die eine Datei einmal selbst an.
- **Wackler gibt es dort auch** (WebKit unter Linux ist derselbe). A (rote Läufe sofort allein wiederholen) braucht es also weiterhin. B
  (grüne Ergebnisse wiederverwenden) wird weniger wichtig, wenn ein Lauf nur 30 min dauert.

### Was sich an den Regeln ändert

- 0 Nr. 2 ‚Prüfen parallel und sparsam‘: Ort des Prüflaufs (GitHub Actions statt Container), Aufteilung. 0 Nr. 9 (`los` wartet auf Actions).
  AppDesign-`CLAUDE.md` (Abschnitt Veröffentlichen). Wortlaut alt/neu nach 0 Nr. 29 vor dem Bau.

### Vorschlag für die Reihenfolge

1. Diese Veröffentlichung fertig machen (Lauf 4).
2. **A** (klein, sofort spürbar).
3. **D2** mit 4 Rechnern: Ziel ≈ 30–35 min je vollem Lauf. Vorher die zwei offenen Punkte prüfen (Rechnergröße, Berechtigung für `.github/workflows/`).
4. **B** nur, wenn nach D2 noch nötig.

---

## Last, mehrere Browser gleichzeitig, Token – neu abgewogen

Stand 10.12.2026, 10:30 UTC · Lauf 4: Chromium 0 rot, WebKit bisher 11 Läufe, 0 rot.
Prioritäten: **1. Qualitätssicherung · 2. Token sparen · 3. Geschwindigkeit.**

### 1. Was ‚unter Last‘ heißt

Der Container hat 4 Kerne. Im vollen Lauf startet `lauf.mjs` bis zu 4 Prüfungen **gleichzeitig**, jede mit einem eigenen Browser
(z. B. vier WebKit-Fenster mit vier verschiedenen Prüfungen). Dann sind alle Kerne voll. Jeder Browser bekommt weniger Rechenzeit, und
Animationen, Größenänderungen beim Drehen und das Schließen der Tastatur laufen langsamer ab. Eine Prüfung misst dann womöglich, bevor
die Bewegung fertig ist, zum Beispiel ‚Menü im Aufgehen gemessen‘. **‚Unter Last nachprüfen‘** heißt: dieselbe Enge absichtlich herstellen (4 gleichzeitig),
um zu sehen, ob eine Prüfung **nur deswegen** rot wird. So habe ich heute gezeigt, dass `hig (Text 23)` auch beim veröffentlichten 3.63.0 rot wird.

### 2. Warum mehrere gleichzeitig

- Chromium und WebKit laufen **nie gleichzeitig**, sondern nacheinander. Gleichzeitig laufen mehrere Prüfungen **im selben Browser**.
- Grund ist nur die Zeit: Einzeln nacheinander dauerte der volle Lauf 344–380 min Browserzeit, also **rund 6 h**. So steht es seit 4.16.1 in `lauf.mjs`:
  ‚so viele wie Kerne‘ (APD-10; mit 2 × Kernen wackelte WebKit).
- **Für die Qualität ist das ein Nachteil:** Volllast erzeugt Fehlalarme. Ein Fehlalarm ist kein Fehler der App, kostet aber jedes Mal einen
  ganzen Lauf. Nach Priorität 1 ist **weniger Gleichzeitigkeit** richtig (heute 3 statt 4: 5 von 5 grün statt 6 von 6 rot).

### 3. Kostet ‚schneller‘ mehr Token?

**Token verbrauche nur ich**, bei jedem eigenen Schritt. Ein laufender Prüflauf kostet **fast keine Token**, solange ich warte: Ich werde erst am Ende geweckt.
Teuer ist jeder Schritt **mit großem Kontext**. Bei rund 190.000 Kontext liest jeder Schritt das Ganze neu (laut `messung.mjs` z. B. 5,4 Mio.
Token aus dem Zwischenspeicher für eine Antwort). Daraus folgt:

- **Ein langer, grüner Lauf ist billig.** Ein **roter** Lauf ist teuer: Auswertung, Einzelprüfungen und Neustart brauchen viele Schritte.
- Was **Fehlalarme verhindert**, spart Token **und** Zeit und dient der Qualität.
- Was **mehr Claude-Sitzungen** braucht, kostet viele Token (jede Sitzung hat ihren eigenen Kontext).

### 4. Varianten nach den drei Prioritäten

| Variante | 1. Qualität | 2. Token | 3. Zeit | Urteil |
|---|---|---|---|---|
| C – 3 statt 4 gleichzeitig als Standard | **besser** (weniger Fehlalarme) | spart (weniger rote Läufe) | ≈ +33 % je Lauf, aber weniger Wiederholungen | **sofort** |
| A – rote Läufe sofort allein wiederholen | gleich, **wenn** ‚allein grün‘ als Wackler gemeldet wird und bei jedem Auftreten ins Backlog kommt; Gefahr: ein seltener echter Fehler wird übersehen | spart deutlich | spart deutlich | **ja**, mit Meldepflicht |
| B – grüne Ergebnisse wiederverwenden | gleich, **wenn** die Prüfsumme alle Eingaben erfasst (App, Fassung, Prüfdateien, Browser); Gegenprobe nötig | spart | spart | **ja**, nach A |
| D2 – GitHub Actions, mehrere Rechner | gleich; neue Rechner können neue Wackler bringen | **einmalig teuer** (Bau mit Hilfsagent), danach neutral | spart stark | **später**, nur wenn Zeit dann noch stört |
| D1 – mehrere Claude-Sitzungen | gleich | **teuer bei jedem Lauf** | spart | **nein** |
| F – feste Wartezeiten durch Warten auf einen Zustand ersetzen | **besser** (Hauptursache der Wackler) | einmalig teuer (871 Stellen) | spart | später, schrittweise bei den Wacklern |

### 5. Neue Empfehlung (statt ‚A → D2 → B‘)

1. **Sofort:** jeder `los` mit 3 gleichzeitig (C). Geht ohne Bau.
2. **Nächste AppDesign-Version:** A mit Meldepflicht, dann B. Beide mit Selbsttest und Gegenprobe.
3. **D2 zurückstellen.** Erst messen, wie oft nach A und B noch gewartet wird.
4. Wackler gezielt beheben (F, nur die gemeldeten Prüfungen). Das dient der Qualität und spart auf Dauer.
5. **Token in meiner Arbeit:** weniger Zwischenschritte, früher übergeben (kleiner Kontext), während langer Läufe still warten.

Die drei Prioritäten stehen noch nicht in der Zusammenarbeit. Den Wortlaut dafür würde ich in der nächsten Sitzung nach 0 Nr. 29 vorlegen.

---

## Messen mit Zeitversetzung? – ‚Menü im Aufgehen gemessen‘

**Gewollt ist das nicht.** Es ist ein Fehler der Prüfung, im Backlog als **APD-157** (Priorität 2, ‚Wackler: Menü im Aufgehen gemessen‘).

### Warum eine feste Zeitversetzung nicht reicht

- Die Prüfungen arbeiten heute schon so: nach dem Antippen eine **feste Wartezeit** (`waitForTimeout`, 871 Stellen), dann messen.
- Bei freien Kernen reicht die Zeit, unter Last ist die Animation langsamer, und die Wartezeit ist dann zu kurz. Genau daher kommt der Fehlalarm.
- Eine **längere** feste Zeit macht **jeden** Lauf langsamer und kann bei noch mehr Last trotzdem zu kurz sein.

### Besser: auf den Zustand warten statt auf die Uhr

- Vor dem Messen warten, bis die Bewegung **wirklich fertig** ist: Das Menü hat keine laufende Animation mehr, und seine Größe ist über
  zwei Bilder gleich. Dazu kommt eine Obergrenze (z. B. 3 s). Bewegt es sich danach noch, ist das ein echter Fehler und wird rot.
- **Wirkung:** kein Fehlalarm unter Last, und bei freien Kernen sogar schneller (man wartet nur so lange wie nötig).
- **Qualität bleibt:** Prüfungen, die gerade das **Springen oder Zittern während** der Bewegung suchen (z. B. ‚Fenster springt nach dem Schließen
  der Tastatur‘), messen weiter absichtlich **während** der Bewegung. Umgestellt werden nur Prüfungen, die den **Endzustand** messen.
- **Gegenprobe:** Mit einem absichtlich falschen Menümaß muss die Prüfung weiter rot werden.

### Einordnung

- Das ist Variante **F** (feste Wartezeiten ersetzen), zuerst nur an den gemeldeten Wacklern: `ablauf-markierung-menues` (APD-157), `hig (Text 23)`,
  `ablauf-blatt (iPhone)`, `ablauf-drehen-iphone`.
- Nach deinen Prioritäten passt das gut: Es verbessert die Qualität (weniger Fehlalarme), spart Token (weniger rote Läufe) und geht schneller.
- Damit ist A (rote Läufe allein wiederholen) als Sicherheitsnetz weiter sinnvoll, aber seltener nötig.

---

## Warum ich das Muster nicht selbst erkannt habe

### Ursachen (ehrlich)

1. **Rezept statt Muster:** Die Übergabe aus 0030 lautete ‚rote Prüfungen einzeln wiederholen, dann `los`‘. Das habe ich abgearbeitet, ohne über **alle**
   Läufe zu schauen. Das Muster war schon nach Lauf 2 sichtbar: in jedem Lauf genau 3 rote, jedes Mal andere, alle mit Bewegung oder Zeit
   (Drehen, Tastatur, Menü), meist in WebKit, und allein immer grün.
2. **Falsch gedeutet:** ‚Allein grün‘ habe ich als ‚Wackler, also unbedenklich‘ gelesen. Richtig wäre gewesen: ‚Allein grün, im Lauf rot, also liegt es an der Last‘. Das ist
   eine Ursache, die jeden weiteren Lauf wieder trifft.
3. **Werkzeug nicht durchdacht:** `lauf.mjs` bricht ab dem 3. roten Lauf ab und prüft dann **keinen** roten Lauf mehr allein. Bei rund 200 Läufen und einigen
   Wacklern je Lauf wird ein grüner Lauf so unwahrscheinlich. Ich habe das Werkzeug genutzt, statt seine Wirkung zu prüfen.
4. **Ziel verengt:** Ich habe nur auf ‚veröffentlichen‘ hingearbeitet und weder Kosten (Token, Zeit) noch Qualität des Prüfsignals abgewogen.

### Was künftig verhindert, dass das wieder passiert

- W-1 (Prioritäten, Wirkung auf alle drei nennen), W-2 (höchstens Kerne − 1 gleichzeitig) und W-3 (Warten auf den Zustand) sind schon genehmigt.
- **Vorschlag W-4 – neu in 0 Nr. 2, nach ‚… Gegenprobe `--gegenprobe`).‘:**

  **Alt:** –

  **Neu:**
  > **Kein blinder Neustart:** Ist der Prüflauf einer Version zum zweiten Mal rot, startet Claude ihn nicht neu, bevor die Ursache geklärt ist: Muster über
  > alle Läufe (welche Prüfungen, Browser, Art), jede rote Prüfung allein **und** unter Last gegen `main`. Ergebnis und Vorschlag kommen vorher in einer
  > Datei und im Fenster. Prüfung: Selbstkontrolle.

---

## Ist das jetzt sichergestellt? – Teilweise

### Was schon gilt

- **Regeln nur mit deiner Genehmigung** (0 Nr. 29): Ich ändere oder ergänze keine Regel ohne dein ‚Ja‘ zum Wortlaut. Das ist fest.
- **W-4 ‚Kein blinder Neustart‘:** Nach dem zweiten roten Lauf muss ich zuerst die Ursache klären und dir vorlegen.
- **W-1 Prioritäten:** Jeder Vorschlag muss seine Wirkung auf Qualität, Token und Zeit nennen.

### Was fehlt

1. **Eine Pflicht, Fehlverhalten der Prüfungen selbst zu erkennen.** Bisher gibt es sie nur für Rückmeldungen vom Gerät (0 Nr. 1 ‚nicht ok‘). Für Fehlalarme,
   Lücken oder Werkzeuge, die ohne Aussage abbrechen, steht nichts da.
2. **Eine echte Prüfung statt Selbstkontrolle:** W-1 bis W-4 sind ‚Selbstkontrolle‘. Sie wirken nur, wenn ich sie anwende, und heute habe ich genau das nicht
   getan. Sicher wird es erst, wenn ein Werkzeug es erzwingt.

### Vorschlag

**W-5 – neu in 0 Nr. 1, nach W-3:**

**Alt:** –

**Neu:**
> **Fehlverhalten der Prüfungen:** Zeigt eine Prüfung oder ein Werkzeug Fehlalarme, Lücken oder einen Abbruch ohne Aussage, sucht Claude von selbst die Ursache,
> nennt sie im nächsten Bericht und schlägt die Behebung vor: als Korrektur mit Bau-Frage (Nr. 8, 21), als Backlog-Punkt (Nr. 24) oder als Regel (Nr. 29).
> Prüfung: Selbstkontrolle; Neustart nach rotem Lauf `veroeffentlichen.mjs` (W-4).

**Technische Absicherung (mit F bauen):** `los` merkt sich rote Läufe je Version. Ein **dritter** Start derselben Version nach zwei roten Läufen bricht ab, solange
die Ursachen-Datei `arbeit/<Thema> <Chatnummer> Ursache Prüflauf.md` fehlt. Mit Selbsttest. Damit wird W-4 von der Selbstkontrolle zur Prüfung.
- **Qualität:** besser (kein Neustart ohne Analyse) · **Token:** spart (keine vergeblichen Läufe) · **Zeit:** spart.

---

## Ist es schon fest im Regelwerk? – Nein, noch nicht

Stand 10.12.2026

### Was heute festgehalten ist

- **W-1 bis W-3:** Der Wortlaut ist genehmigt, steht aber **noch nicht** in der Zusammenarbeit. Er liegt nur in
  `/tmp/claude-0/s/553442387441/scratchpad/APD-147 0031 Wortlaut Regeln.md`, also nicht auf GitHub.
- **Die weiteren Maßnahmen** (F, A, B, E, G, D2, D1 verworfen): bisher nur in dieser Sitzung, noch nicht im Backlog.

### Warum noch nicht

- Die Zusammenarbeit ändert sich nur mit einer neuen AppDesign-Version. Eine schon veröffentlichte Fassung darf nicht mehr geändert werden (AppDesign-`CLAUDE.md`).
- Gerade prüft `los` den Zweig `vorbereitung-5.6.0` und veröffentlicht ihn anschließend. Ein Commit auf diesen Zweig oder auf `main` würde den Lauf
  ungültig machen oder das Veröffentlichen stören.

### Plan

1. **Direkt nach dem Ende von Lauf 4**, noch in dieser Sitzung, auf `main` (sicher auf GitHub):
   - `arbeit/APD-147 0031 Wortlaut Regeln.md` (W-1 bis W-3 genehmigt) und die Aufstellung der Maßnahmen ablegen.
   - **Backlog:** APD-157 um F ergänzen (Warten auf den Zustand an den vier Wacklern, Reihenfolge 1). APD-147 um die Entscheidungen ergänzen:
     Reihenfolge F → A → B → E/G → D2, D1 verworfen, `--jobs 3`. Dazu die Priorität von APD-147 – eine neue Priorität frage ich dich vorher (0 Nr. 24).
   - In die **Übergabe** als ersten Schritt.
2. **Regeltext:** mit der nächsten AppDesign-Version eintragen. Meine Empfehlung: zusammen mit F (5.7.0), weil F ohnehin Prüfungen ändert und einen
   vollen Lauf braucht. Eine eigene Version nur für den Text bräuchte nach der AppDesign-`CLAUDE.md` ohne App ebenfalls einen vollen Probe-Lauf
   (Vermutung, ich prüfe es vorher). Das hieße einen vollen Lauf mehr, also mehr Token und mehr Zeit.
