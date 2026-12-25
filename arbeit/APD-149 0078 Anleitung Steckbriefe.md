# Anleitung: Steckbriefe füllen

**Stand 25.12.2026** · Sitzung AppDesign 0078 · Umsetzungsplan Schritte 1.2 und 1.5 · gilt zusammen mit `arbeit/APD-149 0078 Auftrag Hilfsagenten.md`

**Ziel:** In `v6/beans/<bean>/bean.json` steht alles, was heute an anderer Stelle über die Bean steht: Regeln, Erfahrungen, Quellen, Abweichungen. Die Schnittstelle ist schon eingetragen.

**Muster:** `v6/beans/expansiontooltip/bean.json`, vollständig mit Regel, Erfahrungen, Quelle und Abweichung.

## Gruppen

Jede Gruppe bekommt ein Agent. Die Zahlen stehen in `arbeit/umbau/distribution.json` unter `groups`, die Zahl `load` zeigt den Umfang.

| Gruppe | Beans |
|---|---|
| 1 | `field`, `textview`, `decimal`, `datepicker`, `dateformatter`, `validation`, `autosave`, `keyboardlayoutguide` |
| 2 | `searchfield`, `navigationbar`, `commands`, `expansiontooltip` (fertig), `largecontentviewer`, `highlight`, `longpress` |
| 3 | `sidebarlist`, `splitview`, `scrollanchor`, `swipeactions`, `recentlydeleted` |
| 4 | `menu`, `presentation`, `alert`, `sheet`, `sourcehighlight`, `notice`, `liveregion` |
| 5 | `scrollview`, `measure`, `emojibar`, `segmentedcontrol`, `guidedform`, `appearance` |
| 6 | `backup`, `storage`, `quicklook`, `application`, `serviceworker`, `pathmonitor` |

Die Grundlage (`base`) ist ein eigener Auftrag: 1.029 Sätze zu Farben, Schrift, Abgleich, Texten, Safari und Zusammenarbeit an AppDesign. Sie haben noch keinen neuen Ort in `v6/`.

## Je Bean

1. **Lesen:** `node arbeit/umbau/distribute.mjs --work <bean>`. Es nennt jeden Satz mit Kennung, die Regelnummern, Abweichungen, Quellen mit Fundstelle und Vergleichsbilder. Mehr brauchst du meist nicht. Fehlt der Zusammenhang, lies den genannten Abschnitt der Designrichtlinie, bei Quellen nur die Zeilen um den Link (`grep -n`).
2. **Gehört ein Satz woanders hin?** `node arbeit/umbau/distribute.mjs --move <Kennung> <bean>`, danach einmal `node arbeit/umbau/distribute.mjs`. Die Zuordnung ist zum Teil nach Stichworten entstanden, Fehler sind zu erwarten.
3. **Eintragen** nach der Tabelle unten.
4. **Titelzeilen nachweisen:** `node arbeit/umbau/distribute.mjs --prove-heads <bean>`. Es nennt, was in `title` oder `check` noch fehlt.
5. **Prüfen:** `--work <bean>` noch einmal: ‚0 von … Sätzen noch ohne Nachweis‘. Dann `node werkzeug/beans.mjs --check`.
6. Nach jeder Bean sichern.

## Wohin was kommt

| Inhalt | Feld |
|---|---|
| Regel mit Nummer | `rules`: `{ "id": "R-2.5", "title": "…", "text": "…", "check": "…" }`. `title` ist der kurze Text der Titelzeile, `check` die Spalte mit der Prüfung |
| Regel, deren Wortlaut woanders steht | `rules`: `{ "id": "R-1.13", "see": "base" }` oder statt `base` die Bean. `--work` schlägt die Zeile vor. Ist der Hauptort eine Bean, muss die Regel dort stehen |
| Zusicherung ohne Nummer (so verhält sie sich, so sieht sie aus) | `rules`: nur der Text |
| Erfahrung, Begründung, Technik, Verlauf (‚seit …‘, ‚bis …‘) | `notes` |
| Vorbild | `sources`: `title`, `url`, `checked`, `text` |
| bewusste Abweichung von Apple | `deviations`: `text`, `why`, `decided` (JJJJ-MM-TT) |
| Messwert zu Safari | nicht hier, sondern `tests/safari-facts.json` (Schritt 1.4) |
| Vergleichsbild | noch nicht eintragen, es kommt auf die Katalogseite. In der Stand-Datei nennen, was es zeigt |

Gehört eine Regel zu mehreren Beans, bekommt jede **ihre** Sätze unter derselben Nummer.

## Satznachweis

- **Möglichst wörtlich.** Ein Satz ist nachgewiesen, wenn er genau so in einem Text des Steckbriefs steht. Sternchen und Backticks lässt du weg.
- **Mehrere Sätze** dürfen in einem Text stehen. Das Werkzeug trennt an Punkt und Strichpunkt mit Leerzeichen danach. Setz deshalb nichts vor einen Satz, auch nicht die Nummer: Dafür gibt es `id`.
- **Doppelt oder umformuliert:** `node arbeit/umbau/distribute.mjs --prove <Kennung> <bean> "<Wortlaut im Steckbrief>"`. Der Wortlaut muss dasselbe sagen und schon dort stehen. Das Werkzeug sperrt die gemeinsame Nachweis-Datei, solange es schreibt. Von Hand ändern könnte Einträge anderer Agenten überschreiben.
- **Nie ‚obsolet‘ eintragen.** Das braucht ein Ja des Nutzers. Scheint ein Satz überholt, übernimm ihn trotzdem und nenn ihn in der Stand-Datei.
- **Die Regeltexte bleiben unverändert stehen.** Auch `bestand.json` änderst du nicht: Der Stand ‚umgezogen‘ kommt nach der Freigabe.
- **Die Zeile der Bean-Liste** braucht keinen Nachweis. Vergleich nur, ob jede Angabe im Steckbrief steht, vor allem Einzelheiten in Klammern.

## Quellen

- `text` ist eine **eigene Zusammenfassung** in ein bis drei Sätzen: was das Vorbild sagt und was wir davon übernehmen. Nie Text von Apple oder aus Büchern kopieren.
- `checked` ist der Tag, an dem jemand die Seite wirklich gelesen hat: das Datum des Dokuments, das sie nennt, oder heute, wenn du sie jetzt liest. Ohne Beleg leer lassen (`""`), das Werkzeug zählt es.
- Steht in den Dokumenten nichts zum Inhalt und ist die Seite nicht erreichbar, bleibt `text` leer. Nichts aus dem Gedächtnis schreiben.
- Jede Quelle steht genau einmal, bei der Bean, der sie zugeordnet ist. Passt sie nicht, nenn das in der Stand-Datei: Die Zuordnung steht oben in `arbeit/umbau/distribute.mjs`.

## Was leer ist

`node werkzeug/beans.mjs` nennt unter ‚Fehlt noch‘ alles Offene. Bei `menu`, `sheet`, `keyboardlayoutguide` und `measure` fehlen Bereich, Zusammenfassung, Version und meist `scope`, denn das legt erst der Umbau fest. Schlag etwas in der Stand-Datei vor, trag es nicht ein.

## Zum Schluss

- `node werkzeug/beans.mjs --check`, `node arbeit/umbau/distribute.mjs --check`, `node werkzeug/sentences.mjs --check`, `node werkzeug/bestand.mjs --check`
- `node tests/beans.mjs` einmal am Ende
- Ändert ein anderer Agent gerade eine Bean, kann `beans.mjs --check` kurz rot sein. Dann zählt, dass deine Beans nicht genannt werden.
