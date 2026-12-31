# Import 1.6.0 veröffentlichen – AppDesign 0074

**Stand 25.12.2026**

## Worum es geht

RLB-6 ist laut 0063 fertig und dort von dir freigegeben. Weil dieser Chat veröffentlicht, frage ich hier noch einmal kurz nach. Betroffen ist nur das private Repo ReiseLogBuch-Import, die App ändert sich nicht.

- **Neu:** Aus der Ausschreibung eines Reiseveranstalters (am besten als PDF) wird eine Datei zum Laden ins Reiselogbuch, für geplante und erledigte Reisen.
- **Wortlaut:** Titel, Verlauf und Quartier bleiben wie in der Ausschreibung. Das Prüfwerkzeug vergleicht jeden Text wörtlich mit der Vorlage.
- **Regeln:** `PROMPT.md` Abschnitt 9 mit I-16 bis I-21, laut 0063 von dir freigegeben.
- **Vorsicht (I-21):** Eine neu erstellte Datei überschreibt beim Laden Texte, die du in der App schon geändert hast. Claude fragt vorher.

## Geprüft

- **Hier, auf dem endgültigen Stand 8334951:** Selbsttest grün gegen Reiselogbuch 3.83.0, auch alle Fälle zu Ausschreibungen.
- **Laut 0063:** ein ganzer Durchgang mit einer erfundenen Ausschreibung grün, mit einem geänderten Wort rot.
- **Noch nicht geprüft:** eine echte Ausschreibung.

## Wann

Der Import hängt nicht an 5.27.0. Nach deinem Ja lade ich ihn sofort hoch. Der Prüflauf für 5.27.0 läuft unverändert weiter.
