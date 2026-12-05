# Lagebild – AppDesign 0029 – APD-142 Schritt 2 `searchfield` Muster

**Stand 05.12.2026** (0 Nr. 15, 2.5)

## Versionen

| Teil | Version | Quelle |
|---|---|---|
| Reiselogbuch | **3.63.0**, lädt Fassung **5.5.0** (`main` `09f9093`) | `index.html` `APP_VERSION`, `AD_NEEDED` |
| AppDesign | **5.5.0** veröffentlicht (`main` `c2d3d7d`, danach nur `arbeit/`, Backlog, Übergabe) | Backlog-Kopf, `git log` |
| ReiseLogBuch-Import | in dieser Sitzung nicht geholt (laut Übergabe 1.4.1) | `UEBERGABE.md` |
| Zusammenarbeit allgemein | 3.22.0 | Dateikopf |
| `CLAUDE.md` | AppDesign 2.17.0 · Reiselogbuch 3.11.0 | Dateiköpfe |

## Offene Usertests

- Keine (AppDesign und Reiselogbuch: ‚Auf iPad und iPhone prüfen: keine‘).

## Backlog-Spitze

- **Nächste Version:** keine Punkte bereit (beide Repos).
- **AppDesign, Priorität 1:** APD-135 Konsolidierung 3 · APD-136 AD-Beans · **APD-142 Allgemeines aus der App nach AppDesign** (dran: Schritt 2
  `searchfield`) · APD-148 AD-Bean `backup` · APD-149 Framework mit Steuer-Bean.
- **Priorität 2:** APD-139, APD-141, APD-147, APD-150, APD-155, APD-157, APD-161 · **Priorität 3:** APD-70, APD-156, APD-165 · Später: 20.
- **Reiselogbuch:** RLB-134 (2) Quartierliste · RLB-6 (3).

## Modell, Aufwand, Nutzungsgrenze, Hooks

- **Modell:** eingestellt `claude-opus-5-5` (Opus 5.5), tatsächlich `claude-opus-5-5` (alle 17 Aufrufe der Sitzungsdatei, `last_served_model`); kein
  `model_fallback`-Ereignis.
- **Aufwand:** eingestellt hoch (`effort_level`), tatsächlich hoch (15 Aufrufe `"effort":"high"`); `CLAUDE_CODE_EFFORT_LEVEL` ungesetzt – gleich.
- **Nutzungsgrenze:** 7-Tage-Fenster, Status **Warnung** (`allowed_warning`), Rücksetzung **10.12.2026 07:00 UTC**, keine Mehrnutzung.
- **Sitzungskette:** Tiefe 2 von 8.
- **Hooks:** keine – Einstellungsdateien (`/root/.claude/settings.json`, AppDesign `.claude/settings.json`) nur mit Erlaubnis für `create_session`;
  ReiseLogBuch ohne `.claude`; keine Hook-Meldung in der Sitzungsdatei.

## Arbeitsumgebung

- AppDesign `/home/user/AppDesign` (HEAD lose auf `c2d3d7d`), ReiseLogBuch geklont nach `/home/user/ReiseLogBuch` (`main` `09f9093`), Verweise
  `appdesign` und `reiselogbuch` angelegt.

## Auftrag dieser Sitzung (Starttext)

1. Muster der AD-Bean `searchfield` nach Möglichkeit a (APD-142/J-7) mit Testfall-Liste (0 Nr. 1, 25): Schnittstelle, Einbau in App und Vorlage
   vorher/nachher, CSS `.ad-searchfield…`, Katalogseite, Bilder iPad quer und iPhone quer (vorher = nachher); offen zu klären: Fokus auf ‚Mehr‘ und
   ‚nach oben rollen‘ – Bean oder App.
2. Wortlaut für Designrichtlinie 15.2, Liste in 15 und R-2.3 (0 Nr. 29).
3. Bau-Frage (geplant AppDesign 5.6.0 mit Reiselogbuch 3.64.0, Prüflauf voll); Bau mit Hilfsagent (Opus 5.5, Aufwand hoch, einzeln, 2-h-Erinnerung).
