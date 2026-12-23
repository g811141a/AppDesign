# Übergabe an die nächste Sitzung

**Stand 23.12.2026, 09:15 UTC** · geschrieben in ‚AppDesign 0061‘ für ‚AppDesign 0065 – Korrektur 5.19.1 und Veröffentlichen‘. Gilt nur auf dem Zweig `vorarbeit-prio1`. Sitzungskette: 0061 Tiefe 6 von 8, 0065 also 7.

## 1. Lagebild

`main`: AppDesign 5.19.0 (938a14a), Reiselogbuch 3.76.0 (8c5038a), Pages success. Der Usertest P-148 hat Fehler gezeigt: /1, /4, /9 und ⓧ außerhalb des Felds.

| Version | Zweige | Stand | Usertest |
|---|---|---|---|
| 5.19.1 / 3.76.1 | `bau-0062-stufe3` | Bauauftrag an 0062 am 23.12. gegeben, noch kein Commit | P-154 |
| 5.20.0 / 3.77.0 | `vorbereitung-5.20.0` 95a0c9c, `vorbereitung-3.77.0` 8ea7203, Import `vorbereitung-bus` 25d1a23 (1.5.0) | Chromium grün, WebKit-Lauf abgebrochen; braucht 5.19.1 und einen neuen vollen Lauf | P-149 |
| 5.21.0 / 3.78.0 | `bau-0063-nacht` 96d9b63 / ce758a5 | gebaut, voller Lauf angehalten | P-150 |
| 5.22.0 / 3.79.0 und 5.23.0 / 3.80.0 | `bau-0063-field` a4ed1f8 / 3b3df78 | gebaut; laut 0063 nur zusammen veröffentlichen, die Regeltexte stehen erst in 5.23.0 | P-151, P-152 |
| 5.24.0 / 3.81.0 | `bau-0063-field` | Kacheln, ein Aufbau für alles: 0063 baut | P-153 |

Sitzungen: 0062 = session_01HyGMKQpwQuL3LdXsgfJQAD, 0063 = session_01HyGMKQENJHeSLzTQDFLeSR, 0061 = session_01HyGMKSAwU5JtvbqnxAZWZQ.

## 2. Entscheidungen des Nutzers

- 22.12.: 5.18.0 bis 5.20.0 veröffentlichen, jeweils nach vollem grünem Lauf und nach der Rückmeldung zur vorigen Version; Bus auch im Import, zusammen mit 3.77.0. Selbst gefundene Fehler selbst beheben und danach nennen (0 Nr. 21).
- 23.12., P-148: ‚Bitte korrigieren und prüfen ob es bei anderen eingabefeldern auch so ist.‘ Zum Veröffentlichen von 5.19.1 hat er nichts gesagt; 0061 hat ihm zugesagt, vorher zu fragen.
- 23.12., Kacheln: Bau frei, Wortlaut in `arbeit/0061 Kachelform iPad und Hinweise.md`; Bilder und Regeltexte sind ihm vorher zugesagt.
- Laut 0063 (dort im Chat, 23.12.): ‚Ja, alle zwölf Regeltexte so einsetzen‘ (APD-186, RLB-134, APD-189, APD-139). Veröffentlichen von 5.21.0 bis 5.24.0 ist nicht freigegeben.
- Testfälle immer als Datei mitschicken.

## 3. Offene Frage an den Nutzer (in 0061 gestellt, noch ohne Antwort)

Stand im Preisfeld schon ein Betrag, bevor er 12.50 eingegeben hat, und hat er getippt oder eingefügt? Im leeren Feld ist der Fehler nicht nachgestellt.

## 4. Auftrag

1. Commits von 0062 abwarten. Behebung ansehen (`arbeit/0061 P-148 Rueckmeldung.md`, `.patch`, `Nachstellung.cjs`); P-148/4 ist nicht nachgestellt.
2. Voller Lauf von 5.19.1 / 3.76.1, dann den Nutzer fragen, `los`, Testfälle P-154 als Datei.
3. Danach 5.20.0 mit Import (0063 übernimmt 5.19.1 in alle späteren Stände), dann der Reihe nach weiter.
4. Vor 5.21.0 die geänderte Prüfung `ablauf-abspielen` (APD-169/T-7) selbst ansehen, dem Nutzer zugesagt.
5. Am Ende 0060 als Elternsitzung von 0061 informieren: session_01HyGMKQxz78LqxdLxZYSHDw.

## 5. Gemessen und gelernt

- `tap()` in Playwright ist kürzer als 80 ms und löst den Berühr-Effekt nie aus: mit mindestens 130 ms prüfen.
- Lauf vorziehen: `node tests/alle.mjs --jobs 4` im Reiselogbuch-Ordner, dann `los --app reiselogbuch --jobs 4` im selben Ordnerpaar übernimmt die grünen Ergebnisse. Die Ergebnisse aus 0061 lagen nur in deren Container.
- `los` verlangt im CHANGELOG je Thema genau ‚- AD-Bean: …‘. Pages-Stand über api.github.com, github.io ist vom Netz gesperrt.
- Das Repo ist öffentlich: Gerätefotos, Videos und private Reisen nicht hochladen.

Mehr: `arbeit/0061 Stand Hauptsitzung.md`, `arbeit/0061 Gefundene Fehler.md`.
