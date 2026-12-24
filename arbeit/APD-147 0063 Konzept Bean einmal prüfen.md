# Eine Bean wird einmal geprüft – Konzept (Sitzung AppDesign 0063)

**Hinweis:** Im Zweifel gilt die Zentralkern-Architektur (`README - Zentralkern-Architektur.md`). Diese Datei bleibt wegen der Zahlen.

**Stand 24.12.2026** · Auftrag des Nutzers im Chat: ‚Ja, schreibe das konzept und diskutieren wir danach weiter‘. Nichts gebaut, keine Regel geändert. Gemessen an 5.26.0 / 3.83.0. Angaben mit ‚etwa‘ sind Schätzungen.

## 1. Worum es geht

**Dein Ziel:** Eine Bean ist in sich gekapselt und fertig geprüft. Eine App prüft nur noch ihre Einstellungen und das Zusammenspiel. Die Bean selbst wird erst wieder geprüft, wenn sie sich ändert.

**Das stand schon einmal in den Regeln.** Du hast es am 28.11.2026 festgelegt (0 Nr. 2 ‚Eine Bean wird einmal geprüft‘), es fehlte nur das Werkzeug. Am 22.12.2026 fiel der Satz weg, weil eine Untersuchung zeigte: Bei jeder Änderung an `ui.js` änderte sich auch der gemeinsame Teil, also durfte keine Prüfung entfallen (`arbeit/APD-147 0059 Entscheidungsvorlage.md`). Damals wurde das Werkzeug verworfen. Dieses Konzept geht die Ursache an: Die Beans sind noch nicht wirklich gekapselt.

**Empfehlung:** schrittweise umbauen, mit einem kleinen Versuch an vier einfachen Beans beginnen und danach mit echten Zahlen über den Rest entscheiden (Abschnitt 5).

## 2. Was heute im Weg steht

| Nr. | Befund | Zahl |
|---|---|---|
| APD-147/K-1 | **Der gemeinsame Kern benutzt selbst Beans.** Fenster, Menüs, Tastatur und Messmodus rufen z. B. `scrollview`, `field` und `liveregion` auf. So entsteht ein Knäuel, in dem jeder Teil über Umwege jeden anderen braucht. | 22 Teile im Knäuel, davon 12 Beans |
| APD-147/K-2 | **Der Kern ändert sich fast immer mit.** | in 9 der letzten 13 AppDesign-Versionen |
| APD-147/K-3 | **Das Aussehen ist nur zum Teil den Beans zugeordnet.** Der Rest gilt für alles, eine Änderung dort kann jede Bean treffen. | 42 % der CSS-Regeln gehören zu einer Bean |
| APD-147/K-4 | **Viel allgemeines Verhalten wird nur in der App geprüft,** etwa Wischen, Navigation und Fenster. Echte Doppelungen sind selten. Diese Prüfungen müssten also umziehen, streichen kann man sie nicht. | 36 % der Prüfzeit allgemeine Themen in der App, 9 % reine Reiselogik (Zählung vom 10.12.2026) |

## 3. Was als geändert gilt

Hier liegt die wichtigste Entscheidung. Für jede der letzten 13 Versionen habe ich gezählt, welcher Anteil der Beans zu prüfen wäre:

| | a) nur geänderte Beans | b) geänderte Beans und alle, die sie direkt benutzen **(Empfohlen)** | c) alle, die sie über Umwege benutzen |
|---|---|---|---|
| Anteil im Mittel | 18 % | 35 % | 91 % |
| Entspricht | deinem Beispiel: Die Schnittstelle ist die Grenze | a mit Sicherheitsabstand | dem heutigen Zustand |
| Risiko | Ändert `longpress` sein Verhalten, merkt es `sidebarlist` erst in der App | gering, die App-Prüfungen laufen zusätzlich immer | keines, spart aber fast nichts |

**Warum nicht gleich a:** Beim Zusammenführen von 5.20.0 blieb in `field` ein alter Name von `largecontentviewer` stehen, dadurch gab es bei großer Schrift Fehler. So etwas findet b, a nicht unbedingt. Nach einigen Versionen ohne Fund lässt sich auf a wechseln.

Die Zahlen für a und b setzen voraus, dass der Kern getrennt ist. Mit dem heutigen Kern gilt weiter c.

## 4. Zielbild

**Drei Schichten, jede benutzt nur die Schichten darunter:**

1. **Grundlage:** Symbole, HTML setzen, Farben, Schrift. Klein, selten geändert. Ändert sie sich, läuft alles.
2. **Beans:** Jede nennt ihre Schnittstelle, die Beans, die sie braucht, und ihr eigenes CSS. Ringe sind verboten.
3. **App:** Daten, Regeln, Texte und Einstellungen der Beans.

**Wer was prüft, am Beispiel Dezimalfeld:**

| | Bean `decimal` (Bean-Katalog) | Reiselogbuch |
|---|---|---|
| Prüft | Tausenderpunkt, Komma, Cursor, Löschen, Einfügen, große Schrift, dunkel | Feld ist mit den richtigen Einstellungen da, Betrag wird gespeichert und in Statistik und Ausgabe gezeigt |
| Läuft | wenn sich `decimal` oder eine direkt benutzte Bean ändert | immer |

**Was immer läuft:** alle App-Prüfungen, HIG- und Regelprüfung der App sowie ein kurzer Ablauf für das Zusammenspiel von Tastatur, Fenster, Drehen und Fokus. Auf dem Bildschirm teilen sich Beans Platz, Fokus und Tastatur. Diese Fehler sieht keine Einzelprüfung.

**Wann trotzdem alles läuft:**
- wenn sich Grundlage oder gemeinsames CSS ändern
- bei einem neuen Prüf-Browser, denn auch eine unveränderte Bean kann in neuem Safari kaputtgehen
- bei einer Hauptversion und spätestens bei jeder fünften Version
- wenn das Skript unsicher ist

## 5. Schritte

| Schritt | Inhalt | Umfang | Nutzen danach |
|---|---|---|---|
| **1. Versuch** | `decimal`, `datepicker`, `dateformatter`, `segmentedcontrol`: Sie benutzen direkt keine andere Bean, nur den Kern. Abhängigkeiten eintragen und automatisch gegen den Code prüfen, Prüfungen vollständig in den Katalog, in der App nur Einstellungen | 1 Version | noch keine Zeitersparnis, aber der Beweis, ob die Trennung funktioniert, und echte Zahlen |
| **2. Kern auflösen** | Fenster, Menüs, Tastatur und Abgleich werden Beans oder gehen in bestehende auf, Ringe fallen weg | etwa 3 bis 4 Versionen, höchstes Risiko | einzelne Beans sind wirklich einzeln änderbar |
| **3. Prüfungen umziehen** | jede Prüfung bekommt ihre Bean, allgemeine Abläufe ziehen vom Reiselogbuch in Katalog und Vorlage | etwa 3 Versionen, je Thema mit Gegenprobe | eine zweite App braucht nur noch ihre eigenen Prüfungen |
| **4. Werkzeug** | neue Stufe ‚Beans‘: Das Skript vergleicht mit der letzten voll geprüften Version, wählt die Prüfungen nach Abschnitt 3 und nennt im Bericht, was es ausgelassen hat | 1 Version | ab hier wird jeder Prüflauf kürzer |

**Reihenfolge zu anderen Themen:** erst 3.83.0 veröffentlichen, dann Schritt 1. Schritt 2 enthält die Tastatur, die du am 22.12.2026 auf später gelegt hast. Ohne sie bleibt ein Teil des Knäuels.

## 6. Was es bringt

- **Zeit:** Nach allen vier Schritten etwa ein Drittel weniger Prüfzeit, also rund 2 statt 3 Stunden für beide Browser. Rechnung: etwa 45 % laufen immer, von den übrigen 55 % im Mittel gut ein Drittel.
- **Qualität:** Eine Bean wird gründlicher geprüft als heute, weil alle Fälle an einer Stelle stehen. Fehler zeigen direkt auf die Bean.
- **Zweite App:** Hier liegt der größte Gewinn. Sie bekommt geprüfte Beans und muss nur Einstellungen und eigene Logik prüfen.
- **Kosten:** etwa 8 bis 9 Versionen, die für dich im Reiselogbuch kaum etwas ändern, jede mit vollem Prüflauf. Allein wegen der Zeit lohnt es sich erst nach etwa 25 weiteren Versionen, mit einer zweiten App deutlich früher.

## 7. Schneller zu haben

Diese beiden sparen sofort und schließen das Konzept nicht aus:

- **Versionen bündeln:** 3.78.0 bis 3.83.0 gemeinsam veröffentlichen, ein voller Lauf statt sechs.
- **4 statt 3 Prüfungen gleichzeitig:** ein Versuch am 22.12.2026 brauchte 95 statt etwa 119 Minuten, mit einem Wackler. Dafür bräuchte es noch einen zweiten Versuch.

## 8. Möglichkeiten

| | A) alles umbauen | B) Versuch, dann entscheiden **(Empfohlen)** | C) lassen, nur bündeln |
|---|---|---|---|
| Aufwand | 8 bis 9 Versionen | 1 Version, danach neue Entscheidung | keiner |
| Risiko | hoch, der Kern trägt alles | gering | keines |
| Erreicht dein Ziel | ja | zuerst für 4 Beans | nein |
| Sinnvoll, wenn | eine zweite App fest geplant ist | noch offen ist, ob und wann sie kommt | das Reiselogbuch die einzige App bleibt |

## 9. Wortlaut-Entwurf (nicht eingesetzt)

Zusammenarbeit 0 Nr. 2, erst mit Schritt 4:

> **Eine Bean wird einmal geprüft:** Ihre Prüfungen laufen, wenn eine AppDesign-Version sie oder eine Bean ändert, die sie direkt benutzt. Die App prüft immer ihre Einstellungen der Beans, ihre eigene Logik und das Zusammenspiel. Voll läuft es bei einer Änderung an Grundlage oder gemeinsamem CSS, bei neuem Prüf-Browser, bei einer Hauptversion, spätestens bei jeder fünften Version und im Zweifel.

## 10. Zum Besprechen

1. **Kommt eine zweite App, und wann etwa?** Davon hängt am meisten ab.
2. **A, B oder C** (Abschnitt 8)?
3. **Grenze nach Abschnitt 3:** b mit Sicherheitsabstand oder gleich a?
4. **Tastatur:** Darf sie mit Schritt 2 wieder auf den Plan?

## 11. So gemessen

- **Abhängigkeiten:** Namen oberster Ebene je Abschnitt von `ui.js`, ohne Kommentare und Texte. Gleichnamige örtliche Variablen können einzelne Verbindungen vortäuschen.
- **Versionen:** Vergleich der festen Fassungen 5.16.1 bis 5.26.0 ohne Kommentare und Versionsnummern. 5.21.0 bis 5.26.0 sind noch nicht veröffentlicht.
- **Prüfzeit:** `arbeit/APD-147 0035 Zählung.md` (10.12.2026, 380 Browser-Minuten). Die Aufteilung 45 % zu 55 % ist daraus geschätzt.
