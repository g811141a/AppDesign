# Auftrag Schritt 2.2, zweiter Ring: `backup`, `quicklook`, `recentlydeleted`, `storage`, `sync`

**Stand 31.12.2026** · Sitzung AppDesign 0081 · dazu gilt der gemeinsame Auftrag (`notes/APD-149 0081 Auftrag Hilfsagenten.md`), zuerst lesen

**Lesen:** Zentralkern-Architektur 4.1, 7.7, 15.10 · Umsetzungsplan Kapitel 5 · `notes/APD-149 0081 Anleitung Umbau.md` · `notes/APD-149 0079 Stand 1.3b Gruppe E.md`, Abschnitt ‚Fallen‘ und alles zur Dauer

**Nur die Bezüge lösen, sonst nichts umbauen.** Verhalten, Aussehen, Texte und die öffentliche Schnittstelle bleiben genau gleich. Der eigentliche Umbau dieser Beans kommt in 2.3 (Speicher, Abgleich) und 2.5. Auch die alten Fehler der fünf bleiben dafür liegen, die zwei beim Speichern gehören zu 2.3.

**Dateien:** `v6/beans/{backup,quicklook,recentlydeleted,storage}/`, `v6/ports/sync/`, eine neue Datei in `v6/base/`, `v6/order.json`, `notes/rebuild/known-cycles.json`, `notes/rebuild/dependencies.json`. Andere Dateien in `v6/base/` nicht ändern, dort arbeitet später der Agent für den ersten Ring.

## Die Bezüge

| Bezug | Heute | Vorschlag |
|---|---|---|
| `sync` → `recentlydeleted` | Tage und Restzeit (`recentlyDeletedDays`, `recentlyDeletedLeft`) | reine Rechnung in die Grundlage |
| `sync` → `quicklook` | Bericht: `createQuicklook`, `outputCss`, `PREVIEW_TITLE` | Ein Anschluss darf keine Bean rufen (4.1). Er liefert den Bericht nur zurück, anzeigen muss ihn eine Bean oder die App. Zeig den kleinsten Weg, bei dem Apps nichts ändern müssen |
| `recentlydeleted` → `backup` | `onDayChange` | in die Grundlage. Eine gemeinsame Uhr für alles Zeitgesteuerte kommt erst in 2.4 |
| `backup` → `sync` | `whenText` | in die Grundlage oder direkt `dateformatter` |
| `quicklook` → `backup`, `backup` → `storage`, `storage` → `sync` | `optional` und `ports` | im Code ansehen: Was davon ist echt, was nur ein Übergeben durch die App? |

Lässt sich ein Bezug nur mit einer Entscheidung lösen, die Schichten oder Schnittstelle ändert, bau ihn nicht um, sondern leg Möglichkeiten mit Empfehlung vor.

`sync` darf nach 4.1 auch sonst keine Bean benutzen, etwa `dateformatter`. Lös, was dabei klein ist, und schreib den Rest für 2.3 auf.

## Fertig, wenn

- `node tools/beans.mjs --known` zeigt keinen zweiten Ring mehr, `node tools/layers.mjs --check` meldet weniger bekannte Verstöße als vorher (heute 55), beide Zahlen genannt
- die vier Beans grün in beiden Browsern, geteilt nach `--view`, mit allen Gegenproben; der Abgleich mit `tests/abgleich.mjs` in der Weise, wie ihn das Reiselogbuch aufruft, falls das ohne Änderung dort geht
- `order.json` nennt die umgebauten Dateien mit Grund
- Stand-Datei `notes/APD-149 0081 Stand 2.2 Zweiter Ring.md`
