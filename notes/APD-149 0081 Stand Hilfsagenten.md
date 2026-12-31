# Etappe 2: Stand der Hilfsagenten (Hauptsitzung führt diese Liste)

**Stand 31.12.2026** · geführt von Sitzung AppDesign 0081 · Auftrag für alle: `notes/APD-149 0081 Auftrag Hilfsagenten.md`

| Auftrag | Stand |
|---|---|
| Wackler APD-208 (`presentation`) und APD-209 (`textview`) | behoben von der Hauptsitzung, Gegenproben rot |
| 2.1 Probe `decimal`, Umbau und Versuch als Web Component (`… 0081 Auftrag 2.1 decimal.md`) | fertig, nachgeprüft mit zwei eigenen eingebauten Fehlern (`… 0081 Stand 2.1.md`) |
| 2.1 Versuch mit der Typprüfung | fertig (`… 0081 Versuch Typprüfung.md`), nachgeprüft mit eigener Probe-App |
| Aussehen ‚nur lesen‘ (B), Einheit blass (E), Prüfung fremder CSS-Klassen (`… 0081 Auftrag 2.1 Rest.md`) | fertig (`… 0081 Stand 2.1 Rest.md`) |
| Voller Lauf aller Beans nach 2.1 (Stand 7c71d53, vor dem Rest) | 151 von 152 Teilen grün, `field` · Chromium · iPhone hell wackelt, siehe unten |
| 2.2 Zweiter Ring (`… 0081 Auftrag 2.2 Zweiter Ring.md`) | fertig, nachgeprüft mit einem eigenen eingebauten Fehler (`… 0081 Stand 2.2 Zweiter Ring.md`) |
| 2.2 Erster Ring, 16 Beans | offen, beginnt in 0082 |
| Entscheidungen | Nutzer 31.12.2026, im Fenster: Web Components nein, B, E, VoiceOver nennt Pflichtfelder (Wortlaut in Designmodell 8 und R-5.3 geändert). Typprüfung nur für die Schnittstellen (Nucleus/E-55, Nucleus/E-56, Konzept 1.2.0) |

## Kleine Punkte für Etappe 2

- Übernommen aus `notes/APD-149 0078 Stand Hilfsagenten.md`: `generated.mjs` in 2.3 einbinden, eigene Meldung für `create()` mit unbekannter Bean in 2.4, `tools/mutation.json` beim Umzug eines Teils nachziehen, `closedby` beim Umbau von `sheet` und `presentation` ansehen, Gegenprobe zu D (`keyboardlayoutguide`, APD-151/M-8 und M-9).
- **Wackler `field`, ‚Tippdauer auf ⓧ‘, Chromium, iPhone hoch hell:** am 31.12.2026 im vollen Lauf einmal rot, die Seite stand auf einer Seite 1 px höher (`scrollTop` 496 statt 497). Danach zweimal ganz unter Last und einmal einzeln grün, nicht nachgestellt. Beim nächsten Fenster fragen: als APD-210 ins Backlog, Priorität 2? Beim Umbau von `field` mit ansehen.
- **Aus 2.1 Rest, mit Empfehlung, für das nächste Fenster:** leeres Feld nur zum Lesen ohne hellgraues Muster ‚0,00‘ (Empfehlung ja).
- **Ohne Frage, beim Umbau der Bean:** Schalter `.ad-appearance-dark` bekommt einen Namen der Grundlage (10 von 113 fremden CSS-Klassen) · `field` lässt eingefügten Text mit Leerzeichen in Felder nur zum Lesen · Aussehen ‚nur lesen‘ für alle Felder nach `field` · `segmentedcontrol`: zweites `refresh()` prüfen · `decimal`: Rücktaste hinter dem Tausenderpunkt mit nur einem Druck prüfen · Angaben für Typen (`type`) in `bean.json`, `tools/beans.mjs` muss das Feld erst kennen.
- **Für 2.3, aus dem zweiten Ring:** `sync` benutzt noch `dateformatter` und `presentation`. Lädt eine App `sync` ohne `quicklook`, ist `reportViewer` leer und der Abgleichbericht bricht ab: beim Vertrag der Anschlüsse eine klare Meldung vorsehen.
