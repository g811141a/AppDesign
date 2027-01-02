# Versuch: Typprüfung mit TypeScript an `decimal`

**Stand 31.12.2026** · Schritt 2.1 (APD-149) · Zentralkern-Architektur 22.3, Nucleus/E-50 · TypeScript 7.1.2, nur im Notizordner, im Repo ist nichts geändert

## Empfehlung: nur für die Schnittstellen, erzeugt aus den Steckbriefen

Typen im Code aller Beans lohnen nicht. Eine Datei mit Typen aus den Steckbriefen lohnt: Sie findet falsche Einstellungen in Apps, die heute kein Werkzeug meldet, und kostet je Bean eine Zeile im Code und wenige Angaben im Steckbrief.

| Gemessen | Ergebnis |
|---|---|
| Echte Fehler im heutigen `v6/`, ohne Typen | **0** in 260 Meldungen: 13 unschön, 247 Fehlalarm |
| Echte Fehler in `decimal`, mit allen Typen | **0** |
| 32 eingebaute Fehler in drei Beans | Bean-Prüfung findet **30**, Typen im Code normal 18, mit `strict` 23 |
| davon **nur** durch Typen gefunden | **0**, mit engeren Typen 1 (Nr. 19, ein Tippfehler) |
| 8 eingebaute Fehler in einer App | Typen aus den Steckbriefen finden **8**, `layers.mjs` keinen, die Bean-Prüfung prüft keine Apps |
| 40 behobene Fehler in 5.16.1 bis 5.27.0 | gefunden hätte sie **1** (F-9, unbekannter Name). Den meldet `layers.mjs` seit Schritt 1.3 auch |
| Aufwand `decimal`, alles | 1.165 Bytes Kommentar (+9,7 %), 14 Zeilen mehr, mit `strict` bleiben 10 Meldungen offen |
| Aufwand `decimal`, nur Schnittstelle | 1 Zeile im Code (100 Bytes), 263 Bytes im Steckbrief |
| Laufzeit des Prüfers | 0,4 s für ganz `v6/`, 0,3 s für die App |

**Wirkung der Empfehlung**

| | Nur Schnittstellen (empfohlen) | Alle Beans mit Typen | Nichts |
|---|---|---|---|
| Qualität | falsche Namen, Werte und Ereignisse in Apps fallen vor dem ersten Test auf. Das hilft vor allem beim Umbau, wenn sich Namen ändern und Apps nachziehen | dazu Fehler in den Beans, die im Versuch die Bean-Prüfung auch fand | falsche Einstellungen bleiben still ohne Wirkung |
| Token, geschätzt | einmalig rund 40.000 für 39 Beans, danach je Bean fast nichts | einmalig rund 200.000, danach 4 bis 10 % mehr Code bei jedem Lesen | 0 |
| Zeit eines Agenten, geschätzt | rund 15 min, dazu Werkzeug mit Prüfung | rund 30 bis 60 min, dazu Änderungen am Code für `strict` | 0 |

**Grenzen der Empfehlung:** Im heutigen Reiselogbuch fand sie keinen Fehler (3.83.0: 12 Meldungen, keine wegen einer falschen Einstellung). Auch die Änderungsprotokolle nennen keinen solchen Fehler. Der Nutzen liegt also in der Zukunft. Steht eine Einstellung in einem eigenen Objekt und kommt mit `...MONEY` dazu, bleibt ein falscher Name darin unbemerkt (nachgestellt). Stellt eine App Beans künftig im Ablauf ein (Zentralkern-Architektur 5.5), passen dieselben Typen auch dort, gemessen ist das nicht.

## 1. Wie der Prüfer die anderen Teile sieht

- **Einfachster Weg, ohne Änderung am Code:** alle Dateien aus `v6/` einzeln übergeben, ohne `base/namespace.js`. Sie haben kein `import` und kein `export`, deshalb gelten ihre Namen für den Prüfer gemeinsam. Datei und Zeile der Meldung stimmen gleich.
- **Zweiter Weg:** das zusammengesetzte `ui.js` prüfen. Es bringt 303 statt 260 Meldungen, und die Zeilen passen nicht zu den Dateien.
- **Code unverändert:** Ohne Kommentare ist `decimal` mit und ohne Typen Zeichen für Zeichen gleich. Die Kommentare stehen aber in der ausgelieferten `ui.js`.

**Normal oder `strict`:** Normal prüft keine vergessenen `null` und keine falschen Namen an eigenen Objekten (`state.readonly` blieb unbemerkt). Erst `strict` findet sie, meldet dafür im heutigen Code 2.090 Stellen statt 260. In `decimal` bleiben mit allen Typen 10 übrig, weil `input` ohne Feld `null` ist. Die gehen nur mit geändertem Code oder abgeschalteten Zeilen weg. Eine abgeschaltete Zeile (`@ts-expect-error`) verdeckt auch echte Fehler: Bei ‚Abmeldung vergessen‘ war es so.

## 2. Typen aus dem Steckbrief

Ein Skript mit 25 Zeilen macht aus allen `bean.json` eine Datei `.d.ts` mit 34 Beans, die eine App anlegen kann. Für die Einstellungen reicht es zur Hälfte ohne neue Angaben:

| | Zahl | Typ ergibt sich | Angabe nötig |
|---|---|---|---|
| Einstellungen | 130 | 66 aus `default` oder `values` | 64 (`null`, Liste, Funktion oder kein `default`) |
| Methoden, Ereignisse, nur lesbar | 99, 45, 48 | nur der Name und die Felder, damit fallen falsche Namen schon auf | für jeden Wert |

- **Bei `decimal`** genügten sieben Angaben, z. B. `"type": "number | null"` bei `value` und `"change": "{ value: number | null }"`. `tools/beans.mjs` lehnt das neue Feld heute ab und müsste es kennen.
- **Gegenseitige Kontrolle:** Eine Zeile über `createDecimal` verbindet Code und Steckbrief: `/** @param {HTMLElement | null} element @param {DecimalOptions} [options] @returns {DecimalBean} */`.

## 3. Nutzen

**Heutiger Code ohne Typen, 260 Meldungen.** Einzeln angesehen sind 149, die übrigen 111 nur nach ihrem Muster eingeordnet.

| Gruppe | Zahl | Einordnung |
|---|---|---|
| Element zu allgemein (`dataset`, `style`, `closest`, `open` von `#dlg`) | 189 | Fehlalarm, das Element ist bekannt oder mit `?.` geschützt |
| Einstellung ohne Vorgabe wegen `= {}`, Eigenschaft erst später ergänzt | 35 | Fehlalarm |
| Namen (`alert`, `AD_VERSION`, `onDialogOpen`), Datum, Parameter mit leerer Vorgabe und Übriges | 23 | Fehlalarm |
| Zahl statt Text an `setAttribute` und `opacity`, Werte an Funktionen gehängt (`placeDialogs.top`), überflüssiger Parameter (`layout(…)` in `presentation`, Zeile 131) | 13 | unschön, ohne Wirkung |

Mit `strict` sind 1.490 der 2.090 Meldungen ‚Typ fehlt‘ und 251 ‚kann `null` sein‘. Davon betreffen 155 feste Teile der Seite wie `#dlg`, `visualViewport` und das Ziel eines Ereignisses. Von den übrigen 96 sind 32 angesehen (jede dritte): kein Fehler.

**Eingebaute Fehler.** n = Typen normal, s = nur mit `strict`, – = nicht gefunden. Ohne Typen fand der Prüfer nur Nr. 13, mit der Schnittstelle Nr. 13 und 17, `layers.mjs` keinen, `beans.mjs` nur Nr. 17. Bean-Prüfung in Chromium, iPad, hell. Nr. 2 und 19 fänden engere Typen auch (nachgestellt).

| Typen | Bean | Fehler |
|---|---|---|
| n | ja | **`decimal`:** 1 `split(max, raw)` vertauscht · 3 `setError(input, Text, message)` vertauscht · 4 `Number(…)` vergessen · 5 `group(Number(int))`, Zahl statt Text · 11 `classname` · 12 `setSelectionRnage` · 13 `return` vergessen in `digits` · 16 Ereignis `{ number }` · 17 Methode umbenannt, Steckbrief nicht<br>**`segmentedcontrol`:** `scrolLeft` · Ereignis `{ value, select }` · Element statt Wert<br>**`scrollview`:** zwei falsche Namen · Aufruf ohne `()` · Text statt Merker · Ereignis `{ top }` · Element statt Lage |
| s | ja | **`decimal`:** `null` vergessen bei 7 `error` ohne Feld, 8 `focus()` ohne `?.`, 9 Ergebnis von `normalize()` · 10 `state.readonly` · 14 `return` vergessen in `string()` |
| – | ja | **`decimal`:** 2 `setError(message, input, …)` vertauscht, beide sind Elemente · 6 `null` vergessen bei `value` ohne Feld · 15 `return` vergessen vor `reject()` · 18 `label` nicht gesetzt · 20 `>=` statt `>` · 21 `{ signal: ended }`<br>**`scrollview`:** Breite und Höhe vertauscht |
| – | **nein** | **`decimal`:** 19 Tippfehler `'deleteContentBackwards'`<br>**`segmentedcontrol`:** `fertig.get(strip)` ohne `()` |

**App:** falsche Einstellung `maximumFractionDigit`, `'1'` statt `1`, `value = '12,5'`, `on('input')`, `({ number })` im Ereignis, `setFocus()`, `createSplitview` ohne `secondary`, `AD.createDecimla`: alle gefunden, das letzte nur mit der Liste der Namen. Ob die Prüfungen des Reiselogbuchs sie auch fänden, ist nicht gemessen.

**Änderungsprotokoll:** 15 Versionen, nach eigener Zählung 40 behobene Fehler im Code oder Aussehen. Fast alle sind Fehler in Ablauf, Lage, Zeit oder Zusammenführen. Einziger Treffer ist F-9 (`GROSS_SEL is not defined`), nachgestellt: TypeScript meldet ihn ohne Typen, `layers.mjs` ebenso.

**Nebenbei gefunden, zwei Lücken in Bean-Prüfungen:**
- **`decimal`, Nr. 19:** Der Fall ‚Rücktaste hinter dem Tausenderpunkt‘ drückt zweimal. Richtig und falsch enden gleich. Ein Fall mit einer Rücktaste würde es zeigen. Empfehlung: ergänzen.
- **`segmentedcontrol`:** Kein Fall ruft `refresh()` ein zweites Mal so auf, dass Verlauf und Pfeil neu entstehen müssen (Fehler aus 5.24.0), jedenfalls nicht in der geprüften Ansicht. Empfehlung: ergänzen.

## 4. Aufwand

| | `decimal` | `segmentedcontrol` | `scrollview` |
|---|---|---|---|
| Meldungen vorher, normal / `strict` | 3 / 57 | 0 / 8 | 30 / 131 |
| Meldungen mit Typen, normal / `strict` | 0 / 10 | 1 / 6 | **54 / 105** |
| Kommentar | +1.165 Bytes (9,7 %) | +488 Bytes (8,7 %) | +1.518 Bytes (3,9 %), nicht fertig |
| Zeit eines Agenten nach dem Lesen | 25 s, dazu die Schnittstelle | unter 20 s | 14 s, nur erster Durchgang |

Bei `scrollview` (506 Zeilen) **steigen** die normalen Meldungen von 30 auf 54, weil der Prüfer mit Typen mehr sieht. Ein echter Fehler fiel beim groben Durchsehen nicht auf. Solche Beans kosten also deutlich mehr als `decimal`.

**Hochrechnung auf 39 Beans** (437 KB Code, 1.825 Meldungen mit `strict`, also 32-mal `decimal`; ohne `serviceworker`, der eine eigene Umgebung braucht): 17 bis 42 KB Kommentar, rund 200.000 Token. Token und Zeiten sind geschätzt, nicht gezählt.

## 5. Wiederholen

1. `npm install --save-exact --ignore-scripts typescript@7.1.2` in einem Ordner außerhalb der Repos (35 MB). 5.9.3 bringt je eine Meldung mehr und braucht 2 s.
2. `tsc --ignoreConfig --noEmit --allowJs --checkJs --target esnext --lib esnext,dom,dom.iterable --strict false --pretty false <alle .js aus v6/ ohne namespace.js und serviceworker>`, dazu die erzeugte `.d.ts`.
3. Kommentare in `decimal`: `@param` an jeder inneren Funktion, `/** @type {HTMLInputElement | null} */` vor `input`, ebenso bei `number`, `message`, `selected`, `listeners` und `decimalInputs`. Dazu `@param` an `setFieldError` in `field`. Zwei Zeilen brauchen `@ts-expect-error` (`setProperty` mit Zahl, Schleife über `addEventListener`).
4. Eingebaute Fehler: je Stelle ersetzen, Meldungen mit denen vorher vergleichen, in einer Kopie des Repos `node tests/bean.mjs <bean> --view iPad --theme light`.

**Falls ja, die nächsten Schritte:** ein Werkzeug `tools/types.mjs` mit Gegenproben, das Feld für Typen in `beans.mjs` erlauben, die Angaben je Bean beim Umbau in Schritt 2 mitschreiben, die App beim Anheben ihrer Fassung prüfen.

**Nicht geprüft:** WebKit, iPhone und dunkel bei den eingebauten Fehlern, die Prüfungen des Reiselogbuchs, `serviceworker` mit Typen (dort 24 Meldungen ohne Typen, nicht eingeordnet), Beans außer den drei genannten.
