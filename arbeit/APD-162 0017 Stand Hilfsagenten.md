# APD-162 – Stand Hilfsagent (Sitzung AppDesign 0017)

**04.12.2026** · Zweig `vorbereitung-5.2.0` · nach 0 Nr. 30

## Erledigt

- A1 `werkzeug/veroeffentlichen.mjs`: Probe-Prüflauf in `los()` (neu `probeDir`, `removeProbe`, `createProbe`, `runAllTests`, Handwerkzeug-Befehl
  `probe [--app name] [--loeschen]`); README-Ersetzungen aus `vorbereiten` als `readmeRow`, `readmeFassungPairs`, `ownGuidePair` gemeinsam genutzt.
  Kopfkommentar und Aufrufzeile ergänzt.
- **Abweichung von der Testfall-Liste (belegt mit der Echtprobe):** die Kopie bekommt außer `index.html`, `sw.js`, `tests/` und `AD_NEEDED` auch
  die Doku-Versionsstellen der Fassung X (README-Tabelle und Links R-10.4, PROMPT.md-Versionszeile Designrichtlinie 11, eigene Designrichtlinie,
  im CHANGELOG nur der Block /0 der neuesten Version, Zusammenarbeit 2.3) und ein leeres `git init` (ohne Commit; `checkSchema` liest Backlog und
  Texte nur aus Ordnern mit `.git`). Ohne das war `doku-regeln` in der Kopie allein wegen der Kopie rot (12 bzw. 127 Fehler).
- A2 `werkzeug/veroeffentlichen-selbsttest.mjs`: APD-162/F-1 (2 Fälle), F-2, F-3 (nach grün und rot) neu, F-4 im grünen Lauf mit vorbereiteter App (Kopie 4).
- `arbeit/APD-162 0016 Möglichkeiten.md`: toter Verweis auf die Stand-Datei 0016 (APD-78/S-9) auf 0017 gerichtet.
- A3 Selbsttest grün, Gegenprobe rot wie erwartet. A4 Echtprobe. A5 Hilfe/Kopf.

- B Tokenvergleich: `arbeit/APD-162 0017 Tokenvergleich.md` (0011 bis 0016; Hilfsagenten zählen mit; Summen über die ganze Sitzung, auch über Neustarts).

## Gerade dran

- nichts – Auftrag A und B fertig, Bericht an die Hauptsitzung.

## Nächste Schritte (Hauptsitzung)

- Texte 5.2.0 (CHANGELOG, Backlog, Versionsgeschichte der Designrichtlinie allgemein – sonst bleibt APD-135/M-2 im Vorlauf rot), Abweichung von der
  Testfall-Liste (Doku-Versionen und `git init` in der Kopie) bestätigen lassen, dann Bau-Frage und `los`.

## Prüfungen

- Selbsttest `node werkzeug/veroeffentlichen-selbsttest.mjs`: grün, 68 Fälle (6 davon APD-162).
- Gegenprobe (Probe ohne Ersetzen von `fassung/<alt>/` und `AD_NEEDED`): nur APD-162/F-1 rot, danach zurückgesetzt.
- Echtprobe (Kopie `.probe-reiselogbuch/`, Reiselogbuch 3.60.0 mit Fassung 5.2.0, Chromium): `schnittstelle-regeln`, `version-regeln` grün,
  `ablauf-leer` grün (01:52); `doku-regeln` 1 Fehler: APD-135/M-2 – Versionsgeschichte der Designrichtlinie allgemein beginnt mit 5.1.0, Datei hat 5.2.0.
  Derselbe Fehler kommt im unveränderten ReiseLogBuch (Fassung 5.0.0) – er liegt an der Vorbereitung 5.2.0 (Text noch nicht geschrieben), nicht an der Probe.
  Kopie danach gelöscht, ReiseLogBuch unverändert.
- `doku-regeln` (ReiseLogBuch, Fassung 5.0.0) nach dem Tokenvergleich: nur APD-135/M-2.
