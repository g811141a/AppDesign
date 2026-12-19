# Übergabe an die nächste Sitzung

**Stand 19.12.2026** · geschrieben in ‚AppDesign 0051 – APD-149 Schritt 2‘. Übergabe vor der Arbeitsgrenze (Kontext 288.589, Grenze 330.000), mit Ja im Fenster.

Die vorige Fassung dieser Datei (AppDesign 0050) steht im Git-Verlauf, Commit `2f60e48`.

## 1. Lagebild

| Teil | Version |
|---|---|
| Reiselogbuch | **3.71.0** (Fassung 5.14.0), `main` `6a1f658` |
| AppDesign | **5.14.0**, `main` mit dieser Datei (nach 5.14.0 nur Backlog, `arbeit/` und diese Datei) |
| Zusammenarbeit allgemein | **3.27.0** (APD-177 und APD-179 freigegeben, kommen mit 3.28.0) |
| `CLAUDE.md` | AppDesign **2.18.0** · Reiselogbuch **3.13.0** |

- **Chatnummer:** nächste Sitzung **AppDesign 0052 – Vorarbeit**, danach 0053.
- **Modell und Aufwand (get_session):** `claude-opus-5-5`, Aufwand hoch, kein Rückfall. Umgebung ‚anthropic_cloud‘ mit WebKit.
- **Autocompact:** an, 92 % (Umgebung), Fenster 400.000; `get_session` meldete diesmal keine Schwelle → Arbeitsgrenze **330.000**.
- **Sitzungskette:** `get_session` meldete für 0051 `lineage depth 5, limit 8` – vermutlich noch 3 selbst gestartete Sitzungen (0052 bis 0054), dann neuer Chat durch den Nutzer (APD-179, 2.5).
- **Nutzungsgrenze:** Fünf-Stunden-Grenze, ‚allowed‘, Rücksetzung 19.12.2026 20:40 MEZ.
- **Offene Usertests:** **P-142** (Reiselogbuch 3.71.0 / AppDesign 5.14.0) – /0 bis /3 und /5 ok, **/4 nicht ok** → RLB-137, kommt mit APD-149 Stufe 1. Testfälle im CHANGELOG 3.71.0.
- **Sitzungsgröße bei der Übergabe:** Kontext 288.589 (`messung.mjs`).

## 2. Ergebnisse der Sitzung 0051

- **Bean-Katalog zuerst (APD-177 angewandt):** Mehr-Schaltfläche (APD-142) = `commands.toolbar`, RLB-137 = Stapel (`present('activity')`, Meldung mit `from`) – keine neue Bean. Lücken in `commands` APD-149/L-1 bis L-6 (Untertitel, graue Zeile, Einträge aus Beans, Gruppe/Stile in `toolbar`, `align`, Kennungen) – `arbeit/APD-149 0051 Möglichkeiten Schritt 2.md`.
- **Nutzer:** Möglichkeit a nur, wenn alles über Beans läuft → **a+**: auch die 4 Fenster und 2 Sprechblasen der App über `presentation` (neu: Inhalt des offenen Fensters ersetzen, `wide`, Ereignis beim Öffnen statt globalem `onDialogOpen`) – `arbeit/APD-149 0051 Alles über Beans.md`.
- **Analyse der App:** 13 Teile (rund 600 Zeilen) noch nicht über Beans, Reihenfolge in 5 Stufen – `arbeit/APD-149 0051 Analyse App auf Beans.md`. **APD-149/J-12:** Stufe 1 = a+ zuerst (im Fenster). **APD-142/J-13:** die unklaren Teile der Bestandsaufnahme 0022 (Datum, Smiley-Leiste, Eingabehilfen, Hinweisleiste) werden auch Beans (im Fenster) – `arbeit/APD-149 0051 Unklare Teile.md`.
- **APD-178** (Priorität 3, `ALTE_NAMEN`) ins Backlog; `lagebild.mjs`-Abschneiden: Nutzer **Nein**, nicht ins Backlog.
- **Frage des Nutzers:** alle APD-Themen bis zur Bau-Frage selbständig vorbereiten → **APD-179** (Priorität 1, bereit): Wortlaut für Regel 1 (selbständige Übergabe an der Arbeitsgrenze, 0 Nr. 13, 2.2, 2.5) und Regel 2 (Vorarbeit, 0 Nr. 25, 12, 28) **freigegeben** – `arbeit/APD-179 0051 Wortlaut Vorarbeit und Übergabe.md`, Ablauf `arbeit/APD-179 0051 Start Vorarbeit.md`.
- **Fehler in dieser Sitzung:** In der Analyse stand ‚2022‘ statt ‚Bestandsaufnahme der Sitzung 0022‘ – berichtigt.

## 3. Nächster Schritt (für AppDesign 0052 – Vorarbeit)

Die Sitzung arbeitet nach dem **freigegebenen Wortlaut von APD-179** (Vorarbeit angeordnet im Fenster, 19.12.2026), auch wenn er erst mit 3.28.0 in der Zusammenarbeit steht:

1. **Lagebild** kurz am Anfang (P-142 ist geklärt, kein eigenes Fenster).
2. **APD-149 Stufe 1 = a+ zuerst** (behebt P-142/4): Schnittstelle der neuen Eigenschaften (`commands` APD-149/L-1 bis L-6, `presentation` Inhalt ersetzen, `wide`, Ereignis beim Öffnen), Testfall-Liste (mit RLB-137/T-1 bis T-6 aus `arbeit/RLB-137 0050 Befund und Möglichkeiten.md`), Wortlaut-Entwurf (Liste 15 `commands`, `presentation`; dazu APD-177 und APD-179 in die Zusammenarbeit; R-3.3 ‚`setOpener`‘ nur nennen), Bau-Frage **AppDesign 5.15.0 mit Reiselogbuch 3.72.0** (mit APD-177, APD-179 inkl. `messung.mjs`, APD-178), Umsetzung Hilfsagent, Stufe voll – **sofort vorlegen** (Bau-Frage behebt einen offenen Usertest).
3. Danach die **selbständigen Themen** nach Priorität (je `arbeit/<Thema> 0052 Entscheidungsvorlage.md`): APD-173, APD-174, APD-175, APD-161, APD-165, APD-166, APD-171, APD-176 – Entscheidungen gesammelt.
4. Danach Themen mit Gestaltung oder Gerät: APD-139, APD-141, APD-155, Stufen 2 bis 5 (APD-142), APD-136, APD-147.
5. An der Arbeitsgrenze selbst übergeben (APD-179) und die nächste Sitzung starten.

## 4. Danach

- RLB-Themen erst nach den APD-Themen.
- ‚APD-169 Programm 26 px‘ nur auf Nachfrage; Kasten ‚Ereignisse‘ nur auf Nachfrage.
- Auffällig, nur genannt (Änderung nur mit Ja, 0 Nr. 29): Designrichtlinie 3 (R-3.3) sagt noch ‚Technisch `setOpener(selector)`‘; toter Code `sideOver` im Reiselogbuch (entfällt mit `splitview`).

## 5. Arbeitsweise

- `los` losgelöst (`setsid nohup … > <log> &`) mit Wächter (Bash im Hintergrund, `while kill -0 <pid>`); der Wächter endet nach höchstens 2 h – dann neu starten.
- `doku-regeln` (im Reiselogbuch `node tests/doku-regeln.mjs`, vorher in `tests/` `npm install playwright@1.56.1` und `package.json`/`package-lock.json` löschen) vor jedem Push von Backlog, `arbeit/` oder `UEBERGABE.md`. Eine neue Themennummer erst ins Backlog, dann eine `arbeit/`-Datei mit ihr hochladen.
- `lagebild.mjs` liest den lokalen Zweig `main`: vorher `git fetch origin main` und `git branch -f main origin/main`.
- Teilen-Menü in einer Prüfung nachbilden: `navigator.canShare = () => true; navigator.share = () => new Promise(…)` per `addInitScript`.
- Den Kontext vor jedem größeren Schritt mit `messung.mjs` ablesen; `messung.mjs` warnt noch erst bei 500.000 – die Arbeitsgrenze 330.000 selbst prüfen.

## 6. Neue Vereinbarungen

- Freigegeben in 0050: APD-177 (0 Nr. 25, Bean-Katalog zuerst).
- Freigegeben in 0051: **APD-179** – Vorarbeit und selbständige Übergabe (0 Nr. 12, 13, 25, 28, 2.2, 2.5); Wortlaut in `arbeit/APD-179 0051 Wortlaut Vorarbeit und Übergabe.md`. Beide kommen mit der nächsten AppDesign-Version in die Zusammenarbeit (3.28.0).

## 7. Zuerst lesen

- Diese Datei, die ganze Zusammenarbeit (3.27.0), die Überschriften der Designrichtlinien, `node werkzeug/backlog.mjs`.
- `arbeit/APD-179 0051 Wortlaut Vorarbeit und Übergabe.md` (gilt schon), `arbeit/APD-149 0051 Analyse App auf Beans.md`, `arbeit/APD-149 0051 Möglichkeiten Schritt 2.md`, `arbeit/APD-149 0051 Alles über Beans.md`, `arbeit/RLB-137 0050 Befund und Möglichkeiten.md`.
- Für die Schnittstelle: `v5/ui.js` `createPresentation` (ab Zeile 4494), `createCommands` (ab 4828), `openDialog` (2471); im Reiselogbuch `index.html` die Menüs (1274–1346), Kopfzeilen (782, 928, 979, 1049, 1146), Fenster (1422, 1581, 1777, 1999), Ausgabe (2021–2073); Katalog `katalog/presentation.js`.

## 8. Starttext für die neue Sitzung

```
AppDesign 0052 – Vorarbeit

Lies im Repo g811141a/AppDesign zuerst UEBERGABE.md (Branch main), dann die GANZE Zusammenarbeit allgemein (main 3.27.0), die Überschriften der Designrichtlinien, die Backlog-Köpfe mit node werkzeug/backlog.mjs und den freigegebenen Wortlaut arbeit/APD-179 0051 Wortlaut Vorarbeit und Übergabe.md – er gilt schon. Hole g811141a/ReiseLogBuch dazu. Usertest P-142 ist geklärt (/4 → RLB-137, kommt mit Stufe 1). Lagebild kurz am Anfang, dann Vorarbeit nach APD-179 (UEBERGABE Abschnitt 3): zuerst APD-149 Stufe 1 = a+ bis zur Bau-Frage (sofort vorlegen), danach die selbständigen Themen mit Entscheidungsvorlagen, Entscheidungen gesammelt. An der Arbeitsgrenze 330.000 selbst übergeben. Prioritäten: 1. Qualität, 2. Token, 3. Zeit.
```

**Name der neuen Sitzung:** ‚AppDesign 0052 – Vorarbeit‘. **Umgebung:** dieselbe wie 0051 (mit WebKit).
