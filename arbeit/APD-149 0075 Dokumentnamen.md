# Namen der Dokumente in AppDesign 6

**Version 0.1.0** · Stand 25.12.2026 · Vorschlag, Sitzung AppDesign 0075

**Fest** heißt: steht so in Zentralkern-Architektur oder Umsetzungsplan, oder du hast es entschieden. **Vorschlag** heißt: noch offen.

## 1. Die Hauptdokumente (AppDesign)

| Heute | Künftiger Titel | Künftige Datei | Stand |
|---|---|---|---|
| `README - Zentralkern-Architektur.md` | Zentralkern-Architektur (Nucleus-Modell) | `Zentralkern-Architektur.md` | Titel fest, Datei Vorschlag |
| `README - Zusammenarbeit allgemein.md` | Zusammenarbeitsmodell | `Zusammenarbeitsmodell.md` | Titel fest, Datei Vorschlag |
| `README - Designrichtlinie allgemein.md` | Designrichtlinie, nur noch kurz: das Zusammenspiel der Beans | `Designrichtlinie.md` | Kurzfassung fest, Name Vorschlag |
| `arbeit/umbau/Umsetzungsplan.md` | Umsetzungsplan AppDesign 6 | `notes/rebuild/Umsetzungsplan.md`, nach dem Umbau im Archiv | fest |

## 2. Weitere Dokumente (AppDesign)

| Heute | Künftige Datei | Stand |
|---|---|---|
| `README.md`, `CLAUDE.md`, `CHANGELOG.md`, `BACKLOG.md`, `UEBERGABE.md`, `VERLAUF.md`, `ZUORDNUNG.md`, `tests/README.md` | gleich | fest |
| `README - Zusammenarbeit Versionsgeschichte.md` | `Zusammenarbeitsmodell Versionsgeschichte.md` | Vorschlag |
| `README - Designrichtlinie allgemein Versionsgeschichte.md` | `Designrichtlinie Versionsgeschichte.md` | Vorschlag |
| `CLAUDE Versionsgeschichte.md` | gleich | Vorschlag |
| `apple-referenz/README.md` | `references/README.md` | fest |
| `arbeit/…` (Vergleiche, Muster, Vorlagen) | `notes/…` | fest |

## 3. Neu mit der Zentralkern-Architektur

| Was | Wo | Stand |
|---|---|---|
| Steckbrief je Bean: Regeln, Erfahrungen, Quellen | `v6/beans/<name>/bean.json` | fest |
| Quellen ohne eigene Bean | `sources.json` in der Grundlage | fest |
| Seiten im Bean-Katalog | ‚Regeln‘, ‚Quellen‘, ‚Dokumente‘, ‚Änderungen‘ | fest |

## 4. Je App, z. B. Packliste und Reiselogbuch

| Heute | Künftige Datei | Stand |
|---|---|---|
| `README.md`, `PROMPT.md`, `CHANGELOG.md`, `BACKLOG.md` | gleich | fest |
| `README - Designrichtlinie Reiselogbuch.md` | entfällt als Datei: Abweichungen stehen in `PROMPT.md`, allgemeine Regeln bei den Beans | ergibt sich aus Kapitel 5.1, jeder Satz mit Nachweis |
| `CLAUDE.md` | gleich, fehlt aber in der Dateiliste in Kapitel 5.1 | Vorschlag: dort nachtragen |

## 5. PDF für dich

Immer Titel und Version: ‚Zentralkern-Architektur 1.0.0.pdf‘, ‚Zusammenarbeitsmodell 4.0.0.pdf‘, ‚Umsetzungsplan 1.0.0.pdf‘. Die Nummern sind Beispiele. Im Bean-Katalog liegen sie ohne Version, damit der Link immer gilt.

## Offen: mit oder ohne ‚README - ‘ davor

| | a) ohne Vorsatz (empfohlen) | b) mit Vorsatz |
|---|---|---|
| Beispiel | `Zusammenarbeitsmodell.md` | `README - Zusammenarbeitsmodell.md` |
| Vorteil | Datei, Titel und PDF heißen gleich; `README.md` ist eindeutig der Einstieg | zwei Dateien behalten den Namen, den alte Texte nennen |
| Nachteil | alle drei Hauptdokumente ändern ihren Dateinamen, Werkzeuge und Prüfungen ziehen mit | drei Dateien heißen ‚README …‘, der eigentliche Name steht erst dahinter |

Umbenannt wird in beiden Fällen in Schritt 1.6, zusammen mit den Ordnern. ‚allgemein‘ entfällt bei a), weil es keine Designrichtlinie je App mehr gibt. Alte Versionen behalten ihre Namen, `ZUORDNUNG.md` übersetzt sie.
