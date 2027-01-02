# Lagebild – AppDesign 0022 – Nächstes Thema

**Stand 05.12.2026**

## Versionen

| Teil | Version | Quelle |
|---|---|---|
| Reiselogbuch | **3.61.0**, lädt Fassung 5.2.0 | `index.html` (`APP_VERSION`, `AD_NEEDED`), `main` `6b533d5` |
| AppDesign | **5.3.0**; Arbeitsstand `v5/`, `v4/` bleibt auf 4.71.1 | `v5/ui.js` (`AD_VERSION`), `main` `0058c50` |
| Zusammenarbeit allgemein | 3.22.0 | Dateikopf |
| `CLAUDE.md` AppDesign | 2.17.0 | Dateikopf |
| ReiseLogBuch-Import | nicht geholt (Stand laut Übergabe 1.4.1) | `UEBERGABE.md` |

- **Pages AppDesign:** Der Lauf für `0058c50` (Übergabe 0021) läuft noch (`in_progress`). **Pages Reiselogbuch:** letzter Lauf ‚success‘.

## Offene Usertests

- **Keine** (beide Backlogs).

## Backlog-Spitze

- **Nächste Version:** in beiden Repos keine Punkte bereit.
- **AppDesign in Klärung, Prio 1:** APD-135 (Konsolidierung 3), APD-136 (AD-Beans gekapselt), APD-148 (AD-Bean `backup`), APD-149 (Framework mit Steuer-Bean).
- **Prio 2:** APD-139, APD-141, APD-142, APD-147, APD-150, APD-155, APD-157, APD-161. **Prio 3:** APD-70, APD-156, APD-165. Später: 20 Punkte.
- **Reiselogbuch in Klärung:** RLB-6 (Prio 3).

## Empfehlung aus der Übergabe (Abschnitt 4)

1. **APD-142** mit der Bestandsaufnahme `index.html` → Beans auf Stand `v5/` (jeder Block: Bean / bleibt in der App / unklar, mit Begründung), dazu APD-147 (Schneller prüfen).
2. **APD-157** (Wackler Menü im Aufgehen) – seit 0021 gibt es eine neue Messung (`arbeit/APD-157 0021 Wackler-Ausgabe.txt`).
3. Prio-1-Punkte APD-135, APD-136, APD-148, APD-149.

## Modell, Aufwand, Nutzungsgrenze

- **Modell:** Opus 5.5 (`claude-opus-5-5`), eingestellt und tatsächlich gleich (`get_session`); kein `model_fallback` in der Sitzungsdatei.
- **Aufwand:** hoch – eingestellt (`get_session`) und tatsächlich (`"effort":"high"` in der Sitzungsdatei) gleich. `CLAUDE_CODE_EFFORT_LEVEL` ist ungesetzt.
- **Nutzungsgrenze:** 7-Tage-Fenster, ‚allowed_warning‘, setzt am **10.12.2026 um 07:00 UTC** zurück.
- **Sitzungskette:** Tiefe 4 von 8.
- **Hooks:** keine in den Einstellungsdateien; nur der Stop-Hook der Umgebung.
- **Hilfsagenten:** nur Opus 5.5 mit Aufwand hoch, einzeln nacheinander, mit 2-h-Erinnerung (0 Nr. 30); Fable 5.2 vorerst nicht.

## Startfrage

‚Was möchtest du als Nächstes tun?‘ – Empfehlung: AppDesign APD-142 (Bestandsaufnahme `index.html` → Beans), weil die Übergabe sie als Nächstes nennt (Abschnitt 4) und es keine offenen Usertests gibt.
