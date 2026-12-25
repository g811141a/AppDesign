# Probe 0.6 – Ergebnis

**Kurz:** Hinweis und Ablehnung kommen beide, beim Hilfsagenten wie in der Hauptsitzung. Sichern (Schreiben, Commit, Merge, Push)
ging in der Hauptsitzung nach der Ablehnung noch; beim Hilfsagenten ist das nicht geprüft.

## Hilfsagent 1 (Grenze 160.000)

- **Letzte gelesene Datei:** `probe/fuell-05.txt` (01 bis 05 einzeln und ganz gelesen; 06 bis 14 nicht aufgerufen)
- **Ablehnung:** keine, er hat nach dem Hinweis aufgehört
- **Hinweis im Wortlaut** (einer, nach `fuell-05.txt`):

  > PreToolUse:Read hook additional context: Kontext 155.343, Arbeitsgrenze 160.000: Bring den laufenden Schritt zu Ende und beginne nichts Langes mehr. Sichere dann deinen Stand und ende. (Zusammenarbeitsmodell 0 Nr. 13)

## Hilfsagent 2 (Grenze 120.000)

- **Letzte gelesene Datei:** `probe/fuell-03.txt` (3 Dateien ganz gelesen)
- **Hinweis im Wortlaut** (nach `fuell-03.txt`; danach hörte er zunächst auf):

  > PreToolUse:Read hook additional context: Kontext 110.371, Arbeitsgrenze 120.000: Bring den laufenden Schritt zu Ende und beginne nichts Langes mehr. Sichere dann deinen Stand und ende. (Zusammenarbeitsmodell 0 Nr. 13)

- **Ablehnung im Wortlaut** (Read für `fuell-04.txt`, auf ausdrücklichen Auftrag genau ein Aufruf):

  > PreToolUse:Read hook error: Kontext 134.052, Arbeitsgrenze 120.000 erreicht: Jetzt geht nur noch Sichern und Übergeben. Erlaubt sind .md-Dateien lesen und schreiben, Git zum Sichern. Schreib die Stand-Datei, committe, pushe und ende; ein neuer Hilfsagent macht weiter. (Zusammenarbeitsmodell 0 Nr. 13)

## Hauptsitzung (Grenze 160.000, nach dem Merge 400.000)

- **Letzte gelesene Datei:** `probe/fuell-04.txt` (01 bis 04 einzeln und ganz gelesen; 05 bis 14 nicht aufgerufen)
- **Hinweis im Wortlaut** (einer, nach `fuell-04.txt`):

  > PreToolUse:Read hook additional context: Kontext 148.592, Arbeitsgrenze 160.000: Bring den laufenden Schritt zu Ende und beginne nichts Langes mehr. Übergib danach. (Zusammenarbeitsmodell 0 Nr. 13)

- **Ablehnung im Wortlaut** (nach der Freigabe zum Fortsetzen). Abgelehnt wurde ein Bash-Aufruf, der `git status`, `git fetch`,
  `git log` und `git diff` verkettete, um die Änderungen auf dem Probe-Zweig vor einem Merge anzusehen:

  > PreToolUse:Bash hook error: Kontext 179.975, Arbeitsgrenze 160.000 erreicht: Jetzt geht nur noch Sichern und Übergeben. Erlaubt sind .md-Dateien lesen und schreiben, Git zum Sichern und create_session. Schreib UEBERGABE.md, committe, pushe und starte die neue Sitzung. (Zusammenarbeitsmodell 0 Nr. 13)

- **Read über der Grenze:** nicht geprüft, `fuell-05.txt` wurde nicht aufgerufen.

## Zusammenfassung des Gesprächs

Keine erkennbar. Auffällig war nur eine Markierung `tools-used-before-summary` (Inhalt: Read) direkt nach dem Lauf des
Hilfsagenten; ihre Bedeutung ist nicht geklärt.

## Sichern

Nach der Ablehnung gingen in der Hauptsitzung bei Grenze 160.000 noch: diese `.md`-Datei schreiben, Commit, `git fetch` mit Merge
und Push. Der Merge brachte die höheren Grenzen (400.000 Hauptsitzung, 120.000 Hilfsagenten); der Nutzer hatte ihn freigegeben.

**Auffällig:** Die neuen Grenzen galten sofort. Ein erlaubter Git-Merge kann die Sperre also in der laufenden Sitzung anheben.

## Nicht geprüft

- Read über der Grenze in der Hauptsitzung (abgelehnt wurde dort ein Bash-Aufruf) und die Grenze 400.000
- Sichern durch einen Hilfsagenten nach seiner Ablehnung
- `UEBERGABE.md` und eine neue Sitzung, die die Ablehnung verlangt: der Auftrag der Probe schließt beides aus
