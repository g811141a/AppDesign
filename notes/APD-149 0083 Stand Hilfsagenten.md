# Etappe 2: Stand der Hilfsagenten ab Sitzung 0083 (Hauptsitzung führt diese Liste)

**Stand 31.12.2026** · geführt von Sitzung AppDesign 0083 · davor: `notes/APD-149 0082 Stand Hilfsagenten.md` (alte Fehler für 2.5 und Entscheidungen dort gelten weiter)

| Auftrag (`notes/APD-149 0083 Auftrag 2.3 Anschlüsse.md`) | Stand |
|---|---|
| Grundlage: `v6/base/errors.js`, Prüflauf `tests/ports.mjs` | fertig, von der Hauptsitzung. Mit einem Beispiel-Anschluss in einer Kopie in beiden Browsern grün, ein eingebauter Fehler rot, eine wirkungslose Gegenprobe wird gemeldet |
| Teil G: `files`, `share`, `print`, `network`, `update` | fertig (`… 0083 Stand 2.3 Teil G.md`), 296.000 Token, 56 min. Nachgeprüft mit zehn eigenen eingebauten Fehlern: neun rot, einer unbemerkt (letzte Frage vor ‚kein Netz‘ nicht gesperrt). Lücke geschlossen, danach alle 75 Gegenproben in beiden Browsern rot |
| Teil S1: `storage`, Datenbank, `days`, Fall A | fertig (`… 0083 Stand 2.3 Teil S1.md`), 347.000 Token, 92 min. Nachgeprüft mit zwölf eigenen eingebauten Fehlern: neun rot, drei unbemerkt, alle in der Datenbank, die noch keine Bean benutzt. Drei Fälle dazu, danach alle 39 Gegenproben in beiden Browsern rot |
| Teil S2: `sync`, `backup`, Fall B | fertig (`… 0083 Stand 2.3 Teil S2.md`), 398.000 Token, 58 min. Nachgeprüft mit 13 eigenen eingebauten Fehlern: zwölf rot, einer unbemerkt (‚Abgleichen‘ überschreibt den Stand eines zweiten Fensters). Fall und Gegenprobe ergänzt. Das Muster ‚Datei prüfen‘ war leer und ist neu erzeugt, ‚Speicher Meldungen‘ ist dazugekommen |
| Voller Lauf aller Beans | 156 von 156 Teilen grün in 74 min (39 Beans, beide Browser, iPad und iPhone, hell und dunkel, Stand `1b268f0`), auch `sheet` in WebKit. Danach änderte sich in `v6/` nur die Prüfung von `backup`, mit ihr ist `backup` in beiden Browsern und Ansichten wieder grün |

**Keine Erinnerungen in 0083:** Die Sitzung hat Tiefe 8 von 8, `send_later` ist dort gesperrt. Hält die Nutzungsgrenze die Agenten an, geht es erst mit einer Nachricht des Nutzers weiter. Nächste Rücksetzzeit bei Beginn: 01.01.2027, 00:30 UTC.

## Werkzeuge

- **`tests/ports.mjs`:** Eine Gegenprobe endet jetzt mit der erwarteten Meldung, und jeder Fall hat höchstens 60 s (Vorschlag aus S1). Läufe nach Anschluss teilen und nebeneinander starten: `share` 45 s in Chromium, 57 s in WebKit, `update` 18 s und 24 s.
- **`tools/layers.mjs`:** `URL.createObjectURL` gehört jetzt zum Anschluss `share`.

## Für den Nutzer, noch nicht gestellt

Vier Fragen mit Bildern und Empfehlungen: `notes/APD-149 0083 Fragen aus 2.3.html`.

## Erledigt von der Hauptsitzung

- Zentralkern-Architektur 1.2.1 und Umsetzungsplan 1.2.5 mit PDF.
- `tools/veroeffentlichen.mjs` startet bei Änderungen auch `tests/ports.mjs` (beide Browser), `v6/base/test.mjs` und `tests/generated.mjs`, `mutation.mjs` auch bei Änderungen in `v6/base`. Selbsttest grün, 125 Fälle.
- Dokumentprüfung mit der Probe-Kopie grün.

## Im Auge behalten

- **`sheet` in WebKit,** Schritt ‚Tastatur schließt zuerst‘: Bei S1 stand der Cursor einmal am Feldanfang, in 36 Wiederholungen und im vollen Lauf nicht mehr. Ursache ungeklärt.
- **Nicht am Gerät geprüft:** Teilen- und Drucken-Menü, Flugmodus, echter voller Speicher. Kommt in den Usertest 2.6.
- **Titel am iPhone:** ‚Speichern fehlgeschlagen‘ wird abgeschnitten, in 2.5 bei allen Meldungen mit ansehen (APD-204).
