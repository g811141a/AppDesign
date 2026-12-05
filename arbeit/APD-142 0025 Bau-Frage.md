# APD-142 – Bau-Frage (Sitzung AppDesign 0025)

**Entschieden (APD-142/J-6, Nutzer 05.12.2026, im Fenster):** Muster und Schnittstelle der AD-Bean `serviceworker` bestätigt. Der Befund ‚alter Speicher nach dem Update‘ wird in der Bean mit behoben (S-5). Der Versuch gilt als Entwurf. Der Wortlaut für Designrichtlinie 11, 14, 15.20, R-1.13, R-10.3 und Liste 15 ist freigegeben. Alles steht im Backlog unter ‚0. Nächste Version‘ (Commit auf `main`).

## Version

- **AppDesign 5.5.0** (Nebenversion: neue AD-Bean `serviceworker`, neue Datei der Fassung `serviceworker.js`)
- **Reiselogbuch 3.63.0** (Nebenversion: `sw.js` auf 5 Zeilen, lädt Fassung 5.5.0)
- **Prüflauf voll**: AppDesign ändert sich (`v5/`, `tests/`), deshalb gibt es keine Stufe Text. Zuletzt dauerte ein voller Lauf 94:59–105:44 min.
- Umsetzung über einen Hilfsagenten (Opus 5.5, Aufwand hoch, mit Stand-Datei und Erinnerung alle 2 h), Testfall-Liste S-1 bis S-9 und Anpassungen wie im Muster (`arbeit/APD-142 0025 Muster serviceworker.md`, Abschnitte 5 und 6).

## Ablauf

- Der Kontext dieser Sitzung liegt bei etwa 178.000 Token, die Übergabe ist bei etwa 200.000 fällig (0 Nr. 13). Ein Bau mit Prüflauf passt nicht mehr hinein, und mitten im Bau wird nicht übergeben.
- Nach deinem ‚Ja‘ übergebe ich deshalb sofort an **AppDesign 0026 – Bau `serviceworker` (AppDesign 5.5.0, Reiselogbuch 3.63.0)**. Die neue Sitzung startet mit deinem ‚Ja‘ den Bau über einen Hilfsagenten.

---
Nächste Version AppDesign 5.5.0: 1 Punkt bereit (APD-142 `serviceworker`) · Offen im Backlog: APD-142 danach `searchfield`, `scrollanchor`; APD-135, APD-136, APD-148, APD-149 (Priorität 1).
