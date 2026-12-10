# APD-147 A – Stand Hilfsagenten (Sitzung AppDesign 0034)

Zweige: AppDesign `vorbereitung-5.8.0`, ReiseLogBuch `vorbereitung-3.66.0` (beide nach `vorbereiten` gepusht).
Grundlage: `arbeit/APD-147 0033 A Möglichkeiten und Testfall-Liste.md` (T-1 bis T-12, Entscheidung), Wortlaut `arbeit/APD-147 0034 A Wortlaut.md`.

## Erledigt (Hauptsitzung)

- `vorbereiten --ad 5.8.0 --app reiselogbuch=3.66.0`, Commit und Push.
- Regeltexte eingetragen: Zusammenarbeit 3.24.0 (0 Nr. 2), `CLAUDE.md` 2.18.0, beide Versionsgeschichten.

## Erledigt (Hilfsagent)

- Teil 1: `tests/lauf.mjs` – roter Lauf sofort allein (Warteschlange ‚allein‘, keine neuen Läufe, bis die laufenden fertig sind), bestätigt rot, Abbruch ab dem
  dritten bestätigt roten; Wiederholung am Ende entfällt; Kopfkommentare und Meldungen angepasst. `tests/lauf-selbsttest.mjs` – APD-147/T-1 bis T-9 (ersetzt
  APD-85/W-3, W-4, W-5, W-8, W-9; W-10 mit gesetzter Dauer verschärft). `fassung` neu angelegt.

## Gerade dran

- Hilfsagent: `werkzeug/veroeffentlichen.mjs` + Selbsttest (T-10 bis T-12, M-2), danach Doku-Texte und Prüfungen im Reiselogbuch.

## Nächste Schritte

1. Hilfsagent fertig → Bericht auswerten.
2. Hauptsitzung: CHANGELOG (AppDesign und Reiselogbuch, Testfälle /0), Backlog, `fassung`, `stufe`, `los` (voll).

## Prüfungen mit Ergebnis

- `node tests/lauf-selbsttest.mjs` → grün (alles in Ordnung).
- **Gegenprobe T-5** (testweise eingebaut, wieder entfernt): (1) ohne Anhalten – Wiederholung startet sofort, obwohl noch Läufe laufen (Zeile
  `if (laufend.size) return;` entfernt) → rot: T-5 (‚gestört von p-mittel, p-lang‘), T-6, T-9 (APD-11); (2) Wiederholung erst am Ende (alte Art, neue Läufe
  starten weiter) → rot: T-1, T-2, T-4, T-5 (‚danach keiner‘), T-7, T-8, T-9. Nach dem Zurücknehmen grün.
- **Gegenprobe T-3** (testweise eingebaut, wieder entfernt): alte Grenze – Abbruch ab dem dritten roten Lauf unter Last → rot: T-3 (Rückgabewert 1), T-4. Nach
  dem Zurücknehmen grün.
