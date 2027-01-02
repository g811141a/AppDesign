# Stand Antworten aus 2.4 Teil C bis E, Teil 1: was der Ablauf neu anzeigt

**Stand 02.01.2027** · Sitzung AppDesign 0088, Hilfsagent · Auftrag: `notes/APD-149 0088 Auftrag Antworten aus 2.4 Teil C bis E.md`, Teil 1 (Fragen 1, 6 und 7). Teil 2 ist nicht angefangen.

## Erledigt

1. **Längere Vorgänge** (`v6/flow/progress.js`, `progress.css`): `app.progress.run(schritte, Angaben)`, auch für Befehle einer App. Nach 1 Sekunde der Kreis an der Schaltfläche, nach 10 Sekunden die Karte mit Zahl und ‚Abbrechen‘.
2. **‚Backup laden‘ benutzt es.** Anheben und Abgleichen laufen jetzt Eintrag für Eintrag (`steps` in `backupfile.js`), dazwischen bekommt die Seite Pausen. Das Schreiben in die Datenbank bleibt ein Zug.
3. **‚Über diese App‘ und technische Auskunft** (`v6/flow/aboutpage.js`, `aboutpage.css`): im Mehr-Menü der Liste oder mit `app.about.open(quelle)`.
4. **Hinweis nach drei gleichen Fehlern** (`feedback.js`), höchstens einer am Tag.
5. **Hinweise der Navigation** (`feedback.js`), mehrere Leisten zugleich sind möglich, ‚Noch nicht gespeichert‘ steht oben.

Bild: `notes/APD-149 0088 Bild Antworten C bis E Teil 1.png`, neben den freigegebenen Mustern.

## Geprüfte Fälle mit Gegenprobe

- **`progress`:** 999 ms und 1 s, 9,999 s und 10 s · neu gezeichnete Schaltfläche · Karte über der Backup-Kachel · Ansage nur am Anfang und am Ende · Abbrechen nach dem laufenden Schritt, vor dem Schreiben, von außen · Schreiben nicht abbrechbar · Fehler · zwei Vorgänge nacheinander · ‚Neue Version‘ wartet · Seite bleibt bedienbar · Backup beim Anheben abgebrochen und noch einmal geladen · beim Abgleichen ein Fenster geöffnet, es bleibt offen
- **`about`:** Inhalt beider Seiten, nichts ragt hinaus, Teilen direkt aus dem Tipp, kein Inhalt in der Datei, Zurück, Escape, Teilen gescheitert · dritter Fehler, zweiter Fehler am selben Tag, zweites Fenster, ‚Später‘, Fehler beim Speichern
- **`feedback`:** alle drei Hinweise, x mit Tastatur, nächster Wechsel, Drehen, ‚Zuletzt gelöscht‘, ‚Neu laden‘, nicht neben ‚Noch nicht gespeichert‘, zwei Leisten zugleich
- **Ohne Browser:** Anheben und Abgleichen in Schritten ergibt dasselbe wie in einem Zug

## Entscheidungen

1. **Beim Schreiben ist ‚Abbrechen‘ blass,** und der Kreis dreht sich, denn dann geht es nicht mehr. Auch nach dem Tippen auf ‚Abbrechen‘ ist es blass.
2. **Die Zeit zählt zweimal,** vor der Frage (anheben) und danach (abgleichen, schreiben). Das Nachdenken des Benutzers zählt nicht.
3. **Nach 1 Sekunde verlässt der Vorgang den Stapel** von `presentation`. Solange er dort liegt, zeichnet die App nichts neu, und man könnte nicht weiterarbeiten.
4. **Solange ein Backup lädt,** ist ‚Backup laden‘ im Menü blass. Ein inzwischen geöffnetes Fenster bleibt offen. Beides betrifft nur Apps mit Beschreibung.
5. **Nur eine schwebende Karte:** ‚Neue Version‘ erscheint, sobald die andere weg ist (eine Zeile CSS in `notice`). In den heutigen Apps gibt es nie zwei.
6. **Zahl:** gezählt werden die sichtbaren Einträge der Datei, nicht Vermerke über Gelöschtes.
7. **Scheitert das Speichern dreimal,** kommt kein Hinweisfenster, das sagt schon die Leiste ‚Noch nicht gespeichert‘.
8. **‚Fertig‘ und ‚Zurück‘** aus dem Muster sind das x und der Pfeil von AppDesign, ‚Teilen‘ das Symbol. ‚Protokoll teilen‘ ist eine Schaltfläche statt einer blauen Zeile, Uhrzeiten stehen wie überall als 09:12.
9. **‚Zuletzt gelöscht‘ im Hinweis** öffnet breit gleich den gelöschten Eintrag, schmal die Liste.
10. **`tests/flow.mjs`:** Eine Gegenprobe darf jetzt auch eine CSS-Datei ändern.

## Offen mit Empfehlung

1. **Wortlaute, die nicht im Muster stehen,** aber nötig waren. Bitte dem Nutzer nennen:

| Lage | Wortlaut |
|---|---|
| Ein anderes Fenster hat den offenen Eintrag endgültig gelöscht | ‚Dieser Eintrag ist nicht da‘ · ‚Er wurde in einem anderen Fenster gelöscht.‘ Der Satz vom Link wäre falsch, beide Teile sind einzeln schon freigegeben |
| ‚Offline‘, wenn die App nicht bereit ist | ‚nicht bereit‘ |
| Etwas ist unbekannt oder war noch nie | ‚–‘ |
| Nur VoiceOver, am Ende eines langen Vorgangs | ‚Backup geladen‘ · ‚Abgebrochen‘ |

2. **Der Titel ‚Etwas klappt gerade nicht‘ wird abgeschnitten,** am iPad und am iPhone. Das behebt Frage 8 in Teil 2.
3. **Schreiben ohne Zahl:** Bei ‚Ersetzen‘ gibt es nach der Frage nur noch das Schreiben, dort steht keine Zahl, der Kreis dreht sich. Empfehlung: dabei belassen.
4. **Die technische Auskunft zeigt alle Einstellungen,** auch die unveränderten, und alle Fehler mit Schritten. Empfehlung: dabei belassen, sie ist versteckt.
5. **Geladene Beans** nennt 16.2 für ‚Über diese App‘, das freigegebene Muster nicht. Sie stehen nur in der geteilten Datei. Empfehlung: 16.2 anpassen, siehe unten.
6. **Eigenes Neuladen während eines langen Vorgangs** (‚Neu laden‘ in einer Leiste) bricht ihn ab. Verloren geht nichts, weil ganz oder gar nicht geschrieben wird. Empfehlung: dabei belassen.

## Vorschläge für die Zentralkern-Architektur

- **6.8, zweiter Absatz,** neu am Ende: ‚Eine App ruft `app.progress.run(steps, { title, done, unit, last, sourceItem })` aus `v6/flow/progress.js`, das zeigt auch an, was die Tabelle nennt.‘
- **6.8, Tabelle,** alt: ‚einen Kreis an der Schaltfläche‘. Neu: ‚einen Kreis an der Schaltfläche, anstelle ihres Symbols‘.
- **6.8, Tabelle,** alt: ‚Fortschritt mit Zahl (‚12 von 40‘) und ‚Abbrechen‘‘. Neu: ‚eine Karte unten, der Kreis füllt sich, dazu die Zahl (‚12 von 40 Einträgen‘) und ‚Abbrechen‘. Man kann weiterarbeiten‘.
- **6.8, letzter Absatz,** neu am Ende: ‚Was nur ganz oder gar nicht geht, z. B. das Schreiben in die Datenbank, kommt zuletzt (`last`) und lässt sich nicht abbrechen.‘
- **16.2, ‚Nach drei gleichen Fehlern‘,** alt: ‚an einem Tag weist die App einmal darauf hin.‘ Neu: ‚an einem Tag weist die App einmal darauf hin, höchstens einmal am Tag. Fehler beim Speichern zählen nicht, die sagt schon ‚Noch nicht gespeichert‘.‘
- **16.2, ‚Über diese App‘,** alt: ‚nennt außerdem Version, Fassung, geladene Beans, belegten Speicher‘. Neu: ‚nennt außerdem Version, Fassung, belegten Speicher‘, und in der Liste ‚Teilen schickt alles zusammen‘ dazu ‚geladene Beans‘.
- **16.2, letzter Satz,** alt: ‚Der Code steht in `v6/flow/about.js` (alle Angaben)‘. Neu: ‚Der Code steht in `v6/flow/about.js` (alle Angaben), `v6/flow/aboutpage.js` (beide Seiten)‘.

## Prüfungen

Hell, iPad und iPhone, `--jobs 1`, nebenher der Lauf der Hauptsitzung:

| Prüfung | Ergebnis |
|---|---|
| `tests/flow.mjs`, alle Aufgaben | je Browser 282 Fälle. Chromium 280, WebKit 277 grün. Die roten lagen an der Prüfung, nicht am Code, siehe unten. Berichtigt und wiederholt, in beiden Browsern grün |
| Gegenproben zu `progress`, `about`, `feedback`, `navigation`, `backup` | je Browser 176, 175 rot. Eine nannte eine umgebaute Stelle, nachgezogen, in beiden Browsern rot |
| Gegenproben zu `about` und `journal` nach der Berichtigung | je Browser 47, jede wird rot |
| `tests/bean.mjs notice backup` (geändert) | in beiden Browsern grün, hell und dunkel, kein neuer Unterschied zu alt |
| `tests/bean.mjs application quicklook recentlydeleted` (benutzen sie) | in beiden Browsern grün, hell und dunkel, kein Unterschied zu alt |
| `tools/mutation.mjs backupfile` | 620 eingebaute Fehler, 0 unbemerkt, 1 bekannt harmlos |
| `v6/flow/test.mjs`, `tests/layers.mjs`, `tests/beans.mjs`, `tests/generated.mjs` | grün |
| `bestand`, `beans`, `layers` mit `--check` | grün |

- **Was rot war:** `journal` zählte die Startschritte ohne die neue Aufgabe `progress`. `navigation` öffnete eine feste Adresse, die jetzt zu einer anderen Prüfseite gehört. `about` erwartete `navigator.storage`, das es in WebKit ohne https nicht gibt, und eine genaue Zahl von Meldungen der Konsole.
- **Nicht geprüft:** nichts am Gerät, auch nicht VoiceOver und das echte Teilen-Menü. Der Ablauf nicht im dunklen Aussehen, nicht mit großer Schrift. Kein wirklich großes Backup, die Dauer ist nachgestellt. Gegenproben der übrigen Aufgaben nicht wiederholt, nur dass jede ihre Stelle im Code noch findet (444). Nicht das Reiselogbuch in einer Kopie mit `v6/`.
