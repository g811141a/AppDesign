# 5.27.0 läuft, Frage zum Wackler `ablauf-drehen-luecke` – AppDesign 0074

**Stand 25.12.2026**

## 5.27.0

0063 hat den endgültigen Stand gemeldet (1fbf837, Konzept 0.15.2 und Umsetzungsplan 0.4.9, beide Entwurf und nicht freigegeben). Der volle Prüflauf läuft seit 8:48 Uhr (Berlin). Veröffentlicht wird nur bei Grün.

## Wackler `ablauf-drehen-luecke` (Chromium, iPad, Schriftgröße xxxl)

- **Was war:** Im Prüflauf für 3.83.0 einmal rot unter Last, allein grün. Laut 0063 kam er schon in früheren Läufen vor.
- **Wo:** beim Vorbereiten der Prüfung, vor dem ersten Drehen. Sie rollt zum 20.08., oben stand aber der 12.08.
- **Vermutung:** Die Prüfung wartet nach dem Rollen fest 400 ms. Unter Last ist der Inhalt mit der großen Schrift dann noch nicht fertig. Die App ist vermutlich nicht betroffen, das Drehen am iPad war in P-158/1 ok.
- **Mögliche Behebung:** auf den ruhigen Zustand warten statt auf eine feste Zeit (Zusammenarbeit 0 Nr. 1, ‚Messen nach einer Bewegung‘), mit Gegenprobe.
- **Vorschlag:** ins Backlog mit Priorität 3. Er kam mehrmals vor, und jedes Mal kostet er einen zweiten Lauf. Gebaut wird nur mit eigenem Ja.
- **So macht es Apple:** entfällt, es geht nur um eine Prüfung.

## Backlog

Nächste Version 5.27.0: im Prüflauf · Offen im Backlog: APD-136, APD-142, APD-147, APD-149 (Priorität 1)
