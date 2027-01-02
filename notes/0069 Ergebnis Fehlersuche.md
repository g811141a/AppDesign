# Fehlersuche in 5.24.0 / 3.81.0 – Ergebnis (Sitzung AppDesign 0069)

**Stand 24.12.2026** · Zweig `bau-0069-fehlersuche` in AppDesign und ReiseLogBuch, abgezweigt von `bau-0063-field`. Nichts veröffentlicht. Alles mit erfundenen Reisen.

## 1. Kurz

- **11 Fehler gefunden und behoben**, 7 davon verlieren oder verdecken Daten (F-3 bis F-8 und D-3). D-3 hat 0072 gefunden. Zu jedem gibt es eine Prüfung, die vorher rot war.
- **Eilig für 5.20.0:** F-9 steckt in 5.20.0 bis 5.24.0 (ein Skriptfehler durch die Übernahme aus 5.19.2) und in einem Teil schon in der veröffentlichten 5.19.2.
- **Schon in der veröffentlichten Fassung** (nach dem Code): F-1 bis F-8, F-10, D-3 (laut 0072) und der zweite Teil von F-9.
- **7 Entscheidungen offen** (Abschnitt 4). E-1 kann Daten kosten.

## 2. Funde, alle behoben

| Nr. | Was falsch war | Ursache | Seit | Datenverlust |
|---|---|---|---|---|
| F-1 | iPad mit angeschlossener Tastatur: Nach dem Schreiben mehrerer Zeilen ging der erste Tipp auf das Häkchen oder auf ‚keinen Google-Maps Link‘ ins Leere. | Beim Drücken verliert das Feld den Fokus. Das gewachsene Fenster rückte sofort in die Mitte, der Klick ging daneben. | 4.28.1 | nein |
| F-2 | ⓧ in einem langen Text: Der Klick derselben Berührung traf danach, was unter den Finger gerutscht war, z. B. ↺ der Smiley-Leiste. | ⓧ wirkt seit P-154/5 beim Loslassen, der Klick kommt erst danach. | 5.19.2 | nein |
| F-3 | App in den Hintergrund, bevor 10 s um sind: Das zuletzt Geschriebene war nicht gespeichert. Beendet iOS die App, ist es weg. | Gespeichert wurde nur über die Uhr, die im Hintergrund steht (R-5.10). | Version 11 oder früher | **ja** |
| F-4 | Tag nur öffnen und mit dem Häkchen schließen (oder 10 s warten) änderte ihn: ‚Quartier wie Vortag‘ am ersten Tag und Wetter in anderer Schreibweise (🌤️ statt 🌤) fielen weg. Dazu erschien ‚Automatisch gespeichert‘ ohne Änderung. | Verglichen wurde mit dem gespeicherten Tag statt mit der Maske beim Öffnen. | Version 11 oder früher | **ja** |
| F-5 | Abgleich: ‚Quartier wie Vortag‘ auf einem Gerät verdeckte ein neueres Quartier vom anderen. Beim nächsten Speichern des Tages fiel es weg. | Abgeglichen wird je Feld, die beiden Felder gehören aber zusammen. | dem Abgleich je Feld (3.10.0 oder danach) | **ja** |
| F-6 | Abgleich: drüben gelöscht, hier vorher geändert. In ‚Zuletzt gelöscht‘ fehlten die Änderungen von hier. | Übernommen wurde nur die Fassung des Geräts, das gelöscht hat. | 4.71.0 | **ja** |
| F-7 | Abgleich: hier geändert und gelöscht, drüben danach geändert. Der Eintrag kam ohne die Änderungen von hier zurück und verschwand aus ‚Zuletzt gelöscht‘. Dazu: hier entsperrt und gelöscht, drüben noch gesperrt – die alte Sperre holte ihn zurück. | wie F-6, bei Einträgen, die trotz der Löschung bleiben | 4.71.0 | **ja** |
| F-8 | Ein Backup mit einem Reiselogbuch ohne brauchbares Datum machte die App nach jedem Start leer. An die übrigen Reiselogbücher kam man nicht mehr heran. | Der Aufbau der Liste brach ab. | 3.44.0 (Jahr als Kopf) | **ja**, nicht mehr erreichbar |
| F-9 | Ab Textgröße AX1 wirkte ⓧ mit dem Finger nicht: in Textfeldern (Skriptfehler `GROSS_SEL is not defined`) und in beiden Suchen. | Umbenennung in 5.20.0 traf auf den Teil aus 5.19.2. In der Suche galt der Klick nach dem Loslassen als erledigt. | Textfelder 5.20.0, Suche 5.19.2 | nein |
| F-10 | Betragsfeld: Cursor gleich hinter dem Tausenderpunkt, die Rücktaste tat nichts. | Gelöscht wurde nur der Punkt, den das Feld gleich wieder setzte. | 5.19.0 | nein |
| D-3 | Abgleich: Ein auf beiden Geräten geleertes Feld oder eine aufgehobene Sperre kam zurück, sobald man ein älteres Backup abglich. | Der Zeitpunkt des Leerens ging verloren, wenn das Feld auf beiden Seiten leer war. | nicht untersucht, laut 0072 auch in 3.76.2 | **ja**, alter Wert statt des neuen |

**Vermutungen, am Gerät nicht gemessen**

- F-2: Safari prüft beim Klick wohl noch einmal, was unter dem Finger liegt, und lässt den Klick dann womöglich ganz weg. Belegt ist der Fehler nur in der Prüfumgebung.
- F-1: nachgestellt mit Zeiger und geschlossener Bildschirmtastatur. Mit offener Bildschirmtastatur bleibt das Fenster nach dem Code stehen.
- ‚Seit‘ ist aus dem Code der alten Fassungen gelesen, nicht mit ihnen nachgestellt.

**Verhalten bei F-8 im Einzelnen:** Fehlt Beginn oder Ende oder ist es kein Datum, gilt der Zeitraum der erfassten Tage, sonst heute. Enthält eine Datei Einträge, die gar keine sind, wird sie wie bisher abgelehnt
(vorhandener Text ‚Die Datei ist kein Backup dieser App.‘).

## 3. Geprüft

**Neue Prüfungen** (im Lauf `tests/alle.mjs` und in `tests/README.md` eingetragen)

- `ablauf-fehlersuche`: jeder Fund nachgestellt, vorher rot, jetzt grün in Chromium und WebKit.
- `ablauf-gewuerfelt`: gewürfelte Bedienung mit festem Startwert. Nach jedem Schritt vergleicht sie die gespeicherten Daten mit einer eigenen Buchführung und misst die Grundregeln.
- `ablauf-abgleich-gewuerfelt`: zwei Geräte ändern, löschen, sperren und gleichen gewürfelt ab.

**Gewürfelt**

- Bedienung: 41 Abläufe mit je 45 Schritten (28 Chromium, 13 WebKit), iPhone und iPad, hoch und quer, hell und dunkel, Text 17, 23 und 33, vier davon mit ‚Kontrast erhöhen‘ und ‚Bewegung reduzieren‘. Kein
  Datenverlust und keine verletzte Grundregel mehr. Eine Abweichung lag an der Buchführung der Prüfung und ist berichtigt.
- Abgleich: 30 000 Verläufe in Chromium, 2 000 in WebKit. Beide Geräte sind danach gleich, jedes Feld hat seinen neuesten Wert.
- Wildes Tippen an zufällige Stellen: rund 7 100 Handgriffe, kein Skriptfehler, kein Reiselogbuch verschwunden (Handwerkzeug, nicht im Repo).
- Betragsfeld: rund 3 300 Eingaben gegen ein Rechenmodell, nach F-10 ohne Abweichung (Handwerkzeug, nicht im Repo).

**Vorhandene Prüfungen, je Chromium und WebKit grün:** regeln-ablauf, tastatur, text-regeln, start-regeln, abgleich-regeln, backup-regeln, bean-katalog, verlauf-vorschlaege, von `ablauf-…` feld-rollen, feld-cursor,
tastatur-still, blatt, fenster, fenster-breite, smiley-leiste, suche-liste, einstellen, preis-km, gefuehrt, zuletzt-geloescht, abgleich, abgleich-faelle, abgleich-ui, verwerfen-abgleich, texte-ablaeufe, fremdtext, iphone, von der
Prüfseite die Teile felder, suche, fenster, menue, sprechblase, grossanzeige. Dazu doku-regeln, schnittstelle-regeln und version-regeln.

Auf dem Endstand liefen die drei neuen Prüfungen, regeln-ablauf, tastatur, bean-katalog, verlauf-vorschlaege, doku-regeln, schnittstelle-regeln und feld-rollen, feld-cursor, tastatur-still, blatt, fenster-breite,
smiley-leiste, abgleich-ui, verwerfen-abgleich, texte-ablaeufe. Die übrigen liefen auf einem Stand, der sich davon nur in der zurückgenommenen Änderung zu E-7 (Smiley einfügen) unterscheidet; version-regeln lief
früher, an den Versionen ist nichts geändert.

Nach D-3 liefen abgleich-regeln, die übrigen Abgleich-Prüfungen, backup-regeln und zuletzt-geloescht erneut, dazu 10 000 gewürfelte Abgleiche je Browser, jetzt auch mit älteren Backups.

**Nicht geprüft**

- Kein voller Prüflauf und kein Lauf am Gerät.
- Die Bildschirmtastatur war beim Würfeln nicht nachgebildet, Diktieren und Teilen-Menü gar nicht.
- `ablauf-gewuerfelt` tippt kurz, nicht mit der Dauer eines Fingers (Thema von 0070).

## 4. Zu entscheiden

| Nr. | Frage | Empfehlung |
|---|---|---|
| E-1 | **Zwei offene Fenster derselben App** (zwei Safari-Tabs, evtl. zwei Fenster am iPad): Das zweite überschreibt beim Speichern alles, was das erste seit dem Öffnen gespeichert hat. Nachgestellt mit zwei Tabs. Ob die App vom Home-Bildschirm zwei Fenster haben kann, ist nicht geprüft. | **Beheben:** Vor dem Speichern nachsehen, ob der Speicher noch der eigene Stand ist, sonst mit dem vorhandenen Abgleich zusammenführen. Nicht gebaut: Es ist neues Verhalten der AD-Bean `storage`, und ein offenes Fenster hält noch das alte Reiselogbuch in der Hand, das braucht einen eigenen Entwurf. |
| E-2 | **Wiederherstellen in einen belegten Zeitraum:** Hat ein neues Reiselogbuch inzwischen denselben Zeitraum, stehen danach beide da. ‚Reiselogbuch einstellen‘ lässt dann nicht einmal mehr den Titel ändern, bis der Zeitraum passt. | **Prüfung lockern:** Die Überschneidung nur melden, wenn der Zeitraum geändert wurde. |
| E-3 | **Gelöscht vor mehr als 30 Tagen, dazwischen nie abgeglichen:** Beim Abgleich verschwindet das Reiselogbuch auf dem anderen Gerät sofort, ohne ‚Zuletzt gelöscht‘, auch mit Einträgen, die es nur dort gab. Dasselbe geschieht laut 0072, wenn das andere Gerät mit einer Version ohne ‚Zuletzt gelöscht‘ (vor 3.59.0) gelöscht hat. Der Abgleichbericht nennt es ‚gelöscht‘. | **Auch dort nach ‚Zuletzt gelöscht‘ legen**, Frist ab dem Abgleich. Betrifft 15.18 Fall 2 und 4, darum nicht gebaut. |
| E-4 | **Zwei sichtbare Texte** mit falscher Einzahl, siehe Abschnitt 5. | Einsetzen. |
| E-5 | **Unbekannte Namen im Code** (wie F-9) fallen heute erst auf, wenn die Stelle läuft. `eslint` mit der Regel `no-undef` fand F-9 sofort und sonst nichts in `ui.js` und im Skript der App. | **Als Prüfung in den Vorlauf** (`schnittstelle`), Laufzeit wenige Sekunden. |
| E-6 | **Offline-Speicher bei einer zweiten App:** Der Service Worker löscht beim Aktualisieren jeden Speicher der Adresse außer dem eigenen, also auch den einer anderen App unter g811141a.github.io. Heute gibt es nur das Reiselogbuch, darum ohne Wirkung. Nur aus dem Code gelesen. | **Vor der zweiten App ändern:** nur Speicher mit dem Namen der eigenen App löschen. Nicht gebaut, weil 0071 an derselben Bean arbeitet. |
| E-7 | **Smiley vor einem Leerzeichen eingefügt** (Cursor mitten im Text): Danach stehen zwei Leerzeichen da. R-5.2 verbietet doppelte Leerzeichen beim Tippen und Einfügen, die Prüfung APD-149/S-84 im Bean-Katalog erwartet hier aber genau zwei. Behebung gebaut und wieder zurückgenommen, die Prüfung blieb unverändert. | **Nur ein Leerzeichen**, Sollwert in S-84 mit deinem Ja anpassen. |

## 5. Texte (nur Entwurf, nicht eingesetzt)

| Stelle | Alt | Neu |
|---|---|---|
| Fortschritt, Reise beginnt morgen | Reise beginnt in 1 Tagen · 0 erfasst | Reise beginnt in 1 Tag · 0 erfasst |
| Fortschritt, Reise mit einem Tag | Reise beendet · 1 Tage · 0 erfasst | Reise beendet · 1 Tag · 0 erfasst |

## 6. Entwurf CHANGELOG

**AppDesign**

- **Fenster steht still, bis der Klick da ist** (0069/F-1, `presentation`): Mit angeschlossener Tastatur wirkt der erste Tipp auf das Häkchen auch nach mehreren geschriebenen Zeilen.
- **Klick nach ⓧ** (0069/F-2, `field`, `searchfield`): Der Klick einer Berührung, die schon geleert hat, löst nichts anderes mehr aus.
- **ⓧ bei großer Schrift** (0069/F-9, `field`, `searchfield`): wirkt ab AX1 wieder mit dem Finger, in Textfeldern und in beiden Suchen.
- **Abgleich mit Gelöschtem** (0069/F-6, 0069/F-7, `createSync`): In ‚Zuletzt gelöscht‘ und in Einträgen, die trotz einer Löschung bleiben, stehen die Änderungen beider Geräte. Wer entsperrt und dann löscht, löscht auch auf dem anderen Gerät.
- **Geleertes bleibt geleert** (0069, D-3, `createSync`), auch wenn danach ein älteres Backup abgeglichen wird.
- **Backup laden** (0069/F-8, `backup`): Eine Datei mit unlesbaren Einträgen wird abgelehnt.
- **Zahlenfeld** (0069/F-10, `decimal`): Rücktaste und Entfernen am Tausenderpunkt löschen die Ziffer daneben.

**Reiselogbuch**

- **Gespeichert, sobald die App in den Hintergrund geht** (0069/F-3): Tag und Fazit, zusätzlich zu den 10 s.
- **Tag öffnen ändert nichts** (0069/F-4): Ohne Eingabe bleibt der Tag, wie er war. ‚Quartier wie Vortag‘ und Wetter gehen nicht mehr verloren.
- **Abgleich: das neuere Quartier gilt** (0069/F-5) vor einem älteren ‚Quartier wie Vortag‘.
- **Reiselogbuch ohne brauchbares Datum** (0069/F-8): Die App bleibt bedienbar, der Zeitraum kommt aus den erfassten Tagen.
- **Prüfungen (neu):** `ablauf-fehlersuche`, `ablauf-gewuerfelt`, `ablauf-abgleich-gewuerfelt`.

**Testfälle (User), Vorschlag**

1. Am iPhone einen Tag öffnen, etwas schreiben und sofort die App wechseln. Die App im App-Umschalter schließen und neu öffnen. Erwartet: Der Text ist da.
2. Textgröße in den Einstellungen auf eine der großen Stufen stellen, in der Suche etwas eingeben, ⓧ antippen. Erwartet: Die Suche ist leer.
3. Am iPad mit angeschlossener Tastatur bei ‚Essen und Trinken‘ vier Zeilen schreiben und das Häkchen einmal antippen. Erwartet: Das Fenster schließt.

## 7. Entwurf Backlog

- **E-1 Zwei offene Fenster** (AppDesign, `storage`, Priorität 1, weil Daten verloren gehen können).
- **E-2 Einstellen trotz Überschneidung** (Reiselogbuch, Priorität 2).
- **E-3 Abgelaufene Löschung beim Abgleich** (AppDesign, `createSync`, Priorität 2).
- **E-5 Prüfung auf unbekannte Namen** (AppDesign, Prüfungen, Priorität 2).
- **E-6 Service Worker löscht nur den eigenen Speicher** (AppDesign, `serviceworker`, vor der zweiten App).

## 8. Zum Zusammenführen

- `fassung/5.24.0/` und `fassung/PRUEFSUMMEN` sind auf diesem Zweig neu erzeugt. Beim Zusammenführen `v5/ui.js` mischen und die Fassung danach neu erzeugen.
- `bau-0063-field` (6668a3b) ist zusammengeführt. Dort ist in 5.20.0 bis 5.24.0 der Name berichtigt (BAR_ITEMS). Der zweite Teil von F-9 (ⓧ der Suche, `clickOnly`) fehlt in 5.19.2 bis 5.23.0 weiterhin.
- Die Gegenprobe APD-167/T-4 passt unverändert, weil die alte Zeile wieder für sich steht.
- `tests/abgleich.mjs`: Fälle 25 bis 27 und 200 gewürfelte Abläufe von 0072 (2e63645) übernommen, ohne den Teil ‚Version ohne Zuletzt gelöscht‘ – er gehört zu E-3 und wäre rot.
- In `index.html` ist der Teil je Reiselogbuch aus `normalize` nach `normalizeTrip` gewandert, damit er auch für ‚Zuletzt gelöscht‘ gilt.
- Selbst-Erinnerungen (`send_later`) hat das System abgelehnt (Tiefe der Sitzungskette 8 von 8).
