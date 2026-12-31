# Sparvorschläge Token und Prüfzeit – Abgleich mit dem Backlog

**03.12.2026** · Sitzung AppDesign 0011 · Austausch mit dem Nutzer, noch nichts geändert

| Nr. | Vorschlag | Ersparnis (geschätzt) | Ähnliches offen im Backlog? | Empfehlung |
|---|---|---|---|---|
| V-1 | **Backlog beim Start nur mit Titelzeilen lesen**, einzelne Einträge erst bei Bedarf; lange Einträge kürzen (Verlauf in die `arbeit/`-Dateien, im Backlog nur Stand und Verweis) | ≈ 10k Token je Start, die auch in jedem weiteren Schritt mitgelesen werden (offener Teil heute 38.000 Zeichen, einzelne Zeilen über 4.000) | **Nein.** APD-135 Paket 2 ‚Lesekosten‘ und Paket 3 ‚Backlog‘ sind gebaut (4.61.0, Import 1.4.0), offen ist nichts dazu | neu, berührt 0 Nr. 15 (Wortlaut nach 0 Nr. 29) |
| V-2 | **Kürzere Sitzungen:** Übergabe früher als bei ≈ 300.000 Token und je Sitzung ein klar abgegrenztes Thema; große Arbeit in kleinen Aufträgen an Hilfsagenten | groß: Ein Schritt bei 250k Kontext kostet etwa zehnmal so viel wie bei 25k | **Nein.** Es gilt die Regel 0 Nr. 13 (300.000 Token) | neu, berührt 0 Nr. 13 |
| V-3 | **Bestandsaufnahme `index.html` → Beans** nach dem Bau: jeder Block Bean / bleibt in der App / unklar, mit Begründung; Bean nur bei sicherer Wiederverwendung | weniger Code je App, weniger App-Prüfungen | **Ja: APD-142** (Prio 2): rund 450 Zeilen, U-14 bis U-24, Reihenfolge J-1. Der Befund U-25 stammt vom 17.11., also vor APD-145 und v5/ | APD-142 ergänzen: Befund auf Stand v5/ neu, Priorität prüfen |
| V-4 | **Gemeinsame Grundwerte** (Gestaltung, Texte, Meldungen, Datenbeschreibungen) in AppDesign, die App nur mit Ableitungen | weniger Doppeltes, einheitlicher | **Teilweise:** APD-142 U-24 (allgemeines CSS), APD-58 (Bewegungswerte, später), APD-70 (Texttabelle, Prio 3), APD-136 (Feldarten `field`, `decimal`) | kein neuer Eintrag – in der Bestandsaufnahme (V-3) mit prüfen |
| V-5 | **Unveränderte Fassung nicht noch einmal prüfen:** Bean-Prüfungen nur, wenn eine AppDesign-Version die Bean ändert; die App prüft ihre eigene Logik und die Einbindung | voller Lauf geschätzt unter die Hälfte von 75–90 min | **Ja: APD-147** d) und 0 Nr. 2 (freigegeben 28.11.); APD-147 hat Prio 3 ‚als letztes Thema‘ | APD-147 ergänzen: Priorität höher, nach der Bestandsaufnahme |
| V-6 | **Während der Arbeit nur in WebKit prüfen**, beide Browser erst beim Veröffentlichen (`los`) | Prüfzeit während der Arbeit ≈ halbiert | **Nein.** APD-147/M-1 will das Gegenteil (Vorprüfung in beiden vor `los`), b) WebKit auf macOS ist etwas anderes | als Idee in APD-147 aufnehmen, berührt 0 Nr. 2 |

## Entscheidung

**Nutzer 03.12.2026, Sitzung AppDesign 0011, im Fenster:** alle vier in den Backlog – V-1 und V-2 als neue Einträge, V-3 (mit V-4) als Ergänzung von APD-142, V-5 und V-6 als Ergänzung von APD-147. Die Hauptsitzung schreibt sie nach dem Bau mit den übrigen Texten in `BACKLOG.md`.
