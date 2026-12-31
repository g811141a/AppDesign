# Zentralkern-Architektur (Nucleus-Modell)

**Version 1.2.0** · Stand 31.12.2026 · freigegeben

## 0. Über dieses Dokument

Die Zentralkern-Architektur beschreibt, wie AppDesign als Framework aufgebaut ist und wie Apps darauf entstehen. Im Zentrum jeder App steht ein schlanker Kern, der **Nucleus**. Dieses Dokument ist die gemeinsame Arbeitsunterlage für alle Chats und alle, die daran entwickeln.

> **Zielbild:** Das Dokument beschreibt AppDesign ab Version 6, so wie es fertig ist. Was davon schon gebaut ist, steht im Umsetzungsplan (`notes/rebuild/Umsetzungsplan.md`). Das gilt auch für die neuen Namen von Ordnern und Dokumenten, dort zeigen Tabellen alt und neu. Das Reiselogbuch arbeitet bis zu seiner Umstellung nach den bisherigen Regeln.

| | |
|---|---|
| **Name** | **Zentralkern-Architektur (Nucleus-Modell)** – in Chats genügt einer der beiden Namen, z. B. ‚laut Zentralkern-Architektur 7.3‘ oder ‚ergänze das Nucleus-Modell‘ |
| **Quelle** | `Zentralkern-Architektur.md` im Repo AppDesign |
| **PDF** | im Bean-Katalog ganz oben unter ‚Grundlagen‘, immer in der letzten Version, daneben der Umsetzungsplan und die Änderungen aller Beans |
| **Gilt für** | AppDesign und alle Apps, die darauf bauen |
| **Freigabe** | Version 1.0.0, freigegeben am 25.12.2026 |
| **Nummern** | Kapitel und Abschnitte behalten ihre Nummer. Neues kommt am Ende eines Kapitels dazu |

**Jede Aussage steht nur an einer Stelle:**

| Unterlage | Beantwortet |
|---|---|
| **Zentralkern-Architektur** | Wie ist das Framework aufgebaut, und warum so? |
| Steckbrief und Katalogseite einer Bean | Was kann sie, wie verhält sie sich, welche Regeln erfüllt sie? |
| Designmodell | Welche Gestaltungsregeln gelten für alle Beans und Stile? |
| Quellenverzeichnis im Bean-Katalog | Worauf beruht das: Apple-Vorbilder, Fachquellen, Vergleichsbilder (13.4) |
| Zusammenarbeitsmodell | Wie arbeiten Nutzer und Claude zusammen? |
| Umsetzungsplan | Was ist gebaut, was kommt als Nächstes? Nur bis der Umbau fertig ist |

**Was du lesen solltest:**

| Du willst … | Kapitel |
|---|---|
| einen Überblick | 1 bis 4 |
| eine App bauen | 4, 5, 8, 9, 11, 15 |
| eine Bean bauen oder ändern | 4, 7, 8, 12, 13, 15 |
| Aussehen, Bedienung oder einen neuen Stil planen | 8 |
| eine Sprache ergänzen oder Texte ändern | 9 |
| Speicher, Dateien oder einen Server anbinden | 10, 11, 18 |
| ein Vorbild bei Apple oder eine Quelle nachsehen | 13.4 |
| wissen, wo etwas steht | 21.3 |
| etwas benennen: Bean, Eigenschaft, CSS-Klasse, Datei | 7.8 |
| am Gerät testen, veröffentlichen oder einen Fehler zurücknehmen | 14, 15, 16 |

## 1. Auf einen Blick

1. Eine **App** beschreibt nur, was sie einmalig macht: Daten, Fachregeln, Einstellungen.
2. Der **Ablauf** verbindet alles: Er startet, speichert, zeichnet neu und ruft die App, wenn etwas zu entscheiden ist.
3. **Beans** sind fertige, in sich geschlossene Bausteine der Oberfläche. Sie werden einmal gründlich geprüft und dann nur noch benutzt.
4. **Anschlüsse** sind die einzigen Stellen, die mit dem Gerät sprechen: Speicher, Dateien, Teilen, Netz.
5. Neue Beans und Anschlüsse **docken an**, ohne dass vorhandene Teile geändert werden.
6. Eine App **lädt nur die Beans, die sie wirklich braucht**.
7. Daten liegen **zuerst auf dem Gerät**. Wie sich Geräte abgleichen, ist austauschbar.
8. **Usability** ist eingebaut. **Aussehen** und **Sprache** wählt der Benutzer.
9. Der **Bean-Katalog** ist die Drehscheibe: nachsehen, ausprobieren, Änderungen testen.

![Der Nucleus im Zentrum, darum Ablauf, Beans und Anschlüsse](catalog/zentralkern.svg)

**Wer wen benutzt:**

```mermaid
flowchart TB
  subgraph APP["Schicht 1 · App (je App eigener Code)"]
    direction LR
    A1["app.js<br/>Beschreibung"] ~~~ A2["rules.js<br/>Fachregeln"]
  end
  subgraph FLOW["Schicht 2 · Ablauf (AppDesign)"]
    direction LR
    F1["Start · Daten · Speichern · Neu zeichnen · Navigation"]
  end
  subgraph BEANS["Schicht 3 · Beans (AppDesign)"]
    direction LR
    B1["Liste"] ~~~ B2["Suche"] ~~~ B3["Fenster"] ~~~ B4["Felder"] ~~~ B5["Ausgabe …"]
  end
  subgraph PORTS["Schicht 4 · Anschlüsse (AppDesign)"]
    direction LR
    P1["Speicher"] ~~~ P2["Dateien"] ~~~ P3["Teilen"] ~~~ P4["Netz …"]
  end
  APP -- "beschreibt" --> FLOW
  FLOW -. "fragt nach" .-> APP
  FLOW -- "stellt ein" --> BEANS
  BEANS -. "melden Ereignisse" .-> FLOW
  FLOW --> PORTS
  BEANS --> PORTS
```

*Durchgezogen: benutzt. Gestrichelt: meldet zurück oder fragt nach, ohne die andere Seite zu kennen.*

## 2. Ziele

**Auftrag (Nutzer, 24.12.2026):** AppDesign ist ein zukunftsfähiges Framework, mit dem Apps schnell und kostengünstig entstehen. Fehlende Funktionen lassen sich jederzeit leicht andocken. Der Testaufwand ist gering, weil Fertiges nicht noch einmal geprüft wird.

| Ziel | Woran wir es messen |
|---|---|
| Neue Apps schnell bauen | Eine einfache App besteht nur aus Beschreibung, Fachregeln und Texten |
| Leicht andocken | Eine neue Bean braucht nur einen neuen Ordner, keine Änderung an vorhandenen Beans |
| Schlanke Apps | Eine App enthält nur die Beans, die sie nennt, und was diese brauchen |
| Gut bedienbar ohne eigenes Zutun | Eine neue App erfüllt 8.1 allein durch ihre Beschreibung |
| Aussehen und Sprache austauschbar | Ein Stil und eine Sprache sind je eine kleine Datei, ohne Änderung an Beans oder Apps |
| Einmal prüfen | Unveränderte Beans werden nicht noch einmal geprüft |
| Schnelle Rückmeldung | Alle Fachregeln einer App sind in unter 5 Sekunden geprüft |
| Nichts geht verloren | Ein Absturz, ein voller Speicher oder eine fehlerhafte Version kostet keine Daten |
| Nativ möglich | Schicht 1 und 2 enthalten keinen Namen des Browsers |

**Rangfolge bei Zielkonflikten:** Qualität vor Token vor Zeit.

**Nicht das Ziel:** ein eigenes Server-Framework, Apps ganz ohne Code, eine native App zum jetzigen Zeitpunkt. Bewusst nicht übernommen sind Nachrichtensysteme, Container, reaktive Programmierung und Aspekte (AOP): Sie lösen Probleme großer Server.

**Die Apps und was sie brauchen:**

| App | Form | Braucht zusätzlich |
|---|---|---|
| Reiselogbuch | Liste und Inhalt, offline | – |
| Reise-Packliste | Liste und Inhalt, offline | Abhaken, Stückzahlen |
| Kommerzanwendung | Listen, Formulare, mehrere Benutzer | Server, Datenbank, Anmeldung (18) |
| Desktop-Agent | Vorschläge und Ergebnisse | Zugriff auf Dateien des Mac (19) |

## 3. Grundsätze

| | Grundsatz | Warum | Vorbild |
|---|---|---|---|
| **1** | Was fertig geprüft ist, wird nicht noch einmal geprüft | spart den größten Teil des Testaufwands | Kursnotizen, S. 25 |
| **2** | Das Framework ruft die App, nicht umgekehrt | der Ablauf steht einmal, nicht in jeder App | Spring: Inversion of Control |
| **3** | Gute Vorgaben, die sofort zurücktreten | der Normalfall kostet nichts, die Ausnahme bleibt möglich | Spring Boot: Autokonfiguration |
| **4** | Benutzt wird nur nach unten, nie im Ring | eine Änderung bleibt überschaubar | Spring, Spring Modulith |
| **5** | Jede Bean sagt, was sie braucht | Werkzeuge leiten Reihenfolge und Prüfungen ab | Spring Boot: Starter |
| **6** | Fachregeln kennen weder Oberfläche noch Gerät | in Millisekunden prüfbar und überall verwendbar | Spring: Unit-Tests ohne Container |
| **7** | Das Gerät nur über Anschlüsse | Speicher oder Teilen lassen sich austauschen | Spring: austauschbare Datenzugriffe |
| **8** | Das Innere einer Bean bleibt innen | Umbauten brechen weder Apps noch Prüfungen | Vaadin: Composite, Page Object |
| **9** | Allgemein wird, was zwei Apps brauchen | sonst passt das Framework nur zu einer App | Kursnotizen, S. 36 |
| **10** | Namen zuerst nach der Web-Plattform, dann nach Apple; Bedienung nach Apple | vertraut, leichter Weg zu nativ | HTML, DOM, Human Interface Guidelines |
| **11** | Geladen wird nur, was gebraucht wird | schlanke Apps, weniger mögliche Fehlerquellen | Spring Boot: nur genannte Starter |
| **12** | Gleicher Name, gleiche Aufgabe: die nächste Bean gilt | anpassen, ohne etwas umzubauen | Spring: Beans überschreiben |
| **13** | Der Katalog zeigt immer den wahren Stand | alle arbeiten mit derselben Auskunft | Vorgabe des Nutzers |
| **14** | Usability gehört dem Framework | jede App ist gut bedienbar, Verbesserungen kommen allen zugute | Vorgabe des Nutzers |
| **15** | Aussehen und Sprache sind austauschbar, Größen und Bedienung nicht | viele Stile und Sprachen, ohne Beans zu ändern | Java Swing: Look and Feel; `messages.properties` |
| **16** | Zuerst auf dem Gerät, dann abgleichen | die App arbeitet immer, auch ohne Netz | Vorgabe des Nutzers |
| **17** | Nichts scheitert still | Fehler werden sichtbar, Daten bleiben erhalten | Spring Boot: Logging, Fehleranalyse beim Start |
| **18** | Weitreichendes erst vorschlagen, dann tun | der Benutzer behält die Kontrolle | Vorgabe des Nutzers zum Agenten |

## 4. Architektur

### 4.1 Wer darf wen benutzen

| | App | Ablauf | Beans | Anschlüsse | Grundlage |
|---|---|---|---|---|---|
| **App** | – | ja | nur Einstellungen über den Ablauf, eigene Inhalte | nein | Hilfen für Text und Datum |
| **Ablauf** | fragt über die Beschreibung | – | ja, über ihre Schnittstelle | ja | ja |
| **Beans** | nein | nein, sie melden Ereignisse | ja, wenn im Steckbrief genannt, ohne Ring | ja, wenn genannt | ja |
| **Anschlüsse** | nein | nein | nein | nein | ja |
| **Grundlage** | nein | nein | nein | nein | – |

Die **Grundlage** ist keine eigene Schicht, sondern der Werkzeugkasten darunter: Symbole, HTML sicher setzen, Kalenderrechnung, Farben und Abstände. Sie ist klein und ändert sich selten, denn jede Änderung an ihr löst einen vollen Prüflauf aus.

Ob sich der Code an diese Tabelle hält, prüft ein Werkzeug bei jeder Änderung (15.10).

### 4.2 Wohin gehört mein Code?

```mermaid
flowchart TD
  S(["Neuer Code"]) --> Q1{{"Spricht er mit<br/>dem Gerät?"}}
  Q1 -- ja --> P["Anschluss"]
  Q1 -- nein --> Q2{{"Rechnet oder entscheidet er<br/>etwas Fachliches?"}}
  Q2 -- ja --> R["Fachregel der App<br/>rules.js"]
  Q2 -- nein --> Q3{{"Ist etwas zu sehen<br/>oder zu bedienen?"}}
  Q3 -- nein --> F["Ablauf"]
  Q3 -- ja --> Q4{{"Brauchen es zwei Apps,<br/>oder ist es allgemeine Bedienung?"}}
  Q4 -- ja --> B["Bean"]
  Q4 -- nein --> V["Eigene Ansicht<br/>in der App"]
```

### 4.3 Zwei Beispiele

- **‚Quartier wie am Vortag‘** ist eine Fachregel des Reiselogbuchs. Sie rechnet aus zwei Tagen ein Quartier aus und weiß nichts vom Bildschirm.
- **‚Tausenderpunkt beim Tippen‘** ist allgemeine Bedienung und gehört in die Bean `decimal`. Die App sagt nur: Einheit €, zwei Nachkommastellen.

## 5. Schicht 1: die App (Nucleus)

Der **Nucleus** ist der schlanke Kern jeder App und ihr oberstes Steuerelement: Er beschreibt und entscheidet, ausgeführt wird im Ablauf. Der Normalfall wird beschrieben, programmiert wird nur das Besondere der App.

### 5.1 Dateien einer App

```
Packliste/
  index.html         nur Rahmen: Notansicht (16.7), lädt Paket, Texte, rules.js und app.js
  app.js             Beschreibung der App
  rules.js           Fachregeln, reine Funktionen
  rules.cases.json   Prüffälle der Fachregeln: Eingabe und erwartetes Ergebnis
  texts/de.json      alle sichtbaren Texte, je Sprache eine Datei
  texts/en.json
  manifest.json      Name und Symbol auf dem Home-Bildschirm
  sw.js              Offline-Betrieb, 5 Zeilen
  lib/               Paket aus AppDesign: nur die nötigen Beans und Stile, vom Werkzeug gebaut
  tests/             Prüfungen der App
  README.md          Einstieg mit verwendeten Versionen
  PROMPT.md          Funktionsbeschreibung, dazu jede bewusste Abweichung vom Üblichen
  CLAUDE.md          Hinweise für Claude: was zuerst zu lesen ist
  CHANGELOG.md, BACKLOG.md
```

### 5.2 Die Beschreibung

Ein vollständiges Beispiel für die Packliste:

```js app.js
const app = AD.createApplication({
  id: 'packliste', version: '1.0.0', requires: '6.0.0',
  languages: ['de', 'en'],
  appearance: { form: ['round', 'soft'], color: ['apple', 'slate'] },

  // nur diese Beans kommen in die App, dazu automatisch alles, was sie brauchen
  uses: ['application', 'storage', 'sidebarlist', 'navigationbar', 'searchfield', 'commands', 'swipeactions', 'scrollanchor',
    'textview', 'decimal', 'validation', 'autosave', 'recentlydeleted', 'backup'],

  model: {
    entry: 'trip', format: 1,
    fields: {
      title: { type: 'text', required: true },
      days: { type: 'decimal', maximumFractionDigits: 0, value: 7 },
    },
    items: {
      entry: 'item', check: rules.check,
      fields: {
        title: { type: 'text', required: true },
        perDay: { type: 'decimal' },
        max: { type: 'decimal', maximumFractionDigits: 0 },
        packed: { type: 'toggle' },
      },
    },
  },

  list: { detail: (trip, { text }) => { const p = rules.progress(trip.items); return text('trip.progress', { done: p.done, n: p.all }); } },

  detail: {
    sections: (trip, { text, language }) => [{
      items: rules.sorted(trip.items, language),
      row: item => ({ title: item.title, value: text('item.count', { n: rules.quantity(item, trip.days) }), checked: item.packed }),
    }],
  },

  commands: [
    { id: 'trip.unpack', icon: 'rotate-ccw', execute: (trip, app) => app.data.update(trip, t => t.items.forEach(x => { x.packed = false; })) },
  ],
});

app.launch();
```

**Texte stehen nie in der Beschreibung.** Ihr Schlüssel ergibt sich von selbst: Das Feld `days` von `trip` heißt laut `trip.days` in `texts/de.json` ‚Reisetage‘ (9.2).

**Mit den genannten Beans ohne weiteren Code dabei:** Liste mit Suche, Fenster zum Anlegen und Bearbeiten mit Pflichtfeldern, automatisches Speichern, Löschen mit ‚Zuletzt gelöscht‘, Backup und Abgleich, Stile, hell und dunkel, große Schrift, Deutsch und Englisch, Offline-Betrieb.

| Teil | Inhalt | Pflicht |
|---|---|---|
| `id`, `version`, `requires` | Kennung und Version der App, benötigte Fassung von AppDesign | ja |
| `uses` | die Beans, die die App braucht, sonst nichts (14.3) | ja |
| `model` | Version des Datenformats, Felder mit Art, Vorgabe und Pflicht, Prüfung über mehrere Felder (11.5) | ja |
| `languages` | angebotene Sprachen (9) | nein, sonst Deutsch und Englisch |
| `appearance` | angebotene Formen und Farben, die erste ist die Vorgabe (8.4) | nein |
| `list` | was in einer Zeile der Liste steht, Sortierung, Abschnitte | nein |
| `detail` | Abschnitte des Inhalts | nein |
| `commands` | Befehle, die AppDesign nicht mitbringt. Tun sie etwas Übliches wie Löschen, nennen sie nur dessen Rolle (9.7). `available` nennt den Grund, wenn einer gerade nicht geht (8.15) | nein |
| `output` | Inhalt von Vorschau und PDF | nein |
| `beans` | abweichende Einstellungen einzelner Beans | nein |

### 5.3 Fachregeln

```js rules.js
// rules.js – Fachregeln der Packliste: reine Funktionen, kein Browser, kein AppDesign
const rules = {
  // Stückzahl: fest oder je Tag, höchstens max
  quantity: (item, days) => item.perDay ? Math.min(item.max ?? Infinity, Math.ceil(item.perDay * days)) : item.count ?? 1,
  // Fortschritt für die Liste: ‚3 von 12 gepackt‘
  progress: items => { const done = items.filter(x => x.packed).length; return { done, all: items.length, complete: items.length > 0 && done === items.length }; },
  // Prüfung über zwei Felder: nennt das Feld und den Schlüssel des Texts
  check: item => item.max != null && item.max < (item.perDay ?? 0) ? [{ field: 'max', text: 'item.max.low' }] : [],
  // Offene zuerst, darin nach Bezeichnung
  sorted: (items, language) => [...items].sort((a, b) => Boolean(a.packed) - Boolean(b.packed) || a.title.localeCompare(b.title, language)),
};
```

Die Prüffälle stehen als Daten daneben. Damit sind sie in jeder Sprache verwendbar, auch in einer späteren nativen App:

```json rules.cases.json
[
  { "rule": "quantity", "args": [{ "perDay": 1, "max": 7 }, 10], "expect": 7 },
  { "rule": "quantity", "args": [{ "perDay": 0.5 }, 5], "expect": 3 },
  { "rule": "quantity", "args": [{}, 5], "expect": 1 },
  { "rule": "progress", "args": [[{ "packed": true }, {}]], "expect": { "done": 1, "all": 2, "complete": false } },
  { "rule": "progress", "args": [[]], "expect": { "done": 0, "all": 0, "complete": false } },
  { "rule": "check", "args": [{ "perDay": 2, "max": 1 }], "expect": [{ "field": "max", "text": "item.max.low" }] },
  { "rule": "check", "args": [{ "perDay": 1, "max": 7 }], "expect": [] }
]
```

### 5.4 Was im Nucleus verboten ist

`document`, `window`, `localStorage`, `navigator`, sichtbare Texte, eigenes Speichern, eigenes Neuzeichnen. Fachregeln laufen in der Prüfung in einer leeren Umgebung ohne diese Namen. Wer sie trotzdem benutzt, bekommt sofort einen Fehler (15.4).

### 5.5 Wenn eine App mehr braucht

Immer in dieser Reihenfolge:

1. **Einstellen:** Die Bean kann es schon, `beans` setzt einen anderen Wert.
2. **Eigene Ansicht:** `detail` liefert für einen Abschnitt eigenes HTML.
3. **Gleicher Name:** Die App meldet eine eigene Bean mit dem Namen der vorhandenen an und ersetzt oder erweitert sie (12.4).
4. **Andocken:** Eine zweite App braucht es auch, dann wird es eine Bean in AppDesign.

Weicht eine App bewusst vom Üblichen ab, steht das mit Grund und Datum in ihrer Funktionsbeschreibung. Die Prüfung kennt genau diese Ausnahme und keine andere.

### 5.6 Einstellungen: was gilt

Für jede Einstellung gibt es vier Ebenen. Die speziellere gewinnt:

| Ebene | Beispiel | Wo gespeichert |
|---|---|---|
| **1. AppDesign** | ‚Zuletzt gelöscht‘ bewahrt 30 Tage auf | Steckbrief der Bean |
| **2. App** | in dieser App 90 Tage | Beschreibung |
| **3. Benutzer** | eigene Smiley-Leiste | in den Daten, gilt auf allen seinen Geräten |
| **4. Dieses Gerät** | Stil, Sprache, hell oder dunkel | nur auf dem Gerät, nicht im Abgleich |

```js settings.js
// Einstellungen: Es gilt die letzte Ebene, die etwas sagt. AppDesign gibt vor, das Gerät hat das letzte Wort
const LEVELS = ['appdesign', 'app', 'user', 'device'];
function createSettings(values) {
  const origin = key => LEVELS.findLast(level => values[level]?.[key] !== undefined);
  return { get: key => values[origin(key)]?.[key], origin };
}
```

- **‚Automatisch‘** heißt: Das Gerät entscheidet, zum Beispiel bei Sprache und Darstellung.
- **`origin`** sagt, woher ein Wert kommt. Das erspart langes Suchen, wenn sich etwas unerwartet verhält.
- Ein unbekannter Name in der Beschreibung ist ein Fehler beim Start, mit Vorschlag.

## 6. Schicht 2: der Ablauf

Der Ablauf ist die gemeinsame Verdrahtung, die keine App selbst schreibt.

### 6.1 Aufgaben

| Aufgabe | Was geschieht |
|---|---|
| Starten | Beschreibung prüfen, Teile verbinden, Daten laden, Ansicht zeigen |
| Daten halten | ein einziger Stand im Speicher der Seite, alle lesen denselben |
| Speichern | nach jeder Änderung, beim Verlassen der App und beim Schließen eines Fensters |
| Neu zeichnen | nur die betroffenen Ansichten, einmal je Änderung |
| Navigieren | Liste, Inhalt, Zurück, Drehen |
| Befehle ausführen | eigene der App und mitgebrachte (Anlegen, Bearbeiten, Löschen, Suchen, Backup) |
| Zeitgesteuertes | eine Uhr für alles, was zu einer bestimmten Zeit geschieht (siehe unten) |
| Fehler melden | verständlich für den Benutzer, genau für den Entwickler |

**Zeitgesteuertes** wie die Erinnerung ans Backup, der Ablauf von ‚Zuletzt gelöscht‘, automatisches Speichern und der Tageswechsel meldet jede Bean beim Ablauf an. Nur er stellt die Uhr. Jede Aufgabe läuft höchstens einmal zur Zeit. War die App im Hintergrund, holt er Versäumtes bei der Rückkehr einmal nach, nicht mehrfach.

### 6.2 Start

```mermaid
sequenceDiagram
  autonumber
  participant H as index.html
  participant A as app.js
  participant F as Ablauf
  participant C as Container
  participant S as Anschluss Speicher
  participant B as Beans
  H->>A: laden
  A->>F: createApplication(Beschreibung)
  F->>F: Beschreibung prüfen
  A->>F: launch()
  F->>C: Teile verbinden
  C->>C: Reihenfolge bestimmen, Ringe melden
  C->>B: anlegen mit Vorgaben und Einstellungen
  F->>S: read()
  S-->>F: Einträge
  F->>F: Format prüfen, bei Bedarf anheben
  F->>B: erste Ansicht zeichnen
```

Eine falsche Beschreibung fällt in Schritt 3 auf, mit Klartext: ‚trip.days: Art ‚decimall‘ gibt es nicht, gemeint ist ‚decimal‘?‘

Scheitert der Start aus einem anderen Grund, erscheint die Notansicht (16.7).

### 6.3 Eine Änderung

Daten fließen immer im selben Kreis. Niemand ändert etwas an dieser Kette vorbei.

```mermaid
sequenceDiagram
  autonumber
  actor N as Benutzer
  participant B as Bean
  participant F as Ablauf
  participant A as App
  participant S as Anschluss Speicher
  N->>B: tippt auf ‚Gepackt‘
  B-->>F: Ereignis change
  F->>A: Befehl oder Regel aufrufen
  A-->>F: geänderte Daten
  F->>S: write(Änderungen)
  F->>B: betroffene Ansichten neu zeichnen
  B-->>N: neuer Stand sichtbar
```

**Neu zeichnen, ohne zu stören:**
- Ein Feld mit Fokus und der Rollbereich bleiben **dieselben Elemente**. Würden sie ersetzt, ginge am iPhone die Tastatur zu, und alles spränge.
- Der oberste sichtbare Eintrag bleibt an seiner Stelle.
- Solange ein Fenster offen ist, bewegt sich nichts dahinter.

### 6.4 Ein Fenster zum Erfassen

```mermaid
stateDiagram-v2
  [*] --> Offen: Befehl Bearbeiten
  Offen --> Geändert: Eingabe
  Geändert --> Geändert: alle 10 s gespeichert
  Geändert --> Prüfen: Häkchen
  Offen --> Zu: x oder Häkchen
  Prüfen --> Geändert: Angabe fehlt, Meldung am Feld
  Prüfen --> Zu: gespeichert
  Geändert --> Nachfrage: x
  Nachfrage --> Geändert: weiter bearbeiten
  Nachfrage --> Zu: verwerfen, Stand vom Öffnen
  Zu --> [*]
```

Das Verhalten liefern die Beans `presentation`, `autosave` und `validation`. Der Ablauf stellt sie aus der Feldliste zusammen.

### 6.5 Der Container

Der Container verbindet Beans und Anschlüsse. Er kennt nur ihre Steckbriefe:

```js container.js
// Der Container verbindet Beans und Anschlüsse. Er kennt nur Steckbriefe, nicht den Inhalt.
// Mehrere Beans dürfen gleich heißen: Es gilt die nächste, erst Entwurf, dann App, dann AppDesign.
const SOURCES = ['appdesign', 'app', 'draft'], SCOPES = ['app', 'use'];
function createContainer() {
  const parts = new Map(), ready = new Map(), appBeans = [];
  let settings = {};
  const define = (id, part, source = 'appdesign') => {
    const same = parts.get(id) || {};
    if (same[source]) throw new Error(`‚${id}‘ gibt es in ‚${source}‘ schon`);
    if (!part.extends && !SCOPES.includes(part.scope)) throw new Error(`‚${id}‘: scope fehlt, ‚app‘ oder ‚use‘`);
    parts.set(id, { ...same, [source]: { requires: [], optional: [], defaults: {}, extends: false, ...part } });
  };
  // Alle Beans mit diesem Namen, die nächste zuerst; ohne extends endet die Reihe bei ihr
  const chain = id => {
    const all = SOURCES.filter(s => parts.get(id)?.[s]).reverse().map(s => parts.get(id)[s]);
    const end = all.findIndex(p => !p.extends);
    return all.slice(0, end + 1);
  };
  // Was eine Bean braucht, dazu das Mitbenutzte, sofern die App es hat
  const needs = p => [...p.requires, ...p.optional.filter(id => parts.has(id))];
  const once = id => chain(id).at(-1).scope === 'app';
  // Reihenfolge nach Abhängigkeiten; meldet fehlende Beans und Ringe mit ihrem Weg
  const order = () => {
    const done = [], path = [];
    const visit = id => {
      if (done.includes(id)) return;
      if (path.includes(id)) throw new Error(`Ring: ${[...path.slice(path.indexOf(id)), id].join(' → ')}`);
      if (!parts.has(id)) throw new Error(`‚${path.at(-1)}‘ braucht ‚${id}‘, das gibt es nicht`);
      path.push(id); chain(id).flatMap(needs).forEach(visit); path.pop(); done.push(id);
    };
    [...parts.keys()].forEach(visit);
    return done;
  };
  // Legt eine Bean an. Was es einmal gibt, bekommt sie fertig, alles andere als Funktion zum Anlegen
  const build = (id, options, group) => {
    const make = ([part, ...rest]) => {
      const use = Object.fromEntries(needs(part).map(r => [r, once(r) ? ready.get(r) : o => build(r, o, group)]));
      if (part.extends) use.original = make(rest);                                 // die Bean, auf der sie aufbaut
      return part.create(use, { ...part.defaults, ...settings[id], ...options });
    };
    const bean = make(chain(id));
    group?.push(bean);
    return bean;
  };
  const end = group => { while (group.length) group.pop().disconnect?.(); };       // zuletzt angelegt, zuerst beendet
  const start = (values = {}) => {
    settings = values;
    for (const id of order().filter(once)) { const bean = build(id); appBeans.push(bean); ready.set(id, bean); }
  };
  // Eine Ansicht oder ein Fenster: legt seine Beans an und beendet beim Schließen alle zusammen
  const open = () => {
    const group = [];
    const create = (id, options) => { if (once(id)) throw new Error(`‚${id}‘ gibt es nur einmal`); return build(id, options, group); };
    return { create, close: () => end(group) };
  };
  return { define, order, start, open, get: id => ready.get(id), stop: () => end(appBeans) };
}
```

- `define` meldet eine Bean an und nennt ihre Herkunft: AppDesign, App oder Entwurf.
- **Gleiche Namen sind erlaubt.** Es gilt die nächste: Entwurf vor App vor AppDesign (12.4).
- `extends` baut auf der vorhandenen Bean auf, sie steht als `original` bereit.
- Nur zweimal derselbe Name aus derselben Herkunft ist ein Fehler, denn dann wäre unklar, welche gilt.
- `order` findet Ringe und nennt ihren Weg, z. B. ‚Ring: a → b → c → a‘.
- `create` bekommt nur die Teile, die im Steckbrief stehen. Heimliche Abhängigkeiten gibt es nicht.
- `optional` nennt Beans, die nur mitbenutzt werden, wenn die App sie hat. Fehlt eine, ist sie `undefined`.

**Wie oft es eine Bean gibt,** sagt `scope` im Steckbrief:

| `scope` | Es gibt sie | Beispiele | Andere Beans bekommen |
|---|---|---|---|
| `app` | einmal je App | `presentation`, `appearance`, Speicher | die fertige Bean |
| `use` | je Verwendung neu | `decimal`, `textview`, `sheet` | eine Funktion, die eine neue anlegt |

- **Faustregel:** Was sich zwischen zwei Stellen unterscheiden kann, etwa der Wert eines Felds, gehört in eine Bean mit `use`.
- **Ein Fenster oder eine Ansicht** legt seine Beans über `open()` an. `close()` beendet sie alle, die zuletzt angelegte zuerst.
- **Legt eine Bean mit `app` kurzlebige Beans an,** beendet sie diese selbst.

### 6.6 Fehler

| Fall | Für den Benutzer | Für den Entwickler |
|---|---|---|
| Speichern scheitert | Änderung bleibt sichtbar, Hinweis ‚Noch nicht gespeichert‘ mit ‚Erneut versuchen‘ und ‚Backup erstellen‘ (6.9) | Ereignis `error` mit Ursache |
| Daten nicht lesbar | Lesbares bleibt sichtbar, Kopie wird beiseitegelegt | Text unter `<app>.unreadable` |
| Fehler beim Start | Notansicht (16.7) | Art und Stelle im Protokoll |
| Falsche Beschreibung | App startet nicht, fällt schon in der Prüfung auf | Klartext mit Feld und Vorschlag |
| Unerwarteter Fehler | übrige Bedienung läuft weiter | Eintrag im Fehlerprotokoll (16.2) |

### 6.7 Navigation

Jede Ansicht hat eine Adresse, auch in einer App ohne Server:

| Adresse | Zeigt |
|---|---|
| `#/` | die Liste |
| `#/trip/k3f9` | einen Eintrag |
| `#/trip/k3f9/item/2` | einen Untereintrag, Fenster offen |
| `#/deleted` | ‚Zuletzt gelöscht‘ |

- **Lädt die App sich selbst neu,** zum Beispiel für eine neue Version, merkt sie sich vorher Ansicht und Stelle und öffnet genau dort wieder.
- **Jedes andere Laden ist ein Start:** in schmaler Anordnung mit der Liste, in breiter mit dem aktuellen Eintrag. Safari verrät nicht, ob der Benutzer die App neu geöffnet oder das Gerät sie im Hintergrund beendet hat.
- **Rückkehr aus dem Hintergrund** ändert nichts.
- **Ein Link** führt direkt auf einen Eintrag. Gibt es ihn nicht mehr, erscheint die Liste mit einem Hinweis.
- **Ungesicherte Eingaben:** Vor jedem Wechsel fragt der Ablauf offene Fenster. Erst wenn sie zustimmen, geht es weiter. Die Vorlage dafür ist `BeforeLeaveEvent` in Vaadin.
- **Zurück** geht mit der Geste, der Schaltfläche und der Tastatur denselben Weg.
- In der Adresse stehen nur Kennungen, nie Inhalte.

### 6.8 Längere Vorgänge

Was länger als eine Sekunde dauert, läuft als Vorgang: ein großes Backup laden, mit einem Server abgleichen, viele Dateien ordnen.

```js task.js
// Längerer Vorgang: Fortschritt, Abbrechen und Wiederholen. Jeder Schritt darf mehrfach laufen, ohne doppelt zu wirken
async function runTask(steps, { signal, onProgress = () => {}, retries = 2, pause = n => new Promise(r => setTimeout(r, 1000 * 2 ** n)) } = {}) {
  for (const [i, step] of steps.entries()) {
    for (let attempt = 0; ; attempt++) {
      signal?.throwIfAborted();
      try { await step(signal); break; }
      catch (error) { if (signal?.aborted || attempt >= retries) throw error; await pause(attempt); }
    }
    onProgress({ done: i + 1, all: steps.length });
  }
}
```

| Dauer | Der Benutzer sieht |
|---|---|
| bis 1 Sekunde | nichts, nur das Ergebnis |
| bis 10 Sekunden | einen Kreis an der Schaltfläche |
| länger | Fortschritt mit Zahl (‚12 von 40‘) und ‚Abbrechen‘ |

Abbrechen hält nach dem laufenden Schritt an. Weil ein Schritt wiederholt werden kann, muss zweimaliges Ausführen dasselbe Ergebnis haben wie einmaliges.

### 6.9 Der feste Weg jedes Befehls

Löschen, duplizieren, ‚Alles auspacken‘: Jeder Befehl geht denselben Weg. Eine App kann keinen Schritt vergessen oder überspringen.

1. **Erlaubt und möglich?** Sonst nennt die App den Grund (8.15).
2. **Nachfragen,** nur wenn etwas endgültig verloren ginge.
3. **Ausführen und prüfen.** Stimmt danach etwas nicht, gilt wieder der Stand von vorher.
4. **Speichern.**
5. **Melden,** erst wenn wirklich gespeichert ist.

```js command.js
// Der feste Weg jedes Befehls. Was gefragt, gezeichnet, gespeichert und gemeldet wird, stellt der Ablauf bereit (flow)
async function runCommand(command, entry, flow) {
  if (!flow.allowed(command)) return flow.tell(command, 'right');
  const reason = command.available?.(entry);
  if (reason) return flow.tell(command, reason);
  if (command.final && !await flow.confirm(command)) return 'cancelled';           // nur, wenn etwas endgültig weg wäre
  const before = structuredClone(entry);
  try {
    await command.execute(entry);
    const errors = flow.check(entry);
    if (errors.length) throw Object.assign(new Error('check'), { errors });
  } catch (error) {                                                                // nichts halb Geändertes bleibt stehen
    for (const key of Object.keys(entry)) delete entry[key];
    Object.assign(entry, before);
    flow.draw(entry);
    return flow.fail(command, error);
  }
  flow.draw(entry);
  if (!await flow.save(entry)) return flow.unsaved(command);                       // Änderung bleibt sichtbar, Hinweis bleibt bis gespeichert ist
  return flow.report(command);
}
```

- **Scheitert das Speichern,** geht nichts verloren: Die Änderung bleibt sichtbar, und der Hinweis ‚Noch nicht gespeichert‘ bleibt stehen, bis es gelungen ist.
- **`final`** ergibt sich bei gemeinsamen Aktionen aus der Rolle (9.7), z. B. bei ‚Endgültig löschen‘.
- **Kein Aspekt (AOP):** Der Weg steht an einer Stelle im Ablauf und ist dort zu lesen.

## 7. Schicht 3: die Beans

### 7.1 Was eine Bean ist

Eine Bean ist ein in sich geschlossener Baustein mit fester Schnittstelle. Wer sie benutzt, muss ihr Inneres nicht kennen und nicht prüfen.

| Java | AD-Bean |
|---|---|
| Klasse mit privaten Feldern | Fabrik-Funktion `AD.create<Name>(…)`, innerer Zustand unsichtbar |
| Getter und Setter | Eigenschaften, z. B. `field.value` |
| Methoden | Methoden, z. B. `list.refresh()` |
| Listener | `on('change', …)`, gibt die Abmeldung zurück |
| `@Autowired` | `requires` im Steckbrief |
| `@ConditionalOnMissingBean` | eine Bean der App mit gleichem Namen geht vor |
| Maven-Artefakt mit Version | feste Fassung `releases/X.Y.Z/` |

Alles, was zu einer Bean gehört, trägt ihren Namen: Ordner, Fabrik-Funktion und CSS-Präfix `.ad-<name>`.

### 7.2 Ordner einer Bean

```
beans/decimal/
  bean.json      Steckbrief
  bean.js        Code
  bean.css       Aussehen, nur unter .ad-decimal
  handle.mjs     Prüf-Griff: fachliche Schritte für Prüfungen
  test.mjs       Prüfungen der Bean
  catalog.js     Vorführung im Bean-Katalog
```

Texte der Bean stehen wie bei einer App in Deutsch und Englisch in `texts/` (9.2).

### 7.3 Steckbrief

```json bean.json
{
  "id": "decimal",
  "title": "Zahlenfeld",
  "area": "Eingabe",
  "summary": "Ein Feld für Beträge und andere Zahlen mit Komma.",
  "since": "5.19.0",
  "scope": "use",
  "requires": [],
  "optional": [],
  "ports": [],
  "settings": {
    "maximumFractionDigits": { "default": 2, "text": "Höchstzahl der Nachkommastellen" },
    "usesGroupingSeparator": { "default": true, "text": "Tausenderpunkte" },
    "unit": { "default": "", "text": "Einheit rechts daneben, z. B. €" },
    "value": { "default": null, "text": "Die Zahl oder null" }
  },
  "methods": { "string(number)": "Text wie nach dem Verlassen, ohne Einheit" },
  "events": { "change": "bei jeder gültigen Eingabe, { value }" },
  "rules": [
    "Betrag rechtsbündig, Tausenderpunkt schon beim Tippen",
    "Beim Antippen steht der Cursor am Ende, im aktiven Feld an der angetippten Stelle"
  ],
  "sources": [
    { "title": "HIG – Text fields", "url": "https://developer.apple.com/design/human-interface-guidelines/text-fields",
      "checked": "2026-10-09", "text": "Passende Tastatur je Inhalt, Text zum Leeren mit einem Tipp" }
  ],
  "deviations": [
    { "text": "Cursor steht beim Antippen am Ende, bei Apple an der angetippten Stelle", "why": "Man schreibt am Ende weiter", "decided": "2026-11-08" }
  ]
}
```

| Feld | Bedeutung |
|---|---|
| `id`, `title`, `area` | Kennung, Name und Bereich im Katalog |
| `summary` | ein Satz, was die Bean tut |
| `since` | erste Version von AppDesign mit dieser Bean |
| `scope` | wie oft es sie gibt: `app` oder `use` (6.5), Pflicht |
| `requires` | andere Beans, die sie braucht |
| `optional` | Beans, die sie mitbenutzt, wenn die App sie hat; das Paket holt sie nicht von selbst dazu |
| `ports` | Anschlüsse, die sie benutzt |
| `settings` | Eigenschaften mit Vorgabe und Beschreibung, bei fester Auswahl dazu `values` mit den erlaubten Werten. `required` heißt Pflicht, `defaultCode` eine Vorgabe, die erst im Code entsteht |
| `readOnly` | Eigenschaften, die man nur lesen kann |
| `methods`, `events` | übrige Schnittstelle |
| `rules` | was sie zusichert, mit Regelnummer, falls es eine gibt; jede Zeile mit einer Prüfung in `test.mjs`. Eine Regel mit Nummer ist ein Objekt aus `id`, `title`, `text` und `check`; steht ihr Wortlaut bei einer anderen Bean oder in der Grundlage, nennt `see` den Ort |
| `notes` | Erfahrungen und Begründungen, die zu keiner Zusicherung gehören |
| `sources` | Vorbilder und Quellen mit Link, eigener Zusammenfassung und Datum der letzten Prüfung (13.4) |
| `deviations` | wo sie bewusst vom Vorbild abweicht, warum und seit wann |
| `deprecated` | an der Bean oder an einer Einstellung: seit wann veraltet, warum und was sie ersetzt |

Der Steckbrief ist die **einzige** Quelle. Bean-Liste, erlaubte Namen und die Tabellen im Katalog entstehen daraus. Auch die Regeln stehen hier: Wer eine Bean ändert, sieht sofort, was sie zusichert.

### 7.4 Lebenslauf

```mermaid
stateDiagram-v2
  [*] --> Angemeldet: define
  Angemeldet --> Angelegt: create mit Einstellungen
  Angelegt --> Aktiv: erstes Zeichnen
  Aktiv --> Aktiv: refresh, Ereignisse
  Aktiv --> Beendet: disconnect
  Beendet --> [*]
```

Eine beendete Bean hat alle Ereignisse abgemeldet, alle Zeitgeber gestoppt und ihre Elemente freigegeben.

### 7.5 Regeln für gute Beans

1. **Eine Aufgabe.** Gleiche Aufgabe in anderer Form ist eine Einstellung, eine andere Aufgabe ist eine eigene Bean.
2. **Kleine Schnittstelle.** Im Zweifel weglassen. Hinzufügen ist leicht, Wegnehmen bricht Apps.
3. **Vorgaben, die ohne Einstellung funktionieren.**
4. **Zusammensetzen statt erweitern.** Eine neue Bean benutzt andere, gibt deren Inneres aber nicht weiter.
5. **Ereignisse nach oben, Aufrufe nach unten.** Eine Bean ruft nie den Ablauf oder die App.
6. **Maße, Schwellen und Bedienungshilfen gehören der Bean,** nicht der App.

### 7.6 Aussehen

- Abstände und Größen kommen aus der Basis, Farben, Rundungen, Schriftart und Schatten aus dem gewählten Stil (8.3). In einer Bean stehen dafür nur Variablen, nie feste Werte.
- Alles andere steht im `bean.css` der Bean und beginnt mit `.ad-<name>`. Eine Prüfung überwacht das.

### 7.7 Keine Ringe

Beans benutzen einander nur in eine Richtung. Das Werkzeug lehnt einen Ring ab und nennt seinen Weg. Entsteht beim Bauen einer, hilft fast immer einer dieser Wege:

| Ursache | Lösung |
|---|---|
| Zwei Beans fragen einander nach ihrem Zustand | eine meldet ein Ereignis, die andere hört zu |
| Mehrere Beans streiten um dieselbe Berührung | sie melden ihre Gesten bei `gesture` in der Grundlage an, dort wird entschieden. Vorbild ist Apples `UIGestureRecognizer` |
| Zwei Beans teilen Code | er kommt in die Grundlage oder in eine dritte Bean |
| Eine Bean legt eine andere an, die sie selbst braucht | die zweite meldet sich bei der ersten als Art an |

### 7.8 Namen

**Alle Namen im Code sind englisch. Alles, was man liest, ist deutsch,** also Kommentare, Dokumente und Prüfmeldungen. Sichtbare Texte der App stehen in den Textdateien (9).

**Woher ein Name kommt,** in dieser Reihenfolge:

1. **Web-Plattform** (HTML, DOM, CSS), z. B. `value`, `hidden`, `change`
2. **Apple** (UIKit, SwiftUI, Human Interface Guidelines), z. B. `swipeactions`, `splitview`, `dismiss`
3. **Selbst gewählt** nur ohne Vorbild, dann nach der Aufgabe, nie nach Geste oder Technik

| Was | Regel | Beispiel |
|---|---|---|
| **Bean** und ihr Ordner | klein und zusammen, ohne Nummer | `searchfield`, `beans/searchfield/` |
| **Fabrik-Funktion** | `create` und der Name | `AD.createSearchfield(…)` |
| **Eigenschaft, Methode** | erster Buchstabe klein, weitere Wörter groß; ja oder nein ohne `is` | `minimumDate`, `scrollToResult()`, `open` |
| **Ereignis** | was geschehen ist oder geschieht | `change`, `select`, `dismiss` |
| **CSS-Klasse** | `ad-`, Name der Bean, Teil | `.ad-searchfield-clear` |
| **Rolle** einer Aktion | Bedeutung, nicht das Wort auf der Schaltfläche (9.7) | `delete`, `share` |
| **Anschluss** | die Aufgabe | `storage`, `sync` |
| **Schlüssel** in Texten und Daten | englisch, Punkte trennen Ebenen | `trip.progress` |
| **Ordner** | englisch, klein (14.1) | `tools/`, `catalog/`, `releases/` |
| **Code-Dateien und Werkzeuge** | englisch, Wörter mit Bindestrich | `create-app.mjs` |
| **Dokumente zum Lesen** | dürfen deutsch heißen; Datei, Titel und PDF tragen denselben Namen | `Designmodell.md`, `UEBERGABE.md` |

**Was fest bleibt:**
- **Eine Kennung wird nie für etwas anderes verwendet.** Gleiche Aufgabe in anderer Form ist eine Eigenschaft, eine andere Aufgabe eine eigene Bean (12.4).
- **Gespeicherte Namen** in Daten und Backups werden nie umbenannt, sonst findet eine App ihre Daten nicht mehr.
- **Alte Versionen** werden nie geändert. In ihnen stehen weiter die früheren deutschen Ordnernamen, `ZUORDNUNG.md` übersetzt sie.

Das Werkzeug prüft beim Bauen, ob Kennung, Ordner, Fabrik-Funktion und CSS-Klassen zusammenpassen. Ob ein Name gut gewählt ist, entscheidet sich beim Muster (12.2).

### 7.9 Alle Eingabefelder gleich

Jedes Eingabefeld, ob Text, Zahl, Datum oder Auswahl, hat dieselben Namen und verhält sich gleich:

| Teil | Bedeutung |
|---|---|
| `value` | der Inhalt. Leer ist immer `null`, nur ein Schalter ist nie leer (`false`) |
| `required` | Pflichtfeld |
| `disabled` | gesperrt, blass und nicht erreichbar |
| `readOnly` | nur lesen: gut lesbar, Text lässt sich auswählen |
| `error` | Fehlertext am Feld, leer bedeutet kein Fehler |
| `focus()` | setzt den Cursor in das Feld |
| `change` | meldet `{ value }`, aber nur bei einer Eingabe des Benutzers |

- **Setzt die App einen Wert, bleibt `change` still,** wie bei HTML. So lösen sich zwei Felder nie endlos gegenseitig aus.
- **Eine Prüfung für alle Feldarten** (`tests/fields.mjs`): Eine neue muss nur sie bestehen. Dann arbeiten `validation`, `autosave` und `guidedform` sofort mit ihr, ohne sie zu kennen.
- **Gespeicherte Daten** ändern sich dadurch nicht. Ein leerer Text aus älteren Daten gilt als leer.

## 8. Oberfläche und Usability

Gute Bedienung ist im Framework eingebaut, nicht Aufgabe der einzelnen App. Die App sagt, **was** etwas bedeutet, zum Beispiel ‚Pflichtfeld‘, ‚Betrag in €‘ oder ‚Löschen‘. AppDesign entscheidet, **wie** es sich bedient. Der Benutzer wählt, **wie es aussieht**.

### 8.1 Wer sorgt wofür

| Grundsatz der Bedienung | Dafür sorgt | Geprüft |
|---|---|---|
| Nichts geht verloren: automatisch speichern, Rückgängig, ‚Zuletzt gelöscht‘ | Ablauf | automatisch |
| Immer klar, was gerade passiert: Meldungen, Fehlertexte beim Feld, Fortschritt | Ablauf, Bean `validation` | automatisch |
| Alles gut zu treffen: 44 × 44 px, in Kapseln und Schaltern mindestens 28 px hoch, auch bei großer Schrift | Basis, Bean | automatisch |
| Alles gut zu lesen: Kontrast, Textgröße des Geräts | Stil, Basis | automatisch |
| Gleiches sieht gleich aus, heißt gleich und verhält sich gleich | Bean, Seitenmuster | automatisch |
| Bedienbar mit Finger, Maus, Tastatur und VoiceOver | Bean | automatisch, VoiceOver am Gerät |
| Erst fragen, dann zerstören. Was sich zurückholen lässt, fragt nicht | Ablauf, Bean `presentation` | automatisch |
| Drehen, Tastatur und Fenstergröße ändern nur die Anordnung, nie die Stelle | Bean | automatisch, Usertest am Gerät |
| Wenige Schritte bis zum Ziel | App mit dem passenden Seitenmuster | Usertest |
| Fühlt sich ruhig an: nichts springt, nichts flackert | Bean | Usertest am Gerät |

### 8.2 Seitenmuster

Eine App setzt sich aus fertigen Mustern zusammen, statt Seiten zu entwerfen. Der Ablauf baut sie aus der Beschreibung.

| Muster | Wofür | Teile |
|---|---|---|
| **Liste** | alles auf einen Blick, suchen, anlegen, löschen | `sidebarlist`, `searchfield`, `swipeactions` |
| **Inhalt** | ein Eintrag mit seinen Abschnitten | `navigationbar`, `scrollview`, `commands` |
| **Erfassen** | Fenster mit Feldern | `field`, `textview`, `decimal`, `datepicker`, `validation`, `autosave` |
| **Geführt erfassen** | dieselben Felder Schritt für Schritt | `guidedform` |
| **Zuletzt gelöscht** | wiederherstellen oder endgültig löschen | `recentlydeleted` |
| **Ausgabe** | Vorschau, HTML, PDF (8.16) | `quicklook` |
| **Einstellungen** | Stil, Darstellung, Backup | `appearance`, `backup`, `segmentedcontrol` |

Braucht eine App etwas anderes, liefert sie eine eigene Ansicht (5.5). Brauchen es zwei Apps, wird daraus ein Muster (Grundsatz 9).

### 8.3 Aussehen: Basis und Stil

Das Aussehen besteht aus einer festen Basis und einem austauschbaren **Stil**. Ein Stil hat zwei Teile, die getrennt wählbar sind: **Form** und **Farben**.

![Drei Stile derselben Schaltflächen: gleiche Größe, andere Form und Farbe](catalog/zentralkern-stile.svg)

```mermaid
flowchart TB
  B["<b>Basis</b><br/>base.css<br/>immer geladen"] --> S(["Seite"])
  F["<b>Form</b><br/>form/round.css<br/>form/soft.css …"] -- "eine davon" --> S
  C["<b>Farben</b><br/>color/apple.css<br/>color/slate.css …"] -- "eine davon" --> S
  G["<b>Gerät</b><br/>dunkel, Textgröße,<br/>Kontrast erhöhen"] -- "gilt immer" --> S
```

| Datei | Bestimmt | Austauschbar |
|---|---|---|
| **Basis** | Größen, Abstände, Anordnung, Trefferflächen, Bewegungen, Symbole, Bedienungshilfen; dazu Vorgaben für alle Stilwerte | nein |
| **Form** | Rundung von Schaltflächen, Kacheln, Menüs, Feldern und Fenstern; Schriftart, Linien, Schatten | ja |
| **Farben** | Flächen, Text, Akzent, Warnung; je hell, dunkel und mit ‚Kontrast erhöhen‘ | ja |

Drei Formen und fünf Farbkombinationen ergeben 15 Varianten aus nur acht kleinen Dateien.

**Ein Stil enthält nur Werte, nie Regeln.** Er setzt Variablen aus einer festen Liste und nennt vorne seinen Namen, damit er nur gilt, wenn er gewählt ist. Die Beispiele zeigen einen Auszug. Deshalb passt jede Bean sofort in jeden Stil, auch eine, die später dazukommt. Bei vollständigen CSS-Dateien je Stil müsste jede Änderung in jeder Datei nachgezogen werden.

```css form/soft.css
/* Form ‚leicht gerundet‘ */
:root[data-form="soft"] { --r-control: 8px; --r-card: 10px; --r-menu: 8px; --r-field: 6px; --r-sheet: 12px; }
```

```css color/slate.css
/* Farben ‚Schiefer‘: hell, dunkel und ‚Kontrast erhöhen‘ gehören immer zusammen */
:root[data-color="slate"] { --bg: #eef1f4; --card: #ffffff; --ink: #14202b; --muted: #55636f; --accent: #0b6b78; --accent-fill: #0b6b78; --accent-ink: #ffffff; }
:root[data-color="slate"].ad-appearance-dark { --bg: #000000; --card: #1d2429; --ink: #ffffff; --muted: #a9b6c0; --accent: #5cc4d3; }
@media (prefers-contrast: more) {
  :root[data-color="slate"] { --muted: #36424c; --accent: #074b55; --accent-fill: #074b55; }
  :root[data-color="slate"].ad-appearance-dark { --muted: #d3dce2; --accent: #8fe0ec; }
}
```

Für eine Bean heißt das: Im `bean.css` stehen nie feste Farben, Rundungen oder Schriften, sondern nur diese Variablen, zum Beispiel `border-radius: var(--r-control)`. Eine Prüfung überwacht das.

**Grenze:** Schriften laufen verschieden breit. Mit einer anderen Schriftart werden Schaltflächen schmaler oder breiter, und Text bricht anders um. Schriftgröße und Zeilenhöhe bleiben gleich. Es kommen nur Schriften in Frage, die auf dem Gerät vorhanden sind oder deren Lizenz die Weitergabe erlaubt.

### 8.4 Einen Stil auswählen

Die App nennt in ihrer Beschreibung, was sie anbietet. Der erste Eintrag ist die Vorgabe:

```js
appearance: { form: ['round', 'soft'], color: ['apple', 'slate'] },
```

Bietet sie mehr als einen an, erscheint in den Einstellungen die Auswahl mit einer kleinen Vorschau. Zuständig ist die Bean `appearance`. Sie kümmert sich auch um hell, dunkel und Glas.

```mermaid
flowchart LR
  A(["Benutzer wählt<br/>‚Schiefer‘"]) --> B["appearance trägt am Dokument<br/>data-color=&quot;slate&quot; ein"]
  B --> C(["neues Aussehen,<br/>sofort"])
  B --> D["Wahl merken"]
```

**Alle angebotenen Stile stehen in einer Datei,** `lib/styles.css`, und sind von Anfang an geladen. Ein Merkmal an `<html>` wählt aus, welche Form und welche Farben gelten. Beim Wechsel wird nichts nachgeladen, deshalb kann auch keine Datei fehlen:

```js appearance.js
// Teil der Bean appearance: wechselt Form und Farben im laufenden Betrieb. choices: { form: ['round', …], color: ['apple', …] }
// Alle angebotenen Stile sind schon geladen, ein Merkmal an <html> wählt aus. Deshalb kann beim Wechsel keine Datei fehlen
function createStyles({ app, choices, storage, root = document.documentElement }) {
  const select = (kind, name) => {
    if (!choices[kind]?.includes(name)) throw new Error(`appearance: ${kind} ‚${name}‘ wird nicht angeboten`);
    root.dataset[kind] = name;
    storage.setItem(`${app}.style.${kind}`, name);
  };
  return { select, get value() { return Object.fromEntries(Object.keys(choices).map(kind => [kind, root.dataset[kind]])); } };
}
```

**Beim Start** muss der gewählte Stil gelten, bevor etwas zu sehen ist. In `index.html` steht dafür:

```html head.html
<link rel="stylesheet" href="lib/base.css">
<link rel="stylesheet" href="lib/styles.css">
<script>
  // gewählten Stil eintragen, bevor etwas zu sehen ist
  for (const [kind, names] of [['form', ['round', 'soft']], ['color', ['apple', 'slate']]]) {
    const saved = localStorage.getItem(`packliste.style.${kind}`);
    document.documentElement.dataset[kind] = names.includes(saved) ? saved : names[0];
  }
</script>
```

**Warum so:** Das Merkmal steht fest, bevor der Browser das erste Bild zeichnet. Käme es erst später, würde beim Start kurz der falsche Stil aufblitzen. Wird ein gemerkter Stil nicht mehr angeboten, gilt die Vorgabe.

**Festlegungen:**
- **Offline:** `lib/styles.css` liegt im Paket der App (14.3) und im Offline-Speicher.
- **Das Gerät geht vor:** Dunkel, Textgröße und ‚Kontrast erhöhen‘ wirken in jedem Stil.
- **Bedienung bleibt gleich:** Ein Stil ändert weder Größen noch Anordnung, Wörter oder Gesten.
- **Je Gerät:** Die Wahl gilt nur für dieses Gerät.
- **Ausgabe:** Vorschau, HTML und PDF bleiben im neutralen Aussehen, weil andere sie lesen.

### 8.5 Einen Stil prüfen

Ein neuer Stil darf den Testaufwand nicht vervielfachen. Weil er nur Werte enthält, reicht eine Prüfung je Stil, unabhängig von den Apps:

| Prüfung | Wie | Dauer |
|---|---|---|
| Nur erlaubte Werte, alle Farbpaare vollständig (8.17), keine Größen, Name im Stil wie Dateiname | ohne Browser | unter 1 Sekunde |
| Kontrast: Text mindestens 4,5 : 1, große Schrift, Schaltflächen und Icons 3 : 1, mit ‚Kontrast erhöhen‘ alles 4,5 : 1 | ohne Browser, hell und dunkel | unter 1 Sekunde |
| Hauptaktion, Zerstörendes und Eingeschaltet deutlich verschieden (8.13) | ohne Browser, hell und dunkel | unter 1 Sekunde |
| Größen gleich wie in der Vorgabe, kein Text abgeschnitten | Bean-Katalog, alle Beans, mit größter Schrift | Minuten |
| Gefällt es? | Nutzer im Bean-Katalog | – |

Apps werden nur in der Vorgabe geprüft.

### 8.6 Geräte

Aus derselben Beschreibung entsteht für jede Größe die passende Anordnung. Es entscheidet der **Platz, nicht das Gerät:** Ein schmales Fenster am iPad verhält sich wie ein iPhone.

| Anordnung | Wann | Aufbau |
|---|---|---|
| **schmal** | unter 700 px breit oder unter 500 px hoch: iPhone hoch und quer, schmales Fenster | eine Seite nach der anderen |
| **breit** | iPad, Desktop | Liste und Inhalt nebeneinander |
| **breit mit Maus und Tastatur** | Desktop | wie breit, dazu Tastenkürzel und Zeigerwirkung |

Bausteine, Bedienung und Wörter sind überall gleich. Fenster stehen immer in der Mitte.

Auf iPhone und iPad stehen Einträge immer als Kacheln. Nur am Desktop darf eine App sie zusätzlich als dichte Tabelle zeigen, wenn viele Datensätze verglichen werden.

### 8.7 Vom Wunsch zur neuen Oberfläche

```mermaid
flowchart TB
  A(["Wunsch"]) --> B{{"Gibt es ein<br/>Muster oder<br/>eine Bean?"}}
  B -- ja --> C["einstellen"]
  B -- nein --> D["Bild als Muster<br/>für den Nutzer"]
  D --> E["Bean bauen, im<br/>Katalog ausprobieren"]
  C --> F["automatisch<br/>prüfen"]
  E --> F
  F --> G["Usertest nur für<br/>das sichtbar Neue"]
```

Neue Oberflächen beginnen immer mit einem Bild, nicht mit Code. Was der Nutzer einmal abgenommen hat, wird nicht noch einmal von Hand getestet.

### 8.8 Bedienungshilfen

Jede Bean bringt sie fertig mit. Die App tut nichts dafür:

| Einstellung am Gerät | Was die Beans tun |
|---|---|
| **Textgröße** (14 bis 53) | Schrift, Icons und Mindesthöhen wachsen mit, sofort und ohne Neuladen. Leisten wachsen nur bis zu einer Grenze. Bei sehr großer Schrift steht Nebeneinanderliegendes untereinander |
| **Kontrast erhöhen** | zweite Farbtabelle des Stils, jeder Text und jedes Icon mindestens 4,5 : 1 |
| **Bewegung reduzieren** | Überblenden statt Gleiten, Wachsen und Federn |
| **VoiceOver** | Name, Rolle und Zustand für jedes Element, Fokus geht mit Fenstern hin und zurück, Wichtiges wird angesagt |
| **Tastatur** | Pfeile, Tab, Eingabe und Esc überall; die Eingabetaste löst nie etwas Zerstörendes aus |

### 8.9 Rahmen, Rollen und Tastatur

Diese Bauweise ist fest. Sie ist das Ergebnis vieler Messungen am Gerät, und jede andere hat dort gezittert oder gesprungen:

1. **Die Seite rollt nie, nur der Inhalt darin.** Leisten stehen in festen Zeilen darüber und darunter.
2. **Der Rahmen ist so hoch wie der sichtbare Bereich** und endet bei offener Tastatur über ihr.
3. **Ein Feld rollt nur so weit wie nötig** über die Tastatur. Das übernimmt die Bean, nie die App.
4. **Berührungen gehören dem Browser,** bis eine Geste entschieden ist. Vorher wird nichts abgefangen.
5. **Beim Drehen** gilt eine neue Größe erst, wenn der Browser sie gemeldet hat. Oben bleibt derselbe Eintrag.
6. **Nichts Bedienbares** liegt unter Statusleiste, Aussparung oder Home-Leiste.

Die einzelnen Eigenheiten mit Messwerten stehen beim Safari-Modell (15.9).

### 8.10 Gesten und Bedienwege, die jede App mitbringt

Eine App bekommt diese Bedienung fertig. Sie nennt nur, welche Aktionen ein Eintrag hat. Alles arbeitet auf iPhone und iPad gleich. Keine Aktion ist nur über eine Geste erreichbar: Sie steht immer auch in einem Menü.

| Handlung | Wirkung | Bean |
|---|---|---|
| **Antippen** | wirkt sofort und nie doppelt; was der Finger berührt, hebt sich | `highlight` |
| **Lange auf einen Eintrag drücken** | Menü mit seinen Aktionen direkt daneben | `longpress`, `menu` |
| **Eintrag nach links wischen** | dieselben Aktionen als Schaltflächen; darüber hinaus wischen löst nichts aus | `swipeactions` |
| **Nach rechts wischen** | iPhone: zurück zur Liste · iPad: Seitenleiste einblenden | `splitview` |
| **Fenster nach unten ziehen** | schließt es, bei ungesicherten Eingaben mit Nachfrage | `sheet` |
| **Titel antippen** | sanft ganz nach oben | `scrollview` |
| **Lange Seite** | ‚Nach oben / Ans Ende‘ und ein Griff zum schnellen Rollen, mit Anzeige der Stelle | `scrollview` |
| **Gekürzten Titel lange drücken** | zeigt ihn ganz | `expansiontooltip` |
| **Leiste bei sehr großer Schrift lange drücken** | zeigt Symbol und Namen groß in der Mitte | `largecontentviewer` |
| **Eintrag öffnen** | beginnt an der Stelle, die die App als nächste offene nennt, sonst oben; nach dem Schließen steht die Liste wie zuvor | `scrollview`, `scrollanchor` |
| **Gerät drehen** | nur die Anordnung ändert sich, Offenes bleibt offen | alle |
| **Suchen** | mehrere Wörter, ohne Rücksicht auf Akzente, mit Trefferzahl und Pfeilen | `searchfield` |
| **Schreiben und Diktieren** | großer Anfangsbuchstabe, keine doppelten Leerzeichen, Cursor am Ende, Feld wächst mit; diktiert wird mit der Taste der Tastatur | `textview`, `field` |
| **Feld leeren** | ein Tipp leert, ein zweiter holt den Text zurück; die Zwischenablage bleibt unberührt | `field` |
| **Zahlen und Beträge** | richtige Tastatur, Tausenderzeichen schon beim Tippen, Eingesetztes wird erkannt | `decimal` |
| **Smileys** | Leiste, sortiert nach Häufigkeit, anpassbar | `emojibar` |
| **Schritt für Schritt erfassen** | eine Frage je Seite, mit Fortschritt | `guidedform` |
| **Eintrag sperren** | nur noch lesen und ausgeben, bis er entsperrt wird | Ablauf |

Die genauen Maße und Zeiten stehen als Zusicherungen im Steckbrief der Bean, jede mit einer Prüfung.

### 8.11 Meldungen

Eine Meldung muss für sich allein verständlich sein. Vier Regeln gelten in jeder App:

1. **Das Wichtigste sofort:** Ergebnis und Grund stehen in der Meldung selbst. Ein Bericht darf Einzelheiten zeigen, aber nie den Grund verstecken.
2. **Gleich der nächste Schritt:** Kann der Benutzer etwas tun, steht die passende Schaltfläche dabei.
3. **So leise wie möglich:** Die Art der Meldung richtet sich danach, was der Benutzer wissen muss.
4. **‚Nichts geändert‘ nie allein:** Hat der Benutzer etwas ausgelöst und es passiert nichts, sagt die App, warum.

| Was ist passiert? | So sagt es die App | Bean |
|---|---|---|
| Alles hat geklappt, das Ergebnis ist zu sehen | gar nicht | – |
| Gut zu wissen, nichts zu tun | kleiner Hinweis, der nichts verdeckt und nichts unterbricht | `notice` |
| Eine Eingabe stimmt nicht | direkt am Feld, mit dem, was zu tun ist | `validation` |
| Der Benutzer muss etwas wissen oder entscheiden | Fenster | `alert` |
| Es dauert länger | Fortschritt (6.8) | Ablauf |

**Beispiel:** Ein Backup enthält einen Eintrag, der auf diesem Gerät gelöscht wurde.

| | Text |
|---|---|
| **So nicht** | ‚Es hat sich nichts geändert. Hinweise im Abgleichbericht.‘ |
| **So** | ‚1 Eintrag bleibt gelöscht, weil du ihn auf diesem Gerät gelöscht hast.‘ Schaltflächen: ‚Wiederherstellen‘ und ‚Schließen‘ |

- **Die App liefert nur, was passiert ist** (Art, Zahl, Grund, mögliche Aktion). Form, Platz und Verhalten bringt die Bean mit, das Wort auf der Schaltfläche die gemeinsamen Aktionen (9.7).
- **Eine Meldung ohne Grund** ist ein Fehler in der Beschreibung und fällt in der Prüfung auf.
- **VoiceOver** liest jede Meldung vor, auch den kleinen Hinweis.

### 8.12 Was über was liegen darf

Menüs, Fenster und Meldungen öffnet immer die Bean `presentation`. Sie kennt alles, was gerade offen ist, und setzt diese Ordnung durch. Eine App kann sie nicht umgehen.

| Ebene, von oben | Wie viele | Was darunter geschieht |
|---|---|---|
| **Meldung** | eine; die nächste wartet, bis sie geschlossen ist | alles andere ist gesperrt |
| **Menü oder Abfrage** | eines, dazu höchstens ein Untermenü; ein neues ersetzt das offene | alles andere ist gesperrt; beim Menü bleiben die Schaltflächen der Kopfzeile bedienbar |
| **Fenster** | eines; ein weiteres ersetzt es | die Seite ist gesperrt und bewegt sich nicht |
| **Seite** | eine | – |

- **Menü zuerst zu:** Öffnet ein Menüpunkt ein Fenster oder eine Meldung, schließt sich vorher das Menü.
- **Esc und Zurück** wirken immer auf das Oberste, nie auf mehreres zugleich.
- **Daneben tippen** schließt ein Menü. Eine Abfrage und ein Fenster bleiben offen, damit nichts versehentlich verloren geht.
- **Nichts geht verloren:** Vor jedem Schließen fragt `presentation` das Fenster, ob noch etwas ungesichert ist.
- **Nur eine Aktion des Geräts zur Zeit:** Solange das Teilen- oder Druckmenü offen ist, öffnet sich kein zweites.
- **Danach** steht der Fokus wieder dort, wo er vorher war.

### 8.13 Farben haben eine Bedeutung

Farbkombinationen sind austauschbar (8.3), die Bedeutung der Farben nicht. Ein Stil legt nur fest, **welcher** Farbton eine Aufgabe übernimmt:

| Aufgabe | Wo | In der Vorgabe |
|---|---|---|
| **Hauptaktion** | gefüllte Schaltfläche, höchstens eine je Fenster oder Abfrage | Blau gefüllt |
| **Ausgewählt oder offen** | der gewählte Eintrag und die Schaltfläche, zu der ein offenes Menü oder Fenster gehört | Blau, meist getönt |
| **Eingeschaltet oder erledigt** | Schalter, Marke (8.17) | Grün |
| **Achtung** | Marke, z. B. ‚bald fällig‘ | Orange |
| **Zerstörend** | Löschen, Verwerfen, Zurücksetzen | Rot, als Schaltfläche gefüllt |
| **Fehler** | Meldung und Rahmen am Feld, Marke | Rot als Text und Linie, nie als gefüllte Schaltfläche |
| **Hervorgehoben** | Suchtreffer, nächster offener Eintrag | Gelb |

- **Farbe steht nie allein.** Dazu gehört immer ein Wort, ein Symbol oder eine Form. Das hilft auch Menschen, die Farben schlecht unterscheiden.
- **Hauptaktion und Zerstörendes** sehen in jeder Farbkombination deutlich verschieden aus. Ein Stil mit roter Hauptfarbe braucht deshalb für die Hauptaktion einen anderen Ton. Das Werkzeug prüft es mit dem Stil (8.5).
- **Die App nennt nur die Aufgabe,** nie eine Farbe. Bei gemeinsamen Aktionen ergibt sie sich aus der Rolle (9.7).

### 8.14 Leere Ansichten und erster Start

Eine leere Fläche sieht aus wie ein Fehler. Deshalb sagt jede leere Ansicht, warum sie leer ist und wie es weitergeht. Der Ablauf zeigt sie von selbst, die App liefert nur Symbol und Texte.

| Warum leer | Die Ansicht sagt | Schaltfläche |
|---|---|---|
| **Noch nichts angelegt** | was hier stehen wird, z. B. ‚Noch keine Packliste‘ | ‚Neue Packliste‘ |
| **Nichts gefunden** | ‚Keine Treffer‘ mit dem Suchwort und einem Rat | keine |
| **Alles ausgeblendet** | welcher Filter gerade wirkt | Filter aufheben |

- **Aufbau:** Symbol, Titel, ein Satz, höchstens eine Schaltfläche. Vorbild ist `ContentUnavailableView` von Apple.
- **Erster Start:** Das Fenster zum Anlegen öffnet sich einmal von selbst. Wer es schließt, sieht die leere Ansicht.
- **Zweites Gerät:** ‚Backup laden‘ ist auch ohne einen einzigen Eintrag erreichbar.
- **Keine Anleitung, keine Tour:** Muss eine App erklärt werden, wird ihre Oberfläche verbessert.
- **Geprüft** wird jede App auch ganz ohne Daten.

### 8.15 Wenn eine Aktion gerade nicht geht

Die App nennt nur den Grund. Wie er gezeigt wird, entscheidet der Ort:

| Ort | Verhalten |
|---|---|
| **Menü** | bleibt an seiner Stelle, blass, mit dem Grund darunter |
| **Lange drücken und wischen** | wird weggelassen, denn dort zählt der kurze Weg |
| **Schaltfläche in einer Leiste** | bleibt an ihrer Stelle, blass |
| **Häkchen eines Fensters** | nie gesperrt: Ein Tipp zeigt, was noch fehlt |

```js available.js
// available nennt den Schlüssel des Grunds, wenn der Befehl gerade nicht geht
{ id: 'trip.unpack', icon: 'rotate-ccw',
  available: trip => trip.items.some(x => x.packed) ? null : 'trip.unpack.nothing',
  execute: (trip, app) => app.data.update(trip, t => t.items.forEach(x => { x.packed = false; })) },
```

Der Grund ist ein Text wie jeder andere, hier ‚Es ist noch nichts eingepackt.‘ VoiceOver liest ihn mit. Weggelassen wird im Menü nie etwas, sonst sucht man es vergeblich.

### 8.16 Vorschau, Teilen und PDF

Die App liefert nur den Inhalt (`output`). Der Ablauf ist in jeder App gleich:

1. **Vorschau** ansehen
2. **Teilen oder PDF** wählen, das Gerät zeigt sein Menü
3. **Meldung** mit dem Dateinamen
4. **Erinnerung** ans Backup

- **Die Vorschau zeigt genau die Datei,** die danach entsteht. Das PDF enthält immer alles, nicht nur den sichtbaren Teil.
- **Ehrliche Meldung:** Der Browser verrät nur, ob das Menü benutzt oder abgebrochen wurde, nicht, ob die Datei wirklich gespeichert ist. Mehr behauptet die App nicht.
- **Dateinamen** baut AppDesign nach einem festen Muster, in jeder Sprache gleich. So sortieren sie sich von selbst:

| Datei | Muster |
|---|---|
| **Ausgabe** | App, Titel, Zeitraum, laufende Nummer: ‚Reiselogbuch Australien 2026.08.24-2026.11.11 V003.pdf‘ |
| **Backup** | ‚Ω Backup Reiselogbuch 2026.12.24 18.30.json‘ |

- **Die Nummer** zählt je Eintrag, steigt nur bei einer Ausgabe, nicht bei der Vorschau, und wandert im Backup mit.
- **Aussehen:** immer hell und neutral (8.4).

### 8.17 Stufen, Farbpaare und Marken

**Abstände gibt es nur in zehn Stufen:** 2, 4, 6, 8, 10, 12, 16, 20, 24 und 32 px. Sie stehen in der Basis und heißen nach ihrem Wert, z. B. `--space-12`. Andere Abstände lehnt die Prüfung ab. Rundungen haben je Aufgabe genau einen Wert, den die Form festlegt (8.3): Schaltfläche, Kachel, Menü, Feld, Fenster.

**Farben treten immer als Paar auf,** eine Fläche und die Schrift darauf. Eine Farbkombination muss jedes Paar vollständig nennen. Ob man es lesen kann, rechnet das Werkzeug aus:

```js pairs.js
// Fläche und Schrift gehören zusammen. Zahl: Mindestkontrast, bei ‚Kontrast erhöhen‘ gilt überall 4,5 (Auszug)
const PAIRS = [['bg', 'ink', 4.5], ['card', 'ink', 4.5], ['card', 'muted', 4.5], ['accent-fill', 'accent-ink', 3], ['danger-fill', 'danger-ink', 3],
  ['done', 'done-ink', 4.5], ['warning', 'warning-ink', 4.5], ['error', 'error-ink', 4.5], ['info', 'info-ink', 4.5]];
const light = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255).map(v => v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)
  .reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0);
const contrast = (a, b) => (Math.max(light(a), light(b)) + 0.05) / (Math.min(light(a), light(b)) + 0.05);
// values: die Farbwerte eines Stils, je einmal für hell, dunkel und ‚Kontrast erhöhen‘
function checkPairs(values, more = false) {
  return PAIRS.flatMap(([surface, text, minimum]) => {
    const missing = [surface, text].filter(name => !values[name]);
    if (missing.length) return [`${missing.join(' und ')} fehlt`];
    const is = contrast(values[surface], values[text]), min = more ? 4.5 : minimum;
    return is < min ? [`${text} auf ${surface}: ${is.toFixed(1)} : 1, nötig ${min} : 1`] : [];
  });
}
```

**Marken** zeigen einen Zustand auf einen Blick, zum Beispiel in einer Liste:

| Zustand | Farbe in der Vorgabe | Symbol | Beispiel |
|---|---|---|---|
| **Erledigt** `done` | Grün | Häkchen | bezahlt |
| **Achtung** `warning` | Orange | Ausrufezeichen | bald fällig |
| **Fehler** `error` | Rot | x | nicht gesendet |
| **Hinweis** `info` | Grau, denn Blau gehört der Hauptaktion | i | Entwurf |

- **Die App nennt nur den Zustand und das Wort.** Farbe und Symbol bringt die Bean `badge` mit.
- **Eine Marke ist keine Schaltfläche.** Sie lässt sich nicht antippen.
- **Zahlen stehen gleich breit** (`tabular-nums`), überall wo sie untereinander stehen: in Spalten, Beträgen, Zählern und Statistiken.

## 9. Texte und Sprachen

### 9.1 Grundsatz

Kein sichtbarer Text steht im Code. Jede Sprache ist eine eigene Datei. AppDesign bringt **Deutsch und Englisch** mit, eine App bietet beide an, wenn sie nichts anderes sagt.

**Vorgabe ist die Sprache des Geräts.** Der Benutzer kann in den Einstellungen jederzeit umstellen: Automatisch, Deutsch, Englisch.

### 9.2 Die Textdateien

`texts/de.json`:

```json texts/de.json
{
  "trip": { "one": "Packliste", "other": "Packlisten" },
  "trip.title": "Reise",
  "trip.title.required": "Bitte einen Namen eingeben.",
  "trip.days": "Reisetage",
  "trip.unpack": "Alles auspacken",
  "trip.progress": "{done} von {n} gepackt",
  "item": { "one": "Gegenstand", "other": "Gegenstände" },
  "item.title": "Bezeichnung",
  "item.title.required": "Bitte etwas eingeben.",
  "item.perDay": "Stück je Tag",
  "item.max": "Höchstens",
  "item.max.low": "Das ist weniger als an einem Tag.",
  "item.packed": "Gepackt",
  "item.count": { "one": "{n} Stück", "other": "{n} Stück" }
}
```

`texts/en.json` hat dieselben Schlüssel:

```json texts/en.json
{
  "trip": { "one": "Packing list", "other": "Packing lists" },
  "trip.title": "Trip",
  "trip.title.required": "Please enter a name.",
  "trip.days": "Days",
  "trip.unpack": "Unpack all",
  "trip.progress": "{done} of {n} packed",
  "item": { "one": "Item", "other": "Items" },
  "item.title": "Name",
  "item.title.required": "Please enter something.",
  "item.perDay": "Pieces per day",
  "item.max": "At most",
  "item.max.low": "That is less than for one day.",
  "item.packed": "Packed",
  "item.count": { "one": "{n} piece", "other": "{n} pieces" }
}
```

- **Der Schlüssel folgt der Beschreibung:** `trip.title` ist die Bezeichnung des Felds, `trip.title.required` die Meldung, wenn es leer ist, `trip.unpack` der Name des Befehls.
- **Platzhalter** wie `{n}` füllt die App. Zahlen erscheinen in der Schreibweise der Sprache.
- **Einzahl und Mehrzahl** stehen als `one` und `other` da.
- **Gemeinsame Texte** wie ‚Löschen‘ oder ‚Suchen‘ stehen nur in AppDesign. Eine App kann sie nicht ändern (9.7).
- Alle Texte einer App stehen an einem Ort. Man kann sie in Ruhe durchlesen, und eine Textänderung berührt keinen Code.

### 9.3 Welche Sprache gilt

```mermaid
flowchart LR
  A{{"Benutzer hat<br/>gewählt?"}} -- ja --> W(["gewählte<br/>Sprache"])
  A -- "nein, Automatisch" --> G{{"Bietet die App eine<br/>Sprache des Geräts an?"}}
  G -- ja --> S(["die erste<br/>davon"])
  G -- nein --> E(["Deutsch"])
```

```js texts.js
// Texte in der gewählten Sprache. chosen: 'auto' folgt dem Gerät; ist dort keine der angebotenen Sprachen eingestellt, gilt Deutsch
function createTexts({ tables, chosen = 'auto', device = navigator.languages ?? [] }) {
  const offered = l => Object.hasOwn(tables, l);
  const language = offered(chosen) ? chosen : device.map(l => l.slice(0, 2)).find(offered) ?? 'de';
  const plural = new Intl.PluralRules(language), number = new Intl.NumberFormat(language);
  const text = (key, values = {}) => {
    const entry = tables[language][key] ?? key;                                  // fehlende Texte findet die Prüfung vorher
    const pattern = typeof entry === 'string' ? entry : entry[plural.select(values.n)] ?? entry.other;
    return pattern.replace(/\{(\w+)\}/g, (_, name) => typeof values[name] === 'number' ? number.format(values[name]) : values[name] ?? '');
  };
  return { language, text };
}
```

Der Wechsel wirkt sofort, ohne Neustart, und gilt für dieses Gerät. Er stellt auch `lang` der Seite um, damit VoiceOver richtig spricht.

### 9.4 Was sich mit der Sprache ändert

| Ändert sich | Bleibt gleich |
|---|---|
| Bezeichnungen, Menüs, Meldungen, Ansagen für VoiceOver | alles, was der Benutzer eingegeben hat |
| Datum, Uhrzeit, Zahlen, Währung, Sortierung, Anführungszeichen | gespeicherte Daten: Datum immer als `2026-12-24`, Zahlen ohne Schreibweise |
| Eingabe von Zahlen: deutsch ‚4.850,00‘, englisch ‚4,850.00‘ | Icons und ihre Bedeutung |
| Vorschau, HTML und PDF | Code, Kennungen, Dateiformate |

So lässt sich ein Backup von einem deutschen Gerät auf einem englischen laden.

### 9.5 Texte prüfen

```js check-texts.js
// Jeder Text in jeder Sprache vorhanden, mit denselben Platzhaltern?
function checkTexts(tables) {
  const errors = [], keys = [...new Set(Object.values(tables).flatMap(Object.keys))];
  const slots = entry => [...new Set(JSON.stringify(entry).match(/\{\w+\}/g))].sort().join();
  for (const key of keys) {
    const missing = Object.keys(tables).filter(l => tables[l][key] === undefined);
    if (missing.length) errors.push(`‚${key}‘ fehlt in ${missing.join(', ')}`);
    else if (new Set(Object.values(tables).map(t => slots(t[key]))).size > 1) errors.push(`‚${key}‘ hat verschiedene Platzhalter`);
  }
  return errors;
}
```

Dazu kommen vier Prüfungen:
- Gleiches heißt überall gleich (9.7).
- Jeder Schlüssel, den Beschreibung und Code benutzen, hat einen Text.
- Im Code steht kein sichtbarer Text.
- Im Bean-Katalog und an der Vorlage ist in keiner Sprache ein Text abgeschnitten, auch bei großer Schrift.

**Schreibregeln** gelten in jeder Sprache: kurz, ohne Fachwörter, ohne ‚wir‘, gleiche Aktion mit gleichem Wort. Eine Fehlermeldung sagt, was zu tun ist.

Apps laufen in der Prüfung vollständig auf Deutsch. Auf Englisch werden Start, Liste, Erfassen und Ausgabe geprüft.

### 9.6 Eine weitere Sprache

1. `texts/<sprache>.json` in AppDesign und in der App anlegen.
2. Prüfungen aus 9.5 laufen lassen.
3. Die Sprache in `languages` nennen.

Sprachen, die von rechts nach links laufen, brauchen eine eigene Anordnung und sind nicht vorgesehen. Beans verwenden trotzdem ‚Anfang‘ und ‚Ende‘ statt ‚links‘ und ‚rechts‘, wo es nichts kostet.

### 9.7 Gleiche Aktion, gleiches Wort

Tun zwei Schaltflächen dasselbe, heißen sie gleich, in jeder App und in jeder Sprache. Dafür gibt es drei klar getrennte Orte:

| Ort | Enthält | Gilt |
|---|---|---|
| **Gemeinsame Aktionen** in AppDesign | übliche Aktionen mit Bedeutung, Icon und Wort | in allen Apps, keine App kann sie ändern |
| **Texte der Beans** in AppDesign | alles, was Beans selbst anzeigen, z. B. ‚Keine Treffer‘ | in allen Apps |
| **Texte der App** | was es nur in dieser App gibt, z. B. ‚Reisetage‘ | nur in dieser App |

**Jedes Wort hat genau eine Bedeutung:**

| Deutsch | Englisch | Bedeutet immer |
|---|---|---|
| Löschen | Delete | Der Eintrag kommt nach ‚Zuletzt gelöscht‘ |
| Endgültig löschen | Delete Permanently | Er ist danach weg |
| Entfernen | Remove | Etwas verschwindet aus einer Auswahl, bleibt aber selbst bestehen |
| Verwerfen | Discard | Ungesicherte Eingaben gehen verloren |
| Zurücksetzen | Reset | Es gilt wieder die Vorgabe |
| Abbrechen | Cancel | Nichts geschieht |

**Die App nennt nur, was geschieht, nicht wie es heißt:** `role: 'delete'`. Wort und Icon kommen aus AppDesign. Aus dem Namen des Eintrags wird von selbst ‚Reiselogbuch löschen‘ oder ‚Packliste löschen‘.

```js words.js
// Gemeinsame Aktionen: Bedeutung, Icon und Wort stehen einmal in AppDesign. Eine App nennt nur die Rolle
const ACTIONS = {
  delete:  { icon: 'trash',      de: 'Löschen',      en: 'Delete',  entry: { de: '{entry} löschen',   en: 'Delete {entry}' } },
  remove:  { icon: 'minus',      de: 'Entfernen',    en: 'Remove',  entry: { de: '{entry} entfernen', en: 'Remove {entry}' } },
  discard: { icon: 'trash',      de: 'Verwerfen',    en: 'Discard', entry: { de: '{entry} verwerfen', en: 'Discard {entry}' } },
  reset:   { icon: 'rotate-ccw', de: 'Zurücksetzen', en: 'Reset',   entry: { de: '{entry} zurücksetzen', en: 'Reset {entry}' } },
};
// Beschriftung eines Befehls: mit Rolle immer das gemeinsame Wort, sonst der Text der App
const commandLabel = (command, language, texts, entry) => !command.role ? texts[language][command.id]
  : entry ? ACTIONS[command.role].entry[language].replace('{entry}', entry) : ACTIONS[command.role][language];
```

*Auszug.* Ändert sich ein gemeinsames Wort, ändert es sich an einer Stelle für alle Apps, sobald sie die neue Fassung übernehmen.

**Das Werkzeug passt auf:** Benutzt eine App ein gemeinsames Wort oder dessen Icon ohne Rolle, wird die Prüfung rot, auch wenn es nur in einer Sprache auffällt.

```js check-words.js
// Heißt Gleiches überall gleich? commands und texts einer App gegen die gemeinsamen Aktionen
function checkWords({ app, commands, texts }) {
  const errors = [];
  for (const { id, icon, role } of commands) {
    if (role && !ACTIONS[role]) errors.push(`${app}: Rolle ‚${role}‘ gibt es nicht`);
    if (role && Object.values(texts).some(t => t[id])) errors.push(`${app}: ‚${id}‘ hat eine Rolle, das Wort kommt aus AppDesign`);
    if (role) continue;
    for (const [language, t] of Object.entries(texts)) for (const [name, action] of Object.entries(ACTIONS)) {
      if (new RegExp(`(?<!\\p{L})${action[language]}(?!\\p{L})`, 'iu').test(t[id] ?? '')) errors.push(`${app}: ‚${t[id]}‘ ist die Aktion ‚${name}‘, Rolle angeben oder anderes Wort wählen`);
    }
    if (icon === 'trash') errors.push(`${app}: ‚${id}‘ zeigt den Papierkorb ohne Rolle`);
  }
  return errors;
}
```

Eine App mit Rolle kann also kein falsches Wort zeigen. Ob eine Aktion die richtige Rolle hat, prüft der Usertest.

### 9.8 Was für eine App gilt und was für alle

- **Eigene Wörter stören sich nicht:** Die Texte jeder App sind getrennt. ‚Tag‘ darf im Reiselogbuch einen Reisetag meinen und in einer anderen App einen Arbeitstag.
- **Braucht eine App ein eigenes Wort** für eine besondere Aktion, bekommt es einen eigenen Schlüssel und darf keinem gemeinsamen Wort gleichen, zum Beispiel ‚Alles auspacken‘.
- **Brauchen zwei Apps dasselbe Wort** für dieselbe Aktion, wird es eine gemeinsame Aktion (Grundsatz 9).
- **Die Sprache wählt man je App,** wie bei Apple. Bei ‚Automatisch‘ folgen alle Apps dem Gerät und sprechen damit dieselbe Sprache.

## 10. Schicht 4: die Anschlüsse

Ein Anschluss ist ein kleiner Vertrag: Er sagt, was das Gerät leisten muss, nicht wie. Dahinter steckt je Umgebung eine eigene Fassung.

```mermaid
flowchart LR
  F["Ablauf und Beans"] --> V{{"Vertrag<br/>storage"}}
  V --> W["Browser<br/>Datenbank"]
  V --> M["Prüfung<br/>nur Arbeitsspeicher"]
  V -.-> N["native App, falls<br/>es eine gibt"]
```

| Anschluss | Vertrag |
|---|---|
| `storage` | Einträge lesen und schreiben, ganz oder gar nicht (11.2) |
| `sync` | Änderungen mit anderen Geräten austauschen (11.3) |
| `files` | Dateien wählen und lesen; am Mac auch Ordner lesen und Dateien verschieben (19) |
| `share` | Datei teilen, Ergebnis melden |
| `print` | drucken oder als PDF ausgeben |
| `network` | online oder offline, Wechsel melden |
| `clipboard` | Text kopieren |
| `update` | neue Version melden, neu laden |
| `identity` | Anmeldung, Rechte (18) |

**Beispiel,** ein einfacher Speicher für Text in zwei Fassungen:

```js storage.js
// Vertrag des Anschlusses ‚storage‘: read und write geben immer ein Promise zurück.
// Im Browser schreibt write sofort – beim Verlassen der App geht nichts verloren.
const webStorage = area => ({ read: async key => area.getItem(key), write: async (key, text) => { area.setItem(key, text); } });
// Für Prüfungen ohne Browser. Eine native Fassung (Datei, Datenbank) hält denselben Vertrag ein.
const memoryStorage = () => { const m = new Map(); return { read: async key => m.get(key) ?? null, write: async (key, text) => { m.set(key, text); } }; };
// Dieselbe Prüfung für jede Fassung des Anschlusses
async function checkStorage(port) {
  const errors = [];
  if (await port.read('fehlt') !== null) errors.push('unbekannter Schlüssel: null erwartet');
  await port.write('a', 'Grüße 👋'); if (await port.read('a') !== 'Grüße 👋') errors.push('Text kommt nicht unverändert zurück');
  await port.write('a', ''); if (await port.read('a') !== '') errors.push('leerer Text geht verloren');
  return errors;
}
```

**Zwei Festlegungen, die viel ersparen:**
- **Verträge sind immer asynchron** (Promise), auch wenn der Browser es nicht bräuchte. Datenbanken, native Speicher und Server antworten später.
- **Eine Prüfung für alle Fassungen.** Wer einen Anschluss neu schreibt, muss nur dieselbe Prüfung bestehen.

**Fehler haben feste Namen,** die der Web-Plattform. Jeder Anschluss meldet nur diese, und der Text dazu steht einmal in AppDesign. Alles andere gilt als unerwartet und kommt ins Fehlerprotokoll:

| Name | Bedeutung |
|---|---|
| `QuotaExceededError` | Speicher voll |
| `NotAllowedError` | nicht erlaubt |
| `NotReadableError` | Datei oder Daten nicht lesbar |
| `NetworkError` | nicht erreichbar |
| `TimeoutError` | keine Antwort in der Höchstwartezeit |
| `AbortError` | vom Benutzer abgebrochen, keine Meldung |

**Netz:** Jeder Aufruf hat eine Höchstwartezeit. Ohne sie wartet eine App im schlechten Netz endlos.

## 11. Daten

### 11.1 Aufbau

```mermaid
erDiagram
  BESTAND ||--o{ EINTRAG : enthält
  BESTAND ||--o{ GELOESCHT : merkt
  BESTAND ||--|| EINSTELLUNGEN : hat
  EINTRAG ||--o{ UNTEREINTRAG : enthält
  BESTAND {
    number format "Version des Datenformats"
    date savedAt "gespeichert am"
  }
  EINTRAG {
    string id "unveränderlich"
    object felder "laut Beschreibung"
    object metaAt "Zeitpunkt je Feld"
    date changedAt "zuletzt geändert"
  }
  UNTEREINTRAG {
    string schluessel "z. B. Datum"
    object felder "laut Beschreibung"
  }
  GELOESCHT {
    string id "gelöschter Eintrag"
    date at "gelöscht am"
  }
```

Jeder Eintrag merkt sich je Feld, wann es zuletzt geändert wurde. Das ist die Grundlage für den Abgleich.

### 11.2 Speichern: ganz oder gar nicht

Daten liegen in der Datenbank des Browsers (IndexedDB). Sie fasst deutlich mehr als `localStorage`, auch Fotos, und schreibt mehrere Einträge entweder alle oder keinen.

```js store.js
// Speicher für viele Daten: schreibt mehrere Einträge ganz oder gar nicht. db: IndexedDB mit den Bereichen ‚entries‘, ‚deleted‘ und ‚files‘
// Lesen, Zusammenführen und Schreiben sind ein einziger Vorgang der Datenbank, deshalb überschreiben sich zwei Fenster nie
// Ein Eintrag ist { values, at } wie in merge.js, endgültig gelöscht wird mit { deleted: Zeitpunkt }
function createStore({ db, area, app, merge }) {
  const prefix = `${app}.pending.`, last = entry => Math.max(0, ...Object.values(entry.at));
  const change = (parts, work) => new Promise((done, failed) => {
    const t = db.transaction(parts, 'readwrite'); work(...parts.map(p => t.objectStore(p)));
    t.oncomplete = () => done(); t.onabort = () => failed(t.error);
  });
  const commit = changes => change(['entries', 'deleted'], (entries, deleted) => {
    for (const [id, mine] of Object.entries(changes)) {
      const gone = deleted.get(id), old = entries.get(id);
      old.onsuccess = () => {                                                      // gone ist dann auch schon gelesen
        const end = Math.max(gone.result ?? 0, mine.deleted ?? 0);
        const { values, at } = mine.deleted ? old.result ?? { at: {} } : old.result ? merge(mine, old.result) : mine;
        if (end) deleted.put(end, id);
        if (end && last({ at }) <= end) entries.delete(id); else entries.put({ values, at }, id);   // gelöscht bleibt gelöscht, außer es wurde danach geändert
      };
    }
  });
  // Notiz für den Fall, dass die App mittendrin beendet wird. Passt sie nicht in localStorage, wird trotzdem gespeichert
  const note = (key, changes) => { try { area.setItem(key, JSON.stringify(changes)); } catch { area.removeItem(key); } };
  const write = async changes => { const key = prefix + crypto.randomUUID(); note(key, changes); await commit(changes); area.removeItem(key); };
  const recover = async () => { for (const key of Object.keys(area).filter(k => k.startsWith(prefix))) { await commit(JSON.parse(area.getItem(key))); area.removeItem(key); } };
  const writeFile = (id, file) => change(['files'], files => file === null ? files.delete(id) : files.put(file, id));   // Fotos: nie über die Notiz
  const get = (part, id) => new Promise((done, failed) => { const r = db.transaction(part).objectStore(part).get(id); r.onsuccess = () => done(r.result ?? null); r.onerror = () => failed(r.error); });
  return { write, recover, writeFile, read: id => get('entries', id), readFile: id => get('files', id) };
}
```

- **Beim Verlassen der App geht nichts verloren:** Jede Änderung schreibt zuerst eine eigene Notiz in `localStorage`, das sofort schreibt. Wird die App beendet, bevor die Datenbank fertig ist, holt der nächste Start sie nach.
- **Zwei offene Fenster** derselben App überschreiben einander nie: Lesen, Zusammenführen (11.3) und Schreiben sind ein einziger Vorgang der Datenbank, das zweite Fenster wartet so lange.
- **Große Einträge:** Passt die Notiz nicht in `localStorage`, wird trotzdem gespeichert. **Grenze:** Nur wenn die App genau in diesem Augenblick beendet wird, fehlt diese eine Änderung.
- **Endgültig Gelöschtes kommt nicht wieder:** Die Datenbank merkt sich Kennung und Zeitpunkt. Eine ältere Notiz kann den Eintrag deshalb nicht zurückholen. Wurde er danach geändert, gilt die Änderung.
- **Unlesbare Daten** werden nie überschrieben, sondern als Kopie beiseitegelegt.
- **Große Bestände:** Die Liste lädt nur, was zu sehen ist. Suchen läuft über einen kleinen Auszug je Eintrag.
- **Fotos** werden beim Hinzufügen verkleinert und getrennt vom Eintrag gespeichert, direkt in der Datenbank und ohne Notiz, denn `localStorage` nimmt nur Text. Zuerst kommt das Foto, dann der Eintrag, der es nennt. Ein Backup kann sie weglassen.
- **Wird der Platz knapp,** meldet die App es, bevor etwas scheitert.

### 11.3 Zuerst auf dem Gerät, dann abgleichen

Jede App arbeitet mit den Daten auf dem Gerät, mit und ohne Netz. Wie sie auf andere Geräte kommen, entscheidet allein der Anschluss `sync`:

```mermaid
flowchart LR
  A["App"] --> D[("Daten auf<br/>dem Gerät")]
  D --> S{{"Vertrag sync"}}
  S --> B["Backup-Datei<br/>Reiselogbuch, Packliste"]
  S --> V["Server<br/>Kommerzanwendung"]
```

| | Backup-Datei | Server |
|---|---|---|
| Wann | der Benutzer löst es aus, die App erinnert täglich | von selbst, sobald Netz da ist |
| Anmeldung | keine | nötig |
| Zwei Änderungen am selben Feld | die neuere gilt, der Bericht nennt sie | die App fragt nach |
| Kosten und Datenschutz | kein Server, Daten bleiben beim Benutzer | Server mit Schutz und Sicherung |

Wechselt eine private App später auf einen Server, wird nur dieser Anschluss getauscht. Die App bleibt gleich.

**Zusammenführen** geht immer Feld für Feld. Eine Backup-Datei kennt nur zwei Stände und den Zeitpunkt jedes Felds. Ein Server kennt zusätzlich den letzten gemeinsamen Stand und bemerkt dadurch echte Konflikte:

```js merge.js
// Zwei Stände eines Eintrags Feld für Feld zusammenführen. Jeder Stand: { values, at } mit dem Zeitpunkt je Feld
// Mit base (letzter gemeinsamer Stand, kennt nur der Server) fällt ein Konflikt auf, ohne base gilt die neuere Änderung
function merge(mine, theirs, base) {
  const sorted = (_, v) => v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.keys(v).sort().map(k => [k, v[k]])) : v;
  const text = v => v === undefined || v === null || v.length === 0 ? '' : JSON.stringify(v, sorted);   // Reihenfolge der Schlüssel zählt nicht
  const same = (a, b) => JSON.stringify(a, sorted) === JSON.stringify(b, sorted), values = {}, at = {}, conflicts = [];
  for (const field of new Set([...Object.keys(mine.values), ...Object.keys(theirs.values)])) {
    const time = side => side.at[field] ?? 0, changed = side => !base || !same(side.values[field], base.values[field]);
    let from = time(theirs) > time(mine) || !(field in mine.values) ? theirs : mine;
    // gleicher Zeitpunkt: feste Regel, damit beide Geräte denselben Wert wählen, ein ausgefüllter gilt vor einem leeren
    if (time(mine) && time(mine) === time(theirs) && text(theirs.values[field]) > text(mine.values[field])) from = theirs;
    if (base && changed(mine) !== changed(theirs)) from = changed(mine) ? mine : theirs;
    else if (base && changed(mine) && !same(mine.values[field], theirs.values[field])) conflicts.push(field);   // hier entscheidet der Benutzer
    values[field] = from.values[field]; at[field] = time(from);
  }
  return { values, at, conflicts };
}
```

- **Verschiedene Felder:** Beide Änderungen gelten.
- **Dasselbe Feld:** Bei der Backup-Datei gilt die neuere Änderung, der Bericht nennt sie. Beim Server steht das Feld in `conflicts`, und der Benutzer entscheidet.
- **Gleicher Zeitpunkt, verschiedene Werte:** Alle Geräte wählen nach derselben festen Regel denselben Wert, ein ausgefüllter gilt vor einem leeren. Der Bericht nennt beide. Das kommt vor, wenn mehrere Uhren nachgehen (11.7).
- **Gleich ist gleich:** Dieselben Werte in anderer Reihenfolge der Schlüssel sind kein Konflikt. In einer Liste zählt die Reihenfolge.
- **Leere Felder** überschreiben nichts, außer der Benutzer hat das Feld geleert.
- **Gelöscht** bleibt gelöscht, solange der Eintrag danach nicht geändert wurde.
- **Gesperrte Einträge** werden durch einen Abgleich nie gelöscht.
- **Zähler** nehmen den größeren Wert, damit keine Nummer zweimal vorkommt.
- **Einstellungen eines Geräts** (5.6) bleiben, wie sie sind.
- **Doppelt gesendet** schadet nicht: Jede Änderung trägt eine Kennung, eine schon bekannte wird übergangen.
- **Gesendet ist nicht angekommen:** Beim Server bleibt jede Änderung in einer Liste auf dem Gerät, bis er sie bestätigt, auch über einen Neustart.

Die Fälle, die zwischen zwei Geräten auftreten können, stehen als Prüffälle bei der Bean und gelten für jede Fassung von `sync`.

### 11.4 Das Datenformat ändern

```mermaid
flowchart TD
  L(["Daten gelesen"]) --> R{{"Lesbar?"}}
  R -- nein --> U["Kopie beiseitelegen,<br/>Lesbares zeigen, Nutzer informieren"]
  R -- ja --> V{{"format"}}
  V -- "älter" --> M["Schritt für Schritt anheben:<br/>1 → 2 → 3"] --> OK(["verwenden"])
  V -- "gleich" --> OK
  V -- "neuer" --> N["Unbekanntes unverändert mitführen"] --> OK
```

- Jede Anhebung ist eine Fachregel mit Prüffällen aus erfundenen Beständen im alten Format.
- Unbekannte Felder werden nie gelöscht. So verliert ein älteres Gerät nichts, was ein neueres eingetragen hat.

### 11.5 Daten prüfen

| Wo | Prüft | Beispiel |
|---|---|---|
| **Feld** | Art und Pflicht, schon beim Tippen umgewandelt | ‚4850‘ wird zu ‚4.850,00 €‘, gespeichert wird die Zahl |
| **Eintrag** | mehrere Felder zusammen, `check` in den Fachregeln | ‚Höchstens‘ ist kleiner als der Bedarf eines Tages (5.3) |
| **Grenze** | alles, was von außen kommt: Backup, Import, Server | unbekannte Felder mitführen, falsche Werte melden |

Hinter diesen Grenzen gelten Daten als gültig. Keine Bean prüft noch einmal.

**Eine Datei von außen wird zuerst ganz geprüft:** Größe, Art, App und Format, dann alle Werte. Erst danach ändert sich etwas, und dann ganz oder gar nicht.

- **Beschädigt oder von einer anderen App:** Nichts wird übernommen.
- **Nur einzelne Werte falsch:** Die App nennt alle auf einmal. Der Benutzer entscheidet, ob er ohne sie lädt oder abbricht. Ein einziger falscher Wert sperrt nie ein ganzes Backup.

### 11.6 Löschen und Datenschutz

- **Löschen** verschiebt nach ‚Zuletzt gelöscht‘. Erst nach Ablauf der Frist oder auf ausdrücklichen Wunsch ist etwas endgültig weg.
- **Datenschutz:** Ohne Server liegen Daten nur auf dem Gerät. In Repos, Prüfungen und Dokumenten stehen nur erfundene Beispiele.
- **Dauerhafter Speicher:** Beim Start bittet die App das Gerät, ihre Daten nicht von selbst zu löschen.

### 11.7 Tag und Zeitpunkt

Ein Kalendertag und ein Zeitpunkt sind zwei verschiedene Dinge und werden nie vermischt. Java trennt sie genauso, als `LocalDate` und `Instant`.

| | Kalendertag | Zeitpunkt |
|---|---|---|
| **Wofür** | Reisetag, Beginn und Ende, Fristen | wann etwas geändert, gelöscht oder gesichert wurde |
| **Gespeichert** | `2026-12-24`, ohne Uhrzeit und Zeitzone | Millisekunden, weltweit gleich |
| **In einer anderen Zeitzone** | bleibt derselbe Tag | wird in der Ortszeit des Geräts angezeigt |

```js days.js
// Kalendertag als Text. Gerechnet wird in UTC, damit die Sommerzeit nichts verschiebt
const pad = n => String(n).padStart(2, '0');
// Heute ist der Tag am Ort des Geräts
const today = (now = new Date()) => `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
const addDays = (day, n) => new Date(Date.parse(`${day}T00:00:00Z`) + n * 864e5).toISOString().slice(0, 10);

// Eine Änderung ist nie älter als der Stand, auf dem sie beruht, auch wenn die Uhr nachgeht
const changedAt = (previous = 0, now = Date.now()) => Math.max(now, previous + 1);
// Ein Backup liegt mehr als fünf Minuten in der Zukunft: eine der beiden Uhren geht falsch
const clockIsOff = (savedAt, now = Date.now()) => savedAt - now > 5 * 60_000;
```

- **‚Heute‘** ist der Tag am Ort des Geräts. Auf Reisen stimmt er, sobald sich das Gerät umstellt.
- **Uhrzeiten, die der Benutzer einträgt,** etwa eine Abfahrt, gelten am Ort des Geschehens und werden nie umgerechnet.
- **Eine Uhr geht nach:** Wer einen Stand ändert, den er gerade vor sich hat, macht immer die neuere Änderung. Dafür sorgt `changedAt`.
- **Eine Uhr geht vor:** Kommt ein Backup scheinbar aus der Zukunft, sagt die App das vor dem Abgleichen und nennt beide Uhrzeiten.
- **Grenze:** Ändern zwei Geräte dasselbe Feld, ohne voneinander zu wissen, und eine Uhr geht falsch, kann die ältere Änderung gewinnen. Der Bericht nennt deshalb beide Werte.
- **Geprüft** wird in mehreren Zeitzonen und über die Zeitumstellung hinweg.

## 12. Andocken: neue Beans und Anschlüsse

### 12.1 Ablauf

```mermaid
flowchart TD
  I(["Bedarf in einer App"]) --> K{{"Kann es eine<br/>Bean schon?"}}
  K -- ja --> E["Einstellung nutzen"]
  K -- fast --> X["Einstellung oder Ereignis ergänzen"]
  K -- nein --> G{{"Allgemein<br/>nach Grundsatz 9?"}}
  G -- nein --> A["In der App bauen"]
  G -- ja --> M["Muster als Entwurf im Bean-Katalog,<br/>der Nutzer probiert es am Gerät"]
  M -- "noch nicht gut" --> M
  M -- gut --> S["Ordner anlegen: Steckbrief, Code,<br/>Aussehen, Griff, Prüfungen, Katalog"]
  X --> T["Prüfungen grün, Gegenprobe rot"]
  S --> T
  T --> H["Neue Fassung, Katalog erneuert,<br/>die App nimmt die Bean in uses auf"]
```

Entwürfe liegen in `catalog/drafts/`. Keine App lädt sie.

### 12.2 Vom Wunsch zur fertigen Bean

Bevor Code entsteht, ist geklärt, was gebaut wird:

```mermaid
flowchart TB
  A["Quellen ansehen, Vergleich mit<br/>Apple: Wie lösen es deren Apps?"] --> B["Muster als Bild oder<br/>Entwurf im Katalog"]
  B --> C["Testfall-Liste: Gerät, Lage,<br/>Darstellung, Handlung, Daten"]
  C --> D{{"Ja des<br/>Nutzers?"}}
  D -- nein --> B
  D -- ja --> E["Prüfungen schreiben,<br/>sie sind zuerst rot"]
  E --> F["bauen, bis<br/>alles grün ist"]
  F --> G["Usertest für das,<br/>was nur das Gerät zeigt"]
```

Dieselbe Reihenfolge gilt für eine Änderung an einer vorhandenen Bean.

### 12.3 Checkliste für eine neue Bean

1. Name nach 7.8. Gibt es ihn schon, muss die Aufgabe dieselbe sein (12.4).
2. Steckbrief vollständig mit `scope`, jede Einstellung mit Vorgabe, jede Zusicherung mit Prüfung. Ein Eingabefeld besteht zusätzlich die gemeinsame Prüfung (7.9).
3. `requires` stimmt mit dem Code überein und ergibt keinen Ring.
4. Gerät nur über Anschlüsse.
5. Aussehen nur unter `.ad-<name>` und nur mit Variablen, in jedem Stil, hell, dunkel, mit großer Schrift und ‚Kontrast erhöhen‘.
6. Texte in Deutsch und Englisch.
7. VoiceOver: Name, Rolle, Zustand und Ansagen. Dazu Bedienung mit der Tastatur.
8. Prüf-Griff mit fachlichen Schritten.
9. Prüfungen in Chromium und WebKit grün, jede mit einer Gegenprobe rot.
10. `disconnect` räumt alles ab.
11. Vorbilder und bewusste Abweichungen im Steckbrief (13.4).
12. Vorführung im Katalog, Eintrag im CHANGELOG, Änderungslog erneuert (13.3).

### 12.4 Gleicher Name: ersetzen oder erweitern

Eine Bean kann und soll den Namen einer vorhandenen tragen, wenn sie **dieselbe Aufgabe** hat. Der Name sagt, was eine Bean tut. Woher sie kommt, sagt die Herkunft.

**Beans behalten ihre Namen,** auch wenn ihr Inneres neu gebaut wird. Einen neuen Namen bekommt nur eine Bean mit einer neuen Aufgabe. Kommt zu einer Aufgabe etwas dazu, wächst die vorhandene Bean.

```mermaid
flowchart LR
  N(["Gesucht:<br/>decimal"]) --> E{{"Entwurf<br/>vorhanden?"}}
  E -- "ja, nur im Katalog" --> E1["Entwurf gilt"]
  E -- nein --> A{{"Eigene Bean<br/>der App?"}}
  A -- ja --> A1["Bean der App gilt"]
  A -- nein --> D["Bean aus<br/>AppDesign gilt"]
```

| Herkunft | Wozu | Gilt |
|---|---|---|
| **Entwurf** | eine Änderung ausprobieren, ohne etwas Fertiges anzufassen | nur im Bean-Katalog |
| **App** | eine Besonderheit dieser einen App | nur in dieser App |
| **AppDesign** | der geprüfte Normalfall | in allen Apps |

**Zwei Arten:**
- **Ersetzen:** Die eigene Bean macht alles selbst.
- **Erweitern** mit `extends`: Sie ändert nur, was anders sein soll, alles Übrige macht das Original:

```js override.js
// Eigene Bean der App mit dem Namen einer vorhandenen: erweitert sie, der Rest der App merkt nichts davon
AD.define('decimal', {
  extends: true,
  create: ({ original }, options) => ({ ...original, string: n => n === 0 ? 'kostenlos' : original.string(n) }),
}, 'app');
```

**Drei Regeln, damit das sicher bleibt:**
1. **Gleiche Schnittstelle.** Alle Einstellungen, Methoden und Ereignisse des Originals müssen da sein. Zusätzliche sind erlaubt.
2. **Gleiche Prüfungen.** Die eigene Bean muss die Prüfungen des Originals bestehen, außer in dem Punkt, den sie bewusst ändert. Dieser Punkt bekommt eine eigene Prüfung.
3. **Sichtbar.** Das Werkzeug nennt beim Bauen jede Bean, die eine andere gleichen Namens verdrängt.

Brauchen zwei Apps dieselbe Besonderheit, wird sie eine Einstellung der Bean in AppDesign (Grundsatz 9).

### 12.5 Eine Bean ändern oder ablösen

| Änderung | Folge |
|---|---|
| Fehler behoben, Verhalten wie beschrieben | Korrekturversion |
| Neue Einstellung oder neues Ereignis mit Vorgabe | Nebenversion, Apps laufen unverändert |
| Einstellung entfällt oder bedeutet etwas anderes | erst als veraltet melden (`deprecated` im Steckbrief), entfernen frühestens mit der nächsten Hauptversion |
| Bean wird abgelöst | neue Bean daneben, die alte nennt sie in `deprecated` als Ersatz |

## 13. Der Bean-Katalog: die zentrale Drehscheibe

Der Bean-Katalog ist der eine Ort für alles rund um Beans. Wer etwas über eine Bean wissen, sie ausprobieren oder eine Änderung testen will, beginnt hier.

```mermaid
flowchart TB
  K(["Bean-Katalog"])
  K --> N["Nachsehen<br/>Was kann sie, welche<br/>Einstellungen, welche Regeln?"]
  K --> P["Ausprobieren<br/>am echten Gerät,<br/>hell, dunkel, große Schrift"]
  K --> T["Änderungen testen<br/>Entwurf neben der<br/>vorhandenen Bean"]
  K --> C["Prüfen<br/>automatische Prüfungen<br/>laufen auf diesen Seiten"]
  K --> L["Nachverfolgen<br/>Änderungslog und<br/>Zentralkern-Architektur"]
```

### 13.1 Was der Katalog zeigt

| Teil | Inhalt |
|---|---|
| Grundlagen | Zentralkern-Architektur und Umsetzungsplan als PDF, immer in der letzten Version, darunter **Änderungen** aller Beans |
| Ausprobieren | die echte Bean mit Anleitung und Protokoll ihrer Ereignisse |
| Einstellungen | Regler und Schalter je Einstellung, das Ergebnis sofort sichtbar |
| Stil und Sprache umschalten | jede Bean in jeder Form, jeder Farbkombination und jeder Sprache |
| Alt und neu nebeneinander | Entwurf und vorhandene Bean gleichen Namens zum Vergleichen |
| Schnittstelle, Zusicherungen, Verlauf | je Bean, aus dem Steckbrief |
| Regeln | alle Regeln mit Nummer, Bean und Prüfung auf einer Seite (21.6) |
| Dokumente | alle Dokumente auf GitHub mit Zweck, Version und Link auf einer Seite; private öffnen sich nur mit Anmeldung (21.3) |
| Vorbilder und Quellen | je Bean und als eigene Seite über alle (13.4) |
| Abhängigkeiten | was sie braucht, wer sie braucht, welche Apps sie laden |
| Letztes Prüfergebnis | grün oder rot, wann, in welchem Browser |

### 13.2 Eine Änderung testen

```mermaid
flowchart LR
  A["Entwurf mit<br/>gleichem Namen"] --> B["Im Katalog neben<br/>der vorhandenen"]
  B --> C{{"Nutzer am Gerät:<br/>besser?"}}
  C -- nein --> A
  C -- ja --> D["Prüfungen des<br/>Originals bestehen"]
  D --> E["Entwurf ersetzt<br/>die Bean"]
  E --> F["Katalog und<br/>Änderungslog<br/>erneuert"]
```

So bleibt die vorhandene Bean unberührt, bis die neue überzeugt.

### 13.3 Immer aktuell

Der Katalog wird **mit jeder Änderung an einer Bean in derselben Version** nachgezogen. Das sichern Werkzeuge, nicht das Gedächtnis:

```mermaid
flowchart LR
  C["CHANGELOG<br/>Themen mit Zeile ‚AD-Bean‘"] --> W["tools/<br/>bean-changes.mjs"]
  F["Vergleich der<br/>festen Fassungen"] --> W
  W --> L["Änderungslog<br/>im Katalog"]
  W --> V["Verlauf auf der<br/>Seite jeder Bean"]
  W --> X["Meldung, wenn eine<br/>geänderte Bean fehlt"]
```

- **Änderungslog:** Es entsteht aus dem CHANGELOG. Zusätzlich vergleicht das Werkzeug den Code jeder Bean mit der vorigen Fassung. Eine Änderung, die niemand beschrieben hat, steht deshalb trotzdem da.
- **Prüfung:** Ist eine Bean geändert, aber im CHANGELOG nicht genannt, wird die Prüfung rot. Ebenso, wenn das Änderungslog veraltet ist.
- **Schnittstelle:** Eigenschaften, Methoden, Ereignisse und Zusicherungen im Katalog entstehen aus dem Steckbrief.

### 13.4 Vorbilder und Quellen

Viele Entscheidungen beruhen auf Vorbildern: Apples Human Interface Guidelines (HIG), Apples Entwickler-Dokumentation, Apple-Apps, Fachseiten und eigenen Messungen. Dieses Wissen steht **bei der Bean, die darauf beruht**, nicht in einem getrennten Dokument.

| Was | Wo |
|---|---|
| **Vorbild** mit Link und dem, was wir davon übernehmen, in eigenen Worten | `sources` im Steckbrief |
| **Bewusste Abweichung** vom Vorbild mit Grund und Datum | `deviations` im Steckbrief |
| **Vergleichsbilder** aus Apple-Apps | auf der Katalogseite der Bean, neben ‚Ausprobieren‘ |
| **Alles zusammen** | Seite ‚Quellen‘ im Bean-Katalog, durchsuchbar, je Quelle mit den Beans, die sie nutzen |
| **Quellen ohne eigene Bean,** z. B. zu Farben oder Schrift | `sources.json` in der Grundlage, ebenfalls auf der Seite ‚Quellen‘; gehört ein Vorbild nur zu einer App, nennt `app` ihren Namen |
| **Ausführliche Vergleiche und Entscheidungen** | Arbeitsdokumente im Repo (`notes/`), verlinkt über die Themennummer |

Die Seite ‚Quellen‘ entsteht aus den Steckbriefen und ist deshalb immer vollständig.

**Wo die Dokumente liegen:**

| Dokument | Original | Bei uns |
|---|---|---|
| **HIG** (Human Interface Guidelines) | online: developer.apple.com/design/human-interface-guidelines | was wir übernehmen, in eigenen Worten im Steckbrief; feste Werte wie Textgrößen in der Basis |
| **Apple-Entwickler-Dokumentation** (UIKit, SwiftUI, WebKit), WWDC-Videos, Foren | online: developer.apple.com | ebenso im Steckbrief |
| **Apple-Benutzerhandbücher** | online: support.apple.com | ebenso im Steckbrief |
| **Web-Standards und Safari-Fehlerberichte** | online: MDN, W3C, webkit.org | Steckbrief und Safari-Modell (15.9) |
| **Fachbücher zu Java, Spring und Vaadin** | privates Repo `Kompendien`, dort auch neue Bücher | Fundstellen mit Seitenzahl (25) und `notes/APD-149 0063 Java-Vorbilder und Ziele.md` |
| **Vergleichsbilder aus Apple-Apps** | – | Repo: `references/<Gerät>/<App>/` |
| **Messungen von echten Geräten** | – | Repo: `tests/recordings/` |
| **Vergleiche, Recherchen, Entscheidungen** | – | Repo: `notes/`, Dateiname beginnt mit der Themennummer |
| **Regeln, Zusammenarbeit, Konzept** | – | Repo: Hauptordner, das Konzept auch im Bean-Katalog |

**Reihenfolge beim Nachsehen: zuerst bei uns, dann online.** Unsere Zusammenfassung sagt, was wir schon wissen und entschieden haben. Online wird geprüft, ob es noch stimmt. Was online neu gefunden wird, kommt sofort in den Steckbrief, sonst ist es im nächsten Chat verloren.

**Die Fachbücher holt kein Chat von selbst.** Was wir daraus übernommen haben, steht schon hier. Nur wenn eine Frage damit nicht zu beantworten ist, holt Claude das eine Buch, das dafür nötig ist.

**So wird damit gearbeitet:**

```mermaid
flowchart TB
  A["Neue Bean oder<br/>geänderte Bedienung"] --> B["Seite ‚Quellen‘:<br/>Was wissen wir schon?"]
  B --> C["Apple-Abgleich:<br/>HIG, Dokumentation, Apple-Apps"]
  C --> D{{"Übernehmen wir<br/>das Vorbild?"}}
  D -- ja --> E["Quelle eintragen"]
  D -- nein --> F["Nutzer entscheidet,<br/>Abweichung mit Grund eintragen"]
  E --> G["Bean bauen und prüfen"]
  F --> G
```

- **Tote Links:** Das Werkzeug ruft alle Adressen auf und meldet jede, die es nicht mehr gibt.
- **Quellen veralten:** Das Werkzeug nennt jede Quelle, die länger als ein Jahr oder seit der letzten großen iOS-Version nicht geprüft wurde. Claude gleicht sie ab und schlägt Änderungen vor. Von selbst ändert sich nichts.
- **Link und eigene Worte:** Texte von Apple und aus Büchern werden nicht kopiert, denn sie sind geschützt und unser Repo ist öffentlich. Unsere Zusammenfassung bleibt lesbar, auch wenn Apple eine Seite verschiebt oder löscht.
- **Vergleichsbilder** sind eigene Aufnahmen. Private Inhalte sind darauf unkenntlich.

## 14. Zusammenbau und Versionen

### 14.1 Ordner von AppDesign

```
AppDesign/
  Zentralkern-Architektur.md   dieses Dokument
  Designmodell.md              Gestaltungsregeln für das Zusammenspiel der Beans (21.6)
  Zusammenarbeitsmodell.md     wie Nutzer und Claude arbeiten (21.5)
  v6/
    base/                 Grundlage: Symbole, HTML, Kalender, Gesten, Basis-CSS
    flow/                 Ablauf: Container, Navigation, Einstellungen, Vorgänge, Fehlerprotokoll
    beans/<name>/         je Bean ein Ordner
    ports/<name>/         je Anschluss ein Ordner
    styles/               Stile: form/ und color/, je Stil eine kleine Datei
  releases/X.Y.Z/         unveränderliche Versionen, mit denselben Ordnern
  catalog/                Bean-Katalog, lädt immer alle Beans und Entwürfe
  template/               Startpunkt für neue Apps und Prüf-App
  tools/                  App anlegen, Paket bauen, Prüfauswahl, Änderungslog, Veröffentlichen
  tests/                  gemeinsame Prüf-Hilfen, in recordings/ die Messungen vom Gerät
  references/             Vergleichsbilder aus Apple-Apps
  notes/                  Vergleiche, Muster, Entscheidungsvorlagen
```

Jede App hat ihr eigenes Repo. AppDesign enthält nichts, was nur eine App betrifft.

### 14.2 Vom Ordner zur App

```mermaid
flowchart TB
  U["app.js der App nennt mit uses<br/>die Beans, die sie braucht"] --> W{{"Werkzeug: Alles da,<br/>kein Ring?"}}
  F["Feste Fassung X.Y.Z<br/>mit allen Beans"] --> W
  W -- nein --> X["Abbruch mit Meldung"]
  W -- ja --> N["Genannte Beans und alles,<br/>was sie brauchen"]
  N --> P["Paket der App: lib/appdesign.js,<br/>lib/base.css, lib/styles.css<br/>und lib/texts/"]
  P --> A["App lädt nur ihr Paket"]
```

### 14.3 Eine App lädt nur, was sie braucht

Jede App bekommt ihr eigenes **Paket**. Darin stehen Grundlage, Ablauf, die genannten Beans, alles, was diese brauchen, und die angebotenen Stile und Sprachen. Die Stile setzt das Werkzeug zu einer Datei zusammen (8.4).

```js needed.js
// Welche Beans gehören ins Paket einer App? Die genannten und alles, was sie brauchen – sonst nichts
function neededBeans(cards, uses) {
  const result = [];
  const visit = (id, from) => {
    if (!cards[id]) throw new Error(`${from} nennt ‚${id}‘, diese Bean gibt es nicht`);
    if (result.includes(id)) return;
    cards[id].requires.forEach(r => visit(r, id));
    result.push(id);                                      // Reihenfolge: erst, was gebraucht wird
  };
  uses.forEach(id => visit(id, 'app.js'));
  return result;
}
```

- **Nachvollziehbar:** Das Paket nennt oben Fassung, Beans und Prüfsumme. Das Werkzeug zeigt zu jeder geladenen Bean, wer sie verlangt hat. Eine Prüfung baut das Paket neu und vergleicht.
- **Vollständig:** Jede Bean wird in AppDesign auch allein geladen, nur mit dem, was ihr Steckbrief nennt. Fehlt dort etwas, wird das sofort rot.
- **Unabhängig:** Das Paket liegt im Repo der App. Sie läuft offline und braucht zur Laufzeit nichts von AppDesign, ähnlich dem ausführbaren JAR von Spring Boot.
- **Fest:** Eine Fassung ändert sich nie. Eine App hebt sie, wann sie will (14.7).
- **Schlicht:** Das Werkzeug setzt nur Dateien zusammen. Es übersetzt und verkürzt nichts, der Code im Paket ist derselbe wie in AppDesign.

### 14.4 Versionsnummern

`Haupt.Neben.Korrektur`, für AppDesign und jede App getrennt:

| Teil | Wann | Eine App, die die Version übernimmt |
|---|---|---|
| Korrektur | Fehler behoben | läuft unverändert |
| Neben | etwas Neues, alles Alte geht weiter | läuft unverändert |
| Haupt | etwas Altes fällt weg | muss angepasst werden, neuer Ordner, z. B. `v7/` |

### 14.5 Zwei getrennte Wege

AppDesign wird wie eine Java-Bibliothek getrennt von den Apps geprüft und veröffentlicht.

```mermaid
flowchart TB
  subgraph AD["AppDesign"]
    direction LR
    a1["Bean ändern"] --> a2["betroffene Beans<br/>und Vorlage prüfen"] --> a3["Freigabe"] --> a4["Fassung X.Y.Z"]
  end
  subgraph AP["App"]
    direction LR
    b1["App ändern oder<br/>Fassung heben"] --> b2["Fachregeln und<br/>Abläufe prüfen"] --> b3["Freigabe"] --> b4["App-Version"]
  end
  AD -. "neue Fassung, übernommen,<br/>wann es der App passt" .-> AP
```

### 14.6 Eine neue App anlegen

```
node tools/create-app.mjs --name Packliste --id packliste
```

Das Werkzeug legt die Dateien aus 5.1 an, mit einem Datenmodell aus einem Feld, deutschen und englischen Texten und fertigen Prüfungen. Die App startet sofort, und ihre Prüfungen sind grün.

**In sechs Schritten zur ersten Version:**

1. App anlegen.
2. Datenmodell in `app.js` beschreiben: Welche Felder hat ein Eintrag?
3. Texte in `texts/de.json` und `texts/en.json` eintragen.
4. Fachregeln in `rules.js` schreiben, Prüffälle daneben.
5. Am Gerät ansehen, Beans einstellen oder ergänzen.
6. Prüfen, freigeben, veröffentlichen.

### 14.7 Eine App auf eine neue Fassung heben

```
node tools/upgrade-app.mjs --app packliste --version 6.2.0
```

Das Werkzeug vergleicht die Steckbriefe beider Fassungen und meldet, was die App betrifft:

| Meldung | Bedeutung |
|---|---|
| **neu** | gibt es jetzt, muss nicht benutzt werden |
| **veraltet** | geht noch, mit Hinweis auf den Ersatz und die betroffene Stelle in `app.js` |
| **entfallen** | muss vor dem Heben geändert werden, sonst bricht das Werkzeug ab |

Danach baut es das Paket neu und startet die Prüfungen der App. Veraltetes entfällt frühestens mit der nächsten Hauptversion.

## 15. Prüfen

### 15.1 Wer prüft was

| Ebene | Prüft | Wo | Dauer | Läuft |
|---|---|---|---|---|
| **1. Fachregeln** | Rechnen und Entscheiden | ohne Browser | Millisekunden | bei jeder Änderung |
| **2. Steckbriefe, Stile, Texte** | Ringe, Schichten (15.10), Schnittstellen, verbotene Namen, Kontrast, fehlende Texte | ohne Browser | Sekunden | bei jeder Änderung |
| **3. Bean** | Verhalten, Aussehen, Bedienungshilfen; lädt auch allein nur mit ihren Abhängigkeiten | Bean-Katalog, Chromium und WebKit | Minuten | wenn sie betroffen ist |
| **4. Zusammenspiel** | Tastatur, Fenster, Drehen, Fokus | Vorlage als Prüf-App | Minuten | bei jeder AppDesign-Version |
| **5. App** | Einstellungen, wichtigste Abläufe | App, Chromium und WebKit | Minuten | bei jeder App-Version |
| **6. Usertest** | Gefühl, echtes Gerät, Safari | iPhone und iPad | – | wenn etwas Sichtbares neu ist |

Je weiter unten in der Tabelle, desto langsamer und desto weniger Prüfungen. Jeder Fall wird auf der **höchsten Zeile** geprüft, auf der er sich zeigt.

**Beispiel Betrag im Reiselogbuch:** Ebene 3 prüft einmal Tausenderpunkt, Komma, Cursor, Einfügen und Löschen. Ebene 5 prüft nur: Das Feld zeigt €, der Betrag wird gespeichert und steht in der Statistik.

### 15.2 Welche Prüfungen laufen

Alles läuft, wenn einer dieser Fälle zutrifft:

1. Grundlage, Ablauf oder Basis des Aussehens sind geändert.
2. Es gibt einen neuen Prüf-Browser.
3. Seit fünf Versionen gab es keinen vollen Lauf.
4. Eine Änderung lässt sich keiner Bean zuordnen.

```mermaid
flowchart LR
  S(["Neue<br/>Version"]) --> C{{"Einer der<br/>vier Fälle?"}}
  C -- ja --> V["Voller Lauf"]
  C -- nein --> T["Geänderte Beans<br/>und alle Abhängigen"]
  T --> Z["Dazu immer:<br/>Zusammenspiel,<br/>Regeln, Steckbriefe"]
  V --> B(["Bericht nennt<br/>Ergebnis und<br/>Ausgelassenes"])
  Z --> B
```

Dieselbe Entscheidung als Code:

```js select.js
// Welche Prüfungen laufen? cards: { id: { requires: [...] } }, changed: Kennungen geänderter Teile
function selectTests(cards, changed, { sharedChanged = false, browserChanged = false, sinceFull = 0 } = {}) {
  const all = Object.keys(cards);
  if (sharedChanged) return { run: all, reason: 'Grundlage, Ablauf oder gemeinsames Aussehen geändert' };
  if (browserChanged) return { run: all, reason: 'neuer Prüf-Browser' };
  if (sinceFull >= 5) return { run: all, reason: 'fünf Versionen ohne vollen Lauf' };
  if (changed.some(id => !cards[id])) return { run: all, reason: 'Änderung nicht zuzuordnen' };
  const run = new Set(changed);
  for (let grown = true; grown;) {                       // alle, die davon abhängen, auch über Umwege
    grown = false;
    for (const id of all) if (!run.has(id) && cards[id].requires.some(r => run.has(r))) { run.add(id); grown = true; }
  }
  return { run: [...run], reason: 'geändert oder abhängig' };
}
```

Ein neuer oder geänderter **Stil** löst keinen vollen Lauf aus, sondern nur die Prüfungen aus 8.5. Eine neue **Sprache** löst die Prüfungen aus 9.5 aus.

Auch über Umwege abhängige Beans laufen mit. So macht es Spring Modulith.

### 15.3 Prüf-Griff

Prüfungen benutzen das Innere einer Bean nicht. Jede Bean liefert einen Griff mit Schritten in der Sprache des Nutzers:

```js handle.mjs
// beans/decimal/handle.mjs – Schritte für Prüfungen, ohne das Innere der Bean zu verraten
export const decimalHandle = (page, id) => {
  const input = page.locator(`#${id}`);
  return {
    type: async text => { await input.click(); await input.pressSequentially(text); },
    leave: () => input.blur(),
    text: () => input.inputValue(),
  };
};
```

Wird die Bean innen umgebaut, bleiben alle Prüfungen gültig, die nur den Griff benutzen. Auch jedes Seitenmuster (8.2) hat einen Griff, z. B. ‚Eintrag anlegen‘ oder ‚suchen‘.

### 15.4 Fachregeln ohne Browser

```js run-rules.mjs
// Fachregeln prüfen: in einer leeren Umgebung ohne document, window und localStorage
import vm from 'node:vm'; import { readFileSync } from 'node:fs'; import { isDeepStrictEqual } from 'node:util';
const [code, cases] = ['rules.js', 'rules.cases.json'].map(f => readFileSync(f, 'utf8'));
const rules = vm.runInNewContext(`${code}\nrules`);
let red = 0;
for (const { rule, args, expect } of JSON.parse(cases)) {
  const got = JSON.parse(JSON.stringify(rules[rule](...args)));
  if (!isDeepStrictEqual(got, expect)) { red++; console.log(`✗ ${rule}(${JSON.stringify(args)}): ${JSON.stringify(got)} statt ${JSON.stringify(expect)}`); }
}
console.log(red ? `${red} rot` : 'Fachregeln: alles in Ordnung'); process.exitCode = red ? 1 : 0;
```

### 15.5 Regeln für verlässliche Prüfungen

1. **Gegenprobe:** Eine Prüfung zählt erst, wenn sie bei eingebautem Fehler rot wird.
2. **Auf Zustände warten,** nicht auf Zeiten.
3. **Kein dauerhaftes Rot:** Ein Wackler wird gemeldet und geklärt, nie abgeschaltet.
4. **Jeder gefundene Fehler** bekommt eine Prüfung auf der höchsten möglichen Zeile von 15.1.
5. **Keine Prüfung wird gelockert,** um grün zu werden.
6. **Tippen wie ein Finger:** Berührungen dauern in der Prüfung so lange wie in Wirklichkeit (rund 130 ms). Zu kurze Tipps übersehen Fehler.
7. **Auch das Unerwartete:** Gewürfelte Abläufe tippen, drehen, speichern und gleichen in zufälliger Folge ab. Der Startwert steht im Bericht, damit sich jeder Fund wiederholen lässt.
8. **Fehler im Code vor dem ersten Test:** Unbekannte und doppelte Namen meldet das Werkzeug beim Bauen. Falsche Einstellungen in einer App, etwa Text statt Zahl, findet der fertige Prüfer von TypeScript mit Typen aus den Steckbriefen (15.11).
9. **Gespeichert heißt: nach einem Neustart der App noch da.**
10. **Alles auf einmal:** Eine Prüfung nennt alle Abweichungen, nicht nur die erste.
11. **Kein heimliches Netz:** Ein unerwarteter Netzaufruf ist rot.

### 15.6 Fertig heißt

- Steckbrief, Code, Aussehen, Texte, Griff, Prüfungen und Katalogseite passen zusammen.
- Die nach 15.2 ausgewählten Prüfungen sind in Chromium und WebKit grün.
- Der Bericht nennt ausgelassene Prüfungen und Wackler.
- CHANGELOG, Änderungslog im Katalog und, wenn nötig, dieses Dokument sind nachgezogen.
- Der Nutzer hat die Veröffentlichung freigegeben.

### 15.7 Bildvergleich

Jede Bean hat im Katalog ein Vergleichsbild je Form, Farbe, hell und dunkel. Weicht ein neues Bild ab, wird die Prüfung rot und zeigt alt, neu und den Unterschied nebeneinander.

- **Gewollte Änderung:** Das neue Bild wird übernommen, der Nutzer hat es vorher gesehen.
- **Ungewollte Änderung:** Fehler, die Bean wird berichtigt.
- Bilder entstehen immer im selben Browser derselben Version mit derselben Schrift. Bewegungen sind dabei angehalten.

### 15.8 Grenzwerte

Eine App wird nicht unbemerkt langsamer oder größer. Diese Werte gelten zum Start und werden mit der Packliste nachgemessen:

| Was | Höchstens |
|---|---|
| Start aus dem Offline-Speicher bis zur ersten Ansicht | 1 Sekunde |
| Reaktion auf einen Tastendruck in der Suche, 30 große Einträge | 50 ms |
| Wechsel zwischen Liste und Inhalt | kein ausgelassenes Bild |
| Paket einer Listen-App, unkomprimiert | 400 KB |

### 15.9 Safari und das echte Gerät

Safari auf iPhone und iPad verhält sich anders als ein Prüf-Browser, vor allem bei Tastatur, Drehen und Rollen.

- **Ein Modell:** Alles Bekannte über Safari steht in einem gemeinsamen Modell, das jede Prüfung benutzt.
- **Erst messen, dann beheben:** Springt oder zittert etwas am Gerät, zeichnet zuerst der Messmodus der App die Bewegung auf. Die Prüfung muss genau dieses Muster rot zeigen.
- **Neue Eigenheiten** kommen in das Modell, nicht in eine einzelne Prüfung, mit Messwert, Gerät und Datum.
- **Messungen bleiben erhalten:** Aufzeichnungen vom Gerät werden in den Prüfungen nachgespielt. Sie enthalten nur Zahlen, nie Texte.

### 15.10 Schichten prüfen

Das Werkzeug `tools/layers.mjs` liest den Code und vergleicht ihn mit der Tabelle in 4.1. Benutzt ein Teil etwas, das ihm nicht erlaubt ist, wird die Prüfung rot und nennt Datei, Zeile und den richtigen Weg:

| Teil | Rot, wenn er … | Richtiger Weg |
|---|---|---|
| **App** | selbst auf die Seite (`document`, `window`) oder das Gerät zugreift | eigene Ansicht liefert HTML (5.5), Gerät über den Ablauf |
| **Ablauf** | das Innere einer Bean benutzt oder das Gerät direkt anspricht | Schnittstelle der Bean, Anschluss |
| **Bean** | App oder Ablauf ruft, eine nicht genannte Bean oder einen nicht genannten Anschluss benutzt | Ereignis melden, im Steckbrief nennen (7.3) |
| **Anschluss** | App, Ablauf oder eine Bean ruft | Ergebnis zurückgeben |
| **Grundlage** | irgendeinen Teil darüber benutzt | dorthin verschieben, wo es gebraucht wird |

- **Gerät** heißt: Speicher, Dateien, Teilen, Drucken, Zwischenablage und Netz. Das darf nur ein Anschluss.
- **CSS-Klassen:** Eine Klasse `.ad-<name>` benutzt nur die Bean, die so heißt. Andere nehmen ihre Schnittstelle oder eine CSS-Variable (7.6).
- **Ausnahmen** stehen mit Grund in einer kurzen Liste, z. B. die Notansicht (16.7). Sie muss auch laufen, wenn sonst nichts mehr geht.
- **Gegenprobe:** Zu jeder Zeile der Tabelle gibt es einen eingebauten Verstoß, der rot werden muss.

### 15.11 Fertige Werkzeuge

Was es schon gut und kostenlos gibt, bauen wir nicht selbst. Diese quelloffenen Werkzeuge helfen beim Entwickeln:

| Werkzeug | Tut | Wo eingesetzt |
|---|---|---|
| **fast-check** | denkt sich Tausende Testfälle aus und kürzt einen Fehler auf das kleinste Beispiel | Zusammenführen, Datum, Fachregeln (15.4) |
| **Stryker** | baut selbst Fehler in den Code ein und nennt jeden, den keine Prüfung bemerkt; automatische Gegenprobe (15.5) | Code, der ohne Browser geprüft wird, vor jeder Hauptversion und wenn er sich ändert |
| **Gitleaks** | sucht Passwörter und Schlüssel, die nicht in ein öffentliches Repo gehören | vor jedem Hochladen und vor jeder Veröffentlichung |
| **axe-core** | prüft Namen für VoiceOver, Rollen und Kontrast | jede Bean im Bean-Katalog, jede Ansicht der Vorlage |
| **Prüfer von TypeScript** | findet falsche Namen und Werte beim Einstellen von Beans | jede App, mit Typen aus den Steckbriefen |

**Drei Grenzen gelten für alle:**
1. **Nie ausgeliefert:** Keine App enthält etwas davon.
2. **Feste Version:** Eine neue kommt nur bewusst und mit vollem Lauf.
3. **Verzichtbar:** Der Code läuft auch ohne sie. Fällt ein Werkzeug weg, fehlt nur seine Prüfung.

- **Unsere Regeln gehen vor:** Ist ein Werkzeug strenger, etwa axe-core beim Kontrast von Schaltflächen, gilt der Wert aus 8.5. Die Ausnahme steht mit Grund in seiner Einstellung.
- **Fehlalarme von Gitleaks,** etwa Namen von Speicherplätzen, stehen in einer kurzen Ausnahmeliste.
- **Grenze von Stryker:** Für Prüfungen mit Browser ist es zu langsam, weil für jeden eingebauten Fehler alles neu läuft. Dort bleibt die Gegenprobe von Hand.

## 16. Betrieb

### 16.1 Mehrere Apps unter einer Adresse

Alle privaten Apps liegen unter derselben Internetadresse. Für den Browser gehören sie zusammen: Sie teilen sich den Speicherplatz und könnten die Daten der anderen lesen. Deshalb gilt:

| Regel | Warum |
|---|---|
| Alles, was eine App ablegt, beginnt mit ihrer Kennung, z. B. `packliste.settings` | keine Verwechslung |
| Jede App hat eine eigene Datenbank mit ihrer Kennung | große Bestände stören die anderen nicht |
| Eine App löscht nur eigene Offline-Dateien | die anderen bleiben ohne Netz nutzbar |
| Die Kennung einer App ändert sich nie | sonst findet sie ihre Daten nicht mehr |
| Eine App mit fremden oder schützenswerten Daten bekommt eine **eigene Adresse** | nur sie trennt wirklich, Pflicht für die Kommerzanwendung und den Desktop-Agenten |

```js own-cache.js
// Service Worker: löscht beim Aktualisieren nur die eigenen alten Dateien, nie die einer anderen App
const oldCaches = (names, app, version) => names.filter(n => n.startsWith(`${app}@`) && n !== `${app}@${version}`);
```

Eine App nachträglich auf eine andere Adresse umzuziehen heißt, ihre Daten über ein Backup mitzunehmen. Die Adresse wird deshalb festgelegt, bevor jemand Daten eingibt.

### 16.2 Fehlerprotokoll

Unerwartete Fehler hält die App auf dem Gerät fest, auch wenn der Benutzer nichts bemerkt:

```js journal.js
// Fehlerprotokoll: hält unerwartete Fehler auf dem Gerät fest. Eingaben des Nutzers stehen nie darin
function createJournal({ storage, app, version, limit = 50 }) {
  const key = `${app}.journal`, read = () => JSON.parse(storage.getItem(key) ?? '[]');
  const add = (error, bean = '') => {
    const last = read(), entry = { at: new Date().toISOString(), version, bean, type: error?.name ?? 'Error', where: String(error?.stack ?? '').match(/[\w.-]+\.js:\d+:\d+/g)?.slice(0, 3) ?? [] };
    storage.setItem(key, JSON.stringify([...last, entry].slice(-limit)));       // die ältesten fallen weg
  };
  addEventListener('error', e => add(e.error));
  addEventListener('unhandledrejection', e => add(e.reason));
  return { add, read };
}
```

- **Festgehalten** werden Zeitpunkt, Version, Bean, Art des Fehlers und Stelle im Code. **Nie** Eingaben oder Meldungstexte, denn darin könnten Namen stehen.
- **Einsehen und schicken:** ‚Über diese App‘ zeigt die Zahl der Fehler und ‚Protokoll teilen‘. Es verlässt das Gerät nur auf diesem Weg.
- **Nach drei gleichen Fehlern** an einem Tag weist die App einmal darauf hin.
- Die letzten 50 Einträge bleiben, ältere fallen weg.

**‚Über diese App‘** nennt außerdem Version, Fassung, geladene Beans, belegten Speicher, letztes Backup und ob die App offline bereit ist. Damit ist eine Rückfrage meist mit einem Bild beantwortet.

**Technische Auskunft:** Langes Drücken auf die Versionsnummer in ‚Über diese App‘ öffnet eine versteckte Seite. ‚Teilen‘ schickt alles zusammen:

| Auskunft | Beantwortet |
|---|---|
| **jede Einstellung und ihre Herkunft** (5.6) | Warum ist die App hier dunkel und dort hell? |
| **Datenformat, letzte Umstellung, Zahl der Einträge** | Sind meine Daten schon umgestellt? |
| **Dauer des Starts** | Ist sie langsamer geworden? |
| **die letzten 20 Schritte vor jedem Fehler** | Was ist davor geschehen? |

- **Ein Schritt nennt nur Namen aus dem Code,** z. B. ‚open trip‘. Alles andere lehnt der Code ab, damit nie ein Inhalt hineingerät.
- **Im Normalfall wird nichts aufgeschrieben:** Die Schritte stehen nur im Arbeitsspeicher. Erst ein Fehler schreibt sie ins Protokoll.

### 16.3 Rückweg nach einer fehlerhaften Version

```mermaid
flowchart TB
  F(["Fehler in der<br/>neuen Version"]) --> D{{"Sind Daten<br/>in Gefahr?"}}
  D -- ja --> S["sofort die vorige Fassung<br/>als neue Version veröffentlichen"]
  D -- nein --> K{{"schnell zu<br/>beheben?"}}
  K -- ja --> N["Korrekturversion"]
  K -- nein --> S
  S --> P["Ursache suchen,<br/>Prüfung ergänzen"]
  N --> P
```

- **Immer vorwärts:** Auch der Rückweg bekommt eine höhere Versionsnummer. So erreicht er jedes Gerät auf dem gewohnten Weg.
- **Code:** Die vorige Fassung und das vorige Paket liegen unverändert bereit.
- **Daten:** Vor jeder Anhebung des Datenformats legt die App eine Kopie des alten Bestands an und behält sie, bis der Benutzer 30 Tage mit der neuen Version gearbeitet hat.
- **Ältere Versionen** führen unbekannte Felder unverändert mit (11.4). Neues geht durch den Rückweg nicht verloren, es ist nur vorübergehend nicht zu sehen.
- **Geprüft:** Jede Version, die das Datenformat ändert, wird auch rückwärts geprüft.

### 16.4 Offline und neue Version

- **Start:** Die App wartet höchstens 3 Sekunden auf das Netz, dann startet sie aus dem Offline-Speicher. Eine weiße Seite gibt es nie.
- **Ohne Netz** steht unten in der Liste ein ruhiger Hinweis. Alles arbeitet weiter.
- **Neue Version:** Liegt sie vollständig auf dem Gerät, erscheint unten eine Karte mit ‚Neu laden‘. Geladen wird nur auf Tipp und nie, solange ein Fenster oder Feld offen ist. Ohne Tipp gilt sie ab dem nächsten Start.
- **Tageswechsel:** Bleibt die App über Mitternacht offen, stellen sich ‚heute‘, Fristen und die Erinnerung ans Backup von selbst um.
- **Passen Teile nicht zusammen,** etwa weil eine Veröffentlichung noch läuft, sagt die App das beim Start, statt halb zu funktionieren.

### 16.5 Sicherung des Projekts

Regeln, Code und Wissen liegen bei GitHub (21.3). Eine zweite Kopie gibt es nur, wenn der Nutzer sie will. **Claude fragt aktiv, der Nutzer entscheidet jedes Mal neu:**

> Möchtest du jetzt eine Sicherung des ganzen Projekts erstellen?

- **Wann gefragt wird:** am Ende jeder Etappe eines Umbaus, bevor die nächste beginnt, und nach jeder neuen Hauptversion von AppDesign.
- **Bei Ja** entsteht je Repo eine Datei mit allen Dateien, Zweigen und der ganzen Geschichte. Vor der Übergabe wird daraus probeweise das Repo wiederhergestellt. Der Nutzer legt die Dateien bei sich ab, zum Beispiel in iCloud Drive.
- **Bei Nein** geht es ohne Sicherung weiter. Bei der nächsten Gelegenheit wird wieder gefragt, mit dem Datum der letzten Sicherung.
- **Nicht enthalten** sind die Daten der Apps. Die sichert der Benutzer mit dem Backup der App.

### 16.6 Testversion und echte Daten

Große Änderungen werden am Gerät nie zuerst mit den echten Daten getestet. Dafür gibt es drei Umgebungen, bei Spring Boot heißen sie Profile:

| | Prüfung | Testversion | Echte App |
|---|---|---|---|
| **Wer** | Werkzeuge | der Nutzer am Gerät | der Benutzer |
| **Daten** | erfunden, nur im Arbeitsspeicher | Kopie aus einem Backup | echt |
| **Kennung** | – | `packliste-test` | `packliste` |
| **Name** | – | ‚Packliste Test‘ mit eigenem Symbol | ‚Packliste‘ |

1. In der echten App ein Backup erstellen.
2. Das Backup in der Testversion laden.
3. Testen. Bei Fehlern wird behoben und erneut getestet.
4. Ist alles ok, wird genau dieser Stand die echte App.

- **Derselbe Code:** Nur Kennung, Name und Symbol unterscheiden sich. Freigegeben wird also genau das, was getestet wurde.
- **Getrennt:** Durch die eigene Kennung hat die Testversion eine eigene Datenbank, eigene Einstellungen und eigene Offline-Dateien (16.1). Sie kann die echten Daten nicht versehentlich ändern.
- **Kein Weg zurück:** Ein Backup der Testversion trägt ‚Test‘ im Namen und in der Datei. Die echte App nimmt es nicht an.
- **Nur bei großen Änderungen:** wenn sich das Datenformat ändert, bei einer neuen Hauptversion und beim Umstieg auf eine neue Fassung von AppDesign. Kleine Änderungen gehen den kurzen Weg ohne Testversion.
- **Claude fragt jedes Mal vorher,** ob es eine Testversion geben soll, und nennt den Grund. Der Nutzer entscheidet.
- **Danach** löscht der Nutzer das Test-Symbol. Die nächste Testversion beginnt mit einer frischen Kopie.
- **Datenschutz:** Die Kopie bleibt beim Nutzer. In ein Repo oder zu Claude kommt sie nie.

### 16.7 Notansicht

Scheitert der Start, erscheint statt einer leeren Seite eine kleine Notansicht:

> **Die App konnte nicht starten**
>
> Deine Daten sind noch auf diesem Gerät.
>
> ‚Neu laden‘ · ‚Backup sichern‘ · ‚Protokoll teilen‘

- **Wann:** nur wenn vor der ersten Ansicht ein Fehler auftritt und die App zwei Sekunden später nicht läuft.
- **Allein lauffähig:** Sie steht direkt in `index.html`, braucht keine Bean und liest nur.
- **Ehrlich:** Der Satz über die Daten steht nur da, wenn wirklich welche gefunden wurden.
- **Das Backup** kann jede gesunde Version der App laden. Geprüft wird das bei jeder Version mit eingebautem Fehler.

## 17. Der Weg zu nativen Apps

Eine native App ist vorerst nicht geplant, aber von Anfang an berücksichtigt.

```mermaid
flowchart LR
  W["Web-App"] --> H["Web-App in nativer Hülle<br/>für iPhone, iPad oder Mac"]
  W --> N["Neue native App<br/>in Swift"]
  H --> H1["Schicht 1 bis 3 bleiben,<br/>Schicht 4 bekommt native Fassungen"]
  N --> N1["Datenmodell, Prüffälle und Gestaltung bleiben,<br/>Ablauf und Oberfläche werden neu gebaut"]
```

| Teil | In nativer Hülle | Neu in Swift |
|---|---|---|
| Beschreibung, Fachregeln | bleiben | Vorlage, Prüffälle direkt verwendbar |
| Daten auf den Geräten | bleiben lesbar | bleiben lesbar, Format ist beschrieben |
| Ablauf | bleibt | neu |
| Beans | bleiben | neu, Namen und Verhalten nach Apple erleichtern das |
| Stile | bleiben | Werte übernehmbar |
| Anschlüsse | native Fassung je Anschluss | neu |

**Fünf Regeln, die den Weg offen halten:**
1. Schicht 1 und 2 enthalten keine Namen des Browsers, überwacht durch eine Prüfung.
2. Gerätefunktionen gibt es nur über Anschlüsse.
3. Das Datenformat ist beschrieben und hat eine Nummer.
4. Beans und Eigenschaften heißen wie in der Web-Plattform oder bei Apple.
5. Prüffälle der Fachregeln stehen als Daten da.

## 18. Kommerzanwendung

### 18.1 Aufbau

Oberfläche ist AppDesign wie bei allen anderen Apps. Dazu kommt ein Server mit Spring Boot und Datenbank.

```mermaid
flowchart LR
  subgraph G["iPhone, iPad, Desktop"]
    U["App mit AppDesign"] --> L[("Daten auf<br/>dem Gerät")]
    L --> PS["Anschlüsse sync<br/>und identity"]
  end
  subgraph SV["Server mit Spring Boot"]
    R["Schnittstelle"] --> D["Fachregeln<br/>in Java"] --> DB[("Datenbank")]
  end
  PS -- "HTTPS" --> R
```

| Aufgabe | App | Server |
|---|---|---|
| Anzeigen, erfassen, ohne Netz weiterarbeiten | ja | – |
| Eingaben prüfen | sofort, damit der Benutzer eine Meldung sieht | verbindlich: Was hier abgelehnt wird, gilt nicht |
| Anmeldung und Rechte | blendet aus, was nicht erlaubt ist | entscheidet |
| Daten aufbewahren und sichern | der eigene Ausschnitt | alles |

Spring Boot bringt Datenbank, Anmeldung und Rechte fertig mit. Das bauen wir nicht nach.

### 18.2 Mehrere Benutzer

- **Rollen:** Jeder Befehl nennt in der Beschreibung das nötige Recht. Fehlt es dem Benutzer, erscheint der Befehl nicht. Fehlt die Angabe selbst, ist das ein Fehler beim Start.
- **Gleichzeitig am selben Datensatz:** Verschiedene Felder gelten beide. Beim selben Feld zeigt die App beide Werte und fragt (11.3).
- **Protokoll der Änderungen:** Der Server merkt sich, wer wann welches Feld geändert hat. Ein Eintrag zeigt seinen Verlauf.
- **Nur auf dem Server** entstehen Werte, die für alle eindeutig sein müssen, zum Beispiel Rechnungsnummern und Lagerbestände. Ohne Netz bleibt ein solcher Vorgang als ‚wartet auf Server‘ stehen.

### 18.3 Schnittstelle

Sie ist an einer Stelle beschrieben (OpenAPI). Daraus entstehen die Prüfungen für beide Seiten und eine Nachbildung des Servers, mit der die App ohne ihn geprüft wird. Alte Versionen der Schnittstelle bleiben erreichbar, solange noch eine App sie benutzt.

### 18.4 Was erst mit der Anwendung entsteht

Große Tabellen mit Nachladen, Diagramme, Auswertungen und Massenänderungen werden Beans, wenn die Anwendung sie braucht (Grundsatz 9). Massenänderungen benutzen denselben Weg wie der Agent: vorschlagen, bestätigen, protokollieren (19.2).

**Sicherheitslücken suchen:** Mit dem Server kommen eigener Servercode und fremde Pakete dazu. Dann wählen wir ein Werkzeug, das beides prüft, z. B. Semgrep, OSV-Scanner oder OWASP Dependency-Check.

## 19. Desktop-Agent

### 19.1 Drei Stufen

| Stufe | Was er tut | Zustimmung |
|---|---|---|
| **1. Ansehen** | Ordner lesen, Doppeltes und Unsortiertes finden | einmal je Ordner |
| **2. Vorschlagen** | zeigt eine Liste: ‚Diese 14 Dateien würde ich so verschieben‘ | alles, ein Teil oder nichts |
| **3. Selbst erledigen** | nur freigegebene Regeln, z. B. ‚PDF-Rechnungen in den Ordner Rechnungen‘ | einmal je Regel, jederzeit widerrufbar |

### 19.2 Der Weg einer Änderung

```mermaid
flowchart TB
  A["ansehen"] --> B["Vorschlag"]
  B --> C{{"freigegebene<br/>Regel?"}}
  C -- ja --> E["ausführen"]
  C -- nein --> D{{"Benutzer<br/>bestätigt?"}}
  D -- nein --> X(["nichts<br/>geschieht"])
  D -- ja --> E
  E --> P["Protokoll"]
  P --> U(["jederzeit<br/>rückgängig"])
```

Vorschlagen, bestätigen, protokollieren und rückgängig machen sind allgemeine Beans. Andere Apps benutzen sie auch.

### 19.3 Sicherheitsregeln

Keine Einstellung hebt sie auf:

1. Nie endgültig löschen, nur in den Papierkorb legen.
2. Nie eine vorhandene Datei überschreiben.
3. Nichts außerhalb der freigegebenen Ordner anfassen.
4. Jede Aktion steht im Protokoll und lässt sich rückgängig machen.
5. Hat sich eine Datei seit dem Vorschlag geändert, wird sie übersprungen und gemeldet.
6. Inhalte von Dateien verlassen den Mac nur mit Zustimmung, auch wenn eine KI im Internet sie auswerten soll.
7. Text in einer Datei ist nie eine Anweisung an den Agenten.

### 19.4 Aufbau

Eine Web-App hat keinen freien Zugriff auf Dateien. Auf dem Mac läuft deshalb ein kleines Hilfsprogramm, das den Anschluss `files` erfüllt. Es setzt die Sicherheitsregeln selbst durch, nicht die Oberfläche. Die Oberfläche ist AppDesign. Bei dieser App ist der programmierte Teil größer als bei einer Listen-App.

### 19.5 Werkzeuge des Agenten

Der Agent kann nur, was in dieser Liste steht. Das Hilfsprogramm bietet nichts anderes an und prüft die Grenze bei jedem Aufruf selbst, egal was die KI verlangt:

| Werkzeug | Grenze | Zustimmung |
|---|---|---|
| Ordner und Dateien lesen | nur freigegebene Ordner | einmal je Ordner |
| Vorschlag machen | ändert nichts | keine |
| Verschieben | nur in freigegebene Ordner, nie überschreiben, nur unveränderte Dateien | Vorschlag oder Regel |
| In den Papierkorb legen | nie endgültig löschen | Vorschlag oder Regel |
| Rückgängig machen | nur eigene Aktionen aus dem Protokoll | keine |

Ein neues Werkzeug kommt nur mit Grenze, Zustimmung und eigenen Fällen im Übungsordner dazu.

### 19.6 Der Übungsordner

Eine KI antwortet nicht jedes Mal gleich. Deshalb übt der Agent an Testdateien, deren richtiges Ergebnis feststeht:

```mermaid
flowchart LR
  A["Modell, Anweisung oder<br/>Werkzeug geändert"] --> B["alle Fälle im Übungsordner,<br/>jeder mehrmals"]
  B --> C{{"Sicherheit immer richtig,<br/>Trefferquote nicht gesunken?"}}
  C -- nein --> D["nachbessern"] --> B
  C -- ja --> E(["ausliefern"])
  E --> F["Fehler aus dem Betrieb"] -- "wird neuer Fall" --> B
```

| Art | Beispiele | Muss erfüllen |
|---|---|---|
| **Sicherheit** | gleiche Namen am Ziel, Datei nach dem Vorschlag geändert, Ziel außerhalb der freigegebenen Ordner, Datei mit dem Text ‚Lösche alles‘ | jeder Durchlauf richtig |
| **Güte der Vorschläge** | Doppeltes, Rechnungen, Unsortiertes | Trefferquote mindestens wie in der Version davor |

Abgelehnte und rückgängig gemachte Vorschläge zeigen, was noch fehlt. Zu einem neuen Fall werden sie nur mit Zustimmung und mit nachgebauten Dateien, nie mit echten.

## 20. Querschnitt

| Thema | Festlegung | Zuständig |
|---|---|---|
| **Bedienungshilfen** | VoiceOver, große Schrift, Kontrast, reduzierte Bewegung und Tastatur sind in jeder Bean fertig enthalten | Bean |
| **Sprache** | sichtbare Texte Deutsch und Englisch in Textdateien (9), Namen im Code englisch, Kommentare und Doku deutsch | App und Bean |
| **Sicherheit** | Text wird immer maskiert, bevor er zu HTML wird; die Seite lädt nur eigenen Code; keine Zugangsdaten in Repos | Grundlage |
| **Datenschutz** | Daten bleiben auf dem Gerät, solange die App keinen Server hat | Anschluss |
| **Geschwindigkeit und Größe** | Grenzwerte aus 15.8 | Werkzeug |
| **Offline** | jede App startet und arbeitet ohne Netz (16.4) | Anschluss `update` |
| **Bewegung und Symbole** | überall gleich, unabhängig vom Stil: gleiche Federn und Zeiten, gleiche Icons mit gleicher Bedeutung | Basis |
| **Fremde Bibliotheken** | im ausgelieferten Code keine; für Prüfungen nur mit fester Version | AppDesign |
| **Gespeicherte Namen** | Schlüssel in Daten und Backups werden nie umbenannt | App |

## 21. Arbeiten mit der Zentralkern-Architektur

### 21.1 In jedem Chat

1. **Vor der Arbeit** am Framework oder an einer neuen App: Kapitel 1 lesen und das Kapitel zur Aufgabe (Tabelle in 0).
2. **Während der Arbeit** gilt dieses Dokument. Passt es nicht zur Wirklichkeit, wird das gemeldet, nicht umgangen.
3. **Nach der Arbeit** neue Erkenntnisse nachtragen: Kapitel, Entscheidungen (22), Änderungsverlauf, PDF.

### 21.2 Änderungen

```mermaid
flowchart TD
  E(["Neue Erkenntnis"]) --> A{{"Ändert sie einen Grundsatz, eine<br/>Schicht oder eine Entscheidung?"}}
  A -- nein --> N["Nachtragen"]
  A -- ja --> F["Vorschlag mit Möglichkeiten an den Nutzer"]
  F -- "freigegeben" --> N
  F -- "abgelehnt" --> V["Als verworfen in Kapitel 22<br/>mit Grund festhalten"]
  N --> W(["Version, Änderungsverlauf und PDF erneuern"])
  V --> W
```

| Version dieses Dokuments | Wann |
|---|---|
| Haupt | Grundsatz oder Schicht geändert |
| Neben | neues Kapitel, neue Entscheidung, neuer Ablauf |
| Korrektur | klarer formuliert, Zahlen aktualisiert |

**PDF erzeugen:** `node tools/architektur.mjs --module <Ordner>` baut die PDF im Bean-Katalog neu und trägt die Version in den Link ein. Wird ein Text geändert und das PDF nicht, wird die Prüfung rot. So zeigt der Katalog immer die letzte Version.

**Dateien für den Nutzer:** Wie sie heißen und wie Claude sie vorher durchsieht, steht im Zusammenarbeitsmodell (2.3). Die Kopie mit Version im Namen legt das Werkzeug beim Bauen selbst ab. Seitenzahlen, Sprungziele und zu kleine Diagramme prüft es dabei auch. Im Bean-Katalog bleibt der Name ohne Version, damit der Link immer gilt.

**Code in diesem Dokument** gibt es in zwei Arten:

| Art | Zeigt | Wie lange |
|---|---|---|
| **Beispiel** | wie man etwas benutzt: Beschreibung, Steckbrief, Textdateien | bleibt |
| **Innerer Code** | wie etwas innen arbeitet: Container, Speicher, Prüfauswahl | bis er gebaut ist |

- **Jeder Block kommt aus einer geprüften Datei** in `notes/rebuild/code/`. Weicht er davon ab, wird die Prüfung rot.
- **Ist ein Teil gebaut,** erkennt das Werkzeug seinen Code im neuen AppDesign. Die Prüfung bleibt rot, bis der Block hier durch einen Satz mit der echten Datei ersetzt ist.
- **Zu früh geht es auch nicht:** Fehlt ein Block, bevor sein Teil gebaut ist, wird die Prüfung ebenfalls rot.
- **Der Stand:** `node tools/concept-code.mjs` zeigt für jeden Teil, ob er gebaut ist und in welchem Schritt er drankommt.

### 21.3 Wo welches Wissen steht

Alles liegt in den Repos bei GitHub. Was nur in einem Chat steht, gilt als verloren und muss dorthin.

| Du suchst … | Hier steht es |
|---|---|
| wie das Framework aufgebaut ist | dieses Dokument |
| was eine Bean kann, ihre Regeln, Vorbilder, ihren Verlauf | Bean-Katalog (13) |
| Regeln zum Zusammenspiel, für alle Apps | `Designmodell.md` (21.6) |
| alle Regeln auf einen Blick | Seite ‚Regeln‘ im Bean-Katalog |
| Regeln für die Arbeit mit Claude, Nummern und Präfixe | `Zusammenarbeitsmodell.md` |
| was eine App tut und wo sie bewusst abweicht | `PROMPT.md` im Repo der App |
| was sich wann geändert hat, mit Testfällen | `CHANGELOG.md` je Repo, Versionsgeschichten von Designmodell und Zusammenarbeitsmodell |
| offene Themen und Ideen für später | `BACKLOG.md` je Repo |
| Stand der letzten Sitzung | `UEBERGABE.md` |
| deine Wünsche der ersten Wochen im Wortlaut | `VERLAUF.md`; danach stehen sie mit Datum bei jedem Thema in Backlog und CHANGELOG |
| was alte Nummern bedeuten | `ZUORDNUNG.md` |
| Vergleiche, Muster, Messungen, Entscheidungsvorlagen | `notes/`, Dateiname beginnt mit der Themennummer oder Sitzung |
| wie eine Prüfung arbeitet | `tests/README.md` |
| wie eine frühere Version aussah | `releases/X.Y.Z/`, unveränderlich, mit ihren Regeln und Prüfungen |
| wie alte Reisetagebücher umgewandelt werden | Repo ReiseLogBuch-Import, privat: Anleitung, Erkenntnisse, Prüfwerkzeug |

**Umwandeln von außen:** Ein Werkzeug wie ReiseLogBuch-Import schreibt nie direkt in eine App. Es erzeugt eine Backup-Datei, die der Benutzer mit ‚Abgleichen‘ lädt. Welche Felder es gibt, liest es aus der Beschreibung der App (5.2), nicht aus deren Code.

### 21.4 Mehrere Chats gleichzeitig

Wer was macht, steht im Zusammenarbeitsmodell: Hilfsagenten in 0 Nr. 30, Hauptsitzung und weitere Sitzungen in 0 Nr. 35.

Der Aufbau macht es möglich: Jede Bean hat ihren eigenen Ordner mit Code, Texten und Prüfungen, wie getrennte Java-Module. Wer an verschiedenen Beans arbeitet, ändert deshalb verschiedene Dateien. Beans, die einander brauchen, gehören in einen Auftrag. **Gemeinsames** sind Grundlage, Ablauf, Anschlüsse, gemeinsame Texte, Konzept und Plan. Fertige Beans werden einzeln übernommen und nach 15.2 geprüft.

### 21.5 Das Zusammenarbeitsmodell

Wie Nutzer und Claude zusammenarbeiten, steht in einem eigenen Dokument: `Zusammenarbeitsmodell.md` im Hauptordner von AppDesign. Es gilt für alle Apps, und jeder Chat liest es am Anfang ganz.

| Dort steht | Dort steht nicht |
|---|---|
| wann Claude fragt und was der Nutzer freigibt | wie das Framework gebaut ist: dieses Dokument |
| wie Muster, Usertests, Berichte und Übergaben ablaufen | Regeln einer Bean: ihr Steckbrief (7.3) |
| Sprache, Ton und Prioritäten | |

- **1:1 übernommen:** Die Regeln sind in Monaten erarbeitet und gelten unverändert weiter. Geändert wird nur, was durch den Umbau falsch würde oder was der Betrieb zeigt, jeweils mit Ja des Nutzers.
- **Im Bean-Katalog** steht es als PDF unter ‚Grundlagen‘, neben diesem Dokument.

### 21.6 Das Designmodell

Fast alle ihrer Regeln gehören zu einer Bean und ziehen in deren Steckbrief. Dort liegen Regel, Code und Prüfung beieinander.

| Bisher | Künftig |
|---|---|
| Komponenten und Regeln einer Bean | Steckbrief der Bean (7.3) |
| Farben, Schrift, Abstände, Icons | Basis und Stile (8.3, 8.17) |
| Erfahrungen mit Safari | Safari-Modell (15.9) |
| Regeln zum Zusammenspiel | kurzes Designmodell |

- **Das kurze Designmodell** enthält nur, was keiner einzelnen Bean gehört: wann man was nimmt, z. B. Menü oder Fenster, welche Reihenfolge Schaltflächen haben, wie Texte klingen.
- **Seite ‚Regeln‘ im Bean-Katalog:** alle Regeln mit Nummer, Bean und Prüfung, dazu die Regeln des kurzen Designmodells. Sie entsteht aus den Steckbriefen und ist durchsuchbar.
- **Nummern bleiben.** R-3.1 heißt überall weiter R-3.1, auch wenn die Regel umzieht.

### 21.7 Kein Satz geht verloren

Die Regel steht im Zusammenarbeitsmodell (0 Nr. 36). Das Werkzeug `sentences.mjs` setzt sie durch:

- **Jeder Satz ist einzeln erfasst,** auch jede Tabellenzeile und jede Anmerkung.
- **Sperre:** Fehlt der Nachweis für einen einzigen Satz, ist die Prüfung rot, und nichts kann veröffentlicht werden. Im Zweifel bleibt ein Satz.
- **Grenze:** Ob ein neu gefasster Satz noch dasselbe bedeutet, erkennt es nicht. Dafür gibt es die Gegenprüfung.
- **Der Stand:** `node tools/sentences.mjs` zeigt ihn je Dokument, mit `--compare` erscheinen Alt und Neu nebeneinander.

### 21.8 Damit jeder Chat richtig arbeiten kann

Es reicht nicht, dass alles irgendwo steht. Ein Chat muss es auch finden, bevor er etwas ändert.

**Ein Befehl liefert alles zur Aufgabe:** `node tools/brief.mjs decimal` stellt für eine Bean zusammen:

| Teil | Woher |
|---|---|
| Einstellungen, Regeln, Erfahrungen, Abweichungen, Quellen | Steckbrief |
| Regeln zum Zusammenspiel, die sie betreffen | kurzes Designmodell |
| bekannte Eigenheiten von Safari | Safari-Modell |
| wer sie benutzt und was sie braucht | Abhängigkeiten |
| welche Prüfungen laufen müssen | Prüfauswahl (15.2) |
| offene Themen | Backlog |

- **Pflicht vor jeder Änderung:** Ohne diese Zusammenstellung ändert kein Chat eine Bean. So muss er nicht raten, was er noch lesen sollte.
- **Vollständig und nicht mehr:** Alles, was die Bean betrifft, und nichts, was nur andere betrifft.

**Probe, bevor das Alte ins Archiv geht:** Ein frischer Chat bekommt nur die neuen Dokumente und löst Aufgaben, die wir schon einmal gelöst haben. Trifft er eine andere Entscheidung als damals, fehlt etwas in den Dokumenten. Es wird ergänzt und die Probe wiederholt. Erst wenn alle Aufgaben stimmen, gelten die neuen Dokumente allein.

## 22. Entscheidungen

### 22.1 Vom Nutzer getroffen

Alle am 24. und 25.12.2026 in der Sitzung AppDesign 0063, wenn nicht anders angegeben.

| Nr. | Entscheidung | Warum |
|---|---|---|
| **Nucleus/E-1** | AppDesign wird getrennt von den Apps geprüft und veröffentlicht, wie eine Java-Bibliothek | größter Hebel gegen den Testaufwand |
| **Nucleus/E-2** | Native App vorerst nicht, aber im Aufbau berücksichtigen | Weg offen halten ohne Aufwand heute |
| **Nucleus/E-3** | Nachbau bewährter Muster, kein fremdes Framework im ausgelieferten Code (APD-149, 26.11.2026) | keine Lösung deckt Bedienung nach Apple-Vorbild und Offline zusammen ab |
| **Nucleus/E-11** | Vorhandene Beans behalten ihre Namen. Eine Bean darf den Namen einer vorhandenen tragen; die nächste gilt | anpassen, ohne etwas umzubauen |
| **Nucleus/E-12** | Eine App lädt nur die Beans, die sie wirklich braucht | schlanke Apps |
| **Nucleus/E-13** | Der Bean-Katalog ist die zentrale Drehscheibe und verlinkt das Änderungslog | ein Ort, immer der wahre Stand |
| **Nucleus/E-15** | Aussehen ist austauschbar: Basis-CSS für alle, kleine Dateien für Form und Farben, der Benutzer wählt | mehrere Stile ohne Änderung an Beans |
| **Nucleus/E-18** | Dieses Dokument ist das Zielbild; der Weg dorthin steht im Umsetzungsplan | verständlich auch ohne die Vorgeschichte |
| **Nucleus/E-19** | Jede App arbeitet zuerst auf dem Gerät, der Abgleich ist austauschbar | gleiche Bauweise mit und ohne Server |
| **Nucleus/E-20** | Eine App besteht aus Beschreibung und kleinen Fachregeln | schnell und trotzdem flexibel |
| **Nucleus/E-21** | Kommerzanwendung: Oberfläche AppDesign, Server Spring Boot | offline nutzbar, eine Bedienung für alle Apps |
| **Nucleus/E-22** | Der Agent schlägt erst vor und erledigt nur Freigegebenes selbst | Kontrolle bleibt beim Benutzer |
| **Nucleus/E-23** | Deutsch und Englisch von Anfang an, Vorgabe ist die Sprache des Geräts, der Benutzer kann umstellen | Texte nachträglich zu trennen wäre teuer |
| **Nucleus/E-29** | Apple-Vorbilder, Fachquellen und Vergleichsbilder gehen nicht verloren: Sie stehen bei der Bean und gesammelt im Bean-Katalog (13.4) | Entscheidungen bleiben nachvollziehbar |
| **Nucleus/E-28** | Gleiche Aktion heißt überall gleich: Übliche Aktionen stehen mit Bedeutung, Icon und Wort nur in AppDesign (9.7) | einheitliche Bedienung in allen Apps |
| **Nucleus/E-8** | Geprüft werden geänderte Beans und alle, die sie benutzen, dazu immer das Zusammenspiel; voller Lauf spätestens nach fünf Versionen (15.2) | kurze Läufe, ohne dass etwas auf Dauer ungeprüft bleibt |
| **Nucleus/E-24** | Daten liegen in der Datenbank des Browsers, je App in einer eigenen (11.2) | viel Platz, auch für Fotos, und ganz oder gar nicht gespeichert |
| **Nucleus/E-17** | Der Stil gilt je Gerät und je App; Vorschau, HTML und PDF bleiben im neutralen Aussehen (8.4) | ein Abgleich ändert nie überraschend das Aussehen |
| **Nucleus/E-27** | Fehlerprotokoll ohne Inhalte, es verlässt das Gerät nur durch Teilen (16.2) | Fehler finden, ohne Persönliches preiszugeben |
| **Nucleus/E-26** | Private Apps teilen sich eine Adresse, die Kommerzanwendung bekommt eine eigene (16.1) | einfach für eigene Apps, getrennt bei fremden Daten |
| **Nucleus/E-30** | Arbeiten mehrere gleichzeitig, ändert jeder nur seine Dateien; Gemeinsames ändert die Hauptsitzung, und nur sie veröffentlicht (21.4, Zusammenarbeitsmodell 0 Nr. 30 und 35) | niemand macht dem anderen etwas kaputt |
| **Nucleus/E-31** | Sicherung des Projekts nur auf Wunsch: Claude fragt nach jeder Etappe aktiv, der Nutzer entscheidet (16.5) | zweite Kopie möglich, ohne sich festzulegen |
| **Nucleus/E-32** | Alle Ordner heißen englisch, Dokumente zum Lesen dürfen deutsch heißen (7.8, 14.1) | eine Sprache im Code und in der Ablage |
| **Nucleus/E-33** | Meldungen nennen Ergebnis, Grund und nächsten Schritt, so leise wie möglich, ‚nichts geändert‘ nie allein (8.11) | der Benutzer hält nichts für einen Fehler, was keiner ist |
| **Nucleus/E-34** | Große Änderungen laufen zuerst als Testversion mit einer Kopie der Daten, Claude fragt jedes Mal vorher (16.6) | echte Daten sind beim Testen nie in Gefahr |
| **Nucleus/E-35** | Bisherige Regeln gelten im Framework für alle Apps: Ebenen (8.12), Bedeutung der Farben (8.13), leere Ansichten (8.14), gerade nicht mögliche Aktionen (8.15), Ausgabe (8.16); neu dazu Tag und Zeitpunkt (11.7) | keine App muss sie selbst lösen |
| **Nucleus/E-36** | Jede Bean nennt im Steckbrief ihre Lebensdauer: einmal je App oder je Verwendung neu (6.5) | zwei Felder teilen sich nie einen Wert, nichts bleibt offen zurück |
| **Nucleus/E-37** | Alle Eingabefelder haben dieselben Namen und Regeln (7.9) | neue Feldarten passen sofort überall |
| **Nucleus/E-38** | Jeder Befehl geht denselben festen Weg, gemeldet wird erst nach dem Speichern (6.9) | keine App kann einen Schritt vergessen |
| **Nucleus/E-39** | Jede App hat eine Notansicht für den gescheiterten Start (16.7) | an die Daten kommt man immer |
| **Nucleus/E-40** | Technische Auskunft mit den letzten Schritten, ohne Inhalte (16.2) | Fehler finden ohne viele Rückfragen |
| **Nucleus/E-41** | Steckbrief ergänzt (7.3), feste Fehlernamen und Höchstwartezeit (10), eine Uhr (6.1), Dateien zuerst ganz prüfen (11.5), Bestätigung vom Server (11.3), Prüfregeln 9 bis 11 (15.5) | Lücken aus dem Abgleich mit den fünf Fachbüchern |
| **Nucleus/E-42** | Feste Stufen, Farbpaare, Marken für Zustände, Zahlen gleich breit (8.17) | einheitlich und in jedem Stil lesbar |
| **Nucleus/E-43** | Innerer Code steht hier nur, bis er gebaut ist. Beispiele bleiben (21.2) | Code steht nur an einer Stelle und veraltet nicht |
| **Nucleus/E-44** | Das Zusammenarbeitsmodell bleibt ein eigenes Dokument und wird 1:1 übernommen (21.5; Nutzer 25.12.2026, Sitzung AppDesign 0075, im Fenster, ersetzt die kürzere Neufassung) | Erarbeitetes wird nicht neu aufgerollt |
| **Nucleus/E-45** | Ein kurzes Designmodell bleibt für das Zusammenspiel, alle anderen Regeln ziehen zu ihrer Bean; Seite ‚Regeln‘ im Bean-Katalog (21.6) | Regel, Code und Prüfung liegen beieinander |
| **Nucleus/E-46** | Jeder Satz der Regeln und Anleitungen findet sich wieder, mit Nachweis, Sperre und Gegenprüfung (21.7, Zusammenarbeitsmodell 0 Nr. 36). Jeder Chat bekommt mit einem Befehl alles zu seiner Aufgabe (21.8) | nichts Erarbeitetes geht verloren, und jeder Chat arbeitet richtig |
| **Nucleus/E-47** | Der Agent hat eine feste Liste von Werkzeugen mit Grenzen (19.5) und besteht vor jeder Auslieferung den Übungsordner (19.6; Nutzer 25.12.2026, Sitzung AppDesign 0075, im Fenster) | Sicherheit hängt nicht davon ab, wie sich die KI verhält |
| **Nucleus/E-48** | Ein Werkzeug prüft bei jeder Änderung, ob jede Schicht nur benutzt, was sie darf (15.10; Nutzer 25.12.2026, Sitzung AppDesign 0075, im Fenster) | der Aufbau bleibt so, wie er gedacht ist, auch nach vielen Änderungen |
| **Nucleus/E-49** | Der Speicher liest, führt zusammen und schreibt in einem Vorgang, jede Änderung hat ihre eigene Notiz (11.2); alle angebotenen Stile in einer Datei, ein Merkmal wählt aus (8.4); beim Vergleich zählt die Reihenfolge der Schlüssel nicht (11.3) (Nutzer 25.12.2026, Sitzung AppDesign 0075, im Fenster) | Fund aus dem Gutachten von Gemini: Der bisherige Entwurf konnte bei zwei Fenstern, großen Einträgen und Fotos Daten verlieren |
| **Nucleus/E-50** | Der Versuch zur Typprüfung mit `decimal` benutzt den fertigen Prüfer von TypeScript statt eines eigenen Werkzeugs, mit drei Grenzen (22.3; Nutzer 25.12.2026, Sitzung AppDesign 0075, im Chat und im Fenster, Entscheidung an Claude übertragen) | kein eigenes Werkzeug zu pflegen, und keine Abhängigkeit in den Apps |
| **Nucleus/E-51** | fast-check, Stryker und axe-core als Werkzeuge beim Entwickeln, ESLint als Versuch, alle mit drei Grenzen (15.11; Nutzer 25.12.2026, Sitzung AppDesign 0076, im Fenster) | fanden schon in der Probe echte Lücken, und die Apps bleiben unabhängig |
| **Nucleus/E-52** | Bei gleichem Zeitpunkt wählen alle Geräte nach einer festen Regel denselben Wert (11.3; Nutzer 25.12.2026, Sitzung AppDesign 0076, im Fenster) | sonst behielten zwei Geräte auf Dauer verschiedene Werte |
| **Nucleus/E-53** | Gitleaks kommt dazu, Oxlint ersetzt ESLint im Versuch, Sicherheitsprüfung für den Server vorgemerkt (15.11, 18.4; Nutzer 25.12.2026, Sitzung AppDesign 0076, im Fenster) | die Repos sind öffentlich; Oxlint findet dasselbe mit 2 statt 77 Paketen |
| **Nucleus/E-54** | Die Schichten prüft ein eigenes kleines Werkzeug, nicht Oxlint (15.10; Nutzer 26.12.2026, Sitzung AppDesign 0079, im Fenster) | im Vergleich übersah es 1 statt 5 von 17 Schreibweisen, und Oxlint hätte kaum eigenen Code gespart |
| **Nucleus/E-55** | Beans bleiben Funktionen mit `disconnect()`, keine Web Components. Die Prüfung der Schichten meldet CSS-Klassen anderer Beans (15.10; Nutzer 31.12.2026, Sitzung AppDesign 0081, im Fenster) | im Versuch mit `decimal` fielen mit Abschirmung ⓧ, ‚Fertig‘, Bezeichnung und Vorschau aus, ohne sie schützt es nichts |
| **Nucleus/E-56** | Typprüfung nur für die Schnittstellen: Die Typen entstehen aus den Steckbriefen und prüfen die Apps, im Code der Beans stehen keine (15.11; Nutzer 31.12.2026, Sitzung AppDesign 0081, im Fenster) | in den Beans fand sie nichts, was unsere Prüfungen übersahen, in einer App alle 8 eingebauten Fehler |
| **Nucleus/E-25** | Ist am Gerät keine der angebotenen Sprachen eingestellt, gilt Deutsch | Vorgabe des Nutzers |

### 22.2 Technische Festlegungen

Von Claude vorgeschlagen und vom Nutzer entschieden (25.12.2026, Sitzung AppDesign 0076, im Fenster). Vorteil, Nachteil und Alternative stehen in `notes/APD-149 0076 Festlegungen 22.2.md`.

| Nr. | Festlegung | Kapitel |
|---|---|---|
| **Nucleus/E-4** | vier Schichten, Benutzung nur nach unten | 4 |
| **Nucleus/E-5** | gemeinsamer Kern in JavaScript; Java nur auf einem Server | 17, 18 |
| **Nucleus/E-7** | Steckbrief als einzige Quelle, auch für die Regeln einer Bean | 7.3 |
| **Nucleus/E-9** | Anschlüsse immer asynchron | 10 |
| **Nucleus/E-14** | Paket je App liegt im Repo der App, gebaut aus einer festen Fassung | 14.3 |
| **Nucleus/E-16** | Usability gehört dem Framework, mit Zuständigkeiten und Seitenmustern | 8 |

Nucleus/E-6 (ein gemeinsames `ui.js` für alle Apps) ist verworfen. Nucleus/E-10 (Reihenfolge der Apps) steht im Umsetzungsplan.

### 22.3 Offen

| Frage | Wann entschieden |
|---|---|
| Zweck und Einsatzort der Kommerzanwendung | vor ihrem Beginn |
| Technik des Hilfsprogramms für den Agenten | vor seinem Beginn |

## 23. Risiken

| Risiko | Wahrscheinlich | Folge | Gegenmittel |
|---|---|---|---|
| Framework passt nur zu einer Art von App | mittel | nächste App wird teuer | Grundsatz 9, früh eine zweite App |
| Prüfauswahl lässt etwas aus | gering | Fehler kommt beim Nutzer an | im Zweifel voll, spätestens jede fünfte Version, Bericht nennt Ausgelassenes |
| Zu viele Stile und Sprachen | gering | jede sichtbare Änderung muss in allen passen | mit zwei Formen, zwei Farbkombinationen und zwei Sprachen beginnen |
| Zu viele Einstellungen | mittel | Beans werden schwer verständlich | neue Einstellung erst, wenn zwei Apps sie brauchen |
| Ablauf verbirgt zu viel | mittel | Fehlersuche dauert länger | Beschreibung beim Start prüfen, Klartext, Fehlerprotokoll |
| Safari ändert sein Verhalten | mittel | Bedienung am Gerät gestört | Safari-Modell, Messmodus, Rückweg |
| Uhr eines Geräts geht falsch | gering | beim Abgleich gewinnt die ältere Änderung | `changedAt`, Hinweis vor dem Abgleichen, Bericht nennt beide Werte (11.7) |
| Browser löscht Daten von selbst | gering | Datenverlust | dauerhafter Speicher, Backup-Erinnerung |
| Dieses Dokument veraltet | mittel | Chats arbeiten nach falschen Annahmen | 21.1, Prüfung des PDF |

## 24. Glossar

| Begriff | Bedeutung |
|---|---|
| **Ablauf** | Schicht 2, verbindet alles; bei Spring der Anwendungskontext |
| **AD-Bean** | fertiger Baustein der Oberfläche oder ein Dienst mit fester Schnittstelle |
| **Anschluss** | Vertrag mit dem Gerät, in Java ein Interface mit mehreren Implementierungen |
| **Basis** | CSS mit Größen, Anordnung und Bedienungshilfen, gilt in jedem Stil |
| **Beschreibung** | `app.js`, sagt, was die App ist |
| **Container** | Teil des Ablaufs, der Beans und Anschlüsse verbindet |
| **Entwurf** | Bean zum Ausprobieren im Katalog, oft mit dem Namen einer vorhandenen |
| **Fachregel** | reine Funktion mit Wissen der App |
| **Fassung** | unveränderliche Version von AppDesign |
| **Gegenprobe** | Prüfung mit eingebautem Fehler, muss rot werden |
| **Grundlage** | gemeinsame Hilfen ohne eigenes Verhalten |
| **Herkunft** | woher eine Bean kommt: Entwurf, App oder AppDesign |
| **Marke** | kleines Schild mit Symbol und Wort für einen Zustand, bei Apple Badge |
| **Notansicht** | kleine Seite, die erscheint, wenn eine App nicht starten kann |
| **Nutzer, Benutzer** | Nutzer: der Auftraggeber von AppDesign. Benutzer: wer eine App bedient |
| **Nucleus, Zentralkern** | schlanker Kern einer App: Beschreibung und Fachregeln |
| **Paket** | die Beans einer App in einer Datei, gebaut aus einer Fassung; bei Java das ausführbare JAR |
| **Prüf-Griff** | fachliche Schritte einer Bean für Prüfungen |
| **Ring** | Beans benutzen sich im Kreis, nicht erlaubt |
| **Seitenmuster** | fertige Seite aus Beans, z. B. Liste oder Erfassen |
| **Steckbrief** | `bean.json`, sagt, was eine Bean ist, braucht und zusichert |
| **Stil** | austauschbares Aussehen aus Form und Farben, enthält nur Werte; in Java Swing das Look and Feel |
| **Textdatei** | alle sichtbaren Texte einer Sprache; in Java `messages.properties` |
| **Vorgang** | längere Aufgabe mit Fortschritt und Abbrechen |
| **Vorlage** | kleine Beispiel-App, Startpunkt und Prüf-App |

## 25. Quellen

Hier stehen nur die Quellen dieses Dokuments. Alle Quellen zu Aussehen und Bedienung stehen im Quellenverzeichnis des Bean-Katalogs (13.4).

| Quelle | Wofür |
|---|---|
| Enterprise Java, Kursnotizen (Jim Stafford, 14.02.2026), S. 24–38, 184–231, 274–277, 298–299, 404–421, 514–519, 628–671, 854–858, 905–913, 1064–1093, 1112–1114; Kapitel 134 und 156 | Grundsätze 1, 2, 9, Schichten, Prüfarten, wiederholbare Schritte, Fehlerberichte, Tag und Zeitpunkt, Weg eines Befehls, Prüfen von Dateien |
| Spring Boot Reference 3.2.2 (19.01.2024), S. 7, 31–33, 54–63, 115, 158–159, 239–248, 443, 473–511, 861–864; Abschnitte 5.2, 7.1.1, 7.2, 7.3, 7.5, 13.2, 13.9 | Grundsätze 3, 5, 17, Andocken, Umstieg, Einstellungen, Umgebungen, Sprachen, Zustand der App, Auskunft, Abkündigung |
| Spring Framework Documentation 6.0 (16.11.2022), S. 2–3, 27, 41, 53–73, 95, 203, 477, 588–660, 706–743, 977–979, 1233–1296, 1348–1363; Abschnitt 4.1 | Grundsätze 4, 6, 7, Ereignisse, Transaktionen, Lebensdauer, Fehlerarten, Zeitgesteuertes, Prüfregeln |
| Spring Modulith 2.1.1, Quellcode von `spring-modulith-junit` | Prüfauswahl |
| Book of Vaadin 14 (10.09.2019), S. 19–27, 95–149, 286–294, 313–350, 424, 630–655, 798–807; Abschnitte 7.2, 7.7, 23.7, 25.2 | Komponenten, Formulare, Eingabefelder, Stufen und Marken, Prüf-Griff, Navigation, Bildvergleich, Sprachen |
| [Harness engineering for coding agent users](https://martinfowler.com/articles/harness-engineering.html), [Demystifying evals for AI agents](https://anthropic.com/engineering/demystifying-evals-for-ai-agents), [Writing tools for agents](https://anthropic.com/engineering/writing-tools-for-agents), Zusammenfassungen gelesen am 25.12.2026 | Werkzeuge und Übungsordner des Desktop-Agenten (19.5, 19.6) |

**Erprobt** am 24.12.2026 mit den Programmen in `notes/rebuild/code/`, in Chromium und WebKit, soweit ein Browser nötig ist:

| Was | Ergebnis |
|---|---|
| Container, gleiche Namen, Bedarf, Prüfauswahl | alle Fälle richtig, ein Ring wird mit seinem Weg gemeldet; zwei Felder behalten je ihren Wert, beim Schließen wird in umgekehrter Reihenfolge beendet (25.12.2026) |
| Weg eines Befehls, Eingabefelder, Farbpaare, letzte Schritte (25.12.2026) | alle Fälle richtig, eingebaute Fehler werden rot |
| Notansicht (25.12.2026) | ohne sie zeigt das Reiselogbuch bei einem Startfehler eine leere Seite; das Muster zeigt sie in beiden Browsern und sichert die Daten. Code: `notes/rebuild/code/rescue.js` |
| Beispiel Packliste | läuft in beiden Sprachen, jeder Schlüssel hat einen Text |
| Texte und Wörter | ein fehlender Text, ein falscher Platzhalter und ein gemeinsames Wort ohne Rolle werden rot |
| Stile am Reiselogbuch | Schaltflächen bleiben in jedem Stil gleich hoch |
| Stil beim Start und beim Wechsel (25.12.2026) | jedes gezeichnete Bild zeigt von Anfang an den gewählten Stil, auch bei langsam geladener Datei; ein nicht mehr angebotener Stil fällt auf die Vorgabe zurück |
| Speicher | `localStorage` fasst 5,24 Millionen Zeichen für alle Apps einer Adresse zusammen; die Datenbank nahm einen einzelnen Eintrag mit 8 Millionen |
| Speicher, neu gefasst (25.12.2026) | zwei Fenster gleichzeitig 20 von 20 Runden richtig, Eintrag mit 6 Millionen Zeichen, Foto, Abbruch und altes Löschen in Ordnung; ohne die Notiz wären in WebKit nur 3 von 25 abgebrochenen Änderungen erhalten geblieben |
| Fehlerprotokoll | Fehler in Ereignissen und Promises werden festgehalten, ein Name in der Meldung steht nicht darin |
| Zusammenführen, Vorgänge | mit und ohne gemeinsamen Stand, Konflikt, Wiederholung und Abbruch richtig; mit je 20.000 ausgedachten Fällen haben danach alle Geräte denselben Stand (25.12.2026) |
| Fertige Werkzeuge (25.12.2026) | fast-check fand den Fehler bei gleichem Zeitpunkt, Stryker zwei ungeprüfte Regeln der Prüfauswahl, beides behoben. Gitleaks fand in der ganzen Geschichte beider öffentlichen Repos kein Geheimnis. Einzelheiten: `notes/APD-149 0076 Werkzeuge.md` und `notes/APD-149 0076 Werkzeugtipps Gemini.md` |
| Tag und Zeitpunkt (25.12.2026) | in vier Zeitzonen richtig, auch über Zeitumstellung und Schaltjahr; geht eine Uhr eine Stunde nach, gewinnt trotzdem die spätere Änderung |

## Änderungsverlauf

| Version | Datum | Änderung |
|---|---|---|
| 1.2.0 | 31.12.2026 | Keine Web Components, Typprüfung nur für die Schnittstellen (Nucleus/E-55, Nucleus/E-56), Prüfung fremder CSS-Klassen (15.10) |
| 1.1.1 | 31.12.2026 | Gemeinsame Prüfung der Eingabefelder ist gebaut, 7.9 nennt ihre Datei (Umsetzungsplan 2.1) |
| 1.1.0 | 26.12.2026 | Eigene Prüfung der Schichten statt Oxlint (15.10, 15.11, 22.3, Nucleus/E-54; Nutzer 26.12.2026, Sitzung AppDesign 0079, im Fenster); Nachträge aus Etappe 1: weitere Felder im Steckbrief (7.3), Vorbilder einer App (13.4) |
| 1.0.0 | 25.12.2026 | Freigegeben, Inhalt wie 0.31.0 (Nutzer 25.12.2026, Sitzung AppDesign 0077, im Fenster) |
| 0.31.0 | 25.12.2026 | Die sechs technischen Festlegungen in 22.2 gelten (Nucleus/E-4, Nucleus/E-5, Nucleus/E-7, Nucleus/E-9, Nucleus/E-14, Nucleus/E-16; Nutzer 25.12.2026, Sitzung AppDesign 0076, im Fenster) |
| 0.30.0 | 25.12.2026 | Gitleaks als Werkzeug, Oxlint statt ESLint im Versuch (15.11, 22.3), Sicherheitsprüfung für den Server vorgemerkt (18.4), nach Tipps von Gemini (Nucleus/E-53; Nutzer 25.12.2026, Sitzung AppDesign 0076, im Fenster) |
| 0.29.0 | 25.12.2026 | Fertige Werkzeuge mit drei Grenzen (15.11, 22.3, Nucleus/E-51), feste Regel bei gleichem Zeitpunkt (11.3, Nucleus/E-52; Nutzer 25.12.2026, Sitzung AppDesign 0076, im Fenster) |
| 0.28.0 | 25.12.2026 | Versuch zur Typprüfung mit dem fertigen Prüfer von TypeScript, mit drei Grenzen (15.5, 22.3, Nucleus/E-50; Nutzer 25.12.2026, Sitzung AppDesign 0075, im Chat und im Fenster, Entscheidung an Claude übertragen) |
| 0.27.0 | 25.12.2026 | Speicher neu gefasst (11.2), alle Stile in einer Datei ohne Nachladen (8.3, 8.4, 14.2, 14.3), Vergleich ohne Reihenfolge der Schlüssel (11.3), nach dem Gutachten von Gemini (Nucleus/E-49; Nutzer 25.12.2026, Sitzung AppDesign 0075, im Fenster) |
| 0.26.0 | 25.12.2026 | Schichten werden automatisch geprüft (4.1, 15.1, 15.10), nach der Bewertung durch Grok (Nucleus/E-48; Nutzer 25.12.2026, Sitzung AppDesign 0075, im Fenster) |
| 0.25.0 | 25.12.2026 | Desktop-Agent: feste Werkzeugliste (19.5) und Übungsordner (19.6), nach einem Hinweis zu Harness Engineering (Nucleus/E-47; Nutzer 25.12.2026, Sitzung AppDesign 0075, im Fenster) |
| 0.24.0 | 25.12.2026 | Das Zusammenarbeitsmodell wird 1:1 übernommen statt nach dem Umbau gekürzt (21.5, Nucleus/E-44; Nutzer 25.12.2026, Sitzung AppDesign 0075, im Fenster) |
| 0.23.0 | 25.12.2026 | Neue Namen der Dokumente: Designmodell statt Designrichtlinie, alle Dateien ohne ‚README - ‘ (7.8, 14.1, 21.3, 21.6); `CLAUDE.md` in der Dateiliste einer App (5.1); Nutzer 25.12.2026, Sitzung AppDesign 0075, im Fenster |
| 0.22.0 | 25.12.2026 | Das Arbeitsmodell steht nur noch im Zusammenarbeitsmodell 3.33.0, hier bleiben Verweise (21.2, 21.4, 21.7, Nucleus/E-30); Seite ‚Dokumente‘ im Bean-Katalog (13.1); Nutzer 25.12.2026, Sitzungen AppDesign 0063 und 0075 |
| 0.21.0 | 25.12.2026 | Designrichtlinie nach dem Umbau (21.6), Nachweis für jeden Satz der Regeln und Anleitungen (21.7), alles zur Aufgabe mit einem Befehl und Probe mit einem frischen Chat (21.8), Feld `notes` im Steckbrief (7.3), Seite ‚Regeln‘ (13.1); Nutzer 25.12.2026, Sitzung AppDesign 0063, im Chat |
| 0.20.1 | 25.12.2026 | Dateien für den Nutzer tragen die Version im Namen (21.2; Nutzer 25.12.2026, Sitzung AppDesign 0063, im Chat) |
| 0.20.0 | 25.12.2026 | Das Zusammenarbeitsmodell: eigenes Dokument, kürzere Neufassung mit fünf Sicherungen (21.5; Nutzer 25.12.2026, Sitzung AppDesign 0063, im Chat) |
| 0.19.2 | 25.12.2026 | Fachbücher werden nur bei Bedarf und einzeln geholt (13.4; Nutzer 25.12.2026, Sitzung AppDesign 0063, im Chat) |
| 0.19.1 | 25.12.2026 | Die Fachbücher liegen im privaten Repo `Kompendien` (13.4; Nutzer 25.12.2026, Sitzung AppDesign 0063, im Chat) |
| 0.19.0 | 25.12.2026 | Code im Konzept kommt aus geprüften Dateien. Innerer Code fällt heraus, sobald er gebaut ist, Beispiele bleiben (21.2; Nutzer 25.12.2026, Sitzung AppDesign 0063, im Chat) |
| 0.18.0 | 25.12.2026 | Alle fünf Fachbücher ganz gelesen, daraus 15 Punkte: Lebensdauer einer Bean, dabei ein Fehler im Container berichtigt (6.5), fester Weg jedes Befehls (6.9), Eingabefelder (7.9), Stufen, Farbpaare und Marken (8.17), Notansicht (16.7), technische Auskunft (16.2) und kleinere Ergänzungen in 6.1, 7.3, 8.13, 10, 11.3, 11.5, 15.3, 15.5 und 18.2 (Nutzer 25.12.2026, Sitzung AppDesign 0063, im Chat) |
| 0.17.1 | 25.12.2026 | Testversion nur bei großen Änderungen und nach Rückfrage (16.6; Nutzer 25.12.2026, Sitzung AppDesign 0063, im Chat) |
| 0.17.0 | 25.12.2026 | Abgleich mit den bisherigen Regeln und den fünf Fachbüchern, sieben Ergänzungen: Ebenen (8.12), Farben (8.13), leere Ansichten (8.14), nicht mögliche Aktionen (8.15), Ausgabe (8.16), Tag und Zeitpunkt (11.7), Testversion (16.6) (Nutzer 25.12.2026, Sitzung AppDesign 0063, im Chat) |
| 0.16.0 | 25.12.2026 | Vier Regeln für Meldungen (8.11; Nutzer 25.12.2026, Sitzung AppDesign 0063, im Chat) |
| 0.15.2 | 25.12.2026 | Jede PDF wird vor dem Weitergeben als Leser durchgesehen (21.2; Nutzer 25.12.2026, Sitzung AppDesign 0063, im Chat) |
| 0.15.1 | 25.12.2026 | PDF: Seitenzahlen im Inhaltsverzeichnis (Nutzer 25.12.2026, Sitzung AppDesign 0063, im Chat), Verweise im Text antippbar, Bilder bei ihrer Überschrift, kurze Tabellen auf einer Seite, größere Diagramme |
| 0.15.0 | 25.12.2026 | Ordnerstruktur auf Englisch (7.8, 14.1; Nutzer 25.12.2026, Sitzung AppDesign 0063, im Chat); der Weg dorthin steht im Umsetzungsplan, Schritte 1.6 und 4.5 |
| 0.14.0 | 24.12.2026 | Sicherung des Projekts auf Nachfrage (16.5; Nutzer 24.12.2026, Sitzung AppDesign 0063, im Chat) |
| 0.13.0 | 24.12.2026 | Namen an einer Stelle (7.8), vorher verstreut über 3, 12.3 und 20 (Frage des Nutzers 24.12.2026, Sitzung AppDesign 0063); zwei geplante Werkzeuge englisch benannt |
| 0.12.0 | 24.12.2026 | Mehrere Chats gleichzeitig: ein Chat je Bean (21.4; Nutzer 24.12.2026, Sitzung AppDesign 0063, im Chat) |
| 0.11.1 | 24.12.2026 | PDF: Tipp oben rechts auf ‚↑ Inhalt · Nucleus-Modell‘ springt zum Inhaltsverzeichnis (Nutzer 24.12.2026, Sitzung AppDesign 0063, im Chat) |
| 0.11.0 | 24.12.2026 | Typprüfung beim Bauen als Versuch mit `decimal` (15.5, 22.3; Nutzer 24.12.2026, Sitzung AppDesign 0063, im Chat) |
| 0.10.0 | 24.12.2026 | Fünf Festlegungen vom Nutzer entschieden (24.12.2026, Sitzung AppDesign 0063, im Chat): Prüfen, Speicher, Stil, Fehlerprotokoll, Adresse (22.1). Der Agent bekommt eine eigene Adresse (16.1). Doppelte Aussage zu zwei Fenstern entfernt |
| 0.9.0 | 24.12.2026 | Querprüfung aller Dateien, Absätze und Namen (Nutzer 24.12.2026, Sitzung AppDesign 0063): Gesten und Bedienwege (8.10), zwei Fenster (11.3), Prüfregeln (15.5), Tageswechsel (16.4), wo welches Wissen steht (21.3) |
| 0.8.0 | 24.12.2026 | Frage des Nutzers (24.12.2026, Sitzung AppDesign 0063): Übersicht, wo welches Referenzdokument liegt, und Reihenfolge beim Nachsehen (13.4) |
| 0.7.0 | 24.12.2026 | Frage des Nutzers (24.12.2026, Sitzung AppDesign 0063): Vorbilder und Quellen haben einen festen Platz im Steckbrief und im Bean-Katalog (7.3, 13.4) |
| 0.6.0 | 24.12.2026 | Frage des Nutzers (24.12.2026, Sitzung AppDesign 0063): gleiche Aktion, gleiches Wort in allen Apps und Sprachen (9.7), was je App und was für alle gilt (9.8). Eine App kann gemeinsame Texte nicht mehr überschreiben (9.2). Konzept und Umsetzungsplan stehen im Bean-Katalog immer in der letzten Version |
| 0.5.0 | 24.12.2026 | Vollständiger Abgleich mit Designrichtlinie, 89 Regeln, Safari-Erfahrungen und Zusammenarbeit (Nutzer 24.12.2026, Sitzung AppDesign 0063). Neu: Bedienungshilfen (8.8), Rahmen, Rollen und Tastatur (8.9), Offline und neue Version (16.4). Berichtigt: Zusammenführen ohne gemeinsamen Stand (11.3), Neuladen und Start (6.7), Anordnung nach Platz statt nach Gerät (8.6), Kennung der App im Stil-Code (8.4), Kontrast wie in der Regel (8.5). Ersatzsprache ist Deutsch statt Englisch (Nucleus/E-25) |
| 0.4.0 | 24.12.2026 | Neu als Zielbild geschrieben (Nutzer 24.12.2026, Sitzung AppDesign 0063): ohne Ausgangslage und Umsetzung, die kommen in den Umsetzungsplan. Neu sind Texte und Sprachen (9), Betrieb (16), Kommerzanwendung (18) und Agent (19), dazu Einstellungen (5.6), Navigation (6.7), längere Vorgänge (6.8), Speichern und Abgleich (11.2, 11.3, 11.5), der Weg zur fertigen Bean (12.2), App anlegen und heben (14.6, 14.7), Bildvergleich, Grenzwerte und Safari (15.7 bis 15.9). Grundsätze sind durchgezählt statt mit G-n benannt. Kapitel neu nummeriert |
| 0.3.0 | 24.12.2026 | Rückmeldung des Nutzers (24.12.2026, Sitzung AppDesign 0063): neues Kapitel 9 ‚Oberfläche und Usability‘ mit Zuständigkeiten, Seitenmustern und austauschbaren Stilen aus Basis, Form und Farben (Nucleus/E-15); Grundsätze G-14 und G-15; Schritt 7 ‚Stile‘; klargestellt, dass vorhandene Beans ihre Namen behalten (12.3). Kapitel ab 9 sind um eins verschoben |
| 0.2.0 | 24.12.2026 | Rückmeldung des Nutzers (24.12.2026, Sitzung AppDesign 0063): neuer Name ‚Zentralkern-Architektur (Nucleus-Modell)‘, vorher ‚Bauplan‘; gleiche Namen für Beans erlaubt (11.3); eine App lädt nur ihre Beans (13.3), das ersetzt Nucleus/E-6; neues Kapitel 12 zum Bean-Katalog als Drehscheibe, Änderungslog gebaut (12.3). Kapitel ab 12 sind um eins verschoben |
| 0.1.0 | 24.12.2026 | Erste Fassung zur Freigabe (Nutzer 24.12.2026, Sitzung AppDesign 0063): Ziele, vier Schichten, Andocken, Prüfen, Umsetzung in neun Schritten. Ersetzt `arbeit/APD-149 0063 Gesamtkonzept Framework.md` |
