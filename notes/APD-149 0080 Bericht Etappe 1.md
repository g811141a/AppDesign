# Bericht zum Abschluss von Etappe 1

**Stand 31.12.2026** · Sitzung AppDesign 0080

**Etappe 1 ist gebaut.** Der Code von AppDesign 5.26.0 liegt in `v6/` je Bean in einem eigenen Ordner, mit Steckbrief, eigener Prüfung und Quellen. Das Verhalten ist unverändert. Veröffentlicht ist nichts, alles liegt auf dem Zweig `bau-0063-nacht`. Dein Reiselogbuch ist unberührt.

## Was ich von dir brauchte

**Beantwortet am 31.12.2026 im Fenster: viermal Ja, wie empfohlen.** Alles ist umgesetzt, die Sicherung ist übergeben.

| | Frage | Empfehlung |
|---|---|---|
| **1** | Namen in `CLAUDE.md` und `.claude/settings.json` austauschen? | Ja. 13 Stellen, nur Namen von Ordnern und Dokumenten. Bis dahin zeigt im Projekt die Bremse an der Arbeitsgrenze auf eine umgezogene Datei, und die Dokumentprüfung bleibt rot |
| **2** | Die Punkte A bis E unten, wie empfohlen? | Ja, alle fünf |
| **3** | Jetzt eine Sicherung des ganzen Projekts? | Ja. Der Plan sieht die Frage nach jeder Etappe vor |
| **4** | Etappe 2 beginnen, aufgeteilt wie unten vorgeschlagen? | Ja, nach der Sicherung |

## Die Schritte

| Schritt | Ergebnis |
|---|---|
| 1.1 Ordner `v6/` | fertig, zusammengesetzt Zeichen für Zeichen gleich wie 5.26.0 |
| 1.2 Steckbriefe | 39 Beans. Es fehlen noch 21 Angaben, 11 davon in Punkt D, 8 entstehen in Etappe 2, zwei Seiten im Netz sind hier nicht zu öffnen |
| 1.3 Prüfumgebung | 38 Beans mit eigener Prüfung, alt gegen neu. `serviceworker` hat keine eigene, ihn prüft `tests/offline.mjs` |
| 1.4 Safari-Modell | fertig, 29 Erfahrungen an einer Stelle |
| 1.5 Quellen | fertig, 185 Quellen und 19 Abweichungen auf eigener Seite im Bean-Katalog |
| 1.6 Namen | fertig, die letzten zwei Dateien nach dem Ja vom 31.12.2026 |

## Prüfungen vom 31.12.2026

| Prüfung | Ergebnis |
|---|---|
| Voller Lauf aller Beans, Chromium und WebKit, iPad und iPhone, hell und dunkel | 149 von 152 Teilen sofort grün. `field` · WebKit · iPad behoben und ganz grün, `presentation` · WebKit · iPad und `textview` · Chromium · iPad wackeln: allein grün |
| Selbsttest des Veröffentlichens | 125 Fälle grün, rund 16 bis 18 min |
| Dokumentprüfung | grün in der Kopie mit den zwei Dateien |
| Bean-Katalog, 14 Teile in beiden Browsern | alle grün |
| Bestandsliste | 1909 Einträge, 0 gestrichen |
| Satzliste | 4466 Sätze gesichert, keiner fehlt |

**Nicht geprüft:** die Umleitung der alten Katalog-Adresse auf GitHub Pages (nur lokal), alles am Gerät und der Selbsttest von ReiseLogBuch-Import (privates Repo, hier nicht geholt).

## Gefunden und behoben

- **Übernommene grüne Ergebnisse:** Die Prüfumgebung beachtete Änderungen an `v5/` nicht mehr und hätte ein altes Grün übernehmen können. Nur auf dem Arbeitszweig, seit Etappe 1.
- **Selbsttest des Veröffentlichens:** sieben Fälle rot nach dem Umbenennen. Sechsmal passte die nachgebildete Ausgangslage nicht, einmal war ein Ordner eines anderen Repos mit umbenannt.
- **Dokumentprüfung:** Rund 50 Fälle in den neuen Prüfungen nannten ihr Thema nicht. Eine Gegenprobe (APD-78/S-6) wurde nicht mehr rot, weil ihr Beispiel-Thema inzwischen erledigt ist.
- **Wackler `field` · WebKit · iPad,** Schritt ‚Finger auf ⓧ‘: Die Prüfung maß nach fester Zeit, unter Last war die Schaltfläche noch angehoben. Jetzt wartet sie auf das Ende. Zwei Gegenproben bleiben rot.

## Wissen für später

- **Das Reiselogbuch in Betrieb** lädt nur `fassung/5.26.0/` und ist nicht betroffen. Seine erste Version nach dem Umbenennen läuft durch den vollen Prüflauf, weil sich zwei seiner Prüfungen mit ändern.
- **Muss es vorher repariert werden,** geht das nur mit dem Stand von AppDesign vor dem Umbenennen (`e504689`). Der Plan sieht das so vor.
- **`v6/` darf erst auf `main`,** wenn eine Version mit der Korrektur in `tests/version.mjs` veröffentlicht ist und das Reiselogbuch sie lädt.
- **Dauer:** Der volle Lauf aller Beans braucht 177 min Rechenzeit, bei 2 bis 3 Browsern zugleich waren es 76 min, zeitweise neben dem Selbsttest. Um so viel würde `los` länger, wenn alle Beans immer mitlaufen. Empfehlung für Etappe 2: Nach jeder Änderung laufen nur die betroffenen Beans, der volle Lauf am Ende eines Schritts.

## Geänderte Stellen in den Regeltexten

150 Stellen in sechs Dateien, zwei davon mit anderem Artikel. Alt und neu nebeneinander: `notes/APD-149 0080 Geänderte Stellen in den Regeltexten.md`. Die 12 Stellen in `CLAUDE.md` sind darin enthalten und seit dem Ja vom 31.12.2026 geschrieben.

## Punkte A bis E: Wortlaut und Empfehlung

Am Verhalten der Apps ändert sich durch keinen der fünf etwas.

### A. Neun Abweichungen von Apple in die Tabelle aufnehmen?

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

### B. Satz zum Löschen berichtigen?

Der Satz in Designmodell 15.4 widerspricht R-4.12 und R-7.10: Dort fragt ‚Löschen‘ nicht, wenn der Eintrag nach ‚Zuletzt gelöscht‘ geht. Die App verhält sich nach R-4.12, falsch ist nur der Text.

| | Alt | Neu |
|---|---|---|
| **15.4** | Gelöscht wird nur über die Kapsel ‚Löschen‘; sie fragt mit der Sprechblase (R-4.12, 15.7), die aus der roten Kapsel wächst – die Kachel bleibt offen, bis entschieden ist. | Gelöscht wird nur über die Kapsel ‚Löschen‘; sie fragt mit der Sprechblase (R-4.12, 15.7), die aus der roten Kapsel wächst – die Kachel bleibt offen, bis entschieden ist. Geht der Eintrag nach ‚Zuletzt gelöscht‘ (R-7.10), fragt sie nicht. |
| **16,** ‚Kein Durchwischen einer Kachel‘ | … gelöscht wird nur über die Kapsel, sie fragt (R-4.12) | … gelöscht wird nur über die Kapsel, sie fragt, außer der Eintrag geht nach ‚Zuletzt gelöscht‘ (R-4.12, R-7.10) |

**Empfehlung: Ja.**

### C. ‚Wir‘ auf der Seite ‚Quellen‘ erlauben?

R-10.6 verbietet ‚wir‘ in sichtbaren Texten. Auf der neuen Seite ‚Quellen‘ im Bean-Katalog sagen 133 von 185 Zusammenfassungen ‚Wir übernehmen …‘. Die Prüfung sieht diese Texte zurzeit nicht an.

| | Alt | Neu |
|---|---|---|
| **R-10.6** | **Ansprache:** sichtbare Texte ohne ‚wir/uns/unser‘ und ohne ‚klicken‘ (‚tippen‘) | **Ansprache:** sichtbare Texte ohne ‚wir/uns/unser‘ und ohne ‚klicken‘ (‚tippen‘). Ausgenommen sind die Zusammenfassungen der Quellen im Bean-Katalog |

**Empfehlung: Ja.** Der Katalog ist unser Arbeitsmittel und keine App. Die andere Möglichkeit ist, 133 Texte umzuschreiben.

### D. Angaben für vier Beans

Die vier entstehen beim Umbau als eigene Bean, bisher fehlen ihre Angaben im Steckbrief:

| Bean | Bereich | Reichweite | Zusammenfassung |
|---|---|---|---|
| `menu` | Aktionen und Menüs | einmal je App | Menüs, Untermenüs und Kontextmenüs: Karte aus Glas, die aus ihrer Schaltfläche wächst und immer ganz auf den Bildschirm passt. |
| `sheet` | Fenster und Meldungen | je Verwendung (steht schon) | Fenster in der Mitte mit x und Häkchen, so hoch wie sein Inhalt, nach unten ziehen schließt. Auf iPad und iPhone gleich. |
| `keyboardlayoutguide` | Eingabe | einmal je App | Hält das Feld mit Fokus über der Tastatur und jedes Fenster im sichtbaren Bereich, ohne dass etwas springt. |
| `measure` | Dienste | einmal je App | Zeichnet auf, was Safari bei Tastatur, Rollen und Gesten tut, und teilt es als Textdatei. Versteckt, bis man lange auf die Versionszeile drückt. |

**Empfehlung: Ja, so eintragen.**

### E. Zwei Wackler ins Backlog?

Beide waren im vollen Lauf am 31.12.2026 einmal rot und allein wieder grün. Unbehoben können sie später eine Veröffentlichung aufhalten.

| Wackler | Was geschah | Vorschlag |
|---|---|---|
| `presentation` · WebKit · iPad, ‚Zwei Hinweise‘, schon am 26.12.2026 einmal | Auf der alten Seite blieb ein Rest des blauen Fokusrahmens stehen, vermutlich ein Zeichenfehler von WebKit | Weicht nur das Bild ab, beide Seiten neu zeichnen und noch einmal vergleichen |
| `textview` · Chromium · iPad, ‚Fenster zu‘ | Nur auf einer Seite kam beim Schließen ein Roll-Ereignis an, dort erschien der Schnellroll-Griff | Vor dem Vergleich warten, bis der Griff weg ist |

Behoben ist davon noch nichts. Ein echter Unterschied muss danach weiter rot werden, das belegen dann Gegenproben.

**Empfehlung: Ja, beide mit Priorität 2,** beheben zu Beginn von Etappe 2.

## Vorschlag für Etappe 2: Wer arbeitet woran?

**Hilfsagenten, höchstens zwei zugleich, keine weiteren Chats bis Schritt 2.4.** Vor 2.5 entscheiden wir neu, mit den Zahlen aus 2.1 bis 2.4.

| Schritt | Wer | Zugleich? | Warum |
|---|---|---|---|
| 2.1 Probe `decimal` | ein Hilfsagent, danach ein zweiter für den Versuch mit der Typprüfung | nein | Hier entsteht das Muster für alle weiteren Beans |
| 2.2 Erster Ring, 16 Beans | ein Hilfsagent je Ursache, nacheinander | nein | Die Beans hängen zusammen, fast jede Änderung berührt mehrere |
| 2.2 Zweiter Ring: `backup`, `quicklook`, `recentlydeleted`, `storage`, `sync` | ein Hilfsagent | ja, neben dem ersten Ring | eigene Dateien. Nur was `presentation` betrifft, wartet |
| 2.3 Anschlüsse | ein Hilfsagent für den Speicher, einer für Dateien, Teilen und Netz | ja | getrennte Dateien, der Vertrag der Anschlüsse steht vorher fest |
| 2.4 Ablauf | ein Hilfsagent nach dem anderen | nein | baut auf 2.3 auf |
| 2.5 Übrige Beans | Gruppen mit vier bis fünf Beans | ja, zwei Gruppen | jede Bean hat ihren Ordner und ihre Prüfung |

### Warum nicht mehr

- **Nutzungsgrenze:** Drei Hilfsagenten zugleich haben sie in Etappe 1 jedes Mal nach rund 2 Stunden erreicht, danach stand alles. Mit zweien ist das weniger wahrscheinlich, gemessen ist es nicht.
- **Rechner:** höchstens 3 Browser zugleich. Zwei Agenten mit je einem Browser lassen einen frei für die Gegenprüfung in der Hauptsitzung.
- **Einlesen:** Ein Agent brauchte für Schritt 1.6 bis zu 462.000 Token Kontext. Größere Aufträge teile ich deshalb vorher.

### Wann sich ein weiterer Chat lohnt

Ein weiterer Chat hat einen **eigenen Rechner**, also noch einmal 3 Browser. Das hilft nur, wenn die Prüfungen die Arbeit aufhalten, frühestens in 2.5. Er kostet rund 120.000 bis 150.000 Token allein für Übergabe, Regeln und Plan, und die Hauptsitzung muss seinen Stand zusammenführen.

### Was gleich bleibt

- Die Hauptsitzung prüft jedes Ergebnis stichprobenartig selbst nach, auch einzeln und nicht nur im vollen Lauf.
- Jede fertige Bean kommt sofort auf den Arbeitszweig.
- Nichts kommt ohne dein Ja auf `main`.

## Zur Kenntnis: was wartet

**Widerspruch, der mit dem Umbenennen sichtbar wurde.** Designmodell 14 sagt über die Messdateien ‚nie umbenennen oder löschen: die Prüfungen jeder App lesen sie aus dem Arbeitsstand‘. Schritt 1.6 hat ihren Ordner nach deiner freigegebenen Tabelle in `tests/recordings/` umbenannt. Die Dateien selbst heißen wie vorher, der Satz gilt weiter. Zwei Prüfungen des Reiselogbuchs lesen noch den alten Ordner, sie bekommen den neuen Pfad mit seiner nächsten Version.

**Wartet auf Etappe 2, beim Umbau der jeweiligen Bean.** Gut 30 alte Fehler hat die neue Prüfumgebung gefunden, alle schon in 5.26.0. Was man sieht, zeige ich dir vorher als Muster. Für dich am ehesten zu bemerken:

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
