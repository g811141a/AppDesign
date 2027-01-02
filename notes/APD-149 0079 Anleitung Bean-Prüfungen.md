# So bekommt eine Bean ihre Prüfung

**Stand 26.12.2026** · Schritt 1.3b (APD-149) · Muster: `v6/beans/decimal/`, `segmentedcontrol/`, `alert/` · Werkzeug: `tests/bean.mjs`, sein Kopf nennt alle Schalter

**Was geschieht:** Der Bean-Katalog öffnet sich zweimal im selben Browser, einmal mit der alten Fassung, einmal mit dem zusammengesetzten `v6/`. Jeder Schritt läuft auf beiden. Danach vergleicht das Werkzeug Zustand und Bild von selbst. Du schreibst nur Schritte und Zusicherungen.

## Vorgehen

1. **Lesen:** `node tools/brief.mjs <bean>`, `catalog/<bean>.js`, in `tests/katalog.mjs` nur die Funktion `<bean>Ausprobieren`. Sie bleibt dort stehen, ihre Fälle kommen mit Kennung (z. B. APD-149/S-70) in die neue Prüfung.
2. **`handle.mjs`:** was ein Nutzer tut und sieht (`tap`, `type`, `text`, `layout`). Nur hier stehen Klassen und Selektoren.
3. **`test.mjs`** mit drei Teilen:
   - `objects`: Funktion in der Seite, liefert die Beans zum Auslesen, z. B. `() => ({ alert: AD.alert })`.
   - `steps`: `[Name, async t => { … }, { dark: false }]`. `dark: false` für reines Verhalten, dunkel laufen dann nur die sichtbaren Zustände. Jeder sichtbare Zustand ist ein eigener Schritt, lange Falltabellen sind zusammen einer.
   - `counterchecks`: `rule` (Fehler in alt und neu, nur die Prüfung wird rot), `structure` (nur der Vergleich), `appearance` (nur das Bild), `behaviour` (Fehler nur in neu).
4. **Jede Zeile in `rules`** des Steckbriefs braucht eine Zusicherung oder den Verweis, wo sie geprüft wird.
5. **Laufen lassen,** je Browser nacheinander und zweimal: `node tests/bean.mjs <bean>`, dann mit `--browser webkit`, dann beide mit `--countercheck all`. Beim Schreiben reicht `--view iPad --theme light --step '<Name>'`.
6. **Namen:** `node tools/layers.mjs --check` meldet unbekannte und doppelte Namen in `v6/` und `catalog/`.

**In `t`:** `page`, `is(was, ist, soll)`, `ok(was, bedingung)`, `events()` (neue Ereignisse, leert die Liste), `settle()` (Seite ruht ganz), `idle()` (kurz, für Tabellen), `resize(b, h)`, `textSize('ax5')`, `elapse(ms)`, `phone`, `view`, `theme`, `browser`, `onDevice({ timezoneId, locale }, async page => { … })` (dieselbe Katalogseite auf einem Gerät mit anderer Zeitzone oder Sprache).

**Nichts Eigenes zu sehen:** `invisible: '<Grund>'` in `test.mjs`, dann verlangt `--countercheck all` keine Gegenprobe zum Bild.

**Bedienungshilfen:** Nach jedem Schritt sucht axe-core auf dem neuen Stand nach fehlenden Namen, falschen Rollen und zu schwachem Kontrast. Ein Fund kommt mit `bean`, `selector`, `step`, `kind` und Grund in `tests/accessibility.json` (Felder: Kopf von `tests/accessibility.mjs`), ein alter Fehler (`known`) dazu in die Stand-Datei. Ein Eintrag, der nicht mehr zutrifft, wird rot. Eine eigene Gegenprobe mit `red: ['accessibility']` ist möglich, aber nicht nötig; in allen anderen Gegenproben läuft axe-core nicht mit.

## Dauer

Gemessen am 26.12.2026 auf 4 Kernen, ein Browser zugleich, drei Läufe hintereinander: beide Geräte, hell und dunkel, alt und neu.

| Bean | Schritte | Chromium | WebKit | Gegenproben (Chromium, WebKit) |
|---|---|---|---|---|
| `alert` | 70 | 29 bis 33 s | 59 bis 63 s | 6 s, 17 s |
| `decimal` | 76 | 37 bis 40 s | 73 bis 83 s | 5 s, 15 s |
| `segmentedcontrol` | 60 | 33 bis 36 s | 46 bis 53 s | 4 s, 11 s |

Ein sichtbarer Zustand kostet rund 1 s in Chromium und 1,5 bis 2 s in WebKit. Dauert eine Bean länger als etwa eine Minute, zeigt `--times` den langsamen Schritt, und `--view` oder `--theme` teilt sie auf.

## Fallen

- **Nie auf Zeit warten:** `settle()` wartet auf Zeitgeber bis 1 s, Bewegungen und Bilder. Zeitgeber bis 3 s zieht es vor. Längere und jedes `setInterval` (automatisch speichern) laufen nur mit `elapse(ms)`, auch die Uhr geht nur dann weiter (an `autosave` erprobt).
- **Nach neuer Größe oder Schrift** stellt AppDesign die Lage bis zu 350 ms später noch einmal ein. Deshalb `resize` und `textSize` nehmen, nicht `setViewportSize`.
- **Fenster offen lassen:** Endet ein Schritt mit offenem Fenster, brauchen er und der schließende dasselbe `dark`, sonst fehlt dunkel das Schließen.
- **WebKit:** Jede Anfrage an die Seite kostet rund 25 ms. In Tabellen alles zu einem Fall in ein `page.evaluate` legen, dort gibt es `window.__idle()`.
- **Finger mit echter Dauer** (`fingerTipp`) hängt an der echten Zeit. Kommt das Bild unter Last zu spät, noch einmal versuchen und danach die Ereignisse angleichen, siehe `decimal`, ‚Finger auf ⓧ‘.
- **Zwei Browser zugleich** sparen auf 4 Kernen nichts (`decimal` in beiden: 108 s statt 113 s) und bringen Unruhe.
- **Rot auf ‚alt und neu‘** heißt: Die Prüfung ist falsch oder du hast einen alten Fehler gefunden. Fehler nicht beheben, sondern in die Stand-Datei, und dort nur alt gegen neu vergleichen lassen.
- **Ohne eigene Katalogseite** (`keyboardlayoutguide`, `measure`, `menu`, `sheet`): `catalog: '<andere Bean>'` nennt die Seite, auf der man sie sieht. Beispiel mit zwei Schritten: `v6/beans/sheet/test.mjs`, dort fehlt noch das meiste.
- **Schnellroll-Griff nach dem Schließen eines Fensters** (APD-209): Kommt nur auf einer Seite ein Roll-Ereignis an, steht der Griff dort unsichtbar im Aufbau. `contentScrolled()` im Griff von `textview` gleicht beide an.
- **‚Bild wich einmal ab, neu gezeichnet gleich‘** (APD-208) ist kein Fehler: WebKit hatte auf einer Seite einen Rest stehen lassen.
- **Service Worker** laufen hier nicht, weil der Katalog als Datei geöffnet wird. `serviceworker` bleibt bei `tests/offline.mjs`.
