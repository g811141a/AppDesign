# Übergabe an die nächste Sitzung

**Stand 21.12.2026** · geschrieben in ‚AppDesign 0054 – Vorarbeit‘. Übergabe nach der fertigen Vorarbeit (0 Nr. 13, 25); Kontext rund 248.000 (`messung.mjs`), Arbeitsgrenze 331.200.

Die vorige Fassung dieser Datei (AppDesign 0053) steht im Git-Verlauf, Commit `7092e19`.

## 1. Lagebild

| Teil | Version |
|---|---|
| Reiselogbuch | **3.72.0** veröffentlicht (Fassung 5.15.0), `main` `0a6b1c7` |
| AppDesign | **5.15.0** veröffentlicht; `main` mit Vorlagen 0054 und dieser Datei |
| Zusammenarbeit allgemein | **3.28.0** veröffentlicht |
| `CLAUDE.md` | AppDesign 2.18.0 · Reiselogbuch 3.13.0 |

- **Chatnummer:** nächste Sitzung **AppDesign 0055 – Bau 5.16.0**, danach 0056.
- **Modell und Aufwand (get_session):** `claude-opus-5-5`, Aufwand hoch, kein Rückfall. Umgebung ‚anthropic_cloud‘ mit WebKit.
- **Autocompact:** an, Fenster 400.000, Autocompact 92 % → Arbeitsgrenze **331.200** (`messung.mjs`).
- **⚠ Sitzungskette:** `lineage depth 8, limit 8` – 0054 konnte keine Sitzung mehr starten. **Der Nutzer öffnet den neuen Chat selbst** (Starttext unten); die neue Kette beginnt wieder bei Tiefe 1.
- **Nutzungsgrenze (21.12.2026 22:18 UTC):** Fünf-Stunden-Grenze ‚allowed‘; die Sieben-Tage-Grenze stand in 0053 auf ‚allowed_warning‘, Rücksetzung 24.12.2026 08:00 MEZ (Erinnerung 24.12. 08:05 steht, APD-180).
- **Offene Usertests:** keine.

## 2. Ergebnisse der Sitzung 0054

- **Vorarbeit nach 0 Nr. 25:** neun Entscheidungsvorlagen `arbeit/<Thema> 0054 Entscheidungsvorlage.md` (APD-173, APD-174, APD-175, APD-161, APD-165, APD-166, APD-171, APD-176, APD-181), Sammeldatei `arbeit/0054 Entscheidungen Vorarbeit.md`, Lagebild `arbeit/Lagebild 0054.md`.
- **Entscheidungen (Nutzer 21.12.2026, im Fenster):**
  1. Alle neun Empfehlungen übernommen (je Möglichkeit a) – eingetragen im Backlog bei jedem Thema (‚Entschieden … Sitzung AppDesign 0054‘).
  2. Wortlaut **0 Nr. 2** (APD-173, Ausgabe roter Versuche sofort sichern) und **2.2** (APD-174, ‚nicht messbar‘) **freigegeben** – kommt mit dem Bau des jeweiligen Themas in die Zusammenarbeit (Wortlaut in der Sammeldatei).
  3. **Zuerst V2:** APD-174 + APD-171 (Werkzeuge Lagebild und Messung) statt V1 – beide stehen unter ‚0. Nächste Version‘ (2 Punkte bereit).
  4. Vorprüfungen vor `los`: **b knapp** (nur rot gegen den veröffentlichten Stand in einem Browser).
- **Befunde nebenbei (nur genannt):** `sitzungsdatei` nimmt ohne Datei zur Kennung still die neueste fremde Datei (in APD-174 a enthalten); Designrichtlinie 15.4 nennt die Trefferzahl je Kachel nicht, obwohl die Vorlage sich darauf beruft (APD-166-Vorlage).

## 3. Nächster Schritt (für AppDesign 0055 – Bau 5.16.0)

1. **Lagebild kurz** (`git fetch origin main`, `node werkzeug/lagebild.mjs 0055`); kein offener Usertest → Arbeit beginnt sofort.
2. **Bau-Frage V2 im ersten Fenster** (0 Nr. 21 – das ‚Erst V2‘ aus 0054 war die Wahl der Reihenfolge, kein Ja zu einer benannten Version): ‚Soll ich AppDesign 5.16.0 mit APD-174 und APD-171 erstellen (Werkzeuge, keine App-Version – `los` ohne `--app`, Probe-Prüflauf voll in einer Kopie; Hilfsagent; Vorprüfung knapp)?‘ – Datei davor: Vorlagen APD-174 und APD-171, Testfall-Listen, Wortlaut 2.2 (freigegeben).
3. Nach ‚Ja‘: Hilfsagent nach 0 Nr. 30 (Stand-Datei, Sicherungen, Erinnerungen), Wortlaut 2.2 in die Zusammenarbeit (neue Version 3.29.0), CHANGELOG, `los` losgelöst mit Wächter.
4. Danach in dieser Reihenfolge fragen: **V1** AppDesign mit APD-173 + APD-181 (Reiselogbuch heben, Wortlaut 0 Nr. 2), **V3** APD-175 + APD-165, **V4** APD-176 + APD-161 (Reiselogbuch, Testfall (User)); APD-166 mit dem nächsten Vorlage-Thema.

## 4. Danach

- APD-149 Stufe 2 (`quicklook`) bis 5, APD-142, APD-139, APD-141, APD-155, APD-136, APD-147; RLB-Themen erst nach den APD-Themen.
- Auffällig, nur genannt: R-3.3 nennt noch `setOpener(selector)`; toter Code `sideOver` im Reiselogbuch.

## 5. Arbeitsweise

- **Sparsam lesen:** gezielt Zeilen; nie `grep` auf `BACKLOG.md` ohne `cut -c` (einzelne Zeilen sind über 10.000 Zeichen lang – in 0054 einmal rund 5.000 Token zu viel); `stufe` mit `tail -c`.
- Jeden Wortlaut vor der Freigabe gegen `doku-regeln` prüfen; Testfall-Nummern in `arbeit/` immer mit Themennummer (`APD-n/T-m`), sonst meldet `doku-regeln` APD-78/S-2.
- Das Reiselogbuch lädt `lauf.mjs`, `offline.mjs`, `doku.mjs` und die übrigen Prüfdateien aus `fassung/X.Y.Z/` – nach Änderungen an `tests/` erst `veroeffentlichen.mjs fassung`.
- Erinnerungen nach APD-180; `los` losgelöst (`setsid nohup … > <log> &`) mit Wächter; `doku-regeln` vor jedem Push von Backlog, `arbeit/`, `UEBERGABE.md`.

## 6. Neue Vereinbarungen

- Freigegeben in 0054: Wortlaut 0 Nr. 2 (APD-173) und 2.2 (APD-174) – stehen noch nicht in der Zusammenarbeit, sondern in `arbeit/0054 Entscheidungen Vorarbeit.md` und im Backlog; sie kommen mit dem Bau.

## 7. Zuerst lesen

- Diese Datei, die ganze Zusammenarbeit (3.28.0), die Überschriften der Designrichtlinien, `node werkzeug/backlog.mjs`; dann `arbeit/APD-174 0054 Entscheidungsvorlage.md` und `arbeit/APD-171 0054 Entscheidungsvorlage.md`.

## 8. Starttext für die neue Sitzung

```
AppDesign 0055 – Bau 5.16.0

Lies im Repo g811141a/AppDesign zuerst UEBERGABE.md (Branch main), dann die GANZE Zusammenarbeit allgemein (3.28.0), die Überschriften der Designrichtlinien und die Backlog-Köpfe mit node werkzeug/backlog.mjs. Hole g811141a/ReiseLogBuch dazu (Branch main). Entschieden in 0054: alle neun Vorlagen Möglichkeit a, Wortlaut 0 Nr. 2 und 2.2 freigegeben, zuerst V2 (APD-174 + APD-171, unter ‚Nächste Version‘), Vorprüfung knapp. Erste Frage im Fenster: die Bau-Frage für AppDesign 5.16.0 mit APD-174 und APD-171 (UEBERGABE Abschnitt 3). Sparsam lesen. An der Arbeitsgrenze selbst übergeben. Prioritäten: 1. Qualität, 2. Token, 3. Zeit.
```

**Name der neuen Sitzung:** ‚AppDesign 0055 – Bau 5.16.0‘. **Umgebung:** dieselbe wie 0054 (mit WebKit), Modell `claude-opus-5-5`, Aufwand hoch.
