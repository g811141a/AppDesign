# v6: AppDesign in Ordnern

Hier entsteht AppDesign 6. Es ist die Fassung 5.26.0, in Dateien zerlegt: eine je Bean, die Grundlage getrennt. Umgebaute Dateien nennt `order.json` unter `rebuilt`, alle anderen gleichen 5.26.0 noch Zeichen für Zeichen. Keine App lädt etwas aus diesem Ordner.

| Ordner | Inhalt |
|---|---|
| `base/` | Grundlage: was mehrere brauchen. `shared.js` enthält Hilfen, die mehrere Beans und Anschlüsse brauchen, `shared.css` enthält Regeln, die für mehrere Beans zugleich gelten, `components.css` Bausteine ohne eigene Bean |
| `beans/<kennung>/` | eine Bean: Code in `bean.js`, Aussehen in `bean.css`, Steckbrief in `bean.json` |
| `ports/<name>/` | Anschluss an das Gerät: `port.js` für den Browser, `memory.mjs` ohne Browser nur für Prüfungen, `test.mjs` mit einer Prüfung für beide (`node tests/ports.mjs`). `ports/storage/` enthält dazu die Datenbank (`store.js`) und das Exemplar der Seite für `AD.storage` (`page.js`) |
| `flow/` | Ablauf: eine Datei je Aufgabe, dazu `container.js`, `settings.js`, `description.js` und `launch.js`. `test.mjs` prüft ohne Browser, `tests/<aufgabe>.mjs` an der ganzen Seite (`node tests/flow.mjs`) |
| `order.json` | in welcher Reihenfolge die Stücke zusammengehören |

**Stücke:** Der Code einer Bean steht in `ui.js` an mehreren Stellen, und die Reihenfolge zählt. Deshalb kann eine Datei aus mehreren Stücken bestehen, getrennt durch die Zeile `/* ===== part ===== */`. In `order.json` steht jede Datei so oft, wie sie Stücke hat: Die erste Nennung meint das erste Stück, die zweite das zweite. Eine umgebaute Bean hat je Datei nur noch ein Stück.

**Umgebaut** (`rebuilt` in `order.json`): je Datei der Grund (`why`) und die Zeilen der alten Fassung, die sie ersetzt (`replaces`). Wie eine Bean umgebaut wird: `notes/APD-149 0081 Anleitung Umbau.md`.

**Zusammensetzen:**

- `node tools/assemble.mjs --check` vergleicht das Ergebnis ohne die umgebauten Dateien Zeichen für Zeichen mit der Fassung, die in `order.json` unter `source` steht. Eine Datei, die dort nicht genannt ist, wird gemeldet.
- `node tools/assemble.mjs --lines <Datei>` nennt vor einem Umbau die Zeilen für `replaces`.
- `node tools/assemble.mjs --out <Ordner>` schreibt `ui.js`, `design.css` und `serviceworker.js`.
- `node tests/assemble.mjs` prüft das Werkzeug und diesen Ordner, mit Gegenproben.

**Steckbriefe zur Laufzeit:** `tools/assemble.mjs` setzt in `flow/briefs.js` ein, was Container und Ablauf aus jedem `bean.json` brauchen. `readParts(v6, { without: ['backup'] })` setzt ohne einzelne Beans zusammen, wie später das Paket einer App.

`base/namespace.js` umschließt alles: Das erste Stück öffnet die Funktion, das letzte schließt sie. Jedes andere Stück ist für sich gültiger Code.

**Steckbriefe:** `node tools/beans.mjs` zeigt, was jede Bean braucht, wer sie benutzt und was noch fehlt, `--check` vergleicht sie mit dem Code. `node tools/brief.mjs <bean>` stellt alles zu einer Bean zusammen, bevor jemand sie ändert. `node tests/beans.mjs` prüft beide, mit Gegenproben.

**Prüfen:** `node tests/bean.mjs <bean>` an der ganzen Seite, `node v6/base/test.mjs` ohne Browser für `merge.js`, `days.js` und `calendar.js`, `node tests/generated.mjs` mit ausgedachten Fällen für `merge.js`.

**Quellen ohne eigene Bean:** `base/sources.json` nennt Vorbilder und bewusste Abweichungen, die für alles gelten, z. B. zu Farbe und Schrift. Das Feld `app` heißt: Dieses Vorbild gehört zu der genannten App.
