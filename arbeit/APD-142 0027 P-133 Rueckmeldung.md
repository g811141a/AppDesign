# P-133 – Rückmeldung ‚nicht ok‘ (Sitzung AppDesign 0027)

Stand 05.12.2026

## Deine Rückmeldung (05.12.2026, im Chat)

| Testfall | Ergebnis |
|---|---|
| P-133/0 Version prüfen | ok |
| P-133/1 Update von 3.62.0: alles noch da | ok, dazu ein neuer Wunsch (unten) |
| **P-133/2 Start ohne Netz (iPad)** | **funktioniert nicht** |
| P-133/3 Start ohne Netz (iPhone) | ok |
| **P-133/4 Netz kommt zurück (iPad)** | **funktioniert nicht** |

**Neuer Wunsch zu /1 (kein Fehler von 3.63.0):** Die Quartierliste soll nur so breit sein wie ihre breiteste Zeile. Die Linien sollen
wie bei einer Tageskachel aussehen und rechts nicht bis zum Rahmen gehen. Das frage ich danach in einem eigenen Fenster ab (‚Ins Backlog übernehmen?‘, 0 Nr. 24).

## Genauer (05.12.2026, im Fenster)

- **P-133/2:** Die App startet am iPad ohne Netz, aber die Meldung ‚Du bist offline‘ bzw. die graue Zeile fehlt.
- **P-133/4:** ‚Wieder online‘ fehlt.

## Vermutung: Am iPad war WLAN im Flugmodus noch an

- **So macht es Apple:** Flugmodus schaltet zuerst WLAN, Bluetooth und Mobilfunk aus. Hat man aber einmal im Flugmodus WLAN wieder eingeschaltet,
  merkt sich das iPad das und lässt WLAN beim nächsten Flugmodus an (Apple-Hilfe ‚Choose iPad settings for travel‘ und ‚Use Airplane Mode‘ –
  support.apple.com/guide/ipad/ipad96eda0af/ipados, support.apple.com/en-us/108785).
- Dann hatte die App echtes Netz: kein ‚Du bist offline‘, also auch kein ‚Wieder online‘. Genau das zeigt deine Rückmeldung. Am iPhone war
  WLAN offenbar aus, darum war /3 ok (Vermutung).
- **Lücke im Testfall:** P-133/2 und /3 sagen nur ‚Flugmodus ein‘, nicht ‚WLAN aus‘. Das verbessere ich in den nächsten Testfällen.

## Bitte /2 und /4 am iPad noch einmal

1. iPad quer, hell: die App mit Netz öffnen und ganz schließen.
2. Kontrollzentrum öffnen (oben rechts nach unten wischen): Flugmodus ein **und** WLAN aus (das WLAN-Symbol ist grau, nicht blau).
3. Die App vom Home-Bildschirm öffnen.
4. Erwartet: unten weiß ‚Du bist offline‘ mit ‚Die App arbeitet weiter; alles bleibt auf diesem Gerät.‘ und unten in der Seitenleiste grau
   ‚Offline – alles bleibt auf diesem Gerät‘.
5. App offen lassen, im Kontrollzentrum Flugmodus aus und WLAN ein, bis zu etwa 10 s warten.
6. Erwartet: unten ‚Wieder online‘; die graue Zeile verschwindet.

Bleibt der Fehler bei ausgeschaltetem WLAN, baue ich den Ablauf als feste Prüfung nach (0 Nr. 1).

## Was ich bisher gefunden habe (aus den Dateien)

- **Offline am iPad zuletzt bestätigt in P-42** (Reiselogbuch 3.15.1, 16.10.2026, Backlog ‚Erledigt‘). Danach wurde der Start ohne Netz
  nur am iPhone geprüft: P-132/2 (3.62.0) nur iPhone. Auch der Versuch `arbeit/APD-142/basis-2` wurde nur am iPhone bestätigt (V/1–V/5,
  Muster `serviceworker`).
- **Folge:** Es ist noch offen, ob der Fehler mit 3.63.0 (AD-Bean `serviceworker`) gekommen ist oder schon früher.
- **Früher gab es am iPad schon einmal eine weiße Seite ohne Netz:** RLB 3.13.2 hat sie mit der Frist von 3 s behoben (Backlog ‚Erledigt‘).
- **/4 hängt vermutlich an /2:** Wenn die App ohne Netz gar nicht startet, kann ‚Wieder online‘ nicht kommen (Vermutung).

## Nachfrage (im Fenster)

1. Was zeigt das iPad bei P-133/2 nach dem Öffnen ohne Netz?
2. Was passiert bei P-133/4?

## So gehe ich danach vor (0 Nr. 1)

1. Deinen Ablauf genau als feste Prüfung nachbauen: Ausgangszustand, Handgriffe, Safari-Eigenheiten einzeln und zusammen. Die Prüfung
   muss gegen den veröffentlichten Stand (Reiselogbuch 3.63.0, AppDesign 5.5.0) rot sein und bleibt für immer im vollen Lauf.
2. Erst dann beheben, dieselbe Lücke überall suchen und im Bericht nennen, auch warum die Prüfung den Fehler übersah (0 Nr. 11).
3. Die Korrekturversion kommt vor allem Neuen (0 Nr. 8). Gebaut wird erst nach deinem ‚Ja‘ zur Bau-Frage (0 Nr. 21).
4. Gelingt das Nachstellen nicht, frage ich nach.
5. Im Backlog trage ich P-133 als ‚ok bis auf /2 und /4‘ ein, zusammen mit der Korrekturversion.

## Danach in eigenen Fenstern

- Quartierliste: ‚Ins Backlog übernehmen?‘ und Priorität.
- `arbeit/APD-142/` löschen? Meine Empfehlung: erst nach der Korrektur, weil der Versuch `basis-2` beim Nachstellen am iPad helfen kann.

## Testfälle P-133/2 und /4 (wörtlich)

**P-133/2 – Start ohne Netz (iPad)**
1. iPad quer, hell: die App mit Netz einmal öffnen (Version 3.63.0 wie in P-133/0) und ganz schließen.
2. Flugmodus ein, die App vom Home-Bildschirm öffnen.
3. Erwartet: die App startet nach höchstens etwa 3 s aus dem Speicher mit der Seitenleiste; unten weiß die Meldung ‚Du bist offline‘ mit ‚Die App arbeitet weiter; alles
   bleibt auf diesem Gerät.‘ und unten in der Seitenleiste grau ‚Offline – alles bleibt auf diesem Gerät‘. Flugmodus bleibt für P-133/4 an.

**P-133/4 – Netz kommt zurück (iPad)**
1. Nach P-133/2 die App auf dem iPad offen lassen (Zeile ‚Offline – alles bleibt auf diesem Gerät‘ sichtbar).
2. Flugmodus aus und bis zu etwa 10 s warten.
3. Erwartet: unten die Meldung ‚Wieder online‘; die Zeile ‚Offline – alles bleibt auf diesem Gerät‘ verschwindet.
