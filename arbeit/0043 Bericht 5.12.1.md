# Bericht AppDesign 5.12.1 / Reiselogbuch 3.69.1

**Sitzung AppDesign 0043 · 18.12.2026**

## Bericht

AppDesign 5.12.1 und Reiselogbuch 3.69.1 sind veröffentlicht (`main` AppDesign `c13e0aa`, Reiselogbuch `1ed735a`, beide Pages-Läufe ‚success‘). Der volle Prüflauf war
grün: alle 202 Läufe in Chromium und WebKit in 109:03 min, davon 15 aus dem abgebrochenen ersten Start übernommen (gleiche Prüfsumme). Vorher dauerte ein voller Lauf etwa
137 min (UEBERGABE 0042); der Unterschied kommt vor allem aus APD-147/M-3 und APD-135/B-3.3, ist wegen der 15 übernommenen Läufe (zusammen rund 5 min) aber nur ungefähr
vergleichbar. In der App selbst ändert sich nur P-139/1 – alles andere sind Prüfungen und Regeltexte.

## Alle Änderungen

**P-139/1 – gewählte Kachel behält mit offenem Kontextmenü ihre Farben** (aus 0042)
- `v5/design.css`: der kleine Text der blauen Kachel bleibt weiß (85 %), auch während ihr Kontextmenü offen ist; R-7.1 ergänzt.
- Prüfung `ablauf-beruehren` P-139/F-1 bis P-139/F-3. HIG: entspricht HIG (der gewählte Eintrag bleibt lesbar, wie in Notizen und Dateien).

**Zusammenarbeit allgemein 3.27.0 mit APD-172** (aus 0042)
- 0 Nr. 30 Hilfsagent nur, wenn er sich lohnt, Erinnerung auf die Rücksetzzeit plus 5 min; 0 Nr. 21 Vorprüfungen in der Bau-Frage; 0 Nr. 1 Verweis. HIG: betrifft die App nicht.

**APD-147/M-3 – auf den Zustand warten statt fester Wartezeiten** (Hilfsagent 1)
- `ruhe()` prüft in jedem Bild (mindestens 100 ms und 3 Bilder ruhig, Obergrenze 5 s); `ruhig` wartet das Ende der Navigation ab; Drehen in `hig` über `rotateTo` mit mindestens
  400 ms nach dem resize (neue Meldung R-8.1 bei Obergrenze); `safe` drei Bildwechsel; Katalog wartet auf Adresse, Kopf und Inhalt.
- Neuer Nachweis `nachweisRuhe`, neue Gegenproben `pruefseite:ruheOhneMindestzeit`, `pruefseite:ruheOhneAnimation`, `masse:sicherrand`; Testfälle APD-147/T-29 bis T-34, alle
  Gegenproben rot in Chromium und WebKit.
- Stichprobe 9 Läufe: 2.219 s → 1.919 s (−14 %), feste Wartezeit 61 % → 36 %. HIG: betrifft die App nicht (nur Prüfungen).

**APD-135/B-3.3 Möglichkeit b – reine Doppelungen gestrichen, dazu APD-135/T-14** (Hilfsagent 2)
- 24 Aufrufe an 17 Stellen in `regeln-ablauf`, `ablauf-beruehren`, `kontextmenue-regeln`, die ein Katalog- oder Prüfseiten-Nachweis mit Gegenprobe schon belegt; jede Stelle
  behält mindestens eine Ansicht. Zusammen 129 s weniger in Chromium.
- Neue Gegenprobe `katalog:gesperrt`; `katalog:beruehren` verlangt APD-135/T-2 und APD-135/T-3; `schnittstelle-regeln` meldet alte CSS-Klassen (`ALTE_KLASSEN`, Gegenprobe
  `schnittstelle:alteKlasse`).
- Testfälle APD-135/T-14, T-17 bis T-27: alle Gegenproben rot in beiden Browsern, außer `bedienung:esc` (siehe ‚Offen‘). HIG: betrifft die App nicht (nur Prüfungen).

**R-1.8 – Wortlaut** (Designrichtlinie allgemein 5.12.1)
- Ansagen ‚über die AD-Bean `liveregion` (`AD.liveregion.announce()`)‘ statt ‚über `announce()`‘. HIG: betrifft die App nicht (nur Wortlaut).

**HIG- und Regel-Prüfskript:** `hig` in allen Varianten grün (Teil des vollen Laufs, keine Abweichungen).

## Offen

- **`bedienung:esc` prüft nichts:** `ablauf-bedienung` bricht mit der eingeschleusten Stelle vorher ab (Mehr-Menü bleibt offen, Klick auf `#sideMore` läuft in den Timeout).
  Schon mit 5.12.0 so, also nicht aus dieser Version. Vorschlag für die nächste Sitzung: Backlog-Punkt.
- Keine Gegenprobe für Leerzeichen im Suchfeld; der Fall bleibt in `regeln-ablauf` iPad quer.

## Offene Usertests

Nur **P-140** (frühere sind erledigt). Bitte zuerst die App neu starten.

Testfälle P-140 (Schritt für Schritt, Zusammenarbeit allgemein 3.27.0). Link der App: https://g811141a.github.io/ReiseLogBuch/ – bitte in der **App vom Home-Bildschirm**,
zuerst die App ganz schließen und neu öffnen.

**P-140/0 – Version prüfen**
1. Auf iPhone und iPad die App ganz schließen (vom unteren Rand nach oben wischen und wegschieben) und mit Netz neu öffnen; steht danach noch die alte Version da,
   die App noch einmal ganz schließen und neu öffnen.
2. In der Startliste (iPhone) bzw. Seitenleiste (iPad) ‚Reiselogbücher‘ oben auf ‚…‘ (Mehr) tippen.
3. Erwartet auf beiden Geräten: unten grau ‚Reiselogbuch · Version 3.69.1 · erstellt am … · AppDesign 5.12.1‘ und kein Fenster ‚Neue Version wird geladen‘. Automatisch geprüft in
   `version-regeln`.

**P-140/1 – Gewählte Kachel mit Kontextmenü (iPad)**
1. iPad quer, hell; in der Seitenleiste ‚Reiselogbücher‘ ein Reiselogbuch antippen, so dass seine Kachel blau ist.
2. Diese blaue Kachel gedrückt halten, bis ihr Kontextmenü offen ist. Erwartet: Titel und kleiner Text der Kachel bleiben weiß und gut lesbar, die Kachel bleibt blau.
3. Das Menü schließen (daneben tippen). Erwartet: Die Kachel sieht aus wie vorher. Dasselbe in dunkel. Automatisch geprüft in `ablauf-beruehren` (P-139/F-1 bis P-139/F-3).

Bitte zuerst alle Testfälle des Usertests prüfen – neue Punkte setze ich erst um, wenn der Usertest erledigt und gefundene Fehler beseitigt sind.

Die Rückmeldung zu P-140 fragt die nächste Sitzung **AppDesign 0044** ab (Übergabe fällig nach der automatischen Zusammenfassung, 0 Nr. 13).
