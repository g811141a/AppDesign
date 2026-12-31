# Antwort: Übergabe selbst starten · Hinweis zum Zusammenfassen (Sitzung AppDesign 0036)

## 1. Warum habe ich 0037 nicht selbst gestartet?

**Mein Fehler.** Ich hätte es gekonnt und nach der Regel auch tun sollen:
- Zusammenarbeit 3.25.0, ‚Neue Sitzung starten‘: Claude startet die nächste Sitzung mit `create_session`, mit Modell und Aufwand aus diesem Chat und
  angehängtem Repo AppDesign. Der Nutzer öffnet sie nur, wenn das Starten scheitert.
- In 0035 ging das nicht, weil die Sitzungskette schon Tiefe 8 von 8 hatte. Diese Sitzung hat Tiefe 0 von 8 (Lagebild 0036).
- Ich habe den Satz ‚Der Nutzer öffnet … selbst‘ aus der Übergabe 0035 übernommen, ohne ihn zu prüfen. Deshalb habe ich dir die falsche Möglichkeit
  empfohlen.

**Vorschlag:** Ich starte AppDesign 0037 jetzt mit `create_session`: Modell und Aufwand wie hier, Starttext aus `UEBERGABE.md` Abschnitt 8. Den Satz
in Abschnitt 1 der Übergabe berichtige ich vorher.

## 2. Der Hinweis ‚autocompacts near 400k tokens‘

- **Was er bedeutet:** Der Hinweis kommt von Claude Code. Diese Sitzung läuft mit der Einstellung ‚auto‘. Dabei fasst Claude Code den Verlauf von selbst
  zusammen, wenn er groß wird – jetzt schon bei rund 400.000 Token statt bei 1 Million, damit lange Sitzungen weniger kosten. Nach dem Zusammenfassen
  sehe ich vom bisherigen Verlauf nur noch eine Zusammenfassung.
- **Was hier passiert ist:** Laut Sitzungsdatei wurde diese Sitzung einmal von selbst zusammengefasst, bei **213.514 Token**, danach waren es 12.533.
  Das ist deutlich unter 400.000. Warum es schon dort geschah, kann ich aus der Sitzung nicht sehen.
- **Warum es so spät war:** `messung.mjs` meldete ‚Übergabe fällig‘ (ab rund 200.000) während `los` lief. Nach 0 Nr. 13 übergebe ich erst, wenn der
  laufende Schritt fertig ist – daher kam das Zusammenfassen zuerst.
- **Abschalten:** Mit `/autocompact 1m` (nur für diese Sitzung) würde erst bei 1 Million zusammengefasst. **Ich rate davon ab:** Jede Antwort kostet
  dann mehr Token (Priorität 2). Unsere Übergabe bei rund 200.000 liegt ohnehin weit darunter.
- **Wie wir es verhindern:** wie bisher bei ‚Übergabe fällig‘ übergeben. Bei langen Schritten (voller `los`, rund 70–130 min) vorher messen: Liegt der
  Kontext schon nahe 200.000, zuerst übergeben und den Bau der nächsten Sitzung überlassen. Diesmal hat das Zusammenfassen nichts kaputt gemacht;
  die Zusammenfassung hatte alle Angaben, die ich zum Weitermachen brauchte. Eine Regeländerung schlage ich dafür nicht vor.
