# APD-158 und APD-159 – Klärung (AppDesign 0014)

## APD-158: Backlog beim Start nur mit Titelzeilen lesen

**Heute** (0 Nr. 15, 19 und 2.4): Gelesen wird jedes Backlog bis ‚## Erledigt‘, in 0 Nr. 19 heißt das ‚Backlog-Köpfe‘. Ein Werkzeug
dafür gibt es nicht.

**Gemessen (heute, `BACKLOG.md` bis ‚## Erledigt‘):**

| Repo | Zeichen | Einträge | längste Einträge (Zeichen) | nur Nr · Prio · Titel |
|---|---|---|---|---|
| AppDesign | 32.402 | 36 | 4.613 · 3.414 · 3.375 · 3.169 · 1.994 (8 über 1.000) | 1.726 Zeichen |
| Reiselogbuch | 2.804 | 3 | 884 · 786 · 316 | 173 Zeichen |

Schätzung: Der offene Teil von AppDesign kostet etwa 9.000 Token, die Titelzeilen etwa 500. Was beim Start gelesen wird, steht danach in
jedem weiteren Schritt im Kontext.

### Möglichkeiten der Umsetzung

**a) Werkzeug `werkzeug/backlog.mjs` (Empfohlen)**
- Was es kann: `node werkzeug/backlog.mjs` gibt für jedes vorhandene Repo (AppDesign, Reiselogbuch, Import) aus:
  - die Kopfzeile;
  - ‚Nächste Version: N Punkte bereit‘;
  - die offenen Usertests vollständig;
  - dann je Eintrag **eine Zeile** ‚Nr · Prio · Titel · Status‘. Der Titel ist der fette Teil ohne Klammern, gekürzt auf etwa 90 Zeichen.

  `node werkzeug/backlog.mjs APD-158` gibt einen einzelnen Eintrag ganz aus.
- Einbau: neues Werkzeug in AppDesign. Wortlaut von 0 Nr. 15, 19 und 2.4 nach 0 Nr. 29: ‚Backlog-Köpfe mit `werkzeug/backlog.mjs`,
  einzelne Einträge erst bei Bedarf‘. Keine AD-Bean, weil es ein Werkzeug ist und nichts in der App ändert.
- Testfälle (automatisch): 3–4 in einem kleinen Selbsttest bzw. in `doku.mjs`:
  - jede Nummer des offenen Teils erscheint genau einmal;
  - ‚Nächste Version‘ und Usertests vollständig;
  - Einzelabruf;
  - Gegenprobe mit einem Eintrag, der fehlt.
- Prüflauf: wenige Sekunden länger (Vorlauf `doku-regeln`).
- Ersparnis: geschätzt etwa 8.500 Token je Start.

**b) a) und dazu lange Einträge kürzen**
- Was es kann: zusätzlich höchstens etwa 800 Zeichen je Eintrag. Der Verlauf wandert in die `arbeit/`-Datei des Themas, im Backlog
  bleiben Stand und Verweis. `checkSchema` meldet zu lange Einträge.
- Einbau: einmal die 8 Einträge über 1.000 Zeichen umziehen (APD-135, APD-136, APD-142, APD-147, APD-149 …), dazu eine Regel in 2.4.
- Testfälle (automatisch): plus 1–2 (Länge, Gegenprobe).
- Ersparnis: zusätzlich, wenn ein einzelner Eintrag gelesen wird (z. B. APD-135: 4.613 → etwa 800 Zeichen). Das Umziehen kostet
  einmal Arbeit, und Einzelheiten liegen danach in `arbeit/`.

**c) Nur die Regel ändern, ohne Werkzeug**
- Claude liest mit `grep`/`cut` selbst nur die Titel. Kein Bau, aber jede Sitzung macht es etwas anders, und ‚nichts vergessen‘
  ist nicht geprüft.

**Empfehlung: a)** Sie spart fast alles, was V-1 verspricht, mit wenig Einbau und einer festen Prüfung. Das Kürzen (b) kann später als
eigener Schritt folgen, wenn einzelne Einträge beim Arbeiten zu teuer werden.

**Entscheidung (Nutzer 04.12.2026, im Fenster):** Möglichkeit **a) Werkzeug `werkzeug/backlog.mjs`**.

### Muster: Ausgabe von `node werkzeug/backlog.mjs` (mit einem Vorab-Skript aus den heutigen Backlogs erzeugt)

Die Ausgabe hat 1.933 Zeichen. Die beiden offenen Teile haben heute zusammen 35.206 Zeichen.

```
AppDesign · Stand 04.12.2026 · Aktuelle Version: AppDesign 5.0.0
  Nächste Version: 0 Punkte bereit.
  Auf iPad und iPhone prüfen: keine
  In Klärung:
    APD-135 · 1 · Konsolidierung 3 über alle Repos · offen
    APD-136 · 1 · AD-Beans – allgemeine Elemente gekapselt bauen · offen
    APD-148 · 1 · AD-Bean `backup` – alle Backup-Funktionen in AppDesign · offen
    APD-149 · 1 · Framework mit Steuer-Bean · offen
    APD-158 · 1 · Backlog beim Start nur mit Titelzeilen lesen · offen
    APD-159 · 1 · Kürzere Sitzungen · offen
    APD-139 · 2 · Geführte Erfassung als AD-Bean · offen
    APD-141 · 2 · Bearbeiten-Menü in Eingabefeldern wie in Notizen · offen
    APD-142 · 2 · Allgemeines aus der App nach AppDesign · offen
    APD-147 · 2 · Schneller prüfen · offen
    APD-150 · 2 · `aria-expanded` nach Neuaufbau bei offenem Menü · offen
    APD-155 · 2 · Zurückwischen über seitlich rollendem Inhalt · offen
    APD-157 · 2 · Wackler: Menü im Aufgehen gemessen · offen
    APD-161 · 2 · Prüfung ‚Feldwechsel mit Tastatur zu einem Feld über dem oberen Rand‘ · offen
    APD-70 · 3 · Mehrsprachfähigkeit · offen
    APD-156 · 3 · Seitenleiste behält ihre Breite beim Wechsel nach ‚Zuletzt gelöscht‘ · offen
  Später (20): APD-62, APD-44, APD-46, APD-47, APD-48, APD-49, APD-50, APD-51, APD-52, APD-53, APD-55, APD-56, APD-57, APD-58, APD-59, APD-60, APD-32, APD-1, APD-80, APD-160

Reiselogbuch · Stand 04.12.2026 · Aktuelle Version: Reiselogbuch 3.60.0 · AppDesign 5.0.0
  Nächste Version: Keine Punkte bereit.
  Auf iPad und iPhone prüfen: keine
  In Klärung:
    RLB-132 · 2 · Robusteres `sideMenuRow` · offen
    RLB-133 · 2 · Prüfung ‚nach Abbrechen ist keine Kachel blau‘ · offen
    RLB-6 · 3 · Ausschreibungstexte in Reiselogbücher umwandeln – für erledigte **und** geplante Reisen: … · offen
  Später (0): –

```

- In Klärung sortiert nach Priorität, dann nach Nummer. ‚Später‘ steht nur mit den Nummern da.
- Im echten Werkzeug: nur Klammern mit Leerzeichen entfernen, damit `sideMenuRow()` bleibt. Ohne fetten Titel (RLB-6) gelten die ersten
  90 Zeichen.
- Import ohne `BACKLOG.md`: eine Zeile ‚ReiseLogBuch-Import · noch kein Backlog‘.
- `node werkzeug/backlog.mjs APD-158` gibt die ganze Zeile des Eintrags aus. Eine unbekannte Nummer bricht mit einer Meldung ab.

### Testfall-Liste (automatisch) – `tests/doku.mjs`, `checkBacklogHeads`

| Nr. | Fall | Erwartet |
|---|---|---|
| T-1 | jedes vorhandene Backlog (AppDesign, Reiselogbuch) | jede Nummer aus 0.–3. steht genau einmal in der Ausgabe |
| T-2 | ‚Nächste Version‘ und ‚Auf iPad und iPhone prüfen‘ | Zeile ‚N Punkte bereit‘ wörtlich, jeder Usertest mit seiner ganzen Zeile |
| T-3 | Titel | höchstens 90 Zeichen, ohne Klammerzusatz mit Leerzeichen, nie leer |
| T-4 | Einzelabruf `APD-n` bzw. unbekannte Nummer | ganze Zeile bzw. Abbruch mit Meldung |
| T-5 | Gegenprobe `--gegenprobe backlog` (ein Eintrag fällt weg) | T-1 rot |

Der Vorlauf `doku-regeln` wird dadurch geschätzt unter 1 s länger, der volle Prüflauf praktisch nicht.

### Wortlaut nach 0 Nr. 29

**0 Nr. 15, alt:**
> … die Überschriften der Designrichtlinien; alles Weitere (Katalog, Backlog bis ‚## Erledigt‘, vom CHANGELOG der neueste Eintrag,
> PROMPT.md) nur, soweit die Aufgabe es braucht.

**0 Nr. 15, neu:**
> … die Überschriften der Designrichtlinien, die Backlog-Köpfe (`node werkzeug/backlog.mjs`, 2.4); alles Weitere (Katalog, einzelne
> Backlog-Einträge, vom CHANGELOG der neueste Eintrag, PROMPT.md) nur, soweit die Aufgabe es braucht.

**0 Nr. 19, alt:** ‚… liest Claude wie in Nr. 15 und dazu die Backlog-Köpfe; das Fenster …‘
**0 Nr. 19, neu:** ‚… liest Claude wie in Nr. 15; das Fenster …‘ (die Köpfe stehen dann schon in Nr. 15, eine Regel an einer Stelle,
0 Nr. 3)

**2.4, alt:**
> Gelesen wird ein Backlog bis ‚## Erledigt‘; ‚Erledigt‘ nur bei Bedarf. Prüfung: Selbstkontrolle; Nummern `checkSchema` (unten).

**2.4, neu:**
> **Lesen:** `node werkzeug/backlog.mjs` (in einer App `node ../AppDesign/werkzeug/backlog.mjs`) gibt die Backlog-Köpfe aller
> vorhandenen Repos aus: Kopfzeile, ‚Nächste Version‘ und offene Usertests vollständig, die Themen in Klärung je eine Zeile ‚Nr · Prio ·
> Titel · Status‘, ‚Später‘ nur mit Nummern. Einen Eintrag ganz gibt `node werkzeug/backlog.mjs APD-n` aus; ‚Erledigt‘ nur bei Bedarf.
> Prüfung: Selbstkontrolle; Nummern `checkSchema` (unten); Ausgabe `doku.mjs` – `checkBacklogHeads` (Gegenprobe `--gegenprobe backlog`).

- **`CLAUDE.md` bleiben unverändert:** Beide nennen `BACKLOG.md` schon als ‚erst bei Bedarf‘, das passt weiter.
- **Einordnung:** allgemein (AppDesign: Werkzeug, Zusammenarbeit, `tests/doku.mjs`). Keine AD-Bean, weil es ein Werkzeug ist und die App
  nicht ändert. Gebaut wird es mit der nächsten AppDesign-Version, erst nach der Bau-Frage (0 Nr. 21). Das Reiselogbuch bleibt
  unverändert.

**Entscheidung (Nutzer 04.12.2026, im Fenster):** Muster und Wortlaut bestätigt; APD-158 steht als **bereit** in ‚0. Nächste Version‘.

---

## APD-159: Kürzere Sitzungen

**Heute:** 0 Nr. 13 und 2.2: Übergabe ab etwa 300.000 Token (`werkzeug/messung.mjs`, `GRENZE = 300000`, geprüft in `tests/messung.mjs`).
Ein Thema je Sitzung steht schon in 0 Nr. 12.

**Gemessen in dieser Sitzung** (Sitzungsdatei, Kontext je Modell-Aufruf):
- erster Aufruf 50.238 (Systemtext und Werkzeuge, bevor etwas gelesen ist);
- nach dem Lesen zum Start 110.146 (erste Messung);
- nach 48 Aufrufen 195.154, also etwa 2.400 Token mehr je Aufruf seit dem Start.

Jeder Aufruf liest den ganzen Kontext. Ein Schritt bei 300.000 kostet also knapp dreimal so viel wie einer direkt nach dem Start.

**Schätzung aus diesen Zahlen** (gleiche Arbeit von etwa 80 Schritten; jede neue Sitzung kostet zum Start etwa 1 Mio. Token):

| Grenze | Schritte je Sitzung | Sitzungen | Token gesamt (Schätzung) |
|---|---|---|---|
| 300.000 (heute) | ≈ 80 | 1 | ≈ 17 Mio. |
| 200.000 | ≈ 37 | ≈ 2 | ≈ 14 Mio. (≈ 17 % weniger) |
| 150.000 | ≈ 17 | ≈ 5 | ≈ 15 Mio. |

Unter etwa 200.000 frisst der Start jeder neuen Sitzung die Ersparnis wieder auf. Die Zahlen schwanken mit der Arbeit, große
Ausgaben von Werkzeugen lassen den Kontext schneller wachsen.

### Möglichkeiten der Umsetzung

**a) Grenze 200.000 statt 300.000 (Empfohlen)**
- Was es kann: `messung.mjs` meldet ‚⚠ Übergabe fällig‘ ab 200.000. Sonst bleibt alles gleich: Übergabe nach dem laufenden Schritt,
  nie mitten in einem Bau oder Prüflauf (0 Nr. 13).
- Einbau: `GRENZE = 200000` in `werkzeug/messung.mjs`, der Fall in `tests/messung.mjs` (APD-20/H-2/K-3: 199.999 nicht fällig,
  200.000 fällig), Wortlaut 0 Nr. 13 und 2.2 nach 0 Nr. 29. Keine AD-Bean, weil es ein Werkzeug ist.
- Testfälle (automatisch): keine neuen, 1 geänderter. Prüflauf unverändert. Vor `los` läuft der Selbsttest von `messung.mjs` (0 Nr. 9).
- Folge: etwa doppelt so viele Übergaben. Jede startet die nächste Sitzung selbst (2.5), du musst nichts tun.

**b) a) und dazu große Umsetzungsarbeit grundsätzlich an Hilfsagenten**
- Was es kann: Die Hauptsitzung klärt, fragt und berichtet. Code ändern und Prüfungen laufen lassen übernimmt ein Hilfsagent mit eigenem,
  kleinem Kontext (0 Nr. 30).
- Kosten: Jeder Hilfsagent liest selbst neu ein. Ob das unterm Strich spart, weiß ich nicht (Vermutung: bei großen Bauten ja, bei
  kleinen nein). Dazu eine neue Regel in 0 Nr. 30.

**c) Grenze 150.000**
- Noch mehr Übergaben. Nach der Schätzung spart sie nicht mehr als a), weil jeder Start etwa 1 Mio. Token kostet.

**Empfehlung: a)** Ein einziger Wert ändert sich, mit fester Prüfung und geschätzt etwa 17 % weniger Token. b) kann später kommen,
wenn ein großer Bau ansteht und man den Unterschied messen kann.

**Entscheidung (Nutzer 04.12.2026, im Fenster):** Möglichkeit **b) Grenze 200.000 und große Umsetzung an Hilfsagenten**.

### Einbau

- `werkzeug/messung.mjs`: `GRENZE = 200000`.
- `tests/messung.mjs`, APD-20/H-2/K-3: 199.999 ist nicht fällig, 200.000 ist fällig. Ein geänderter Testfall (automatisch), kein neuer,
  Prüflauf unverändert.
- Wortlaut 0 Nr. 13, 2.2 und 0 Nr. 30 (unten). Keine AD-Bean, weil es Werkzeug und Regeln sind. Die App bleibt unverändert.
- Nach dem ersten großen Bau mit Hilfsagent: Token von Haupt- und Hilfssitzung zusammen gegen eine vergleichbare frühere Sitzung
  vergleichen, damit belegt ist, ob b) spart (Punkt im Backlog-Eintrag).

### Wortlaut nach 0 Nr. 29

**0 Nr. 13, alt:**
> 13. **Automatische Übergabe ab etwa 300.000 Token:** Hat der Kontext etwa **300.000 Token** erreicht (‚⚠ Übergabe fällig‘ meldet
>     `messung.mjs`) …

**0 Nr. 13, neu:**
> 13. **Automatische Übergabe ab etwa 200.000 Token:** Hat der Kontext etwa **200.000 Token** erreicht (‚⚠ Übergabe fällig‘ meldet
>     `messung.mjs`) …

(der Rest von Nr. 13 bleibt)

**2.2, alt:** ‚… des letzten eigenen Modell-Aufrufs. Ab 300.000 oder nach einer automatischen Zusammenfassung …‘
**2.2, neu:** ‚… des letzten eigenen Modell-Aufrufs. Ab 200.000 oder nach einer automatischen Zusammenfassung …‘

**0 Nr. 30, alt (Anfang):**
> 30. **Hilfsagenten sichern Zwischenstände:** Jeder Auftrag an einen Hilfsagenten verlangt, den Stand nach jedem fertigen Teilschritt …

**0 Nr. 30, neu (Anfang):**
> 30. **Hilfsagenten für große Umsetzung, mit Zwischenständen:** Braucht eine Umsetzung mehr als einen kurzen Schritt (Code oder Prüfungen
>     ändern – `v5/`, `tests/`, `index.html`, Werkzeuge – und dafür prüfen), übernimmt sie ein Hilfsagent mit eigenem Kontext. Die
>     Hauptsitzung klärt, fragt, schreibt die Texte (CHANGELOG, Backlog, Regeln), wertet den Bericht aus und startet `los`. Jeder Auftrag
>     an einen Hilfsagenten verlangt, den Stand nach jedem fertigen Teilschritt …

(der Rest von Nr. 30 bleibt; Prüfung: Selbstkontrolle)

**Entscheidung (Nutzer 04.12.2026, im Fenster):** Wortlaut für 0 Nr. 13, 2.2 und 0 Nr. 30 freigegeben. APD-159 steht als **bereit** in ‚0. Nächste Version‘.
