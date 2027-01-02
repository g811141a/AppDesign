# APD-135 Schritt 4 – Nachtrag zum Wortlaut nach dem Bau (zur Freigabe, 0 Nr. 29)

**Stand 18.12.2026** · Sitzung AppDesign 0046. Grund: Bericht des Hilfsagenten (Stand-Datei `arbeit/APD-135 0046 Stand Hilfsagenten.md`, Abschnitt 4). Noch **nicht** freigegeben – die Sitzung 0047 legt es im Fenster vor, vor `los`.

## 1. R-1.13 – CSS der Bean (Prüfung W-72/W-73 ist schon gebaut)

- **Befund (Hilfsagent):** W-72 und W-73 waren strenger als der freigegebene Wortlaut. `:root.ad-appearance-dark …` (Zustand der Seite), `.ad-segmentedcontrol-scroll button` (Schaltflächen der App in der Bean) und die App-Zeile `:root.ad-appearance-dark #app .lockinfo` wären rot geworden. Er hat `cssUnterPraefix` in `tests/doku.mjs` eingeführt (Gegenprobe `beans:praefix`, rot mit W-72 und W-73).
- **alt (R-1.13):** ‚… eigenem Zustand und eigenem CSS nur unter `.ad-<kennung>…`; …‘
- **neu (Vorschlag):** ‚… eigenem Zustand und eigenem CSS nur unter `.ad-<kennung>…` – dazu ein Zustand der Seite, den die Bean an `<html>` setzt (`:root.ad-<kennung>-…`, auch im Stil der App), und Elemente, die die App in die Bean gibt (nach einer Klasse der Bean nur noch ein Element mit Typ-Selektor); …‘
- Andere Möglichkeit: die Prüfung wieder streng machen und das CSS umbauen (mehr Umbau, Bau würde länger).

## 2. Designrichtlinie 14, ‚Schnittstelle von ui.js‘ (Zeile 648–650)

- **Befund:** `ui.js` ruft `render()` der App nicht mehr für die Darstellung auf (Ereignis `change`); `render()` nennen dort nur noch Kommentare zu `isPhone()` und `keepPlace` (Aufruf durch die App selbst).
- **alt:** ‚Die App stellt bereit: `<dialog id="dlg">`, `<dialog id="msg">`, `render()`; optional `onDialogOpen()` (…). Ihre Daten legt sie mit der AD-Bean `storage` an; daraus liest `ui.js` `settings.appearance` (`auto` | `light` | `dark`) und `settings.glas` und speichert sie.‘
- **neu (Vorschlag):** ‚Die App stellt bereit: `<dialog id="dlg">`, `<dialog id="msg">`; optional `onDialogOpen()` (…). Ihre Daten legt sie mit der AD-Bean `storage` an; daraus liest die AD-Bean `appearance` `settings.appearance` (`auto` | `light` | `dark`) und `settings.glas` und speichert sie; nach jedem Wechsel meldet sie `change` (die App: `AD.appearance.on('change', render)`).‘
- **Vorher prüfen (0047):** ob `ui.js` `render()` sonst noch aufruft (`grep -n 'render(' v5/ui.js` ohne Kommentare).

## 3. Reiselogbuch `CLAUDE.md` Zeile 38 (Version 3.12.0 → 3.13.0, mit Zeile in der Versionsgeschichte)

- **alt:** ‚Schnittstelle zu ui.js `render()`, `onDialogOpen()` (Darstellung und Glas liest ui.js aus `storage`).‘
- **neu (Vorschlag):** ‚Schnittstelle zu ui.js `onDialogOpen()`; Darstellung und Glas über die AD-Bean `appearance` (`AD.appearance.on('change', render)`).‘

## 4. Ohne Regeländerung (Hauptsitzung darf, 0 Nr. 25 ‚offensichtliche Fehler‘)

- `tests/README.md` Zeile 175: Gegenprobe ‚Kopie der Vorlage mit `setAppearance`‘ → laut Hilfsagent nutzt die Selbstprüfung jetzt `pageStorage`; vor dem Ändern im Code nachsehen.
- `ALTE_NAMEN` in `tests/schnittstelle.mjs`: Zielwerte `darstellungMenuItem → appearanceMenuItem`, `wischHtml → scrollRowHtml` zeigen auf entfernte Namen – nur ein Hinweis, nicht geändert; im Bericht nennen.

## 5. Verhalten (für Bericht und CHANGELOG, entspricht dem Wortlaut)

- `change` kommt nach jedem Umschalten, auch beim Glas-Schalter und beim Gerätewechsel in ‚Automatisch‘ – die App baut dann zusätzlich neu auf; das Menü bleibt offen (geprüft).
- Ohne `storage` gilt die Wahl auf der Seite (bis 5.12.1 ohne Wirkung), gespeichert wird nichts.
- Reiselogbuch: 7 Aufrufe umgestellt (nicht 6 – `scrollRowHtml` fehlte in der Zählung des Wortlauts).
