# AppDesign

**Version 5.27.0** · Stand 24.12.2026

Gemeinsames Design für alle Web-Apps für iPad und iPhone von g811141a – Apple-like nach den
[Human Interface Guidelines](https://developer.apple.com/design/human-interface-guidelines).
Jede Komponente ist hier einmal beschrieben **und** einmal programmiert; alle Apps übernehmen sie.

| Datei / Ordner | Inhalt |
|---|---|
| `README - Designrichtlinie allgemein.md` | Gestaltungs- und Bedienregeln, Komponenten, HIG-Checkliste, Regelkatalog (Abschnitt 17) |
| `README - Zentralkern-Architektur.md` | **Zentralkern-Architektur (Nucleus-Modell)** – Aufbau des Frameworks als Zielbild: Schichten, Andocken von Beans, Oberfläche, Sprachen, Daten, Prüfen, Betrieb, mit Ablaufplänen; als PDF `katalog/zentralkern-architektur.pdf`, im Bean-Katalog unter ‚Grundlagen‘ (seit 5.26.0, APD-149) |
| `arbeit/umbau/Umsetzungsplan.md` | **Umsetzungsplan AppDesign 6** – Weg zum Zielbild in vier Etappen, Stand und Freigaben; nur bis der Umbau fertig ist |
| `README - Zusammenarbeit allgemein.md` | Regeln für die Zusammenarbeit mit Claude |
| `… Versionsgeschichte.md` | ausgelagerte Versionsgeschichten (Designrichtlinie 11) |
| `UEBERGABE.md` | Stand der letzten Sitzung – Claude liest sie zu Beginn jeder Sitzung zuerst |
| `VERLAUF.md` | alle Wünsche und Entscheidungen des Nutzers (seit 04.10.2026) – damit nichts vergessen wird |
| `v5/design.css` | Farben, Schrift und alle Komponenten (Arbeitsstand der Hauptversion 5 = neueste Fassung) |
| `v5/ui.js` | Icons, Menüs, Sprechblasen, Fenster, Darstellung … (Arbeitsstand der Hauptversion 5 = neueste Fassung); global nur `AD` (R-1.14) |
| `v5/schnittstelle.json` | Namen von `AD`, die eine App (Teil `app`) bzw. ihre Prüfungen (Teil `pruefungen`) nutzen (R-1.14) |
| `v4/` | Fassung 4.71.1 (Hauptversion 4, bleibt so stehen) |
| `fassung/X.Y.Z/` | feste, unveränderliche Fassung je Version seit 4.14.0: `design.css`, `ui.js`, `tests/`, seit 4.64.0 `schnittstelle.json` und `vorlage/index.html`, seit 4.14.1 auch Designrichtlinie und Zusammenarbeit dieser Version; Prüfsummen in `fassung/PRUEFSUMMEN` |
| `werkzeug/veroeffentlichen.mjs` | Veröffentlichungs-Skript: `vorbereiten` (Versionen erhöhen, Fassung anlegen), `stufe` (Prüfstufe Text, Werkzeug oder voll vorschlagen, seit 4.58.0, Werkzeug seit 5.17.0), `los` (prüfen – mit `--stufe text` bzw. `--stufe werkzeug` nur die Prüfungen dieser Stufe –, erst AppDesign, dann die App, Pages abwarten) |
| `werkzeug/backlog.mjs` | Backlog-Köpfe aller vorhandenen Repos (seit 5.1.0, APD-158, Zusammenarbeit 2.4); `… backlog.mjs APD-n` gibt einen Eintrag ganz aus |
| `werkzeug/messung.mjs` | Kontextstand der Sitzung, ‚⚠ Übergabe fällig‘ ab 500.000 Token (Zusammenarbeit 0 Nr. 13, 2.2) |
| `werkzeug/lagebild.mjs` | Lagebild als `arbeit/Lagebild <Chatnummer>.md` mit ‚⚠ …‘ vor jeder Auffälligkeit (seit 5.10.0, APD-170, Zusammenarbeit 2.5) |
| `werkzeug/geraetebild.mjs` | Bilder für den Nutzer in Gerätegröße, mit Statusleiste, in WebKit, erst nach dem Ende der Bewegung (seit 5.21.0, APD-188) |
| `werkzeug/architektur.mjs` | baut die PDF von Zentralkern-Architektur und Umsetzungsplan und die Links dazu im Bean-Katalog; `--check` meldet, wenn Text, Änderungsverlauf und PDF nicht zusammenpassen (seit 5.26.0, APD-149) |
| `werkzeug/bestand.mjs` | Bestandsliste für den Umbau auf AppDesign 6 (`arbeit/umbau/`): jede Datei, jede Regel, jeder Absatz, jeder Name im Code und jede Prüfung mit neuem Platz und Stand; `--check` meldet, was fehlt oder ohne Beleg als umgezogen gilt (APD-149) |
| `werkzeug/bestand-einfrieren.mjs` | hat den Bestand dafür einmal zu Beginn festgehalten (`arbeit/umbau/eingefroren.json`) |
| `werkzeug/bean-aenderungen.mjs` | schreibt das Änderungslog aller AD-Beans für den Bean-Katalog (`katalog/bean-changes.js`) aus CHANGELOG und Vergleich der Fassungen; `--check` läuft in `doku-regeln` (seit 5.26.0, APD-149) |
| `werkzeug/pruefstufe.mjs` | Prüfstufe einer Version (APD-128, Zusammenarbeit 0 Nr. 2): erkennt ‚nur Texte‘ und wählt die Prüfungen der Stufe Text; seit 5.17.0 (APD-147/T-35 bis APD-147/T-41) Stufe Werkzeug mit den Prüfungen, deren Prüfdatei oder geladenes Modul sich geändert hat |
| `apple-referenz/` | Vergleichsbilder aus Apple-Apps (private Inhalte verpixelt) |
| `tests/` | Prüfungen des Regelkatalogs (`hig.mjs`, `ablauf.mjs` u. a.), werden von den Prüfskripten jeder App eingebunden |
| `vorlage/index.html` | Startpunkt für eine neue App und Prüfseite der Bausteine: eine kleine neutrale App ‚Neue App‘ (Einträge mit Unterpunkten), gebaut wie das Reiselogbuch, nur mit `AD.<Name>` aus `v5/schnittstelle.json`; liegt seit 4.64.0 auch in der festen Fassung (`tests/pruefseite.mjs`) |
| `CHANGELOG.md` · `BACKLOG.md` | Versionsgeschichte · offene allgemeine Themen |

## Einbinden in eine App

```html
<head>
  …
  <link rel="stylesheet" href="../AppDesign/fassung/4.14.0/design.css">
  <style>/* nur, was zur App gehört */</style>
</head>
<body>
  …
  <dialog id="dlg"></dialog>
  <dialog id="msg"></dialog>
  <script src="../AppDesign/fassung/4.14.0/ui.js"></script>
  <script>/* Skript der App */</script>
</body>
```

- Die Pfade gelten für GitHub Pages (`g811141a.github.io/<App>/` → `g811141a.github.io/AppDesign/`).
- **Feste Fassung (seit 4.14.0, R-10.3):** Jede App lädt genau ihre Fassung `fassung/X.Y.Z/` (ohne `?v=`, der Pfad
  enthält die Version); `AD_NEEDED` in der App = X.Y.Z. Ihre Prüfskripte binden die Prüfungen derselben Fassung ein
  (`../../AppDesign/fassung/X.Y.Z/tests/…`).
- Der Service Worker der App bindet `serviceworker.js` ihrer Fassung ein (AD-Bean `serviceworker`); diese nimmt `design.css` und
  `ui.js` in seinen Cache auf, damit die App offline funktioniert.
- **Schnittstelle:** Die App stellt bereit: `db.settings.appearance` (`auto` | `light` | `dark`),
  `save()`, `render()`; optional `onDialogOpen()`. Von `ui.js` nutzt sie nur `AD.<Name>` mit den Namen aus `v5/schnittstelle.json` (R-1.14).

## Versionen

- Version des Repos = Version der Designrichtlinie allgemein.
- Jede Version liegt zusätzlich unveränderlich in `fassung/X.Y.Z/` – Bausteine, Prüfungen und (seit 4.14.1) der Text
  von Designrichtlinie und Zusammenarbeit dieser Version; die README der App verlinkt ihn. Eine neue AppDesign-Version ändert eine App **nicht**; eine App wird nur nach Rückfrage auf eine
  neuere Fassung gehoben (Zusammenarbeit 0 Nr. 10).
- `v5/` ist der Arbeitsstand und zeigt die neueste 5er-Fassung; `v4/` bleibt auf 4.71.1 stehen (für schon installierte ältere App-Stände).
- Eine Hauptversion bekommt einen neuen Ordner (`v6/`).
- Veröffentlichen mit `werkzeug/veroeffentlichen.mjs` – Befehle und Reihenfolge in der AppDesign-`CLAUDE.md` (‚Veröffentlichen‘);
  **erst AppDesign, dann die App** (Selbsttest `werkzeug/veroeffentlichen-selbsttest.mjs`).

## Apps

| App | Repo | nutzt |
|---|---|---|
| Reiselogbuch | [g811141a/ReiseLogBuch](https://github.com/g811141a/ReiseLogBuch) | feste Fassung (ab Reiselogbuch 3.13.0; v4 ab 3.0.0) – welche, steht in der README der App |
