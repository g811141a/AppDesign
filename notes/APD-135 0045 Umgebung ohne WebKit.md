# APD-135 Schritt 4 Rest – Bau-Frage Ja, aber diese Umgebung kann nicht in WebKit prüfen (AppDesign 0045)

**Stand 18.12.2026**

**Deine Wahl (im Fenster):**
- Bau ja: AppDesign 5.13.0 / Reiselogbuch 3.70.0 **mit RLB-136**.
- Vorprüfungen a voll.
- APD-174 und APD-175 mit Priorität 2 im Backlog.

## Befund vor dem Start (belegt in dieser Sitzung)

- **Kein WebKit:** In `/opt/pw-browsers` liegen nur Chromium (Revision 1243), die Headless-Shell und ffmpeg. Einen Playwright-WebKit gibt es auf der Platte nicht. Laut `CLAUDE.md` kommt WebKit über das Setup-Skript der Umgebung ‚Standard‘. Diese Umgebung ist eine andere.
- **Kein Netz für Pakete:** Installationen (npm, Playwright-Browser) sind in diesem Chat gesperrt. Eine geänderte Netzeinstellung greift erst in einem neuen Chat.
- **Playwright 1.63.0** liegt global vor (`/opt/npm-tools`), festgelegt ist 1.56.1 (`CLAUDE.md`). Chromium läuft damit, `doku-regeln` war grün.
- **2 Kerne:** Ein voller Prüflauf hätte nur 1 Job (Kerne − 1). Er dauert damit deutlich länger als die rund 130 min aus `CLAUDE.md`. Das ist eine *Vermutung*, nicht gemessen.

**Folge:** Vorprüfung a verlangt Chromium **und** WebKit, und `los` voll prüft beide (0 Nr. 2, 0 Nr. 5). Beides geht hier nicht. Ein Bau nur mit Chromium würde 0 Nr. 5 verletzen.

## Möglichkeiten

- **a) Jetzt umsetzen, prüfen und veröffentlichen in der Umgebung ‚Standard‘ (Empfohlen)**
  - Hier: der Hilfsagent (Opus 5.5, hoch) setzt um und prüft alles in Chromium, auch die Gegenproben. Er sichert auf den Vorbereitungs-Zweigen. Ich schreibe CHANGELOG, Backlog und Versionsgeschichten.
  - Danach: Übergabe an eine Sitzung in der Umgebung ‚Standard‘ (mit WebKit). Dort laufen die WebKit-Teile der Vorprüfung a und `los`.
  - **Qualität:** Keine Prüfung entfällt, WebKit kommt vor dem Veröffentlichen.
  - **Token:** Die Umsetzung wird nicht doppelt gemacht.
  - **Zeit:** Die Umsetzung fängt jetzt an.
- **b) Alles in die Umgebung ‚Standard‘ verlegen**
  - Übergabe jetzt, dort Umsetzung und Prüfung in einem Zug.
  - **Qualität:** gleich. **Token:** Der neue Chat liest alles neu ein. **Zeit:** Die Umsetzung wartet auf den neuen Chat.
- **c) Hier nur mit Chromium bauen und veröffentlichen**
  - **Nicht empfohlen:** verletzt 0 Nr. 5 (jeder Test zusätzlich in WebKit). Fehler, die nur Safari zeigt, blieben unentdeckt.
