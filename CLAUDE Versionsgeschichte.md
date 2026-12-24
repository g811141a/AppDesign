# AppDesign-`CLAUDE.md` – Versionsgeschichte

Versionsgeschichte von `CLAUDE.md`, neueste oben; ausgelagert, weil die `CLAUDE.md` in jeder Sitzung geladen wird (Designrichtlinie 11).
Jede neue Version bekommt hier eine Zeile.

| Version | Datum | Inhalt |
|---|---|---|
| 2.21.0 | 24.12.2026 | APD-149: ‚Zuerst lesen‘ nennt Zentralkern-Architektur und Umsetzungsplan (Wortlaut freigegeben 24.12.2026, Sitzung AppDesign 0063, im Chat – `arbeit/umbau/Umsetzungsplan.md` 8) |
| 2.20.0 | 22.12.2026 | APD-147: Prüfstufe Werkzeug – ‚Stufe Text, Werkzeug oder voll‘, `los --stufe werkzeug` (AppDesign 5.17.0; Wortlaut freigegeben 22.12.2026, Sitzung AppDesign 0061, im Fenster – `arbeit/APD-147 0059 Entscheidungsvorlage.md`) |
| 2.19.0 | 21.12.2026 | APD-181: `offline.mjs` prüft eine Ansicht nach dem Absturz des WebKit-Netzprozesses bis zu zweimal neu (AppDesign 5.16.0; Wortlaut freigegeben 21.12.2026, Sitzung AppDesign 0055, im Fenster – `arbeit/0055 Bau-Frage 5.16.0 mit V1.md`) |
| 2.18.0 | 10.12.2026 | APD-147 A (Wortlaut APD-147/W-2): voller Lauf rund 130 min mit dem Standard `--jobs` = Kerne − 1 statt ~75 min; höchstens Kerne − 1 Browser gleichzeitig (Wortlaut freigegeben 10.12.2026, Sitzung AppDesign 0034, im Fenster – `arbeit/APD-147 0034 A Wortlaut.md`) |
| 2.17.0 | 05.12.2026 | APD-164: Veröffentlichen – die App mit `--fassung A.B.C` auf eine schon veröffentlichte Fassung heben (Wortlaut freigegeben 04.12.2026, Sitzung AppDesign 0020) |
| 2.16.0 | 04.12.2026 | APD-162: Veröffentlichen – Probe-Prüflauf ohne vorbereitete App (Wortlaut freigegeben 04.12.2026, Sitzung AppDesign 0017) |
| 2.15.0 | 03.12.2026 | APD-145: `v5/` ist der Arbeitsstand, `v4/` bleibt auf 4.71.1, eine Hauptversion bekommt `v6/`; ‚nach Änderungen an `v5/` oder `tests/`‘ (Wortlaut freigegeben 27.11.2026, Sitzung AppDesign 0008 – APD-145/J-3) |
| 2.14.0 | 18.11.2026 | APD-135 Paket 2: Satz zu ReiseLogBuch-Import ohne eigene Anleitung, verweist auf dessen `CLAUDE.md` und `PROMPT.md` (W-19, Wortlaut bestätigt 18.11.2026, Sitzung 0132) |
| 2.13.0 | 18.11.2026 | APD-135 Pakete 1 und 3: ‚Verpflichtend‘ nur noch Verweis auf den Kasten ‚Immer‘ und ‚Jede Antwort‘ (W-18); Hinweise zur Prüfumgebung statt Regelwächter (W-7, W-22); ~75 min (W-3); Versionsgeschichte in `CLAUDE Versionsgeschichte.md` (W-31) (Wortlaut bestätigt 17.11.2026, Sitzung 0124) |
| 2.12.0 | 13.11.2026 | APD-128: genau ein Prüflauf je Version, Stufe Text oder voll; Befehl `stufe` vor der Bau-Frage, `los … --stufe text` (Wortlaut bestätigt 13.11.2026, Sitzung 0108 – APD-128/V-2, V-3) |
| 2.11.0 | 07.11.2026 | APD-123: ‚(Kontext N)‘ in jeder Frage im Fenster statt der Zeile mit Zeit und Token; Regelwächter abgeschaltet (Wortlaut bestätigt 07.11.2026, Sitzung 0089) |
| 2.10.0 | 31.10.2026 | APD-102: `los` führt eine neuere `main` vor dem Prüflauf in die Vorbereitungs-Zweige zusammen (bei Konflikt Abbruch vorher), ~60 min (Wortlaut bestätigt 31.10.2026, Sitzung 0065) |
| 2.9.0 | 26.10.2026 | APD-84: zu Beginn die ganze Zusammenarbeit (Kasten ‚Jede Antwort‘); Regelwächter über das Setup-Skript einrichten |
| 2.8.0 | 25.10.2026 | APD-78 Nummernschema: Verweise mit den neuen Nummern (APD-n, RLB-n, Usertest, Testfall-Liste); Tabelle alt → neu in `ZUORDNUNG.md` |
| 2.7.0 | 24.10.2026 | Tests einrichten: Chromium-Verweise für einen neueren Chromium der Umgebung (Chrome 153) dauerhaft hier statt in UEBERGABE.md (Nutzer 24.10.2026) |
| 2.6.0 | 21.10.2026 | APD-39 Konsolidierung: Arbeitsumgebung (klonen, Verweise, Tests einrichten, Veröffentlichen) dauerhaft hier statt in UEBERGABE.md (APD-39/F-9); Verweise auf Zusammenarbeit 2.17.0 (0 Nr. 21, 22, Abschnitt 2.2) |
| 2.5.0 | 20.10.2026 | Zu Beginn Abschnitte 0 und 1 der Zusammenarbeit (Sprache und Ton: per du) – Zusammenarbeit 2.14.0 |
| 2.4.0 | 16.10.2026 | Zeile Zeit und Token mit `werkzeug/messung.mjs` (APD-12) |
| 2.3.0 | 16.10.2026 | Startfrage zu Beginn einer Sitzung ohne Auftrag (Zusammenarbeit 0 Nr. 19) |
| 2.2.0 | 15.10.2026 | Gezielt lesen (nur Abschnitt 0 und Überschriften), ein voller Prüflauf je Version (APD-7) |
| 2.1.1 | 14.10.2026 | Fassung enthält Designrichtlinie und Zusammenarbeit statt Git-Markierung (aus der Cloud gesperrt) |
| 2.1.0 | 14.10.2026 | Feste Fassung `fassung/X.Y.Z/` statt `v4/…?v=` (APD-5 Version B, APD-5/W-4), Veröffentlichungs-Skript |
| 2.0.0 | 14.10.2026 | Neu gefasst (APD-2 Schritt 4): zuerst UEBERGABE.md, Regeln nur noch als Verweis auf die Zusammenarbeit (ohne Antwortzeile), Prüfungen und Versionskopplung |
| 1.1.0 | 10.10.2026 | Zeitmessung |
| 1.0.0 | 09.10.2026 | erste Fassung |
