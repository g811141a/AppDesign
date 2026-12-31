# Lagebild – AppDesign 0021 – AppDesign 5.3.0

**Stand 04.12.2026**

## Versionen

| Teil | Version | Quelle |
|---|---|---|
| Reiselogbuch | **3.61.0**, lädt Fassung 5.2.0 | `index.html` (`APP_VERSION`, `AD_NEEDED`), `main` `6b533d5` |
| AppDesign | **5.2.0**; Arbeitsstand `v5/`, `v4/` bleibt auf 4.71.1 | `v5/ui.js` (`AD_VERSION`), `main` `1620d33` |
| Zusammenarbeit allgemein | 3.22.0 | Dateikopf |
| `CLAUDE.md` AppDesign | 2.16.0 | Dateikopf |
| ReiseLogBuch-Import | nicht geholt (Stand laut Übergabe 1.4.1) | `UEBERGABE.md` |

- **Pages AppDesign:** Der Lauf für `1620d33` (Übergabe 0020) läuft noch (`in_progress`).

## Offene Usertests

- **Keine** (beide Backlogs).

## Backlog-Spitze

- **Nächste Version AppDesign 5.3.0: 2 Punkte bereit**, nur Werkzeug (`werkzeug/veroeffentlichen.mjs` und sein Selbsttest):
  - **APD-164** (Prio 2): `vorbereiten --app reiselogbuch=X.Y.Z --fassung A.B.C` hebt eine App auf eine schon veröffentlichte Fassung. Testfall-Liste V-1 bis V-6, V-6 ist die Gegenprobe.
  - **APD-163** (Prio 2): Vor dem Löschen der Kopie kommen die Wackler-Ausgaben (`tests/out/wackelt-*.txt`) des Probe-Prüflaufs ins App-Repo, auch bei Rot. Testfall-Liste W-1 bis W-4, W-4 ist die Gegenprobe.
  - AD-Bean: keine, weil nur das Werkzeug. Der Wortlaut für `CLAUDE.md` 2.17.0 ist freigegeben (0020).
  - 10 neue Testfälle (automatisch) im Selbsttest. Schätzung: Der Selbsttest wird 30–60 s länger (heute 217 s).
- **In Klärung, Prio 1:** APD-135, APD-136, APD-148, APD-149.
- **Reiselogbuch:** keine Punkte bereit; in Klärung RLB-6 (Prio 3).

## Modell, Aufwand, Nutzungsgrenze

- **Modell:** Opus 5.5 (`claude-opus-5-5`), eingestellt und tatsächlich gleich (`get_session`); kein `model_fallback` in der Sitzungsdatei.
- **Aufwand:** hoch – eingestellt (`get_session`) und tatsächlich (`"effort":"high"` in der Sitzungsdatei) gleich. `CLAUDE_CODE_EFFORT_LEVEL` ist ungesetzt.
- **Nutzungsgrenze:** 7-Tage-Fenster, ‚allowed_warning‘, setzt am **10.12.2026 um 07:00 UTC** zurück.
- **Sitzungskette:** Tiefe 3 von 8.
- **Hooks:** keine in den Einstellungsdateien (nur Freigabe für `create_session`); nur der Stop-Hook der Umgebung.

## Bau-Frage

**Soll ich Version AppDesign 5.3.0 mit APD-164 und APD-163 erstellen (Prüflauf voll)?**

- Ohne vorbereitete App führt `los` den **Probe-Prüflauf voll** in einer Kopie des Reiselogbuchs aus. Das Reiselogbuch bleibt auf 5.2.0.
- Ablauf nach dem Ja: Zweig `vorbereitung-5.3.0`, `vorbereiten --ad 5.3.0`, Umsetzung durch einen Hilfsagenten (Opus 5.5, Aufwand hoch, 2-h-Erinnerung), Texte (CHANGELOG, Backlog, `CLAUDE.md` 2.17.0), dann `fassung`, `stufe` und `los`.
- Der volle Lauf dauerte zuletzt 103 min (0018) und 95 min (0019).
