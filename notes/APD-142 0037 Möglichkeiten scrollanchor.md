# APD-142 Schritt 3 – AD-Bean `scrollanchor`: Möglichkeiten und Testfall-Liste

**Sitzung AppDesign 0037 · 11.12.2026** · Grundlage: `arbeit/APD-142 0022 Bestandsaufnahme.md` Abschnitt 4, APD-142/J-2 (Kennung `scrollanchor` bestätigt),
Code Reiselogbuch 3.66.0 (`index.html` Z. 1285–1365 und 2270–2310), `v5/ui.js` (Z. 2682–2769).

## 1. Ist-Stand (aus dem Code dieser Sitzung)

- **Reiselogbuch** hält die Lage der Liste der Seitenleiste (iPhone: Startliste) selbst – rund 80 Zeilen in einem Block plus 11 Stellen außerhalb:
  - Gedächtnis `sideScroll`, `sideTop` (oberster Eintrag mit Abstand), `sideKept`, `sideFollow`, `sideAnchor`, `sideHold`, `sideTurn`.
  - Eigene Drehen-Erkennung `sideTurning()` (> 150 px, `SIDE_TURN_MS` 600 ms) – doppelt zu `keepTurned()` in `ui.js` (Z. 2690, gleiche 150 px).
  - `keepSideScroll()` nach jedem Aufbau, `sideTopNote`, `sideTopHold`, `sideFollowInView`, `sideRowInView` (achtet auf die Backup-Kachel),
    `sideMenuRow` (über `AD.sourcehighlight.heldItems`), `sideRestore()` im `resize` und im `ResizeObserver` auf `#side` (Safari-Eigenheit
    ‚Feste Elemente bekommen ihre neue Größe erst nach `resize`‘, Designrichtlinie 13).
  - Stellen außerhalb: `sideScroll = 0` (Suche an/aus, ‚Zuletzt gelöscht‘ hin und zurück – 6×), `sideHold = true; try { render() } …` (4×).
- **`v5/ui.js`** hält den obersten Eintrag nur für den Inhalt (`KEEP_SEL`, `rememberTop`, `restoreTop`, `keepPlace`); für die Liste der Seitenleiste nichts.
- **Vorlage** (`vorlage/index.html`) hat für die Liste keinerlei Rollgedächtnis (kein `scrollTop`, kein `ResizeObserver`). Ob die Vorlage R-8.1 für die
  Liste heute erfüllt, habe ich nicht geprüft.
- **Verhalten bleibt gleich:** Schritt 3 ist ein Umzug, kein neues Verhalten (wie Schritt 2 `searchfield`). Apple-Abgleich daher nur kurz: Vorbild der
  Kennung ist *CSS Scroll Anchoring* (`overflow-anchor`) der Web-Plattform, das Safari nicht kann (Kommentar im Code, RLB-128); R-8.1 gilt unverändert.

## 2. Möglichkeiten

### a) Eine AD-Bean `scrollanchor` für eine Liste – die App legt sie an (Empfohlen)

- **Kann:** alles, was die App heute tut (oben derselbe Eintrag, gewählter Eintrag sichtbar, Menü-Kachel sichtbar, Safari-Nachbesserung nach `resize`,
  Lage bleibt beim Neuaufbau); die Drehen-Erkennung kommt aus `ui.js` (`keepTurned`) statt einer zweiten.
- **Einbau:** `AD.createScrollanchor(list, { rows: '[data-id]', current: '.current', insetBottom: '.side-foot .bhint' })` – `list` als Selektor, weil die
  App die Liste bei jedem Aufbau neu schreibt.
  - Eigenschaften: `rows`, `current`, `insetBottom`. Nur lesen: `top` (`{ id, offset }`), `turning`.
  - Methoden: `hold(change)` (Liste bleibt beim Neuaufbau genau stehen – ersetzt die 4 `sideHold`-Stellen), `restore()` (nach jedem Aufbau – ersetzt
    `keepSideScroll()`), `reset()` (ganz oben – ersetzt `sideScroll = 0`), `reveal(row)` (Kachel ganz ins Bild).
  - Die Bean hört selbst `resize`, `scroll` und `ResizeObserver`; die Menü-Kachel holt sie aus `AD.sourcehighlight.heldItems`.
  - **Vorlage** legt dieselbe Bean an (bekommt damit das Verhalten der App; heute hat sie keins).
  - Katalogdatei `katalog/scrollanchor.js`, Zeile in der Liste der AD-Beans (Designrichtlinie 15), Hinweis in 15.4 und 13.
- **Umfang (Schätzung):** aus `index.html` rund 95 Zeilen weg, in `ui.js` rund 70 dazu, Vorlage rund 5.
- **Neue Testfälle (automatisch):** 4 (Abschnitt 3: T-1, T-9 bis T-11); die übrigen erweitern vorhandene Prüfungen bzw. laufen unverändert.
- **Voller Prüflauf:** rund 1–2 min länger (Schätzung: Katalog-Prüfung und eine Drehprüfung der Vorlage).
- **Wirkung:** Qualität **+** (Safari-Wissen an einer Stelle, eine Drehen-Erkennung statt zwei, Vorlage und jede neue App erben es; mit B prüft
  später eine Bean nur einmal) · Token **mittel** (ein Hilfsagent für Bau und Prüfen) · Zeit **mittel** (eine Version, Stufe voll).

### b) Nur die Drehen-Nachbesserung als Bean, der Rest bleibt in der App

- **Kann:** `sideRestore` mit `ResizeObserver` und die Drehen-Erkennung in `ui.js`; `keepSideScroll`, `sideHold`, `sideFollow`, `sideRowInView` bleiben in der App.
- **Umfang (Schätzung):** rund 25 Zeilen weg, `ui.js` rund 30 dazu; 2 neue Testfälle.
- **Wirkung:** Qualität **±** (die Logik ist auf zwei Orte verteilt und eng gekoppelt; die Vorlage erbt nur einen Teil) · Token **klein** · Zeit **klein** –
  aber Schritt 6 (`splitview`) müsste den Rest später doch umziehen: zweimal anfassen.

### c) Wie a, dazu das Gedächtnis des Inhalts (`#app`, `KEEP_SEL`, `rememberTop`) auf dieselbe Bean

- **Kann:** eine Bean für alle Rollbereiche (Inhalt und Liste).
- **Umfang (Schätzung):** zusätzlich rund 90 Zeilen `ui.js` umbauen; berührt viele Prüfungen des Inhalts (Drehen, Textgröße, Fenster, Suche).
- **Wirkung:** Qualität **±** (einheitlich, aber großes Risiko für den gut geprüften Inhalt, ohne Nutzen für den Nutzer jetzt) · Token **groß** · Zeit **groß**
  (wahrscheinlich zwei Prüfläufe). Besser später als eigener Punkt, wenn a läuft.

## 3. Testfall-Liste (für Möglichkeit a)

Gerät × Lage × Handlung × Daten; nach jeder Handlung die Grundregeln (`pruefe.mjs`).

| Nr. | Gerät, Lage | Handlung | Daten | Prüfung |
|---|---|---|---|---|
| T-1 | – | Bean im Katalog öffnen und ausprobieren (anlegen, `hold`, `restore`, `reset`, `reveal`, `top`) | 30 Einträge | **neu** `katalog.mjs` – `scrollanchorAusprobieren` |
| T-2 | iPad quer ↔ hoch | Liste gerollt, gewählter Eintrag oben bzw. unten weggerollt, drehen hin und zurück | viele | vorhanden Reiselogbuch `ablauf-seitenleiste-drehen.mjs` (RLB-128/T-1, T-2, RLB-129/T-1 bis T-3) |
| T-3 | iPad | ‚Zuletzt gelöscht‘ gerollt, drehen | viele gelöschte | vorhanden (RLB-128/T-3, RLB-129/T-4) |
| T-4 | iPad | Kontextmenü bzw. Sprechblase an einer Kachel offen, drehen; zweite Kachel gehalten | viele | vorhanden (RLB-128/T-4, T-5, RLB-132/T-1, T-2) |
| T-5 | iPad | große Schrift (AX5), drehen | viele | vorhanden (RLB-128/T-7, RLB-129/T-7) |
| T-6 | iPhone | Startliste gerollt, drehen | viele | vorhanden (RLB-128/T-9, RLB-129/T-8), `ablauf-drehen-iphone.mjs` |
| T-7 | iPad, iPhone | Neuaufbau ohne Drehen (Einstellen abgebrochen, anderes Reiselogbuch gelöscht, Suche an/aus, ‚Zuletzt gelöscht‘ hin und zurück) | viele | vorhanden `ablauf-p120.mjs`, `ablauf-seitenleiste-position.mjs`, `ablauf-zuletzt-geloescht.mjs`, `ablauf-suche-liste.mjs` |
| T-8 | iPad | Safari-Eigenheit: feste Seitenleiste bekommt die neue Höhe erst nach `resize` | viele | vorhanden (Safari-Modell `festNachResize`, RLB-129/T-2 bis T-5) |
| T-9 | – | die App nutzt nur die Schnittstelle (keine `sideTop`, `sideTurning`, `ResizeObserver` auf `#side` mehr in `index.html`) | – | **neu** `schnittstelle.mjs` – `scrollanchorNurBean` (Gegenprobe: alter Block bleibt → rot) |
| T-10 | iPad quer ↔ hoch | Vorlage: Liste gerollt, drehen – oben derselbe Eintrag | 30 | **neu** Drehprüfung der Vorlage (`pruefseite.mjs` oder `hig.mjs` – `topKeep` für die Vorlage) |
| T-11 | – | eine Drehen-Erkennung: die Bean nutzt `keepTurned` (keine zweite 150-px-Grenze in `ui.js` bzw. der App) | – | **neu** `schnittstelle.mjs` bzw. `doku.mjs` – `checkBeans` (Liste ↔ `ui.js` ↔ Katalog läuft ohnehin) |

- **Gegenprobe (für die Bean):** `ResizeObserver`-Nachbesserung in der Bean abgeschaltet → RLB-129/T-2 bis T-5 rot; `sideKept`-Gegenstück entfernt →
  RLB-129/T-1 rot.
- **Testfälle (User) am Gerät:** iPad quer ↔ hoch mit langer Liste und mit offenem Kontextmenü; iPhone Startliste drehen (Verhalten wie 3.66.0).

## 4. Wie es weitergeht

1. Du wählst die Möglichkeit (Empfehlung a).
2. Ich lege Schnittstelle und Wortlaut fest (Zeile der Liste in 15, Hinweise in 13 und 15.4) – Wortlaut alt und neu zur Freigabe (0 Nr. 29).
3. Bau-Frage: AppDesign 5.10.0 mit Reiselogbuch 3.67.0, Stufe voll; Bau durch einen Hilfsagenten (Opus 5.5, Aufwand hoch, 2-h-Erinnerung).

## 5. Entscheidung

- **APD-142/J-8 (Nutzer 11.12.2026, Sitzung AppDesign 0037, im Fenster):** Möglichkeit **a** – eine AD-Bean `scrollanchor` für eine Liste, die App legt sie
  an; die Vorlage nutzt sie auch. Nächster Schritt: Schnittstelle und Wortlaut (0 Nr. 29), dann Bau-Frage (0 Nr. 21).
