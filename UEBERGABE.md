# Übergabe an die nächste Sitzung

**Stand 06.12.2026** · geschrieben in ‚AppDesign 0030 – APD-142 Schritt 2 `searchfield` Fragen und Wortlaut‘. Übergabe nach 0 Nr. 13: Kontext 321.054 (`messung.mjs`,
‚⚠ Übergabe fällig‘). Der Bau ist fertig und auf den Vorbereitungs-Zweigen gesichert, aber **noch nicht veröffentlicht**: beide `los`-Läufe brachen an Wacklern ab.
- Die vorige Fassung dieser Datei (AppDesign 0029) steht im Git-Verlauf, Commit `c0ca176`.

## 1. Lagebild

| Teil | Version |
|---|---|
| Reiselogbuch | **3.63.0** veröffentlicht (`main`); **3.64.0** vorbereitet auf `vorbereitung-3.64.0` (`5057dd6`) |
| AppDesign | **5.5.0** veröffentlicht (`main`); **5.6.0** vorbereitet auf `vorbereitung-5.6.0` (`6e16a8c` + diese Übergabe) |
| ReiseLogBuch-Import | 1.4.1 laut 0029 (in 0028 bis 0030 nicht geholt) |
| Zusammenarbeit allgemein | 3.22.0 |
| `CLAUDE.md` | AppDesign **2.17.0** · Reiselogbuch **3.11.0** · Import 1.2.0 |

- **Chatnummer:** Die nächste Sitzung heißt **AppDesign 0031 – APD-142 Schritt 2 `searchfield` veröffentlichen**, danach kommt 0032.
- **Modell und Aufwand:** 0030 lief mit Opus 5.5 und Aufwand hoch, eingestellt und tatsächlich gleich, ohne `model_fallback`; `CLAUDE_CODE_EFFORT_LEVEL`
  ungesetzt. Hilfsagenten nur mit Opus 5.5 und Aufwand hoch, einzeln nacheinander, mit 2-h-Erinnerung (0 Nr. 30); Fable 5.2 vorerst nicht verwenden.
- **Nutzungsgrenze:** 7-Tage-Fenster, Status Warnung (`allowed_warning`), Rücksetzung **10.12.2026 07:00 UTC** (Stand 06.12.2026 00:45 UTC). Der Hilfsagent
  traf in 0030 einmal das 5-Stunden-Limit (Rücksetzung 21:40 UTC) und wurde danach fortgesetzt.
- **Sitzungskette:** 0030 hatte Tiefe 3 von 8 und startet 0031 selbst.
- **Hooks:** keine eigenen; nur der Stop-Hook der Umgebung (`stop-hook-git-check.sh`, meldet ‚unpushed‘ bzw. ungetrackte Dateien).
- **Offene Usertests:** keine veröffentlichten; P-134 (Reiselogbuch 3.64.0) ist im Backlog des Vorbereitungs-Zweigs angelegt und wird erst nach dem Veröffentlichen gültig.

## 2. Ergebnisse der Sitzung 0030

- **Lagebild:** `arbeit/APD-142 0030 Lagebild.md`.
- **Entscheidungen (Nutzer 05.12.2026, im Fenster):** APD-142/F-1 a (die Bean rollt nach oben und setzt den Fokus auf ‚Mehr‘, die Liste rollt die App), APD-142/F-2 a (Klassen
  `.ad-searchfield…`), Muster und Testfall-Liste ok; Wortlaut APD-142/W-1 bis APD-142/W-5 genehmigt (`arbeit/APD-142 0030 Wortlaut searchfield.md`) und eingetragen; Bau-Frage
  ‚AppDesign 5.6.0 mit Reiselogbuch 3.64.0, AD-Bean `searchfield` (neu), Prüflauf voll‘ mit **Ja** (`arbeit/APD-142 0030 Bau-Frage.md`).
- **Während des Baus entschieden:** `small mark` in `design.css` übernehmen (Kontrast der Vorlage); die Vorlage um ‚N Treffer‘ je Kachel und ‚beide Suchfelder offen
  = 1:1‘ ergänzen; ‚0 Treffer‘-Kacheln der Vorlage als **APD-166** ins Backlog (Priorität vorläufig 3 – **noch fragen**, 0 Nr. 24).
- **Gebaut** (Hilfsagent, `arbeit/APD-142 0030 Stand Hilfsagenten.md`, Bericht `arbeit/APD-142 0030 Bericht Hilfsagent.md`): Bean in `v5/ui.js`/`design.css`, Katalogseite,
  Vorlage 527 → 453 Zeilen, Reiselogbuch 2441 → 2315 Zeilen, Prüfungen APD-142/Q-9 bis Q-13. Alle betroffenen Prüfungen grün, die Gegenproben rot wie verlangt;
  APD-142/Q-12 Bilder 3.63.0 ↔ 3.64.0: 16 von 16 Paaren ohne abweichendes Pixel.
- **Texte fertig** auf den Vorbereitungs-Zweigen: CHANGELOG 5.6.0 und 3.64.0 (Testfälle P-134/0 bis P-134/3), beide Backlogs, Versionsgeschichte der Designrichtlinie;
  `doku-regeln` grün, `stufe` = voll. `ReiseLogBuch/tests/package.json` und `package-lock.json` gelöscht (nicht hochladen).

## 3. Prüfläufe `los` (beide rot, nichts veröffentlicht)

| Lauf | rot | einzeln wiederholt |
|---|---|---|
| 1 (52:24 min) | `ablauf-markierung-menues` (WebKit, Menü 300 statt 340 px, Einträge 40,6 px – ‚Menü im Aufgehen gemessen‘, APD-157) · `ablauf-drehen-iphone` (WebKit, Blatt-Messung ‚Kopf 15 statt 10‘) · `offline-regeln` (WebKit, ‚Prüfumgebung – Netzprozess abgestürzt – nicht prüfbar‘) | `ablauf-markierung-menues` grün (Chromium und WebKit), `ablauf-drehen-iphone` grün, `offline-regeln` 1× rot, 1× grün; gegen 3.63.0 grün |
| 2 (66:06 min, über Mitternacht UTC) | `ablauf-zuletzt-geloescht` (Chromium, ‚wird in 29 Tagen‘ und Kachel ‚Zuletzt gelöscht‘ – Vermutung: Datumswechsel während des Laufs) · `ablauf-drehen-iphone` (Chromium, ‚Kopf 12 statt 10‘) · `ablauf-blatt (iPhone)` (WebKit, R-4.5 APD-151/M-9 Fenster springt nach dem Schließen der Tastatur, 64 px) | **noch nicht wiederholt** |

- Logs: Ausgabe der Hintergrundläufe in 0030 (nicht im Repo). `ablauf-drehen-iphone` war in **beiden** Läufen rot – genauer ansehen (gegen 3.63.0 bzw. `main` vergleichen),
  bevor es als Wackler gilt.

## 4. Nächster Schritt (für AppDesign 0031)

1. Lagebild mit Kachel (0 Nr. 15).
2. Repos holen, Tests einrichten (AppDesign-`CLAUDE.md`), auf die Zweige `vorbereitung-5.6.0` (AppDesign) und `vorbereitung-3.64.0` (Reiselogbuch) wechseln (flacher Klon:
   Fetch-Zeile für den Zweig ergänzen).
3. Die drei roten Prüfungen aus Lauf 2 einzeln in ihrem Browser wiederholen, `ablauf-drehen-iphone` in beiden Browsern mehrmals und gegen `main` (3.63.0) vergleichen. Ist etwas
   echt rot: Ursache suchen (Hilfsagent nach 0 Nr. 30), beheben, betroffene Prüfungen, `fassung`, Commit.
4. Dann `node werkzeug/veroeffentlichen.mjs los --app reiselogbuch` im Hintergrund (voll; nicht über Mitternacht UTC starten, wegen `ablauf-zuletzt-geloescht`). Die Bau-Frage
   ist schon mit Ja beantwortet; neu fragen nur, wenn sich am Umfang etwas ändert.
5. Nach grünem Lauf und beiden Pages-Läufen: Bericht nach 0 Nr. 11 mit Usertest P-134 vollständig und Apple-Review; lokale Vorbereitungs-Zweige löschen.
6. APD-166: Priorität fragen (Empfehlung 3).

## 5. Danach

- APD-142 Schritt 3 `scrollanchor` (Priorität 1); RLB-134 (Priorität 2) – vor dem Muster allgemein/App klären (Linien von `.ilist` gelten für alle Listen).
- Einzeln vorschlagen (‚Ins Backlog übernehmen?‘, 0 Nr. 24):
  - **Aus 0030 (Bericht Hilfsagent):** `.bbar .searchbox` hat keine Grundregeln mehr und wird von nichts genutzt · ⓧ erscheint im Inhalt erst bei einem Begriff, in der
    Liste schon bei nur Leerzeichen · ⌘G / ⇧⌘G in der Suche · Wackler `ablauf-drehen-iphone`, `ablauf-blatt (iPhone)`, `offline-regeln` (Absturz des WebKit-Netzprozesses)
    und `ablauf-zuletzt-geloescht` über Mitternacht.
  - **Aus 0026:** Die Prüfung der Zeile ‚AD-Bean: …‘ im CHANGELOG (0 Nr. 25, `veroeffentlichen.mjs`) schaut nur auf `ui.js` und `design.css`, nicht auf `serviceworker.js`.
  - **Aus 0026:** Kein Schutz dagegen, dass ein Vergleich in einer Prüfung wegfällt (z. B. auskommentiert) – Gegenprobe je Spalte in `checkKatalog`?
  - **Aus 0026:** Wackler `bean-katalog (presentation)` und `bausteine-pruefseite (titel-oben)` in WebKit.
  - Befunde aus 0022: `ui.js` liest globale Namen der App, `--bar-h`/`--side-w`, totes `sideOver`, Linkfarbe in `outputCss`.
  - Befunde aus 0023: kein Hinweis bei fehlender bzw. zu alter `ui.js`; Ereignis `mismatch` nicht automatisch geprüft; `tests/README.md` nennt die neuen Fälle von `version.mjs` und die Gegenprobe `version` nicht.
- Die AppDesign-`CLAUDE.md` schätzt ‚voll ~75 min‘; gemessen wurden zuletzt 103, 95, 94:59, 105:44 und 100:31 min (in 0030 beide Läufe abgebrochen). Den Wortlaut nur nach 0 Nr. 29 ändern.

## 6. Neue Vereinbarungen

- Keine neue Regel.

## 7. Zuerst lesen

- Diese Datei, die **ganze Zusammenarbeit 3.22.0**, die Überschriften der Designrichtlinien und `node werkzeug/backlog.mjs` (auf `main` noch ohne 5.6.0-Texte; die
  Texte stehen auf `vorbereitung-5.6.0`).
- Für das Thema: `arbeit/APD-142 0030 Bericht Hilfsagent.md` und `arbeit/APD-142 0030 Stand Hilfsagenten.md` (auf `vorbereitung-5.6.0`); alles Weitere bei Bedarf (0 Nr. 15).

## 8. Starttext für die neue Sitzung

In der Sitzung müssen **AppDesign** und **ReiseLogBuch** verfügbar sein.

```
AppDesign 0031 – APD-142 Schritt 2 searchfield veröffentlichen

Lies im Repo g811141a/AppDesign zuerst UEBERGABE.md (Branch main), dann die GANZE Zusammenarbeit allgemein (3.22.0), die Überschriften der Designrichtlinien und die Backlog-Köpfe mit node werkzeug/backlog.mjs. Prüfe Modell und Aufwand (get_session, Sitzungsdatei, CLAUDE_CODE_EFFORT_LEVEL) und Hooks. Hole g811141a/ReiseLogBuch dazu. Gib das Lagebild als eigene Antwort (im Chat und als Markdown-Datei) mit Kachel. Danach: AppDesign 5.6.0 und Reiselogbuch 3.64.0 liegen fertig auf den Zweigen vorbereitung-5.6.0 und vorbereitung-3.64.0 (Bau-Frage schon mit Ja beantwortet); die roten Prüfungen aus UEBERGABE Abschnitt 3 einzeln wiederholen, ablauf-drehen-iphone gegen main vergleichen, dann los (voll) im Hintergrund, danach Bericht mit Usertest P-134. Hilfsagenten nur mit Opus 5.5 und Aufwand hoch, einzeln nacheinander, mit 2-h-Erinnerung nach 0 Nr. 30; Fable 5.2 vorerst nicht verwenden.
```

**Name der neuen Sitzung:** ‚AppDesign 0031 – APD-142 Schritt 2 `searchfield` veröffentlichen‘.
