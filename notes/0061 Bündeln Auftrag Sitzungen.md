# Drei Bau-Sitzungen gleichzeitig – gemeinsamer Auftrag (Sitzung AppDesign 0061)

**Stand 22.12.2026**

## Entscheidung

Der Nutzer hat am 22.12.2026 im Fenster ‚Mehr Themen zugleich‘ a) gewählt: „Ja a) aber ausnahmsweise wegen der Dringlichkeit“. Drei eigene Sitzungen bauen gleichzeitig,
die offenen Themen kommen in 4 statt 8 Versionen. **Das ist eine einmalige Ausnahme**, keine neue Regel. Für diese Versionen ersetzt sie die Entscheidungen 11 a (Stufe 3 in
zwei Versionen) und 13 a (`field` in eigener Version) aus `arbeit/0060 Entscheidungen Vorarbeit.md`.

| Version | Inhalt | Sitzung | Zweig (in beiden Repos gleich) |
|---|---|---|---|
| 5.17.0 | Bean `quicklook`, Prüfstufe ‚Werkzeug‘ | 0061, Hilfsagent 1 | `vorbereitung-5.17.0`, `vorbereitung-3.74.0` |
| 5.18.0 | Stufe 3: `navigationbar` mit APD-136 Paket 1, danach `splitview` mit APD-156 | AppDesign 0062 | `bau-0062-stufe3` |
| 5.18.0 | Grund-Bean `field` (APD-136 Paket 2), dazu APD-166 (Treffer in der Liste der Vorlage, entschieden 21.12.2026) | AppDesign 0063 | `bau-0063-field` |
| 5.19.0 | Stufe 4: `decimal`, `datepicker`, `dateformatter`, `textview` | AppDesign 0063 | `bau-0063-stufe4` (aus `bau-0063-field`) |
| 5.19.0 | Stufe 5: `emojibar`, Hinweisleiste in `notice` | AppDesign 0064 | `bau-0064-stufe5` |
| 5.20.0 | APD-136 Paket 4, danach Paket 3 `scrollview` | AppDesign 0064 | `bau-0064-pakete` (aus `bau-0064-stufe5`) |

## Freigegeben und nicht freigegeben

- **Freigegeben:** bauen und prüfen auf den genannten Zweigen, diese Zweige hochladen.
- **Entschieden (22.12.2026, alle Empfehlungen, `arbeit/0061 Entscheidungen Vorarbeit.md`):** Wortlaut aus `arbeit/0061 Wortlaut gesammelt.md`; APD-155 a (Zurückwischen vom
  linken Rand, 24 px) baut 0062 mit `splitview`; ein getippter Punkt gilt als Komma, baut 0063 mit `decimal`; APD-166 baut 0063 mit `field`.
- **Nicht freigegeben:** `main`, `veroeffentlichen.mjs los`, andere Zweige, Pull Requests. Veröffentlichen und das Einsetzen des Wortlauts in die Richtlinien macht nur die
  Hauptsitzung 0061. Muss eine Schnittstelle beim Bau von der Bau-Vorlage abweichen, 0061 mit Grund melden.

## Einrichten

1. AppDesign von `origin/vorbereitung-5.17.0`, ReiseLogBuch von `origin/vorbereitung-3.74.0` abzweigen (`add_repo` mit Zugriff push, Ablauf und Prüfumgebung nach `CLAUDE.md`).
   Dieser Stand enthält `quicklook` schon, seine Prüfungen werden noch angepasst. Hängt eine rote Prüfung nur daran, notieren und weiterbauen.
2. Bau-Vorlagen liegen auf `origin/vorarbeit-prio1` in `arbeit/`. Lesen mit `git show 'origin/vorarbeit-prio1:arbeit/<Datei>'`, nicht zusammenführen.
3. Zeilennummern in den Vorlagen gelten für 5.16.1, vor dem Bau neu nachsehen.

## Damit das Zusammenführen gelingt

- **Nicht anfassen:** Versionsnummern, `fassung/`, `CHANGELOG.md`, `BACKLOG.md`, `UEBERGABE.md`, alle Versionsgeschichten und Richtlinien. Texte dafür kommen in
  `arbeit/<Thema> <Chatnummer> Textentwurf.md`.
- **Prüfen gegen `v5/`:** Die App lädt eine Fassung. Für Prüfungen beide Repos in einen Wegwerfordner kopieren und dort `v5/` über die Fassung legen, die die App lädt. Diese Kopie
  wird nie committet, die Fassungen auf dem Zweig bleiben unverändert.
- **Kleine Schritte:** je Bean ein eigener Commit. Keine Umformatierung, kein Aufräumen außerhalb des Auftrags, neue Prüfungen als eigene Funktionen.
- **Fremde Teile:** Was eine andere Sitzung baut (Tabelle oben), nicht ändern. Ist es doch nötig, 0061 fragen.

## Prüfen

- Neue Prüfungen zuerst rot sehen, dann bauen, danach grün in Chromium und WebKit (Vorprüfungen ‚a) voll‘ der Bau-Vorlage). `doku-regeln` läuft vor jedem Hochladen; die bekannte
  Meldung, dass `v5/` von der Fassung abweicht, ist bis zum Zusammenführen in Ordnung.
- Ist ein Zweig fertig, einmal der volle Prüflauf `node tests/alle.mjs` in der Wegwerfkopie, im Hintergrund.
- Nie eine Prüfung abschalten oder lockern, damit sie grün wird.
- Selbst gefundene Fehler: Regel aus `arbeit/0061 Fehler selbst beheben und Tempo.md`. Nie selbst veröffentlichen, sondern 0061 melden, bei Datenverlust sofort.

## Melden

- **Fragen an den Nutzer** stellt nur die Hauptsitzung. Die Bau-Sitzung schickt sie ihr mit Vorschlag (`send_message`, `@parent`) und baut inzwischen mit dem Vorschlag weiter.
- **Fertig oder blockiert:** eine kurze Nachricht an `@parent`: Zweig und Commit in beiden Repos, Prüfungen mit Ergebnis, was nicht geprüft ist, offene Fragen, selbst gefundene Fehler.
- **Stand** nach jedem größeren Schritt in `arbeit/<Thema> <Chatnummer> Stand.md` auf dem eigenen Zweig hochladen, damit nach einem Abbruch nichts verloren geht.
- Keine weiteren Sitzungen oder Hilfsagenten starten.
