# Übergabe an die nächste Sitzung

**Stand 05.12.2026** · geschrieben in ‚AppDesign 0023 – APD-142 Schritt 1 `application`‘. Automatische Übergabe nach 0 Nr. 13 (`messung.mjs` meldete
‚⚠ Übergabe fällig‘, zuletzt Kontext 238.029 Token), nachdem AppDesign 5.4.0 und Reiselogbuch 3.62.0 veröffentlicht und berichtet waren.
- Die vorige Fassung dieser Datei (AppDesign 0022) steht im Git-Verlauf, Commit `ceec146`.

## 1. Lagebild

| Teil | Version |
|---|---|
| Reiselogbuch | **3.62.0** veröffentlicht (Commit `3d896e7`), lädt Fassung **5.4.0** |
| AppDesign | **5.4.0** veröffentlicht (Commit `4272036`); Arbeitsstand `v5/`, `v4/` bleibt auf 4.71.1 |
| ReiseLogBuch-Import | 1.4.1 (in 0020 bis 0023 nicht geholt) |
| Zusammenarbeit allgemein | 3.22.0 |
| `CLAUDE.md` | AppDesign **2.17.0** · Reiselogbuch 3.10.0 · Import 1.2.0 |

- **Chatnummer:** Die nächste Sitzung heißt **AppDesign 0024 – Usertest P-132 und `sw.js`-Basis**, danach kommt 0025.
- **Modell und Aufwand:** 0023 lief mit Opus 5.5 und Aufwand hoch, eingestellt wie tatsächlich, ohne `model_fallback`; `CLAUDE_CODE_EFFORT_LEVEL` ungesetzt.
  Hilfsagenten nur mit Opus 5.5 und Aufwand hoch, einzeln nacheinander; Fable 5.2 vorerst nicht verwenden.
- **Nutzungsgrenze:** 7-Tage-Fenster, ‚allowed_warning‘, setzt am **10.12.2026 um 07:00 UTC** zurück.
- **Sitzungskette:** 0023 hatte Tiefe 5 von 8.
- **Hooks:** in den Einstellungsdateien keine; nur der Stop-Hook der Umgebung.
- **Offener Usertest:** **P-132** (Reiselogbuch 3.62.0 mit AppDesign 5.4.0) – Testfälle P-132/0 bis /2 im CHANGELOG des Reiselogbuchs und in
  `arbeit/APD-142 0023 Bericht 5.4.0.md`. Rückmeldung des Nutzers steht noch aus – in der neuen Sitzung zuerst danach fragen (0 Nr. 13, 22).

## 2. Ergebnisse der Sitzung 0023

- **APD-142 Schritt 1 geklärt und gebaut:** AD-Bean `application` (Versionsprüfung, Versionszeile `versionItem()`, Start `launch()`), Entscheidungen
  APD-142/J-3 (Möglichkeit a, ein Text zum Schließen für alle Apps, Namen) und J-4 (Wortlaut Designrichtlinie 11 und 15, Bau mit Reiselogbuch 3.62.0) –
  `arbeit/APD-142 0023 Klärung application.md`, Stand des Hilfsagenten `arbeit/APD-142 0023 Stand Hilfsagenten.md` (Bau rund 19 min).
- **Prüflauf voll:** 200 Läufe grün in **105:44 min**; 2 wackelt (unter Last rot, allein grün): `offline-regeln` · WebKit, `ablauf-blatt (iPhone)` · WebKit.
- **Bericht:** `arbeit/APD-142 0023 Bericht 5.4.0.md` (Änderungen, Apple-Review, Usertest P-132, Auffälliges).

## 3. Nächster Schritt (für AppDesign 0024)

1. Lagebild mit Kachel (0 Nr. 15); darin Rückmeldung zu **P-132** erfragen (ohne Empfehlung, 2.1).
2. Nach ‚alles ok‘: **APD-142, `sw.js`-Basis** als eigene Version klären (APD-142/J-2) – vorher ein **Versuch in Safari** (Bereich des Service Workers,
   offline). Grundlage: `arbeit/APD-142 0022 Bestandsaufnahme.md` (B-91, B-92, U-21) und Designrichtlinie 11/15.20.

## 4. Danach

- APD-142 Schritt 2 `searchfield`, 3 `scrollanchor` (Priorität 1).
- Einzeln vorschlagen (‚Ins Backlog übernehmen?‘, 0 Nr. 24): die Befunde aus 0022 (`ui.js` liest globale Namen der App, `--bar-h`/`--side-w`, totes
  `sideOver`, Linkfarbe in `outputCss`) und aus 0023 (kein Hinweis bei fehlender bzw. zu alter `ui.js` ohne `createApplication`; Ereignis `mismatch` nicht
  automatisch geprüft; `tests/README.md` nennt die neuen Fälle von `version.mjs` und die Gegenprobe `version` nicht).
- Die AppDesign-`CLAUDE.md` schätzt ‚voll ~75 min‘; gemessen wurden 103, 95, 94:59 und jetzt 105:44 min. Den Wortlaut nur nach 0 Nr. 29 ändern.

## 5. Neue Vereinbarungen

- Keine neue Regel. Ein Text zum Schließen für alle Apps (APD-142/J-3) steht jetzt in Designrichtlinie 11.

## 6. Zuerst lesen

- Diese Datei, die **ganze Zusammenarbeit 3.22.0**, die Überschriften der Designrichtlinien und `node werkzeug/backlog.mjs`; für den Usertest
  `arbeit/APD-142 0023 Bericht 5.4.0.md`; für die `sw.js`-Basis `node werkzeug/backlog.mjs APD-142` und die Bestandsaufnahme (B-91, B-92). Alles Weitere
  erst bei Bedarf (0 Nr. 15).

## 7. Starttext für die neue Sitzung

In der Sitzung müssen **AppDesign** und **ReiseLogBuch** verfügbar sein.

```
AppDesign 0024 – Usertest P-132 und sw.js-Basis

Lies im Repo g811141a/AppDesign zuerst UEBERGABE.md (Branch main), dann die GANZE Zusammenarbeit allgemein (3.22.0), die Überschriften der Designrichtlinien und die Backlog-Köpfe mit node werkzeug/backlog.mjs. Prüfe Modell und Aufwand (get_session, Sitzungsdatei, CLAUDE_CODE_EFFORT_LEVEL) und Hooks. Hole g811141a/ReiseLogBuch dazu (Branch main). Gib das Lagebild als eigene Antwort (im Chat und als Markdown-Datei) mit Kachel und frage darin die Rückmeldung zum offenen Usertest P-132 ab (Testfälle in arbeit/APD-142 0023 Bericht 5.4.0.md). Danach, wenn P-132 in Ordnung ist, APD-142 sw.js-Basis nach 0 Nr. 25 klären (eigene Version, vorher Versuch in Safari) – Grundlage arbeit/APD-142 0022 Bestandsaufnahme.md (B-91, B-92) und APD-142/J-2 im Backlog. Hilfsagenten nur mit Opus 5.5 und Aufwand hoch, einzeln nacheinander, mit 2-h-Erinnerung nach 0 Nr. 30; Fable 5.2 vorerst nicht verwenden.
```

**Name der neuen Sitzung:** ‚AppDesign 0024 – Usertest P-132 und `sw.js`-Basis‘.
