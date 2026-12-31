# APD-142 – Versuch in Safari: `sw.js`-Basis (Stufe 1)

**Bericht:** Du hast Möglichkeit a und den Versuch bestätigt (APD-142/J-5, im Backlog eingetragen). Der Versuch liegt in AppDesign unter `arbeit/APD-142/` (Commit `bd57a3b`). Die `sw.js` hat 5 Zeilen und bindet `../basis-1/serviceworker.js` mit `importScripts` ein. Die Basis liegt außerhalb des Bereichs des Service Workers, so wie später die Fassung. Die Basis ist der gemeinsame Teil der `sw.js` des Reiselogbuchs 3.62.0, mit englischen Namen; das Netzprotokoll `{ netz }` bleibt gleich.

**Automatisch geprüft** (`arbeit/APD-142 0024 Versuch prüfen.mjs`) – alles grün in Chromium und WebKit:

| Fall | Chromium | WebKit |
|---|---|---|
| V/1 eingerichtet, 4 Dateien im Speicher | ✓ | ✓ |
| V/3 ohne Netz neu öffnen | ✓ 114 ms | ✓ 106 ms |
| Netz hängt: aus dem Speicher | ✓ 3111 ms | ✓ 3086 ms |
| V/4 Netz kommt zurück | ✓ 9972 ms | ✓ 9971 ms |
| V/5 Update auf Basis 2 | ✓ 1551 ms | ✓ 1030 ms |
| V/5 danach ohne Netz mit Basis 2 | ✓ 113 ms | ✓ 106 ms |

- Die Gegenprobe ist in beiden Browsern rot geworden, wie sie soll: `sw.js` zeigte auf eine fehlende Basis, und der Service Worker wurde nicht eingerichtet.
- Stufe 2 (V/5) habe ich nur automatisch geprüft. Am Gerät kommt sie, nachdem du Stufe 1 gemeldet hast.

**Auffällig (für später):** Im ersten Lauf blieb in Chromium nach dem Update der alte Speicher neben dem neuen stehen, im zweiten nicht.
- **Vermutung:** Der alte Service Worker legt noch eine Antwort in seinen Speicher, nachdem der neue ihn gelöscht hat.
- Dieselbe Stelle steht in der `sw.js` des Reiselogbuchs 3.62.0.
- Die Folge wäre nur ein übrig gebliebener alter Speicher, bis zur nächsten Version.

## Link

https://g811141a.github.io/AppDesign/arbeit/APD-142/app/

## Schritte am Gerät (Stufe 1, iPhone)

**V/1 – Öffnen in Safari**
1. Den Link oben in Safari öffnen, dann einmal neu laden.
2. Erwartet: ‚Service Worker: steuert die Seite‘ · ‚Basis: 1‘ · ‚Netz: an‘ · ‚Datei der Basis in der Seite: 1‘.

**V/2 – Vom Home-Bildschirm**
1. Auf ‚Teilen‘ tippen (Icon `share`), dann ‚Zum Home-Bildschirm‘, dann ‚Hinzufügen‘.
2. ‚Versuch SW‘ vom Home-Bildschirm öffnen.
3. Erwartet: ‚Service Worker: steuert die Seite‘ · ‚Basis: 1‘ · ‚Netz: an‘ · ‚Datei der Basis in der Seite: 1‘.

**V/3 – Start ohne Netz**
1. ‚Versuch SW‘ ganz schließen (vom unteren Rand nach oben wischen und wegschieben).
2. Flugmodus ein, dann ‚Versuch SW‘ vom Home-Bildschirm öffnen.
3. Erwartet: Die Seite erscheint nach höchstens etwa 3 s. Unten steht eine neue Uhrzeit bei ‚Geöffnet um …‘. Dazu ‚Service Worker: steuert die Seite‘ · ‚Basis: 1‘ · ‚Netz: aus‘ · ‚Datei der Basis in der Seite: 1‘.

**V/4 – Netz kommt zurück**
1. ‚Versuch SW‘ offen lassen, den Flugmodus ausschalten und bis zu 15 s warten.
2. Erwartet: ‚Netz: an‘.

Rückmeldung kurz, z. B. ‚V: alles ok‘ oder ‚V/3 nicht ok – weiße Seite‘. Danach lade ich Stufe 2 hoch (V/5, Update auf Basis 2).

## Offene Usertests

Keine – P-132 ist erledigt (alles in Ordnung).

---
Nächste Version: keine Punkte bereit · Offen im Backlog: APD-142 (`sw.js`-Basis, Möglichkeit a, Versuch läuft; danach `searchfield`, `scrollanchor`), APD-135, APD-136, APD-148, APD-149 (Priorität 1).
