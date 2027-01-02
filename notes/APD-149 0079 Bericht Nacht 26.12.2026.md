# Bericht: die Nacht in Etappe 1

**Stand 26.12.2026, 09:45 UTC** · Sitzung AppDesign 0079

**Etappe 1 ist noch nicht fertig.** Offen sind die Prüfungen für einen Teil der Beans und die neuen Namen (Schritt 1.6). Veröffentlicht ist nichts, alles liegt auf dem Zweig `bau-0063-nacht`. Das Reiselogbuch ist unberührt.

## Wo wir stehen

| Schritt | Stand |
|---|---|
| 1.1 Ordner `v6/` | fertig, zusammengesetzt Zeichen für Zeichen gleich wie 5.26.0 |
| 1.2 Steckbriefe, Seiten im Bean-Katalog | fertig: 39 Steckbriefe, neue Seiten ‚Regeln‘ (98), ‚Quellen‘ (185) und ‚Dokumente‘ (25) |
| 1.3 Prüfumgebung | Schichten, Gitleaks, Stryker, axe-core und das Gerüst sind fertig. Von 38 Beans haben 11 ihre fertige Prüfung, 12 sind in Arbeit, 15 folgen |
| 1.4 Safari-Modell | fertig |
| 1.5 Quellen | fertig, alle 184 Quellen und 17 Abweichungen haben einen Ort |
| 1.6 Namen | offen, kommt zuletzt |

**Zweimal hat die Nutzungsgrenze gebremst:** Bis 04:40 UTC und bis 09:40 UTC ruhte die Arbeit. Verloren ging nichts.

**Bildschirmfotos der neuen Seiten:** `arbeit/APD-149 0079 Katalogseiten/`

## Was die neuen Prüfungen gefunden haben

Am Verhalten ist nichts geändert, denn Etappe 1 ordnet nur. Diese Fehler stecken schon in 5.26.0. Gemessen ist in der Prüfumgebung, nicht am Gerät.

| Bean | Fehler |
|---|---|
| `datepicker` | Bei größter Schrift ragt das Feld am iPhone 28 px aus der Seite |
| `alert` | Breites Fenster steht am iPhone 4 px zu weit rechts |
| `field` | Leeres mehrzeiliges Feld ist zwei statt eine Zeile hoch, bis man tippt |
| `field` | Ein mehrzeiliges Feld mit Fehler bekommt keinen roten Rand |
| `field` | Nur WebKit: Der Cursor bleibt mitten im Text, wenn die App den Fokus setzt; im leeren Feld kommt ein doppeltes Leerzeichen durch |
| `keyboardlayoutguide` | Beim ersten Antippen 16 statt 28 px Abstand zur Tastatur, dazu zwei Kleinigkeiten beim Feldwechsel und Schließen |
| `sidebarlist` | Zweite Zeile der gewählten Zeile zu blass, 3,04 : 1 im Dunkeln |
| `searchfield`, `menu`, `highlight`, `longpress` | Graue Schrift auf farbiger Fläche knapp zu blass, 4,03 bis 4,39 : 1 statt 4,5 : 1 |
| `navigationbar`, `menu`, Rollbereiche | Für VoiceOver oder Tastatur nicht richtig ausgezeichnet |

Keiner davon verliert oder verfälscht Reisedaten. Das doppelte Leerzeichen und das geschützte Leerzeichen bleiben allerdings im gespeicherten Text stehen.

## Frage 1: Prüfung der Schichten

Ein Werkzeug prüft, dass nur ein Anschluss mit dem Gerät spricht und keine Bean die App aufruft. Zur Wahl stehen die eigene Prüfung, die schon eingebaut ist, und das fertige Oxlint.

| Gemessen | Eigene Prüfung | Oxlint |
|---|---|---|
| Verstöße aus der Tabelle | 40 von 40 | 40 von 40 |
| andere Schreibweisen desselben Verstoßes | 16 von 17 | 12 von 17 |
| Stellen im echten Code | 194 | 191 |

**Empfehlung: die eigene.** Sie übersieht weniger, und Oxlint würde kaum eigenen Code sparen. Dafür müssen wir sie selbst pflegen. Einzelheiten: `arbeit/APD-149 0078 Oxlint oder eigene Prüfung.md`

## Frage 2: Wortlaut der Regeln

Der Text steht unten vollständig. **Empfehlung: alle einsetzen.** Zwei Punkte weichen vom Plan ab:

- **Zusammenarbeit 0 Nr. 2 und 10** ändern sich erst mit Schritt 3.3, weil das Werkzeug für die Prüfauswahl erst dann entsteht.
- **Neu:** Eine Korrektur an `v5/` kommt in derselben Version auch nach `v6/`. Sonst ginge sie beim Umstellen verloren.

## Frage 3: die alten Fehler

**Empfehlung:** Jeden beim Umbau seiner Bean in Etappe 2 beheben. Was man sieht, also Farben und Abstände, zeige ich dir vorher als Muster. Die Alternative ist eine eigene Korrekturversion vor Etappe 2. Sie käme früher zu dir, das Reiselogbuch müsste dafür aber gehoben und voll geprüft werden.

## Frage 4: zwei wackelnde Prüfungen des Reiselogbuchs

In WebKit waren zwei Prüfungen mal rot, mal grün: `kapsel-iphone` in 2 von 3 Läufen rot, auch mit dem unveränderten 5.26.0, und `ablauf-abspielen` einmal rot, danach dreimal grün. Wackler müssen ins Backlog. **Empfehlung: Priorität 2.** Sie halten nichts auf, solange das Reiselogbuch ruht, müssen aber vor der nächsten Version geklärt sein.

## Ohne Eile, dazu lege ich dir den Wortlaut später gesammelt vor

- **Tabelle der Abweichungen von Apple:** Es fehlen unter anderem die eigene Einstellung für Hell und Dunkel, langes Drücken mit 0,6 statt 0,5 s, der Tausenderpunkt beim Tippen, das Fenster in der Mitte am iPhone und ‚Neue Version wird geladen‘.
- **Widerspruch:** ‚Löschen‘ fragt laut Designrichtlinie 15.4 immer, laut R-4.12 und R-7.10 bei ‚Zuletzt gelöscht‘ nicht.
- **R-10.6:** Auf der Seite ‚Quellen‘ steht oft ‚Wir übernehmen …‘. Ich schlage eine Ausnahme für diese Seite vor.
- **Vier Beans ohne vollständige Angaben:** `menu`, `sheet`, `keyboardlayoutguide`, `measure`.
- **Plan, Kapitel 5:** Die Ringe zwischen den Beans sind größer als beschrieben, das berichtige ich vor Etappe 2.
- **Reihenfolge beim Veröffentlichen:** `v6/` darf erst auf `main`, wenn eine Version mit der Korrektur in `tests/version.mjs` veröffentlicht ist und das Reiselogbuch sie lädt.

## Wie es weitergeht

Die Hilfsagenten machen die Beans fertig, danach kommen die Namen, dann der volle Prüflauf über alles. Zum Abschluss frage ich dich nach einer Sicherung. Etappe 2 beginnt erst mit deinem Ja.

---

## Wortlaut zu Frage 2

### 1. R-1.13: Ordner je Bean und Steckbrief

**Bisher:** unverändert, der ganze Text bleibt.

**Neu, am Ende des Regeltexts angefügt:**

> In AppDesign 6 (`v6/`) hat jede Bean einen Ordner `v6/beans/<kennung>/` mit Code, Aussehen und Steckbrief `bean.json`. Der Steckbrief nennt Schnittstelle, Abhängigkeiten, Regeln, Erfahrungen, Quellen und Abweichungen der Bean. Wer dort eine Bean ändert, liest vorher `node tools/brief.mjs <kennung>` und zieht den Steckbrief in derselben Änderung nach

**Neu in der Spalte Prüfung, am Ende angefügt:**

> · `tools/beans.mjs --check` (Steckbriefe ↔ Code in `v6/`, keine neuen Ringe) · `tools/layers.mjs` (keine neuen Verstöße gegen die Schichten)

**Warum nicht gleich ‚Steckbrief als einzige Quelle‘:** Die Liste in Abschnitt 15 wird noch gebraucht. `checkBeans` vergleicht sie mit `v5/`, und das Reiselogbuch prüft damit. Sie entfällt, wenn keine App mehr `v5/` lädt.

### 2. R-1.14: Schnittstelle

**Bisher:** unverändert.

**Neu, am Ende des Regeltexts angefügt:**

> In AppDesign 6 steht die Schnittstelle einer Bean in ihrem Steckbrief (R-1.13)

### 3. Designmodell 14: Inhalt des Repos

**Neu, eigener Punkt nach ‚Feste Fassung‘:**

> - **AppDesign 6 im Umbau** (`v6/`, Umsetzungsplan): der Code von 5.26.0, zerlegt in Grundlage (`base/`), Beans (`beans/`) und Anschlüsse (`ports/`). Keine App lädt ihn. `node tools/assemble.mjs --check` vergleicht ihn zusammengesetzt mit seiner Fassung. Wird `v5/` in der Zeit des Umbaus korrigiert, kommt dieselbe Korrektur in derselben Version auch nach `v6/`.

**Warum der letzte Satz:** Ohne ihn ginge eine Korrektur für das Reiselogbuch beim Umstellen wieder verloren. Das ist neu und steht so nicht im Plan.

### 4. Zusammenarbeitsmodell 0 Nr. 9: Veröffentlichen

**Neu, am Ende vor ‚Prüfung:‘ eingefügt:**

> Jeder Zweig wird mit `node tools/secrets.mjs --push origin <Zweig>` hochgeladen: Es sucht zuerst nach Passwörtern und Schlüsseln und lädt nur hoch, wenn keine da sind.

### 5. Zusammenarbeitsmodell 0 Nr. 2 und 10: Empfehlung, jetzt noch nicht zu ändern

Der Plan sieht für Etappe 1 vor: ‚AppDesign wird getrennt von den Apps geprüft, Prüfauswahl statt Stufen‘. Das Werkzeug für die Prüfauswahl entsteht aber erst in Schritt 3.3. Bis dahin prüft `los` weiter in den drei Stufen. Eine Regel, die etwas beschreibt, das es noch nicht gibt, widerspräche 0 Nr. 3 (‚nur, was heute gilt‘).

**Empfehlung:** Nr. 2 und 10 bleiben, wie sie sind, und ändern sich mit Schritt 3.3. Im Plan, Kapitel 7, wandert die Zeile von Etappe 1 nach Etappe 3.

**Schon jetzt sinnvoll ist ein Satz in Nr. 2,** am Ende vor ‚Prüfung:‘:

> Beim Umbau auf AppDesign 6 läuft nach jeder Änderung an einer Bean ihre eigene Prüfung, alt gegen neu, in Chromium und WebKit (`node tests/bean.mjs <kennung>`).

---

Nächste Version: 0 Punkte bereit · Offen im Backlog: APD-149, APD-136, APD-142, APD-147, APD-202 (Priorität 1), APD-204 (2)
