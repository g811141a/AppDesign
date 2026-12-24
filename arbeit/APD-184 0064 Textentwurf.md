# APD-184 – Schaltflächen flach nach Auswahl: Entscheidung und Textentwurf

Sitzung AppDesign 0064 · 22.12.2026 · **nichts gebaut** · Muster: `arbeit/APD-184 0064 Muster.html` · Bild: `arbeit/APD-184 0064 Vorher nachher.png`

## Wunsch und Entscheidung (Nutzer 22.12.2026, im Fenster)

- **Wunsch:** Schaltflächen stehen erhaben, werden unter dem Finger größer und liegen flach, sobald sie losgelassen und ausgewählt sind.
- **Aussehen:** Variante A – flach und getönt: `--sel-bg`, Haarlinie `--accent`, kein Schatten, kein Leuchten.
- **Umfang:** Options-Kapseln und Schaltflächen zum Ein- und Ausschalten · Schaltfläche, deren Menü, Sprechblase oder Fenster offen ist ·
  gewählter Eintrag der Seitenleiste (bleibt blau gefüllt, ohne Leuchten).
- **Vorgeschlagen, ohne Widerspruch, nicht einzeln gefragt:** Schaltflächen, die einmal etwas tun (Teilen, Häkchen, Abbrechen), stehen nach dem
  Loslassen wieder erhaben.

Die Entscheidung gilt dem Aussehen. Eine Freigabe zum Bau und zum Wortlaut der Regeln gibt es noch nicht.

## Text im Backlog (APD-184, Nummer von 0061)

> **Ausgewähltes liegt flach (Nutzer 22.12.2026, Sitzung AppDesign 0064, im Fenster):** Eine ausgewählte Schaltfläche verliert Schatten und Leuchten
> (Variante A: getönt mit Haarlinie). Gilt für Options-Kapseln und Umschalt-Schaltflächen, für die Schaltfläche eines offenen Menüs oder Fensters und
> für den gewählten Eintrag der Seitenleiste (blau gefüllt, ohne Leuchten). R-3.2, R-3.3 und Abschnitt 4 ändern sich; Wortlaut vor dem Bau vorlegen.

## Entwurf Regeln (noch nicht freigegeben)

- **R-3.2, Ergänzung:** alle Schaltflächen und Suchfelder schweben – **ausgenommen Ausgewähltes: es liegt flach (ohne Schatten), solange es
  ausgewählt ist bzw. sein Menü, seine Abfrage oder sein Fenster offen ist.**
- **Abschnitt 4, ‚Blau getönt mit Haarlinie = eingeschaltet‘:** ‚Schatten `--glow-accent`‘ wird zu ‚**ohne Schatten**‘.
- **Abschnitt 4, ‚Blau getönt = gedrückt‘:** Ergänzung ‚**und liegt flach**‘.
- **Abschnitt 4, gewählter Eintrag der Liste:** blau gefüllt, **ohne `--glow-accent`**. Die blaue Hauptaktion behält Schatten und Leuchten.

## Fundstellen in `v5/design.css` (Stand 5.19.0)

| Regel | heute | neu |
|---|---|---|
| `button[aria-pressed="true"]` | `--glow-accent` | kein Schatten |
| `.check.chip:has(input:checked)` | `--glow-accent` | kein Schatten |
| `button.on` | `--float` bleibt | kein Schatten |
| `#side .side-row.current` | `--glow-accent` | kein Schatten |
| `.irow.current` | `--glow-accent` | **offen**, siehe unten |

## Prüfungen

- `tests/hig.mjs` (R-3.2, ‚Schaltfläche ohne Schatten (schwebt nicht)‘) nimmt Ausgewähltes heute **nicht** aus und würde nach dem Umbau rot. Sie folgt der
  freigegebenen Regel, ohne lockerer zu werden: Ausgewähltes **ohne** Schatten, alles andere **mit**. Options-Kapseln sind `label` und werden von ihr nicht erfasst.
- Neu, vorher rot: Options-Kapsel ein, Schaltfläche mit offenem Menü und gewählter Eintrag der Seitenleiste haben keinen Schatten; nach dem Ausschalten
  bzw. Schließen ist er wieder da. Beim Berühren hebt sich auch Ausgewähltes (R-3.6 unverändert).

## Offen

1. `.irow.current` (Listeneintrag im Inhalt, nicht Seitenleiste): Vorschlag gleich behandeln, damit ‚gewählt‘ überall gleich aussieht. War nicht Teil der Frage.
2. In der Auswahl-Kapsel (Wetter, Reisemittel) wird die Schaltfläche beim Berühren blass statt größer. Der Wunsch nennt ‚werden größer‘. Vorschlag: so
   lassen, der Nutzer hat diese Ausnahme schon entschieden (R-3.6, P-118/F-1).
3. ‚Kontrast erhöhen‘ und ‚Transparenz reduzieren‘ am Gerät ansehen; das Muster bildet beides nicht nach.
4. **Version:** Vorschlag eine eigene nach 5.20.0 mit eigenem Usertest, weil sich das Aussehen in allen Apps ändert. 0061 ist einverstanden und legt es dem Nutzer vor.
