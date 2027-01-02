# Lagebild – AppDesign 0030 (APD-142 Schritt 2 `searchfield` Fragen und Wortlaut)

**Stand 05.12.2026, 19:15 UTC**

## Versionen

| Teil | Version |
|---|---|
| Reiselogbuch | **3.63.0** veröffentlicht, lädt Fassung **5.5.0** (`main` `09f9093`, frisch geholt) |
| AppDesign | **5.5.0** (`AD_VERSION` in `v5/ui.js`, neueste Fassung `fassung/5.5.0/`); danach nur `arbeit/`, Backlog, Übergabe (`main` `c0ca176`) |
| ReiseLogBuch-Import | 1.4.1 laut Übergabe (in dieser Sitzung nicht geholt) |
| Zusammenarbeit allgemein | 3.22.0 |
| `CLAUDE.md` | AppDesign 2.17.0 · Reiselogbuch 3.11.0 |

## Offene Usertests

- Keine (AppDesign und Reiselogbuch).

## Backlog-Spitze

- **Nächste Version:** keine Punkte bereit (beide Repos).
- **AppDesign, Priorität 1:** APD-135 Konsolidierung 3 · APD-136 AD-Beans · **APD-142 Allgemeines aus der App nach AppDesign** (laufend, Schritt 2 `searchfield`) · APD-148 AD-Bean `backup` · APD-149 Framework mit Steuer-Bean.
- **Priorität 2:** APD-139, 141, 147, 150, 155, 157, 161 · **Priorität 3:** APD-70, 156, 165 · Später: 20.
- **Reiselogbuch:** RLB-134 (2, Quartierliste) · RLB-6 (3).

## Modell, Aufwand, Nutzungsgrenze, Hooks

- **Modell:** Opus 5.5 (`session_context.model` und `last_served_model` = `claude-opus-5-5`); kein `model_fallback` in der Sitzungsdatei.
- **Aufwand:** eingestellt hoch (`effort_level`), tatsächlich hoch (11 Modell-Aufrufe mit `"effort":"high"`); `CLAUDE_CODE_EFFORT_LEVEL` ungesetzt.
- **Nutzungsgrenze:** 7-Tage-Fenster, Status **Warnung** (`allowed_warning`), Rücksetzung **10.12.2026 07:00 UTC**.
- **Sitzungskette:** Tiefe 3 von 8.
- **Hooks:** keine eigenen; nur der Stop-Hook der Umgebung (`stop-hook-git-check.sh`, meldet ‚unpushed‘). Einstellungsdateien enthalten nur die Erlaubnis für `create_session`.

## Thema dieser Sitzung

- Das **Muster `searchfield` mit Testfall-Liste** liegt vor: `arbeit/APD-142 0029 Muster searchfield.md` (Bilder in `arbeit/APD-142 0029 Bilder/`). Gefragt wurde noch nichts.
- Ablauf laut Starttext: 1. Fragen F-1, F-2 und ‚Muster ok?‘ (Muster vorher zeigen) · 2. Wortlaut nach 0 Nr. 29 (Designrichtlinie 15.2, Zeile in 15, ggf. R-2.3/R-1.13) · 3. Bau-Frage AppDesign 5.6.0 mit Reiselogbuch 3.64.0 – gebaut wird nur nach ‚Ja‘, mit Hilfsagent (Opus 5.5, Aufwand hoch, einzeln, 2-h-Erinnerung).
