# Der Nucleus – schlanker Kern einer App (Konzept, Sitzung AppDesign 0063)

**Hinweis:** Im Zweifel gilt die Zentralkern-Architektur (`README - Zentralkern-Architektur.md`). Diese Datei bleibt wegen der Zahlen.

**Stand 24.12.2026** · Auftrag des Nutzers im Chat: ‚Erstelle ein konzept für den schlanken kern (nucleus) einer app und diskutieren wir darüber‘. Nichts gebaut, keine Regel geändert. Gezählt an 5.26.0 / 3.83.0. Angaben mit ‚etwa‘ sind Schätzungen.

**Gehört zu** APD-149 (Framework) und zum Konzept `arbeit/APD-147 0063 Konzept Bean einmal prüfen.md`. Dort heißt der gemeinsame Teil von `ui.js` ‚Kern‘. Hier geht es um den Kern **der App**, darum durchgehend Nucleus.

## 1. Worum es geht

**Ziel:** Neue Apps entstehen schnell und günstig. Eine App besteht nur aus dem, was sie einmalig macht. Alles andere bringt AppDesign mit.

**Was dafür fehlt:** Die Beans gibt es, aber jede App muss sie selbst miteinander verbinden. Heute steht in jeder App: Wenn die Suche sich ändert, zeichne neu. Wenn ein Fenster schließt, speichere, zeichne neu, setze die Lage der Liste zurück.

| Codezeilen ohne Kommentare | Vorlage | Reiselogbuch |
|---|---|---|
| gesamt | 186 | 1004 |
| davon **Verdrahtung** der Beans | 80 (43 %) | 168 (17 %) |
| davon Fenster zum Erfassen, großteils Felder füllen, prüfen, zurückschreiben | 36 (19 %) | 299 (30 %) |
| davon wirklich eigen: Daten, Regeln, Inhalte, Befehle, Ausgabe | 70 (38 %) | 537 (53 %) |

Die Vorlage kann fast nichts, und trotzdem braucht sie 80 Zeilen Verdrahtung. Diese Zeilen kopiert heute jede neue App, mit allen Fehlern, die dabei entstehen. Zwei Fehler mit Datenverlust steckten in genau so einem Teil, dem automatischen Speichern (0069/F-3, 0069/F-4).

## 2. Die Idee

**Der Nucleus ist das oberste Steuerelement: Er sagt, was die App ist und was sie entscheidet. Wie es geschieht, erledigt AppDesign.**

Für dich als Java-Entwickler: Es ist das Prinzip von Spring Boot. Die App hat eine Hauptklasse mit Beschreibung und eigenen Regeln, das Framework findet die Beans, verbindet sie und ruft die App auf, wenn eine Entscheidung nötig ist. Bei Apple entspricht das `App` in SwiftUI.

```
        Nucleus der App          Steckbrief · Daten · Ansichten · Befehle · Regeln
              │  beschreibt                         ▲  fragt: Was steht in der Zeile? Ist das erlaubt?
              ▼                                     │
        Ablaufsteuerung (AppDesign)     Start · Speichern · Neu zeichnen · Navigation
              │  Eigenschaften, Methoden            ▲  Ereignisse
              ▼                                     │
        AD-Beans                        Liste · Suche · Fenster · Felder · Backup · Ausgabe …
```

**Drei Grundsätze:**
1. **Eine Richtung.** Ein Befehl ändert Daten, die Ablaufsteuerung speichert und zeichnet neu. Der Nucleus ruft nie selbst ‚speichern‘ oder ‚zeichnen‘ auf.
2. **Beans kennen die App nicht** und melden nur Ereignisse nach oben.
3. **Der Normalfall kostet nichts, die Ausnahme ist möglich.** Suche, Backup, Darstellung und Löschen sind ohne eine Zeile da. Wo eine App abweicht, ersetzt sie genau diesen Teil durch eigenen Code.

## 3. Was im Nucleus steht

| Teil | Inhalt | Beispiel Reiselogbuch |
|---|---|---|
| **Steckbrief** | Name, Version, benötigte Fassung, Bezeichnungen | ‚Reiselogbuch, Reiselogbücher‘ |
| **Daten** | Felder mit Art, Bezeichnung, Vorgabe und Pflicht | Titel, Zeitraum, Tage |
| **Regeln** | reine Rechenfunktionen ohne Oberfläche | ‚Quartier wie Vortag‘, keine überschneidenden Reisen |
| **Ansichten** | was in Zeile, Kopf und Inhalt steht | Tageskacheln, Quartierliste, Statistik |
| **Eigene Befehle** | nur was AppDesign nicht mitbringt | Sperren, leere Tage ausblenden |
| **Ausgabe** | Inhalt von Vorschau und PDF | Tabelle quer |

**Was nicht hineingehört** und sich automatisch prüfen lässt: Speichern, Neuzeichnen, Suchen von Elementen auf der Seite, Tastatur- und Tipp-Ereignisse. Heute sind das im Reiselogbuch etwa 35 Aufrufe zum Zeichnen, 17 zum Speichern, 53 Zugriffe auf Elemente und 31 Ereignisse. Ziel für eine neue App: null.

## 4. So sähe eine kleine App aus

Skizze, nicht lauffähig. Eine App für Ausflüge, vollständig:

```js
const app = AD.createApplication({
  name: 'Ausflüge', version: '0.1.0', requires: '5.30.0',

  model: {
    key: 'ausfluege.v1', nouns: ['Ausflug', 'Ausflüge', 'Ausflügen'],
    fields: {
      title: { type: 'text',     label: 'Titel',    required: 'Bitte einen Titel eingeben.' },
      date:  { type: 'date',     label: 'Datum',    value: AD.calendar.today },
      price: { type: 'decimal',  label: 'Eintritt', unit: '€' },
      note:  { type: 'textarea', label: 'Notiz' },
    },
  },

  list:   { section: x => x.date.slice(0, 4), detail: x => AD.dateformatter.string(x.date, 'date') },
  detail: { fields: ['date', 'price', 'note'] },

  commands: [
    { id: 'item.copy', label: 'Ausflug kopieren', icon: 'plus',
      execute: (x, app) => app.data.add({ ...x, title: `${x.title} (Kopie)` }) },
  ],
});
app.launch();
```

**Ohne weitere Zeile wären dabei:** Liste nach Jahren, Suche mit Treffern, Fenster ‚Neuer Ausflug‘ und ‚Ausflug bearbeiten‘ mit Pflichtfeldern, automatischem Speichern und Rückgängig, ‚Zuletzt gelöscht‘, Backup und Abgleich zwischen iPad und iPhone, Vorschau und PDF, heller und dunkler Modus, große Schrift, Bedienungshilfen, Offline-Betrieb, Hinweis auf neue Versionen.

**Prüfungen genauso:** AppDesign liest die Beschreibung und prüft daraus von selbst jedes Feld (eingeben, speichern, neu laden), jeden Befehl, das Backup hin und zurück und alle Ansichten. Die App braucht nur Prüfungen für ihre eigenen Regeln.

## 5. Möglichkeiten

| | A) Nucleus als Dirigent in jeder App | B) Nucleus beschreibt, AppDesign steuert **(Empfohlen)** | C) alles nur durch Einstellungen |
|---|---|---|---|
| Idee | Die Verdrahtung bleibt in der App, aber gesammelt an einer Stelle | Abschnitt 2, eigener Code dort, wo die App besonders ist | Eine App ist nur noch eine Konfigurationsdatei |
| Neue App | kopiert weiter etwa 80 Zeilen | etwa 30 bis 80 Zeilen insgesamt für eine einfache App | noch weniger |
| Verbesserung in AppDesign | muss in jeder App nachgezogen werden | wirkt mit der neuen Fassung in jeder App | wirkt überall |
| Grenze | bleibt teuer bei vielen Apps | Ablaufsteuerung muss gut geschnitten sein | Reiselogbuch wäre damit nicht möglich, jede Besonderheit bräuchte eine neue Einstellung |

## 6. Was das fürs Reiselogbuch heißt

Es bleibt größer als eine einfache App, weil es wirklich viel Eigenes hat: Vortag, Quartiere, Statistik, Ausgabe. Entfallen würden der größte Teil der Verdrahtung und rund zwei Drittel der Fenster-Zeilen. Aus 1004 Zeilen würden etwa 650. Der Gewinn ist hier kleiner als bei neuen Apps, darum käme es zuletzt dran.

## 7. Risiken

- **Ein Framework, das nur zu einer App passt.** Das ist die größte Gefahr. Bisher kennen wir nur das Reiselogbuch und eine Vorlage, die ihm nachgebaut ist. Erst eine echte zweite App zeigt, was wirklich allgemein ist.
- **Zu viele Einstellungen.** Gegenmittel: Eine neue Einstellung kommt erst, wenn zwei Apps sie brauchen. Vorher bleibt es eigener Code der App.
- **Fehlersuche wird schwerer,** wenn viel von selbst geschieht. Gegenmittel: Die Beschreibung wird beim Start geprüft, eine falsche Angabe meldet sich sofort mit Klartext.
- **Der Nucleus wächst wieder zu.** Gegenmittel: die automatische Prüfung aus Abschnitt 3.

## 8. Schritte

| Schritt | Inhalt | Umfang |
|---|---|---|
| **1. Muster** | Ablaufsteuerung als Entwurf im Bean-Katalog, die Vorlage damit nachgebaut. Reiselogbuch und Vorlage bleiben unberührt | 1 Version |
| **2. Fenster aus Feldern** | neue Bean: baut aus der Feldliste das Fenster zum Erfassen | 1 Version |
| **3. Zweite App als Prüfstein** | eine kleine, echte App von dir auf dem Muster. Was klemmt, wird im Framework verbessert, nicht in der App umgangen | richtet sich nach der App |
| **4. Festschreiben** | Ablaufsteuerung wird fester Teil, Vorlage umgestellt, Prüfungen aus der Beschreibung | 1 bis 2 Versionen |
| **5. Reiselogbuch** | Teil für Teil, nur wo es einfacher wird. Der alte Weg funktioniert weiter | mehrere kleine Versionen |

**Zusammen mit dem Konzept zu den Prüfungen:** Für viele Apps braucht es beides. Ich würde mit dem Muster beginnen, denn es zeigt, welche Teile von `ui.js` wirklich zur Ablaufsteuerung gehören. Danach lässt sich der gemeinsame Kern gezielter auflösen. Der Versuch mit vier Beans passt zwischen Schritt 1 und 2.

**Beginn:** nach der Veröffentlichung von 3.83.0.

## 9. Zum Besprechen

1. **Welche Apps schweben dir vor,** und welche davon wäre die erste? Liste mit Einträgen wie im Reiselogbuch oder etwas ganz anderes, etwa eine einzelne Seite oder ein Kalender? Danach richtet sich, was die Ablaufsteuerung können muss.
2. **A, B oder C** (Abschnitt 5): Trifft B, was du mit ‚oberstes Steuerelement‘ meinst?
3. **Wie gleich sollen die Apps sein?** Je weniger sie abweichen dürfen, desto schlanker wird der Nucleus.
4. **Reihenfolge:** zuerst das Muster für den Nucleus oder zuerst die Kapselung der Beans?

## 10. So gezählt

Zeilen im Skript ohne Leer- und Kommentarzeilen, Zuordnung nach Abschnitten des Codes. Einzelne Zeilen gehören zu zwei Teilen, die Anteile sind deshalb auf einige Prozent genau. Zugriffe und Aufrufe sind einschließlich ihrer Definition gezählt.
