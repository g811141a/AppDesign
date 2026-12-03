# Für die Übergabe der Sitzung AppDesign 0011 (Merkzettel der Hauptsitzung)

Was beim Schreiben von `UEBERGABE.md` und dem Starttext für **AppDesign 0012** nicht vergessen werden darf.

## Starttext

- **Wunsch des Nutzers (03.12.2026):** Der Starttext enthält den Schritt, die Einstellungen `autoContinueAtUsageLimit` und `idleCompaction` zu setzen.
  Grund: Sie liegen in `~/.claude/settings.json` im Container und gehen mit jeder neuen Sitzung verloren. Wortlaut im Starttext, direkt nach ‚Prüfe Modell und Aufwand … und Hooks;‘:

  > setze in ~/.claude/settings.json "autoContinueAtUsageLimit": true (bei einer Nutzungsgrenze warten und von selbst fortsetzen) und "idleCompaction": false (in Pausen nicht zusammenfassen);
