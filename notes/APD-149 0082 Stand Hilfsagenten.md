# Etappe 2: Stand der Hilfsagenten ab Sitzung 0082 (Hauptsitzung führt diese Liste)

**Stand 31.12.2026** · geführt von Sitzung AppDesign 0082 · davor: `notes/APD-149 0081 Stand Hilfsagenten.md` (kleine Punkte dort gelten weiter)

| Auftrag | Stand |
|---|---|
| 2.2 Erster Ring, Teil A: Seite, Messmodus, Aufräumen (`… 0082 Auftrag 2.2 Erster Ring.md`) | fertig, 68 → 47 Bezüge, nachgeprüft mit vier eigenen eingebauten Fehlern (`… 0082 Stand 2.2 Teil A.md`) |
| Teil B: Gesten | fertig, 47 → 20 Bezüge, nachgeprüft mit drei eigenen eingebauten Fehlern, zwei Prüflücken geschlossen (`… 0082 Stand 2.2 Teil B.md`) |
| Teil C: Tastatur und Drehen | fertig, 20 → 6 Bezüge, nachgeprüft mit vier eigenen eingebauten Fehlern, alle rot (`… 0082 Stand 2.2 Teil C.md`) |
| Teil D: Fenster und Meldungen | fertig, 6 → 0 Bezüge, nachgeprüft mit vier eigenen eingebauten Fehlern, alle rot (`… 0082 Stand 2.2 Teil D.md`) |
| Voller Lauf aller Beans | 156 von 156 Teilen grün (39 Beans, beide Browser, iPad und iPhone, hell und dunkel, Stand 5e3515cb), auch `field`, das zuvor gewackelt hatte |
| Reiselogbuch in einer Kopie mit `v6/`: 25 Prüfungen zu Gesten, Tastatur, Drehen und Fenstern | 25 Prüfungen je Browser, WebKit alle grün, Chromium 24 grün. `ablauf-drehen-luecke` in Chromium war mit `v6/` in 2 von 8 Läufen rot, mit 5.26.0 in 0 von 6, dieselbe Stelle und dieselben Werte wie der Wackler APD-203. Dass der Umbau ihn häufiger macht, ist nicht ausgeschlossen. `ablauf-tastatur-still` braucht in der Kopie einen Verweis `tests/messungen` → `recordings` (Umbenennung auf dem Arbeitszweig) |

## Entscheidungen des Nutzers (31.12.2026, Sitzung AppDesign 0082, im Fenster)

Vorlage mit Bild: `notes/APD-149 0082 Fragen aus 0081.html`

- **Wackler `field`:** als APD-210 ins Backlog, Priorität 2.
- **Leeres Feld nur zum Lesen:** Strich ‚–‘ statt des hellgrauen Musters, ohne Einheit (Variante C).
- **Gilt für alle Eingabefelder.** Gebaut wird es zusammen mit dem Aussehen ‚nur lesen‘ für alle Felder beim Umbau von `field` (2.5), `decimal` dabei nachziehen, mit einem Fall in `tests/fields.mjs`.
- **Wortlaut noch offen,** wird mit den anderen Regeln der Etappe 2 vorgelegt. Entwurf für Designmodell 8: ‚Ein leeres Feld, das man nur lesen kann, zeigt einen Strich ‚–‘ ohne Einheit, kein hellgraues Muster. VoiceOver sagt ‚nicht eingetragen‘.‘ Der Satz zu VoiceOver ist ein Vorschlag, den der Nutzer noch nicht kennt.

## Alte Fehler aus dem ersten Ring, für 2.5

- **Zweiter Finger beim Zurückwischen (`splitview`) und beim Ziehen eines Fensters (`sheet`):** Seite bzw. Fenster bleibt rund 80 px verschoben stehen. Gibt es schon in 5.27.0, nachgestellt in Chromium mit nachgebildeten Fingern. Lösung: Der zweite Finger bricht ab wie `pointercancel`. Dem Nutzer am 31.12.2026 im Chat genannt.
- **`swipeactions`,** nur gelesen: Kommt das Ende einer Berührung nie an, bliebe langes Drücken gesperrt.
- **`scrollview.open()`** kurz nach dem Schließen eines Fensters rollt sofort zurück, weil die Seite noch 1,5 s festgehalten wird. Nachgestellt mit 5.26.0.

## Werkzeuge

- `assemble.mjs --check` merkt nicht, wenn ein umgebautes Stück in `order.json` an die falsche Stelle rutscht. Dafür gibt es jetzt `tests/listener-order.mjs`, mit Gegenprobe. Es vergleicht die Reihenfolge der Hörer alt gegen neu und merkt es, sobald sich diese dadurch ändert. Läuft am Ende jedes Schritts mit, noch von Hand.
- **Namen und Orte aus Teil D:** `OHNE_STAPEL` benutzt nur noch `alert`, steht aber in `base/focus.js`. `fokusZurueck`, `liveAnchor` und `messId` sind alte Namen.
- **`field` wirkt noch auf 21 Beans,** weil `sheet` die Funktion `field.sizeToFit` benutzt (Umsetzungsplan, Kapitel 5).
