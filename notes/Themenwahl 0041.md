# Themenwahl – AppDesign 0041

**Stand 12.12.2026** · Du hast ‚Anderes Thema mit Priorität 1‘ gewählt. Hier der letzte Stand der vier Themen laut Backlog (`node werkzeug/backlog.mjs APD-n`).

| Thema | Worum es geht | Letzter Stand im Backlog | Nächster Schritt laut Backlog |
|---|---|---|---|
| **APD-135** Konsolidierung 3 | Regeln abgleichen, Doppeltes entfernen, Bausteine kapseln (Paket 4: Prüfseite, Schnittstelle, `ui.js` in Module) | B-3.3 Schritt 2 (Felder auf der Prüfseite) gebaut in 4.69.0 (22.11.2026) | B-3.3 Schritt 3 Bedienung, danach den Baustein-Anteil der App mit Nachweis-Tabelle streichen, Schritt 4 Rest |
| **APD-136** AD-Beans | Sammelthema: alle allgemeinen Elemente als AD-Bean | Namen und `sourcehighlight` gebaut in 4.67.0 | Läuft praktisch über APD-142 weiter (Schritt 5 `quicklook`) |
| **APD-147** Schneller prüfen | Prüflauf verkürzen | B (grüne Ergebnisse gelten weiter) gebaut in 5.9.0 | E und B Variante b (über Versionen) entscheiden, Ausmustern neu bewerten – du hattest am 26.11.2026 festgelegt: APD-147 als letztes offenes Thema |
| **APD-149** Framework mit Steuer-Bean | Beans `commands` und `presentation` für alles, was erscheint und geht | Sitzung 0004 (27.11.2026): Schnittstellen-Teile bestätigt, Funde eingetragen | Laut Backlog offen: Kasten ‚Ereignisse‘ (zurückgestellt, du meldest dich), Listen-Ebene mit `v5/` nochmals prüfen |

## Empfehlung: APD-135, B-3.3 Schritt 3 Bedienung

- Zuerst eine Bestandsaufnahme: Ist Schritt 3 nach dem Umbau auf `v5/` und den AD-Beans seit 4.69.0 noch nötig oder schon teilweise erledigt? *Vermutung:* ein Teil ist durch die Beans aus APD-142 bereits abgedeckt – das prüfe ich zuerst.
- Danach Möglichkeiten mit Testfall-Liste, keine Bau-Frage in diesem Schritt.
- **Qualität:** hoch – Konsolidierung senkt die Fehlerwahrscheinlichkeit (Nachweis-Tabelle, Gegenprobe vor jedem Entfernen).
- **Token:** mittel – Lesen von Vorschlag 0149, Prüfseite und `v5/`.
- **Zeit:** eine Arbeitsdatei, kein Prüflauf.

Die anderen: APD-136 läuft über APD-142 mit; APD-147 hattest du ans Ende gestellt; bei APD-149 wartet der offene Teil auf deine Meldung.
