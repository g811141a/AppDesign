# P-148/1 – 12.50 wird zu 1.250,00: das ⓧ überschreibt die Zwischenablage

**Stand 23.12.2026** · Sitzung AppDesign 0065 · nachgestellt mit Reiselogbuch 3.76.0 / AppDesign 5.19.0 in WebKit, mit echtem Kopieren und Einsetzen

## Was passiert

1. Du kopierst 12.50 in einer anderen App.
2. Im Preisfeld steht noch ein alter Betrag, z. B. 1.250,00. Du leerst das Feld mit dem ⓧ.
3. Das ⓧ legt den gelöschten Betrag in die Zwischenablage. Dein 12.50 ist dort weg.
4. Du setzt ein und bekommst den alten Betrag zurück.

| Vorher im Feld | Handlung | Ergebnis |
|---|---|---|
| leer, nie gefüllt | 12.50 kopieren, einsetzen | 12,50, richtig |
| 1.250,00 | 12.50 kopieren, ⓧ, einsetzen | **1.250,00** |
| 80,00 | 12.50 kopieren, ⓧ, einsetzen | **80,00** |
| 1.250,00 | ⓧ, dann erst 12.50 kopieren, einsetzen | 12,50, richtig |

Das trifft jedes Textfeld mit ⓧ, nicht nur den Preis. **Vermutung:** So war es auch bei dir. Belegt ist es erst, wenn du sagst, dass vorher 1.250,00 im Feld stand.

**Warum die Prüfung es übersah:** `ablauf` prüft ausdrücklich, dass der gelöschte Text in der Zwischenablage liegt. Kopieren, leeren und dann einsetzen prüft keine.

## Woher das kommt

Es ist kein Versehen, sondern dein Wunsch vom 07.11.2026 (APD-124, R-5.6): ‚Der ausgeschnittene Wert bleibt in der Zwischenablage, um ihn später zu verwenden.‘ Bei Apple leert das ⓧ nur (Designrichtlinie 16).

## Möglichkeiten

| | Was sich ändert | Dafür | Dagegen |
|---|---|---|---|
| **a (Empfohlen)** | Das ⓧ lässt die Zwischenablage in allen Feldern in Ruhe | Kopieren, leeren, einsetzen klappt überall; wie bei Apple | Verlässt du das leere Feld, ist der alte Text nicht mehr in der Zwischenablage |
| b | Nur Zahlenfelder (Preis, Gesamtausgaben, Kilometer) lassen sie in Ruhe | Texte bleiben wie gewünscht erhalten | In Textfeldern wie Quartier und Ort bleibt der Fehler; zwei Verhalten |
| c | Nichts | – | Der Fehler bleibt |

Bei a holt der Pfeil im Feld den Text weiter zurück, bis du etwas eingibst oder das Feld verlässt.

## Wortlaut für a

**R-5.6 (Regelkatalog)**, drei Stellen, der Rest bleibt:

- Alt: ‚die App erfährt es; der geleerte Text kommt in die Zwischenablage; **an Stelle des ⓧ …**‘
  Neu: ‚die App erfährt es; die Zwischenablage bleibt, wie sie ist; **an Stelle des ⓧ …**‘
- Alt: ‚verfällt es (der Text bleibt in der Zwischenablage); geleert …‘
  Neu: ‚verfällt es; geleert …‘
- Alt, Prüfung und Gerät: ‚(dazu Rückgängig, Verfallen, Zwischenablage in Chromium)‘ und ‚Zwischenablage (in Notizen einsetzen)‘
  Neu: ‚(dazu Rückgängig, Verfallen, Zwischenablage unverändert)‘ und ‚kopieren, leeren, einsetzen‘

**Designrichtlinie 15.11**
- Alt: ‚liefert ein Befehl false, über den Wert. Zwischenablage mit `navigator.clipboard.writeText` im Tipp (Geste des Nutzers).‘
  Neu: ‚liefert ein Befehl false, über den Wert. Die Zwischenablage bleibt unberührt.‘

**Designrichtlinie 16, bewusste Abweichungen**
- Alt: ‚Schütteln und drei Finger sind wenig bekannt; der geleerte Text bleibt zusätzlich in der Zwischenablage‘
  Neu: ‚Schütteln und drei Finger sind wenig bekannt‘

## Testfälle (automatisch), Chromium und WebKit, iPhone und iPad

| Nr. | Handlung | Erwartet |
|---|---|---|
| APD-124/T-20 | 1.250,00 im Preisfeld, 12.50 kopiert, ⓧ, einsetzen | 12,50 (vor der Behebung 1.250,00) |
| APD-124/T-21 | dasselbe bei Quartier mit Text | der kopierte Text (vorher der alte) |
| APD-124/T-22 | ⓧ, dann Pfeil | der alte Text ist zurück, wie heute |

## Umsetzung

Käme noch in 5.19.1 / 3.76.1, zusammen mit der Korrektur von ⓧ und Pfeil. Sitzung 0062 setzt es um, weil sie die Stelle ohnehin bearbeitet. Prüflauf voll, wie vorgesehen. Vor dem Veröffentlichen frage ich dich.

---

## Entscheidung und Nachtrag (23.12.2026)

- **Nutzer, Fenster in 0065:** ‚Ja, überall (Empfohlen)‘ – Möglichkeit a mit dem Wortlaut oben, in 5.19.1 / 3.76.1, Prüflauf voll. Veröffentlichen ist damit nicht freigegeben.
- **Nutzer zum Ablauf:** ‚Ich habe verschiedenste konstellationen probiert und nie hat es funktioniert‘. Die Zwischenablage allein erklärt das nicht.
- **Nachgestellt, 12.50 kopiert und in ein gefülltes Preisfeld eingesetzt** (WebKit, 5.19.0, ohne ⓧ):

| Vorher im Feld | Handlung | Ergebnis |
|---|---|---|
| 1.250,00 | antippen, einsetzen | **1.250,00**, das Feld lehnt den eingesetzten Betrag ohne Hinweis ab |
| 80,00 | antippen, einsetzen | **80,00**, ebenso |
| 1.250,00 | alles auswählen, einsetzen | 12,50, richtig |
| 12.500,00 | alles auswählen, einsetzen | **1.250,00**, `typed` hält den Tausenderpunkt für gleichen Anfang |

- **Folge:** Steht einmal 1.250,00 im Feld, scheitern Antippen und Einsetzen genauso wie ⓧ und Einsetzen. Vor 3.76.0 machte das Feld aus 12.50 wirklich 1.250 (`0061 Gefundene Fehler.md`, 3), der Betrag kann also von früher stammen (Vermutung).
- **Nicht nachgestellt:** ein nie gefülltes Feld. Am Gerät zu bestätigen.
- **Nutzer, Test am iPhone:** auch im nie gefüllten Feld kommt 1.250,00 heraus. Ein eingesetzter Betrag, der nicht zum vorhandenen passt, soll diesen ganz ersetzen: ‚Ja, ersetzen (Empfohlen)‘.
- **Gefunden, leeres Feld:** Ein Satzzeichen hinter dem Betrag reicht. ‚12.50.‘, ‚12.50,‘ und ‚12.50 .‘ werden 1.250,00, ‚12.50‘ wird 12,50; mit Anführungszeichen (‚‚12.50‘‘) bleibt das Feld leer (WebKit, 5.19.0).
  Ursache: `normalize` hält den letzten Punkt bzw. das letzte Komma für das Trennzeichen und streicht den Punkt davor als Tausenderpunkt, ohne auf Dreiergruppen zu prüfen.
- **Offen:** ob beim Nutzer ein Satzzeichen mitkopiert war.
- **Kopierter Text des Nutzers (23.12.2026, im Chat):** nur ‚12.50‘, kein Satzzeichen. Die Ursache am Gerät ist damit weiter offen.
- **Messseite** `arbeit/0065-messung-preisfeld/` (echtes Preisfeld aus 5.19.0 und ein einfaches Feld, zeichnet alle Eingabe-Ereignisse auf). Geprüft mit `pruefen.cjs`: WebKit und Chromium 12,50, Gegenprobe (Punkt immer Tausenderpunkt) 1.250,00.
- **Nutzer, Fenster (23.12.2026):** Die Versionszeile am iPhone zeigt ‚Andere Nummern‘ als 3.76.0 / 5.19.0; welche, steht noch aus. Vermutung: P-148 lief ganz oder teilweise mit einer alten Version, deren Preisfeld aus 12.50 wirklich 1.250 machte. Offen: warum die App sich nicht aktualisiert hat.
- **Geklärt (Nutzer im Chat, 23.12.2026):** Am iPhone lief 3.75.0 / 5.18.0. Das Preisfeld dieser Version streicht jeden Punkt, daher 1.250,00. Offen: Gegentest am iPhone mit 3.76.0.
- **Warum nicht aktualisiert:** Im Service Worker kein Fehler gefunden (nur gelesen). Eine neue Version kommt erst, wenn die App neu startet; liegt sie nur im Hintergrund, bleibt die alte stehen, ohne Hinweis. Antwortet das Netz beim Start nicht in 3 s, kommt ebenfalls die gespeicherte Version. Vermutung: Die App war seit 07:57 UTC nicht ganz geschlossen.
- **Am Gerät bestätigt (23.12.2026):** 3.76.0 / 5.19.0 ergibt im leeren Feld 12,50. Die Messseite wird nicht mehr gebraucht.
