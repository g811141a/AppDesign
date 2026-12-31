# Etappe 2: Stand der Hilfsagenten ab Sitzung 0083 (Hauptsitzung führt diese Liste)

**Stand 31.12.2026** · geführt von Sitzung AppDesign 0083 · davor: `notes/APD-149 0082 Stand Hilfsagenten.md` (alte Fehler für 2.5 und Entscheidungen dort gelten weiter)

| Auftrag (`notes/APD-149 0083 Auftrag 2.3 Anschlüsse.md`) | Stand |
|---|---|
| Grundlage: `v6/base/errors.js`, Prüflauf `tests/ports.mjs` | fertig, von der Hauptsitzung. Mit einem Beispiel-Anschluss in einer Kopie in beiden Browsern grün, ein eingebauter Fehler rot, eine wirkungslose Gegenprobe wird gemeldet |
| Teil G: `files`, `share`, `print`, `network`, `update` | fertig (`… 0083 Stand 2.3 Teil G.md`), 296.000 Token, 56 min. Nachgeprüft mit zehn eigenen eingebauten Fehlern: neun rot, einer unbemerkt (letzte Frage vor ‚kein Netz‘ nicht gesperrt). Lücke geschlossen, danach alle 75 Gegenproben in beiden Browsern rot |
| Teil S1: `storage`, Datenbank, `days`, Fall A | läuft |
| Teil S2: `sync`, `backup`, Fall B | beginnt nach S1 |

**Keine Erinnerungen in 0083:** Die Sitzung hat Tiefe 8 von 8, `send_later` ist dort gesperrt. Hält die Nutzungsgrenze die Agenten an, geht es erst mit einer Nachricht des Nutzers weiter. Nächste Rücksetzzeit bei Beginn: 01.01.2027, 00:30 UTC.

## Werkzeuge

- **`tests/ports.mjs`:** Eine Gegenprobe endet jetzt mit der erwarteten Meldung, und jeder Fall hat höchstens 60 s (Vorschlag aus S1). Läufe nach Anschluss teilen und nebeneinander starten: `share` 45 s in Chromium, 57 s in WebKit, `update` 18 s und 24 s.
- **`tools/layers.mjs`:** `URL.createObjectURL` gehört jetzt zum Anschluss `share`.

## Für den Nutzer, gesammelt für das nächste Fenster

- **Offline-Meldung, zwei alte Fehler** (Muster `notes/APD-149 0083 Muster Offline-Meldung.png`): über einem offenen Fenster schließt Antippen sie nicht · bei größter Schrift und im schmal geteilten Bildschirm liegt sie auf ‚Ans Ende‘. Empfehlung: beide beheben.
