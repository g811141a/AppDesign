# Lagebild – AppDesign 0056

**Stand 21.12.2026** · erzeugt mit `node werkzeug/lagebild.mjs 0056`

## Versionen

| Teil | Version | Beleg |
|---|---|---|
| Reiselogbuch | **3.73.0**, lädt Fassung **5.16.0** | `index.html`: `APP_VERSION`, `AD_NEEDED` |
| AppDesign | Arbeitsstand **5.16.0** (`AD_VERSION`), neueste Fassung **5.16.0**; `main` = `7b00269` (Übergabe 0054 → 0055 (Bau 5.16.0); Backlog: Entscheidungen d); Pages-Lauf (7b00269) ‚success‘ | `v5/ui.js`, `fassung/`, `git`, `gh api` |
| Reiselogbuch `main` | `0a6b1c7` (Backlog: P-143 geprüft – alles ok) | `git` |
| Zusammenarbeit allgemein | **3.29.0** | Dateikopf |
| `CLAUDE.md` | AppDesign **2.19.0** · Reiselogbuch **3.13.0** | Dateiköpfe |

## Offene Usertests

- ⚠ Offener Usertest Reiselogbuch: | P-144 | 2 | **Usertest Reiselogbuch 3.73.0 / AppDesign 5.16.0** – nur P-144/0 ‚Version prüfen‘ (App 3.73.0, AppDesign 5.16.0) auf iPad und iPhone; die App ist sonst unverändert (AppDesign APD-173, APD-181). Schritte: `CHANGELOG.md` 3.73.0 | prüfen |

## Backlog-Spitze

- **AppDesign – Nächste Version:** 0 Punkte bereit.
- **AppDesign, Priorität 1:** APD-135 Konsolidierung 3 über alle Repos · APD-136 AD-Beans – allgemeine Elemente gekapselt bauen · APD-142 Allgemeines aus der App nach AppDesign · APD-147 Schneller prüfen · APD-149 Framework mit Steuer-Bean
- **AppDesign, Priorität 2:** APD-139, APD-141, APD-155, APD-161, APD-175
- **Reiselogbuch – Nächste Version:** 0 Punkte bereit.
- **Reiselogbuch, Priorität 2:** RLB-134, RLB-135

## Modell, Aufwand, Autocompact, Nutzungsgrenze

- **Modell:** `claude-opus-5-6` (eingestellt `claude-opus-5-6`)
- **Rückfall:** keiner (kein `model_fallback` in der Sitzungsdatei).
- **Aufwand:** eingestellt hoch (`CLAUDE_EFFORT`), tatsächlich hoch 14 von 14.
- `CLAUDE_CODE_EFFORT_LEVEL` ungesetzt.
- **Autocompact:** an (`CLAUDE_AUTOCOMPACT_PCT_OVERRIDE` = 92 %); Fenster 400.000 (`get_session`), Arbeitsgrenze 331.200 (`messung.mjs`).
- **Nutzungsgrenze:** `get_session` nennt in dieser Sitzung keine (`rate_limit_info` fehlt); letzter bekannter Stand steht in `UEBERGABE.md` Abschnitt 1.
- **Sitzungskette:** Tiefe 1 von 8.

## Auffälligkeiten

- Die Versionen oben sind der Stand der Vorbereitungs-Zweige. Auf `main` sind weiter AppDesign 5.15.0 und Reiselogbuch 3.72.0 veröffentlicht.
- Der Usertest P-144 gilt erst nach der Veröffentlichung von 3.73.0. Jetzt ist am Gerät nichts zu prüfen.

## Zur Entscheidung: AppDesign 5.16.0 und Reiselogbuch 3.73.0 veröffentlichen

**Was sich ändert**

1. **APD-174:** `messung.mjs` und `lagebild.mjs` melden ‚nicht messbar‘, wenn es keine Sitzungsdatei gibt.
2. **APD-171:** `lagebild.mjs` holt `main` beider Repos vorher selbst.
3. **APD-173:** Die Ausgabe eines roten Laufs wird sofort gesichert (`tests/out/rot-….txt`).
4. **APD-181:** `offline.mjs` prüft eine Ansicht nach verlorenem Speicher bis zu dreimal; eine weiße Seite bei gefülltem Speicher bleibt sofort rot.
5. **Regeln (Wortlaut schon freigegeben):** Zusammenarbeit 3.29.0, AppDesign-`CLAUDE.md` 2.19.0.
6. **Reiselogbuch 3.73.0:** nur die Fassung 5.16.0; an der App ist sonst nichts anders.

**Stand der Prüfung** (Bericht aus 0055): Die Vorprüfung war grün. Der volle Prüflauf lief noch nicht.

**Was nach ‚Ja‘ passiert:** Ich richte die Prüfumgebung ein und starte `los` mit Stufe voll (zuletzt 121:52 min). Nur wenn alles grün ist, kommt erst AppDesign, dann das Reiselogbuch auf `main`. Danach bekommst du den Bericht und den Usertest P-144. Umsetzung in der Hauptsitzung, ohne Hilfsagent. Weitere Vorprüfungen: keine (Empfehlung), denn der volle Prüflauf deckt alles ab.

**Was bei ‚Nein‘ oder ‚Später‘ passiert:** Nichts geht auf `main`; die Zweige bleiben liegen. Neue Themen müssten dann auf 5.16.0 aufsetzen, deshalb frage ich vorher nach.

**Empfehlung: Ja.** Die Änderungen betreffen Werkzeuge und Prüfungen; am Gerät ist nur die Versionsnummer zu prüfen. Du hast in 0055 dreimal ‚Nein‘ gesagt, ohne dass ein Grund notiert ist. Stört dich etwas am Inhalt, wähle ‚Etwas ändern‘.

## Usertest nach der Veröffentlichung

**P-144/0 – Version prüfen** (iPad und iPhone, erst nach der Veröffentlichung)

1. App ganz schließen und mit Netz neu öffnen; steht noch die alte Version da, noch einmal.
2. In der Startliste (iPhone) bzw. Seitenleiste (iPad) ‚Reiselogbücher‘ oben auf ‚…‘ (Mehr) tippen.
3. Erwartet: ‚Reiselogbuch · Version 3.73.0 · erstellt am … · AppDesign 5.16.0‘ und kein Fenster ‚Neue Version wird geladen‘.
