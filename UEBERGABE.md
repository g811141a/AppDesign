# Übergabe an die nächste Sitzung

**Stand 10.12.2026** · geschrieben in ‚AppDesign 0035 – Prüfen schneller zählen (APD-147)‘. Übergabe nach 0 Nr. 13: Kontext 206.767 (`messung.mjs`
‚⚠ Übergabe fällig‘) nach der fertigen Zählung. Die Sitzung begann schon mit rund 115.000 Kontext (Systemteil und Pflichtlektüre).
- Die vorige Fassung dieser Datei (AppDesign 0034) steht im Git-Verlauf, Commit `fa5adf1`.

## 1. Lagebild

| Teil | Version |
|---|---|
| Reiselogbuch | **3.66.0** veröffentlicht (`main`, `dd0f383`), lädt Fassung 5.8.0 |
| AppDesign | **5.8.0** veröffentlicht; `main` danach nur Arbeitsdateien, Backlog und diese Übergabe (ab `66f1400`) |
| ReiseLogBuch-Import | **1.4.1** (in 0035 nicht geholt) |
| Zusammenarbeit allgemein | **3.24.0** |
| `CLAUDE.md` | AppDesign **2.18.0** · Reiselogbuch **3.11.0** · Import 1.2.0 |

- **Chatnummer:** Die nächste Sitzung heißt **AppDesign 0036 – Prüfen schneller entscheiden (APD-147)**, danach kommt 0037.
- **Modell und Aufwand:** 0035 lief mit Opus 5.5 und Aufwand hoch, eingestellt und tatsächlich gleich, kein Rückfall, `CLAUDE_CODE_EFFORT_LEVEL` ungesetzt.
  Hilfsagenten nur mit Opus 5.5 und Aufwand hoch, einzeln nacheinander, mit 2-h-Erinnerung (0 Nr. 30); Fable 5.2 vorerst nicht verwenden.
- **Nutzungsgrenze:** am 10.12. 20:56 UTC Status ‚allowed‘ (5-Stunden-Fenster, Rücksetzung 22:20 UTC), keine Mehrnutzung – in 0036 neu lesen.
- **Sitzungskette:** 0035 hatte Tiefe 8 von 8 und konnte keine Sitzung starten. **Der Nutzer öffnet 0036 selbst** mit dem Starttext (Abschnitt 8). Die neue
  Kette beginnt wieder bei Tiefe 1.
- **Hooks:** keine eigenen; nur der Stop-Hook der Umgebung (`stop-hook-git-check.sh`).
- **Offene Usertests:** keine.

## 2. Ergebnisse der Sitzung 0035

- **APD-147 gezählt** (keine Regeländerung, kein Bau): `arbeit/APD-147 0035 Zählung.md`. Kern:
  - **Browserzeit:** 202 Läufe = **380:00 Browser-Minuten** (gemessen 127:23, also im Mittel 2,98 gleichzeitig).
  - **Bean gegen App:** Bean 62 Läufe / 132:53 (35,0 %), davon AppDesign-Seiten (Katalog, Prüfseite) 26 / 35:58 und zentrale Regeln an der App 36 / 96:55
    (`hig` allein 66:52). App 140 / 247:07 (65,0 %).
  - **App nach Thema:** allgemeine Themen (APD) mit Code im App-Repo 135:40 (35,7 %), beide 76:57, reine Reiselogik (RLB) nur 34:30 (9,1 %).
  - **Größte Blöcke:** `hig` 66:52, `ablauf-wischen` 29:30, `bausteine-pruefseite` 28:11, `ablauf-navigation` 25:19, `ablauf-blatt` 24:19 – zusammen 45,8 %.
  - **Doppelte Prüfungen:** 17 Dateien rufen dieselbe Prüffunktion wie Prüfseite oder Katalog auf (120:12). Stark doppelt sind 6 Dateien mit 31:28
    (`regeln-ablauf`, `ablauf-suche-woerter`, `kontextmenue-regeln`, `ablauf-feld-cursor`, `ablauf-bedienung`, `ablauf-suche-menue`), teilweise 3 mit 38:31.
  - **Fassung:** Von den letzten 24 App-Versionen blieben nur 2 auf gleicher Fassung. In 5 der letzten 14 AppDesign-Versionen blieben die Bean-Teile
    (`ui.js`, `design.css` bis auf die Versionszeilen, Prüfdateien der Bean-Seiten) unverändert. **E lohnt nur, wenn das Werkzeug unveränderte Bean-Teile
    erkennt** (oder als B mit Prüfsumme je Lauf).
- Backlog APD-147 um das Ergebnis ergänzt. `doku-regeln` im Reiselogbuch grün.
- Weitere Datei: `arbeit/APD-147 0035 Lagebild.md`. Skript der Zählung lag nur im Notizordner – die Zahlen lassen sich aus der Tabelle in Abschnitt 7 der
  Zählung und dem Log nachrechnen.

## 3. Nächster Schritt (für AppDesign 0036)

1. Lagebild mit Kachel (0 Nr. 15). Kein offener Usertest.
2. **Offene Frage aus 0035 stellen** (die Zählung zuerst als Datei zeigen, Abschnitt 6 dort): Entscheidung über
   - **E:** das Werkzeug zu 0 Nr. 2 ‚Eine Bean wird einmal geprüft‘ bauen, das unveränderte Bean-Teile erkennt; schon freigegeben, es spart höchstens
     35:58 Browser-Minuten (≈ 12 min Wand) und nur bei etwa jeder 3. AppDesign-Version,
   - **B:** grüne Ergebnisse mit einer Prüfsumme je Lauf wiederverwenden; deckt E für die AppDesign-Seiten mit ab und hilft nach Abbrüchen; der Wortlaut
     von 0 Nr. 2 ‚voll = alle‘ müsste sich ändern (0 Nr. 29),
   - **Ausmustern:** eine Regel für doppelte App-Prüfungen, nur mit Gegenprobe und einer Stichprobe je Bean in der App; höchstens 31:28 bei den 6 starken
     Kandidaten.

   Jeder Vorschlag mit Wirkung auf Qualität, Token und Zeit (steht in der Zählung). Meine Einschätzung aus 0035: B mit Prüfsumme je Lauf vor E. Das
   Ausmustern nur nach Lesen jedes Kandidaten, mit Gegenprobe. Den größten Block (`hig`) trifft keiner der drei.
3. Nach der Entscheidung: Wortlaut (0 Nr. 29) bzw. Möglichkeiten der Umsetzung mit Testfall-Liste (0 Nr. 1, 25) – bauen nur nach Bau-Frage (0 Nr. 21).

## 4. Danach

- APD-142 Schritt 3 `scrollanchor` (Priorität 1); RLB-134 (Priorität 2); APD-167, APD-168 (je 2).
- Einzeln vorschlagen (‚Ins Backlog übernehmen?‘, 0 Nr. 24) – unverändert aus 0030 Abschnitt 5 (Git-Verlauf `b4cba39`): `.bbar .searchbox` ungenutzt · ⓧ bei nur
  Leerzeichen · ⌘G / ⇧⌘G · `ablauf-zuletzt-geloescht` über Mitternacht UTC · Prüfung ‚AD-Bean‘-Zeile ohne `serviceworker.js` · Gegenprobe je Spalte in `checkKatalog` ·
  Befunde aus 0022 und 0023. Dazu aus 0034: Haupt-`README.md` Z. 21 und `tests/README.md` Z. 175 beschreiben die Wiederholung noch allgemein (kein Widerspruch).
- Neu aus 0035, einzeln vorschlagen: `bean-katalog` prüft den Arbeitsstand `AppDesign/katalog/` (nicht die Fassung der App) – laut Dateikopf gewollt, aber
  für E und B wichtig (der Katalog liegt nicht in `fassung/`).

## 5. Arbeitsweise (für jede Sitzung)

- Lange Läufe losgelöst starten (`setsid nohup …`), die Ausgabe **im Repo-Ordner `werkzeug/out/`** oder in `arbeit/` statt im Notizordner ablegen, wenn sie später
  gebraucht wird, und mit einem Wächter (`while pgrep …; do sleep 30; done`, `timeout` 7200000) warten; ein voller Lauf dauert rund 130 min – den Wächter dann neu starten.
- Prioritäten 1. Qualität · 2. Token · 3. Zeit (0 Nr. 31); jeder Vorschlag nennt die Wirkung auf alle drei.
- `g811141a.github.io` ist aus der Umgebung gesperrt (403); den Stand der Seite prüft `los` über die Pages-Läufe, die echte Seite der Nutzer mit /0.
- Der Start einer Sitzung kostet schon rund 115.000 Kontext. Für die eigentliche Arbeit bleiben also rund 85.000 bis zur Übergabe – sparsam lesen.

## 6. Neue Vereinbarungen

- Keine.

## 7. Zuerst lesen

- Diese Datei, die **ganze Zusammenarbeit 3.24.0**, die Überschriften der Designrichtlinien und `node werkzeug/backlog.mjs`.
- Für das Thema: **`arbeit/APD-147 0035 Zählung.md`** (Abschnitte Kurz, 5 und 6 genügen für die Entscheidung), `node werkzeug/backlog.mjs APD-147`.

## 8. Starttext für die neue Sitzung

Der Nutzer öffnet einen neuen Chat in derselben Umgebung (Repo **AppDesign** angehängt) und fügt ein:

```
AppDesign 0036 – Prüfen schneller entscheiden (APD-147)

Lies im Repo g811141a/AppDesign zuerst UEBERGABE.md (Branch main), dann die GANZE Zusammenarbeit allgemein (3.24.0), die Überschriften der Designrichtlinien und die Backlog-Köpfe mit node werkzeug/backlog.mjs. Prüfe Modell und Aufwand (get_session, Sitzungsdatei, CLAUDE_CODE_EFFORT_LEVEL) und Hooks. Hole g811141a/ReiseLogBuch dazu. Gib das Lagebild als eigene Antwort (im Chat und als Markdown-Datei) mit Kachel; kein offener Usertest. Danach die offene Frage aus 0035 stellen: anhand von arbeit/APD-147 0035 Zählung.md (Abschnitte Kurz, 5, 6) mit mir über E (Bean einmal prüfen), B (grüne Ergebnisse wiederverwenden) und eine Regel zum Ausmustern doppelter App-Prüfungen entscheiden – je mit Wirkung auf Qualität, Token und Zeit; keine Regeländerung ohne Wortlaut und Ja, kein Bau ohne Bau-Frage. Prioritäten: 1. Qualität, 2. Token, 3. Zeit. Hilfsagenten nur mit Opus 5.5 und Aufwand hoch, einzeln nacheinander, mit 2-h-Erinnerung nach 0 Nr. 30; Fable 5.2 vorerst nicht verwenden.
```

**Name der neuen Sitzung:** ‚AppDesign 0036 – Prüfen schneller entscheiden (APD-147)‘.
