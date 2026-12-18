# Reihenfolge der APD-Themen – Vorschlag

**Sitzung AppDesign 0044 · 18.12.2026** · Vorgabe des Nutzers (im Fenster): ‚Zuerst erledigen wir alle APD-Themen und stellen die RLB-Themen zurück.‘
RLB-134, RLB-135, RLB-136 (bereit) und RLB-6 bleiben im Backlog des Reiselogbuchs, wie sie sind, und werden bis dahin nicht bearbeitet.

## Offene APD-Themen (`node werkzeug/backlog.mjs`)

- **Priorität 1:** APD-135, APD-136, APD-142, APD-147, APD-149
- **Priorität 2:** APD-139, APD-141, APD-150, APD-155, APD-161, APD-173
- **Priorität 3:** APD-70, APD-156, APD-165, APD-166, APD-171 · Später: 20 Punkte

## Vorschlag für die Reihenfolge der Priorität 1 (Qualität vor Token vor Zeit, 0 Nr. 31)

| Nr. | Thema | Stand laut Backlog | Warum an dieser Stelle |
|---|---|---|---|
| **1 (Empfohlen)** | **APD-135 Schritt 4 Rest** (Konsolidierung) | B-3.3 Schritte 1–3 gebaut, zuletzt 5.12.1 (Möglichkeit b, −129 s). Als Nächstes laut Backlog ‚Schritt 4 Rest‘ | Setzt die Arbeit aus 0043 fort, die Nachweis-Tabelle ist frisch. Sie räumt die Prüfungen auf, bevor neue Beans dazukommen, und jeder spätere Prüflauf wird kürzer. |
| 2 | **APD-149** Framework mit Steuer-Bean | Beans `commands` und `presentation` seit 5.0.0, Konzept und Entscheidungen J-1 bis J-8 | Legt fest, wie Beans zusammenarbeiten. **Vermutung:** Das sollte vor dem Umzug weiterer Bausteine geklärt sein. |
| 3 | **APD-142 mit APD-136** Allgemeines nach AppDesign als AD-Beans | etwa 450 Zeilen in der App, 175 eindeutig (U-14 bis U-24); dazu seit heute die Menü-Bean | Baut nach dem Framework die einzelnen Beans. Dazu gehört die Menü-Bean, mit der die Prüfung in der App entfällt. |
| 4 | **APD-147 b/c** Schneller prüfen | a gebaut (M-3, −14 %); b = 4 Läufe gleichzeitig (berührt 0 Nr. 2, Wortlaut nötig), c nicht empfohlen | Zeit ist die dritte Priorität. Mehr Last bringt nach 5.6.0 belegt Wackler. |

Danach Priorität 2 (APD-173 Wackler `hig` zuerst, weil er Prüfläufe stört), dann Priorität 3.

## Sitzung

- Das Thema dieser Sitzung (Usertest P-140) ist abgeschlossen (0 Nr. 12, 13). Jedes Thema oben ist groß und bekommt eine eigene Sitzung.
- **Empfehlung:** Übergabe an **AppDesign 0045 – APD-135 Schritt 4**.
  - Die Sitzungskette ist an der Grenze (Tiefe 8 von 8, `get_session`). Ich schreibe die Übergabe mit dem Starttext, den neuen Chat öffnest du selbst in derselben Umgebung.
  - Kontext jetzt etwa 205.000. Ein großes Thema hier würde mit der Vorgeschichte früher an die Grenze von 500.000 kommen.
