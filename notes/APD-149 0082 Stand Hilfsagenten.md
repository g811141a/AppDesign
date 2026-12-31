# Etappe 2: Stand der Hilfsagenten ab Sitzung 0082 (Hauptsitzung führt diese Liste)

**Stand 31.12.2026** · geführt von Sitzung AppDesign 0082 · davor: `notes/APD-149 0081 Stand Hilfsagenten.md` (kleine Punkte dort gelten weiter)

| Auftrag | Stand |
|---|---|
| 2.2 Erster Ring, Teil A: Seite, Messmodus, Aufräumen (`… 0082 Auftrag 2.2 Erster Ring.md`) | umgebaut und nachgeprüft (Code gelesen, eigene eingebaute Fehler), letzte Läufe der Benutzer-Beans offen |
| Teil B: Gesten | läuft seit 31.12.2026, eigener Klon im Notizordner |
| Teil C: Tastatur und Drehen | offen |
| Teil D: Fenster und Meldungen | offen |
| Voller Lauf aller Beans | offen, nach Teil D |

## Entscheidungen des Nutzers (31.12.2026, Sitzung AppDesign 0082, im Fenster)

Vorlage mit Bild: `notes/APD-149 0082 Fragen aus 0081.html`

- **Wackler `field`:** als APD-210 ins Backlog, Priorität 2.
- **Leeres Feld nur zum Lesen:** Strich ‚–‘ statt des hellgrauen Musters, ohne Einheit (Variante C).
- **Gilt für alle Eingabefelder.** Gebaut wird es zusammen mit dem Aussehen ‚nur lesen‘ für alle Felder beim Umbau von `field` (2.5), `decimal` dabei nachziehen, mit einem Fall in `tests/fields.mjs`.
- **Wortlaut noch offen,** wird mit den anderen Regeln der Etappe 2 vorgelegt. Entwurf für Designmodell 8: ‚Ein leeres Feld, das man nur lesen kann, zeigt einen Strich ‚–‘ ohne Einheit, kein hellgraues Muster. VoiceOver sagt ‚nicht eingetragen‘.‘ Der Satz zu VoiceOver ist ein Vorschlag, den der Nutzer noch nicht kennt.
