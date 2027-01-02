# Stand Antworten aus 2.4 Teil C bis E, Teil 2: kleinere Antworten

**Stand 02.01.2027** · Sitzung AppDesign 0088, Hilfsagent · Auftrag: `notes/APD-149 0088 Auftrag Antworten aus 2.4 Teil C bis E.md`, Teil 2

## Erledigt

1. **Lücken aus der Nachprüfung von Teil 1:** alle 9 eingebauten Fehler werden jetzt rot. Am Code war nichts zu ändern.
2. **Start hängt ohne Fehler** (`rescue.js`): Notansicht nach 15 Sekunden, geht weg, wenn die App doch noch fertig wird.
3. **Unvollständiges Backup** (`backup.js`, `rescuefile.js`, `report.js`): Der Satz steht in der Abfrage über beiden Wegen.
4. **Langer Titel im Hinweisfenster** (Bean `alert`): bricht um. Gewollte Unterschiede zu alt stehen einzeln unter `changes`.
5. **Doppelter Rat zum Backup** (`storage`, nur mit Beschreibung): entfällt nach ‚Backup erstellen‘.
6. **Suche auch im Titel** (`views.js`).
7. **Fenster räumt seine Beans auf:** Fall und Gegenprobe in `template`.
8. **Muster ‚Unterpunkt löschen‘,** nicht eingebaut: `notes/APD-149 0088 Muster Unterpunkt löschen.png`.

Bild: `notes/APD-149 0088 Bild Antworten C bis E Teil 2.png`. Der doppelte Rat fehlt darauf, zu sehen ist dort nichts mehr.

**Dabei gefunden und behoben:** Wurde die App hinter der Notansicht doch noch fertig, lag am iPad der Inhalt unter der Seitenleiste. Gemessen hatte sie, solange nichts zu sehen war. Jetzt misst sie danach neu. Das galt auch bisher, nach einem Fehler.

## Geprüfte Fälle mit Gegenprobe

- **`progress`:** nach 2 s fertig, der Kreis geht weg · fertig, bevor die Karte an der Reihe war · Fokus auf ‚Abbrechen‘, wenn die Karte geht
- **`about`:** altes Format bei ‚Letzte Umstellung‘, Dauer des Starts, ‚2-mal‘ · App ohne Backup · Fehler von gestern
- **`feedback`:** Link auf einen gelöschten Eintrag öffnet genau ihn
- **`rescue`:** 14,9 und 15,1 s · Fehler danach bringt keine zweite Notansicht · App kommt noch und sieht aus wie sonst · Satz zum unvollständigen Backup, nicht bei einem ganzen · Datei sagt auch, dass etwas gar nicht lesbar war
- **`backup`:** kleiner Speicher voll, nach ‚Backup erstellen‘ nur ein Fenster, bei ‚Dunkel‘ weiter der Hinweis
- **`template`:** Wort nur im Titel, in Titel und Zeile, nur in der Zeile, ohne Unterpunkte · Fenster räumt auf
- **Bean `alert`:** ‚Langer Titel bricht um‘, Gegenprobe `cutTitle`

## Entscheidungen

1. **Auch wenn nur ein Teil der Datenbank gar nicht antwortet,** steht in der Datei der Notansicht jetzt `unreadable`, als leere Liste. Sonst fehlte der Satz gerade dann, wenn am meisten fehlt.
2. **Steht der Begriff nur im Titel,** bleiben beim Öffnen alle Zeilen stehen, der Titel ist gelb. Hat auch eine Zeile Treffer, stehen wie bisher nur diese da.
3. **Mehrere Wörter** müssen wie bisher in derselben Zeile oder zusammen im Titel stehen. ‚schweiz hut‘ findet also nicht die Liste ‚Schweiz‘ mit ‚Hut‘.
4. **Bei großer Schrift** darf der Titel im Hinweisfenster auch drei Zeilen haben, abgeschnitten wird er nie. Das x steht in der Mitte neben dem Titel.
5. **Der Hinweis ‚Nicht gespeichert‘ bleibt** in den neuen Apps, wenn etwas anderes nicht in den kleinen Speicher passt, z. B. die Darstellung.

## Offen mit Empfehlung

1. **Muster ‚Unterpunkt löschen‘:** ‚Unterpunkt bearbeiten‘ und ‚Unterpunkt löschen‘, davor eine Frage, weil ein Unterpunkt nicht in ‚Zuletzt gelöscht‘ kommt. Empfehlung: so übernehmen. Apple empfiehlt, alles aus dem Kontextmenü auch an anderer Stelle anzubieten, dafür bleibt das Leeren.
2. **Normales Backup mit unlesbarem Eintrag:** Auch die laufende App lässt ihn weg, ihre Datei nennt das nicht. Empfehlung: ebenso `unreadable` schreiben, dann erscheint derselbe Satz. Nicht eingebaut, es stand nicht im Auftrag.
3. **‚Protokoll teilen‘ nach einem hängenden Start** nennt keinen Fehler, denn es gab keinen. Empfehlung: ‚Start hängt‘ hineinschreiben, zu sehen ist das nur in der Datei.
4. **Sehr langsames Netz beim ersten Öffnen:** Dauert das Laden über 15 Sekunden, steht so lange ‚Die App konnte nicht starten‘ da. Empfehlung: dabei belassen, sie geht von selbst weg.

## Vorschläge für die Zentralkern-Architektur

- **16.7, ‚Das Backup‘,** neu am Ende: ‚Fehlt darin etwas, steht in der Datei `unreadable`. Beim Laden sagt die App das vor ‚Ersetzen‘.‘
- **16.7, ‚Wann‘,** alt: ‚geht die Notansicht wieder weg.‘ Neu: ‚geht die Notansicht wieder weg, und die App misst ihre Ansicht neu.‘
- **5.2, ‚Ohne weiteren Code dabei‘,** alt: ‚Liste mit Suche‘. Neu: ‚Liste mit Suche im Titel und in den Untereinträgen‘.

## Prüfungen

Hell, iPad und iPhone, `--jobs 1`, nebenher Läufe der Hauptsitzung:

| Prüfung | Ergebnis |
|---|---|
| `tests/flow.mjs`, alle Aufgaben | je Browser 294 Fälle, in Chromium und WebKit alle grün |
| Gegenproben zu `rescue`, `backup`, `template`, `progress`, `about`, `feedback` | je Browser 229, 228 rot. Eine nannte eine umgebaute Stelle in `rescuefile.js`, nachgezogen, in beiden Browsern rot |
| Gegenproben der übrigen Aufgaben | nicht wiederholt, nur dass jede ihre Stelle im Code noch findet (468) |
| `tests/bean.mjs alert` (geändert) | in beiden Browsern grün, hell und dunkel, nur die 12 gewollten Unterschiede je Browser. 11 Gegenproben rot |
| `tests/bean.mjs storage backup` (geändert) | in beiden Browsern grün, hell und dunkel, kein neuer Unterschied zu alt. Alle Gegenproben rot |
| `tests/bean.mjs notice quicklook` (benutzen sie) | in beiden Browsern grün, hell und dunkel, kein neuer Unterschied zu alt |
| `tools/mutation.mjs rescuefile` | 225 eingebaute Fehler, 0 unbemerkt, 2 bekannt harmlos |
| `v6/flow/test.mjs`, `tests/layers.mjs`, `tests/beans.mjs` | grün |
| `bestand`, `beans`, `layers` mit `--check` | grün |

- **Drei Gegenproben von `storage` waren veraltet.** Zwei (`lateSilent`, `lateCopy`) fanden ihre Stelle schon vorher nicht mehr. `title` merkte nichts mehr, weil ein langer Titel jetzt umbricht. Die Prüfung verlangt dort deshalb zusätzlich eine Zeile.
- **Nicht geprüft:** nichts am Gerät, auch nicht VoiceOver. Der Ablauf nicht im dunklen Aussehen, nicht mit großer Schrift. Die 15 Sekunden mit nachgestellter Uhr. Nicht das Reiselogbuch in einer Kopie mit `v6/`.
