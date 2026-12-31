# Fragen zum Abschluss von Etappe 1

**Stand 31.12.2026** · Sitzung AppDesign 0080

Fünf Entscheidungen brauche ich von dir. Alles Weitere unten ist nur zur Kenntnis. Am Verhalten der Apps ändert sich durch keine der fünf etwas.

## Frage 1: Neun Abweichungen von Apple in die Tabelle aufnehmen?

Diese Unterschiede gibt es schon. Sie stehen im Text oder in den Steckbriefen, aber nicht in der Tabelle der bewussten Abweichungen (Designmodell 16). Fehlen sie dort, hält sie später jemand für einen Fehler und ‚behebt‘ sie.

**Alt:** nichts. **Neu,** neun Zeilen am Ende der Tabelle:

| Was | Messwert | Grund | Entschieden |
|---|---|---|---|
| Eigene Einstellung für Hell und Dunkel (Apple: Die Darstellung folgt dem Gerät, die HIG rät von einer Einstellung in der App ab) | – | Hell und Dunkel lassen sich je App wählen, ‚Automatisch‘ ist der Standard (R-1.2) | Tag deines Ja |
| Langes Drücken dauert länger als bei Apple | 0,6 s statt 0,5 s | bleibt wie es ist (R-3.5) | Tag deines Ja |
| Tausenderpunkt schon beim Tippen (Apple: `TextField` in SwiftUI formatiert erst nach der Eingabe) | – | große Beträge sind schon beim Tippen lesbar (R-5.1) | Tag deines Ja |
| Fenster am iPhone in der Mitte (Apple: Blätter liegen am iPhone unten an) | – | dieselbe Bedienung wie am iPad (R-1.1, APD-151/J-2) | 27.11.2026 |
| Gleiche Reihenfolge im Kontextmenü, auch wenn es über der Kachel aufgeht (Apple: Reihenfolge eventuell umdrehen) | – | passt so immer zu den Wischaktionen (R-7.8, APD-143) | Tag deines Ja |
| Pfeile an wischbaren Reihen am iPhone (Apple: nur am Mac und am iPad mit Zeiger) | – | machen das Wischen erkennbar (APD-75) | 24.10.2026 |
| Kein Federn am Rand (Apple: Inhalt federt beim Rollen über das Ende) | – | Leisten stehen fest, die Seite rollt nie (R-2.1) | Tag deines Ja |
| Auswahl-Kapsel wischt, hat mehr Segmente und erlaubt mehrere Auswahlen (Apple: am iPhone höchstens etwa fünf Segmente, eine Auswahl) | – | alle Möglichkeiten bleiben in einer Zeile sichtbar | Tag deines Ja |
| Fenster ‚Neue Version wird geladen‘ (bei Apple ohne Vorbild) | – | Eine Web-App kann Teile aus verschiedenen Ständen laden, eine App aus dem App Store kommt immer ganz | Tag deines Ja |

**Empfehlung: Ja, alle neun.** Vier Gründe habe ich selbst formuliert, weil ich keinen von dir festgehalten fand: Hell und Dunkel, langes Drücken, Tausenderpunkt und Auswahl-Kapsel. Stimmt einer nicht, sag es.

## Frage 2: Satz zum Löschen berichtigen?

Der Satz in Designmodell 15.4 widerspricht R-4.12 und R-7.10: Dort fragt ‚Löschen‘ nicht, wenn der Eintrag nach ‚Zuletzt gelöscht‘ geht. Die App verhält sich nach R-4.12, falsch ist nur der Text.

| | Alt | Neu |
|---|---|---|
| **15.4** | Gelöscht wird nur über die Kapsel ‚Löschen‘; sie fragt mit der Sprechblase (R-4.12, 15.7), die aus der roten Kapsel wächst – die Kachel bleibt offen, bis entschieden ist. | Gelöscht wird nur über die Kapsel ‚Löschen‘; sie fragt mit der Sprechblase (R-4.12, 15.7), die aus der roten Kapsel wächst – die Kachel bleibt offen, bis entschieden ist. Geht der Eintrag nach ‚Zuletzt gelöscht‘ (R-7.10), fragt sie nicht. |
| **16,** ‚Kein Durchwischen einer Kachel‘ | … gelöscht wird nur über die Kapsel, sie fragt (R-4.12) | … gelöscht wird nur über die Kapsel, sie fragt, außer der Eintrag geht nach ‚Zuletzt gelöscht‘ (R-4.12, R-7.10) |

**Empfehlung: Ja.**

## Frage 3: ‚Wir‘ auf der Seite ‚Quellen‘ erlauben?

R-10.6 verbietet ‚wir‘ in sichtbaren Texten. Auf der neuen Seite ‚Quellen‘ im Bean-Katalog sagen 133 von 185 Zusammenfassungen ‚Wir übernehmen …‘. Die Prüfung sieht diese Texte zurzeit nicht an.

| | Alt | Neu |
|---|---|---|
| **R-10.6** | **Ansprache:** sichtbare Texte ohne ‚wir/uns/unser‘ und ohne ‚klicken‘ (‚tippen‘) | **Ansprache:** sichtbare Texte ohne ‚wir/uns/unser‘ und ohne ‚klicken‘ (‚tippen‘). Ausgenommen sind die Zusammenfassungen der Quellen im Bean-Katalog |

**Empfehlung: Ja.** Der Katalog ist unser Arbeitsmittel und keine App. Die andere Möglichkeit ist, 133 Texte umzuschreiben.

## Frage 4: Angaben für vier Beans

Die vier entstehen beim Umbau als eigene Bean, bisher fehlen ihre Angaben im Steckbrief:

| Bean | Bereich | Reichweite | Zusammenfassung |
|---|---|---|---|
| `menu` | Aktionen und Menüs | einmal je App | Menüs, Untermenüs und Kontextmenüs: Karte aus Glas, die aus ihrer Schaltfläche wächst und immer ganz auf den Bildschirm passt. |
| `sheet` | Fenster und Meldungen | je Verwendung (steht schon) | Fenster in der Mitte mit x und Häkchen, so hoch wie sein Inhalt, nach unten ziehen schließt. Auf iPad und iPhone gleich. |
| `keyboardlayoutguide` | Eingabe | einmal je App | Hält das Feld mit Fokus über der Tastatur und jedes Fenster im sichtbaren Bereich, ohne dass etwas springt. |
| `measure` | Dienste | einmal je App | Zeichnet auf, was Safari bei Tastatur, Rollen und Gesten tut, und teilt es als Textdatei. Versteckt, bis man lange auf die Versionszeile drückt. |

**Empfehlung: Ja, so eintragen.**

## Frage 5: Zwei Wackler ins Backlog?

Beide waren im vollen Lauf am 31.12.2026 einmal rot und allein wieder grün. Unbehoben können sie später eine Veröffentlichung aufhalten.

| Wackler | Was geschah | Vorschlag |
|---|---|---|
| `presentation` · WebKit · iPad, ‚Zwei Hinweise‘, schon am 26.12.2026 einmal | Auf der alten Seite blieb ein Rest des blauen Fokusrahmens stehen, vermutlich ein Zeichenfehler von WebKit | Weicht nur das Bild ab, beide Seiten neu zeichnen und noch einmal vergleichen |
| `textview` · Chromium · iPad, ‚Fenster zu‘ | Nur auf einer Seite kam beim Schließen ein Roll-Ereignis an, dort erschien der Schnellroll-Griff | Vor dem Vergleich warten, bis der Griff weg ist |

Ein echter Unterschied bleibt in beiden Fällen rot, belegt mit Gegenproben.

**Empfehlung: Ja, beide mit Priorität 2,** beheben zu Beginn von Etappe 2.

## Zur Kenntnis

**Widerspruch, der mit dem Umbenennen sichtbar wurde.** Designmodell 14 sagt über die Messdateien ‚nie umbenennen oder löschen: die Prüfungen jeder App lesen sie aus dem Arbeitsstand‘. Schritt 1.6 hat ihren Ordner nach deiner freigegebenen Tabelle in `tests/recordings/` umbenannt. Die Dateien selbst heißen wie vorher, der Satz gilt weiter. Zwei Prüfungen des Reiselogbuchs lesen noch den alten Ordner, sie bekommen den neuen Pfad mit seiner nächsten Version.

**Wartet auf Etappe 2, beim Umbau der jeweiligen Bean.** Rund 30 alte Fehler hat die neue Prüfumgebung gefunden, alle schon in 5.26.0. Was man sieht, zeige ich dir vorher als Muster. Für dich am ehesten zu bemerken:

- Zurückwischen und gleich drehen: Die Liste steht danach manchmal ganz oben (`scrollanchor`).
- Ein zweiter Finger beim Wischen öffnet das Kontextmenü (`longpress`).
- Das breite Hinweisfenster steht am iPhone 4 px zu weit rechts (`alert`).
- Links in Vorschau und geteilter Datei haben nicht das verlangte Blau (`quicklook`).
- Ohne ‚Glas‘ hat das Menü einen zu kleinen Schatten (`appearance`).

**Wartet auf Schritt 4.5,** wenn die Regeln zu den Beans umziehen: doppelte Sätze zusammenfassen, die Farbregel R-3.3 teilen, zwei veraltete Zahlen und einen Satz zum weichen Rollen in Designmodell 13 berichtigen. Dann bekommst du Alt und Neu.

**Wartet auf die nächste Messung am Gerät:**

- Streifen oben in der Home-Bildschirm-App: Der WebKit-Fehler 301994 ist für iOS 27 wieder offen.
- Tastatur schließen am iPhone hoch, Tastatur öffnen am iPad quer: Das Safari-Modell weicht dort von Messungen ab.
- Geht die Tastatur beim Blättern in der Suche zu? Der Text sagt ja, im Code steht dazu nichts.
