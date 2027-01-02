# APD-171 – Entscheidungsvorlage (Sitzung AppDesign 0054)

**Thema:** `lagebild.mjs` holt `main` vorher selbst · Priorität 3 · AppDesign (Werkzeug) · kleines Thema

## Befund (mit Quellen)

1. `mainStand(dir)` liest `git log -1 origin/main` (sonst `main`) ohne vorheriges `git fetch` (`werkzeug/lagebild.mjs` Zeile 63–69; `grep fetch` findet im Werkzeug nichts). In Sitzung 0040 las es deshalb einen veralteten Stand (`4e9294a` statt `2ce6e89`, Backlog APD-171).
2. Heute hängt der richtige Stand davon ab, dass Claude vorher von Hand `git fetch origin main` ausführt (UEBERGABE 0053, Abschnitt 3 Schritt 1). Im Reiselogbuch-Klon fehlt dieser Schritt in der Übergabe – das Lagebild zeigt dort nur dann den neuesten `main`, wenn der Klon frisch ist.
3. Im flachen Klon (`--depth 50`, AppDesign-`CLAUDE.md`) genügt `git fetch origin main` ohne Tiefe; ohne Netz scheitert es nach der Wartezeit des Proxys.

**Bean-Katalog:** nicht betroffen. **Apple-Abgleich:** nicht betroffen.

## Möglichkeiten

| | Was sie kann | Einbau | Testfälle (automatisch) | Prüflauf |
|---|---|---|---|---|
| **a (Empfohlen)** | vor `mainStand` je Repo `git fetch --quiet origin main` mit Zeitgrenze 30 s; scheitert es: ‚⚠ main nicht geholt (Stand von <Zeit des letzten Holens>)‘ unter ‚Auffälligkeiten‘; mit `--ohne-netz` kein Holen | `lagebild.mjs` (eine Funktion), Prüfung `tests/lagebild.mjs` mit einem lokalen Repo als `origin` | 3 | + wenige Sekunden |
| b | nur ein Hinweis im Lagebild ‚main nicht geholt – vorher `git fetch origin main`‘ | `lagebild.mjs` | 1 | + wenige Sekunden |

**Grund für a:** Das Lagebild soll ohne Handgriff stimmen (0 Nr. 27 – nur Belegtes); b verlässt sich weiter auf Claude.

## Testfall-Liste (Möglichkeit a)

- APD-171/T-1: lokales Repo als `origin` mit einem neueren Commit als der Klon → das Lagebild nennt den neueren Commit.
- APD-171/T-2: `origin` nicht erreichbar → ‚⚠ main nicht geholt‘, das Lagebild entsteht trotzdem (Rückgabewert 0).
- APD-171/T-3: `--ohne-netz` → kein Holen, keine Warnung (der Selbsttest läuft ohne Netz).
- Gegenprobe: ohne das Holen bleibt APD-171/T-1 rot (veralteter `origin/main`).

## Wortlaut

Keine Regel ändert sich (die Übergabe kann den Hand-Schritt `git fetch origin main` danach weglassen – das ist kein Regeltext).

## Umsetzung (0 Nr. 30)

Rund 15 min, 2 Dateien; gebündelt mit APD-174 in **einem** Hilfsagenten-Auftrag (zusammen 4 Dateien, rund 45 min).

## Bau-Frage (gebündelt nach 0 Nr. 8, siehe Sammeldatei)

Version AppDesign 5.16.0 mit APD-174 und APD-171, Prüflauf voll.
