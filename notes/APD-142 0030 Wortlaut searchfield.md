# APD-142 Schritt 2 – Wortlaut für die AD-Bean `searchfield` (0 Nr. 29)

**Stand 05.12.2026** · Sitzung AppDesign 0030 · nach den Antworten **F-1 a** (die Bean rollt nach oben und setzt den Fokus auf ‚Mehr‘; die Liste
rollt die App selbst, `scrollView: null`), **F-2 a** (Klassen werden nach `.ad-searchfield…` umbenannt), **Muster ok**.

Betroffen ist nur die **Designrichtlinie allgemein** (wird 5.6.0 mit dem Bau). An Zusammenarbeit, den beiden `CLAUDE.md`, R-1.13 und der Designrichtlinie
Reiselogbuch ändert sich nichts: Dort steht keiner der alten Namen (gesucht mit `grep`). Die alten Klassennamen stehen heute an genau drei Stellen der
Designrichtlinie (Zeilen 709, 781, 836); alle drei werden unten geändert.

---

## W-1 – Liste der AD-Beans (Abschnitt 15), neue letzte Zeile

**Alt:** (keine Zeile `searchfield`)

**Neu:**

| Kennung | Bereich | Anlegen | Eigenschaften (Standard) | Nur lesen | Methoden | Ereignisse | Regeln | Abschnitt |
|---|---|---|---|---|---|---|---|---|
| `searchfield` | Navigation und Suche | `AD.createSearchfield(root, …)` | `placeholder` (`'Suchen'`) · `navigator` (ein; aus = Listen-Form ohne Pfeile, die Eingabetaste schließt nur die Tastatur) · `hits` (`() => []`, Funktion → die markierten Treffer in Reihenfolge) · `row` (`''`, Selektor der Zeile, die beim Sprung unter die Suchzeile rollt; leer = der Treffer) · `offset` (`() => 0`, Höhe über dem Treffer, z. B. ein haftender Tabellenkopf) · `prefix` (`''`, Vorsilbe der ids) · `sourceItem` (`''`, Schaltfläche, die nach `dismiss()` den Fokus bekommt) · `scrollView` (`AD.scrollView`; `null` = die App rollt selbst) · `announcement` (Funktion → Text der Ansage, Standard ‚N Treffer‘ bzw. ‚Keine Treffer‘) · `text` (`''`, setzen ohne Ereignis, Sprung und Ansage) · `active` (aus, setzen ohne Ereignis, Rollen und Fokus) | `resultCount` · `highlightedResultIndex` · `words` | `html()` · `refresh()` · `present()` · `dismiss()` · `findNext()` · `findPrevious()` · `scrollToResult({ pause })` | `input` · `present` · `dismiss` | R-2.3, R-2.4, R-1.8, R-4.7, R-5.5, R-1.13 | 15.2, 15.4 |

## W-2 – Abschnitt 15.2 Suchfeld, Zeile ‚Zweck … Technisch‘

**Alt:**
> - **Zweck:** Suchen in der aktuellen Ansicht und in der zentralen Liste (15.4). **Technisch:** `.searchbox`, `.navgrp`;
>   `searchWords`, `findsAll`, `findsAny`, `markWords` (ui.js). Regel R-2.3.

**Neu:**
> - **Zweck:** Suchen in der aktuellen Ansicht und in der zentralen Liste (15.4). **Technisch:** AD-Bean `searchfield` (R-1.13, Liste in 15) – die App
>   legt zwei Exemplare an: eins im Inhalt mit Trefferführung, eins in der Liste (`navigator: false`); dazu `searchWords`, `findsAll`, `findsAny`,
>   `markWords` (ui.js). Die Bean rollt beim Öffnen und bei ⓧ ganz nach oben und gibt nach x ‚Suche beenden‘ den Fokus an ‚Mehr‘ zurück; was ein
>   Eintrag ist und wie gefiltert wird, legt die App fest. Regel R-2.3.

## W-3 – Abschnitt 15.4 Seitenleiste, Punkt ‚Suche in der Liste‘ (nur die Klammer)

**Alt:**
> … (wie 15.2, Platzhalter ‚In allen suchen‘, ⓧ, **ohne** Pfeile, rechts x ‚Suche beenden‘; `#side .side-search`), Fokus im Feld. …

**Neu:**
> … (wie 15.2, Platzhalter ‚In allen suchen‘, ⓧ, **ohne** Pfeile, rechts x ‚Suche beenden‘; AD-Bean `searchfield` mit `navigator: false`), Fokus im
> Feld. …

## W-4 – Abschnitt 15.5 Kapsel, erster Punkt (nur ‚Technisch‘)

**Alt:**
> Innenabstand 14 px. Technisch `.grp` (`.navgrp`). Regel R-3.2.

**Neu:**
> Innenabstand 14 px. Technisch `.grp` (die Treffer-Pfeile `.ad-searchfield-navigator`, 15.2). Regel R-3.2.

## W-5 – Regelkatalog R-2.3, nur Spalte ‚Prüfung‘ (Q-9)

Der Regeltext bleibt unverändert. Neu ist nur die Prüfseite der Vorlage, die Q-9 erweitert.

**Alt:**
> ablauf.mjs – `checkSearch`, `checkListSearch`, `checkSearchWords`, `checkSearchPlace`, Feld bleibt beim Tippen, `checkSearchTop`, `checkSucheBeenden`,
> `checkCmdF`

**Neu:**
> ablauf.mjs – `checkSearch`, `checkListSearch`, `checkSearchWords`, `checkSearchPlace`, Feld bleibt beim Tippen, `checkSearchTop`, `checkSucheBeenden`,
> `checkCmdF` · pruefseite.mjs (dieselben Prüfungen in der Vorlage)

---

- **Ohne Änderung:** R-1.13 (die Bean erfüllt sie mit F-2 a), R-2.4, R-4.7, R-5.5. Die Zeilen in der Versionsgeschichte und die Versionsnummer 5.6.0
  kommen beim Bau dazu (`vorbereiten`).
