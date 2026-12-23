# AppDesign 0072 – Ergebnis Datensicherheit über Versionen hinweg

Stand 24.12.2026 · Zweig `bau-0072-rlb6` in AppDesign und ReiseLogBuch (5.24.0 / 3.81.0) · nichts veröffentlicht · nur erfundene Reisen

## Kurz

- **Fünf Wege gefunden, auf denen Eingaben still verschwinden oder Gelöschtes zurückkommt.** Alle fünf stecken auch in der veröffentlichten 3.76.2. Alle sind auf dem Zweig behoben, je mit einer Prüfung, die vorher rot war.
- **Gewürfelte Abläufe mit zwei Geräten:** In der bisherigen 3.81.0 wichen 17 von 32 Abläufen vom erwarteten Ergebnis ab, mit der Korrektur 0 von 31.
- **Ein altes Gerät verliert weiter Daten:** Gleicht ein Gerät mit 3.76.2 ab, geschieht der Verlust dort, bevor das neue etwas davon sieht. Darum beide Geräte möglichst am selben Tag heben.
- **Drei Entscheidungen offen** (unten).

## Funde

| Nr. | Was passiert | Seit | Behoben |
|---|---|---|---|
| D-1 | **‚🚌 Bus‘ verschwindet:** Auf einem Gerät bis 3.76.2 nur den Titel ändern löscht das Reisemittel Bus. Beim Abgleichen verschwindet es auch auf dem neuen Gerät. | Bus: 3.77.0 | nur für die Zukunft: Ab jetzt bleiben unbekannte Reisemittel und unbekannte Felder eines Tages erhalten. 3.76.2 selbst lässt sich nicht mehr ändern. |
| D-2 | **Eintragungen fehlen nach dem Löschen:** Das iPhone trägt einen Tag ein, das iPad löscht die Reise, ohne davon zu wissen. Nach dem Abgleichen fehlt der Tag in ‚Zuletzt gelöscht‘ und nach ‚Wiederherstellen‘. Ebenso, wenn beide löschen oder das iPad nach dem Löschen am iPhone weiter ändert. | nachgestellt ab 3.59.0 (seit es ‚Zuletzt gelöscht‘ gibt) | ja: Auch gelöschte Reisen werden Feld für Feld zusammengeführt. |
| D-3 | **Geleertes kommt zurück:** Ein gelöschter Tag oder eine aufgehobene Sperre ist wieder da, wenn man später ein älteres Backup abgleicht. | Tag: nachgestellt ab 3.20.0, Sperre in 3.76.2 | ja: Der Zeitpunkt des Leerens bleibt erhalten. |
| D-4 | **Zwei offene Fenster:** Ist die App auf einem Gerät zweimal offen, überschreibt das zuletzt speichernde Fenster die Änderungen des anderen. | nachgestellt ab 3.59.0, vermutlich schon immer | ja: Beim Speichern wird der Stand des anderen Fensters dazugeführt. Angezeigt wird er dort erst nach dem nächsten Start. |
| D-5 | **Unlesbarer Speicher:** Sind die gespeicherten Daten beschädigt, startet die App leer, und das nächste Speichern überschreibt alles. | nachgestellt ab 3.59.0 | teilweise: Die alten Daten liegen danach unter `reiselogbuch.v1.unreadable`. Die App sagt es noch nicht (Entscheidung 2). |

Dazu eine Folge von D-2: Wird eine gesperrte Reise auf einem Gerät **entsperrt und dann gelöscht**, kam sie bisher vom anderen Gerät gesperrt zurück. Jetzt gilt auch bei der Sperre der neuere Stand, die Reise ist gelöscht. Wurde gelöscht,
ohne die Sperre zu kennen, kommt sie wie bisher gesperrt zurück (15.18 Fall 23).

## Nachstellung und Ursache

- **D-1:** 3.81.0 mit ‚Zug, Bus, Fuß‘ → Backup → 3.76.2 ‚Ersetzen‘ → Reise einstellen, Titel ändern, sichern → Backup → 3.81.0 ‚Abgleichen‘: ‚Zug, Fuß‘. Ursache: Das Fenster schreibt nur die Reisemittel zurück, die es kennt, und stempelt das als neue Änderung.
- **D-2:** `createSync.merge` nahm für ‚Zuletzt gelöscht‘ den ganzen Eintrag des jüngeren Löschens statt je Feld das Neuere (R-9.3).
- **D-3:** `mergeFields` ging nur über Felder mit Wert. Waren beide Seiten geleert, fiel der Zeitpunkt weg.
- **D-4, D-5:** `storage.save()` schrieb, ohne nachzusehen, was inzwischen im Speicher steht.

## Ohne Befund

| Geprüft | Ergebnis |
|---|---|
| Backup aus 3.81.0 in 3.59.0, 3.60.0, 3.68.0, 3.70.0, 3.73.1, 3.76.2, 3.77.0 bis 3.80.0 und zurück, ‚Ersetzen‘ und ‚Abgleichen‘ | nichts verändert |
| dasselbe mit 3.10.0 bis 3.58.0 | Reisen gleich; ‚Abgleichen‘ verwirft dort den Inhalt von ‚Zuletzt gelöscht‘, 3.41.0 auch Kilometer mit Nachkommastelle |
| Fenster Reise, Tag, Fazit und Sperre: ein Feld ändern | nur dieses Feld ändert sich (3.77.0, 3.79.0, 3.80.0, 3.81.0; davor siehe D-1) |
| abgeschnittene, leere oder fremde Backup-Datei | Meldung, nichts verändert |
| Speicher voll beim Abgleichen und Ersetzen | Meldung ‚Speichern fehlgeschlagen‘, der alte Stand bleibt gespeichert |
| 500 Reisen mit je 14 Tagen (1,8 Mio. Zeichen) | Start 0,7 s, Speichern 29 ms, Abgleich richtig |
| Absturz mitten im Speichern, 12-mal | 12-mal unversehrt |

Kleinigkeiten ohne Änderung: Ein Backup mit einem kaputten Eintrag meldet den Grund englisch (‚Cannot read properties of null‘). Eine Datei, in der eine Reise ohne Kennung steht, wird angenommen; die App selbst schreibt so etwas nicht.

## Entscheidungen

| Nr. | Frage | Empfehlung |
|---|---|---|
| 1 | D-2 bis D-5 als eigene Korrekturversion vor 5.20.0 bis 5.24.0 herausgeben? | **ja**, weil Daten verloren gehen (Zusammenarbeit 0 Nr. 21); der Kern von `createSync` ist von 5.11.0 bis 5.24.0 gleich, und die Änderung an `ui.js` lässt sich probeweise ohne Konflikt auf 5.19.2 (veröffentlicht) übertragen; geprüft ist sie dort nicht |
| 2 | Soll die App melden, wenn der Speicher nicht lesbar war? | **ja**, Fenster beim Start; Entwurf: ‚Daten nicht lesbar‘ – ‚Die gespeicherten Daten konnten nicht gelesen werden. Eine Kopie bleibt auf diesem iPad erhalten. Bitte dein letztes Backup laden.‘ |
| 3 | Reicht es, dass Änderungen aus einem zweiten Fenster erst nach dem nächsten Start erscheinen? | **ja**: Verloren geht nichts, und sofortiges Einblenden könnte offene Eingaben stören |

**Hinweis für dich, sobald 3.77.0 da ist:** zuerst iPhone und iPad auf die neue Version bringen, dann ‚Bus‘ verwenden.

## Prüfungen

- **Neu:** `tests/abgleich.mjs` Fälle 25 bis 27 und 200 gewürfelte Abläufe mit festen Startwerten (rund 0,3 s) · `tests/backup.mjs` `checkSpeicherSchutz` (zwei Fenster, unlesbarer Speicher) · Reiselogbuch `ablauf-reisemittel-zeile` (unbekanntes Reisemittel und Feld).
- **Rot vorher:** Abgleich 15 und Speicher 4 Meldungen in 3.76.2 und 3.81.0, danach 0, je in Chromium und WebKit. Die Prüfung zu D-1 ist mit der bisherigen `index.html` von 3.81.0 rot (2 Meldungen).
- **Gemischte Versionen:** 56 Abläufe mit 3.59.0, 3.70.0, 3.76.2 und 3.77.0 gegen die Korrektur. Auf dem korrigierten Gerät ging in keinem etwas verloren; jede Abweichung stammt aus einem Abgleich auf dem alten Gerät.
- **Betroffene Prüfungen der App:** @@APP@@

**Nicht geprüft:** echte Geräte, iCloud, der volle Prüflauf, verschieden gehende Uhren auf iPhone und iPad (der Abgleich verlässt sich auf die Uhrzeit). Die gewürfelten Abläufe über mehrere Versionen liefen nur in Chromium.

## Texte (Entwurf)

- **Designrichtlinie 15.18, neue Zeilen der Tabelle:**
  - 25 · ‚Auf dem iPhone geändert, danach auf dem iPad gelöscht (das iPad kannte die Änderung nicht)‘ · beide Geräte: gelöscht; ‚Zuletzt gelöscht‘ enthält die Änderung vom iPhone
  - 26 · ‚Auf dem iPhone geändert und gelöscht, auf dem iPad danach geändert‘ · beide Geräte: bleibt erhalten, mit den Änderungen von beiden
  - 27 · ‚Feld geleert und abgeglichen, danach ein älteres Backup geladen‘ · bleibt leer
- **R-9.3, Ergänzung am Ende:** ‚auch in ‚Zuletzt gelöscht‘ gilt je Feld das Neuere; die Sperre gilt nach dem neueren Stand‘; Prüfung: ‚abgleich.mjs (Fälle 1–27, gewürfelte Abläufe, Gegenproben Fall 23 und 24)‘.
- **R-9.1, Ergänzung am Ende:** ‚Speichern überschreibt nichts still: Änderungen aus einem zweiten Fenster kommen dazu, Unlesbares bleibt als Kopie‘; Prüfung: ‚backup.mjs‘.
- **CHANGELOG:** ‚**Datensicherheit:** Beim Abgleichen, Löschen und Wiederherstellen gehen keine Eingaben mehr verloren (D-2, D-3). Zwei offene Fenster überschreiben sich nicht mehr (D-4). Beschädigte Daten werden vor dem Speichern beiseitegelegt (D-5).
  Reisemittel und Felder einer neueren Version bleiben erhalten (D-1). AD-Bean: `storage` (Verhalten beim Speichern), Abgleich `createSync`‘.
- **Usertest:** 1. iPhone: in einer Reise einen Tag eintragen, nicht abgleichen. 2. iPad: dieselbe Reise löschen, Backup erstellen. 3. iPhone: ‚Backup laden‘ → ‚Abgleichen‘, dann in ‚Zuletzt gelöscht‘ → ‚Wiederherstellen‘.
  Erwartet: Die Reise ist mit dem Tag vom iPhone wieder da.
