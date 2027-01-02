# APD-135 Konsolidierung 3, Rest – Entscheidungsvorlage (Sitzung AppDesign 0059)

**Stand 22.12.2026** · Vorarbeit nach 0 Nr. 25, nichts gebaut. Gelesen und gemessen: `v5/ui.js` 5.16.0, Reiselogbuch 3.73.0. Angaben mit ‚etwa‘ sind Schätzungen.

**Worum es geht:** Von der Konsolidierung sind drei Dinge offen: Elemente auf einer Musterseite prüfen (APD-135/B-3.4), `ui.js` umbauen (APD-135/B-5) und die Prüfstufe ‚App‘. Die Frage ist, ob sie noch eigene Schritte brauchen.

**Empfehlung:** Nein. Das Thema lässt sich abschließen. Der Umbau bleibt festes Ziel (APD-135/J-27 neu), läuft aber über eine einzige Liste in APD-136.

## 1. Befund

| Nr. | Befund | Quelle |
|---|---|---|
| APD-135/X-1 | Der wichtigste Grund für den Umbau ist erledigt. Früher waren alle 409 Namen von `ui.js` global, eine zweite App hätte sie still überschreiben können. Seit 5.0.0 ist nur `AD` global. | Befund U, U-34 Nr. 4 · `v5/ui.js` 23–26, 5167–5273 |
| APD-135/X-2 | 18 AD-Beans in `ui.js` machen 2338 Zeilen aus. 39 weitere Bausteine haben zusammen 2802 Zeilen. | eigene Zählung, Zeilenbereiche mit Kommentaren |
| APD-135/X-3 | Nur noch 8 veränderliche Werte schreibt ein fremder Baustein: `dlgDirty`, `dlgVorher`, `msgVorher`, `sheetRevealSel`, `keepTop`, `keepHeight`, `dlgFest`, `measureAllowed`. 7 davon verschwinden mit den Paketen in APD-136 von selbst. | Zerlegung von `ui.js` mit einem Parser |
| APD-135/X-4 | **Hörer bündeln bringt kein Tempo.** Alle Hörer zusammen brauchen je Drehen höchstens etwa 38 ms (WebKit, iPad-Größe, 60 Reisen). 24 ms davon ist der Neuaufbau der App, nicht `ui.js`. | gemessen, Tabelle unten |
| APD-135/X-5 | Die Reihenfolge der Hörer ist weiter wichtig und nur in Kommentaren festgehalten. Keine Prüfung vergleicht sie. | `v5/ui.js` 32–47, 5161–5165 |
| APD-135/X-6 | Von 11 Elementen der Gruppe C prüft die Prüfseite bisher keines eigens. Die gemeinsamen Prüfungen dafür gibt es schon (`checkFab`, `checkGriff`, `checkNavigation`, `checkSheet`, `checkOpenAt`), sie laufen aber nur im Reiselogbuch. | `tests/pruefseite.mjs`, `tests/ablauf.mjs` |

**Messung je Drehen** (Mittel aus 10-mal Drehen, 60 Reisen, Browser der Prüfumgebung, nicht am Gerät):

| Browser und Größe | alle Hörer | davon Neuaufbau der App | Rest |
|---|---|---|---|
| Chromium, iPad | 23,3 ms | 16,5 ms | 6,8 ms |
| WebKit, iPad | 38,4 ms | 24,3 ms | 14,1 ms |
| Chromium, iPhone | 7,3 ms | unter 0,1 ms | rund 7,3 ms |
| WebKit, iPhone | 16,9 ms | unter 0,4 ms | rund 16,9 ms |

Beim Laden melden sich 24 Größen-Hörer an, einer davon gehört der App. Dazu kommen 10 Klick-Hörer der Einfangphase am Fenster. Nachmessen: `arbeit/APD-135 0059 Hörer messen.mjs`.

**Blick in den Bean-Katalog:** Jede Bean wird dort schon einzeln geprüft. Wird ein Element der Gruppe C zur Bean, bekommt es diese Prüfung ohnehin (R-1.13).

**So macht es Apple:** nichts Sichtbares, es geht um Aufbau und Prüfungen.

## 2. Möglichkeiten

| | a) Abschließen, Rest in APD-136 **(Empfohlen)** | b) Gruppe C zuerst auf die Musterseite | c) Alle 8 Umbauschritte wie im Befund U |
|---|---|---|---|
| Was passiert | Jedes Element wird beim Umbau zur Bean im Katalog geprüft. Eine Liste, ein Thema. | 11 Elemente bekommen Prüfungen auf der Musterseite, beim Umbau ziehen sie in den Katalog um. | Umbau nach technischen Gruppen, unabhängig von den Beans. |
| Aufwand | nur Backlog-Einträge, kein Bau | etwa 2 bis 3 Versionen, danach dieselbe Arbeit noch einmal | 8 Versionen neben denen von APD-136 |
| Neue Testfälle (automatisch) | 0 hier, sie zählen bei APD-136 | etwa 20 | je Schritt etwa 5 |
| Voller Prüflauf | +0 min | etwa +5 min | etwa +0 min |
| Nachteil | Bis zum Umbau prüft weiter nur das Reiselogbuch diese Elemente. | doppelte Arbeit | bringt gegenüber den Beans keinen eigenen Nutzen |

**Was a im Einzelnen heißt**

1. APD-135/B-3.4 entfällt als eigener Schritt.
2. APD-135/B-5 geht in die Pakete von APD-136 über (`arbeit/APD-136 0059 Entscheidungsvorlage.md`).
3. Die Hörer werden **nicht** gebündelt. Stattdessen vergleicht Claude bei jedem Umbau ihre Folge vorher und nachher mit dem Messskript.
4. Die Stufe ‚App‘ kommt zu APD-147, dem Thema für schnellere Prüfungen. Es bleibt bei APD-135/J-22 und APD-135/J-23.
5. APD-135 wandert nach ‚Erledigt‘.

**Wortlaut:** keine Regel ändert sich. **Bau-Frage:** keine, denn a ändert nur Backlog-Einträge.

## 3. Entscheidung für das Sammelfenster

| Nr. | Frage | Empfehlung |
|---|---|---|
| 1 | APD-135: a) abschließen, b) zuerst Musterseite, c) alle 8 Schritte? | **a** |

**Wirkung (0 Nr. 31):** Qualität gleich, jedes Element wird weiter mit Gegenprobe umgebaut · Token: spart etwa 2 bis 3 Bauten gegenüber b · Zeit: kein Prüflauf nötig.
