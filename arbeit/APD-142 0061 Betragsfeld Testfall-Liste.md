# APD-142 Betragsfeld – Testfall-Liste (Sitzung AppDesign 0061)

**Stand 22.12.2026** · Bau 3.73.1, RLB-138. Befund und Ursache: `arbeit/APD-142 0058 Entscheidungsvorlage.md`, Abschnitt 4. Prüfung `ablauf-preis-km` (`editMoney`), Gesamtausgaben und Preis des Quartiers, iPad quer und hoch, iPhone hoch und quer, Chromium und WebKit.

| Nr. | Handlung | Erwartet | gegen 3.73.0 |
|---|---|---|---|
| APD-142/T-41 | ‚234,00‘, Cursor vor die 2, ‚15‘ tippen | ‚15.234,00‘, gespeichert 15234 | rot (1.234,00) |
| APD-142/T-42 | ‚1.234,00‘, Cursor hinter die 2, Rücktaste, ‚9‘ | ‚1.934,00‘, gespeichert 1934 | rot (134,00) |
| APD-142/T-43 | leeres Feld, ‚1500,5‘ tippen | ‚1.500,5‘, gespeichert 1500,5 | grün, bleibt so |
| APD-142/T-44 | leeres Feld, ‚,5‘ tippen | ‚0,5‘, gespeichert 0,5 | grün, bleibt so |
| APD-142/T-45 | ‚1.000,00‘, die 1 löschen, ‚5‘ tippen | ‚5.000,00‘, gespeichert 5000 | rot (0,00) |

- APD-142/T-44 und APD-142/T-45 kamen beim Bau dazu: Bei ‚,5‘ setzt die App selbst eine 0 davor, und führende Nullen fielen weg, sobald die Ziffer davor gelöscht war.
- **Cursor in der Prüfung:** erst Fokus, dann 400 ms warten (AppDesign setzt den Cursor beim Fokus ans Ende, in WebKit etwas später), dann setzen und nachlesen, ob er dort steht (Hinweis aus Sitzung AppDesign 0056).

## Gegangene Kilometer (RLB-139)

Befund aus der Vorarbeit der Sitzung AppDesign 0061 (Zweig `vorarbeit-prio1`, Datei ‚0061 Gefundene Fehler‘). Gleiche Prüfung, gleiche Ansichten; gegen den Stand davor in Chromium alle rot.

| Nr. | Handlung | Erwartet | vorher |
|---|---|---|---|
| APD-142/T-46 | leer, ‚0,8‘ tippen, Häkchen | ‚0,8‘, gespeichert 0,8 | 8 |
| APD-142/T-47 | leer, ‚,5‘ tippen | ‚0,5‘ | 5 |
| APD-142/T-48 | ‚12,5‘, vorn ‚3‘ tippen | ‚12,5‘ | 31 |
| APD-142/T-49 | ‚12,5‘, hinter der 2 ‚3‘ tippen | ‚12,5‘ | 12 |
| APD-142/T-50 | ‚6,5‘, die 6 löschen, ‚7‘ tippen | ‚7,5‘ | 7 |
