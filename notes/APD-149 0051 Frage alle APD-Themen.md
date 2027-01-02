# Frage: Alle offenen APD-Themen im neuen Chat finalisieren und dann ein Bau mit Vollprüfung?

**Kurz: Alle zusammen nicht – Stufe 1 bis zum Bau mit Vollprüfung schon.**

## Wie viel offen ist (`backlog.mjs`, heute)

- In Klärung **19 Themen**: Priorität 1 – APD-135, APD-136, APD-142, APD-147, APD-149 · Priorität 2 – APD-139, APD-141, APD-155, APD-161, APD-173, APD-174, APD-175 · Priorität 3 – APD-70, APD-156, APD-165, APD-166, APD-171, APD-176, APD-178.
- Bereit: APD-177. Später: 20.
- Allein APD-149 und APD-142 sind nach der Analyse heute **5 Stufen** (je eine Version).

## Warum nicht alle in einem Chat und einem Bau

| Regel | was sie sagt | Folge |
|---|---|---|
| 0 Nr. 8 Sammelversionen | eine Version: 2–3 zusammengehörige Punkte, **höchstens 2 Themen** | 19 Themen wären rund 10 Versionen |
| 0 Nr. 25 Ablauf | je Thema Möglichkeiten → Testfall-Liste → Wortlaut → Bau-Frage, jeweils mit deiner Entscheidung | viele Fenster je Thema – das sprengt einen Chat |
| 0 Nr. 12, 13 | ein Thema je Sitzung, Grenze 330.000 | ein Chat schafft rund ein großes Thema bis zum Bau |
| Qualität (0 Nr. 31) | ein roter Prüflauf mit vielen Themen ist schwer zu klären (0 Nr. 2 ‚kein blinder Neustart‘) | kleine Versionen finden Fehler schneller |

Manche Themen lassen sich gar nicht in einem Chat abschließen: APD-139 und APD-141 brauchen Muster und Versuche am Gerät, APD-70 ist ‚später‘.

## Was der neue Chat schaffen kann (Vorschlag)

**AppDesign 0052: Stufe 1 bis zum Bau mit Vollprüfung**
- Inhalt: APD-149 Stufe 1 = a+ (mit RLB-137 und APD-142 Mehr-Schaltfläche), dazu APD-177 (Regel, bereit) und APD-178 (Kleinigkeit) – AppDesign 5.15.0 mit Reiselogbuch 3.72.0.
- Ablauf: Schnittstelle und Testfall-Liste → Wortlaut → Bau-Frage → Hilfsagent baut (geschätzt 2–3 h) → `los` Stufe voll (rund 130 min, Schätzung) → Bericht mit Usertest (P-142/4 neu).
- Kontext: Die Hauptsitzung klärt und schreibt Texte, der Hilfsagent baut mit eigenem Kontext – so bleibt die Hauptsitzung unter 330.000.

**Danach** je ein Chat je Stufe bzw. Thema in der Reihenfolge des Backlogs: Stufe 2 `quicklook`, Stufe 3 `navigationbar`/`splitview`, … ; kleine Werkzeug-Punkte (APD-171, APD-174, APD-175) lassen sich als eigene Sammelversion bündeln.
