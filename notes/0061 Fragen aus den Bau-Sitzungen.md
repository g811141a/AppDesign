# Fragen und Befunde aus den Bau-Sitzungen (Sitzung AppDesign 0061)

**Stand 22.12.2026** · wird dem Nutzer gesammelt vorgelegt

## Offen für den Nutzer (Aussehen)

1. **Hinweis ‚gesperrt‘ bei sehr großer Schrift (0064):** Ab AX1 mitrollen statt oben stehen bleiben? Bei AX5 war er höher als der Bildschirm und verdeckte die Vorschau. Vorschlag: ja.
2. **Hinweis ‚gelöscht‘ (0064):** Symbol 26 statt 20 px, am iPhone ‚Wiederherstellen‘ 38 px eingerückt, am iPad hoch neben dem Text. Vorschlag: ja, dann sieht er aus wie ‚gesperrt‘.

Zu beiden kommen Bilder vorher/nachher von 0064.

## Selbst gefundene Fehler (Bericht zu 5.19.0)

- **0064:** Bei sehr großer Schrift ragten am iPad Schaltflächen aus dem Hinweis ‚gesperrt‘ hinaus. Behoben auf `bau-0064-stufe5`, kein Datenverlust.
- **0064:** Hinweis ‚gesperrt‘ bei AX5 höher als der Bildschirm, siehe Frage 1.

## Technisch von 0061 entschieden

- `backupFileOf` und `readBackup` bleiben über `AD.` für die Prüfungen erreichbar.
- Der Prüfzugang zum Setzen des Netzzustands entfällt, die Prüfungen lösen `offline` und `online` aus.
