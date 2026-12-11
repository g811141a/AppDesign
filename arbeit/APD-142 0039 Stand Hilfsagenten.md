# APD-142 0039 – Stand Hilfsagent (Bau AppDesign 5.10.0 mit Reiselogbuch 3.67.0)

## Erledigt
- Auftrag B (APD-170): `werkzeug/messung.mjs` GRENZE 500000; `tests/messung.mjs` APD-20/H-2/K-3 499.999/500.000 (grün, Gegenprobe rot wie erwartet).
- Zusammenarbeit 3.26.0 (11.12.2026): 0 Nr. 13, 0 Nr. 15, 0 Nr. 25, 2.2, 2.5 (APD-170/J-3) wörtlich.
- Reiselogbuch PROMPT.md und README.md: Zusammenarbeit allgemein 3.26.0.

- APD-142/T-10 (`tests/pruefseite.mjs`, Teil werte, `vorlageDrehen`) geschrieben und **vor dem Einbau** gegen die heutige Vorlage gelaufen:
  **grün in Chromium und WebKit** (30 Einträge, Liste auf 400 gerollt, iPad 1194×802 ↔ 834×1162 mit festNachResize; oben e06 bei −32 px (WebKit −34)
  vor und nach jedem Drehen). Grund: die Vorlage baut am iPad beim Drehen nicht neu auf und die Kacheln behalten ihre Höhe – scrollTop 400 bleibt.
  Zusatzprobe (keine Prüfung): Neuaufbau ohne Drehen (`render()`) bei scrollTop 400 → Liste springt auf 0 (Vorlage ohne Gedächtnis für die Liste).

- Bean `scrollanchor` in v5/ui.js (nach searchfield), `keepTurnedFrom`/`keepTurning`/`KEEP_TURN_MS` im keepPlace-Abschnitt, resize-Hörer setzt `keepTurnEnd`;
  navZug-Abbruch beim Drehen nutzt `keepTurnedFrom` (eine 150-px-Grenze). AD.createScrollanchor im Block AD.
- Reiselogbuch index.html umgestellt (`sideListAnchor`), Vorlage legt `listAnchor` an.
- Gegenprobe drehen:springt nach AppDesign `ROTATE_COUNTERCHECKS.springt` (ui.js); pruefseite werte:drehen (gleiche Stelle).
- Prüfungen: ablauf-seitenleiste-drehen C+W grün; ablauf-seitenleiste-position C grün; ablauf-p120 C grün; pruefseite werte C+W grün; Gegenprobe werte:drehen rot (4 Meldungen APD-142/T-10).

- schnittstelle.json (createScrollanchor); APD-142/T-9 und APD-142/T-11 in tests/schnittstelle.mjs (scrollanchorNurBean, eineDrehErkennung) mit Gegenproben
  schnittstelle:scrollanchor und schnittstelle:drehen (beide rot bestätigt; gegen den alten Stand ebenfalls rot).
- Katalog: katalog/scrollanchor.js, index.html lädt es (+ CSS .bk-rollliste, .bk-kachel.current); APD-142/T-1 in tests/katalog.mjs (scrollanchorAusprobieren),
  Gegenprobe von Hand (hold bzw. reset in ui.js kaputt) rot, danach grün in Chromium und WebKit.
- Designrichtlinie im freigegebenen Wortlaut (Liste 15, 15.4 Technisch und ‚Lage der Liste‘, 13 zwei Stellen).
- doku.mjs checkKachel: 0 Nr. 15 auf den neuen Wortlaut (APD-170/M-2) – sonst rot.

- Auftrag B Teil 3 (APD-170/J-4, J-5): `werkzeug/lagebild.mjs`, `tests/lagebild.mjs` (APD-170/L-1 bis L-10; grün, Gegenprobe rot), Zusammenarbeit 2.5
  ‚Lagebild per Werkzeug‘ wörtlich; Selbsttest-Liste in veroeffentlichen.mjs (WERKZEUG_SELBSTTESTS), tests/README.md, README.md (dabei messung-Zeile 500.000).

## Gerade dran
- Prüflauf der betroffenen Prüfungen (werkzeug/out/lauf1, Chromium und WebKit); veroeffentlichen-selbsttest.

## Nächste Schritte
- APD-142/T-10 schreiben und gegen alte Vorlage laufen lassen; Bean in v5/ui.js; Reiselogbuch umstellen; Vorlage; SPRUNG umziehen; APD-142/T-1, APD-142/T-9, APD-142/T-11; schnittstelle.json, Katalog, Designrichtlinie.

## Prüfungen
- `node tests/messung.mjs` (AppDesign): grün; `--gegenprobe`: rot (erwartet, Rückgabe 0).
