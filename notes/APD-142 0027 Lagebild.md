# Lagebild AppDesign 0027 – Usertest P-133

Stand 05.12.2026 · Sitzung ‚AppDesign 0027 – Usertest P-133 (Reiselogbuch 3.63.0)‘

## Versionen

| Teil | Version | Quelle |
|---|---|---|
| Reiselogbuch | **3.63.0**, lädt Fassung **5.5.0** (`main` `847df31`) | `index.html`: `APP_VERSION`, `AD_NEEDED` |
| AppDesign | **5.5.0** (`main` `6244bda`; danach nur Bericht und Übergabe) | `v5/ui.js`: `AD_VERSION`, `fassung/5.5.0` |
| ReiseLogBuch-Import | 1.4.1 (`main` `1161b4c`) | Kopf der `README.md` |
| Zusammenarbeit allgemein | 3.22.0 | Kopf der Datei |
| Designrichtlinie allgemein | 5.5.0 | Kopf der Datei |
| `CLAUDE.md` | AppDesign 2.17.0 · Reiselogbuch 3.11.0 · Import 1.2.0 | Kopf der Dateien |

## Sitzung

- **Modell und Aufwand:** Opus 5.5 (`claude-opus-5-5`), Aufwand **hoch** – eingestellt (`get_session`) und tatsächlich gleich
  (Sitzungsdatei: alle 9 Aufrufe `"effort":"high"`, Modell `claude-opus-5-5`), kein `model_fallback`, `CLAUDE_CODE_EFFORT_LEVEL` ungesetzt.
- **Nutzungsgrenze:** 7-Tage-Fenster, Status **Warnung** (`allowed_warning`), Rücksetzung **10.12.2026 07:00 UTC**.
- **Sitzungskette:** Tiefe **0 von 8** – diese Sitzung kann die nächste wieder selbst starten.
- **Hooks:** in den Einstellungsdateien keine (`/root/.claude/settings.json` und `AppDesign/.claude/settings.json` nur die Erlaubnis
  `create_session`); von der Umgebung der SessionStart-Hook (Fehler des Setup-Skripts) und der Stop-Hook (Git-Prüfung).
- **Repos:** AppDesign, ReiseLogBuch und ReiseLogBuch-Import liegen unter `/home/user`, alle auf dem Stand von `main`.

## Offen

- **Usertest P-133** (Reiselogbuch 3.63.0 mit AppDesign 5.5.0, AD-Bean `serviceworker`) – Testfälle unten vollständig.
- **Rückmeldung:** zu P-133 (gleich im Fenster nach diesem Lagebild).
- **Frage:** Wird der Versuch `arbeit/APD-142/` gelöscht (`app`, `basis-1`, `basis-2`; 7 Dateien, 44 KB)?

## Backlog-Spitze

- **Nächste Version:** AppDesign und Reiselogbuch – keine Punkte bereit.
- **Auf iPad und iPhone prüfen:** P-133 (Reiselogbuch).
- **In Klärung AppDesign, Priorität 1:** APD-135 Konsolidierung 3 · APD-136 AD-Beans gekapselt · APD-142 Allgemeines nach AppDesign
  (nächster Schritt `searchfield`, danach `scrollanchor`) · APD-148 AD-Bean `backup` · APD-149 Framework mit Steuer-Bean.
- **Priorität 2:** APD-139, APD-141, APD-147, APD-150, APD-155, APD-157, APD-161 · **Priorität 3:** APD-70, APD-156, APD-165 · Später: 20.
- **Reiselogbuch:** RLB-6 (Priorität 3) · **ReiseLogBuch-Import:** noch kein Backlog.

## Usertest P-133 (wörtlich wie im CHANGELOG des Reiselogbuchs)

Link der App: https://g811141a.github.io/ReiseLogBuch/ – bitte in der **App vom Home-Bildschirm**, zuerst die App ganz schließen und neu öffnen.

**P-133/0 – Version prüfen**
1. Auf iPhone und iPad die App ganz schließen (vom unteren Rand nach oben wischen und wegschieben) und mit Netz neu öffnen; steht danach noch die alte Version da,
   die App noch einmal ganz schließen und neu öffnen.
2. In der Startliste (iPhone) bzw. Seitenleiste (iPad) ‚Reiselogbücher‘ oben auf ‚…‘ (Mehr) tippen.
3. Erwartet auf beiden Geräten: unten grau ‚Reiselogbuch · Version 3.63.0 · erstellt am … · AppDesign 5.5.0‘ und kein Fenster ‚Neue Version wird geladen‘. Automatisch geprüft in `version-regeln` und `ablauf-markierung-menues`.

**P-133/1 – Update von 3.62.0: alles noch da (iPad und iPhone)**
1. Nach P-133/0 auf iPad und iPhone die Liste ‚Reiselogbücher‘ ansehen.
2. Ein Reiselogbuch öffnen, das schon vor dem Update da war.
3. Erwartet auf beiden Geräten: alle Reiselogbücher und ihre Einträge sind unverändert da; kein Fenster ‚Neue Version wird geladen‘. Automatisch geprüft in `offline-regeln` (Update auf eine neue Fassung, APD-142/S-5).

**P-133/2 – Start ohne Netz (iPad)**
1. iPad quer, hell: die App mit Netz einmal öffnen (Version 3.63.0 wie in P-133/0) und ganz schließen.
2. Flugmodus ein, die App vom Home-Bildschirm öffnen.
3. Erwartet: die App startet nach höchstens etwa 3 s aus dem Speicher mit der Seitenleiste; unten weiß die Meldung ‚Du bist offline‘ mit ‚Die App arbeitet weiter; alles
   bleibt auf diesem Gerät.‘ und unten in der Seitenleiste grau ‚Offline – alles bleibt auf diesem Gerät‘. Flugmodus bleibt für P-133/4 an. Automatisch geprüft in `offline-regeln`.

**P-133/3 – Start ohne Netz (iPhone)**
1. iPhone hoch, hell: die App mit Netz einmal öffnen (Version 3.63.0 wie in P-133/0) und ganz schließen.
2. Flugmodus ein, die App vom Home-Bildschirm öffnen.
3. Erwartet: die App startet nach höchstens etwa 3 s aus dem Speicher mit der Startliste; unten weiß die Meldung ‚Du bist offline‘ mit ‚Die App arbeitet weiter; alles
   bleibt auf diesem Gerät.‘ und unten in der Startliste grau ‚Offline – alles bleibt auf diesem Gerät‘. Automatisch geprüft in `offline-regeln`.

**P-133/4 – Netz kommt zurück (iPad)**
1. Nach P-133/2 die App auf dem iPad offen lassen (Zeile ‚Offline – alles bleibt auf diesem Gerät‘ sichtbar).
2. Flugmodus aus und bis zu etwa 10 s warten.
3. Erwartet: unten die Meldung ‚Wieder online‘; die Zeile ‚Offline – alles bleibt auf diesem Gerät‘ verschwindet. Automatisch geprüft in `offline-regeln`.

**Offene Usertests:** nur P-133 (oben vollständig).

## Weiter

Nach deiner Antwort frage ich im Fenster die Rückmeldung zu P-133 und danach, ob `arbeit/APD-142/` gelöscht wird.
