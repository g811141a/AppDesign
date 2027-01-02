# Bisherige Fehler beim Drehen – AppDesign 0041

**Stand 12.12.2026** · Quelle: Abschnitte ‚Erledigt‘ in `BACKLOG.md` von AppDesign und Reiselogbuch (in dieser Sitzung gelesen). Spalte ‚sichtbar‘: ob der Fehler im **Endbild** steht oder nur **während** der Bewegung.

## 1. Safari meldet die neue Größe spät oder in anderer Reihenfolge

| Version | Fehler | Ursache | sichtbar |
|---|---|---|---|
| AppDesign 4.59.3 (APD-133) | Nach dem Drehen steht der Inhalt am Ende | `restoreTop` lief in der Lücke zwischen neuer Fenstergröße und `resize`; danach schrieb `rememberTop` ‚ganz am Ende‘ ins Gedächtnis | Endbild |
| Reiselogbuch 3.56.3 | oberster Tag bei spätem `resize` | wie APD-133 | Endbild |
| Reiselogbuch 3.59.3 (RLB-130) | Seitenleiste am iPad nach dem Drehen falsch | Safari meldet `resize`, bevor die Seitenleiste ihre neue Höhe hat (Safari-Modell `festNachResize`) | Endbild |
| AppDesign 4.59.2 (APD-129 Teil 2) | iPhone: Bild springt nach dem Zurückdrehen nach oben | der obere sichere Rand (Statusleiste) kommt verspätet; 250–300 ms stand die App 62 px zu tief | **nur während** |

## 2. Safari lässt eine Verschiebung zurück

| Version | Fehler | Ursache | sichtbar |
|---|---|---|---|
| AppDesign 4.59.1 (APD-129) | iPhone vom Home-Bildschirm: App rutscht nach dem Drehen um 62 px nach unten, Antippen trifft daneben | Safari lässt die Seite um die Statusleiste verschoben (`scrollY` und `offsetTop` 62, ohne Tastatur) | Endbild |

## 3. Lage merken und zurückstellen

| Version | Fehler | sichtbar |
|---|---|---|
| AppDesign 4.21.1 (APD-17), Reiselogbuch 3.20.1 | Drehen am Ende der Seite: ganz unten blieb nicht ganz unten | Endbild |
| Reiselogbuch 3.11.2 (RLB-78, R-51) | oberster Tag blieb beim Drehen nicht oben | Endbild |
| Reiselogbuch 3.10.1 (RLB-68) | Seitenleiste beim Drehen | Endbild |
| Reiselogbuch 3.59.1 / 3.59.2 (RLB-128, RLB-129) | Seitenleiste blieb nicht stehen bzw. kehrte nicht an ihre Stelle zurück | Endbild |

## 4. Offene Menüs und Sprechblasen

| Version | Fehler | sichtbar |
|---|---|---|
| Reiselogbuch 3.60.0 (RLB-131) | ‚Zuletzt gelöscht‘: nach einem gedrehten Kontextmenü stand die Sprechblase mittig, die Kachel blieb blau, beim nächsten Drehen lag die Kachel außerhalb der Liste | Endbild |
| AppDesign 5.0.0 (APD-154) | Drehprüfung um Menü und Sprechblase neben einer Kachel erweitert | Endbild |

## 5. Elemente nach dem Drehen neu aufbauen

| Version | Fehler | sichtbar |
|---|---|---|
| AppDesign 4.33.0 (APD-75, APD-76) | Verlauf und Pfeile der Kapsel nach dem Drehen nicht neu | Endbild |

## 6. Wackler der Prüfungen (kein Fehler der App)

APD-134 (Kachel fehlte kurz, 4.60.1), APD-157 (feste Pausen statt Warten, 5.7.0), jetzt APD-168.

## Ergebnis

- Von den Fehlern beim Drehen in den Abschnitten 1–5 zeigt sich **genau einer nur während der Bewegung**: APD-129 Teil 2, der Sprung um 62 px. Alle anderen stehen im Endbild.
- Für diesen einen misst die Drehprüfung jedes Bild. Er war groß (62 px, 250–300 ms) und am Gerät gut zu sehen.
- Für APD-168 heißt das: Eine Grenze, die nur sichtbare Sprünge rot macht (Möglichkeit c, ±4 px je Bild), hätte APD-129 Teil 2 sicher gefunden.
- Das Mitgleiten beim Drehen bleibt dann aber bestehen. Bei längerer Zwischenphase kann es sichtbar werden (Versuch: bis 26 px). Das behebt nur Möglichkeit a oder b in `ui.js`.
- Möglichkeiten a, b und c: `arbeit/APD-168 0041 Warum jedes Bild beim Drehen.md`.
