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

## Vorschläge für die Zentralkern-Architektur

- **6.6, ‚Speichern scheitert‘,** neu dazu: ‚Gezeigt wird es in `v6/flow/feedback.js`, geprüft mit `node tests/flow.mjs feedback`.‘
- **6.6, ‚Daten nicht lesbar‘,** neu dazu: ‚einmal bei jedem Start ein Hinweis‘.
- **6.9,** neu nach ‚Scheitert das Speichern‘: ‚**Scheitert der Befehl** oder gibt es den Eintrag nicht mehr, sagt es ein Hinweisfenster mit dem Namen des Befehls. Klappt er, erscheint nichts.‘
- **11.1,** neu: ‚`#on` nennt das Gerät der letzten Änderung. Es entscheidet keinen Abgleich.‘

