# APD-190 – Infotext im Menü klebt am zweizeiligen Punkt: Textentwurf (Sitzung AppDesign 0064)

**Freigabe:** Fehler vom Nutzer gemeldet am 22.12.2026, Bau mit ‚Ja‘ im Chat (vorgesehen für AppDesign 5.20.0, Reiselogbuch 3.77.0). Zweig `bau-0064-pakete`. Bild: `arbeit/APD-190 0064 Infotext im Menü.png`.

## Ursache

`.menu .sub` rückt 8 px nach oben. Bei einem einzeiligen Punkt (46 px hoch) ist darunter Luft, bei einem zweizeiligen nicht. Am iPad und iPhone lag der Infotext 4 px in der zweiten Zeile (gemessen in WebKit mit der veröffentlichten Fassung 5.16.1).

## CHANGELOG AppDesign

- **Infotext im Menü mit Abstand (APD-190):** Der graue Text unter einem Menüpunkt steht jetzt immer mit Abstand darunter, auch wenn der Name zwei Zeilen hat oder die Schrift groß ist – z. B. im Teilen-Menü unter ‚PDF (mit iOS 27 zurzeit nicht möglich)‘. Einzeilige Punkte bleiben bei normaler Schrift gleich hoch.

Testfall:

1. Reiselogbuch öffnen, Teilen antippen. Erwartet: Unter ‚PDF (mit iOS 27 zurzeit nicht möglich)‘ steht der graue Text mit sichtbarem Abstand, wie unter ‚HTML‘.

## BACKLOG AppDesign (erledigt)

| APD-190 | **Infotext im Menü klebt am zweizeiligen Punkt** (Nutzer 22.12.2026, Sitzung AppDesign 0064); Prüfung APD-190/T-1 nach jedem Schritt der Grundregeln, Gegenprobe `masse:infotext` | 5.20.0 | 22.12.2026 |

## Designrichtlinie (nur Vorschlag, nicht freigegeben)

- R-4.1, Prüfspalte: `menuSubtitles` (hig.mjs) ergänzen.
