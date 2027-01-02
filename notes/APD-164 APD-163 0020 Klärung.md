# APD-164 und APD-163 – Klärung

Beide Themen betreffen nur `werkzeug/veroeffentlichen.mjs` und seinen Selbsttest `werkzeug/veroeffentlichen-selbsttest.mjs`. **Allgemein** (AppDesign) · **AD-Bean: keine, weil nur das Werkzeug** (kein `ui.js`, kein `design.css`) · **Apple-Abgleich und Muster:** entfallen, weil nichts zu sehen ist.

**Messung heute:** Der Selbsttest läuft in 217 s, 68 Fälle grün (gemessen in dieser Sitzung).

---

## APD-164 – App auf eine schon veröffentlichte Fassung heben

**Heute** (Zeile 132): `F = X || appFassung(a)`. Mit `--ad` bekommt die App die neue Fassung, ohne `--ad` behält sie ihre alte. Eine schon veröffentlichte Fassung lässt sich nicht wählen.

| | Möglichkeit | Was sie kann | Einbau |
|---|---|---|---|
| **a (Empfohlen)** | `vorbereiten --app reiselogbuch=X.Y.Z --fassung A.B.C` | eine Fassung für alle genannten Apps; klar lesbar | `F = X \|\| opt('--fassung') \|\| appFassung(a)`, dazu drei Abbrüche (siehe V-2 bis V-4) |
| b | `vorbereiten --app reiselogbuch=X.Y.Z@A.B.C` | je App eine eigene Fassung | eigene Schreibweise in `--app`; mehr Code, heute nur eine App |

- **Abbrüche** (es wird nichts geändert): `fassung/A.B.C/` liegt nicht auf `origin/main`; A.B.C ist nicht neuer als die bisherige Fassung der App; `--fassung` kommt zusammen mit `--ad`.
- **Hinweis in `aeltereFassungen`** (Zeile 98) nennt künftig beide Wege: ‚… heben nur nach Rückfrage: `vorbereiten --app reiselogbuch=X.Y.Z --fassung <neueste>` (schon veröffentlicht) bzw. zusammen mit `--ad`‘.
- **Veröffentlichen** danach wie bisher mit `los --app reiselogbuch --nur-app` (AppDesign ist schon online) – unverändert.

**Testfall-Liste APD-164 (Testfälle (automatisch) im Selbsttest)**
- **V-1:** `vorbereiten --app reiselogbuch=Y --fassung A` (A auf `main`, neuer als die Fassung der App). Erwartet: `index.html` (`AD_NEEDED` = A, beide Pfade), `sw.js`, `tests/*.mjs` laden `fassung/A/`; README, PROMPT.md, eigene Designrichtlinie und BACKLOG-Kopf nennen AppDesign A und ihre Richtlinien-Versionen; AppDesign bleibt unverändert (keine neue Fassung, `git status` leer).
- **V-2:** A liegt nicht auf `origin/main` → Abbruch, nichts geändert.
- **V-3:** A ist gleich alt oder älter als die Fassung der App → Abbruch, nichts geändert.
- **V-4:** `--ad` und `--fassung` zusammen → Abbruch, nichts geändert.
- **V-5:** der Hinweis nennt `--fassung`.
- **V-6 Gegenprobe:** ohne die neue Zeile (`VEROEFF_GEGENPROBE=fassung`) ist V-1 rot.

---

## APD-163 – Wackler-Ausgaben des Probe-Prüflaufs retten

**Heute:** `removeProbe` löscht `.probe-<name>/` samt `tests/out/wackelt-<Name>-<Browser>.txt`.

| | Möglichkeit | Was sie kann | Einbau |
|---|---|---|---|
| **a (Empfohlen)** | vor dem Löschen kopieren | `tests/out/wackelt-*.txt` der Kopie kommen ins App-Repo nach `tests/out/` (von Git ignoriert); die Zusammenfassung bzw. die Abbruchmeldung nennt die Dateien; auch bei rotem Probe-Prüflauf | im `finally` vor `removeProbe(a)` |
| b | Kopie bei Wacklern behalten | alles bleibt zum Nachsehen | widerspricht APD-162/F-3 (Kopie weg); große Kopie bleibt liegen |

**Testfall-Liste APD-163**
- **W-1:** grüner Probe-Prüflauf mit Wackler. Erwartet: `tests/out/wackelt-ablauf-blatt-webkit.txt` liegt im App-Repo mit dem Inhalt aus der Kopie; die Zusammenfassung nennt den Pfad; APD-162/F-3 gilt weiter (Kopie weg, `git status` leer).
- **W-2:** roter Probe-Prüflauf mit Wackler-Datei. Erwartet: die Datei ist ebenso kopiert; die Abbruchmeldung nennt sie.
- **W-3:** ohne Wackler: nichts kopiert, keine Zeile dazu.
- **W-4 Gegenprobe:** ohne das Kopieren (`VEROEFF_GEGENPROBE=wackler`) ist W-1 rot.

---

## Aufwand und Prüflauf

- **Neue Testfälle (automatisch):** 10 im Selbsttest (V-1 bis V-6, W-1 bis W-4). **Schätzung:** Der Selbsttest wird 30–60 s länger. Der Prüflauf der App bleibt gleich.
- **Version:** AppDesign **5.3.0** (nur Werkzeug). `los` ohne `--app` führt den Probe-Prüflauf **voll** in einer Kopie des Reiselogbuchs durch. In 0019 dauerte der volle Lauf 94:53 min. Das Reiselogbuch bleibt auf 5.2.0.
- **Umsetzung:** durch einen Hilfsagenten (Opus 5.5, Aufwand hoch, 0 Nr. 30).

---

## Wortlaut `CLAUDE.md` (0 Nr. 29) – Abschnitt ‚Veröffentlichen‘

**Alt:**
> `node werkzeug/veroeffentlichen.mjs vorbereiten --ad X.Y.Z --app reiselogbuch=X.Y.Z` (ohne `--ad`, wenn nur die App);

**Neu:**
> `node werkzeug/veroeffentlichen.mjs vorbereiten --ad X.Y.Z --app reiselogbuch=X.Y.Z` (ohne `--ad`, wenn nur die App; die App auf eine schon veröffentlichte Fassung heben: `--app reiselogbuch=X.Y.Z --fassung A.B.C`, APD-164);

Mit APD-163 ändert sich in der `CLAUDE.md` nichts.

---

## Entscheidungen (Nutzer 04.12.2026, Sitzung AppDesign 0020, im Fenster)

- APD-164: Möglichkeit **a** (`--fassung A.B.C`); Testfall-Liste V-1 bis V-6.
- APD-163: Möglichkeit **a** (vor dem Löschen kopieren, auch bei rotem Probe-Prüflauf); Testfall-Liste W-1 bis W-4.
- Wortlaut `CLAUDE.md` (Abschnitt ‚Veröffentlichen‘, oben ‚Neu‘): **Ja** (0 Nr. 29) – wird mit dem Bau von AppDesign 5.3.0 eingetragen (`CLAUDE.md` 2.17.0, Zeile in `CLAUDE Versionsgeschichte.md`).
- Bau: beide Punkte in ‚0. Nächste Version 5.3.0‘; die Bau-Frage stellt Sitzung 0021 (Kontext 0020 bei 168.418).
