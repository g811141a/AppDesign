# APD-162 – Tokenvergleich der Sitzungen AppDesign 0011 bis 0016

**04.12.2026** · Sitzung AppDesign 0017 (Hilfsagent) · Quelle: `list_events` mit `kinds: ["result"]` (Ergebnis-Meldungen) und
`kinds: ["env_manager_log"]` (Prozessstarts) des MCP-Servers claude-code-remote; keine Transkripte gelesen.

## Ergebnis

| Sitzung | Arbeitsprozesse | USD | Cache gelesen | Cache geschrieben (davon 5 min) | Eingabe | Ausgabe | Züge¹ | Dauer² | Hilfsagenten | Modell / Aufwand |
|---|---|---|---|---|---|---|---|---|---|---|
| 0011 | nicht gezählt³ | 151,82 | 238.698.219 | 16.923.543 (15.354.294) | 53.213 | 727.043 | 17 | 28.11. 12:16 – 03.12. 21:40 · API 8.724 s | ja | opus-5-5 / nicht belegt |
| 0012 | 3 (+1 nach dem Ende ohne Meldung) | 20,03 | 40.086.475 | 1.496.535 (861.885) | 392 | 131.114 | 14 | 3:08 h · API 1.584 s | ja | opus-5-5 / nicht belegt |
| 0013 | 9 | 15,83 | 18.523.536 | 1.627.527 (905.987) | 820 | 91.079 | 13 | 15:02 h · API 1.102 s | ja | opus-5-5 / nicht belegt |
| 0014 | mind. 2⁴ | 4,84 | 9.662.822 | 204.070 (0) | 117 | 63.740 | 11 | 0:49 h · API 653 s | nein (Vermutung⁵) | opus-5-5 / nicht belegt |
| 0015 | 3 (1 davon nach dem Ende ohne Meldung) | 6,96 | 14.377.164 | 383.171 (201.575) | 690 | 80.939 | 14 | 0:36 h · API 868 s | ja (1) | opus-5-5 / nicht belegt |
| 0016 | 1 | 2,66 | 3.992.655 | 163.198 (0) | 57 | 27.601 | 38 | 0:10 h · API 305 s | nein | opus-5-5 / nicht belegt |
| **Summe** | | **202,13** | 325.340.871 | 20.798.044 | 55.289 | 1.121.516 | | | | |

Alle Werte aus `modelUsage` bzw. `total_cost_usd` der **letzten** Ergebnis-Meldung der Sitzung (Antwort (2): sie enthält die Summe der
ganzen Sitzung). In allen Meldungen steht nur ein Modell: `claude-opus-5-5` (`costBasis: list`). Den Aufwand nennen die Ergebnis-Meldungen nicht.

¹ `num_turns` der letzten Meldung – das zählt nur die Schritte des letzten Zugs, nicht die ganze Sitzung.
² Wanduhr von `created_at` der Sitzung bis zur letzten Meldung (UTC); ‚API‘ = `duration_api_ms` der letzten Meldung. Wie `modelUsage` steigt es
  über die Meldungen hinweg und enthält die Zeit der Hilfsagenten (0015: 203.886 → 718.268 ms in einem Zug von 110 s) – Vermutung: ebenfalls
  über die Sitzung aufsummiert.
³ 0011 lief fünf Tage; das Durchblättern der Prozessstarts habe ich aus Zeitgründen ausgelassen.
⁴ 0014 hat nur eine Ergebnis-Meldung, und die ist der erste Zug eines fortgesetzten Prozesses (`resume_reason: interrupted_turn`).
⁵ `subagent_stats.spawned` 0 in der einzigen Meldung, kein Cache mit 5 min, keine Stand-Datei in `arbeit/`.

**Kontrolle mit den vorläufigen Werten:** 0015 6,96 USD · 14,4 Mio. · 0,38 Mio. · 81.000 und 0013 15,83 USD · 18,5 Mio. · 1,63 Mio. · 91.000 stimmen.

## (1) Zählen `modelUsage` und `total_cost_usd` die Hilfsagenten mit? – Ja (belegt)

- **0015, Meldung `9c9b2df7-7ee4-4e5d-a263-a6aed261ce06`** (17:09, Zug mit der Rückgabe des Hilfsagenten, `subagent_stats.completed` 1):
  - `usage` (nur die Hauptschleife dieses Zugs): Cache gelesen 2.122.445, geschrieben 23.598 (nur 1 h), Ausgabe 8.740.
  - `model_usage_since_last_result`: Cache gelesen 8.892.906, geschrieben 128.067 (davon 103.782 mit 5 min), Ausgabe 48.419, 3,46 USD.
  - Der Unterschied (6,77 Mio. gelesen) passt zum Hilfsagenten, der laut Hauptsitzung 206.683 Token Kontext und 45 Werkzeugaufrufe hatte
    (45 Aufrufe × rund 150.000 ≈ 6,8 Mio.). Er lief im Hintergrund zwischen den Meldungen (`process_wall_ms_between_turns` 735.171 ms).
- **0015, Meldung `50c23330-770d-4935-823f-7ccc57cbfeed`** (16:55, Zug, der den Hilfsagenten startet): `usage` ohne Cache mit 5 min,
  `model_usage_since_last_result` mit 97.793 – der Anfang des Hilfsagenten ist schon dabei.
- **0013, Meldung `63318fc2-b9fe-4b2a-90d4-04e557ae2622`** (09:06, Rückgabe eines Hilfsagenten): `usage` Cache gelesen 887.236, 5 min 0;
  `model_usage_since_last_result` 2.385.054 gelesen, 565.579 mit 5 min geschrieben, 4,72 USD.
- **0011, Meldung `fe772e71-c7ee-4ea8-955b-5e811ed89d4e`**: ebenso, 6.061 mit 5 min nur im Unterschied seit der letzten Meldung.
- Eigene Einträge für Hilfsagenten gibt es in `modelUsage` nicht; sie stecken im selben Modell-Eintrag.
- **Vermutung:** Hilfsagenten schreiben den Cache mit 5 min, die Hauptsitzung mit 1 h. Dann zeigt die Spalte ‚davon 5 min‘ ungefähr den Anteil
  der Hilfsagenten: in 0011 sind 15,35 von 16,92 Mio. geschriebenen Token mit 5 min, in 0014 und 0016 (ohne Hilfsagenten) keine.

## (2) Kumulativ über die Sitzung oder je Arbeitsprozess? – Über die ganze Sitzung, auch über Neustarts (belegt)

- **0014, Meldung `b09dc535-cb20-4708-aafa-71e7097fb1b2`** (die einzige der Sitzung): erster Zug eines frisch gestarteten Prozesses
  (`process_turn_index` 0, `time_to_request_from_spawn_ms` 39.679). `modelUsage` 4,84 USD, `model_usage_since_last_result` 0,67 USD – das
  ist genau `usage` dieses Zugs (Cache gelesen 1.675.733 in beiden). Die übrigen 4,17 USD stammen aus früheren Prozessen ohne eigene Meldung;
  der fortgesetzte Prozess übernimmt den Stand.
- **0015, Meldung `50c23330-…`** (16:55): erster Zug des zweiten Prozesses (Start 16:53, der erste Prozess ab 16:39 hat keine Meldung):
  `modelUsage` 2,566 USD, seit der letzten Meldung 1,286 USD → 1,28 USD aus dem ersten Prozess übernommen.
- **0013, Meldung `42dc9de7-9851-4f4e-9bfc-4a8fd1367b61`** (15:50): erster Zug des neunten Prozesses (Start 15:27): `modelUsage` 15,83 USD,
  seit der letzten Meldung 2,15 USD; die Meldung um 09:06 im dritten Prozess stand schon bei 11,80 USD.
- Innerhalb eines Prozesses addieren sich die Meldungen genau: 0015 2,5660 + 3,4626 = 6,0286 (17:09) und + 0,9291 = 6,9576 (17:15).
- **Folge:** Die Summe einer Sitzung ist die **letzte** Ergebnis-Meldung; Werte je Prozess zu addieren zählt doppelt. Nicht erfasst ist nur,
  was ein Prozess nach der letzten Meldung verbraucht, ohne selbst eine Meldung zu schreiben (0012 ab 04.12. 10:21, 0015 ab 17:19) –
  Vermutung: wenig, weil dort kein Zug zu Ende lief.
- `result_index` ist kein Zähler über die Sitzung (0013: 23 um 09:06, 0 in der letzten Meldung), `process_turn_index` zählt die Züge je Prozess.

## Quellen

| Sitzung | Sitzungs-ID | letzte Ergebnis-Meldung (`result.uuid`, Zeit UTC) | weitere gelesene Meldungen | Prozessstarts (`env_manager_log` ‚Claude Code process started‘) |
|---|---|---|---|---|
| 0011 | `session_01HyGMKTSsTNY9ACGBsJND2o` | `fe772e71-c7ee-4ea8-955b-5e811ed89d4e`, 03.12. 21:40:47 | – | nicht gezählt |
| 0012 | `session_01HyGMKUWt5ZcXU73foVm2Yc` | `3a960440-712f-435f-9f06-a0d7bff58e8f`, 04.12. 00:48:22 | – | 03.12. 21:40, 22:47, 23:44; 04.12. 10:21 |
| 0013 | `session_01HyGMKUZnTnMqskrAhgzHBb` | `42dc9de7-9851-4f4e-9bfc-4a8fd1367b61`, 15:50:49 | `63318fc2-b9fe-4b2a-90d4-04e557ae2622` (09:06) | 00:48, 07:38, 10:56, 14:42, 14:55, 15:01, 15:13, 15:19, 15:27 |
| 0014 | `session_01HyGMKR1uUkp9xUvJ6FWwmM` | `b09dc535-cb20-4708-aafa-71e7097fb1b2`, 16:39:22 (einzige) | – | nicht gezählt |
| 0015 | `session_01HyGMKU15wxRY5V3uGERUEG` | `08e4c668-2589-4f1f-a539-cf01ee8511ea`, 17:15:13 | `50c23330-770d-4935-823f-7ccc57cbfeed` (16:55), `9c9b2df7-7ee4-4e5d-a263-a6aed261ce06` (17:09); alle drei | 16:39, 16:53, 17:19 |
| 0016 | `session_01HyGMKTDZ1fFyQXuVEBXK7S` | `50c7e0d3-06b8-422f-8f2d-0b0e5afeba65`, 17:25:44 (einzige) | – | – |

- Hilfsagenten belegt: 0015 und 0013 über `subagent_stats` und die Rückgabe im Feld `origin`, 0011 über die Rückgabe in der letzten Meldung,
  0012 über `arbeit/APD-149 0012 Stand Hilfsagenten.md`; 0016 `subagent_stats.spawned` 0.
- Vollständig durchgeblättert (alle Ergebnis-Meldungen): 0014, 0015, 0016. Für 0011, 0012 und 0013 habe ich nur die letzte bzw. einzelne
  Meldungen gelesen: jede Meldung enthält die ganze Antwort und oft den Bericht eines Hilfsagenten (3.000 bis 8.000 Token je Meldung), und nach (2) steht die
  Summe in der letzten Meldung. Die Prozesse von 0012 und 0013 habe ich über die kleinen `env_manager_log`-Einträge gezählt.
