# Übergabe an die nächste Sitzung

**Stand 05.12.2026** · geschrieben in ‚AppDesign 0027 – Usertest P-133 (Reiselogbuch 3.63.0)‘. Übergabe nach 0 Nr. 13: Das Thema ist abgeschlossen,
Kontext 182.864 (`messung.mjs`), Übergabe vom Nutzer im Fenster bestätigt.
- Die vorige Fassung dieser Datei (AppDesign 0026) steht im Git-Verlauf, Commit `6244bda`.

## 1. Lagebild

| Teil | Version |
|---|---|
| Reiselogbuch | **3.63.0** veröffentlicht, lädt Fassung **5.5.0** (danach nur Backlog: `65a1621`, `09f9093`) |
| AppDesign | **5.5.0** veröffentlicht (`main` Commit `d1b4b59`); danach nur `arbeit/` und diese Datei |
| ReiseLogBuch-Import | 1.4.1 (`main` `1161b4c`) |
| Zusammenarbeit allgemein | 3.22.0 |
| `CLAUDE.md` | AppDesign **2.17.0** · Reiselogbuch **3.11.0** · Import 1.2.0 |

- **Chatnummer:** Die nächste Sitzung heißt **AppDesign 0028 – APD-142 Schritt 2 `searchfield`**, danach kommt 0029.
- **Modell und Aufwand:** 0027 lief mit Opus 5.5 und Aufwand hoch, eingestellt und tatsächlich gleich, ohne `model_fallback`; `CLAUDE_CODE_EFFORT_LEVEL`
  ungesetzt. Hilfsagenten nur mit Opus 5.5 und Aufwand hoch, einzeln nacheinander; Fable 5.2 vorerst nicht verwenden.
- **Nutzungsgrenze:** 7-Tage-Fenster, Status Warnung (`allowed_warning`), Rücksetzung **10.12.2026 07:00 UTC** (Stand Beginn 0027).
- **Sitzungskette:** 0027 hatte Tiefe 0 von 8 und startet 0028 selbst.
- **Hooks:** in den Einstellungsdateien keine; von der Umgebung der SessionStart-Hook (Fehler des Setup-Skripts) und der Stop-Hook (Git-Prüfung).
- **Offene Usertests:** keine.
- **Offene Rückmeldung:** keine.

## 2. Ergebnisse der Sitzung 0027

- **Usertest P-133 alles in Ordnung** (Nutzer 05.12.2026, im Fenster). /2 und /4 am iPad zuerst ‚nicht ok‘: Die App startete, aber ‚Du bist offline‘ und
  ‚Wieder online‘ fehlten. Ursache: Im Flugmodus war am iPad WLAN noch an. Das iPad merkt sich WLAN im Flugmodus (Apple-Hilfe
  support.apple.com/guide/ipad/ipad96eda0af/ipados und support.apple.com/en-us/108785). Mit WLAN aus wiederholt: ok. Im Backlog ‚Erledigt‘ (`65a1621`).
- **Lehre:** Testfälle ohne Netz schreiben künftig ‚Flugmodus ein **und** im Kontrollzentrum WLAN aus (WLAN-Symbol grau)‘ und beim Zurück ‚Flugmodus aus und
  WLAN ein‘. Das ist keine neue Regel, nur der Wortlaut der Testfälle.
- **RLB-134** neu im Backlog des Reiselogbuchs, Priorität 2 (Nutzer im Fenster): Quartierliste nur so breit wie die breiteste Zeile, Linien wie in der
  Tageskachel (rechts nicht bis zum Rahmen), gesehen auf iPhone und iPad. Notiz: `arbeit/APD-142 0027 Quartierliste.md`.
- **Versuch `arbeit/APD-142/` gelöscht** (Nutzer im Fenster, `0804844`). Der letzte Stand liegt im Git-Verlauf unter `d120ac0`. Auf ihn verweisen der Kommentar in
  `v5/serviceworker.js` und der Backlog-Eintrag APD-142.
- **Dateien:** `arbeit/APD-142 0027 Lagebild.md`, `… P-133 Rueckmeldung.md`, `… Quartierliste.md`, `… Ergebnis.md`.

## 3. Nächster Schritt (für AppDesign 0028)

1. Lagebild mit Kachel (0 Nr. 15).
2. **APD-142 Schritt 2 `searchfield`** (Priorität 1): `node werkzeug/backlog.mjs APD-142` lesen, dann nach 0 Nr. 25 Möglichkeiten der Umsetzung (AD-Bean),
   Apple-Abgleich, Muster mit Testfall-Liste (0 Nr. 1). Bauen nur nach Bau-Frage mit ‚Ja‘ (0 Nr. 21).

## 4. Danach

- APD-142 Schritt 3 `scrollanchor` (Priorität 1); RLB-134 (Priorität 2) – vor dem Muster allgemein/App klären (Linien von `.ilist` gelten für alle Listen).
- Einzeln vorschlagen (‚Ins Backlog übernehmen?‘, 0 Nr. 24):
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
- Für das Thema: `node werkzeug/backlog.mjs APD-142`, Designrichtlinie 15.2 ‚Suchfeld‘.
- Alles Weitere erst bei Bedarf (0 Nr. 15).

## 7. Starttext für die neue Sitzung

In der Sitzung müssen **AppDesign** und **ReiseLogBuch** verfügbar sein.

```
AppDesign 0028 – APD-142 Schritt 2 searchfield

Lies im Repo g811141a/AppDesign zuerst UEBERGABE.md (Branch main), dann die GANZE Zusammenarbeit allgemein (3.22.0), die Überschriften der Designrichtlinien und die Backlog-Köpfe mit node werkzeug/backlog.mjs. Prüfe Modell und Aufwand (get_session, Sitzungsdatei, CLAUDE_CODE_EFFORT_LEVEL) und Hooks. Hole g811141a/ReiseLogBuch dazu (Branch main). Gib das Lagebild als eigene Antwort (im Chat und als Markdown-Datei) mit Kachel. Danach APD-142 Schritt 2 (AD-Bean searchfield) nach 0 Nr. 25: Eintrag mit node werkzeug/backlog.mjs APD-142 lesen, Möglichkeiten der Umsetzung, Apple-Abgleich, Muster mit Testfall-Liste – bauen nur nach Bau-Frage mit Ja. Hilfsagenten nur mit Opus 5.5 und Aufwand hoch, einzeln nacheinander, mit 2-h-Erinnerung nach 0 Nr. 30; Fable 5.2 vorerst nicht verwenden.
```

**Name der neuen Sitzung:** ‚AppDesign 0028 – APD-142 Schritt 2 `searchfield`‘.
