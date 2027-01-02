# P-147 – Rückmeldung des Nutzers (23.12.2026, Sitzung AppDesign 0061, im Chat)

Reiselogbuch 3.75.0 mit AppDesign 5.18.0, am Gerät geprüft. **P-147/0 bis P-147/5 ok.** Zwei Abweichungen, Wortlaut des Nutzers:

- **P-147/6 (iPhone hoch, Feld leeren):** ‚beim drücken von x erscheint ein submenü zum kopieren oder löschen des textes. Erst beim wiederholten drücken wird der text gelöscht.‘
- **P-147/7 (iPad hoch, gesperrtes Reiselogbuch):** ‚entsperren und x stehen nicht unter dem text sondern rechts daneben.‘

Ursachen suchen: P-147/6 Sitzung 0063 (`field`), P-147/7 Sitzung 0062 (Vorschau im schmalen Inhalt). 5.19.0 / 3.76.0 wird **nicht** veröffentlicht, bevor beides geklärt ist.

## Stand der Suche (23.12.2026, 00:35 UTC)

- **P-147/6:** Rollt beim Drücken auf das ⓧ etwas (Tastatur geht auf), verwirft die Bean `highlight` den Klick. Unser Fehler, im Versuch seit AppDesign 4.48.0. Behoben auf `bau-0063-p147` (dc52bb0, 0ae0053), Prüfungen
  APD-124/B-12 bis B-14. **Offen:** Ob das iOS-Menü damit verschwindet, zeigt nur das Gerät. Zweiter Weg (Leeren ohne Auswahl, Undo-Taste und drei Finger gehen verloren) ist Entscheidung des Nutzers.
- **P-147/7:** Mit Seitenleiste steht ‚Entsperren‘ in der Nachbildung immer unter dem Text. **Annahme:** quer geöffnet, dann gedreht, Safari meldet die neue Breite erst nach `resize`. Behoben auf `bau-0062-p147`, Prüfung
  S-79. Ohne Seitenleiste steht es gewollt daneben.
- **Weg:** 0063 führt beide in 5.19.0 / 3.76.0, danach voller Prüflauf bei 0061 (`/home/user/bau519`, vorher `git pull`). Veröffentlicht wird 5.19.0 erst nach einem Ja des Nutzers.

## Fragen an den Nutzer (morgens stellen)

1. War die Seitenleiste bei P-147/7 zu sehen?
2. Das gesperrte Reiselogbuch quer geöffnet und dann gedreht, oder schon im Hochformat geöffnet?
3. Gegenversuch: ein offenes Reiselogbuch quer öffnen und ins Hochformat drehen. Stehen die Tage als Kästen oder als Tabelle da? Ein Bildschirmfoto hilft.
4. 5.19.0 / 3.76.0 mit beiden Behebungen veröffentlichen, sobald der volle Prüflauf grün ist?
