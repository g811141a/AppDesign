# Vorschlag 2 von 4 aus UEBERGABE 0041: automatische Prüfung für APD-135/T-14 (AppDesign 0043)

**Stand 17.12.2026** · Vorschlag 1 (Modell ‚Programm‘ quer) hast du verworfen, er ist nicht eingetragen.

**Befund:**
- APD-135/T-14 aus der Testfall-Liste von 5.12.0 verlangt, dass die englischen CSS-Klassen die alten überall ersetzen. Gemeint sind `.beruehrt`, `.beruehrt-aus`, `.tippziel`, `.hebt`, `.schwebt` und `.ansage`. Keine alte Klasse darf in `v5/` oder in den Prüfungen bleiben.
- Geprüft wurde das in 0041 nur einmal von Hand (grep, `arbeit/APD-135 0041 Stand Hilfsagenten.md`). Eine feste Prüfung gibt es nicht.
- Kommt eine alte Klasse zurück (z. B. aus einer alten Vorlage), greift die Gestaltung still nicht mehr.
- Heute (grep dieser Sitzung): In `v5/`, `tests/` und im Reiselogbuch stehen die alten Namen nur noch in Kommentaren, die den Wechsel beschreiben.

**Vorschlag:** Die vorhandene Prüfung `schnittstelle-regeln` (R-1.14, `tests/schnittstelle.mjs`) bekommt zu `ALTE_NAMEN` eine Liste `ALTE_KLASSEN` (alt → neu).
- Sie meldet jede alte Klasse in Selektoren, `class`-Attributen und `classList` in `v5/`, der Vorlage und der App, Kommentare ausgenommen.
- Dazu kommt eine Gegenprobe: Eine eingeschleuste `.tippziel` wird rot.
- `schnittstelle-regeln` läuft im Vorlauf ohne Browser, deshalb wird der volle Lauf kaum länger (Vermutung: unter 1 s).
- 0 Nr. 1: Das erweitert eine vorhandene Prüfung, es entsteht keine neue.

**Einordnung:** als Nachtrag zum offenen Thema **APD-135** (Priorität 1 wie das Thema), keine neue Nummer. Umsetzen könnte ich es selbst (1 Datei, etwa 20–30 min).

**So macht es Apple:** trifft nicht zu, es geht um eine reine Prüfung.
