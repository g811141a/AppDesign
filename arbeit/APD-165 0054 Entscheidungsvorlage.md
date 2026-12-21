# APD-165 – Entscheidungsvorlage (Sitzung AppDesign 0054)

**Thema:** Feinschliff `vorbereiten --fassung` · Priorität 3 · AppDesign (Werkzeug) · kleines Thema

## Befund (mit Quellen, alle drei Punkte im Code bestätigt)

1. **Stiller Rückgriff auf den Arbeitsstand:** `text(F, f)` liest die Richtlinien-Versionen (Designrichtlinie, Zusammenarbeit) aus dem **lokalen** `fassung/F/` und nimmt bei einem Fehler still den Arbeitsstand (`werkzeug/veroeffentlichen.mjs` Zeile 160: `try { if (F !== X) return lies(AD, \`fassung/${F}/${f}\`); } catch {} return lies(AD, f);`). `--fassung A.B.C` prüft vorher nur, ob die Fassung auf **origin/main** liegt (Zeile 142, `online` Zeile 79). Liegt der Zweig hinter `origin/main`, fehlt `fassung/A.B.C/` lokal – dann stehen in der App die Versionen des Arbeitsstands statt der Fassung, ohne Meldung. Das ist der einzige der drei Punkte, der falsche Texte erzeugen kann.
2. **Meldung ohne `--fassung`:** `--fassung` ohne `--app` endet mit ‚Nichts zu tun: --ad X.Y.Z und/oder --app name=X.Y.Z‘ (Zeile 133) – sie nennt den eigentlichen Fehler (fehlendes `--app`) nicht.
3. **Hinweis zu früh:** nach `vorbereiten --ad X` ruft das Skript `aeltereFassungen(X || altX)` (Zeile 192); der Hinweis lautet ‚… --fassung X (schon veröffentlicht) …‘ (Zeile 117–118), obwohl X erst nach `los` online ist. Nach `los` (Zeile 607) stimmt er.

**Bean-Katalog:** nicht betroffen. **Apple-Abgleich:** nicht betroffen.

## Möglichkeiten

| | Was sie kann | Einbau | Testfälle (automatisch) | Prüflauf |
|---|---|---|---|---|
| **a (Empfohlen)** | alle drei: 1. Texte einer schon veröffentlichten Fassung aus `origin/main` lesen (`git show origin/main:fassung/F/<Datei>`), sonst Abbruch ‚nichts geändert‘ – kein stiller Rückgriff; 2. `--fassung` ohne `--app` → ‚--fassung A.B.C braucht --app name=X.Y.Z – nichts geändert‘; 3. Hinweis nennt ‚schon veröffentlicht‘ nur, wenn die Fassung auf `origin/main` liegt, sonst ‚nach dem Veröffentlichen von X: --fassung X‘ | `veroeffentlichen.mjs`, Selbsttest `veroeffentlichen-selbsttest.mjs` | 3 (+ Gegenprobe zu 1) | ± 0 (Selbsttest läuft nur, wenn geändert) |
| b | nur Punkt 1 (der einzige mit falschem Ergebnis) | wie a, kleiner | 1 (+ Gegenprobe) | ± 0 |

**Grund für a:** die zwei Meldungen kosten je eine Zeile und führen sonst in die Irre (0 Nr. 1 ‚Fehlverhalten der Werkzeuge‘).

## Testfall-Liste (Möglichkeit a, im Selbsttest)

- APD-165/T-1: Zweig hinter `origin/main` (lokal fehlt `fassung/A/`, auf `origin/main` vorhanden) → `vorbereiten --app … --fassung A` schreibt die Richtlinien-Versionen der Fassung A, nicht des Arbeitsstands. Gegenprobe: mit dem alten Rückgriff rot.
- APD-165/T-2: `vorbereiten --fassung A` ohne `--app` → Abbruch mit ‚braucht --app‘, nichts geändert.
- APD-165/T-3: direkt nach `vorbereiten --ad X` → der Hinweis nennt für X nicht ‚schon veröffentlicht‘; APD-164/V-5 (Fassung online) bleibt grün.

## Wortlaut

Keine Regel ändert sich (die AppDesign-`CLAUDE.md` nennt `--fassung` nur als Aufruf).

## Umsetzung (0 Nr. 30)

Rund 30 min, 2 Dateien → Hauptsitzung selbst.

## Bau-Frage (gebündelt nach 0 Nr. 8, siehe Sammeldatei)

Mit APD-175 in einer Version (Werkzeuge rund um Veröffentlichen und Backlog), Prüflauf voll.
