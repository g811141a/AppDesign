# Lagebild – AppDesign 0032 – P-134 und Wackler (APD-157)

**Stand 10.12.2026**

## Versionen

| Teil | Version |
|---|---|
| Reiselogbuch | **3.64.0** veröffentlicht (`main`, `3bbf98a`) |
| AppDesign | **5.6.0** veröffentlicht (`main`, letzter Commit `04765c9` Übergabe 0031) |
| ReiseLogBuch-Import | 1.4.1 laut 0029 (nicht geholt) |
| Zusammenarbeit allgemein | 3.22.0 – APD-147/W-1 bis W-5 genehmigt, noch nicht eingetragen |
| `CLAUDE.md` | AppDesign 2.17.0 · Reiselogbuch 3.11.0 |

## Sitzung

- **Modell:** Opus 5.5 (`claude-opus-5-5`), eingestellt und zuletzt tatsächlich gleich; kein Rückfall.
- **Aufwand:** hoch – eingestellt (`get_session`) und tatsächlich (`"effort":"high"` in der Sitzungsdatei) gleich; `CLAUDE_CODE_EFFORT_LEVEL` ungesetzt.
- **Nutzungsgrenze:** 5-Stunden-Fenster, Status erlaubt (`allowed`), Rücksetzung 10.12.2026 12:00 UTC.
- **Sitzungskette:** Tiefe 5 von 8.
- **Hooks:** keine eigenen (Repo-`settings.json` nur mit einer Erlaubnis); nur der Stop-Hook der Umgebung (`stop-hook-git-check.sh`).
- **Repos:** AppDesign und ReiseLogBuch (geklont, Verweise kleingeschrieben).

## Offene Usertests

**P-134** – Reiselogbuch 3.64.0 mit AppDesign 5.6.0, AD-Bean `searchfield` (APD-142 Schritt 2). Link der App: https://g811141a.github.io/ReiseLogBuch/ – bitte in der
**App vom Home-Bildschirm**, zuerst die App ganz schließen und neu öffnen.

**P-134/0 – Version prüfen**
1. Auf iPhone und iPad die App ganz schließen (vom unteren Rand nach oben wischen und wegschieben) und mit Netz neu öffnen; steht danach noch die alte Version da,
   die App noch einmal ganz schließen und neu öffnen.
2. In der Startliste (iPhone) bzw. Seitenleiste (iPad) ‚Reiselogbücher‘ oben auf ‚…‘ (Mehr) tippen.
3. Erwartet auf beiden Geräten: unten grau ‚Reiselogbuch · Version 3.64.0 · erstellt am … · AppDesign 5.6.0‘ und kein Fenster ‚Neue Version wird geladen‘.

**P-134/1 – Suche im Reiselogbuch beim Tippen (iPhone)**
1. iPhone hoch, hell: ein Reiselogbuch mit mehreren Tagen öffnen.
2. Oben auf ‚…‘ (Mehr) tippen, ‚Suchen‘ wählen und langsam ein Wort tippen, das mehrmals vorkommt (z. B. einen Ort).
3. Erwartet: die Tastatur bleibt beim Tippen offen, Kopf- und Suchzeile zittern nicht; rechts im Feld ‚1 von N‘; nach einer kurzen Pause steht der erste Treffer
   hellorange direkt unter der Suchzeile.

**P-134/2 – Beide Suchfelder offen (iPad quer)**
1. iPad quer, hell: ein Reiselogbuch öffnen; im Inhalt über ‚…‘ (Mehr) ‚Suchen‘ öffnen.
2. In der Seitenleiste über ‚…‘ (Mehr) ‚Suchen‘ öffnen und im Feld ‚In allen suchen‘ ein Wort tippen, das in mehreren Reiselogbüchern vorkommt.
3. Erwartet: die Seitenleiste zeigt unter der Überschrift ‚N von M Reiselogbüchern‘ und je Kachel ‚N Treffer‘; das Suchfeld im Inhalt zeigt denselben Begriff und ‚1 von N‘;
   ⓧ in der Seitenleiste leert beide Felder.

**P-134/3 – ⌘F und Suche beenden mit Hardware-Tastatur (iPad)**
1. iPad quer mit Hardware-Tastatur: ein Reiselogbuch öffnen.
2. ⌘F drücken, ein Wort tippen, dann rechts in der Suchzeile auf das runde x ‚Suche beenden‘ tippen.
3. Erwartet: ⌘F öffnet die Suchzeile mit dem Cursor im Feld; nach x ist die Suchzeile weg, der Inhalt steht ganz oben und ‚…‘ (Mehr) hat den Fokus.

## Backlog-Spitze

- **Nächste Version:** AppDesign und Reiselogbuch – keine Punkte bereit.
- **Priorität 1:** APD-135 Konsolidierung 3 · APD-136 AD-Beans · APD-142 Allgemeines nach AppDesign (Schritt 3 `scrollanchor`) · APD-148 AD-Bean `backup` · APD-149 Steuer-Bean.
- **Thema dieser Sitzung:** APD-157 (2) Wackler: Menü im Aufgehen gemessen – Teil F von APD-147 (2) Schneller prüfen.
- Reiselogbuch: RLB-134 (2) Quartierliste · RLB-6 (3).

## Plan nach der Rückmeldung

1. F an den vier Wacklern (APD-157): Möglichkeiten, Testfall-Liste.
2. Wortlaut APD-147/W-1 bis W-5 (genehmigt) in Zusammenarbeit 3.23.0 eintragen, dazu die Absicherung von W-4 in `veroeffentlichen.mjs`.
3. Bau-Frage; jeder `los` mit `--jobs 3`.
