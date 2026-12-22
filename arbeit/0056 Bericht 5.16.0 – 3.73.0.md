# Bericht AppDesign 5.16.0 und Reiselogbuch 3.73.0

**Stand 22.12.2026**, Sitzung AppDesign 0056

## 1. Kurz

- **Beide Versionen sind auf `main`** (AppDesign `4c24d69`, Reiselogbuch `e58d7cb`), beide Pages-Läufe waren erfolgreich.
- Der volle Prüflauf war grün: 202 Läufe in Chromium und WebKit, 118:43 min, kein Wackler.
- An der App ändert sich nur das Rollen beim Wechsel zu einem langen Textfeld. Alles andere betrifft Werkzeuge und Prüfungen.
- **Zwei bekannte Fehler sind in 3.73.0 noch drin** (Abschnitt 2). Einer davon speichert falsche Beträge.

## 2. Bekannte Fehler in 3.73.0

Beide hat die Vorarbeit in der Nacht gefunden, der Prüflauf zeigt sie nicht. Sie sind nicht behoben, weil dein Ja nur Fehler umfasst, die 5.16.0 rot machen.

**Betragsfeld speichert falsche Beträge.** Änderst du einen Betrag vorn oder in der Mitte, gehen Ziffern verloren, ohne Meldung. Es betrifft die Gesamtausgaben und den Preis des Quartiers.

| Im Feld steht | Du tippst | Gewollt | Gespeichert wird |
|---|---|---|---|
| 234,00 | 15 vor die 2 | 15.234,00 | **1.234,00** |
| 1.234,00 | die 2 löschen, dann 9 | 1.934,00 | **134,00** |

- **Bis zur Korrektur:** Feld ganz leeren und den Betrag neu tippen. Das stimmt.
- Der Fehler ist nicht neu, der Code dazu ist in 3.72.0 gleich.
- Ich habe ihn heute selbst nachgestellt, in Chromium und WebKit, in iPad- und iPhone-Größe. Ob in deinen Daten schon falsche Beträge stehen, kann ich nicht sehen.
- **Warum durchgerutscht:** Die Prüfungen leeren das Feld immer zuerst.

**Menü bleibt offen (iPhone quer).** Ist das Mehr-Menü offen und du tippst ganz oben am Rand auf ‚Ausgabe‘, passiert nichts. Etwas tiefer getippt geht es. Das hat Sitzung 0060 mit nachgebildetem Safari-Verhalten festgestellt, nicht am Gerät.

Für beide gibt es eine ausprobierte Behebung. Darüber entscheidest du in der Sitzung ‚AppDesign 0061 – Entscheidungen Vorarbeit Priorität 1‘, vorgeschlagen ist 5.16.1 mit 3.73.1.

## 3. Alle Änderungen

**In der App**

- **APD-161, ein Schub statt zwei:** Wechselst du mit dem Pfeil über der Tastatur zu einem langen Text, der oben aus dem Bild gerollt ist, rollt das Fenster in einem Zug zur Cursorzeile. Den Fehler gab es seit AppDesign 5.0.0. Durchgerutscht ist er, weil keine Prüfung den Wechsel zu einem Feld über dem oberen Rand zeigte. Jetzt prüfen das zehn neue Fälle.

**Werkzeuge**

- **APD-174:** Lagebild und Messung sagen es, wenn der Kontextstand in einer Umgebung nicht messbar ist.
- **APD-171:** Das Lagebild holt den Stand von `main` selbst und warnt, wenn das nicht geht.
- **APD-182:** Das Lagebild warnt, wenn es die Datei einer anderen Sitzung liest.
- **APD-175:** Das Backlog-Werkzeug zeigt auch einzelne Schritte eines Themas.
- **APD-165:** `vorbereiten --fassung` liest veröffentlichte Texte aus `main` und bricht ab, wenn sie fehlen. Dabei habe ich einen Fehler im Selbsttest des Veröffentlichungs-Skripts behoben: Er brach ab, weil er nach einem alten Namen suchte.

**Prüfungen**

- **APD-173:** Die Ausgabe eines roten Laufs wird sofort gesichert.
- **APD-181:** Verliert die Prüfumgebung den Offline-Speicher, wird bis zu zweimal neu geprüft.
- **APD-176:** Die Navigations-Prüfung wartet auf eine ruhige Startliste und nennt sonst den vorigen Schritt. Die Ursache des Wacklers ist weiter unbekannt.

**Regeln und Texte:** Zusammenarbeit 3.29.0 und `CLAUDE.md` 2.19.0, beide Wortlaute hast du am 21.12. freigegeben.

## 4. Apple-Review

- Das HIG-Prüfskript ist in allen acht Darstellungen (hell, dunkel, Bedienungshilfen, vier Textgrößen) in beiden Browsern grün, die Regel-Prüfungen auch.
- Das Rollen zum Feld habe ich nicht eigens mit einer Apple-Quelle abgeglichen.
- Screenshots gibt es keine, weil sich am Aussehen nichts geändert hat.

## 5. Usertest P-144

Es ist der einzige offene Usertest. Link: https://g811141a.github.io/ReiseLogBuch/ – bitte in der App vom Home-Bildschirm. **Zuerst die App ganz schließen und neu öffnen.**

**P-144/0 – Version prüfen**
1. Auf iPhone und iPad die App ganz schließen (vom unteren Rand nach oben wischen und wegschieben) und mit Netz neu öffnen; steht danach noch die alte Version da,
   die App noch einmal ganz schließen und neu öffnen.
2. In der Startliste (iPhone) bzw. Seitenleiste (iPad) ‚Reiselogbücher‘ oben auf ‚…‘ (Mehr) tippen.
3. Erwartet auf beiden Geräten: unten grau ‚Reiselogbuch · Version 3.73.0 · erstellt am … · AppDesign 5.16.0‘ und kein Fenster ‚Neue Version wird geladen‘. Automatisch geprüft in
   `version-regeln`.

**P-144/1 – Pfeil über der Tastatur am iPhone quer**
1. Am iPhone im Querformat, hell, ein Reiselogbuch öffnen und einen Tag bearbeiten.
2. Unter ‚Quartier‘ in das Feld ‚Ort für Google Maps‘ tippen. Die Tastatur erscheint.
3. Das Fenster mit dem Finger so weit schieben, dass das Feld ‚Quartier‘ darüber oben aus dem Bild ist.
4. Über der Tastatur den Pfeil nach oben (vorheriges Feld) antippen.
5. Erwartet: ‚Quartier‘ rollt in einem Zug ins Bild und ist nicht vom Fensterkopf verdeckt; nichts springt. Automatisch geprüft in `ablauf-feld-rollen`.

**P-144/2 – Pfeil zu einem langen Text**
1. Am iPhone im Hochformat, hell, einen Tag bearbeiten und in ‚Wie war was?‘ einen langen Text eintragen, etwa 25 Zeilen.
2. In das Feld ‚Quartier‘ tippen und das Fenster so schieben, dass der Anfang von ‚Wie war was?‘ oben aus dem Bild ist.
3. Über der Tastatur den Pfeil nach oben antippen, bis der Cursor in ‚Wie war was?‘ steht.
4. Erwartet: Das Fenster rollt höchstens einmal, und die letzte Zeile mit dem Cursor ist zu sehen; nichts springt hin und her. Danach das Fenster mit ✕ schließen und die Änderung verwerfen. Automatisch
   geprüft in `ablauf-feld-rollen`.

Bitte zuerst alle Testfälle des Usertests prüfen – neue Punkte setze ich erst um, wenn der Usertest erledigt und gefundene Fehler beseitigt sind.

## 6. Bericht und Übergabe

Dein Ja für `main` galt nur den beiden Versionen. Bericht und Übergabe liegen deshalb auf dem Zweig `vorbereitung-5.16.0`. Auf `main` steht noch die Übergabe von heute Nacht, die 5.16.0 als offen nennt.

## 7. Backlog

- **Nächste Version:** 0 Punkte bereit.
- **Offen, Priorität 1:** APD-135, APD-136, APD-142, APD-147, APD-149. Die Vorarbeit dazu ist fertig, 16 Entscheidungen warten in 0061.
- **Noch nicht im Backlog:** das Betragsfeld und das offene Menü, auch danach fragt 0061.
