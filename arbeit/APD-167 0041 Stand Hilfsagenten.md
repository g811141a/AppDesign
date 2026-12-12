# APD-167 0041 Stand Hilfsagenten – Ursachen der Wackler APD-167, APD-168, APD-169

Sitzung AppDesign 0041 · Hilfsagent · nur Analyse (keine Änderung an Prüfungen, `v5/`, `index.html`, Werkzeugen)

## Erledigt

- Prüfumgebung eingerichtet (playwright 1.56.1 in `ReiseLogBuch/tests`, Chromium-Verweise 1194 → 1243).
- Prüfcode gelesen: `ablauf-blatt.mjs`, `ablauf-fenster.mjs`, `ablauf-drehen-iphone.mjs`; in `fassung/5.11.0/tests/ablauf.mjs` `checkSheet` (Tastatur-Teil
  APD-151/M-8, M-9), `safari.mjs` (`safariModell`, `safariDrehenHoch`), `ui.js` (`placeDialogs`, `viewportResized`, `noetig`, `feldZeigen`, `randOben`).
- Versuchsskripte (nur im Notizordner): `m9.mjs` (Tastatur schließen wie M-9, mit Bildzeiten und Animationszeit), `m8.mjs` (Feld antippen wie M-8 mit
  Protokoll aller Rollvorgänge), `last.sh` (Last: `ablauf-iphone` und `ablauf-blatt (iPad)` in WebKit in Schleife).
- `ablauf-blatt (iPhone)` WebKit allein: 1 Lauf grün (7:20 min).
- APD-167 (M-9) nachgestellt: Fazit iPhone hoch allein 0/3, unter Last 1/20 und 2/25 über 60 px. Befund: die Übergangs-Animation (`top`, 0,25 s) wird in
  WebKit unter Last mehrere Bilder lang nicht gezeichnet (Lage bleibt am Start, obwohl die Bildzeiten je 16 ms weiterlaufen), dann holt sie auf – ein Schritt
  von 80 bzw. 126 px.
- APD-169 (M-8) nachgestellt: iPhone quer Text 53, unter Last ohne Verzug 5/60 rot (2/20, 2/20, 1/20), mit Tastatur 100 ms nach dem Fokus 0/40.
  Befund: WebKit rollt den Inhalt nach dem Öffnen der Tastatur selbst um 38 px weiter (kein Aufruf aus JS), der Fehler bleibt (auch nach 2,1 s).

## Gerade dran

- APD-168 nachstellen (Chromium, `ablauf-drehen-iphone`, M-12 ‚Bild 1 Kopf 12 statt 10‘).
- Gegenläufe allein für APD-167 und APD-169.

## Nächste Schritte

1. APD-168 messen (allein, Bildprotokoll von `style.top`, Klassen, `--safe-top`).
2. Allein-Serien `m8.mjs` und `m9.mjs`; Lauf der echten Prüfungen unter Last, soweit die Zeit reicht.
3. Ergebnisdatei `arbeit/APD-167 0041 Ursachen Wackler.md` mit Möglichkeiten und Testfall-Listen.

## Prüfungen mit Ergebnis

| Lauf | Bedingung | Ergebnis |
|---|---|---|
| `ablauf-blatt (iPhone)` WebKit | allein | grün, 7:20 min |
| `m9.mjs` Fazit iPhone hoch WebKit | allein, 3 Wiederholungen | 0/3 über 60 px (größter Schritt 22–29 px) |
| `m9.mjs` Fazit iPhone hoch WebKit | Last (2 WebKit-Prüfungen), 20 + 25 | 1/20 (126 px), 2/25 (61, 80 px) |
| `m8.mjs` iPhone quer Text 53 WebKit | Last, 3 × 20 ohne Verzug | 2/20, 2/20, 1/20 rot |
| `m8.mjs` iPhone quer Text 53 WebKit | Last, 2 × 20 Tastatur nach 100 ms | 0/20, 0/20 |
| `m8.mjs` iPhone quer Text 53 WebKit | allein, 3 | 0/3 |
