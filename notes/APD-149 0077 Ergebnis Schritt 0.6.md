# Schritt 0.6: Ergebnis der Proben und Wortlaut

**Stand 25.12.2026** · Sitzung AppDesign 0077 · gebaut auf `bau-0063-nacht`, Wortlaut **freigegeben** (Nutzer 25.12.2026, im Chat) und eingetragen, Zusammenarbeitsmodell 3.34.0

## Ergebnis

**Die Sperre und die Bremse funktionieren.** Es wurde nichts veröffentlicht.

| Probe | Ergebnis |
|---|---|
| Sitzung **ohne** Sperre, Fenster 100.000 | mehrfach automatisch gekürzt, zuletzt brach sie deshalb ab. So muss es sein, sonst bewiese die Probe nichts |
| Sitzung **mit** Sperre, gleiches Fenster | kam ungekürzt auf 175.912 Token, `get_session` meldet das Kürzen als aus |
| Hinweis vor der Grenze | kam in der Hauptsitzung bei 148.592 und im Hilfsagenten bei 155.343 von 160.000. Beide hörten von selbst auf |
| Sichern nach dem Hinweis | Schreiben, Commit und Push gingen |
| Ablehnung an der Grenze | in Sitzung 0077 selbst geprüft, mit künstlicher Grenze von 20.000 nur für das Werkzeug `Glob`: in der Hauptsitzung und im Hilfsagenten abgelehnt |
| Selbsttest `tests/context-guard.mjs` | grün, drei Gegenproben rot |

**Nicht geprüft:** Das Sichern nach einer echten Ablehnung in einer laufenden Sitzung. Der Selbsttest deckt es ab. Die Probe-Sitzung wollte über den Hinweis hinaus nicht weiterlesen.

**Berichtigung:** Die Sorge, dass schon bei rund 367.000 Token gekürzt wird, trifft bei uns nicht zu. `get_session` nannte für diese Sitzung eine Schwelle von 901.600.

## So arbeitet es

1. **Schalter:** `autoCompactEnabled: false` in `.claude/settings.json`.
2. **Hinweis:** ab 90 % der Arbeitsgrenze, also meist ab 450.000 Token, höchstens einmal je 10.000.
3. **Bremse:** Ab der Arbeitsgrenze, höchstens 500.000 Token, gehen nur noch `.md`-Dateien, Git zum Sichern und die Übergabe. Jeder Hilfsagent hat seine eigene Rechnung.
4. **Lagebild:** meldet jetzt, wenn das Kürzen an ist oder die Bremse fehlt. Vorher galt das Abschalten als Fehler.

## Eine Lücke: Sitzungen mit mehreren Repos

Die `settings.json` im Repo gilt nur, solange die Sitzung mit **einem** Repo arbeitet. Hängt sie das Reiselogbuch mit Schreibrecht an, sind Schalter und Bremse nach einem Neustart weg (Anleitung von Claude Code, `docs/en/settings`, ‚Settings in cloud sessions‘).

**Vorschlag:** Schalter und Bremse zusätzlich im Setup-Skript der Umgebung ‚Standard‘ eintragen. Es schreibt schon heute eine Einstellung für alle Sitzungen. Die Änderung bestätigst du in einem eigenen Fenster der App. Sie wirkt erst in neuen Sitzungen und ist danach dort zu prüfen.

## Wortlaut für das Zusammenarbeitsmodell (3.34.0)

**Die Grenzen bleiben unverändert,** so wie sie in Nr. 13 schon ausgelotet und beschrieben sind: rund 90 % der Schwelle, höchstens 500.000 Token. Neu ist nur, dass ein Werkzeug sie durchsetzt.

**1. 0 Nr. 13, Mitte**

> **Alt:** **Der Kontext wird nie automatisch zusammengefasst** – nicht in der Hauptsitzung, nicht in weiteren Sitzungen, nicht bei Hilfsagenten. Vorher übergibt Claude **ohne Rückfrage**, sobald …

> **Neu:** **Der Kontext wird nie automatisch zusammengefasst** – nicht in der Hauptsitzung, nicht in weiteren Sitzungen, nicht bei Hilfsagenten. **Sperre:** Das automatische Zusammenfassen ist abgeschaltet (`autoCompactEnabled: false`). **Bremse:** `werkzeug/context-guard.mjs` weist ab 90 % der Arbeitsgrenze darauf hin und lässt ab der Arbeitsgrenze nur noch Sichern und Übergeben zu. Beide gelten auch bei Hilfsagenten, und Claude umgeht sie nie. Vorher übergibt Claude **ohne Rückfrage**, sobald …

**2. 0 Nr. 13, letzter Satz**

> **Alt:** Prüfung: Selbstkontrolle anhand von `messung.mjs` und `get_session`.

> **Neu:** Prüfung: `tests/context-guard.mjs` (Bremse, mit Gegenproben); Sperre mit `get_session` (`autocompact_state`); sonst Selbstkontrolle anhand von `messung.mjs`.

**3. 2.5, Lagebild prüft Modell und Aufwand**

> **Alt:** liegt die Schwelle unter der Grenze für die Übergabe (0 Nr. 13), sagt Claude es mit Empfehlung.

> **Neu:** das Zusammenfassen muss aus sein (0 Nr. 13). Ist es an, sagt Claude es sofort mit Empfehlung und übergibt vor der Schwelle.

**4. 2.5, Lagebild per Werkzeug**

> **Alt:** Autocompact aus der Umgebung

> **Neu:** Sperre und Bremse aus Umgebung und `settings.json`

Alles andere in Nr. 13 bleibt Wort für Wort, auch ‚nach dem laufenden Schritt, nie mitten in einem Bau oder Prüflauf‘. Dafür kommt der Hinweis schon vor der Grenze.
