# Stand: die vier Antworten aus Schritt 2.3

**01.01.2027** · Sitzung AppDesign 0086, Hilfsagent · Auftrag: `notes/APD-149 0084 Auftrag Antworten aus 2.3.md`

| Punkt | Stand |
|---|---|
| 1. Falsch gehende Uhr | fertig |
| 2. Hinweise beim Laden eines Backups | fertig, neue Wortlaute zum Ansehen |
| 3. Meldungen zum Speicher | fertig |
| 4. Offline-Meldung | fertig |

## 1. Falsch gehende Uhr

`stamp` in `v6/ports/sync/port.js` vergibt Zeitpunkte mit `changedAt`, zuerst rot (14 von 18 neuen Zusicherungen und die umgedrehte aus S2), dann behoben:

- **Feld und Unterpunkt:** neuer als der bisherige Zeitpunkt desselben Felds, auch wenn ältere Daten nur einen Zeitpunkt für alles haben.
- **Eintrag und Löschen:** neuer als alles, was hier über den Eintrag bekannt ist. `snapshot` merkt sich dafür je Eintrag den letzten Zeitpunkt (nur im Arbeitsspeicher, das Format der Daten bleibt gleich).
- **Wiederherstellen** ist neuer als das Löschen davor, **neu Angelegtes mit einer gelöschten Kennung** ebenso. Beides verlangte der Auftrag nicht, ginge aber mit nachgehender Uhr sonst verloren.
- **Folge ohne falsche Uhr:** Wird ein Feld in derselben Millisekunde zweimal gespeichert, bekommt das zweite Mal einen um 1 ms späteren Zeitpunkt. Ebenso Löschen direkt nach dem Ändern, das steht in `v6/beans/storage/test.mjs`.
- **Unlesbarer Zeitpunkt davor:** Es gilt die Uhrzeit.

## 2. Hinweise beim Laden eines Backups

**Bild aus der fertigen Bean:** `notes/APD-149 0084 Bild Backup laden.png` (Uhr, zwei Angaben, Datei nicht mehr lesbar, größte Schrift, iPad). Muster: `notes/APD-149 0083 Muster Uhr geht falsch.png`, `… Muster Datei prüfen.png`.

Der Code steht in `v6/beans/backup/problems.js` (weglassen und Text), `bean.js` (`readBackup` mit `checkData`) und `report.js` (Uhr). Die Prüfung war am Stand davor rot, in jedem der vier Schritte.

### Was ‚Ohne sie weiter‘ weglässt

| Falsche Angabe | Grund in `checkData` | Danach |
|---|---|---|
| Inhalt eines Eintrags | `type` | Der Eintrag fehlt. |
| Kennung | `missing`, `type` | Der Eintrag fehlt. |
| Kennung | `twice` | Der erste mit dieser Kennung bleibt, die weiteren fehlen. |
| Zeitpunkt einer Änderung | `type`, `future` | Der Eintrag verliert **alle** Zeitpunkte. Beim Abgleichen gilt dann der Stand hier. Nur den einen wegzulassen, ließe für die anderen Felder weiter die Datei gelten, und der Satz im Fenster stimmte nicht. Gibt es den Eintrag hier nicht, kommt er ohne Zeitpunkt dazu. |
| Ein Tag oder alle Tage | `type` | Sie fehlen samt ihren Zeitpunkten, sonst gälten sie als geleert und verschwänden auch hier. Gibt es den Tag hier, bleibt er beim Abgleichen, er fehlt nur beim Ersetzen. |
| Zähler (`maxFields`) | `type` | Er fehlt, hier bleibt der eigene. |
| Vermerk über Gelöschtes | `type`, `missing`, `future` | Der Vermerk fehlt. Liegt der Eintrag in ‚Zuletzt gelöscht‘ der Datei, entsteht er von dort neu, und es fehlt nichts. |
| Eintrag in ‚Zuletzt gelöscht‘ | `type`, `missing`, `future` | Er fehlt. Ist nur sein Zeitpunkt falsch und der Vermerk richtig, gilt der Zeitpunkt des Vermerks. |
| Einstellungen | `type` | Sie fehlen beim Ersetzen. Beim Abgleichen gelten ohnehin die von hier. |
| Zeitpunkt des Backups | `type` | Es gilt der Zeitpunkt der Datei. |

- **Eine Angabe ist eine Zeile.** Sind zehn Zeitpunkte desselben Eintrags falsch, steht der Satz einmal da.
- **Mehr als drei Namen** werden im letzten Absatz zur Zahl (‚fehlen 31 Einträge‘), oben stehen alle.
- **Kein einziger Eintrag lesbar:** wie bisher ‚Die Datei ist kein Backup dieser App.‘, sonst leerte ‚Ersetzen‘ alles.
- **Dieses Gerät kennt den Zeitpunkt schon:** Dann ist er keine falsche Angabe. Sonst ließe sich bei nachgehender Uhr das eigene Backup nicht ohne Warnung laden.
- **Ungenau bleibt eines:** ‚gilt beim Abgleichen der Stand auf diesem iPhone‘. Ist ein Feld hier leer und ohne Zeitpunkt, kommt es trotzdem aus der Datei dazu. Verloren geht dabei nichts.
- **Lange Liste:** Das ganze Fenster rollt, die Schaltflächen stehen am Ende.

### Neue Wortlaute zum Ansehen

Bild: `notes/APD-149 0084 Wortlaut Backup laden.png`. Der Aufbau ist der aus dem Muster.

| Lage | Zeile | Danach (‚Ohne sie …‘) |
|---|---|---|
| Kennung fehlt, unlesbar | ‚Perth: Die Kennung fehlt.‘ · ‚… ist unlesbar.‘ | ‚… fehlt Perth‘ |
| Eintrag ohne Titel, ganz unlesbar | ‚Eintrag 2 (ohne Titel): Die Kennung fehlt.‘ · ‚Eintrag 3: Der Inhalt ist unlesbar.‘ | ‚… fehlen Eintrag 2 und Eintrag 3‘ |
| Zeitpunkt in der Zukunft | ‚Uluru: Der Zeitpunkt der letzten Änderung liegt in der Zukunft.‘ | wie im Muster |
| Nur ein Feld betroffen | ‚Uluru: Der Zeitpunkt einer Änderung ist unlesbar.‘ | wie im Muster |
| Zeitpunkt falsch, Eintrag hier neu | wie oben | ‚… fehlt bei Perth der Zeitpunkt der letzten Änderung‘ |
| Tage | ‚Sydney, Mo, 24.08.2026: Der Inhalt ist unlesbar.‘ · ‚Perth: Die Tage sind unlesbar.‘ | ‚… fehlt bei Sydney der Tag Mo, 24.08.2026, und bei Perth fehlen die Tage‘, gibt es sie hier: ‚… beim Ersetzen …‘ |
| Zähler | ‚Sydney: Ein Zähler ist unlesbar.‘, mit Namen aus `labels`: ‚Sydney: ‚Dateinummer‘ ist unlesbar.‘ | ‚… fehlt bei Sydney der Zähler‘ |
| Gelöschtes | ‚Gelöschte Einträge, Nr. 1: Der Inhalt ist unlesbar.‘ · ‚Uluru (gelöscht): Der Zeitpunkt des Löschens fehlt.‘ | ‚… kann beim Abgleichen etwas stehen bleiben, das schon gelöscht war‘ · ‚… bleibt Uluru beim Abgleichen hier stehen‘ |
| ‚Zuletzt gelöscht‘ | ‚Rom in ‚Zuletzt gelöscht‘: Der Zeitpunkt des Löschens fehlt.‘ | ‚… fehlt in ‚Zuletzt gelöscht‘ Rom‘ |
| Ganze Teile | ‚Einstellungen: Der Inhalt ist unlesbar.‘ · ‚Backup: Der Zeitpunkt ist unlesbar.‘ | ‚… fehlen beim Ersetzen die Einstellungen‘ · ‚… gilt für das Backup der Zeitpunkt der Datei‘ |
| Alles ließ sich ergänzen | – | ‚Ohne sie fehlt nichts.‘ |
| Datei über 50 Millionen Zeichen | Fenster ‚Backup laden‘: ‚⚠️ Die Datei konnte nicht gelesen werden. Sie ist zu groß für diese App.‘ | – |

## 3. Meldungen zum Speicher

**Bild aus der fertigen Bean:** `notes/APD-149 0084 Bild Speicher Meldungen.png`, Muster `notes/APD-149 0083 Muster Speicher Meldungen.png`. Die Prüfung war am Stand davor rot.

- **a)** kommt einmal je unlesbarem Text und erst, wenn wirklich gespeichert ist. Scheitert das Speichern zuerst, heißt es ‚Nicht gespeichert‘, und der Hinweis folgt mit dem Speichern, das gelingt.
- **b)** nur, wenn der Speicher voll ist. Ist er gesperrt, gilt der allgemeine Text aus c).
- **c)** neuer Titel in Code, Prüfungen, Steckbriefen und Katalog.
- **d)** steht schon im Code, geprüft in `v6/ports/sync/test.mjs`.
- **Titel am schmalsten iPhone, abweichend von den genannten Dateien:** Bei 320 px (größerer Bildschirmzoom) waren auch ‚Nicht gespeichert‘ und ‚Daten nicht lesbar‘ abgeschnitten, es fehlten 12 und 15 px. Unter 360 px Breite nimmt der Titel jetzt den freien Platz neben ✕, das steht in `v6/beans/alert/bean.css`. Er sitzt dort wenige Pixel rechts der Mitte. Ab 360 px ändert sich nichts. Fester Fall ‚Titel ganz zu lesen‘ mit Gegenprobe.

## 4. Offline-Meldung

Bild aus der fertigen Bean: `notes/APD-149 0084 Bild Offline-Meldung.png`, Muster: `notes/APD-149 0083 Muster Offline-Meldung.png`. Kein neuer Wortlaut.

- **Antippen über einem Fenster** schließt sie. Die Meldung liegt jetzt im obersten offenen Fenster.
- **Schließt das Fenster zuerst** (x, Häkchen, Escape oder durch die App), bleibt dieselbe Meldung auf der Seite stehen und lässt sich antippen, bis ihre 4 s um sind. Im Abbild, das hinausgleitet, steht sie nicht noch einmal.
- **Mitgenommen:** Öffnet sich ein Fenster oder Hinweisfenster erst, während sie steht, oder bekommt es neuen Inhalt, wechselt sie mit. Ziehen an der Meldung zieht das Fenster nicht mit.
- **Schaltflächen:** Die Meldung misst ‚Nach oben / Ans Ende‘, 12 px bleiben frei. Blieben daneben weniger als 200 px, steht sie 10 px darüber: bei 700 px mit Seitenleiste und am 320 px breiten iPhone, auch bei größter Schrift.
- **Nicht im Muster:** Auch am iPad quer und hoch lag sie bei größter Schrift 1 bis 6 px auf ‚Ans Ende‘, das ist mit behoben. Bei normaler Schrift wird sie in Chromium 4 px schmaler, in WebKit 2 px, außer wo ihr Text ohnehin kürzer ist.
- Die Karte ‚Neue Version‘ bleibt, wie sie war. Geprüft ist sie in jeder der zwölf Lagen zusammen mit der Meldung.

| Prüfung zu Punkt 4 | Ergebnis |
|---|---|
| Neue Fälle am Stand davor, Chromium hell | rot: Tipp trifft das Fenster, Meldung liegt auf ‚Ans Ende‘, Ziehen zieht das Fenster mit. ‚Fenster schließt vor der Meldung‘ war schon grün und sichert ab, dass es so bleibt |
| `tests/bean.mjs pathmonitor`, beide Browser, hell und dunkel | grün, 52 gewollte Unterschiede |
| `… pathmonitor --countercheck all`, beide Browser | alle 14 rot wie erwartet, 10 davon neu |
| `tests/bean.mjs application notice`, beide Browser, hell und dunkel | grün, kein Unterschied |
| `v6/base/test.mjs`, `bestand`, `beans`, `layers`, `assemble`, `catalog-pages` mit `--check` | grün |

Nicht geprüft: am Gerät, auch nicht mit VoiceOver, und die Kopie des Reiselogbuchs (Schlussläufe der Hauptsitzung). Bei gewollten Unterschieden zählt im Bild die Fläche der Meldung samt Schatten nicht, den Schatten prüfen die Schritte ohne Unterschied.

## Prüfungen

Mit Playwright 1.56.1 nachgestellt, nichts am Gerät.

| Prüfung | Ergebnis |
|---|---|
| `tests/ports.mjs sync`, beide Browser | grün, 68 Zusicherungen im Browser, 49 im Arbeitsspeicher (Stand nach Punkt 1) |
| `tests/ports.mjs sync --countercheck` | Chromium ganz rot. WebKit: nur vor der letzten kleinen Änderung an `stamp` gelaufen, damals eine unbemerkt, danach behoben und nicht wiederholt |
| `v6/base/test.mjs`, `tests/generated.mjs` | grün (nach Punkt 2), `generated` mit `--gegenprobe` nicht gelaufen |
| `tests/bean.mjs storage`, beide Browser, hell und dunkel | grün, 11 gewollte Unterschiede |
| `tests/bean.mjs storage --countercheck all` | Chromium ganz rot wie erwartet, WebKit offen |
| `tests/bean.mjs backup` | nach Punkt 2 hell in beiden Browsern grün, nach Punkt 3 nur Chromium, iPad, hell |
| Neue Gegenproben von `backup` (13) | rot wie erwartet, je einzeln in Chromium am iPad |
| `tests/bean.mjs alert`, hell | Chromium grün |
| `tests/bean.mjs quicklook`, hell | Chromium grün (nach Punkt 2) |
| `tests/bean.mjs recentlydeleted` | Chromium hell und WebKit dunkel grün (nach Punkt 1) |
| Kopie des Reiselogbuchs mit v6: `tests/abgleich.mjs` und 9 Abläufe (Abgleich, Backup, Sperre, Zuletzt gelöscht, Verwerfen) | grün nach Punkt 2, Gegenproben `abgleich:23` und `abgleich:24` rot |

## Nachprüfung der Hauptsitzung (0086, Punkte 1 bis 3)

- **Schlussläufe, Stand `58ea0722`:** `backup`, `alert`, `quicklook` in beiden Browsern ganz grün. `--countercheck all` von `backup` und `alert` in beiden, von `storage` in WebKit ganz rot. `ports storage` in beiden grün, Gegenproben rot, `ports sync` Gegenproben in WebKit rot, `generated --gegenprobe` rot.
- **20 eigene eingebaute Fehler:** 19 rot, einer unbemerkt: Ein Hinweis ‚Nicht gespeichert‘ mit anderem Anlass verschwand hinter dem ersten. Fall ‚Speicher voll, zwei Anlässe‘ und Gegenprobe `otherNotice` ergänzt, sie wird in beiden Browsern rot, `storage` danach in beiden ganz grün.
- **Punkt 4, Stand `3799d68`:** acht eigene eingebaute Fehler, alle rot. `backup` danach in beiden Browsern hell grün.
- **Kopie des Reiselogbuchs mit `v6/`:** nach Punkt 3 die Prüfungen zu Abgleich, Sperre, Verwerfen, ‚Zuletzt gelöscht‘ und Backup-Kachel grün, Gegenproben `abgleich:23` und `abgleich:24` rot. Nach Punkt 4 `offline-regeln`, `ablauf-fenster` und `ablauf-fenster-breite` in beiden Browsern grün.
- **`backup-regeln` ist mit `v6/` rot,** nur weil `tests/backup.mjs` noch den alten Titel ‚Speichern fehlgeschlagen‘ erwartet. Mit dem neuen Titel in der Kopie ist sie in Chromium grün. Für Etappe 4: den Titel dort mitziehen.

## Offen

- **Neue Wortlaute** aus Punkt 2 dem Nutzer zeigen, gesammelt mit den Mustern aus 2.4.
- Nicht am Gerät geprüft, kommt in den Usertest 2.6.
