# APD-162 – Stand Hilfsagent (Sitzung AppDesign 0017)

**04.12.2026** · Zweig `vorbereitung-5.2.0` · nach 0 Nr. 30

## Erledigt

- A1 `werkzeug/veroeffentlichen.mjs`: Probe-Prüflauf in `los()` (neu `probeDir`, `removeProbe`, `createProbe`, `runAllTests`, Handwerkzeug `probe`);
  README-Ersetzungen aus `vorbereiten` als `readmeRow`, `readmeFassungPairs`, `ownGuidePair` gemeinsam genutzt.
  Abweichung von der Testfall-Liste: die Kopie bekommt auch die Doku-Versionsstellen der Fassung X (README-Tabelle und Links, PROMPT.md-Versionszeile,
  eigene Designrichtlinie), sonst wäre `doku-regeln` (R-10.4, Designrichtlinie 11) allein wegen der Kopie rot.
- A2 `werkzeug/veroeffentlichen-selbsttest.mjs`: APD-162/F-1, F-2, F-3 (nach grün und rot) neu, F-4 im grünen Lauf mit vorbereiteter App (Kopie 4).
- `arbeit/APD-162 0016 Möglichkeiten.md`: toter Verweis auf die Stand-Datei 0016 (APD-78/S-9, machte den Selbsttest APD-5/E-1 rot) auf 0017 gerichtet.

## Gerade dran

- A3 Gegenprobe (Probe ohne Ersetzen → F-1 rot).

## Nächste Schritte

- A4 Echtprobe (Kopie mit 5.2.0: Vorlauf und `ablauf-leer` in Chromium), A5 Hilfe/Kopf (erledigt), B Tokenvergleich.

## Prüfungen

- Selbsttest 2. Lauf: grün, 68 Fälle (davon 6 APD-162). 1. Lauf: F-1 rot (ältere Fassungen in tests/ absichtlich, Prüfung angepasst), APD-5/E-1 rot (tote Verweise in arbeit/, siehe oben).
