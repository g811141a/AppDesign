# Veröffentlichen: AppDesign 5.26.0, Reiselogbuch 3.83.0, Import 1.5.1 – AppDesign 0074

**Stand 24.12.2026**

## Worum es geht

Du hast im Chat 0063 entschieden, 3.78.0 bis 3.83.0 gemeinsam als 3.83.0 zu veröffentlichen. Der Stand ist fertig. Das Ja zum Start brauche ich hier, weil dieser Chat das Veröffentlichen ausführt.

## Was sich in der App ändert

- **Tage als Kacheln:** Am iPad stehen die Tage hoch und quer als Kacheln wie am iPhone, die Tabelle in der App entfällt. Vorschau, HTML und PDF bleiben Tabellen.
- **Gesperrte und gelöschte Reiselogbücher:** dieselben Kacheln, nur zum Lesen, mit Hinweis darüber.
- **Geführte Erfassung:** Ein neues Icon im Fenster eines Tages führt Schritt für Schritt durch dieselben Felder.
- **Aussehen:** ein Schatten für alles, Ausgewähltes liegt flach, dunkler Modus mit mehr Kontrast, Menüs genau unter der Kopfzeile, schmale Quartierliste.
- **iPhone quer:** ‚Automatisch gespeichert um …‘ steht neben dem Titel, der Inhalt springt nicht mehr.
- **Schutz vor Datenverlust:** Zwei offene Fenster überschreiben sich nicht mehr. Vor über 30 Tagen Gelöschtes kommt beim Abgleich nach ‚Zuletzt gelöscht‘. Unlesbare Daten meldet die App.
- **Zwei Reisen im selben Zeitraum:** Titel und andere Angaben lassen sich ändern.
- **Neue Version:** eine Karte mit ‚Neu laden‘, zum ersten Mal zu sehen bei der Version danach.
- **Ohne sichtbare Änderung:** Suche, automatisches Speichern, Pflichtfelder und Listen kommen aus AppDesign.

## Was mit veröffentlicht wird

- **Import 1.5.1:** Das Prüfwerkzeug liest auch die Kacheln, das Format bleibt gleich. Es muss zusammen mit 3.83.0 auf `main`.
- **Zentralkern-Architektur 0.2.0:** Dein Entwurf zur Freigabe liegt als Text und PDF im Bean-Katalog, gekennzeichnet als Entwurf. Das Repo AppDesign ist öffentlich.

## Prüfungen

- **Hier geprüft:** Regeln zu Doku, Versionen und Schnittstelle grün (Chromium), keine undefinierten Namen in `ui.js` und `index.html`, Selbsttest des Imports grün gegen 3.83.0.
- **Laut 0063:** letzter voller Lauf in Chromium grün mit einem Wackler. In WebKit 115 von 120, die drei echten Fehler sind behoben und einzeln grün.
- **Noch offen:** Der endgültige Stand ist in WebKit noch nicht voll gelaufen. Das macht der Prüflauf vor dem Veröffentlichen.

## Ablauf nach deinem Ja

1. Voller Prüflauf in Chromium und WebKit, geschätzt gut zwei Stunden. Die Stufe voll schlägt das Skript vor.
2. Nur wenn alles grün ist: erst AppDesign, dann das Reiselogbuch, dazu der Import. Wird etwas bestätigt rot, veröffentliche ich nichts und melde mich.
3. Danach bekommst du den Bericht mit dem gemeinsamen Usertest P-158 (/0 bis /15). Er ersetzt P-150 bis P-153 und P-157.

Umsetzung: Dieser Chat macht es selbst, ohne Hilfsagenten.

## Backlog

Nach 5.26.0: 0 Punkte bereit · Offen im Backlog: APD-136, APD-142, APD-147, APD-149 (Priorität 1)
