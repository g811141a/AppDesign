# Vorschlag 3 von 4 aus UEBERGABE 0041: R-1.8 präzisieren (AppDesign 0043)

**Stand 17.12.2026** · Vorschlag 2 ist als Nachtrag zu APD-135 eingetragen.

**Befund:**
- R-1.8 im Regelkatalog (Designrichtlinie 17) nennt für Ansagen ‚über `announce()`‘.
- Seit 5.12.0 heißt die Methode `AD.liveregion.announce()`, sie gehört zur AD-Bean `liveregion` (Designrichtlinie 15). Die alte Funktion `announce` ist ersetzt.
- Der Satz ist also nicht falsch, aber ungenau. Er nennt weder die Bean noch den Namen, unter dem die App sie aufruft.
- Die Spalte ‚Prüfung‘ (`ablauf.mjs` – `ansage`) stimmt: Die Prüffunktion heißt weiter so.

**Wortlaut (0 Nr. 29) – nur dieser Satzteil in R-1.8, Spalte ‚Regel‘:**

| | Text |
|---|---|
| alt | **Ansagen** höflich über `announce()` (im obersten Fenster, sonst auf der Seite): … |
| neu | **Ansagen** höflich über die AD-Bean `liveregion` (`AD.liveregion.announce()`, im obersten Fenster, sonst auf der Seite): … |

Der Rest der Regel bleibt gleich.

**Einordnung:** Der neue Wortlaut kommt unter ‚Nächste Version‘ (AppDesign), wie APD-172 als reiner Text ohne Prüfzeit. Er geht mit dem nächsten Bau in die Designrichtlinie. Eine neue Nummer ist nicht nötig. Prüfung: `doku-regeln` (Katalog vollständig).
