# Stand: Antworten aus 2.4 Teil A und B eingebaut

**Stand 01.01.2027** · Sitzung AppDesign 0087, Hilfsagent · Auftrag: `notes/APD-149 0086 Auftrag Antworten aus 2.4 Teil A und B.md`. Nicht hier: 2 d (schon da), 3 a (Schritt 2.5), 3 b und 3 c.

## Erledigt

1. **Nr. 1, 2 a, 2 b:** neue Aufgabe `feedback` (`v6/flow/feedback.js`), direkt vor `navigation`. Sie zeigt, was `unsaved`, `commands` und `data.unreadable` melden.
2. **Nr. 2 c:** Die Bean `storage` schweigt, wenn nur die Einstellungen des Geräts unlesbar sind. Die Kopie des Texts bleibt liegen.
3. **Nr. 2 e:** Wortlaute beim Laden in `v6/beans/backup/report.js`, `problems.js` und `v6/flow/backup.js`, nur mit Beschreibung (`subNouns` in `sync.config`).
4. **Nr. 3 d:** `VersionError` mit Text in `v6/base/errors.js` und in der Tabelle in Kapitel 10.
5. **Nr. 3 e:** Jeder Eintrag hat `changedOn`, das Gerät der letzten Änderung. Gespeichert ist es als `#on` mit demselben Zeitpunkt.

**Bilder:** `notes/APD-149 0087 Bild Antworten A und B.png`, oben das Muster, darunter der fertige Stand.

## Diese Fälle sind geprüft, jeder mit Gegenprobe

| Lage | Was geschieht | Wo geprüft |
|---|---|---|
| Speichern scheitert, es ist wieder Platz | Leiste oben im Inhalt, breit über dem Eintrag, schmal über dem, was man sieht. Danach ist sie weg | `flow/tests/feedback.mjs` |
| Gedreht, neu gezeichnet, neu geladen | Sie ist weiter da, als dasselbe Element, mit dem Fokus auf ihrer Schaltfläche | dort |
| Gerollt | Was man liest, bleibt stehen, wenn sie kommt, geht oder neu gezeichnet wird, auch ganz unten | dort |
| Ein Feld hat den Fokus, ein Fenster ist offen | Nichts bewegt sich. Die Leiste kommt danach, VoiceOver erfährt es sofort | dort |
| Die Änderung ginge verloren | Genau ein Hinweisfenster, auch wenn es hin und her geht. Erst nach dem Speichern wieder eins | dort |
| Ein Befehl scheitert, der Eintrag ist weg | Hinweisfenster. Nach ‚geht gerade nicht‘, ‚Abbrechen‘ und ‚noch nicht gespeichert‘ keins | dort |
| Unlesbare Einträge | Einmal je Start, auch nach neuem Lesen nicht noch einmal. Nie zugleich mit einem anderen Hinweisfenster, nie über der Notansicht | dort |
| Gerät der letzten Änderung | Übersteht zweites Fenster, Neuladen, Backup hin und zurück, Notansicht, Anheben, ‚Zuletzt gelöscht‘ und Zurückholen. Alte Einträge bleiben ohne, und niemand schreibt deshalb | `flow/tests/backup.mjs`, `flow/test.mjs` |
| Das Gerät entscheidet nie etwas | Abgleich, Änderungen und Bericht sind mit und ohne Gerät gleich, auch wenn sein Zeitpunkt nicht stimmt | `tests/generated.mjs`, 10.000 ausgedachte Fälle |
| Nur umgestellt | Der Bericht hat eine Zeile ‚Reihenfolge‘, ‚geändert‘ | `flow/tests/backup.mjs` |

## Entscheidungen, die ich getroffen habe

- **Die Leiste setzt der Ablauf ein, nicht die App.** `navigation` nimmt sie vor jedem Zeichnen heraus und setzt sie danach wieder ein. Mit ihr darin verlöre `setHtml` das Feld mit dem Fokus.
- **Beim Tippen kommt sie erst nach dem Verlassen des Felds.** Sonst rückte die Zeile unter dem Finger weg.
- **Die Bean `notice` hat eine neue Einstellung `sticky`.** Ihre Leiste steht sonst beim Rollen fest, gewählt ist aber ‚rollt mit dem Inhalt weg‘. Mit der Vorgabe bleibt alles gleich.
- **`VersionError`, und die Änderung steht nirgends sonst:** Es gilt der Text ‚… nur in diesem Fenster …‘ mit beiden Schaltflächen, denn neu zu laden wäre falsch.
- **Unlesbares mit `#` vorn** (Einstellungen des Benutzers) zählt nicht als Eintrag, in der Liste fehlt ja nichts.
- **Zahlen** bis zwölf als Wort, danach als Ziffern.
- **Ein Fehler aus B2 ist behoben:** Passte die erste Änderung in keine Notiz und die nächste schon, galt die erste als sicher. Jetzt merkt sich `data.kept` es je Eintrag. Auch das eigene Neuladen fragt danach.
- **App ohne Untereinträge:** Der Bericht lässt die zweite Spalte weg, es gibt ja keinen Namen dafür.
- **`VersionError` beim Laden** ist kein Fehler im Programm und steht nicht mehr im Fehlerprotokoll.
- **‚Vom Gerät‘ im Bericht** nennt jetzt das Gerät der Änderung, wenn es die letzte des Eintrags war, wie heute. Sonst weiter das Gerät des Backups.
- **Zu einem Eintrag in ‚Zuletzt gelöscht‘** gibt es kein `changedOn`, dort nennt `on` das Gerät, auf dem gelöscht wurde.

## Für Teil E

```js
entry.changedAt; entry.changedOn;     // changedOn fehlt bei alten Einträgen. ‚geändert am … · iPhone‘
flow.text(id)                         // ist auch der Titel des Hinweisfensters nach einem Befehl
```

- **Nichts zu verdrahten:** Leiste und Hinweisfenster kommen von selbst. Gesucht wird in der Spalte `.rolle` oder `.side-list`, fehlt beides, steht die Leiste ganz oben in der Spalte.
- **Nur über `app.navigation.draw()` neu zeichnen.** Ruft die App `setHtml` auf einer Spalte selbst, ist die Leiste bis zum nächsten Zeichnen weg.
- **Mehrzahl:** Bis 3.2 gibt `flow.text` für Ein- und Mehrzahl dasselbe. Im Backup steht deshalb z. B. ‚gelöschte Packliste‘.
- **Aufgaben, die nach dem Start scheitern können,** ändern nichts daran: ‚Daten nicht lesbar‘ kommt erst mit `ad-ready`.

## Offen, mit Empfehlung

1. **Jeder erneute Versuch legt eine weitere Notiz in `localStorage` ab,** die Uhr versucht es alle 3 Minuten. Bleibt eine App lange offen, füllt sich der Platz, und die Änderung gilt dann als nur in diesem Fenster. Aufgeräumt wird erst nach dem Gelingen. Empfehlung: in `store.write` die eigene frühere Notiz ersetzen, als kleiner Punkt vor 2.5.
2. **Ein unlesbarer Eintrag steht auch nicht im Backup.** Der freigegebene Text sagt das nicht. Empfehlung: so lassen, er rät schon zum letzten Backup.
3. **Ist `localStorage` voll,** zeigt `storage` nach ‚Backup erstellen‘ noch ‚Nicht gespeichert … Bitte ein Backup erstellen.‘, denn die Zeit des letzten Backups passt nicht hinein. Empfehlung: in Apps mit Beschreibung weglassen, das braucht eine Freigabe.
4. **‚Erneut versuchen‘ zeigt nicht, dass es wieder nicht geklappt hat,** nur VoiceOver sagt es. Empfehlung: so lassen, die Leiste bleibt ja stehen.
5. **Der Titel ‚Noch nicht gespeichert‘ ist im Hinweisfenster am iPhone abgeschnitten** (‚Noch nicht gespei…‘, im Bild zu sehen), in der Leiste steht er ganz. Ein langer Befehlsname träfe das auch. Empfehlung: Der Titel der Bean `alert` bricht in zwei Zeilen um. Das sieht man auch in den heutigen Apps, deshalb nicht eingebaut.
6. **Am iPhone stehen die Schaltflächen der Leiste bündig mit dem Text,** im Muster mit dem Zeichen davor. So regelt es die Bean `notice` für jede Leiste. Empfehlung: so lassen.

## Vorschläge für die Zentralkern-Architektur

- **6.6, ‚Speichern scheitert‘,** neu dazu: ‚Gezeigt wird es in `v6/flow/feedback.js`, geprüft mit `node tests/flow.mjs feedback`.‘
- **6.6, ‚Daten nicht lesbar‘,** neu dazu: ‚einmal bei jedem Start ein Hinweis‘.
- **6.9,** neu nach ‚Scheitert das Speichern‘: ‚**Scheitert der Befehl** oder gibt es den Eintrag nicht mehr, sagt es ein Hinweisfenster mit dem Namen des Befehls. Klappt er, erscheint nichts.‘
- **11.1,** neu: ‚`#on` nennt das Gerät der letzten Änderung. Es entscheidet keinen Abgleich.‘

## Prüfungen

Schlussläufe am 01.01.2027:

| Prüfung | Ergebnis |
|---|---|
| `tests/flow.mjs`, hell und dunkel, alle 15 Aufgaben | in Chromium und WebKit je 221 Fälle grün, 78 bis 92 s |
| `tests/flow.mjs --countercheck` | in WebKit wird jede der 332 Gegenproben rot. In Chromium nannten 5 eine alte Stelle im Code, angepasst und einzeln nachgeprüft |
| `tools/mutation.mjs` | 33 Teile, rund 3.900 eingebaute Fehler. 11 waren zuerst unbemerkt (`data`, `backupfile`), nach neuen Fällen dort 0 |
| `tests/generated.mjs`, `--gegenprobe` | grün, jede Gegenprobe rot |
| `tests/bean.mjs notice storage backup recentlydeleted quicklook application appearance emojibar keyboardlayoutguide alert commands`, alt gegen neu | in beiden Browsern grün. Neu ist nur ‚sticky‘ bei `notice` |
| `tests/listener-order.mjs` | in beiden Browsern alle 47 Reihenfolgen gleich |
| `tests/ports.mjs storage sync`, `storage --countercheck` | in beiden Browsern grün, jede Gegenprobe rot |
| `tests/` zu `beans`, `layers`, `assemble`, `mutation`, alle `--check` | grün, in `tools/layers.json` keine neue Ausnahme |

- **Zuerst rot:** Prüfung und Code entstanden zusammen, dort zeigen es die Gegenproben.
- **Angepasste Prüfungen:** Wo `kept` `false` ist, steht jetzt ein Hinweisfenster offen. Drei Fälle schließen es, bevor sie weitermachen.
- **Nicht geprüft:** das Reiselogbuch in einer Kopie mit `v6/`, der volle Lauf aller Beans, die Gegenproben der Beans außer der neuen bei `notice`, echtes VoiceOver, nichts am Gerät. Zwei Geräte sind ein nachgestelltes Backup mit anderem Namen.

## Nachprüfung der Hauptsitzung (0087)

- **20 eigene eingebaute Fehler:** alle rot.
- **Offen 1 behoben** (`v6/ports/storage/store.js`): Ein neuer Versuch ersetzt die früheren eigenen Notizen dieses Fensters, aber nur, wenn ihr Inhalt ganz in der neuen steckt. Ist für beide kein Platz, nimmt die neue den Platz der alten, passt sie auch dort nicht hinein, bleibt die alte. Notizen anderer Fenster bleiben unberührt. Sieben Zusicherungen, sechs Gegenproben, in beiden Browsern wie erwartet.
- **Dabei nachgezogen:** zwei Gegenproben in `ports/storage/test.mjs` und eine in `flow/tests/data.mjs` nannten die umgebaute Stelle.
- **Bilder angesehen:** Der fertige Stand entspricht den freigegebenen Mustern. Offen 5 (Titel am iPhone abgeschnitten) kommt zum Nutzer.
