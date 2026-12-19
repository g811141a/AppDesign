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

## Gerade dran

Umbau `v5/ui.js`: alte Wege über den Stapel.

## Nächste Schritte

- ui.js umbauen (openMenu, choosePop/confirmPop, openDialog, inform/alert, backup open/create, Wischen), fehlende Teile in den Stapel.
- index.html `outputSource` → Option `sourceItem` von `inform`.
- S-21 bis S-23 erweitern, S-25 Gegenprobe `alte-wege`, Doku.

## Auffällig

- `doku-regeln`: neben dem erwarteten /0-Fehler meldet es ‚erste Zeile in Designrichtlinie Versionsgeschichte ist 5.13.0, die Datei hat 5.14.0‘ –
  Versionsgeschichten schreibt die Hauptsitzung.
