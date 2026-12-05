# Lagebild AppDesign 0026 – Bau `serviceworker`

Stand 05.12.2026 · Sitzung ‚AppDesign 0026 – Bau `serviceworker` (AppDesign 5.5.0, Reiselogbuch 3.63.0)‘

## Versionen

| Teil | Version | Quelle |
|---|---|---|
| Reiselogbuch | **3.62.0**, lädt Fassung **5.4.0** (`main` `0a528da`) | `index.html`: `APP_VERSION`, `AD_NEEDED` |
| AppDesign | **5.4.0** (`main` `0f4ab3b`), danach nur `arbeit/`, Backlog, Übergabe | `v5/ui.js`: `AD_VERSION`, `fassung/` |
| ReiseLogBuch-Import | 1.4.1 laut Übergabe (nicht geholt) | `UEBERGABE.md` |
| Zusammenarbeit allgemein | 3.22.0 | Kopf der Datei |
| `CLAUDE.md` AppDesign | 2.17.0 | Kopf der Datei |

## Sitzung

- **Modell und Aufwand:** Opus 5.5 (`claude-opus-5-5`), Aufwand **hoch** – eingestellt (`get_session`) und tatsächlich gleich
  (Sitzungsdatei: alle 14 Aufrufe `"effort":"high"`), kein `model_fallback`, `CLAUDE_CODE_EFFORT_LEVEL` ungesetzt.
- **Nutzungsgrenze:** 7-Tage-Fenster, Status **Warnung** (`allowed_warning`), Rücksetzung **10.12.2026 07:00 UTC**.
- **Sitzungskette:** Tiefe **8 von 8** – diese Sitzung kann 0027 nicht selbst starten; dann öffnest du einen neuen Chat in derselben
  Umgebung und fügst den Starttext ein.
- **Hooks:** in den Einstellungsdateien keine (`.claude/settings.json` nur die Erlaubnis `create_session`); nur der Stop-Hook der Umgebung.
- **Repos:** AppDesign und ReiseLogBuch (`main`) liegen unter `/home/user`.

## Offen

- **Usertests:** keine offen (AppDesign und Reiselogbuch).
- **Rückmeldung:** keine offen.

## Backlog-Spitze

- **Nächste Version AppDesign 5.5.0: 1 Punkt bereit** – APD-142 · 1 · `sw.js`-Basis als AD-Bean `serviceworker` (bereit seit 05.12.2026).
- Reiselogbuch: keine Punkte bereit; in Klärung RLB-6 (Prio 3).
- In Klärung AppDesign, Prio 1: APD-135, APD-136, APD-142, APD-148, APD-149.

## Auftrag dieser Sitzung (Bau-Frage in 0025 mit ‚Ja‘ beantwortet)

AppDesign **5.5.0** mit Reiselogbuch **3.63.0**, AD-Bean `serviceworker` (neu), Prüflauf **voll**:

1. Vorbereitungs-Zweige `vorbereitung-5.5.0` / `vorbereitung-3.63.0`, `veroeffentlichen.mjs vorbereiten --ad 5.5.0 --app reiselogbuch=3.63.0`.
2. Umsetzung über **einen** Hilfsagenten (Opus 5.5, Aufwand hoch) nach `arbeit/APD-142 0025 Muster serviceworker.md`, Abschnitte 3–7,
   Testfälle S-1 bis S-9 mit den Gegenproben S-2 und S-6; Stand-Datei `arbeit/APD-142 0026 Stand Hilfsagenten.md`, alle 2 h eine Erinnerung.
3. Texte (CHANGELOG mit Testfällen P-133, Backlog, Versionsgeschichten), `fassung`, Commit, `stufe`, dann `los` im Hintergrund
   (voll zuletzt gemessen 95–106 min).
4. Bericht mit Usertest P-133 (Update von 3.62.0, Start ohne Netz, Netz kommt zurück – iPad und iPhone).
