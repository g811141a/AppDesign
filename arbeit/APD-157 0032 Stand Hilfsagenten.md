# APD-157 – Stand Hilfsagent (Sitzung 0032)

Stand 10.12.2026 · Auftrag: Möglichkeit a, Testfall-Liste APD-157/T-1 bis T-12 (`arbeit/APD-157 0032 Möglichkeiten und Testfall-Liste.md`)

## Erledigt

- Prüfumgebung: Playwright 1.56.1 in `ReiseLogBuch/tests`, Chromium-Verweise 1194 → 1243.
- Nachstellen gestartet (WebKit, 4 gleichzeitig, je 4 Runden, gegen die unveränderte `fassung/5.7.0/` = Prüfungen von 5.6.0):
  `ablauf-markierung-menues` 2 von 2 rot (Mehr-Menü 82,5 statt 340 px – Zwischenmaß beim Wachsen).
- Code (noch nicht geprüft, noch nicht in `fassung/5.7.0/`):
  - `tests/hig.mjs`: `measurePage` (eigene Seitenfunktion) prüft im selben Aufruf, dass keine Animation läuft (running/pending, `.zu-geist`), misst alle
    Grundregeln in diesem einen Aufruf; `measure()` wiederholt höchstens 3-mal (`ruhe()` + Messen); `createCheck({ frameCheck })`, `measure(…, { beforeMeasure })`.
  - `tests/pruefseite.mjs`: `checkMessenNachRuhe` (T-3) im Teil ‚menue‘ (iPad quer hell), Gegenprobe `messenOhneBild` (T-4) in `GEGENPROBEN_PRUEFSEITE.menue`.
  - `tests/lauf.mjs`: `--jobs` Standard Kerne − 1 (T-10, Selbsttest grün).
  - `werkzeug/veroeffentlichen.mjs`: rote Prüfläufe je Version in `werkzeug/out/rote-prueflaeufe.json`, Sperre nach zwei roten ohne
    `arbeit/* Ursache Prüflauf.md` (nennt die Version); Selbsttest T-11, T-12 geschrieben.

## Gerade dran

- Nachstellen läuft (`hig (Text 23)`, `ablauf-blatt (iPhone)`, `ablauf-drehen-iphone`).

## Nächste Schritte

1. Nachstellen fertig → `arbeit/APD-157 0032 Nachstellen.txt`.
2. `fassung`, dann T-3/T-4 (bausteine-pruefseite Teil menue, Gegenprobe pruefseite) prüfen.
3. Die vier Prüfdateien auf Warten auf den Zustand umstellen (T-1, T-5 bis T-8), Gegenproben T-2, T-8.
4. Selbsttests, T-9, `doku-regeln`, `version-regeln`.

## Prüfungen mit Ergebnis

| Prüfung | Ergebnis |
|---|---|
| `node tests/lauf-selbsttest.mjs` (mit T-10) | grün |
