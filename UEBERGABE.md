# Übergabe an die nächste Sitzung

**Stand 10.12.2026** · geschrieben in ‚AppDesign 0033 – Prüfen schneller A (APD-147)‘. Übergabe nach 0 Nr. 13: Kontext rund 180.000 (`messung.mjs`), nach der Klärung von A –
Wortlaut, Bau-Frage und Bau brauchen viel Kontext und laufen sparsamer in einer neuen Sitzung (0 Nr. 31).
- Die vorige Fassung dieser Datei (AppDesign 0032) steht im Git-Verlauf, Commit `4e9294a`.

## 1. Lagebild

| Teil | Version |
|---|---|
| Reiselogbuch | **3.65.0** veröffentlicht (`main`, `503c001`), lädt Fassung 5.7.0 |
| AppDesign | **5.7.0** veröffentlicht (`main`, Pages success) |
| ReiseLogBuch-Import | 1.4.1 laut 0029 (in 0028 bis 0033 nicht geholt) |
| Zusammenarbeit allgemein | **3.23.0** |
| `CLAUDE.md` | AppDesign **2.17.0** · Reiselogbuch **3.11.0** · Import 1.2.0 |

- **Chatnummer:** Die nächste Sitzung heißt **AppDesign 0034 – Prüfen schneller A bauen (APD-147)**, danach kommt 0035.
- **Modell und Aufwand:** 0033 lief mit Opus 5.5 und Aufwand hoch, eingestellt und tatsächlich gleich, kein Rückfall, `CLAUDE_CODE_EFFORT_LEVEL` ungesetzt.
  Hilfsagenten nur mit Opus 5.5 und Aufwand hoch, einzeln nacheinander, mit 2-h-Erinnerung (0 Nr. 30); Fable 5.2 vorerst nicht verwenden.
- **Nutzungsgrenze:** am 10.12. 16:44 UTC Status ‚allowed‘ (5-Stunden-Fenster, Rücksetzung 17:00 UTC), keine Mehrnutzung – in 0034 neu lesen.
- **Sitzungskette:** 0033 hatte Tiefe 6 von 8 und startet 0034 selbst (Tiefe 7); 0034 kann 0035 noch starten, danach öffnet der Nutzer den Chat selbst.
- **Hooks:** keine eigenen; nur der Stop-Hook der Umgebung (`stop-hook-git-check.sh`).
- **Offene Usertests:** keine.

## 2. Ergebnisse der Sitzung 0033

- **Prioritäten** (im Fenster): APD-167 → 2, APD-168 → 2 (im Backlog eingetragen).
- **A (APD-147) geklärt** (im Fenster) – `arbeit/APD-147 0033 A Möglichkeiten und Testfall-Liste.md` mit APD-147/T-1 bis T-12 und Abschnitt ‚Entscheidung‘:
  - **Möglichkeit a:** Ein roter Lauf unter Last läuft **sofort allein** – `lauf.mjs` startet keine neuen Läufe, die laufenden laufen zu Ende, dann der rote allein, dann
    weiter. Grün = ‚⚠ wackelt‘ (wie heute), wieder rot = **bestätigt rot**; Abbruch ab dem **dritten bestätigt roten** Lauf; die Wiederholung am Ende entfällt.
  - **Meldepflicht APD-147/M-1** (jeder Wackler in Bericht und Backlog, neuer Punkt oder beim vorhandenen ergänzt) **und M-2** (`los` schreibt `werkzeug/out/wackler.json`,
    von Git ignoriert; `vorbereiten` bricht ab, solange ein Wackler in keinem offenen Backlog-Punkt steht – Name mit Teil und Browser in derselben Zeile; `los` nennt die Pflicht am Schluss).
  - **Version:** AppDesign **5.8.0** und Reiselogbuch **3.66.0** auf Fassung 5.8.0 (Rückfrage R-10.3 beantwortet: ja). Mit dabei: Texte in `tests/README.md` (beide Repos),
    Kopfkommentare `tests/lauf.mjs` und `tests/alle.mjs` der App, Zahlen der AppDesign-`CLAUDE.md` (‚voll ~75 min‘ veraltet – zuletzt 124:21 und 129:01 min; Standard
    `--jobs` = Kerne − 1 fehlt).
- Lagebild: `arbeit/APD-147 0033 Lagebild.md`.

## 3. Nächster Schritt (für AppDesign 0034)

1. Lagebild mit Kachel (0 Nr. 15). Kein offener Usertest.
2. **Wortlaut alt/neu** nach 0 Nr. 29 in einer Datei und im Fenster: Zusammenarbeit **0 Nr. 2** (Satz ‚die längsten zuerst, Abbruch ab dem dritten roten Lauf, jeder rote Lauf am
   Ende einmal allein – grün heißt ‚wackelt‘, wird gemeldet …‘ → sofort allein, bestätigt rot, Abbruch ab dem dritten bestätigt roten, Meldepflicht mit Prüfung
   `veroeffentlichen.mjs`) und AppDesign-**`CLAUDE.md`** (Dauer voll, `--jobs`). Fundstellen: `grep -rn 'dritten roten\|einmal allein'` (Zusammenarbeit Z. 85–86,
   `tests/README.md` Z. 91–92, `tests/lauf.mjs` Z. 3 und 27, ReiseLogBuch `tests/README.md` Z. 9–10, `tests/alle.mjs` Z. 2).
3. **Bau-Frage** (0 Nr. 21): ‚Soll ich AppDesign 5.8.0 mit Reiselogbuch 3.66.0 mit APD-147 A … erstellen (Prüflauf Stufe voll)?‘
4. Bau mit **einem Hilfsagenten** (0 Nr. 30; Stand-Datei `arbeit/APD-147 0034 Stand Hilfsagenten.md`, 2-h-Erinnerung): `tests/lauf.mjs` + `tests/lauf-selbsttest.mjs`
   (APD-147/T-1 bis T-9, ändert APD-85/W-4, W-5, W-8, W-9), `werkzeug/veroeffentlichen.mjs` + `werkzeug/veroeffentlichen-selbsttest.mjs` (APD-147/T-10 bis T-12). T-5 (wirklich allein) und
   APD-147/T-3 (keine Abbruch an drei Wacklern) brauchen eine Gegenprobe.
5. Danach **B** (grüne Ergebnisse wiederverwenden), dann E/G erst messen; D2 zurückgestellt.

## 4. Danach

- APD-142 Schritt 3 `scrollanchor` (Priorität 1); RLB-134 (Priorität 2); APD-167, APD-168 (je 2).
- Einzeln vorschlagen (‚Ins Backlog übernehmen?‘, 0 Nr. 24) – unverändert aus 0030 Abschnitt 5 (Git-Verlauf `b4cba39`): `.bbar .searchbox` ungenutzt · ⓧ bei nur
  Leerzeichen · ⌘G / ⇧⌘G · `ablauf-zuletzt-geloescht` über Mitternacht UTC · Prüfung ‚AD-Bean‘-Zeile ohne `serviceworker.js` · Gegenprobe je Spalte in `checkKatalog` ·
  Wackler `bean-katalog (presentation)`, `bausteine-pruefseite (titel-oben)` · Befunde aus 0022 und 0023.

## 5. Arbeitsweise (für jede Sitzung)

- Lange Läufe losgelöst starten (`setsid nohup …`) und mit einem Wächter (`while pgrep …; do sleep 30; done`) warten; ein voller Lauf dauert über 120 min – den Wächter
  dann neu starten. Still warten, keine Zwischenschritte.
- `los` braucht `--jobs 3` nicht ausdrücklich (Standard Kerne − 1; bei 4 Kernen 3).
- Prioritäten 1. Qualität · 2. Token · 3. Zeit (0 Nr. 31); jeder Vorschlag nennt die Wirkung auf alle drei. Früh übergeben, wenn der nächste Schritt groß ist.
- `g811141a.github.io` ist aus der Umgebung gesperrt (403); den Stand der Seite prüft `los` über die Pages-Läufe, die echte Seite der Nutzer mit /0.

## 6. Neue Vereinbarungen

- Keine Regeln geändert. Die Entscheidungen zu A stehen im Backlog (APD-147) und in der Arbeitsdatei; der Wortlaut kommt in 0034 zur Freigabe.

## 7. Zuerst lesen

- Diese Datei, die **ganze Zusammenarbeit 3.23.0**, die Überschriften der Designrichtlinien und `node werkzeug/backlog.mjs`.
- Für das Thema: `arbeit/APD-147 0033 A Möglichkeiten und Testfall-Liste.md`, `node werkzeug/backlog.mjs APD-147`, `tests/lauf.mjs` (Z. 140–249).

## 8. Starttext für die neue Sitzung

In der Sitzung müssen **AppDesign** und **ReiseLogBuch** verfügbar sein.

```
AppDesign 0034 – Prüfen schneller A bauen (APD-147)

Lies im Repo g811141a/AppDesign zuerst UEBERGABE.md (Branch main), dann die GANZE Zusammenarbeit allgemein (3.23.0), die Überschriften der Designrichtlinien und die Backlog-Köpfe mit node werkzeug/backlog.mjs. Prüfe Modell und Aufwand (get_session, Sitzungsdatei, CLAUDE_CODE_EFFORT_LEVEL) und Hooks. Hole g811141a/ReiseLogBuch dazu. Gib das Lagebild als eigene Antwort (im Chat und als Markdown-Datei) mit Kachel; kein offener Usertest. Danach A aus APD-147 (in 0033 geklärt: Möglichkeit a, Meldepflicht APD-147/M-1 und M-2, mit Reiselogbuch 3.66.0 und den CLAUDE.md-Zahlen – arbeit/APD-147 0033 A Möglichkeiten und Testfall-Liste.md): Wortlaut alt/neu (Zusammenarbeit 0 Nr. 2, CLAUDE.md) zur Freigabe, Bau-Frage, Bau mit einem Hilfsagenten, Veröffentlichen, Bericht; danach B. Prioritäten: 1. Qualität, 2. Token, 3. Zeit. Hilfsagenten nur mit Opus 5.5 und Aufwand hoch, einzeln nacheinander, mit 2-h-Erinnerung nach 0 Nr. 30; Fable 5.2 vorerst nicht verwenden.
```

**Name der neuen Sitzung:** ‚AppDesign 0034 – Prüfen schneller A bauen (APD-147)‘.
