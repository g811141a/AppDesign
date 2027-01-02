# APD-166 – Entscheidungsvorlage (Sitzung AppDesign 0054)

**Thema:** Vorlage: Kacheln mit ‚0 Treffer‘ in der Suche in allen · Priorität 3 · AppDesign (Vorlage) · kleines Thema

## Befund (mit Quellen)

1. **Filtern und Zählen aus zwei Quellen:** Die Liste der Vorlage filtert über Titel **und alle Unterpunkte zusammen** (`vorlage/index.html` Zeile 213: `AD.findsAll([e.title, ...Object.values(e.sub).map(s => s.text)].join('\n'), words)`), die Kachel zählt aber nur Unterpunkte, die **jeder für sich** alle Wörter enthalten (Zeile 215, `treffer`). Passt ein Eintrag nur über den Titel oder stehen die Wörter in verschiedenen Unterpunkten, steht er in der Liste mit ‚0 Treffer‘ (Zeile 223) – öffnet man ihn, zeigt er keinen Unterpunkt (Zeile 98–99: gezeigt werden nur Unterpunkte mit allen Wörtern).
2. **Das Reiselogbuch macht es richtig:** es zählt je Reiselogbuch (`hitCount`, `index.html` Zeile 498–506) und zeigt nur Kacheln mit mindestens einem Treffer (Zeile 1223–1226: `trips = term ? all.filter(t => hits.get(t.id)) : all`) – Zählen und Filtern aus **einer** Quelle.
3. **Prüfung:** die Vorlage prüft `tests/pruefseite.mjs` (Prüfseite = Vorlage mit neutralen Daten, Zeile 3); einen Fall ‚Wörter in verschiedenen Unterpunkten‘ bzw. ‚nur im Titel‘ gibt es dort nicht (`grep Treffer` findet in `pruefseite.mjs` nur die Pfeile der Bean `searchfield`, Zeile 173).

**Bean-Katalog:** `searchfield` (`katalog/searchfield.js`, 67 Zeilen) kapselt nur das Suchfeld mit Pfeilen und Anzeige ‚1 von N‘, nicht das Filtern der Liste; Filtern und Zählen stehen in jeder App selbst – Kandidat für eine spätere Bean (APD-142, nur genannt). **Apple-Abgleich:** In Notizen und Erinnerungen zeigt die Suche nur Einträge, in denen der Suchbegriff wirklich vorkommt, und die Fundstelle ist im geöffneten Eintrag zu sehen – eine Kachel ‚0 Treffer‘ gibt es dort nicht (Vermutung aus der Bedienung, nicht in dieser Sitzung belegt; die HIG zur Suche verlangt nur relevante Ergebnisse).

## Möglichkeiten

| | Was sie kann | Einbau | Testfälle (automatisch) | Prüflauf |
|---|---|---|---|---|
| **a (Empfohlen)** | wie das Reiselogbuch: die Liste zeigt nur Einträge mit `treffer(e) > 0` – Zählen und Filtern aus einer Quelle; ‚N von M Einträgen‘ zählt dieselben | `vorlage/index.html` (Zeile 213), Prüfung `tests/pruefseite.mjs` | 3 (+ Gegenprobe) | + wenige Sekunden |
| b | Titel-Treffer zählen mit (Titel in der Kachel und im Eintrag markiert) | Vorlage + Darstellung des Titels im Eintrag – Gestaltungsfrage, braucht ein Muster (0 Nr. 6) | 4 | + wenige Sekunden |

**Grund für a:** gleiches Verhalten wie im Reiselogbuch (allgemeine Regel: gleiche Bedienung in jeder App, 0 Nr. 4), keine neue Gestaltung, kein Muster nötig.

## Testfall-Liste (Möglichkeit a, in `pruefseite`)

- APD-166/T-1: Suchwörter in **verschiedenen** Unterpunkten eines Eintrags → der Eintrag fehlt in der Liste; Kopf ‚N von M Einträgen‘ zählt ihn nicht.
- APD-166/T-2: Wort **nur im Titel** → Eintrag fehlt.
- APD-166/T-3: Wort in einem Unterpunkt → Eintrag mit ‚N Treffer‘ (N ≥ 1), wie heute.
- Gegenprobe: mit dem alten Filter (Zeile 213) ist APD-166/T-1 rot.

## Wortlaut

Keine Regel ändert sich. Der Code-Kommentar der Vorlage beruft sich auf 15.4 (Zeile 214) und sagt ‚die Liste zeigt nur Einträge mit Treffer‘ (Zeile 99); im Text der Designrichtlinie 15.4 steht die Trefferzahl je Kachel nicht (`grep Treffer` findet dort nichts) – auffällig, nur genannt.

## Umsetzung (0 Nr. 30)

Rund 20 min, 2 Dateien → Hauptsitzung selbst. Die Vorlage liegt in der Fassung (`fassung/X.Y.Z/vorlage/`), die App ist nicht betroffen – Prüflauf ohne Reiselogbuch-Version möglich (`los` ohne `--app`: Probe-Prüflauf voll in einer Kopie, APD-162).

## Bau-Frage (gebündelt nach 0 Nr. 8, siehe Sammeldatei)

Mit einem anderen AppDesign-Thema, Prüflauf voll.
