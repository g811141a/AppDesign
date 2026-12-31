# AppDesign 5.17.0 mit Reiselogbuch 3.74.0 – Textentwurf (Hilfsagent, Sitzung AppDesign 0061)

Abschnitte 1 bis 3 sind eingesetzt (Hilfsagent, 22.12.2026), Abschnitt 4 setzt die Hauptsitzung ein. Prüfungen und Ergebnisse stehen in
`arbeit/APD-149 0061 Stand Hilfsagenten.md`.

## 1. AppDesign `CHANGELOG.md` (über 5.16.1)

```
## 5.17.0 – 22.12.2026

AppDesign 5.17.0 · Designrichtlinie allgemein 5.17.0 · Zusammenarbeit allgemein 3.30.0 · Reiselogbuch 3.74.0 (Fassung 5.17.0)

Bau-Frage mit Ja, Prüflauf voll, Vorprüfungen voll (Nutzer 22.12.2026, Sitzung AppDesign 0061, im Fenster ‚Alle Empfehlungen‘ – `arbeit/0060 Entscheidungen Vorarbeit.md`). Gebaut von einem
Hilfsagenten (`arbeit/APD-149 0061 Stand Hilfsagenten.md`). Usertest: P-146 im Reiselogbuch.

**APD-149 Stufe 2 – neue AD-Bean `quicklook` für die Ausgabe**

- **`v5/ui.js`:** `AD.createQuicklook({ item, commands, prefix, orientation, pageWidth, backup })` hat den ganzen Ablauf einer Ausgabe: Vorschau, HTML über das Teilen-Menü, PDF über das
  Drucken-Menü, Meldung und Erinnerung ans Backup. Die App gibt nur Inhalt und Dateinamen und hört auf `complete`. Bis 5.16.1 stand der Ablauf dreimal im Code (Reiselogbuch,
  Abgleichbericht, verkürzt in der Vorlage). Vorlage: `arbeit/APD-149 Stufe 2 0057 Entscheidungsvorlage.md`, Möglichkeit a.
- **Seitenlage:** Ein PDF ist hoch, wenn die App nichts anderes sagt. Das Reiselogbuch druckt quer, weil seine Tagestabelle breiter ist als eine Seite im Hochformat (Designrichtlinie 10).
- **Abgleichbericht:** nutzt die Bean. Damit räumt er auch dann auf, wenn das Drucken-Menü nicht aufgeht (App vom Home-Bildschirm mit iOS 27). Bis 5.16.1 blieb der Dateiname als
  Seitentitel stehen. Durchgerutscht, weil die Prüfung das Drucken zwar überging, danach aber nicht nach Titel und Druckbereich fragte.
- **Vorschau am iPhone im Querformat:** Ganz nach rechts gewischt endet die Tabelle jetzt vor der Aussparung (R-1.7). Vorher lag der Rand darunter. Durchgerutscht, weil keine Prüfung die
  Vorschau bis zum rechten Ende wischte.
- **`vorlage/index.html`:** Vorschau, HTML und PDF über die Bean statt nur HTML. **`katalog/quicklook.js`:** Vorführung hoch und quer.
- **Prüfungen:** `bean-katalog` APD-149/S-35 bis APD-149/S-43 mit der Gegenprobe `katalog:aufraeumen`; `checkPreview` mit der Aussparung, `checkPrint` mit dem Seitenmaß; im Reiselogbuch
  APD-149/T-18 bis APD-149/T-22.
- AD-Bean: `quicklook` (neu; Liste in Designrichtlinie 15)

**APD-147 – Prüfstufe ‚Werkzeug‘**

- **Wofür:** Ändert eine Version nur Werkzeuge, Prüfungen oder Texte in AppDesign, laufen nicht mehr alle Prüfungen, sondern die Grundprüfungen, die Selbsttests und die Prüfungen, deren
  Prüfdatei oder geladenes Modul sich geändert hat. Die Version danach läuft wieder voll.
- **`werkzeug/pruefstufe.mjs`, `werkzeug/veroeffentlichen.mjs`:** `stufe` schlägt Text, Werkzeug oder voll vor und nennt den Grund. `los --stufe werkzeug` läuft nur, wenn das Skript die Stufe
  bestätigt, sonst bricht es vor dem Prüflauf ab. Vorlage: `arbeit/APD-147 0059 Entscheidungsvorlage.md`.
- **Prüfungen:** Selbsttest des Veröffentlichungs-Skripts APD-147/T-35 bis APD-147/T-41 mit Gegenprobe.
- **Zusammenarbeit 3.30.0:** 0 Nr. 2 mit drei Stufen, ‚Eine Bean wird einmal geprüft‘ entfällt; 0 Nr. 21 mit der Stufe Werkzeug und der Ausnahme für selbst gefundene Fehler
  (`arbeit/0061 Fehler selbst beheben und Tempo.md`).
- AD-Bean: keine, weil nur Werkzeuge und Regeln der Zusammenarbeit.
```

## 2. Reiselogbuch `CHANGELOG.md` (über 3.73.1)

```
## 3.74.0 – 22.12.2026

Reiselogbuch 3.74.0 · AppDesign 5.17.0 (Designrichtlinie allgemein 5.17.0) · Designrichtlinie Reiselogbuch 3.74.0 · Zusammenarbeit allgemein 3.30.0

Vorschau, Teilen und PDF kommen jetzt aus AppDesign (Bau-Frage mit Ja, Prüflauf voll, Vorprüfungen voll, 22.12.2026, Sitzung AppDesign 0061, im Fenster – AppDesign `arbeit/0060 Entscheidungen
Vorarbeit.md`):

- **Ausgabe über die AD-Bean `quicklook` (AppDesign APD-149 Stufe 2):** Vorschau, HTML, PDF, die Meldung danach und die Erinnerung ans Backup arbeiten wie bisher, der eigene Code der App
  dafür entfällt. Die App gibt nur noch Inhalt und Dateinamen und zählt die Ausgaben. Das PDF bleibt quer.
- **Vorschau am iPhone im Querformat:** Wischst du ganz nach rechts, endet die Tabelle jetzt vor der Aussparung. Vorher lag ihr Rand darunter.
- **Abgleichbericht als PDF:** Geht das Drucken-Menü nicht auf (App vom Home-Bildschirm mit iOS 27), heißt die App danach wieder ‚Reiselogbuch‘. Vorher blieb der Name des Berichts als Titel stehen.
- **Prüfungen:** `ablauf-p120`, `ablauf-markierung-menues`, `ablauf-abgleich`, `regeln-ablauf` und `schnittstelle-regeln` (AppDesign APD-149/T-18 bis APD-149/T-22).
- **Fassung 5.16.1 → 5.17.0:** `index.html`, `sw.js` und alle Prüfdateien laden `../AppDesign/fassung/5.17.0/`, `AD_NEEDED` = 5.17.0.

Testfälle P-146 (Schritt für Schritt, Zusammenarbeit allgemein 3.30.0). Link der App: https://g811141a.github.io/ReiseLogBuch/ – bitte in der **App vom Home-Bildschirm**,
zuerst die App ganz schließen und neu öffnen. Nur P-146/2 läuft in Safari.

**P-146/0 – Version prüfen**
1. Auf iPhone und iPad die App ganz schließen (vom unteren Rand nach oben wischen und wegschieben) und mit Netz neu öffnen; steht danach noch die alte Version da,
   die App noch einmal ganz schließen und neu öffnen.
2. In der Startliste (iPhone) bzw. Seitenleiste (iPad) ‚Reiselogbücher‘ oben auf ‚…‘ (Mehr) tippen.
3. Erwartet auf beiden Geräten: unten grau ‚Reiselogbuch · Version 3.74.0 · erstellt am … · AppDesign 5.17.0‘ und kein Fenster ‚Neue Version wird geladen‘. Automatisch geprüft in
   `version-regeln`.

**P-146/1 – Aus der Vorschau teilen**
1. Am iPad im Querformat, hell, ein Reiselogbuch öffnen, oben auf ‚Teilen‘ und dann auf ‚Vorschau‘ tippen.
2. Im Fenster ‚Vorschau‘ oben rechts auf ‚Teilen‘ tippen, ‚In Dateien sichern‘ wählen und sichern.
3. Erwartet: Die Meldung ‚Ausgabe V…‘ mit dem Dateinamen steht über der Vorschau, und ‚Teilen‘ in der Vorschau ist getönt.
4. Die Meldung mit ✕ schließen. Erwartet: Die Vorschau ist noch offen, und ‚Teilen‘ ist nicht mehr getönt. Automatisch geprüft in `ablauf-markierung-menues`.

**P-146/2 – PDF quer**
1. Am iPad im Querformat, hell, https://g811141a.github.io/ReiseLogBuch/ in **Safari** öffnen (in der App vom Home-Bildschirm öffnet iOS 27 das Drucken-Menü nicht). In Safari liegen eigene
   Daten: Ist die Liste leer, in ‚…‘ (Mehr) ‚Backup laden‘ wählen oder ein Reiselogbuch anlegen.
2. Ein Reiselogbuch öffnen, oben auf ‚Teilen‘ und dann auf ‚PDF‘ tippen. Das Drucken-Menü öffnet sich.
3. Erwartet: Die Seiten in der Druckvorschau sind quer, und die Tabelle passt in die Breite. Automatisch geprüft in `regeln-ablauf`.

**P-146/3 – Vorschau ganz nach rechts wischen**
1. Am iPhone im Querformat, hell, die Aussparung rechts, ein Reiselogbuch öffnen.
2. Oben auf ‚Teilen‘ und dann auf ‚Vorschau‘ tippen.
3. Die Tabelle ganz nach rechts wischen.
4. Erwartet: Der rechte Rand der Tabelle ist ganz zu sehen und liegt nicht unter der Aussparung. Automatisch geprüft in `regeln-ablauf`.

**P-146/4 – Abgleichbericht teilen**
1. Am iPad ein Backup erstellen und in iCloud Drive sichern.
2. Am iPhone im Hochformat, hell, in der Startliste ‚…‘ (Mehr) › ‚Backup laden‘ wählen, die Datei antippen und ‚Abgleichen‘ wählen.
3. In der Meldung auf ‚Abgleichbericht anzeigen‘ tippen. Steht die Zeile nicht da, hat der Abgleich nichts geändert: am iPad einen Tag ändern und bei 1 beginnen.
4. Im Fenster ‚Abgleichbericht‘ oben rechts auf ‚Teilen‘ tippen und das Teilen-Menü wieder schließen.
5. Erwartet: Die Meldung ‚Teilen-Menü abgebrochen‘ mit dem Dateinamen; ‚Teilen‘ bleibt getönt, bis du sie schließt. Automatisch geprüft in `ablauf-abgleich`.
```

## 3. Backlog

**AppDesign `BACKLOG.md`, Teil ‚Erledigt‘ (oben):**

```
| APD-149 (Stufe 2), APD-142 (Schritt 5) | **Neue AD-Bean `quicklook`:** Vorschau, HTML, PDF, Meldung und Backup-Erinnerung der Ausgabe (`AD.createQuicklook({ item, commands, prefix, orientation, pageWidth, backup })`, `preview`, `share`, `print`, Ereignis `complete`); Reiselogbuch, Vorlage und Abgleichbericht nutzen sie, eigener Code entfällt; PDF hoch als Standard, Reiselogbuch quer; zwei Fehler behoben (Abgleichbericht räumte nach übergangenem Drucken nicht auf, Vorschau am iPhone quer unter der Aussparung); Prüfungen APD-149/S-35 bis APD-149/S-43, APD-149/T-18 bis APD-149/T-22, Gegenprobe `katalog:aufraeumen`; Usertest P-146 im Reiselogbuch | 5.17.0 | 22.12.2026 |
| APD-147 (Prüfstufe Werkzeug) | **Prüfstufe ‚Werkzeug‘:** `stufe` und `los --stufe werkzeug`, wenn nur Werkzeuge, Prüfungen oder Texte in AppDesign anders sind; Selbsttests APD-147/T-35 bis APD-147/T-41 mit Gegenprobe; Zusammenarbeit 3.30.0 (0 Nr. 2, 0 Nr. 21) | 5.17.0 | 22.12.2026 |
```

In den offenen Zeilen APD-149, APD-147 und APD-142 den erledigten Teil nennen (‚Stufe 2 erledigt mit 5.17.0‘, ‚Prüfstufe Werkzeug erledigt mit 5.17.0‘, ‚Schritt 5 erledigt mit 5.17.0‘) und die
Zeile ‚2 Punkte bereit …‘ anpassen.

**Reiselogbuch `BACKLOG.md`, Teil ‚Usertests‘:**

```
| P-146 | 1 | **Usertest Reiselogbuch 3.74.0 / AppDesign 5.17.0** – P-146/0 ‚Version prüfen‘ (App 3.74.0, AppDesign 5.17.0) auf iPad und iPhone, P-146/1 ‚Aus der Vorschau teilen‘ (iPad), P-146/2 ‚PDF quer‘ (iPad, Safari), P-146/3 ‚Vorschau ganz nach rechts wischen‘ (iPhone), P-146/4 ‚Abgleichbericht teilen‘ (iPad und iPhone); Schritte im CHANGELOG 3.74.0 | offen |
```

## 4. AppDesign-`CLAUDE.md` 2.20.0 (vom Hilfsagenten nicht geändert)

- Kopf: `**Version 2.20.0** · Stand 22.12.2026`
- Abschnitt ‚Technisch‘, Punkt ‚Prüfungen‘: ‚– Stufe Text oder voll (Zusammenarbeit 0 Nr. 2)‘ → ‚– Stufe Text, Werkzeug oder voll (Zusammenarbeit 0 Nr. 2)‘
- Abschnitt ‚Veröffentlichen‘: `los --app reiselogbuch [--stufe text]` → `los --app reiselogbuch [--stufe text | werkzeug]`
- Abschnitt ‚Veröffentlichen‘: ‚`--stufe text` nur, wenn das Skript sie bestätigt‘ → ‚`--stufe text` bzw. `--stufe werkzeug` nur, wenn das Skript sie bestätigt‘
- `CHANGELOG.md` 5.17.0, Punkt ‚Zusammenarbeit 3.30.0‘: am Ende ‚ `CLAUDE.md` 2.20.0.‘ ergänzen
- Zeile in `CLAUDE Versionsgeschichte.md`:

```
| 2.20.0 | 22.12.2026 | APD-147: Prüfstufe Werkzeug – ‚Stufe Text, Werkzeug oder voll‘, `los --stufe werkzeug` (AppDesign 5.17.0; Wortlaut freigegeben 22.12.2026, Sitzung AppDesign 0061, im Fenster – `arbeit/APD-147 0059 Entscheidungsvorlage.md`) |
```

## 5. Erst nach dem Usertest

Reiselogbuch `PROMPT.md` Abschnitt 10 (Wortlaut in der Vorlage, Entscheidung 8) – im Bau nicht geändert.
