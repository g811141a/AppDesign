# RLB-6 – Testfall-Liste: Ausschreibung → Reiselogbuch

Stand 24.12.2026 · Sitzung AppDesign 0072 · Probe auf Zweig `bau-0072-rlb6` (ReiseLogBuch-Import) · nur erfundene Reisen

## 1. Fälle der Wortlaut-Prüfung (`werkzeug/ausschreibung.mjs`, Aufruf `pruefen.mjs … --quelle <Text.txt>`)

| Nr. | Fall | erwartet |
|---|---|---|
| F-1 | Reisetitel und Reiseteilnehmer | stehen im Text oder sind mit `--vom-nutzer` als deine Angabe gekennzeichnet, sonst rot |
| F-2 | Beginn, Ende, Zahl der Tage, Datum neben ‚Tag n‘ | aus dem Text (Ende auch aus der Zahl der Tage) oder von dir, sonst rot |
| F-3 | Reisemittel | ein Wort im Text belegt es (‚Ausflug‘ ist kein Flug), sonst rot; genannte, nicht gewählte als Hinweis |
| F-4 | Wochentag und Datum | passen zusammen, sonst rot (falsches Jahr oder Fehler der Ausschreibung) |
| F-5 | Wetter, Wie war was?, Essen und Trinken, Kilometer, Preis, Fazit, Gesamtausgaben | leer, sonst rot |
| F-6 | jede Zeile im Verlauf | steht wörtlich im Text (Zeilenumbruch, Trennstrich, Art der Striche und Anführungszeichen zählen nicht) |
| F-7 | richtiger Tag | jede Zeile im Teil ihres Tages, in der Reihenfolge des Textes; Text eines Bereichs (‚Tag 1–3‘) einmal, am ersten Tag |
| F-8 | ganze Sätze | kein Satz ohne Anfang oder Ende (‚nicht im Preis enthalten‘ wird nie ‚im Preis enthalten‘) |
| F-9 | Quartier und Ort | wörtlich, am richtigen Tag, passend zur Hotelliste; ‚wie Vortag‘ nur nach einem Tag mit Quartier |
| F-10 | nichts verloren | jeder Tagesteil mit Text hat einen Eintrag; ausgelassene Sätze werden fürs Protokoll aufgelistet |
| F-11 | mehrere Reisen in einer Datei | rot: je Ausschreibung eine Datei |
| F-12 | Selbsttest | richtige Kurz-Ausschreibung grün, 30 Verfälschungen je rot im richtigen Fall |
| F-13 | PDF auslesen (`werkzeug/auslesen.py`) | Spalten in Lesereihenfolge, Tabelle mit Linien je Zeile mit ‚\|‘, Kopf- und Fußzeilen weg und gemeldet, Trennung am Zeilenende aufgehoben |
| F-14 | gespeicherte Webseite auslesen | Navigation, Fußteil und Skripte weg, aufklappbare Teile und Tabellen vollständig; nichts wird ausgeführt oder nachgeladen |
| F-15 | Abbruch beim Auslesen | eingescanntes PDF ohne Text und Ziel in einem Repo brechen mit Grund ab |

Dazu unverändert RLB-5/F-1 bis F-24 in der echten App (Chromium und WebKit, hell und dunkel).

## 2. Beispiele (erfunden, im Notizordner der Sitzung)

| Nr. | Aufbau | Besonderheit |
|---|---|---|
| Q-1 | ‚1. Tag:‘, Zeitraum im Kopf | Umzug am 5. Tag, Leistungen und Preis am Ende |
| Q-2 | ‚Tag 1–3:‘, ‚Tag 5 – 7:‘ | Bereiche, Titel in Großbuchstaben, ein Quartier nicht genannt |
| Q-3 | ‚1. Tag:‘ ohne Datum | drei Termine zur Wahl, Trennung am Zeilenende, keine Quartiere |
| Q-4 | Tabelle | Tag, Datum, Programm, Hotel, Mahlzeiten |
| Q-5 | Fließtext | ‚Am nächsten Tag‘, nur ein Datum |
| Q-6 | ‚1. Tag, Dienstag, 28. Dezember:‘ | Flug über Nacht hin und zurück, Jahreswechsel |
| Q-7 | nur ‚20.07.‘ am Zeilenanfang | Hotels ‚o. ä.‘, ein Quartier ohne Namen |
| Q-8 | ‚Samstag, 21. August‘ mit Aufzählung | Schiff als Quartier |
| Q-9 | ‚1. Tag:‘ | Hotelliste ‚1.–2. Tag: …‘ vor dem Programm |
| Q-10 | ‚Erster Tag‘ | ein Tag ohne Text, Flug und Mietwagen |
| Q-11 | ‚Tag 1 (03.12.)‘ mit Uhrzeiten | weiches Trennzeichen, Hotel am Ende |
| Q-12 | ‚2. und 3. Tag:‘ | keine Quartiernamen |

## 2a. Formen: PDF und Webseite (Antwort des Nutzers 24.12.2026 über 0063: ‚Beides‘)

| Form | Beispiele | Ergebnis |
|---|---|---|
| PDF | Kopf- und Fußzeile über mehrere Seiten (Q-1), zwei Spalten (Q-3, Q-6, Q-9), Tabelle mit Linien breit und schmal, ohne Linien breit (Q-4), Tage links und Text rechts, breit und eng (Q-2), Fließtext, auch mit Satz über den Seitenwechsel (Q-5), gedruckte Webseite (Q-12) | 12 grün |
| PDF | Tabelle **ohne Linien** mit umgebrochenen Zellen (Q-4) | rot: Text gerät durcheinander, Claude liest die Seite als Bild |
| PDF | eingescannt | Abbruch mit Hinweis |
| gespeicherte Webseite | aufklappbare Tage (Q-6), Tabelle (Q-4), Überschriften mit Listen (Q-8), Zeilen mit `<br>` (Q-11), Absätze mit Fettdruck (Q-7) | 5 grün |
| kopierter Text | alle zwölf Beispiele, Tabelle auch mit Tabulatoren (Q-4) | grün |
| Link | – | in der Umgebung ‚Standard‘ gesperrt (RLB-6/E-8) |

## 3. Am Gerät (Testfälle (User), wenn der Weg freigegeben ist)

1. **Geplante Reise:** Ausschreibung einer künftigen Reise im Chat anhängen, Fragen beantworten, Datei wie bei alten Reisetagebüchern mit ‚Backup laden‘ → ‚Abgleichen‘ übernehmen. Erwartet: Titel, Zeitraum, Reisemittel und jeder
   Tag wie in der Ausschreibung; Wie war was?, Essen und Wetter leer.
2. **PDF und Webseite:** je eine Ausschreibung als PDF und als Webseite (als PDF gesichert oder Text kopiert) umwandeln lassen. Erwartet: beide wie in 1.
3. **Quartiere:** Link zur Karte eines Quartiers antippen. Erwartet: Google Maps zeigt das richtige Haus.
