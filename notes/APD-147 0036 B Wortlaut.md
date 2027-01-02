# APD-147 B: Wortlaut für 0 Nr. 2 (AppDesign 0036)

**Stand 10.12.2026** · Entschieden: B Variante a, E zurückgestellt, kein Ausmustern (`arbeit/APD-147 0036 Entscheidung B E Ausmustern.md`).
Der neue Text kommt **mit der Version, die B baut**, in die Zusammenarbeit (wie bei A) – vorher ändert sich nichts.

## Stelle 1 – nach der Stufe ‚voll‘ (APD-147/W-6)

**Alt:**

> … sonst **voll** – **alle** (Chromium und WebKit, alle Ansichten, alle automatisch prüfbaren Regeln des
> Katalogs). Das Skript schlägt die Stufe aus dem Unterschied vor, …

**Neu:**

> … sonst **voll** – **alle** (Chromium und WebKit, alle Ansichten, alle automatisch prüfbaren Regeln des
> Katalogs). **Grüne Ergebnisse gelten weiter:** Startet `los` dieselbe Version noch einmal (nach Rot oder Abbruch), läuft eine Prüfung
> nicht neu, wenn sie in einem früheren Prüflauf dieser Version beim ersten Versuch grün war und ihre Prüfsumme gleich ist (Prüfdatei mit
> allen geladenen Modulen, ausgelieferte Dateien der App, Fassung, `katalog/`, Playwright und Browser mit Revision); Wackler laufen immer
> neu, der Bericht nennt die übernommenen Prüfungen. Das Skript schlägt die Stufe aus dem Unterschied vor, …

## Stelle 2 – Prüfung am Ende von 0 Nr. 2 (APD-147/W-7)

**Alt:**

> Prüfung: `lauf.mjs` (Selbsttest `tests/lauf-selbsttest.mjs`), Stufe

**Neu:**

> Prüfung: `lauf.mjs` (Selbsttest `tests/lauf-selbsttest.mjs`, für die übernommenen Ergebnisse mit Gegenprobe), Stufe

## Was gleich bleibt

- ‚Genau ein Prüflauf je Version‘, die beiden Stufen, ‚Kein blinder Neustart‘ und die Sperre nach zwei roten Läufen.
- Der Satz ‚Eine Bean wird einmal geprüft (gilt, sobald APD-147 das Werkzeug dafür gebaut hat)‘ – E ist zurückgestellt.

## Danach

Möglichkeiten der Umsetzung mit Testfall-Liste (0 Nr. 1, 25), dann die Bau-Frage (0 Nr. 21).
