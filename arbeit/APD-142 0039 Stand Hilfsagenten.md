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
- fertig – Bericht an die Hauptsitzung.

## Weitere Prüfungen (Lauf 2 und 3, Chromium und WebKit, alle grün)
- hig hell, dunkel, Text 53; ablauf-wischen (iPad, iPhone, Zuletzt), ablauf-backup-kachel, ablauf-iphone, ablauf-suche-iphone, ablauf-einstellen,
  start-regeln, backup-regeln, offline-regeln (WebKit beim ersten Mal ‚Netzprozess abgestürzt – nicht prüfbar‘, allein grün), kontextmenue-regeln (iPad, iPhone).
- Gegenprobe hig `PRUEF_GEGENPROBE=drehen:springt` (Chromium): rot wie erwartet (6 Meldungen R-8.1 Seitenleiste).
- Gegenproben von Hand (Kopie der App mit veränderter ui.js, ablauf-seitenleiste-drehen, Chromium): ResizeObserver aus → 18 Fehler (RLB-129/T-2 bis RLB-129/T-5,
  RLB-129/T-7, RLB-128/T-4); kept-Bedingung entfernt → RLB-129/T-6 rot; Rollen beim Drehen mitgezählt → RLB-129/T-4, RLB-129/T-5 rot. RLB-129/T-1 blieb in allen drei grün.

## veroeffentlichen-selbsttest (91 grün, 2 rot) – Ursache
- APD-5/E-1 ‚danach doku.mjs grün (außer CHANGELOG)‘: nur Meldungen aus Texten der Hauptsitzung (UEBERGABE.md T-n/W-n, arbeit/APD-142 0038 Bau-Frage.md,
  Wortlaut-Datei, Lagebild 0039.md, BACKLOG.md APD-142/APD-170 doppelt) – nicht aus dem Bau.
- APD-162/F-1: `p0` liest die /0-Zeile des neuesten CHANGELOG-Eintrags der App – das ist noch 3.66.0 mit AppDesign 5.8.0 (Eintrag 3.67.0 schreibt die
  Hauptsitzung). Nicht aus dem Bau.

## Prüfungen
- `node tests/messung.mjs` (AppDesign): grün; `--gegenprobe`: rot (erwartet).
- `node tests/lagebild.mjs`: grün; `--gegenprobe`: rot (4 Fehler, erwartet).
- Lauf 1 (werkzeug/out/lauf1/summary.txt), Chromium und WebKit alle grün außer doku-regeln (nur Meldungen der Hauptsitzung):
  ablauf-seitenleiste-hoch, -kontextmenue, -position, -drehen, ablauf-drehen-iphone, -luecke, ablauf-liste-still, ablauf-zuletzt-geloescht,
  ablauf-suche-liste, ablauf-jahre, ablauf-p120, version-regeln, schnittstelle-regeln, bausteine-pruefseite (alle 11 Teile), bean-katalog (ohne Teil und presentation).
