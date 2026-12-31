# APD-142 Schritt 2 – Bericht des Hilfsagenten (AppDesign 0030)

**Stand 05.12.2026, 21:46 UTC** · Zweige AppDesign `vorbereitung-5.6.0` (`8578de4`), Reiselogbuch `vorbereitung-3.64.0` (`c51b323`), beide hochgeladen.

## Gebaut

- **AD-Bean `searchfield`** in `v5/ui.js` (+136 Zeilen) mit der Schnittstelle aus der Liste in 15, umgesetzt nach F-1 a. Das CSS steht in `v5/design.css` nur unter
  `.ad-searchfield…`, die Werte sind gleich geblieben. `mark` und `mark.ad-searchfield-current` liegen jetzt in `design.css`.
- **Reiselogbuch** `index.html` hat 126 Zeilen weniger, die **Vorlage** 81 Zeilen weniger. Beide legen je zwei Exemplare an.
- **Katalogseite** `katalog/searchfield.js` (neu).
- **Klassen umbenannt** (F-2 a): `.nb2` → `.ad-searchfield`, `.searchbox` → `-box`, `.smeta`/`.scount`/`.sclear` → `-status`/`-count`/`-clear`,
  `.navgrp` → `-navigator`, `mark.cur` → `mark.ad-searchfield-current`. Neu dazu kommen die inneren Klassen `-icon`, `-input`, `-clear-icon` und `-step`, weil
  `checkBeans` verlangt, dass jeder Selektor auf eine Klasse der Bean endet. Die ids bleiben gleich.
- **Prüfungen:** Die Selektoren sind auf die neuen Klassen umgestellt.
  - Q-9 `pruefseite.mjs`: Teil `suche` für die Vorlage.
  - Q-10 `katalog.mjs`: Ausprobieren auf der Katalogseite.
  - Q-11 `schnittstelle.mjs` (`sucheNurBean`): App und Vorlage nutzen nur die Bean.
  - Q-13: Gegenprobe ‚Sprung ohne Pause‘.
  - `doku.mjs` entfernt jetzt alle Ebenen geschachtelter Klammern in der Liste der AD-Beans (`ohneKlammern`).

## Prüfungen (Hilfsagent, nur die betroffenen)

| Prüfung | Ergebnis |
|---|---|
| 80 Läufe (Suche, Prüfseite, hig, Katalog, Bedienung u. a.), Chromium und WebKit | alle grün (45:22 min) |
| ablauf-jahre, -leer, -wischen, -zuletzt-geloescht, Chromium und WebKit | 12 von 12 grün |
| schnittstelle-regeln, version-regeln | grün |
| Gegenproben `suche:sprung` (Q-13), `pruefseite:umlauf`, `schnittstelle:markCss` | rot, wie verlangt |
| doku-regeln | nur die Texte der Hauptsitzung fehlen noch (CHANGELOG, Backlog, Versionsgeschichte) |
| **Q-12** Bilder 3.63.0 ↔ 3.64.0, hell und dunkel, Chromium und WebKit | **16 von 16 Paaren gleich, 0 abweichende Pixel**; dazu berechnete Stile in 5 Ansichten × 2 Browsern ohne Unterschied |

## Zu entscheiden

**1. `small mark` in `design.css` (neue Regel):**
- Bisher hatte die Vorlage kein eigenes `mark`-CSS. Ihre Treffer erschienen deshalb im Gelb des Browsers, und der aktuelle Treffer war nicht orange.
- Mit dem `mark` aus `design.css` steht in der Vorlage grauer Text aus `small` auf Gelb. Der Kontrast ist dann nur 3,99 bzw. 3,23 : 1, und R-10.2 wird rot.
- Der Hilfsagent hat deshalb ergänzt: `small mark { color: var(--ink) }` und `small mark.ad-searchfield-current { color: #000 }`.
- In der App steht `mark` nie in `small`; Q-12 zeigt, dass die App gleich bleibt.
- a) übernehmen (Empfohlen) · b) anders lösen.

**2. Der Vorlage fehlen ‚N Treffer‘ je Kachel und ‚beide Suchfelder offen = 1:1‘ (15.4):**
- Laut Muster ist das eine App-Regel. `checkListSearch` prüft die Vorlage darum mit `hits: null` und `both: false`.
- a) so lassen (Empfohlen) · b) die Vorlage ergänzen (macht die Version größer).

## Sonst auffällig (nicht geändert)

- `measureMenuItems` in der App nutzt `[data-ad-bean=searchfield]`, weil im Code der App kein `ad-searchfield` stehen darf (W-73).
- `.bbar .searchbox` hat jetzt keine Grundregeln mehr und wird weiterhin von nichts genutzt.
- Unverändert aus dem Muster: Das ⓧ erscheint im Inhalt und in der Liste unterschiedlich früh; ⌘G fehlt.

## Danach

Texte (CHANGELOG mit Testfällen, Backlog, Versionsgeschichten) → `fassung` → `stufe` → `los` (voll, im Hintergrund) → Bericht. Der Kontext hat 200.000
überschritten (‚⚠ Übergabe fällig‘). Übergeben wird nach 0 Nr. 13 erst, wenn die Version veröffentlicht und der Bericht gegeben ist.

## Nachtrag 22:05 UTC – Vorlage ergänzt (Entscheidung 2 b)

- `vorlage/index.html` 446 → 453 Zeilen. Neu sind (a) ‚N Treffer‘ je Kachel bei offener Suche, gezählt wie ‚1 von N‘ im Eintrag, und (b) beide Suchfelder
  offen = 1:1, in beide Richtungen und auch bei ⓧ. Die Schnittstelle der Bean bleibt unverändert.
- `checkListSearch` ist wieder ohne `hits: null` und `both: false`; die Prüfseite ruft es auf wie die App.
- Prüfungen: Prüfseite (alle 10 Teile), `schnittstelle-regeln` und `bean-katalog` in Chromium und WebKit, **27 von 27 Läufen grün** (9:11 min). Die Gegenprobe
  `pruefseite:umlauf` wird rot, wie verlangt. Commit `28627e3`.

### Zu entscheiden

**3. ‚0 Treffer‘-Kacheln in der Vorlage:** Die Liste der Vorlage filtert über den Titel und über alle Unterpunkte zusammen.
- Passt ein Eintrag nur über seinen Titel, oder stehen die Wörter in verschiedenen Unterpunkten, erscheint seine Kachel mit ‚0 Treffer‘.
- Das Reiselogbuch zeigt nur Kacheln mit mindestens 1 Treffer.
- a) als eigenes Thema ins Backlog, diese Version so abschließen (Empfohlen) · b) jetzt angleichen (noch ein Bauschritt).
