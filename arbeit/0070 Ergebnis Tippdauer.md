# AppDesign 0070 – Ergebnis: Prüfungen tippen so lange wie ein echter Finger

**Zwischenstand 24.12.2026, in Arbeit** · Zweig `bau-0070-tippdauer` in AppDesign und ReiseLogBuch

- Gebaut: `fingerTipp()` (`tests/tippen.mjs`), Teile `tippen iPad`, `tippen iPhone`, `tippen Text 53` von `bean-katalog` (`tests/tippen-katalog.mjs`), in Chromium ist jeder Klick der Prüfungen ein Finger (130 ms).
- Fund 1: ⓧ ab AX1 mit dem Finger ohne Wirkung (5.20.0 bis 5.24.0, unveröffentlicht); von 0067/0063 schon behoben, Stand übernommen.
- Fund 2: ⌘. kurz nach Berührung und Fokus in ein Feld schließt das Fenster nicht (`v5/ui.js`); behoben, Prüfung APD-124/B-29 vorher rot.
- Offen: voller Chromium-Lauf (läuft), geänderte Prüfungen in WebKit, Laufzeit, Entwürfe für CHANGELOG und Backlog.
