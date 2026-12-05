# Übergabe an die nächste Sitzung

**Stand 05.12.2026** · geschrieben in ‚AppDesign 0028 – APD-142 Schritt 2 `searchfield`‘. Übergabe nach 0 Nr. 13: Kontext 190.378 (`messung.mjs`), kurz vor
200.000; der laufende Schritt (Wahl der Möglichkeit) ist abgeschlossen.
- Die vorige Fassung dieser Datei (AppDesign 0027) steht im Git-Verlauf, Commit `80bb796`.

## 1. Lagebild

| Teil | Version |
|---|---|
| Reiselogbuch | **3.63.0** veröffentlicht, lädt Fassung **5.5.0** (`main` `09f9093`) |
| AppDesign | **5.5.0** veröffentlicht; danach nur `arbeit/`, Backlog und diese Datei |
| ReiseLogBuch-Import | 1.4.1 (`main` `1161b4c`, in 0028 nicht geholt) |
| Zusammenarbeit allgemein | 3.22.0 |
| `CLAUDE.md` | AppDesign **2.17.0** · Reiselogbuch **3.11.0** · Import 1.2.0 |

- **Chatnummer:** Die nächste Sitzung heißt **AppDesign 0029 – APD-142 Schritt 2 `searchfield` Muster**, danach kommt 0030.
- **Modell und Aufwand:** 0028 lief mit Opus 5.5 und Aufwand hoch, eingestellt und tatsächlich gleich, ohne `model_fallback`; `CLAUDE_CODE_EFFORT_LEVEL`
  ungesetzt. Hilfsagenten nur mit Opus 5.5 und Aufwand hoch, einzeln nacheinander, mit 2-h-Erinnerung (0 Nr. 30); Fable 5.2 vorerst nicht verwenden.
- **Nutzungsgrenze:** 7-Tage-Fenster, Status Warnung (`allowed_warning`), Rücksetzung **10.12.2026 07:00 UTC** (Stand Beginn 0028).
- **Sitzungskette:** 0028 hatte Tiefe 1 von 8 und startet 0029 selbst.
- **Hooks:** in den Einstellungsdateien keine; in 0028 keine Hook-Meldung in der Sitzungsdatei.
- **Offene Usertests:** keine.
- **Offene Rückmeldung:** keine.

## 2. Ergebnisse der Sitzung 0028

- **Möglichkeiten und Apple-Abgleich für `searchfield`:** `arbeit/APD-142 0028 Möglichkeiten searchfield.md` (Bestand mit Zeilen in App, Vorlage und
  `v5/`, Apple-Abgleich mit Quellen, drei Möglichkeiten mit Schnittstellen-Entwurf).
- **APD-142/J-7 (Nutzer 05.12.2026, im Fenster): Möglichkeit a** – eine AD-Bean `searchfield` für Suchzeile **und** Trefferführung, zwei Exemplare (Inhalt
  mit Trefferführung, Liste ohne Pfeile); Aussehen und Verhalten bleiben genau gleich, alle vorhandenen Such-Prüfungen bleiben unverändert grün. Im Backlog
  bei APD-142 eingetragen.
- **Auffällig (nach dem Bau einzeln vorschlagen, 0 Nr. 24):** ⌘G / ⇧⌘G für nächsten bzw. vorigen Treffer fehlen (Apple `UIFindInteraction`).
- **Dateien:** `arbeit/APD-142 0028 Lagebild.md`, `… Möglichkeiten searchfield.md`.

## 3. Nächster Schritt (für AppDesign 0029)

1. Lagebild mit Kachel (0 Nr. 15).
2. **Muster der AD-Bean `searchfield` mit Testfall-Liste** (0 Nr. 1, 6, 25) nach Möglichkeit a: Schnittstelle im Einzelnen (Entwurf in Abschnitt 3 a der
   Datei: `placeholder`, `navigator`, `hits`, `offset`, `prefix`, `text` · nur lesen `active`, `resultCount`, `highlightedResultIndex`, `words` · `html()`,
   `refresh()`, `present()`, `dismiss()`, `findNext()`, `findPrevious()`, `focus()` · Ereignisse `input`, `present`, `dismiss`), Einbau in App und Vorlage
   vorher/nachher (auch RLB-92: beide Suchfelder offen = 1:1, ⌘F über `searchRegister`), CSS unter `.ad-searchfield…` mit `mark`/`mark.cur`
   (`markWords`), Katalogseite, Bilder iPad quer und iPhone quer (vorher = nachher). Zu klären im Muster: ob Fokus auf ‚Mehr‘ und ‚nach oben rollen‘
   die Bean oder die App macht (Ereignisse).
3. Wortlaut für Designrichtlinie 15.2, Liste in 15 und R-2.3 (0 Nr. 29), dann Bau-Frage (geplant AppDesign 5.6.0 mit Reiselogbuch 3.64.0, Prüflauf voll);
   Bau mit Hilfsagent (0 Nr. 30).

## 4. Danach

- APD-142 Schritt 3 `scrollanchor` (Priorität 1); RLB-134 (Priorität 2) – vor dem Muster allgemein/App klären (Linien von `.ilist` gelten für alle Listen).
- Einzeln vorschlagen (‚Ins Backlog übernehmen?‘, 0 Nr. 24):
  - **Aus 0028:** ⌘G / ⇧⌘G in der Suche (siehe oben).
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
- Für das Thema: `arbeit/APD-142 0028 Möglichkeiten searchfield.md`, Designrichtlinie 15.2 ‚Suchfeld‘ und die Zeile R-2.3, in der App `index.html`
  Zeilen 866–918, 1201–1236, 1365–1411, in der Vorlage 339–429; als Vorbild einer Bean `createApplication` in `v5/ui.js` und `katalog/application.js`.
- Alles Weitere erst bei Bedarf (0 Nr. 15).

## 7. Starttext für die neue Sitzung

In der Sitzung müssen **AppDesign** und **ReiseLogBuch** verfügbar sein.

```
AppDesign 0029 – APD-142 Schritt 2 searchfield Muster

Lies im Repo g811141a/AppDesign zuerst UEBERGABE.md (Branch main), dann die GANZE Zusammenarbeit allgemein (3.22.0), die Überschriften der Designrichtlinien und die Backlog-Köpfe mit node werkzeug/backlog.mjs. Prüfe Modell und Aufwand (get_session, Sitzungsdatei, CLAUDE_CODE_EFFORT_LEVEL) und Hooks. Hole g811141a/ReiseLogBuch dazu (Branch main). Gib das Lagebild als eigene Antwort (im Chat und als Markdown-Datei) mit Kachel. Danach das Muster der AD-Bean searchfield nach Möglichkeit a (APD-142/J-7, arbeit/APD-142 0028 Möglichkeiten searchfield.md) mit Testfall-Liste nach 0 Nr. 1 und 25, dann der Wortlaut nach 0 Nr. 29 – bauen nur nach Bau-Frage mit Ja. Hilfsagenten nur mit Opus 5.5 und Aufwand hoch, einzeln nacheinander, mit 2-h-Erinnerung nach 0 Nr. 30; Fable 5.2 vorerst nicht verwenden.
```

**Name der neuen Sitzung:** ‚AppDesign 0029 – APD-142 Schritt 2 `searchfield` Muster‘.
