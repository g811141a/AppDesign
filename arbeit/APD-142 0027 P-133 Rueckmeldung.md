# P-133 – Rückmeldung ‚nicht ok‘ (Sitzung AppDesign 0027)

Stand 05.12.2026

## Rückmeldung

- **P-133: nicht ok.** Welcher Testfall abweicht und was genau, frage ich im Fenster nach (0 Nr. 17).

## So gehe ich vor (0 Nr. 1)

1. Deinen Ablauf genau als feste Prüfung nachbauen: Ausgangszustand, Handgriffe, Safari-Eigenheiten einzeln und zusammen. Die Prüfung
   muss gegen den veröffentlichten Stand (Reiselogbuch 3.63.0, AppDesign 5.5.0) rot sein und bleibt für immer im vollen Lauf.
2. Erst dann beheben, dieselbe Lücke überall suchen und im Bericht nennen, auch warum die Prüfung den Fehler übersah (0 Nr. 11).
3. Die Korrekturversion kommt vor allem Neuen (0 Nr. 8), gebaut wird erst nach deinem ‚Ja‘ zur Bau-Frage (0 Nr. 21).
4. Gelingt das Nachstellen nicht, frage ich nach.

## Die Testfälle in Kürze (vollständig im Bericht 5.5.0)

- **P-133/0** Version prüfen: ‚Reiselogbuch · Version 3.63.0 · erstellt am … · AppDesign 5.5.0‘, kein Fenster ‚Neue Version wird geladen‘
- **P-133/1** Update von 3.62.0: alle Reiselogbücher und Einträge noch da
- **P-133/2** Start ohne Netz, iPad: startet in höchstens ~3 s, ‚Du bist offline‘, Zeile ‚Offline – alles bleibt auf diesem Gerät‘
- **P-133/3** Start ohne Netz, iPhone: dasselbe mit der Startliste
- **P-133/4** Netz kommt zurück, iPad: ‚Wieder online‘, die Offline-Zeile verschwindet
