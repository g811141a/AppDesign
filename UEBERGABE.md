# Übergabe an die nächste Sitzung

**Stand 05.12.2026** · geschrieben in ‚AppDesign 0029 – APD-142 Schritt 2 `searchfield` Muster‘. Übergabe nach 0 Nr. 13: Kontext 216.374 (`messung.mjs`,
‚⚠ Übergabe fällig‘); der laufende Schritt (Muster mit Testfall-Liste) ist abgeschlossen, die Fragen dazu sind noch nicht gestellt.
- Die vorige Fassung dieser Datei (AppDesign 0028) steht im Git-Verlauf, Commit `c2d3d7d`.

## 1. Lagebild

| Teil | Version |
|---|---|
| Reiselogbuch | **3.63.0** veröffentlicht, lädt Fassung **5.5.0** (`main` `09f9093`) |
| AppDesign | **5.5.0** veröffentlicht; danach nur `arbeit/`, Backlog und diese Datei |
| ReiseLogBuch-Import | 1.4.1 (`main` `1161b4c`, in 0028 und 0029 nicht geholt) |
| Zusammenarbeit allgemein | 3.22.0 |
| `CLAUDE.md` | AppDesign **2.17.0** · Reiselogbuch **3.11.0** · Import 1.2.0 |

- **Chatnummer:** Die nächste Sitzung heißt **AppDesign 0030 – APD-142 Schritt 2 `searchfield` Fragen und Wortlaut**, danach kommt 0031.
- **Modell und Aufwand:** 0029 lief mit Opus 5.5 und Aufwand hoch, eingestellt und tatsächlich gleich, ohne `model_fallback`; `CLAUDE_CODE_EFFORT_LEVEL`
  ungesetzt. Hilfsagenten nur mit Opus 5.5 und Aufwand hoch, einzeln nacheinander, mit 2-h-Erinnerung (0 Nr. 30); Fable 5.2 vorerst nicht verwenden.
- **Nutzungsgrenze:** 7-Tage-Fenster, Status Warnung (`allowed_warning`), Rücksetzung **10.12.2026 07:00 UTC** (Stand Beginn 0029).
- **Sitzungskette:** 0029 hatte Tiefe 2 von 8 und startet 0030 selbst.
- **Hooks:** keine (Einstellungsdateien nur mit Erlaubnis für `create_session`, keine Hook-Meldung in der Sitzungsdatei).
- **Offene Usertests:** keine.
- **Offene Rückmeldung:** das Muster `searchfield` (unten, Abschnitt 3 Punkt 1).

## 2. Ergebnisse der Sitzung 0029

- **Lagebild:** `arbeit/APD-142 0029 Lagebild.md`; Nutzer: ‚Ja, Muster‘.
- **Muster der AD-Bean `searchfield` mit Testfall-Liste:** `arbeit/APD-142 0029 Muster searchfield.md` – Schnittstelle im Einzelnen, Ablauf ‚wer macht
  was‘, HTML und Klassen alt → neu, Einbau in App (Code nachher) und Vorlage, Katalogseite, Testfall-Liste APD-142/Q-1 bis APD-142/Q-13 (keine neue Prüfdatei, 4
  erweitert, APD-142/Q-12 einmalig Pixelvergleich beim Bau; Schätzung +2–3 min), zwei offene Fragen APD-142/F-1 und APD-142/F-2, Auffälliges.
- **Bilder vorher (= nachher):** `arbeit/APD-142 0029 Bilder/` (1 iPad quer leer, 2 iPad quer beide Suchfelder ‚Sydney‘, 3 iPhone quer Reiselogbuch, 4 iPhone
  quer Startliste), gemacht mit Playwright aus Reiselogbuch 3.63.0. Das Skript lag im Notizordner (nicht im Repo); die Daten stehen nicht im Muster –
  bei Bedarf neu bauen (40 Tage, ‚Hafenrundfahrt in Sydney‘ jeden 7., ‚Abends Oper in Sydney‘ jeden 9. Tag, drei Reiselogbücher).
- Muster, Testfall-Liste und Bilder sind dem Nutzer als Datei gezeigt; **gefragt wurde noch nichts**.

## 3. Nächster Schritt (für AppDesign 0030)

1. Lagebild mit Kachel (0 Nr. 15), darin der Hinweis, dass das Muster vorliegt.
2. **Fragen zum Muster** (Datei `arbeit/APD-142 0029 Muster searchfield.md` vorher erneut im Seitenbereich zeigen, Kasten Punkt 4), in **einem** Fenster:
   - **APD-142/F-1** ‚nach oben rollen‘ und Fokus auf ‚Mehr‘: a) die Bean (`scrollView`, `sourceItem`; die Liste rollt die App, `scrollView: null`) (Empfohlen) ·
     b) die App in `present`/`dismiss`.
   - **APD-142/F-2** Klassen nach `.ad-searchfield…` umbenennen (Prüfungen ändern ~35 Zeilen nur im Selektor): a) ja (Empfohlen, R-1.13, Zusammenarbeit 1) ·
     b) alte Klassen behalten.
   - **Muster und Testfall-Liste ok?** Ja / Änderungen.
3. Danach **Wortlaut** für Designrichtlinie 15.2, die Zeile in der Liste der AD-Beans (15), R-2.3 und R-1.13 nur, falls nötig (0 Nr. 29: alt und neu in
   Datei und Chat, dann Ja/Nein) – nach den Antworten auf APD-142/F-1 und APD-142/F-2.
4. Dann Bau-Frage: ‚Soll ich Version AppDesign 5.6.0 mit Reiselogbuch 3.64.0 mit der AD-Bean `searchfield` (neu) erstellen (Prüflauf voll)? (Kontext N)‘;
   Bau mit Hilfsagent (0 Nr. 30, Opus 5.5, Aufwand hoch, 2-h-Erinnerung, Stand-Datei `arbeit/APD-142 0030 Stand Hilfsagenten.md`).

## 4. Danach

- APD-142 Schritt 3 `scrollanchor` (Priorität 1); RLB-134 (Priorität 2) – vor dem Muster allgemein/App klären (Linien von `.ilist` gelten für alle Listen).
- Einzeln vorschlagen (‚Ins Backlog übernehmen?‘, 0 Nr. 24):
  - **Aus 0029 (im Muster Abschnitt 10):** ⓧ erscheint im Inhalt erst bei einem Begriff, in der Liste schon bei nur Leerzeichen · `.bbar .searchbox` in
    `design.css` ungenutzt.
  - **Aus 0028:** ⌘G / ⇧⌘G in der Suche.
  - **Aus 0026:** Die Prüfung der Zeile ‚AD-Bean: …‘ im CHANGELOG (0 Nr. 25, `veroeffentlichen.mjs`) schaut nur auf `ui.js` und `design.css`, nicht auf `serviceworker.js`.
  - **Aus 0026:** Kein Schutz dagegen, dass ein Vergleich in einer Prüfung wegfällt (z. B. auskommentiert) – Gegenprobe je Spalte in `checkKatalog`?
  - **Aus 0026:** Wackler `bean-katalog (presentation)` und `bausteine-pruefseite (titel-oben)` in WebKit.
  - Befunde aus 0022: `ui.js` liest globale Namen der App, `--bar-h`/`--side-w`, totes `sideOver`, Linkfarbe in `outputCss`.
  - Befunde aus 0023: kein Hinweis bei fehlender bzw. zu alter `ui.js`; Ereignis `mismatch` nicht automatisch geprüft; `tests/README.md` nennt die neuen Fälle von `version.mjs` und die Gegenprobe `version` nicht.
- Die AppDesign-`CLAUDE.md` schätzt ‚voll ~75 min‘; gemessen wurden zuletzt 103, 95, 94:59, 105:44 und 100:31 min. Den Wortlaut nur nach 0 Nr. 29 ändern.

## 5. Neue Vereinbarungen

- Keine neue Regel.

## 6. Zuerst lesen

- Diese Datei, die **ganze Zusammenarbeit 3.22.0**, die Überschriften der Designrichtlinien und `node werkzeug/backlog.mjs`.
- Für das Thema: `arbeit/APD-142 0029 Muster searchfield.md` (ganz), Designrichtlinie 15 (Liste der AD-Beans) und 15.2, Zeile R-2.3; erst für den Wortlaut
  bzw. Bau den Code (Zeilen stehen im Muster).
- Alles Weitere erst bei Bedarf (0 Nr. 15). Das Muster ist lang – sparsam lesen, damit Wortlaut und Bau-Frage in einer Sitzung Platz haben.

## 7. Starttext für die neue Sitzung

In der Sitzung müssen **AppDesign** und **ReiseLogBuch** verfügbar sein.

```
AppDesign 0030 – APD-142 Schritt 2 searchfield Fragen und Wortlaut

Lies im Repo g811141a/AppDesign zuerst UEBERGABE.md (Branch main), dann die GANZE Zusammenarbeit allgemein (3.22.0), die Überschriften der Designrichtlinien und die Backlog-Köpfe mit node werkzeug/backlog.mjs. Prüfe Modell und Aufwand (get_session, Sitzungsdatei, CLAUDE_CODE_EFFORT_LEVEL) und Hooks. Hole g811141a/ReiseLogBuch dazu (Branch main). Gib das Lagebild als eigene Antwort (im Chat und als Markdown-Datei) mit Kachel. Danach die Fragen APD-142/F-1, APD-142/F-2 und ‚Muster ok?‘ zum Muster arbeit/APD-142 0029 Muster searchfield.md (Datei vorher zeigen), dann der Wortlaut nach 0 Nr. 29 und die Bau-Frage – bauen nur nach Bau-Frage mit Ja. Hilfsagenten nur mit Opus 5.5 und Aufwand hoch, einzeln nacheinander, mit 2-h-Erinnerung nach 0 Nr. 30; Fable 5.2 vorerst nicht verwenden.
```

**Name der neuen Sitzung:** ‚AppDesign 0030 – APD-142 Schritt 2 `searchfield` Fragen und Wortlaut‘.
