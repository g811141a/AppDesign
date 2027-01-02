# Lagebild – AppDesign 0017

**04.12.2026** · Sitzung ‚AppDesign 0017 – APD-162 Probe-Prüflauf (AppDesign 5.2.0)‘

## Versionen

| Teil | Version |
|---|---|
| Reiselogbuch | **3.60.0** veröffentlicht, lädt Fassung 5.0.0 (main `8b19b8b`) |
| AppDesign | **5.1.0** veröffentlicht (`AD_VERSION` in `v5/ui.js`); Pages ‚success‘ für `a85dad0` (Übergabe 0016) |
| Zusammenarbeit allgemein | 3.22.0 |
| `CLAUDE.md` | AppDesign 2.15.0 · Reiselogbuch 3.10.0 |

## Offene Usertests

- Keine (AppDesign und Reiselogbuch).

## Backlog-Spitze

- **AppDesign:** Nächste Version: keine Punkte bereit. Priorität 1: APD-135, APD-136, APD-148, APD-149, **APD-162** (`los` ohne App prüft nicht – entschieden: Möglichkeit a, Probe-Prüflauf).
- **Reiselogbuch:** Nächste Version: keine Punkte bereit. In Klärung: RLB-132 (2), RLB-133 (2), RLB-6 (3).

## Modell, Aufwand, Nutzungsgrenze

- **Modell:** Opus 5.5 (`get_session`: eingestellt und zuletzt bedient), kein `model_fallback` in der Sitzungsdatei.
- **Aufwand:** hoch – eingestellt (`get_session`) und tatsächlich (Sitzungsdatei, alle Aufrufe `high`); `CLAUDE_CODE_EFFORT_LEVEL` ungesetzt.
- **Nutzungsgrenze:** 7-Tage-Fenster, ‚allowed_warning‘, setzt am **10.12.2026 um 07:00 UTC** zurück.
- **Sitzungskette:** Tiefe 8 von 8 – diese Sitzung kann keine weitere starten. Für 0018 öffnest du einen neuen Chat in derselben Umgebung und fügst den Starttext ein.

## Umgebung

- **Hooks:** in den Einstellungsdateien keine (nur die Freigabe für `create_session`); Stop-Hook der Umgebung.
- **Prüfumgebung:** ReiseLogBuch geklont (`8b19b8b`), Playwright 1.56.1 eingerichtet, Chromium-Verweise auf Revision 1243 gesetzt, 4 Kerne. Probe `ablauf-leer` in Chromium und WebKit grün.

## Nächster Schritt (nach UEBERGABE.md Abschnitt 3)

1. Testfall-Liste zu APD-162 und Wortlaut der neuen Zeile für die AppDesign-`CLAUDE.md` vorlegen – beides gibst du im Fenster frei.
2. `vorbereiten --ad 5.2.0` (ohne App).
3. Hilfsagent (Opus 5.5, Aufwand hoch, 2-h-Erinnerung): Probe-Prüflauf in `veroeffentlichen.mjs` einbauen, 3 Fälle im Selbsttest, dazu der genaue Tokenvergleich 0011, 0012, 0013, 0015.
4. Texte, Bau-Frage ‚AppDesign 5.2.0 mit APD-162 (Prüflauf voll)‘, `los`, Bericht.
