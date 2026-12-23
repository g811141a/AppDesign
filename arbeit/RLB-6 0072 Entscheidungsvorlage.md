# RLB-6 – Ausschreibungstexte in Reiselogbücher umwandeln: Entscheidungsvorlage

Stand 24.12.2026 · Sitzung AppDesign 0072 · Testfälle: `RLB-6 0072 Testfall-Liste.md` · Ergebnis und Wortlaut: `0072 Ergebnis RLB-6.md`

## Worum es geht

Aus dem Text eines Veranstalters wird ein Reiselogbuch, für geplante und erledigte Reisen: Titel, Zeitraum, Reisemittel, je Tag das Programm im Wortlaut, Quartiere mit Ort. Alles andere bleibt leer.

**Form der Vorlagen:** PDF und Webseite, beides kommt vor (Antwort des Nutzers 24.12.2026 im Chat bei 0063: ‚Beides‘). Das spricht zusätzlich für a): Der Weg b) bekommt nur eingefügten Text; aus einem PDF mit Spalten oder
Tabellen kommt der oft durcheinander an, und ein PDF selbst zu lesen, müsste die App erst lernen.

## So macht es Apple

- **Kalender über visuelle Intelligenz:** Das iPhone liest einen Termin von einem Flyer oder Bildschirmfoto, zeigt ihn an, du kannst ihn vor dem Sichern bearbeiten. Ein Sprachmodell liest, der Nutzer sieht das Ergebnis vorher.
  Quellen: [Flyer](https://support.apple.com/en-by/guide/iphone/iph12eb1545e/ios), [Bildschirm](https://support.apple.com/guide/iphone/learn-iphone-screen-visual-intelligence-emvqp5vyxukx/ios). Das betrifft einzelne Termine;
  ein Beispiel für ein ganzes Reiseprogramm habe ich nicht gefunden.
- **Kurzbefehle:** Die Aktion ‚Modell verwenden‘ gibt Text an ein Modell auf dem Gerät, in Apples Cloud oder an ChatGPT.
  Quelle: [Kurzbefehle](https://support.apple.com/guide/shortcuts/use-apple-intelligence-in-shortcuts-tpg3vrvwmclv/ios).

## Möglichkeiten

| | a) Claude wandelt um **(Empfohlen)** | b) Die App liest eingefügten Text | c) Kurzbefehl mit Apple-Modell |
|---|---|---|---|
| Ablauf | Text, PDF, Word oder Foto im Chat anhängen, Fragen beantworten, Datei laden, ‚Abgleichen‘ | Text in ein Fenster einfügen, Vorschau, sichern | Text markieren, Kurzbefehl, Datei laden |
| Kann | jeden Aufbau, auch Fließtext, Tabellen, Fotos; fragt bei Lücken | nur Muster wie ‚1. Tag‘ oder Datum am Zeilenanfang | vermutlich viele Formen |
| Nichts erfunden | geprüft: jeder Satz wörtlich gegen den Text | ja, weil nur kopiert wird; falsch zugeordnet wird trotzdem | nicht geprüft |
| Ohne Claude, sofort | nein | ja | ja, Gerät mit Apple Intelligence nötig |
| Einbau | klein: nur ReiseLogBuch-Import, App unverändert | groß: Leser, Fenster mit Korrektur je Tag, Texte, Prüfungen in der App | mittel, außerhalb unserer Prüfungen |
| Voller Prüflauf der App | unverändert | länger (Schätzung: einige Minuten) | unverändert |

**Messung zu b)** an den zwölf erfundenen Beispielen mit einem einfachen Leser ohne Claude: Zeitraum in 9 von 12 richtig, Titel in 8 von 12. Tagestexte und Quartiere zusammen mit Titel und Zeitraum stimmten nur in 3 von 12
(Q-7, Q-10, Q-12). Schlimmer als eine Lücke: Bei drei Terminen zur Wahl nahm er still den ersten, beim Jahreswechsel ein falsches Jahr. Ein besserer Leser käme weiter, die Beispiele sind auch nicht repräsentativ; die Rückfragen
nimmt er dir aber nicht ab.

**Empfehlung a):** Der Weg mit Backup und Abgleich ist da und erprobt, die App bleibt schlank, und Rückfragen gehören bei diesen Texten dazu. Qualität: am höchsten. Token: je Ausschreibung ein kurzer Chat. Zeit: Minuten statt sofort.
b) lohnt sich erst, wenn du oft und unterwegs umwandeln willst; die Erkennung der Tagesmarken aus der Probe wäre dafür schon da. c) nicht: Das Ergebnis ist nicht prüfbar.

## Entscheidungen

| Nr. | Frage | Empfehlung |
|---|---|---|
| E-1 | Welcher Weg? | **a** |
| E-2 | Text für mehrere Tage (‚Tag 1–3‘) | **einmal am ersten Tag**, mit ‚Tag 1–3: …‘ davor; sonst stünde derselbe Text dreimal da |
| E-3 | Quartier an Folgetagen, wenn die Ausschreibung es nicht ausdrücklich sagt | **fragen**; ‚wie Vortag‘ von selbst nur bei Nächten, Tagesbereich, Tabelle, Hotelliste oder ‚Umzug‘ |
| E-4 | Quartier ohne Namen (‚Übernachtung in …‘) und Zusatz ‚o. ä.‘ | Feld **leer** bzw. nur der Name, der Satz bleibt im Verlauf; so stimmt der Link zur Karte und nichts geht verloren |
| E-5 | Reisepreis, Leistungen, Termine, Kilometer einer Wanderung | **nicht in Felder**: Gesamtausgaben und Kilometer sind Erlebtes; Kopf- und Fußteile nur ins Protokoll |
| E-6 | Reiseteilnehmer stehen nie in der Ausschreibung | **immer fragen**, wie bisher Pflichtangabe (I-7) |
| E-7 | Neue Regeln I-16 bis I-21 und Version 1.6.0 des Import-Repos | **ja**, Wortlaut in `0072 Ergebnis RLB-6.md` |
| E-8 | Webseite: nur der Link, als PDF oder als Text? | **PDF vom Veranstalter, sonst die Webseite als PDF sichern oder den Text kopieren**, vorher alle Tage aufklappen. Einen Link kann Claude in der Umgebung ‚Standard‘ nicht öffnen (fremde Seiten sind gesperrt); dafür müsste das Netz für jeden Veranstalter einzeln oder ganz geöffnet werden |
