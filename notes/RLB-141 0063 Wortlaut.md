# Wortlaut zu RLB-141 (ein Aufbau, Tage als Kacheln)

Sitzung AppDesign 0063 · 23.12.2026 · **Freigegeben (Nutzer 23.12.2026, Sitzung AppDesign 0063, im Chat: ‚Ja‘) und in 5.24.0 / 3.81.0 eingesetzt.** Der Bau ist freigegeben (Nutzer 23.12.2026, Sitzung AppDesign 0061, im Chat) und in 5.24.0 / 3.81.0 fertig, nichts
veröffentlicht. Vorschau, HTML und PDF bleiben, wie sie sind (R-6.2).

## Designrichtlinie allgemein

| Nr. | Stelle | Bisher | Neu |
|---|---|---|---|
| 1 | R-6.6 | **Tabelle im schmalen Inhalt als Kästen:** Inhalt unter 700 px breit → Tabellen im Inhalt als Kästen, sonst Tabelle; Ausgabe und Vorschau unverändert; oben bleibt derselbe Eintrag | **Einträge immer als Kacheln:** Im Inhalt der App stehen Einträge auf jedem Gerät und in jeder Breite als Kacheln, eine Spalte, nie als Tabelle. Ein Aufbau gilt für alle Geräte, Formate und Zustände (aktiv, gesperrt, gelöscht). Tabellen gibt es nur in Vorschau und Ausgabe (R-6.2). Beim Drehen bleibt oben derselbe Eintrag (R-8.1) |
| 2 | R-6.1 | **Tabelle und Kasten in der App:** Kopf mit Kopfverlauf von oben nach unten, Linien zwischen allen Spalten, **Zebra je Tabellenzeile** (zusammengefasste erste Spalte = eine Zeile), gelbe Markierung ohne blauen Rand; Kasten mit Feldern (statt Tabellenzeile, R-6.6, R-1.10) mit Linien waagrecht … | **Kachel mit Feldern:** gelbe Markierung ohne blauen Rand; Linien waagrecht … (ab hier unverändert) |
| 3 | R-6.5 | **Bezeichnung im Kasten mit Feldern** | **Bezeichnung in der Kachel mit Feldern** (Rest unverändert) |
| 4 | R-6.7 | **Tabelle:** der Tabellenkopf haftet beim Rollen, Links ohne Unterstreichung, Zahlenspalten rechtsbündig | **Tabelle in Vorschau und Ausgabe:** Links ohne Unterstreichung, Zahlenspalten rechtsbündig |
| 5 | R-1.10 | steht Nebeneinanderliegendes untereinander, Tabellen im Inhalt als Kästen; | steht Nebeneinanderliegendes untereinander; |
| 6 | 15.13, dritter Punkt | Im Inhalt zeigt jede Tabelle ihre Zeilen als Kästen (15.17, `.box` mit `.kv`), wenn der Inhalt schmaler als 700 px ist (R-6.6, `compactWidth(#app)`) oder ab AX1 (R-1.10); Vorschau und Ausgabe bleiben Tabellen (R-6.2). Ein Wechsel wirkt wie das Drehen (R-8.1). | Im Inhalt der App stehen Einträge als Kacheln (`.box` mit `.kv`, R-6.6); Tabellen gibt es nur in Vorschau und Ausgabe (R-6.2). |
| 7 | 15.24, Aufbau (zu R-7.10) | über der Vorschau nur zum Lesen der Hinweis …; Den Inhalt der Vorschau zeichnet die App. | über dem Eintrag, der aussieht wie ein aktiver und nur zum Lesen ist, der Hinweis …; Den Inhalt zeichnet die App. |

R-7.10 selbst bleibt: ‚Antippen zeigt den Eintrag nur zum Lesen‘ stimmt weiter. In Abschnitt 9 entfällt der Punkt ‚Tabellenkopf bleibt beim Rollen direkt unter der Kopfzeile stehen …‘, in Abschnitt 3 heißt es beim
Umbau ab AX1 nur noch ‚Sprechblasen-Schaltflächen untereinander‘.

## Designrichtlinie Reiselogbuch

| Nr. | Stelle | Bisher | Neu |
|---|---|---|---|
| 8 | Abweichung 1 | Maps-Links der Lokale in der Spalte ‚Essen und Trinken‘ nur so hoch wie der Text (ca. 19 px) – auf dem iPhone auch in den Tageskästen; Grund: mehr Zeilenabstand in der Tabelle nicht gewünscht; im Kasten würde … | Maps-Links der Lokale in der Tageskachel nur so hoch wie der Text (ca. 19 px); Grund: eine größere Fläche würde das Antippen des Tages behindern |

## Text in der App

| Nr. | Stelle | Bisher | Neu |
|---|---|---|---|
| 11 | Fenster ‚Reiselogbuch einstellen‘, Hinweis unter den Spalten | Ausgeblendete Spalten fehlen in Tabelle, Tageserfassung und Ausgabe. | Ausgeblendete Spalten fehlen in den Tageskacheln, in der Tageserfassung und in der Ausgabe. |

## Frühere Festlegungen, die damit ersetzt sind

| Nr. | Festlegung | Bisher | Neu |
|---|---|---|---|
| 9 | RLB-125/J-7, RLB-125/J-8 (gesperrt) | nur die Vorschau als Seite; oben ‚PDF‘ und Teilen (blau gefüllt) | derselbe Inhalt wie im aktiven, nur zum Lesen; oben Teilen mit demselben Menü wie im aktiven |
| 10 | RLB-126/J-3 (gelöscht) | Vorschau nur zum Lesen | derselbe Inhalt wie im aktiven, nur zum Lesen; ohne Teilen |

## Danach getan

- Nr. 1: `hig` meldet jede Tabelle im Inhalt, nicht mehr nur unter 700 px; `compactWidth` steht nicht mehr in der Schnittstelle (nur noch innen in `splitview`).
- Nicht geändert, weil nicht im Entwurf: R-5.8, R-7.4, R-8.1, 15.2 und 13 nennen weiter den ‚Kasten mit Feldern‘ bzw. einen haftenden Tabellenkopf.
