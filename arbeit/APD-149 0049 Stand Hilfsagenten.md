# APD-149 Schritt 1 – Stand des Hilfsagenten (Sitzung AppDesign 0049)

**Stand 19.12.2026** · AppDesign `vorbereitung-5.14.0`, Reiselogbuch `vorbereitung-3.71.0`

## Erledigt

1. Rot-Prüfungen geschrieben (Vorprüfung ‚knapp‘, Chromium, gegen den unveränderten Stand 5.13.0 / 3.70.0):
   - `tests/presentation.mjs`: APD-149/S-19 (alte Wege → Stapel) und S-24 (langes Menü des Stapels rollt mit), Hilfe `presentationGegenprobe(p)`
     für S-25; Gegenproben-Name darf jetzt `-` enthalten.
   - `ReiseLogBuch/tests/ablauf-markierung-menues.mjs`: APD-149/S-20 (Neuaufbau bei offenem Mehr-Menü; iPad quer Seitenleiste und Kopfzeile, iPad hoch,
     iPhone hoch).
   - Ergebnis rot wie erwartet: S-19 7-mal ‚Stapel leer‘, S-24 ‚Eintrag 16 … 25 Fälle nicht sichtbar‘ (bean-katalog Teil presentation, 1 min 46 s);
     S-20 je Ansicht aria-expanded null, Mehr-Icon waagrecht, nach dem Schließen aria-expanded null (ablauf-markierung-menues, 59 s).

2. Umbau `v5/ui.js`: openMenu, choosePop (confirmPop), openDialog, alert.showModal/inform, backup open/create, Wischen von recentlydeleted legen ihren
   Eintrag auf den Stapel (Kennzeichen `ALTER_WEG`, Verhalten wie bis 5.13.0); innen `choosePopInner`, `openDialogInner`, `alert[OHNE_STAPEL]`.
   Stapel neu: Versionszeile mit langem Drücken (R-1.6), Kontextmenü nach dem Loslassen neu (R-4.2), Mitrollen mit Pfeiltasten (R-4.7), Drehen mit
   neuer Suche der Quelle; `releaseSource` gibt nicht frei, solange ein anderer Eintrag dieselbe Quelle hält. hold/release nur noch im Stapel (2 Zeilen).
   Neue Option `sourceItem` für `inform`/`alert.showModal`. Gegenprobe-Stelle `menue:menueWaechstNicht` (pruefseite.mjs) in den Stapel verlegt.
3. Reiselogbuch `index.html`: `outputSource` nennt nur die Quelle, `AD.inform(…, { sourceItem })` statt hold/release.
4. Grün in Chromium: bean-katalog Teil presentation (S-1 bis S-19, S-24, L-1 bis L-4) 1 min 46 s; ablauf-markierung-menues (mit S-20) 58 s.

## Gerade dran

S-21 bis S-23 (App-Prüfungen auf Gleichheit), dann S-25 Gegenprobe `alte-wege`, Doku.

## Nächste Schritte

- S-21, S-22 in `ablauf-markierung-menues.mjs`, S-23 in `ablauf-smiley-leiste.mjs`.
- S-25: `GEGENPROBEN_PRESENTATION['alte-wege']` mit App-Prüfung, lauf.mjs.
- Doku: Liste 15 (presentation, alert), Katalog alert.js, tests/README.md beider Repos.

## Auffällig

- `doku-regeln`: neben dem erwarteten /0-Fehler meldet es ‚erste Zeile in Designrichtlinie Versionsgeschichte ist 5.13.0, die Datei hat 5.14.0‘ –
  Versionsgeschichten schreibt die Hauptsitzung.
