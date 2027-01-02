# APD-167 0041 Ursachen Wackler – APD-167, APD-168, APD-169

Sitzung AppDesign 0041 · Hilfsagent · 12.12.2026 · nur Analyse, nichts an Prüfungen, `v5/`, `index.html` oder Werkzeugen geändert.
Geprüfter Stand: Reiselogbuch `main` mit AppDesign-Fassung 5.11.0 (`fassung/5.11.0/ui.js`, `fassung/5.11.0/tests/`).

**Wie gemessen:** Versuchsskripte nur im Notizordner (Kopien, nichts im Repo): `m9.mjs` (Tastatur schließen wie `checkSheet` APD-151/M-9, je Bild Lage,
Bildzeit, `performance.now()`, `document.timeline.currentTime`, Übergangs-Animationen am Fenster), `m8.mjs` (Feld antippen wie `checkSheet` `tippen()`,
mit Protokoll aller Rollvorgänge und jedem `scrollTop`-Setzen aus JS samt Aufrufer), `d12.mjs` (Kopie von `ablauf-drehen-iphone.mjs` mit Bild- und
Ereignisprotokoll für M-3/M-12), `safari-x.mjs` (Kopie von `safari.mjs`, Dauer der Zwischenphase beim Drehen einstellbar). **Last:** zwei andere
WebKit-Prüfungen in Schleife (`ablauf-iphone`, `ablauf-blatt (iPad)`; bei einer Serie `ablauf-fenster`) plus der Versuch = 3 Browser = Kerne − 1 (4 Kerne).

## Übersicht

| Wackler | Ursache | belegt? | echter Fehler? | Empfehlung |
|---|---|---|---|---|
| APD-167 M-9 | WebKit zeichnet die Übergangs-Animation des Fensters unter Last mehrere Bilder lang nicht weiter (Lage bleibt am Start, die Bildzeiten laufen je 16 ms weiter), dann holt sie mit einem großen Schritt auf | belegt (Bildprotokoll) | nein (Browser unter Last; JS blockiert nicht) | Sprung je Bild um ‚gestockte Bilder‘ bereinigen, Übergang selbst prüfen (Möglichkeit 1) |
| APD-168 M-12 | Beim Drehen gleitet das Fenster (`.gleitet`) in der kurzen Zwischenphase (Höhe 914 mit Rand 62) Richtung 62 und von dort zurück; das erste Bild nach der Fensterhöhe 852 zeigt den Rückweg (11,8 statt 10 px) | belegt (Bild-/Ereignisprotokoll, Gegenversuch mit Phasenlänge) | ja, klein: das Fenster gleitet beim Drehen, obwohl nur die Tastatur gleiten soll | ui.js: nicht gleiten, wenn sich nur die Fenstergröße ändert; Prüfung mit langer Zwischenphase (Möglichkeit 1) |
| APD-169 M-8 | WebKit rollt den Inhalt nach dem Öffnen der Tastatur selbst um 38 px weiter (kein Aufruf aus JS); nur wenn die Tastatur im ersten Bild nach dem Fokus kommt | belegt im Nachbau; dass der rote Lauf dieselbe Ursache hatte: Vermutung | Vermutung: am Gerät nein (Tastatur dort ≈ 100 ms nach dem Fokus, in hoch gemessen) | Gerät quer messen, dann `aufVerzug` quer im Safari-Modell (Möglichkeit 1) |

---

## APD-167 – `ablauf-blatt (iPhone)` APD-151/M-9 in WebKit unter Last

### Befund

- Prüfung: `fassung/5.11.0/tests/ablauf.mjs` `checkSheet`, Zeilen 2373–2384: je Bild (`requestAnimationFrame`) `#dlg.top − offsetTop`, Sprung =
  größte Änderung zwischen zwei Bildern, rot über 60 px.
- Die App: beim Schließen der Tastatur setzt `viewportResized` die Klassen `gleitet runter` (ui.js, `viewportResized`), `placeDialogs` setzt
  `style.top` auf die Mitte; `design.css` Zeile 879: `dialog.gleitet.runter { transition: top .25s ease-in-out; }`.
- Wo sich das Fenster überhaupt bewegt (`m9.mjs`, WebKit, allein, je 3): Erfassen iPhone hoch 0 px (Inhalt lang, Fenster bleibt bei 10 px),
  Reiselogbuch einstellen hoch und quer 0 px, **Fazit iPhone hoch Weg 198–201 px in 13–15 Bildern, größter Schritt 22–29 px**, Fazit quer Weg 28 px (größter Schritt 3–4 px).
  (Der frühere rote Lauf in Sitzung 0011 nannte ebenfalls ‚Fazit‘, größter Schritt 105 px – `arbeit/APD-149 0011 Berichte Hilfsagenten.md` Zeile 345.)
- Häufigkeit (Fazit iPhone hoch, `m9.mjs`):

| Bedingung | Wiederholungen | über 60 px | größter Schritt |
|---|---|---|---|
| allein | 3 + 20 | 0 | 22–43 px |
| unter Last | 20 | 1 | 126 px |
| unter Last | 25 | 2 | 61 px, 80 px |
| echte Prüfung `ablauf-blatt (iPhone)` allein | 1 | grün | (7:20 min) |

- **Was im roten Fall passiert** (Bildprotokoll, Wiederholung 8 der ersten Last-Serie): ab Bild 0 steht `style.top` schon auf dem Ziel 212 px, Klassen
  `gleitet runter`, aber die gezeichnete Lage bleibt **13 Bilder lang (Bildzeiten −50 … 142 ms, je 16 ms) auf 16 px**; dann 16 → 143 (127 px in einem
  Bild), 173, 188, 199, 207, 211, 212. Die Bewegung dauert so 112 ms in 7 Bildern statt 192–240 ms in 12–15.
- Zweiter roter Fall (Wiederholung 24 der zweiten Serie, mit Animationszeiten): `document.timeline.currentTime` steht in den Bildern 0–3 still (184),
  danach in unregelmäßigen Schritten; die Übergangs-Animation `top` meldet `currentTime` 30, 30, 30, 30, 49, 49, 69, 86 – die Lage bleibt dabei auf 17 px.
  Ab Bild 8 folgt die Lage der Animation (78, 102, 120, …); Schritt 17 → 78 = 61 px, insgesamt größter Schritt 80 px.
- **Die Bildzeiten fallen nicht aus:** in allen Wiederholungen (allein und unter Last) liegen die `requestAnimationFrame`-Zeiten und `performance.now()`
  je 16 ms auseinander (Spalte `maxDt` höchstens 16 ms). Die JS-Seite läuft also pünktlich; es stockt die Animation im Browser.

### Ursache

**Belegt:** WebKit wendet die laufende CSS-Übergangs-Animation unter Last mehrere Bilder lang nicht an (Zeitleiste steht bzw. die Lage bleibt am
Startwert, während `requestAnimationFrame` pünktlich weiterläuft) und holt dann auf. Der Sprung entsteht in der Darstellung des Browsers, nicht in der App.
Die Vermutung im Backlog (‚Bilder fallen aus‘) trifft so **nicht** zu: es fallen keine Bilder aus – der Vorschlag ‚Sprung auf die Zeit zwischen den
Bildern beziehen‘ würde nichts ändern, weil die Zeit zwischen den Bildern immer 16 ms ist.

**Echter Fehler?** Nein (belegt, soweit messbar): die App setzt Ziel und Übergang einmal (Klassen und `style.top` stehen ab Bild 0 fest), ihr JS
blockiert die Bilder nicht. Allein ist die Bewegung gleichmäßig (größter Schritt 22–43 px).

### Möglichkeiten

1. **(Empfohlen) Sprung um gestockte Bilder bereinigen und den Übergang selbst prüfen** – `fassung/…/tests/ablauf.mjs`, `checkSheet`, Teil M-9
   (Zeilen 2377–2380): je Bild zusätzlich die Übergangs-Animation `top` am Fenster aufzeichnen (`getAnimations()`, `playState`, `currentTime`,
   `effect.getTiming()`). Ein Bild gilt als **gestockt**, wenn die Lage gleich bleibt, während ein Übergang `top` läuft. Der Schritt nach k gestockten
   Bildern zählt geteilt durch k + 1 (px je Bild). Dazu neu: läuft die Bewegung als Übergang, dann mit Dauer ≥ 150 ms (`GLEIT_MIN_MS`) und ohne
   Verzögerung (`delay` 0); eine Lageänderung **ohne** laufenden Übergang zählt voll.
   - Warum nicht schwächer: ein echter Sprung (Lage ändert sich ohne Übergang) bekommt keine Gutschrift und bleibt rot; ein Trick-Übergang (lange
     Verzögerung, dann 10 ms) ist durch Dauer und `delay` ausgeschlossen. Die Endlage (Mitte, ±2 px, M-19 Höhe) bleibt unverändert.
   - Gegenprobe: APD-167/T-2, T-3, T-4 unten.
   - Wirkung: Qualität gleich bzw. höher (zusätzlich Dauer und Verzögerung geprüft) · Token: einmal etwa 30 Zeilen in `ablauf.mjs` · Zeit des
     vollen Prüflaufs: unverändert (keine zusätzlichen Schritte; Wackler-Neuläufe entfallen, je etwa 7 min).
2. **Bei erkannter Stockung einmal neu messen** – gleiche Stelle: tritt ein Schritt über 60 px direkt nach gestockten Bildern auf, Tastatur noch
   einmal öffnen und schließen und neu messen (wie `offline.mjs` beim Absturz des WebKit-Netzprozesses).
   - Nicht schwächer: ein echter Sprung kommt auch beim zweiten Mal und bleibt rot. Aber: unter starker Last kann auch die zweite Messung stocken
     (Wackler seltener, nicht weg). Wirkung: Qualität gleich · Token wenig · Zeit: + wenige Sekunden nur im Fall.
3. **Schwelle je Bild erhöhen** (z. B. 130 px) – nicht empfohlen: ein echter Sprung von 100 px bliebe unentdeckt (schwächer).

### Testfall-Liste APD-167

- APD-167/T-1 `m9`-Nachbau als feste Messung: Fazit iPhone hoch, WebKit, unter Last (3 Browser), 20 Wiederholungen – kein Rot (vorher 3 von 45).
- APD-167/T-2 Gegenprobe: Übergang aus (`dialog.gleitet.runter { transition: none }` über eine Stilregel der Prüfung) – das Fenster springt etwa
  200 px in einem Bild ohne laufenden Übergang → rot.
- APD-167/T-3 Gegenprobe: Übergang mit `transition-delay: 200ms` und Dauer 10 ms → rot (Dauer unter 150 ms bzw. Verzögerung).
- APD-167/T-4 Gegenprobe: Endlage falsch (Fenster bleibt an der Lage bei offener Tastatur) → rot wie bisher (M-9 Mitte, M-19 Höhe).
- APD-167/T-5 allein: alle Fenster aus `ablauf-blatt` (Erfassen, Reiselogbuch einstellen, Neues Reiselogbuch, Fazit) iPhone hoch, quer, hell,
  dunkel, ‚Bewegung reduzieren‘ grün; Chromium und WebKit.
- APD-167/T-6 ‚Bewegung reduzieren‘: kein Übergang, Lage springt ohne Bewegung – der Fall wird wie bisher behandelt (kein Rot durch die neue
  Dauer-Bedingung; Bedingung gilt nur, wenn ein Übergang läuft).

---

## APD-168 – `ablauf-drehen-iphone` APD-129/M-12 in Chromium

### Befund

- Prüfung: `ReiseLogBuch/tests/ablauf-drehen-iphone.mjs` M-3/M-12 mit `safariDrehenHoch` (`fassung/5.11.0/tests/safari.mjs` Zeilen 339–355): hoch →
  quer (500 ms) → `safeOben(62)` → Höhe 914 (Fensterhöhe + Statusleiste) → **30 ms** → Bildaufnahme an → Höhe 852 → … ; gezählt werden nur Bilder ab der
  Meldung 852; jedes muss den Fensterkopf bei 10 px (±1 nach Rundung) zeigen.
- Häufigkeit:

| Bedingung | Läufe | rot | Meldung |
|---|---|---|---|
| echte Prüfung, allein, Chromium | 20 | 2 | ‚Bild 1/41 Kopf 12 statt 10‘ (beide Male) |
| Kopie `d12.mjs`, unter Last (WebKit-Last), Chromium | 20 | 1 | ‚Bild 1/39 Kopf 11.8 statt 10‘ |
| Kopie mit Zwischenphase 80 ms statt 30 ms | 5 | 4 | Kopf 14,5 / 17,7 / 22,1 / 25,8 statt 10 |
| Kopie mit Zwischenphase 0 ms | 5 | 0 | – |
| Zwischenphase 80 ms + nachgebildete Behebung (Fenster gleitet nur bei Tastatur auf/zu, 600 ms) | 5 | 0 | – |

  (Ein erster Nachbau der Behebung, der `.gleitet` nur im `vv resize` entfernte, war unvollständig – 4 von 5 rot, weil `placeDialogs` schon vorher über
  den ResizeObserver mit `.gleitet` lief; gezählt ist der zweite Nachbau.)
- **Was im roten Fall passiert** (Bildprotokoll): Bild 1 nach der Meldung 852: `style.top` 10px, gezeichnet 11,8 px, Klassen `wide gleitet runter`,
  eine Übergangs-Animation `top` läuft mit `currentTime` 0; im nächsten Bild ist sie weg und die Lage 10 px.
- Ereignisprotokoll (grüner Lauf, gleiche Abfolge): `top=62px` mit `gleitet runter`, `--safe-top` 62 (Höhe 914) → 28 ms später `top=10px`, gezeichnet
  10,5 px (Höhe 852). Das Fenster beginnt also in **jedem** Lauf, Richtung 62 zu gleiten, und gleitet von dort zurück; wie weit es kommt, hängt von der
  Länge der Zwischenphase ab (30 ms + Planungsschwankung). Ab 11,5 px rundet die Prüfung auf 12 → rot.
- Gerätemessung `arbeit/APD-129/messung-2026-11-14-0948.txt` Zeilen 22–25: die Zwischenphase (874) dauert am Gerät 27 ms (resize 19905, vv resize 812
  bei 19932).
- `.gleitet` setzt `viewportResized` bei jedem `vv resize`/`vv scroll`, solange ein Fenster offen ist (ui.js `viewportResized`, erste Zeile) – auch
  beim Drehen ohne Tastatur (das Safari-Modell meldet dann `vv resize`, safari.mjs Zeilen 255–259); die Klasse bleibt `GLEIT_AUF_MS + 50` = 550 ms.

### Ursache

**Belegt:** Beim Drehen gleitet das Fenster mit dem Übergang für die Tastatur (`gleitet runter`, 0,25 s) erst Richtung Zwischenlage (top 62 bei Höhe 914
und Rand 62) und dann zurück auf 10. Chromium verkürzt den Rückweg; das erste Bild nach der Meldung 852 zeigt noch den Rest (1,5–1,8 px bei 30 ms,
14–26 px bei 80 ms). Die Länge der Zwischenphase schwankt mit der Planung des Browsers – daher allein 2 von 20 und unter Last 1 von 20.

**Echter Fehler?** Ja, aber klein: das Fenster soll nur mit der Tastatur gleiten (R-1.12, Kommentar in `viewportResized`), gleitet aber auch beim
Drehen. Bei 27 ms Zwischenphase am Gerät sind es etwa 2 px für ein Bild (Vermutung: nicht sichtbar); dauert die Phase länger, wird es ein sichtbarer
Wackler (80 ms: bis 26 px). Deshalb **nicht die Prüfung lockern**.

### Möglichkeiten

1. **(Empfohlen) ui.js: beim Drehen nicht gleiten, Prüfung mit langer Zwischenphase** – `v5/ui.js` `viewportResized`: `.gleitet`/`.runter` nur setzen,
   wenn sich der Zustand der Tastatur ändert (`kbWar !== offen`) oder sie offen ist (Verschiebung durch Safari bei offener Tastatur); bei reiner
   Größenänderung (Drehen) und in `placeDialogs` aus dem `resize`-Hörer die Klasse vor dem Setzen von `top` entfernen (wie schon der Ausgleich
   `dTop`, APD-115/N-11). Dazu in `tests/safari.mjs` `safariDrehenHoch` eine Option `phase` (Standard 30 ms wie gemessen) und in
   `ablauf-drehen-iphone` M-3 ein zweiter Durchgang mit 100 ms.
   - Nicht schwächer, sondern schärfer: die Prüfung bleibt bei ±1 px und deckt mit der langen Phase das Gleiten sicher auf (gegen 5.11.0: 4 von 5 rot
     schon bei 80 ms).
   - Gegenprobe: APD-168/T-2 (5.11.0 mit langer Phase rot), T-5.
   - Wirkung: Qualität höher (echter kleiner Fehler behoben, Prüfung trennt sicher) · Token: ui.js wenige Zeilen, safari.mjs eine Option, eine
     Prüfung ein Durchgang mehr · Zeit: + etwa 1–2 s (die Prüfung dauert allein etwa 11 s).
2. **Nur ui.js ändern (ohne zweiten Durchgang)** – behebt den Wackler, aber die Prüfung bleibt bei 30 ms schwach trennend (ein Rückfall wäre wieder
   nur ein Wackler). Wirkung: Qualität etwas geringer als 1 · Token wenig · Zeit unverändert.
3. **Prüfung: ±2 px oder Bild 1 auslassen** – nicht empfohlen: verdeckt den echten Fehler (bei 30 ms Phase ist er genau 1–2 px).

### Testfall-Liste APD-168

- APD-168/T-1 Zwischenphase 30 ms (wie gemessen), Chromium allein 20 Läufe: grün, jedes Bild ab 852 Kopf 10 px.
- APD-168/T-2 Zwischenphase 100 ms: grün nach der Behebung; gegen den Stand 5.11.0 rot (Beleg: 80 ms 4 von 5 rot).
- APD-168/T-3 Zwischenphase 0 ms: grün.
- APD-168/T-4 Tastatur auf und zu gleitet weiter (R-1.12): APD-151/M-9 zeigt eine Bewegung über mehrere Bilder (Fazit iPhone hoch, Weg etwa 200 px),
  `checkGleiten` grün.
- APD-168/T-5 Gegenprobe: Rest der Verschiebung nicht weggenommen (APD-129, Fenster 62 px tiefer) bleibt rot (M-3).
- APD-168/T-6 dasselbe für Startliste (M-10) und Reiselogbuch (M-11) mit 100 ms Phase: grün; WebKit ebenso.

---

## APD-169 – `ablauf-fenster (Text 53)` APD-151/M-8 in WebKit unter Last

### Befund

- Prüfung: `checkSheet` `tippen()` (ablauf.mjs Zeilen 2342–2361): Feld antippen, **600 ms** warten, messen; Fall ‚eng‘ (Feld passt nicht über die
  Tastatur): Abstand Feldoberkante – Inhaltsoberkante muss gleich Umrandung/Schatten (25 px) sein (Zeile 2371).
- Nachbau `m8.mjs`: iPhone quer, Textgröße 53, Tageserfassung mit langem Inhalt wie `ablauf-fenster`, `#fPlace` antippen, Safari-Modell `auto`.

| Bedingung | Wiederholungen | rot | Lage im roten Fall |
|---|---|---|---|
| WebKit allein | 3 + 20 | 0 + 4 | −13 px statt 25 |
| WebKit unter Last | 20, 20, 20 | 2, 2, 1 | −13 px statt 25 |
| WebKit unter Last, Tastatur 100 ms nach dem Fokus (`aufVerzug` wie iPhone hoch) | 20, 20 | 0, 0 | – |
| WebKit allein, Tastatur 100 ms nach dem Fokus | 20 | 0 | – |
| Chromium allein | 20 | 0 | – |
| echte Prüfung `ablauf-fenster (Text 53)` | nicht gelaufen | – | (zu teuer für eine aussagekräftige Zahl, siehe unten) |

- In jedem roten Fall bleibt der Fehler: auch 2100 ms nach dem Antippen noch −13 px (Spalte ‚nach 2100 ms‘ gleich) – längeres Warten hilft nicht.
- **Was im roten Fall passiert** (Protokoll, Zeit seit dem Antippen): Playwright rollt das Feld ins Bild (3315) → ui.js `focusin` (`noetig`) setzt
  `scrollTop` 3408 und `knapp` 3408 (beides aus JS, mit Aufrufer protokolliert) → `focusin` → `vv resize` h=117 (Tastatur offen), Inhalt 3408, Feld
  25 px unter dem Rand (richtig) → **danach ein `scroll` auf 3446 ohne jeden Aufruf aus JS** (kein `scrollTop`, `scrollBy`, `scrollTo`,
  `scrollIntoView`) → Feld −13 px; im Bildprotokoll ab dem nächsten Bild 3446/−13 bis zum Ende. In grünen Fällen fehlt dieser letzte `scroll`.
- Der rote Lauf aus dem Probe-Prüflauf 5.9.0 meldete −4 statt 25 (29 px zu weit), der Nachbau 38 px zu weit; Feld 92 px hoch, Inhalt sichtbar etwa
  74 px (Tastatur ab 117 px).

### Ursache

**Belegt (Nachbau):** WebKit rollt den Inhalt des Fensters nach dem Öffnen der Tastatur selbst weiter, sodass das Feld über den oberen Rand rutscht.
Es passiert nur, wenn die Tastatur im **ersten Bild nach dem Fokus** kommt (Safari-Modell iPhone quer: `aufVerzug` fehlt, also `requestAnimationFrame`);
mit 100 ms Verzug 0 von 60. Chromium rollt nicht.

**Vermutung:** Es ist das zurückgestellte Sichtbarmachen des Felds mit Fokus (WebKit, vom Antippen, ohne `preventScroll`), das erst nach dem Verkleinern
des Fensters ausgeführt wird; ob es vorher oder nachher kommt, hängt von der Planung des Browsers ab. **Vermutung:** Der rote Lauf im Probe-Prüflauf
hatte dieselbe Ursache (gleiches Bild: Feld einige Pixel über dem Rand, bleibt stehen; anderer Betrag, weil der Zustand im echten Ablauf ein anderer ist).

**Echter Fehler?** Vermutung: am Gerät nicht – dort meldet Safari die Tastatur 95–110 ms nach dem Fokus (gemessen iPhone hoch, APD-127/W-3,
`arbeit/APD-127 Messung und Testfall-Liste.md` Zeile 59); für iPhone quer gibt es keine Messung, das Modell öffnet dort im nächsten Bild. Käme die
Tastatur am Gerät auch so früh, wäre es ein echter Fehler (Feld und Fokus-Umrandung oben abgeschnitten) – deshalb zuerst messen, nicht lockern.

### Möglichkeiten

1. **(Empfohlen) iPhone quer am Gerät messen, dann `aufVerzug` quer im Safari-Modell** – Messmodus wie APD-127/W-3 (Zeit vom Fokus bis `vv resize`,
   iPhone quer, Feld im Fenster). Danach `tests/safari.mjs` `SAFARI['iPhone quer'].aufVerzug` = gemessener Wert (iPad ebenso, falls gemessen).
   - Nicht schwächer: das Modell wird gerätegetreuer; M-8 prüft unverändert (25 px, ±1). Ergibt die Messung ‚im nächsten Bild‘, ist es ein echter
     Fehler → dann Möglichkeit 2.
   - Gegenprobe: APD-169/T-3, T-4.
   - Wirkung: Qualität höher (Modell belegt) · Token wenig (eine Zahl, Kommentar) · Zeit des Prüflaufs: + 100 ms je Antippen quer (vernachlässigbar);
     dazu ein Testfall (User) für die Messung am Gerät.
2. **App härten: nach dem Öffnen der Tastatur ein zweites Mal ausrichten** – `v5/ui.js` `viewportResized` (Zweig `offen && feld`): im nächsten Bild
   noch einmal `feldZeigen(feld)`, solange der Fokus gleich ist und kein Finger liegt. Fängt das Rollen des Browsers ab, auch falls es am Gerät
   vorkommt.
   - Nicht schwächer (Prüfung unverändert). Risiko: tritt das Weiterrollen auf, wird es als kurzer Ruck sichtbar (ein Bild falsch, dann richtig) –
     R-4.5 ‚Tastatur ohne Springen‘ (`checkTastaturStill`) müsste das zeigen. Wirkung: Qualität höher bei Unsicherheit · Token mittel (ui.js +
     Testfall) · Zeit unverändert.
3. **Prüfung: bei Rollen ohne Aufruf der App einmal neu antippen** – nicht empfohlen: verdeckt ein Verhalten, das am Gerät (ungemessen) echt sein kann.

### Testfall-Liste APD-169

- APD-169/T-1 Testfall (User) Messung am Gerät: iPhone quer (und iPad quer, hoch), Feld im Fenster antippen – Zeit vom Fokus bis zur Meldung der
  Tastatur (Messmodus).
- APD-169/T-2 Nachbau `m8` als feste Messung: iPhone quer, Text 53, `#fPlace`, WebKit unter Last 20 Wiederholungen mit dem gemessenen Verzug – kein Rot
  (vorher 5 von 60).
- APD-169/T-3 Gegenprobe: Umrandung nicht berücksichtigt (`fokusRand` → 0 in `noetig`/`feldZeigen`) – Feld 4 px unter dem Rand → rot (M-8 ‚eng‘).
- APD-169/T-4 Gegenprobe: Inhalt nach dem Öffnen der Tastatur 30 px weiter gerollt (eingeschleust) → rot (M-8), bei Möglichkeit 2 grün nur, wenn die
  zweite Ausrichtung greift.
- APD-169/T-5 M-8 in iPhone hoch und quer, Text 14 bis 53, alle Fenster aus `ablauf-blatt` und `ablauf-fenster`: grün in Chromium und WebKit.

---

## Nicht gemacht (Zeit und Token, 0 Nr. 31)

- Die echten Prüfungen `ablauf-blatt (iPhone)` (allein 7:20 min) und `ablauf-fenster (Text 53)` wurden nicht in Serie unter Last gezählt: bei etwa
  1 Rot in 5–20 Läufen bräuchte eine belastbare Zahl mehrere Stunden. Die Nachbauten zeigen dieselbe Stelle mit 20–60 Wiederholungen in Minuten.
- Keine Gerätemessung (iPhone quer, Tastaturverzug) – das ist APD-169/T-1.
