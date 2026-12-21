# APD-174 – Entscheidungsvorlage (Sitzung AppDesign 0054)

**Thema:** `messung.mjs` und `lagebild.mjs` melden ‚in dieser Umgebung nicht messbar‘ · Priorität 2 · AppDesign (Werkzeug) · kleines Thema

## Befund (mit Quellen)

1. `werkzeug/messung.mjs` sucht die Sitzungsdatei unter `/root/.claude/projects/*/<CLAUDE_CODE_SESSION_ID>.jsonl` (Funktion `sitzungsdatei`, Zeile 37–45). Fehlt der Ordner, gibt sie `null` zurück; `hauptprogramm` meldet dann nur ‚✗ messung: keine Sitzungsdaten gefunden – Zeile nicht schätzen, Fehler nennen‘ (Rückgabewert 1).
2. In der Claude-App mit Arbeitsbereich in der Cloud (Sitzung 0045) gab es den Ordner nicht und keine `.jsonl` auf der Platte, obwohl `CLAUDE_CODE_SESSION_ID` gesetzt war; `get_session` fehlte (`arbeit/APD-135 0045 Bau-Frage.md`, Abschnitt 1). Die Meldung sagt nicht, dass die Umgebung grundsätzlich keine Sitzungsdatei schreibt – Claude kann sie für einen vorübergehenden Fehler halten.
3. `werkzeug/lagebild.mjs` nutzt dieselbe Suche (Zeile 16, 72) und meldet ‚⚠ Sitzungsdatei nicht lesbar (keine gefunden) – Modell und Aufwand aus `get_session` ergänzen‘ (Zeile 133). In der Umgebung von 0045 gab es `get_session` aber nicht – der Hinweis führt dort ins Leere.
4. **Andere Quelle geprüft (diese Sitzung):** `get_session` nennt `context_usage.used_tokens: 0` und ein unverändertes `updated_at` – zweimal abgefragt, bei einem tatsächlichen Kontext von über 126.000 (`messung.mjs`). Die Angabe ist also keine brauchbare Quelle. Eine andere Quelle für den Kontextstand gibt es nicht (Vermutung: die Claude-App zeigt ihn nur in ihrer Oberfläche).
5. **Nebenbefund:** Ist eine Kennung gesetzt, aber keine Datei mit dieser Kennung da, nimmt `sitzungsdatei` still die neueste `.jsonl` überhaupt (Zeile 43: `passend.length ? passend : alle`). Gedacht ist das für den Neustart (APD-20/M-7/M-8); liegen aber Dateien einer anderen Sitzung im Ordner, misst das Werkzeug die falsche Sitzung, ohne es zu sagen (Vermutung – nicht beobachtet; die Ausgabe nennt nur den Pfad).

**Bean-Katalog:** nicht betroffen (Werkzeug, keine AD-Bean). **Apple-Abgleich:** nicht betroffen (keine Oberfläche).

## Möglichkeiten

| | Was sie kann | Einbau | Testfälle (automatisch) | Prüflauf |
|---|---|---|---|---|
| **a (Empfohlen)** | Kennung gesetzt, kein Ordner `projects` → beide Werkzeuge melden ‚in dieser Umgebung nicht messbar – Übergabegrenze nicht überwacht, nach dem Thema übergeben‘; dazu der Nebenbefund: ohne Datei zur Kennung eine ℹ-Zeile ‚Datei zur Kennung fehlt – neueste genommen‘ | `messung.mjs` (eine Funktion `nichtMessbar(env, wurzel)`, Meldung), `lagebild.mjs` nutzt sie (Zeile 133), Prüfungen `tests/messung.mjs`, `tests/lagebild.mjs` | 4 | + wenige Sekunden (Selbsttests der Werkzeuge, nur wenn geändert) |
| b | nur die Meldung in `messung.mjs`, `lagebild.mjs` unverändert | 2 Dateien | 2 | + wenige Sekunden |

**Grund für a:** Das Lagebild ist die erste Ausgabe einer Sitzung; dort muss die Umgebung zuerst auffallen. Der Nebenbefund kostet eine Zeile und verhindert eine stille Fehlmessung (Qualität vor Token, 0 Nr. 31).

## Testfall-Liste (Möglichkeit a)

- APD-174/T-1: Kennung gesetzt, Ordner `projects` fehlt → `messung.mjs` Rückgabewert 1, genau die Meldung ‚nicht messbar …‘, keine ⏱-Zeile.
- APD-174/T-2: Ordner da, keine Datei → wie bisher ‚keine Sitzungsdaten gefunden‘ (APD-12/M-9 bleibt).
- APD-174/T-3: Kennung gesetzt, nur Dateien anderer Kennung → Messung wie bisher, dazu ℹ ‚Datei zur Kennung fehlt – neueste genommen‘.
- APD-174/T-4: `lagebild.mjs` ohne Ordner → unter ‚Auffälligkeiten‘ ‚⚠ in dieser Umgebung nicht messbar …‘ statt ‚aus `get_session` ergänzen‘.
- Gegenprobe: alte Meldung (APD-174/T-1) bzw. alter Hinweis (APD-174/T-4) bleibt rot.

## Wortlaut-Entwurf (0 Nr. 29) – Zusammenarbeit 2.2, erster Punkt

**Alt:** „… meldet das Werkzeug einen Fehler, steht der Fehler statt der Zahl da.“

**Neu:** „… meldet das Werkzeug einen Fehler, steht der Fehler statt der Zahl da; meldet es ‚nicht messbar‘ (die Umgebung schreibt keine Sitzungsdatei), sagt Claude es im Lagebild und übergibt nach dem Thema.“

## Umsetzung (0 Nr. 30)

Rund 30 min, 4 Dateien → nach Nr. 30 ein Hilfsagent; gebündelt mit APD-171 (dieselben Dateien `lagebild.mjs`, `tests/lagebild.mjs`) in **einem** Auftrag – das Einlesen fällt nur einmal an.

## Bau-Frage (gebündelt nach 0 Nr. 8, siehe Sammeldatei)

Version AppDesign 5.16.0 mit APD-174 und APD-171 (Werkzeuge), Prüflauf voll (AppDesign geändert, Stufe Text nicht möglich).
