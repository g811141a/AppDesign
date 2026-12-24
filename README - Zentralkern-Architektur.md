# Zentralkern-Architektur (Nucleus-Modell)

**Version 0.3.0** · Stand 24.12.2026 · Entwurf zur Freigabe

## 0. Über dieses Dokument

Die Zentralkern-Architektur beschreibt, wie AppDesign als Framework aufgebaut ist, wie Apps darauf entstehen und wie es weitergebaut wird. Im Zentrum jeder App steht ein schlanker Kern, der **Nucleus**. Dieses Dokument ist die gemeinsame Arbeitsunterlage für alle Chats und alle, die daran entwickeln.

| | |
|---|---|
| **Name** | **Zentralkern-Architektur (Nucleus-Modell)** – in Chats genügt einer der beiden Namen, z. B. ‚laut Zentralkern-Architektur 8.3‘ oder ‚ergänze das Nucleus-Modell‘ |
| **Quelle** | `README - Zentralkern-Architektur.md` im Repo AppDesign |
| **PDF** | `katalog/zentralkern-architektur.pdf`, im Bean-Katalog ganz oben unter ‚Grundlagen‘, darunter die Änderungen aller Beans |
| **Gilt für** | AppDesign und alle Apps, die darauf bauen |
| **Freigabe** | Version 1.0.0 gibt der Nutzer frei. Bis dahin ist alles Künftige ein Vorschlag |

**Abgrenzung zu den anderen Unterlagen.** Jede Aussage steht nur an einer Stelle:

| Unterlage | Beantwortet |
|---|---|
| **Zentralkern-Architektur** | Wie ist das Framework aufgebaut, und wohin entwickelt es sich? |
| Designrichtlinie allgemein | Wie sieht etwas aus, wie verhält es sich, welche Regeln (R-…) gelten? |
| Zusammenarbeit allgemein | Wie arbeiten Nutzer und Claude zusammen? |
| Bean-Katalog | Was kann eine Bean, wie probiere ich sie aus, was hat sich geändert? |
| Backlog | Was ist als Nächstes zu tun? |

Widersprechen sich dieses Dokument und die Designrichtlinie, gilt bis zur Freigabe von 1.0.0 die Designrichtlinie.

**Was du lesen solltest:**

| Du willst … | Kapitel |
|---|---|
| einen Überblick | 1, 2, 5 |
| eine App bauen | 5, 6, 9, 11, 15 |
| eine Bean bauen oder ändern | 5, 8, 9, 12, 13, 15 |
| eine Bean ausprobieren oder eine Änderung testen | 13 |
| Aussehen, Bedienung oder einen neuen Stil planen | 9 |
| Speicher, Dateien oder einen Server anbinden | 10, 11, 17 |
| veröffentlichen | 14, 15 |
| den Umbau planen | 3, 19, 21, 22 |

**Kennzeichnung:** **[heute]** gibt es schon · **[geplant]** wird mit den Schritten in Kapitel 19 gebaut · **[offen]** ist noch zu entscheiden. Namen in geplantem Code sind Vorschläge.

## 1. Auf einen Blick

1. Eine **App** beschreibt nur, was sie einmalig macht: Daten, Fachregeln, Einstellungen.
2. Der **Ablauf** verbindet alles: Er startet, speichert, zeichnet neu und ruft die App, wenn etwas zu entscheiden ist.
3. **Beans** sind fertige, in sich geschlossene Bausteine der Oberfläche. Sie werden einmal gründlich geprüft und dann nur noch benutzt.
4. **Anschlüsse** sind die einzigen Stellen, die mit dem Gerät sprechen: Speicher, Dateien, Teilen, Netz.
5. Neue Beans und Anschlüsse **docken an**, ohne dass vorhandene Teile geändert werden. Auch eine Bean mit dem Namen einer vorhandenen ist erlaubt.
6. Eine App **lädt nur die Beans, die sie wirklich braucht**.
7. Der **Bean-Katalog** ist die Drehscheibe: nachsehen, ausprobieren, Änderungen testen.
8. **Usability** ist eingebaut. Das **Aussehen** ist austauschbar: Der Benutzer wählt einen Stil, Größen und Bedienung bleiben gleich.

![Der Nucleus im Zentrum, darum Ablauf, Beans und Anschlüsse](katalog/zentralkern.svg)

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

**Auftrag (Nutzer, 24.12.2026):** AppDesign wird ein zukunftsfähiges Framework, mit dem Apps schnell und kostengünstig entstehen. Fehlende Funktionen lassen sich jederzeit leicht andocken. Der Testaufwand sinkt drastisch. Eine native App ist vorerst kein Thema, wird aber mitgedacht.

| Ziel | Woran wir es messen |
|---|---|
| Neue Apps schnell bauen | Eine einfache App besteht nur aus Beschreibung und Fachregeln, ohne eigenes Speichern, Zeichnen oder Suchen von Elementen |
| Leicht andocken | Eine neue Bean braucht nur einen neuen Ordner, keine Änderung an vorhandenen Beans |
| Schlanke Apps | Eine App enthält nur die Beans, die sie nennt, und was diese brauchen |
| Immer aktueller Katalog | Jede geänderte Bean steht mit ihrer Version im Änderungslog |
| Gut bedienbar ohne eigenes Zutun | Eine neue App erfüllt 9.1 allein durch ihre Beschreibung |
| Austauschbares Aussehen | Ein neuer Stil ist eine kleine Datei nur mit Werten, ohne Änderung an Beans oder Apps |
| Einmal prüfen | Unveränderte Beans werden nicht noch einmal geprüft |
| Schnelle Rückmeldung | Alle Fachregeln einer App sind in unter 5 Sekunden geprüft |
| Kürzere Prüfläufe | Eine reine App-Version braucht etwa halb so lang wie heute (heute rund 3 Stunden für beide Browser) |
| Nativ möglich | Schicht 1 und 2 enthalten keinen Namen des Browsers |

**Rangfolge bei Zielkonflikten:** Qualität vor Token vor Zeit (Zusammenarbeit).

**Nicht das Ziel:** ein eigenes Server-Framework, Apps ganz ohne Code, eine native App zum jetzigen Zeitpunkt.

**Geplante Apps und was sie brauchen:**

| App | Form | Braucht zusätzlich |
|---|---|---|
| Reiselogbuch **[heute]** | Liste und Inhalt, offline | – |
| Reise-Packliste | Liste und Inhalt, offline | Abhaken, Stückzahlen |
| Kommerzanwendung | Listen, Formulare, mehrere Benutzer | Server, Datenbank, Anmeldung (17.1) |
| Desktop-Agent | Aufträge und Ergebnisse | Zugriff auf Dateien des Mac (17.2) |

## 3. Ausgangslage [heute]

**Was schon trägt:**
- **Feste Fassungen:** Jede App lädt eine unveränderliche Version von AppDesign (`fassung/X.Y.Z/`) und hebt sie, wann sie will.
- **Ein Namensraum:** `ui.js` macht nur `AD` öffentlich, erlaubte Namen stehen in `schnittstelle.json` (R-1.14).
- **35 AD-Beans** mit einheitlicher Schnittstelle, 34 davon in `ui.js`, eine im Service Worker, alle im Bean-Katalog zum Ausprobieren.
- **Umfangreiche Prüfungen** in Chromium und WebKit mit Gegenproben.

**Was fehlt:**

| Befund | Zahl |
|---|---|
| Alles steckt in einer Datei | `ui.js` mit 6611 Zeilen, jede App lädt sie ganz (rund 510 KB, dazu 110 KB Aussehen) |
| Jede App verdrahtet die Beans selbst | 43 % der Vorlage, 17 % des Reiselogbuchs |
| Der gemeinsame Kern benutzt selbst Beans | dadurch kann fast jede Änderung fast jede Bean treffen (91 %) |
| Beans bilden einen Ring | genau einer, mit 9 Beans (8.7) |
| Aussehen nur teilweise einer Bean zugeordnet | 42 % der CSS-Regeln |
| Aussehen noch nicht austauschbar | Farben zu gut 90 % über Variablen, aber alle 63 Rundungen und die Schriftart fest eingetragen |
| Gerätezugriffe verstreut | acht Abschnitte in `ui.js` |
| Allgemeines Verhalten nur in der App geprüft | 36 % der Prüfzeit |
| Katalog nicht immer nachgezogen | bei 40 von 63 Bean-Änderungen fehlte die Version im Verlauf der Bean; seit 5.26.0 behoben (13.3) |

## 4. Grundsätze

| | Grundsatz | Warum | Vorbild |
|---|---|---|---|
| **G-1** | Was fertig geprüft ist, wird nicht noch einmal geprüft | spart den größten Teil des Testaufwands | Kursnotizen, S. 25 |
| **G-2** | Das Framework ruft die App, nicht umgekehrt | der Ablauf steht einmal, nicht in jeder App | Spring: Inversion of Control |
| **G-3** | Gute Vorgaben, die sofort zurücktreten | der Normalfall kostet nichts, die Ausnahme bleibt möglich | Spring Boot: Autokonfiguration |
| **G-4** | Benutzt wird nur nach unten, nie im Ring | eine Änderung bleibt überschaubar | Spring, Spring Modulith |
| **G-5** | Jede Bean sagt, was sie braucht | Werkzeuge können Reihenfolge und Prüfungen ableiten | Spring Boot: Starter |
| **G-6** | Fachregeln kennen weder Oberfläche noch Gerät | in Millisekunden prüfbar und überall verwendbar | Spring: Unit-Tests ohne Container |
| **G-7** | Das Gerät nur über Anschlüsse | Speicher oder Teilen lassen sich austauschen | Spring: austauschbare Datenzugriffe |
| **G-8** | Das Innere einer Bean bleibt innen | Umbauten brechen weder Apps noch Prüfungen | Vaadin: Composite, Page Object |
| **G-9** | Allgemein wird, was zwei Apps brauchen | sonst passt das Framework nur zu einer App | Kursnotizen, S. 36 |
| **G-10** | Namen und Verhalten nach Apple | vertraut in der Bedienung, leichter Weg zu nativ | Human Interface Guidelines |
| **G-11** | Geladen wird nur, was gebraucht wird | schlanke Apps, weniger mögliche Fehlerquellen | Spring Boot: nur genannte Starter |
| **G-12** | Gleicher Name, gleiche Aufgabe: die nächste Bean gilt | anpassen, ohne etwas umzubauen | Spring: Beans überschreiben |
| **G-13** | Der Katalog zeigt immer den wahren Stand | alle arbeiten mit derselben Auskunft | Vorgabe des Nutzers |
| **G-14** | Usability gehört dem Framework | jede App ist gut bedienbar, Verbesserungen kommen allen zugute | Vorgabe des Nutzers |
| **G-15** | Das Aussehen ist austauschbar, Größen und Bedienung nicht | viele Stile, ohne Beans zu ändern | Java Swing: Look and Feel |

## 5. Architektur

### 5.1 Wer darf wen benutzen

| | App | Ablauf | Beans | Anschlüsse | Grundlage |
|---|---|---|---|---|---|
| **App** | – | ja | nur Einstellungen über den Ablauf, eigene Inhalte | nein | Hilfen für Text und Datum |
| **Ablauf** | fragt über die Beschreibung | – | ja, über ihre Schnittstelle | ja | ja |
| **Beans** | nein | nein, sie melden Ereignisse | ja, wenn im Steckbrief genannt, ohne Ring | ja, wenn genannt | ja |
| **Anschlüsse** | nein | nein | nein | nein | ja |
| **Grundlage** | nein | nein | nein | nein | – |

Die **Grundlage** ist keine eigene Schicht, sondern der Werkzeugkasten darunter: Symbole, HTML sicher setzen, Kalenderrechnung, Farben und Abstände. Sie ist klein und ändert sich selten, denn jede Änderung an ihr löst einen vollen Prüflauf aus.

### 5.2 Wohin gehört mein Code?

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

### 5.3 Zwei Beispiele

- **‚Quartier wie am Vortag‘** ist eine Fachregel des Reiselogbuchs. Sie rechnet aus zwei Tagen ein Quartier aus und weiß nichts vom Bildschirm.
- **‚Tausenderpunkt beim Tippen‘** ist allgemeine Bedienung und gehört in die Bean `decimal`. Die App sagt nur: Einheit €, zwei Nachkommastellen.

## 6. Schicht 1: die App (Nucleus) [geplant]

Der **Nucleus** ist der schlanke Kern jeder App und ihr oberstes Steuerelement: Er beschreibt und entscheidet, ausgeführt wird im Ablauf.

### 6.1 Dateien einer App

```
Packliste/
  index.html         nur Rahmen: lädt AppDesign, rules.js und app.js
  app.js             Beschreibung der App
  rules.js           Fachregeln, reine Funktionen
  rules.cases.json   Prüffälle der Fachregeln: Eingabe und erwartetes Ergebnis
  manifest.json      Name und Symbol auf dem Home-Bildschirm
  sw.js              Offline-Betrieb, 5 Zeilen
  lib/               Paket aus AppDesign: nur die nötigen Beans und Stile, vom Werkzeug gebaut
  tests/             Prüfungen der App
```

### 6.2 Die Beschreibung

Ein vollständiges Beispiel für die Packliste:

```js
const app = AD.createApplication({
  name: 'Packliste', version: '0.1.0', requires: '5.30.0',

  // nur diese Beans kommen in die App, dazu automatisch alles, was sie brauchen
  uses: ['application', 'storage', 'sidebarlist', 'navigationbar', 'searchfield', 'commands', 'swipeactions', 'scrollanchor',
    'textview', 'decimal', 'validation', 'autosave', 'recentlydeleted', 'backup'],

  model: {
    key: 'packliste.v1', format: 1, nouns: ['Packliste', 'Packlisten', 'Packlisten'],
    fields: {
      title: { type: 'text', label: 'Reise', required: 'Bitte einen Namen eingeben.' },
      days: { type: 'decimal', label: 'Reisetage', maximumFractionDigits: 0, value: 7 },
    },
    items: {
      nouns: ['Gegenstand', 'Gegenstände', 'Gegenständen'],
      fields: {
        title: { type: 'text', label: 'Gegenstand', required: 'Bitte etwas eingeben.' },
        perDay: { type: 'decimal', label: 'Stück je Tag' },
        packed: { type: 'toggle', label: 'Gepackt' },
      },
    },
  },

  list: { detail: trip => { const p = rules.progress(trip.items); return `${p.done} von ${p.all} gepackt`; } },

  detail: {
    sections: trip => [{
      items: rules.sorted(trip.items),
      row: item => ({ title: item.title, value: `${rules.quantity(item, trip.days)} Stück`, checked: item.packed }),
    }],
  },

  commands: [
    { id: 'trip.unpack', label: 'Alles auspacken', icon: 'rotate-ccw',
      execute: (trip, app) => app.data.update(trip, t => t.items.forEach(x => { x.packed = false; })) },
  ],
});

app.launch();
```

**Mit den genannten Beans ohne weiteren Code dabei:** Liste mit Suche, Fenster zum Anlegen und Bearbeiten mit Pflichtfeldern, automatisches Speichern, Löschen mit ‚Zuletzt gelöscht‘, Backup und Abgleich, heller und dunkler Modus, große Schrift, Offline-Betrieb.

| Teil | Inhalt | Pflicht |
|---|---|---|
| `name`, `version`, `requires` | Name, Version der App, benötigte Fassung von AppDesign | ja |
| `uses` | die Beans, die die App braucht, sonst nichts (14.3) | ja |
| `model` | Speicherschlüssel, Version des Datenformats, Felder mit Art, Bezeichnung, Vorgabe und Pflichttext | ja |
| `list` | was in einer Zeile der Liste steht, Sortierung, Abschnitte | nein |
| `detail` | Abschnitte des Inhalts | nein |
| `commands` | Befehle, die AppDesign nicht mitbringt | nein |
| `output` | Inhalt von Vorschau und PDF | nein |
| `appearance` | angebotene Formen und Farben, die erste ist die Vorgabe (9.4) | nein |
| `beans` | abweichende Einstellungen einzelner Beans | nein |

### 6.3 Fachregeln

```js
// rules.js – Fachregeln der Packliste: reine Funktionen, kein Browser, kein AppDesign
const rules = {
  // Stückzahl: fest oder je Tag, höchstens max
  quantity: (item, days) => item.perDay ? Math.min(item.max ?? Infinity, Math.ceil(item.perDay * days)) : item.count ?? 1,
  // Fortschritt für die Liste: ‚3 von 12 gepackt‘
  progress: items => { const done = items.filter(x => x.packed).length; return { done, all: items.length, complete: items.length > 0 && done === items.length }; },
  // Offene zuerst, darin nach Bezeichnung
  sorted: items => [...items].sort((a, b) => Boolean(a.packed) - Boolean(b.packed) || a.title.localeCompare(b.title, 'de')),
};
```

Die Prüffälle stehen als Daten daneben. Damit sind sie in jeder Sprache verwendbar, auch in einer späteren nativen App:

```json
[
  { "rule": "quantity", "args": [{ "perDay": 1, "max": 7 }, 10], "expect": 7 },
  { "rule": "quantity", "args": [{ "perDay": 0.5 }, 5], "expect": 3 },
  { "rule": "quantity", "args": [{}, 5], "expect": 1 },
  { "rule": "progress", "args": [[{ "packed": true }, {}]], "expect": { "done": 1, "all": 2, "complete": false } },
  { "rule": "progress", "args": [[]], "expect": { "done": 0, "all": 0, "complete": false } }
]
```

### 6.4 Was im Nucleus verboten ist

`document`, `window`, `localStorage`, `navigator`, eigenes Speichern, eigenes Neuzeichnen. Fachregeln laufen in der Prüfung in einer leeren Umgebung ohne diese Namen. Wer sie trotzdem benutzt, bekommt sofort einen Fehler (erprobt, 15.4).

### 6.5 Wenn eine App mehr braucht

1. **Einstellen:** Die Bean kann es schon, `beans` setzt einen anderen Wert.
2. **Eigene Ansicht:** `detail` liefert für einen Abschnitt eigenes HTML.
3. **Gleicher Name:** Die App meldet eine eigene Bean mit dem Namen der vorhandenen an und ersetzt oder erweitert sie (12.3).
4. **Andocken:** Eine zweite App braucht es auch, dann wird es eine Bean in AppDesign.

## 7. Schicht 2: der Ablauf [geplant]

Der Ablauf ist die gemeinsame Verdrahtung, die heute jede App selbst schreibt. Er baut auf der vorhandenen Bean `application` auf.

### 7.1 Aufgaben

| Aufgabe | Was geschieht |
|---|---|
| Starten | Beschreibung prüfen, Teile verbinden, Daten laden, Ansicht zeigen |
| Daten halten | ein einziger Stand im Speicher der Seite, alle lesen denselben |
| Speichern | nach jeder Änderung, beim Verlassen der App und beim Schließen eines Fensters |
| Neu zeichnen | nur die betroffenen Ansichten, einmal je Änderung |
| Navigieren | Liste, Inhalt, Zurück, Drehen |
| Befehle ausführen | eigene der App und mitgebrachte (Anlegen, Bearbeiten, Löschen, Suchen, Backup) |
| Fehler melden | verständlich für den Nutzer, genau für den Entwickler |

### 7.2 Start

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
  F->>S: read(key)
  S-->>F: Text oder null
  F->>F: Format prüfen, bei Bedarf anheben
  F->>B: erste Ansicht zeichnen
```

Eine falsche Beschreibung fällt in Schritt 3 auf, mit Klartext: ‚Feld days: Art decimall gibt es nicht, gemeint ist decimal?‘

### 7.3 Eine Änderung

Daten fließen immer im selben Kreis. Niemand ändert etwas an dieser Kette vorbei.

```mermaid
sequenceDiagram
  autonumber
  actor N as Nutzer
  participant B as Bean
  participant F as Ablauf
  participant A as App
  participant S as Anschluss Speicher
  N->>B: tippt auf ‚Gepackt‘
  B-->>F: Ereignis change
  F->>A: Befehl oder Regel aufrufen
  A-->>F: geänderte Daten
  F->>S: write(key, text)
  F->>B: betroffene Ansichten neu zeichnen
  B-->>N: neuer Stand sichtbar
```

### 7.4 Ein Fenster zum Erfassen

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

Dieses Verhalten steckt heute schon in den Beans `presentation`, `autosave` und `validation`. Der Ablauf stellt sie aus der Feldliste zusammen.

### 7.5 Der Container

Der Container verbindet Beans und Anschlüsse. Er kennt nur ihre Steckbriefe. Diese Fassung ist erprobt und zeigt das Prinzip:

```js
// Der Container verbindet Beans und Anschlüsse. Er kennt nur Steckbriefe, nicht den Inhalt.
// Mehrere Beans dürfen gleich heißen: Es gilt die nächste, erst Entwurf, dann App, dann AppDesign.
const SOURCES = ['appdesign', 'app', 'draft'];
function createContainer() {
  const parts = new Map(), ready = new Map();
  const define = (id, part, source = 'appdesign') => {
    const same = parts.get(id) || {};
    if (same[source]) throw new Error(`‚${id}‘ gibt es in ‚${source}‘ schon`);
    parts.set(id, { ...same, [source]: { requires: [], defaults: {}, extends: false, ...part } });
  };
  // Alle Beans mit diesem Namen, die nächste zuerst; ohne extends endet die Reihe bei ihr
  const chain = id => {
    const all = SOURCES.filter(s => parts.get(id)?.[s]).reverse().map(s => parts.get(id)[s]);
    const end = all.findIndex(p => !p.extends);
    return all.slice(0, end + 1);
  };
  // Reihenfolge nach Abhängigkeiten; meldet fehlende Beans und Ringe mit ihrem Weg
  const order = () => {
    const done = [], path = [];
    const visit = id => {
      if (done.includes(id)) return;
      if (path.includes(id)) throw new Error(`Ring: ${[...path.slice(path.indexOf(id)), id].join(' → ')}`);
      if (!parts.has(id)) throw new Error(`‚${path.at(-1)}‘ braucht ‚${id}‘, das gibt es nicht`);
      path.push(id); chain(id).flatMap(p => p.requires).forEach(visit); path.pop(); done.push(id);
    };
    [...parts.keys()].forEach(visit);
    return done;
  };
  const start = (settings = {}) => order().forEach(id => {
    const build = ([part, ...rest]) => {
      const use = Object.fromEntries(part.requires.map(r => [r, ready.get(r)]));   // nur, was im Steckbrief steht
      if (part.extends) use.original = build(rest);                               // die Bean, auf der sie aufbaut
      return part.create(use, { ...part.defaults, ...settings[id] });
    };
    ready.set(id, build(chain(id)));
  });
  return { define, order, start, get: id => ready.get(id) };
}
```

- `define` meldet eine Bean an und nennt ihre Herkunft: AppDesign, App oder Entwurf.
- **Gleiche Namen sind erlaubt.** Es gilt die nächste: Entwurf vor App vor AppDesign (12.3).
- `extends` baut auf der vorhandenen Bean auf, sie steht als `original` bereit.
- Nur zweimal derselbe Name aus derselben Herkunft ist ein Fehler, denn dann wäre unklar, welche gilt.
- `order` findet Ringe und nennt ihren Weg, z. B. ‚Ring: a → b → c → a‘.
- `create` bekommt nur die Teile, die im Steckbrief stehen. Heimliche Abhängigkeiten gibt es nicht.

### 7.6 Fehler

| Fall | Für den Nutzer | Für den Entwickler |
|---|---|---|
| Speicher voll | Fenster ‚Speichern fehlgeschlagen‘ mit Rat | Ereignis `error` mit Ursache |
| Daten nicht lesbar | Lesbares bleibt sichtbar, Kopie wird beiseitegelegt | Text unter `<key>.unreadable` |
| Falsche Beschreibung | App startet nicht | Klartext mit Feld und Vorschlag |
| Fehler in einem Ereignis | übrige Bedienung läuft weiter | Konsole mit Bean und Ereignis |

Die ersten beiden Zeilen gelten **[heute]** schon über die Bean `storage`.

## 8. Schicht 3: die Beans

### 8.1 Was eine Bean ist

Eine Bean ist ein in sich geschlossener Baustein mit fester Schnittstelle. Wer sie benutzt, muss ihr Inneres nicht kennen und nicht prüfen.

| Java | AD-Bean |
|---|---|
| Klasse mit privaten Feldern | Fabrik-Funktion `AD.create<Name>(…)`, innerer Zustand unsichtbar |
| Getter und Setter | Eigenschaften, z. B. `field.value` |
| Methoden | Methoden, z. B. `list.refresh()` |
| Listener | `on('change', …)`, gibt die Abmeldung zurück |
| `@Autowired` | `requires` im Steckbrief |
| `@ConditionalOnMissingBean` | eine Bean der App mit gleichem Namen geht vor |
| Maven-Artefakt mit Version | feste Fassung `fassung/X.Y.Z/` |

Schnittstelle, Namen und CSS-Präfix `.ad-<name>` gelten **[heute]** schon (R-1.13).

### 8.2 Ordner einer Bean [geplant]

```
beans/decimal/
  bean.json      Steckbrief
  bean.js        Code
  bean.css       Aussehen, nur unter .ad-decimal
  handle.mjs     Prüf-Griff: fachliche Schritte für Prüfungen
  test.mjs       Prüfungen der Bean
  catalog.js     Vorführung im Bean-Katalog
```

### 8.3 Steckbrief [geplant]

```json
{
  "id": "decimal",
  "title": "Zahlenfeld",
  "area": "Eingabe",
  "summary": "Ein Feld für Beträge und andere Zahlen mit Komma.",
  "since": "5.19.0",
  "requires": [],
  "ports": [],
  "settings": {
    "maximumFractionDigits": { "default": 2, "text": "Höchstzahl der Nachkommastellen" },
    "usesGroupingSeparator": { "default": true, "text": "Tausenderpunkte" },
    "unit": { "default": "", "text": "Einheit rechts daneben, z. B. €" },
    "value": { "default": null, "text": "Die Zahl oder null" }
  },
  "methods": { "string(number)": "Text wie nach dem Verlassen, ohne Einheit" },
  "events": { "change": "bei jeder gültigen Eingabe, { value }" },
  "rules": ["R-5.1", "R-5.6", "R-5.8", "R-1.13"]
}
```

| Feld | Bedeutung |
|---|---|
| `id`, `title`, `area` | Kennung, Name und Bereich wie in der Liste der AD-Beans |
| `summary` | ein Satz, was die Bean tut |
| `since` | erste Version von AppDesign mit dieser Bean |
| `requires` | andere Beans, die sie benutzt |
| `ports` | Anschlüsse, die sie benutzt |
| `settings` | Eigenschaften mit Vorgabe und Beschreibung |
| `methods`, `events` | übrige Schnittstelle |
| `rules` | geltende Regeln der Designrichtlinie |

Der Steckbrief ist die **einzige** Quelle. Bean-Liste, `schnittstelle.json` und die Tabellen im Katalog entstehen daraus. Heute werden sie von Hand gleich gehalten und verglichen.

### 8.4 Lebenslauf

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

### 8.5 Regeln für gute Beans

1. **Eine Aufgabe.** Gleiche Aufgabe in anderer Form ist eine Einstellung, eine andere Aufgabe ist eine eigene Bean.
2. **Kleine Schnittstelle.** Im Zweifel weglassen. Hinzufügen ist leicht, Wegnehmen bricht Apps.
3. **Vorgaben, die ohne Einstellung funktionieren.**
4. **Zusammensetzen statt erweitern.** Eine neue Bean benutzt andere, gibt deren Inneres aber nicht weiter.
5. **Ereignisse nach oben, Aufrufe nach unten.** Eine Bean ruft nie den Ablauf oder die App.
6. **Maße, Schwellen und Bedienungshilfen gehören der Bean,** nicht der App.

### 8.6 Aussehen

- Abstände und Größen kommen aus der Basis, Farben, Rundungen, Schriftart und Schatten aus dem gewählten Stil (9.3). In einer Bean stehen dafür nur Variablen, nie feste Werte.
- Alles andere steht im `bean.css` der Bean und beginnt mit `.ad-<name>`.
- **[offen] Web Components:** Der Browser kann eine Bean samt Aussehen echt abschirmen (Shadow DOM), wie Vaadin es macht. Das wird an `decimal` erprobt. Es gilt als gelungen, wenn VoiceOver, große Schrift, Fokus, Tastatur, ‚Kontrast erhöhen‘ und dunkler Modus in Safari unverändert funktionieren. Sonst bleibt es beim Präfix, überwacht durch eine Prüfung.

### 8.7 Der Ring und wie er aufgelöst wird

Neun Beans benutzen sich heute im Kreis: `alert`, `field`, `highlight`, `largecontentviewer`, `longpress`, `presentation`, `scrollview`, `splitview`, `swipeactions`. Der Code dafür ist überschaubar, rund 30 Zeilen mit vier Ursachen:

| Ursache | Heute | Lösung |
|---|---|---|
| **Wem gehört der Finger?** | `longpress`, `highlight`, `largecontentviewer`, `swipeactions` und `splitview` fragen einander nach laufenden Gesten und teilen Schwellen | ein Teil `gesture` in der Grundlage: Beans melden Gesten an, `gesture` entscheidet. Vorbild ist Apples `UIGestureRecognizer` |
| **Stapel und Hinweisfenster** | `presentation` ruft `alert`, `alert` ruft `presentation` | `alert` meldet sich bei `presentation` als Art an |
| **Rollen und Spalten** | `scrollview` ruft `splitview` beim Drehen | `scrollview` meldet ein Ereignis, `splitview` hört zu |
| **Aufräumen** | `longpress` räumt Felder von `field` ab | `field` meldet sich beim Setzen von HTML in der Grundlage zum Aufräumen an |

```mermaid
flowchart LR
  subgraph H["Heute: Ring"]
    direction LR
    lp1[longpress] --> hl1[highlight] --> lc1[largecontentviewer] --> lp1
    lp1 --> sw1[swipeactions] --> sp1[splitview] --> sw1
    sp1 --> sc1[scrollview] --> sp1
    pr1[presentation] --> al1[alert] --> pr1
    sp1 --> pr1
    pr1 --> lp1
    lp1 --> fi1[field] --> hl1
  end
```

```mermaid
flowchart TB
  subgraph Z["Künftig: nur nach unten"]
    direction TB
    al2[alert] --> pr2[presentation]
    al2 --> sc2[scrollview]
    sp2[splitview] --> pr2
    sp2 --> sc2
    sp2 --> hl2[highlight]
    pr2 --> lp2[longpress]
    lp2 --> hl2
    fi2[field] --> lc2[largecontentviewer]
    fi2 --> hl2
    lc2 --> hl2
    sw2[swipeactions] --> hl2
    hl2 --> ge[/"gesture (Grundlage)"/]
    lp2 --> ge
    lc2 --> ge
    sw2 --> ge
    sp2 --> ge
  end
```

**Wirkung:** So viele der 34 Beans sind betroffen, wenn sich eine ändert, sie selbst mitgezählt:

| Geänderte Bean | heute | Ring gelöst |
|---|---|---|
| `decimal`, `searchfield` und 16 weitere | 1 | 1 |
| `segmentedcontrol` | 3 | 3 |
| `splitview` | 24 | 3 |
| `field` | 24 | 6 |
| `scrollview` | 24 | 12 |
| `presentation` | 24 | 13 |
| `longpress` | 24 | 16 |
| `highlight` | 24 | 23 |
| `liveregion` | 28 | 25 |

Über die letzten 13 Versionen gerechnet sinkt der betroffene Anteil im Mittel von 61 % auf 37 %. Der gemeinsame Kern ist dabei nicht mitgerechnet, mit ihm sind es heute 91 %.

## 9. Oberfläche und Usability

Gute Bedienung ist im Framework eingebaut, nicht Aufgabe der einzelnen App. Die App sagt, **was** etwas bedeutet, zum Beispiel ‚Pflichtfeld‘, ‚Betrag in €‘ oder ‚Löschen‘. AppDesign entscheidet, **wie** es sich bedient. Der Benutzer wählt, **wie es aussieht**.

Die einzelnen Regeln (R-…) stehen weiter in der Designrichtlinie. Dieses Kapitel zeigt, wo sie eingebaut sind und wer dafür sorgt.

### 9.1 Wer sorgt wofür

| Grundsatz der Bedienung | Dafür sorgt | Geprüft |
|---|---|---|
| Nichts geht verloren: automatisch speichern, Rückgängig, ‚Zuletzt gelöscht‘ | Ablauf | automatisch |
| Immer klar, was gerade passiert: Meldungen, Fehlertexte beim Feld | Ablauf, Bean `validation` | automatisch |
| Alles gut zu treffen: mindestens 44 px, auch bei großer Schrift | Basis, Bean | automatisch |
| Alles gut zu lesen: Kontrast, Textgröße des Geräts | Stil, Basis | automatisch |
| Gleiches sieht gleich aus und verhält sich gleich | Bean, Seitenmuster | automatisch |
| Bedienbar mit Finger, Maus, Tastatur und VoiceOver | Bean | automatisch, VoiceOver am Gerät |
| Wenige Schritte bis zum Ziel | App mit dem passenden Seitenmuster | Usertest |
| Fühlt sich ruhig an: nichts springt, nichts flackert | Bean | Usertest am Gerät |

### 9.2 Seitenmuster [geplant]

Eine neue App setzt sich aus fertigen Mustern zusammen, statt Seiten zu entwerfen. Die Beans dafür gibt es zum größten Teil schon, neu ist, dass der Ablauf sie aus der Beschreibung zusammensetzt.

| Muster | Wofür | Teile |
|---|---|---|
| **Liste** | alles auf einen Blick, suchen, anlegen, löschen | `sidebarlist`, `searchfield`, `swipeactions` |
| **Inhalt** | ein Eintrag mit seinen Abschnitten | `navigationbar`, `scrollview`, `commands` |
| **Erfassen** | Fenster mit Feldern | `field`, `textview`, `decimal`, `datepicker`, `validation`, `autosave` |
| **Geführt erfassen** | dieselben Felder Schritt für Schritt | `guidedform` |
| **Zuletzt gelöscht** | wiederherstellen oder endgültig löschen | `recentlydeleted` |
| **Ausgabe** | Vorschau, HTML, PDF | `quicklook` |
| **Einstellungen** | Stil, Darstellung, Backup | `appearance`, `backup`, `segmentedcontrol` |

Braucht eine App etwas anderes, liefert sie eine eigene Ansicht (6.5). Brauchen es zwei Apps, wird daraus ein Muster (G-9).

### 9.3 Aussehen: Basis und Stil [geplant]

Das Aussehen besteht aus einer festen Basis und einem austauschbaren **Stil**. Ein Stil hat zwei Teile, die getrennt wählbar sind: **Form** und **Farben**.

![Drei Stile derselben Schaltflächen: gleiche Größe, andere Form und Farbe](katalog/zentralkern-stile.svg)

```mermaid
flowchart TB
  B["<b>Basis</b><br/>base.css<br/>immer geladen"] --> S(["Seite"])
  F["<b>Form</b><br/>form/round.css<br/>form/soft.css …"] -- "eine davon" --> S
  C["<b>Farben</b><br/>color/apple.css<br/>color/slate.css …"] -- "eine davon" --> S
  G["<b>Gerät</b><br/>dunkel, Textgröße,<br/>Kontrast erhöhen"] -- "gilt immer" --> S
```

| Datei | Bestimmt | Austauschbar |
|---|---|---|
| **Basis** | Größen, Abstände, Anordnung, Trefferflächen, Verhalten, Bedienungshilfen; dazu Vorgaben für alle Stilwerte | nein |
| **Form** | Rundung von Schaltflächen, Kacheln, Menüs und Feldern; Schriftart, Linien, Schatten | ja |
| **Farben** | Flächen, Text, Akzent, Warnung; je hell, dunkel und mit ‚Kontrast erhöhen‘ | ja |

Drei Formen und fünf Farbkombinationen ergeben 15 Varianten aus nur acht kleinen Dateien.

**Ein Stil enthält nur Werte, nie Regeln.** Er setzt Variablen aus einer festen Liste. Die Beispiele zeigen einen Auszug. Deshalb passt jede Bean sofort in jeden Stil, auch eine, die später dazukommt. Bei vollständigen CSS-Dateien je Stil müsste jede Änderung in jeder Datei nachgezogen werden.

```css
/* Form ‚leicht gerundet‘ */
:root:root { --r-control: 8px; --r-card: 10px; --r-menu: 8px; --r-field: 6px; }
```

```css
/* Farben ‚Schiefer‘: hell, dunkel und ‚Kontrast erhöhen‘ gehören immer zusammen */
:root:root { --bg: #eef1f4; --card: #ffffff; --ink: #14202b; --muted: #55636f; --accent: #0b6b78; --accent-fill: #0b6b78; --accent-ink: #ffffff; }
:root:root.ad-appearance-dark { --bg: #000000; --card: #1d2429; --ink: #ffffff; --muted: #a9b6c0; --accent: #5cc4d3; }
@media (prefers-contrast: more) {
  :root:root { --muted: #36424c; --accent: #074b55; --accent-fill: #074b55; }
  :root:root.ad-appearance-dark { --muted: #d3dce2; --accent: #8fe0ec; }
}
```

Für eine Bean heißt das: Im `bean.css` stehen nie feste Farben, Rundungen oder Schriften, sondern nur diese Variablen, zum Beispiel `border-radius: var(--r-control)`. Eine Prüfung überwacht das.

**Erprobt am 24.12.2026** am Reiselogbuch, in Chromium und WebKit: drei Stile, gewechselt im laufenden Betrieb in höchstens 0,1 Sekunden. Schaltflächen und Felder blieben gleich hoch. Eine Kachel mit Text wurde mit der Serifenschrift in WebKit 5 px höher; solche Fälle findet die Prüfung in 9.5.

**Grenze:** Schriften laufen verschieden breit. Mit einer anderen Schriftart werden Schaltflächen schmaler oder breiter, und Text bricht anders um. Schriftgröße und Zeilenhöhe bleiben gleich. Es kommen nur Schriften in Frage, die auf dem Gerät vorhanden sind oder deren Lizenz die Weitergabe erlaubt.

### 9.4 Einen Stil auswählen [geplant]

Die App nennt in ihrer Beschreibung, was sie anbietet. Der erste Eintrag ist die Vorgabe:

```js
appearance: { form: ['round', 'soft'], color: ['apple', 'slate'] },
```

Bietet sie mehr als einen an, erscheint in den Einstellungen die Auswahl mit einer kleinen Vorschau. Zuständig ist die **vorhandene Bean `appearance`**. Sie schaltet heute schon hell, dunkel und Glas um und bekommt Form und Farben dazu.

```mermaid
flowchart LR
  A(["Benutzer wählt<br/>‚Schiefer‘"]) --> B["appearance lädt<br/>color/slate.css"]
  B --> C{{"Datei da?"}}
  C -- ja --> D["alten Stil entfernen,<br/>Wahl merken"]
  D --> E(["neues Aussehen,<br/>ohne Neustart"])
  C -- nein --> F(["alles bleibt,<br/>wie es war"])
```

So arbeitet der Wechsel, erprobt mit fehlender Datei und schnellem Umschalten:

```js
// Teil der Bean appearance: tauscht Form und Farben im laufenden Betrieb. choices: { form: ['round', …], color: ['apple', …] }
function createStyles({ choices, path, storage }) {
  const links = {}, wanted = {}, value = {};
  for (const l of document.querySelectorAll('link[data-style]')) { links[l.dataset.style] = l; value[l.dataset.style] = l.dataset.name; }
  const select = (kind, name) => new Promise(done => {
    if (!choices[kind]?.includes(name)) throw new Error(`appearance: ${kind} ‚${name}‘ wird nicht angeboten`);
    wanted[kind] = name;
    const link = Object.assign(document.createElement('link'), { rel: 'stylesheet', href: `${path}${kind}/${name}.css` });
    link.onload = () => {
      if (wanted[kind] !== name) { link.remove(); return done(false); }   // inzwischen etwas anderes gewählt
      links[kind]?.remove(); links[kind] = link; value[kind] = name;      // erst jetzt fällt der alte Stil weg
      storage.setItem(`style.${kind}`, name); done(true);
    };
    link.onerror = () => { link.remove(); done(false); };                 // Datei fehlt: alles bleibt, wie es war
    document.head.append(link);
  });
  return { select, get value() { return { ...value }; } };
}
```

**Beim Start** muss der gewählte Stil gelten, bevor etwas zu sehen ist. In `index.html` steht dafür:

```html
<link rel="stylesheet" href="lib/base.css">
<script>
  // gewählten Stil laden, bevor etwas zu sehen ist; document.write hält das Zeichnen an, bis die kleinen Dateien da sind
  for (const [kind, names] of [['form', ['round', 'soft']], ['color', ['apple', 'slate']]]) {
    const saved = localStorage.getItem(`style.${kind}`), name = names.includes(saved) ? saved : names[0];
    document.write(`<link rel="stylesheet" data-style="${kind}" data-name="${name}" href="lib/styles/${kind}/${name}.css">`);
  }
</script>
```

Erprobt mit absichtlich langsamem Laden: Wird der Stil erst nachträglich angehängt, blitzt in Chromium kurz der alte auf. Mit dieser Fassung ist in beiden Browsern vom ersten Bild an der richtige zu sehen.

**Festlegungen:**
- **Offline:** Alle angebotenen Stile liegen im Paket der App (14.3) und im Offline-Speicher.
- **Das Gerät geht vor:** Dunkel, Textgröße und ‚Kontrast erhöhen‘ wirken in jedem Stil.
- **Bedienung bleibt gleich:** Ein Stil ändert weder Größen noch Anordnung, Wörter oder Gesten.
- **Vorschlag:** Die Wahl gilt je Gerät. Vorschau, HTML und PDF bleiben im neutralen Aussehen, weil andere sie lesen.

### 9.5 Einen Stil prüfen [geplant]

Ein neuer Stil darf den Testaufwand nicht vervielfachen. Weil er nur Werte enthält, reicht eine Prüfung je Stil, unabhängig von den Apps:

| Prüfung | Wie | Dauer |
|---|---|---|
| Nur erlaubte Werte, keine Größen | ohne Browser | unter 1 Sekunde |
| Kontrast: Text mindestens 4,5 : 1, Schaltflächen und Icons 3 : 1, mit ‚Kontrast erhöhen‘ je 1,5 mehr | ohne Browser, hell und dunkel | unter 1 Sekunde |
| Größen gleich wie in der Vorgabe, kein Text abgeschnitten | Bean-Katalog, alle Beans, mit größter Schrift | Minuten |
| Gefällt es? | Nutzer im Bean-Katalog | – |

Die ersten zwei Prüfungen sind erprobt: ‚Schiefer‘ ist grün, vier absichtlich eingebaute Fehler werden rot (verbotene Größe und zu schwacher Kontrast hell, dunkel und mit ‚Kontrast erhöhen‘). Apps werden nur in der Vorgabe geprüft.

### 9.6 Geräte

Aus derselben Beschreibung entsteht für jede Breite die passende Anordnung:

| Gerät | Anordnung | Stand |
|---|---|---|
| iPhone | eine Seite nach der anderen, Fenster von unten | **[heute]** |
| iPad | Liste und Inhalt nebeneinander | **[heute]** |
| Desktop mit Maus und Tastatur | wie iPad, dazu Tastenkürzel, Zeigerwirkung und dichtere Tabellen, wo eine App sie braucht | **[geplant]**, mit der Kommerzanwendung |

### 9.7 Vom Wunsch zur neuen Oberfläche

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

## 10. Schicht 4: die Anschlüsse [geplant]

Ein Anschluss ist ein kleiner Vertrag: Er sagt, was das Gerät leisten muss, nicht wie. Dahinter steckt je Umgebung eine eigene Fassung.

```mermaid
flowchart LR
  F["Ablauf und Beans"] --> V{{"Vertrag<br/>storage: read, write"}}
  V --> W["Browser<br/>localStorage"]
  V --> M["Prüfung<br/>nur Arbeitsspeicher"]
  V -.-> N["nativ, später<br/>Datei oder Datenbank"]
  V -.-> S["Server, später<br/>Schnittstelle übers Netz"]
```

| Anschluss | Vertrag | Heute verstreut in |
|---|---|---|
| `storage` | Text lesen und schreiben | `storage`, Tastatur |
| `files` | Datei wählen und lesen | `backup` |
| `share` | Datei teilen, Ergebnis melden | `backup`, `quicklook` |
| `print` | drucken oder als PDF ausgeben | `quicklook` |
| `network` | online oder offline, Wechsel melden | `pathmonitor` |
| `clipboard` | Text kopieren | `field` |
| `update` | neue Version melden, neu laden | `application`, `pathmonitor` |
| `identity` | Anmeldung, Rechte | erst mit der Kommerzanwendung |

**Beispiel Speicher,** erprobt mit beiden Fassungen:

```js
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

**Zwei Festlegungen, die später viel ersparen:**
- **Verträge sind immer asynchron** (Promise), auch wenn der Browser es nicht bräuchte. Native Speicher und Server antworten später. Ein synchroner Vertrag müsste dann überall geändert werden.
- **Eine Prüfung für alle Fassungen.** Wer einen Anschluss neu schreibt, muss nur dieselbe Prüfung bestehen.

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

Zeitpunkt je Feld, Merkliste der Löschungen und ‚Zuletzt gelöscht‘ gibt es **[heute]**. Neu ist die Nummer `format`.

### 11.2 Das Datenformat ändern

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

### 11.3 Abgleich und Datenschutz

- **Abgleich [heute]:** Zwei Geräte gleichen sich über eine Backup-Datei ab, je Feld gilt das Neuere. Das Rechnen kommt in den Ablauf und läuft ohne Browser, der Bericht wird eine Bean.
- **Datenschutz:** Daten liegen nur auf dem Gerät. In Repos, Prüfungen und Dokumenten stehen nur erfundene Beispiele.

## 12. Andocken: neue Beans und Anschlüsse

### 12.1 Ablauf

```mermaid
flowchart TD
  I(["Bedarf in einer App"]) --> K{{"Kann es eine<br/>Bean schon?"}}
  K -- ja --> E["Einstellung nutzen"]
  K -- fast --> X["Einstellung oder Ereignis ergänzen"]
  K -- nein --> G{{"Allgemein<br/>nach G-9?"}}
  G -- nein --> A["In der App bauen"]
  G -- ja --> M["Muster als Entwurf im Bean-Katalog,<br/>der Nutzer probiert es am Gerät"]
  M -- "noch nicht gut" --> M
  M -- gut --> S["Ordner anlegen: Steckbrief, Code,<br/>Aussehen, Griff, Prüfungen, Katalog"]
  X --> T["Prüfungen grün, Gegenprobe rot"]
  S --> T
  T --> H["Neue Fassung, Katalog erneuert,<br/>die App nimmt die Bean in uses auf"]
```

Entwürfe im Bean-Katalog gibt es **[heute]** schon (`katalog/entwurf/`).

### 12.2 Checkliste für eine neue Bean

1. Name nach Apple-Vorbild, englisch. Gibt es ihn schon, muss die Aufgabe dieselbe sein (12.3).
2. Steckbrief vollständig, jede Einstellung mit Vorgabe.
3. `requires` stimmt mit dem Code überein und ergibt keinen Ring.
4. Gerät nur über Anschlüsse.
5. Aussehen nur unter `.ad-<name>`, hell, dunkel, große Schrift, ‚Kontrast erhöhen‘.
6. VoiceOver: Name, Zustand und Ansagen.
7. Prüf-Griff mit fachlichen Schritten.
8. Prüfungen in Chromium und WebKit grün, jede mit einer Gegenprobe rot.
9. `disconnect` räumt alles ab.
10. Vorführung im Katalog, Eintrag im CHANGELOG mit der Zeile ‚AD-Bean‘, Änderungslog erneuert (13.3).

### 12.3 Gleicher Name: ersetzen oder erweitern

Eine Bean kann und soll den Namen einer vorhandenen tragen, wenn sie **dieselbe Aufgabe** hat. Der Name sagt, was eine Bean tut. Woher sie kommt, sagt die Herkunft.

**Die vorhandenen Beans behalten beim Umbau alle ihre Namen.** `decimal` bleibt `decimal`, auch wenn das Innere neu gebaut wird. Neue Namen bekommen nur Teile, die heute noch keine Bean sind (19.2), und Beans mit einer neuen Aufgabe. Kommt zu einer Aufgabe etwas dazu, wächst die vorhandene Bean, zum Beispiel `appearance` um die Stile (9.4).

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

```js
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

Brauchen zwei Apps dieselbe Besonderheit, wird sie eine Einstellung der Bean in AppDesign (G-9).

### 12.4 Eine Bean ändern oder ablösen

| Änderung | Folge |
|---|---|
| Fehler behoben, Verhalten wie beschrieben | Korrekturversion |
| Neue Einstellung oder neues Ereignis mit Vorgabe | Nebenversion, Apps laufen unverändert |
| Einstellung entfällt oder bedeutet etwas anderes | erst als veraltet melden, entfernen frühestens mit der nächsten Hauptversion |
| Bean wird abgelöst | neue Bean daneben, alte im Steckbrief mit ‚ersetzt durch …‘ |

## 13. Der Bean-Katalog: die zentrale Drehscheibe

Der Bean-Katalog ist der eine Ort für alles rund um Beans. Wer etwas über eine Bean wissen, sie ausprobieren oder eine Änderung testen will, beginnt hier.

```mermaid
flowchart TB
  K(["Bean-Katalog"])
  K --> N["Nachsehen<br/>Was kann sie, welche<br/>Einstellungen, welche Regeln?"]
  K --> P["Ausprobieren<br/>am echten Gerät,<br/>hell, dunkel, große Schrift"]
  K --> T["Änderungen testen<br/>Entwurf neben der<br/>heutigen Bean"]
  K --> C["Prüfen<br/>automatische Prüfungen<br/>laufen auf diesen Seiten"]
  K --> L["Nachverfolgen<br/>Änderungslog und<br/>Zentralkern-Architektur"]
```

### 13.1 Was der Katalog zeigt

| Teil | Inhalt | Stand |
|---|---|---|
| Grundlagen | Zentralkern-Architektur als PDF, darunter **Änderungen** aller Beans | **[heute]** |
| Ausprobieren | die echte Bean mit Anleitung und Protokoll ihrer Ereignisse | **[heute]** |
| Schnittstelle, Regeln, Verlauf | je Bean | **[heute]** |
| Einstellungen live ändern | Regler und Schalter je Einstellung, das Ergebnis sofort sichtbar | **[geplant]** |
| Alt und neu nebeneinander | Entwurf und heutige Bean gleichen Namens zum Vergleichen | **[geplant]** |
| Stil umschalten | jede Bean in jeder Form und jeder Farbkombination | **[geplant]** |
| Abhängigkeiten | was sie braucht, wer sie braucht, welche Apps sie laden | **[geplant]** |
| Letztes Prüfergebnis | grün oder rot, wann, in welchem Browser | **[geplant]** |

### 13.2 Eine Änderung testen

```mermaid
flowchart LR
  A["Entwurf mit<br/>gleichem Namen"] --> B["Im Katalog neben<br/>der heutigen Bean"]
  B --> C{{"Nutzer am Gerät:<br/>besser?"}}
  C -- nein --> A
  C -- ja --> D["Prüfungen des<br/>Originals bestehen"]
  D --> E["Entwurf ersetzt<br/>die Bean"]
  E --> F["Katalog und<br/>Änderungslog<br/>erneuert"]
```

So bleibt die heutige Bean unberührt, bis die neue überzeugt.

### 13.3 Immer aktuell [heute]

Der Katalog wird **mit jeder Änderung an einer Bean in derselben Version** nachgezogen. Das sichern Werkzeuge, nicht das Gedächtnis:

```mermaid
flowchart LR
  C["CHANGELOG<br/>Themen mit Zeile ‚AD-Bean‘"] --> W["werkzeug/<br/>bean-aenderungen.mjs"]
  F["Vergleich der<br/>festen Fassungen"] --> W
  W --> L["Änderungslog<br/>im Katalog"]
  W --> V["Verlauf auf der<br/>Seite jeder Bean"]
  W --> X["Meldung, wenn eine<br/>geänderte Bean fehlt"]
```

- **Änderungslog:** Es entsteht aus dem CHANGELOG. Zusätzlich vergleicht das Werkzeug den Code jeder Bean mit der vorigen Fassung. Eine Änderung, die niemand beschrieben hat, steht deshalb trotzdem da.
- **Prüfung:** Ist eine Bean geändert, aber im CHANGELOG nicht genannt, wird die Prüfung rot. Ebenso, wenn das Änderungslog veraltet ist.
- **Schnittstelle:** Eigenschaften, Methoden, Ereignisse und Regeln im Katalog werden mit der Bean-Liste verglichen.

## 14. Zusammenbau und Versionen

### 14.1 Ordner von AppDesign [geplant]

```
AppDesign/
  README - Zentralkern-Architektur.md    dieses Dokument
  v5/
    base/                 Grundlage: Symbole, HTML, Kalender, Gesten, Variablen
    flow/                 Ablauf und Container
    beans/<name>/         je Bean ein Ordner
    ports/<name>/         je Anschluss ein Ordner
    styles/               Stile: form/ und color/, je Stil eine kleine Datei
  fassung/X.Y.Z/          unveränderliche Versionen, mit denselben Ordnern
  katalog/                Bean-Katalog, lädt immer alle Beans und Entwürfe
  vorlage/                Startpunkt für neue Apps und Prüf-App
  werkzeug/               Paket bauen, Prüfauswahl, Änderungslog, Veröffentlichen
```

### 14.2 Vom Ordner zur App

```mermaid
flowchart TB
  U["app.js der App nennt mit uses<br/>die Beans, die sie braucht"] --> W{{"Werkzeug: Alles da,<br/>kein Ring?"}}
  F["Feste Fassung X.Y.Z<br/>mit allen Beans"] --> W
  W -- nein --> X["Abbruch mit Meldung"]
  W -- ja --> N["Genannte Beans und alles,<br/>was sie brauchen"]
  N --> P["Paket der App: lib/appdesign.js,<br/>lib/base.css und lib/styles/"]
  P --> A["App lädt nur ihr Paket"]
```

### 14.3 Eine App lädt nur, was sie braucht

Jede App bekommt ihr eigenes **Paket**. Darin stehen Grundlage, Ablauf, die genannten Beans und alles, was diese brauchen. Das Prinzip ist erprobt:

```js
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

**Gerechnet mit den Beans von heute, Ring gelöst:**

| App | Nennt | Lädt | Bleibt draußen |
|---|---|---|---|
| Reiselogbuch | 25 | 33 von 34 | `expansiontooltip` |
| Packliste (6.2) | 14 | 28 von 34 | `datepicker`, `emojibar`, `expansiontooltip`, `guidedform`, `quicklook`, `segmentedcontrol` |
| Kleiner Rechner | 3 | 13 von 34 | 21 Beans, z. B. Suche, Liste und Backup |

**Ehrlich gesagt:** Bei einer Listen-App ist die Ersparnis heute noch klein, weil viele Beans einander brauchen. Mit jeder gelösten Abhängigkeit wird das Paket schlanker. Deshalb nennt das Werkzeug zu jeder geladenen Bean, wer sie verlangt hat.

**So bleibt es verlässlich:**
- **Nachvollziehbar:** Das Paket nennt oben Fassung, Beans und Prüfsumme. Eine Prüfung baut es neu und vergleicht.
- **Vollständig:** Jede Bean wird in AppDesign auch allein geladen, nur mit dem, was ihr Steckbrief nennt. Fehlt dort etwas, wird das sofort rot.
- **Unabhängig:** Das Paket liegt im Repo der App. Sie läuft offline und braucht zur Laufzeit nichts von AppDesign, ähnlich dem ausführbaren JAR von Spring Boot.
- **Feste Fassung bleibt:** Eine App hebt ihre Fassung, wann sie will. Dann baut das Werkzeug ihr Paket neu.

**Übergang:** Das Reiselogbuch lädt `ui.js` und `design.css` weiter ganz, bis es umgestellt ist (19.1). Beide Wege funktionieren nebeneinander.

### 14.4 Versionsnummern

`Haupt.Neben.Korrektur`, für AppDesign und jede App getrennt:

| Teil | Wann | Eine App, die die Version übernimmt |
|---|---|---|
| Korrektur | Fehler behoben | läuft unverändert |
| Neben | etwas Neues, alles Alte geht weiter | läuft unverändert |
| Haupt | etwas Altes fällt weg | muss angepasst werden, neuer Ordner `v6/` |

### 14.5 Zwei getrennte Wege [geplant]

Beschlossen am 24.12.2026: AppDesign wird wie eine Java-Bibliothek getrennt von den Apps geprüft und veröffentlicht.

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

## 15. Prüfen

### 15.1 Wer prüft was

| Ebene | Prüft | Wo | Dauer | Läuft |
|---|---|---|---|---|
| **1. Fachregeln** | Rechnen und Entscheiden | ohne Browser | Millisekunden | bei jeder Änderung |
| **2. Steckbriefe** | Ringe, Schnittstellen, verbotene Namen | ohne Browser | Sekunden | bei jeder Änderung |
| **3. Bean** | Verhalten, Aussehen, Bedienungshilfen; lädt auch allein nur mit ihren Abhängigkeiten | Bean-Katalog, Chromium und WebKit | Minuten | wenn sie betroffen ist |
| **4. Zusammenspiel** | Tastatur, Fenster, Drehen, Fokus | Vorlage als Prüf-App | Minuten | bei jeder AppDesign-Version |
| **5. App** | Einstellungen, wichtigste Abläufe | App, Chromium und WebKit | Minuten | bei jeder App-Version |
| **6. Usertest** | Gefühl, echtes Gerät, Safari | iPhone und iPad | – | wenn etwas Sichtbares neu ist |

Je weiter unten in der Tabelle, desto langsamer und desto weniger Prüfungen. Jeder Fall wird auf der **höchsten Zeile** geprüft, auf der er sich zeigt.

**Beispiel Betrag im Reiselogbuch:** Ebene 3 prüft einmal Tausenderpunkt, Komma, Cursor, Einfügen und Löschen. Ebene 5 prüft nur: Das Feld zeigt €, der Betrag wird gespeichert und steht in der Statistik.

### 15.2 Welche Prüfungen laufen [geplant]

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

Dieselbe Entscheidung als Code, erprobt:

```js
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

Ein neuer oder geänderter **Stil** löst keinen vollen Lauf aus, sondern nur die Prüfungen aus 9.5.

Auch über Umwege abhängige Beans laufen mit. So macht es Spring Modulith, im Quellcode nachgelesen.

### 15.3 Prüf-Griff

Prüfungen benutzen das Innere einer Bean nicht. Jede Bean liefert einen Griff mit Schritten in der Sprache des Nutzers:

```js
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

**Warum:** Am 24.12.2026 waren drei Läufe nur deshalb rot, weil eine Prüfung eine innere Variable las, die es nach einem Umbau nicht mehr gab. Die App war in Ordnung.

### 15.4 Fachregeln ohne Browser

```js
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

Erprobt: Der Lauf dauert 0,04 Sekunden. Ein absichtlich eingebauter Rechenfehler wird rot, ein Zugriff auf `document` bricht sofort ab.

### 15.5 Regeln für verlässliche Prüfungen

1. **Gegenprobe:** Eine Prüfung zählt erst, wenn sie bei eingebautem Fehler rot wird.
2. **Auf Zustände warten,** nicht auf Zeiten.
3. **Kein dauerhaftes Rot:** Ein Wackler wird gemeldet und geklärt, nie abgeschaltet.
4. **Jeder gefundene Fehler** bekommt eine Prüfung auf der höchsten möglichen Zeile von 14.1.
5. **Keine Prüfung wird gelockert,** um grün zu werden.

### 15.6 Fertig heißt

- Steckbrief, Code, Aussehen, Griff, Prüfungen und Katalogseite passen zusammen.
- Die nach 15.2 ausgewählten Prüfungen sind in Chromium und WebKit grün.
- Der Bericht nennt ausgelassene Prüfungen und Wackler.
- CHANGELOG, Änderungslog im Katalog und, wenn nötig, dieses Dokument sind nachgezogen.
- Der Nutzer hat die Veröffentlichung freigegeben.

## 16. Der Weg zu nativen Apps

Vorerst kein Thema, aber von Anfang an berücksichtigt (Nutzer, 24.12.2026).

```mermaid
flowchart LR
  W["Web-App<br/>heute"] --> H["Web-App in nativer Hülle<br/>für iPhone, iPad oder Mac"]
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
4. Beans und Eigenschaften heißen wie bei Apple.
5. Prüffälle der Fachregeln stehen als Daten da.

## 17. Apps, die mehr brauchen

### 17.1 Kommerzanwendung mit Datenbank

```mermaid
flowchart LR
  subgraph G["iPhone, iPad, Mac"]
    U["App mit AppDesign"] --> PS["Anschluss storage<br/>und identity"]
  end
  subgraph SV["Server mit Spring Boot"]
    R["Schnittstelle"] --> D["Fachregeln in Java"] --> DB[("Datenbank")]
  end
  PS -- "HTTPS" --> R
```

- **Server:** das echte Spring Boot. Es bringt Datenbank, Anmeldung und Rechte fertig mit. Das bauen wir nicht nach.
- **Oberfläche:** AppDesign. Neu sind nur die Anschlüsse `identity` und eine Server-Fassung von `storage`.
- **Prüfregeln für Daten** gelten verbindlich auf dem Server. Die App prüft zusätzlich, damit der Nutzer sofort eine Meldung sieht.
- **Alternative [offen]:** Vaadin, ganz in Java, aber ohne unser Aussehen und nicht offline.

### 17.2 Desktop-Agent

Eine Web-App in Safari hat keinen freien Zugriff auf Dateien des Mac. Der Agent braucht deshalb eine Hülle auf dem Mac, die den Anschluss `files` weiter fasst: Ordner lesen, verschieben, beobachten. Vor jeder Änderung an Dateien fragt er nach, und Löschen heißt immer Papierkorb.

### 17.3 Reihenfolge

Beide Apps kommen nach der Packliste. Ihre Beans und Anschlüsse entstehen erst, wenn sie gebaut werden (G-9).

## 18. Querschnitt

| Thema | Festlegung | Zuständig |
|---|---|---|
| **Bedienungshilfen** | VoiceOver, große Schrift, Kontrast, reduzierte Bewegung sind in jeder Bean fertig enthalten | Bean |
| **Sprache** | sichtbare Texte deutsch, Namen im Code englisch | App und Bean |
| **Sicherheit** | Text wird immer maskiert, bevor er zu HTML wird; keine Zugangsdaten in Repos | Grundlage |
| **Datenschutz** | Daten bleiben auf dem Gerät, solange die App keinen Server hat | Anschluss |
| **Geschwindigkeit** | ein Tastendruck in der Suche unter 50 ms bei 30 großen Einträgen, gemessen | Bean, geprüft in der App |
| **Offline** | jede App ohne Server läuft vollständig ohne Netz | Anschluss `update` |
| **Fremde Bibliotheken** | im ausgelieferten Code keine; für Prüfungen nur mit fester Version | AppDesign |

## 19. Umsetzung in AppDesign

### 19.1 Schritte

```mermaid
flowchart TB
  V(["Voraussetzung: 3.83.0 ist veröffentlicht"]) --> G1
  subgraph G1["Ordnen, ohne Wirkung auf Apps"]
    direction LR
    S1["1 Aufteilen"] --> S2["2 Steckbriefe"] --> S3["3 Probe decimal"]
  end
  subgraph G2["Entkoppeln"]
    direction LR
    S4["4 Ring auflösen"] --> S5["5 Anschlüsse"] --> S6["6 Ablauf und<br/>Paket je App"]
  end
  subgraph G3["Beweisen und umstellen"]
    direction LR
    S7["7 Stile"] --> S8["8 Packliste"] --> S9["9 Prüfauswahl, getrennt<br/>veröffentlichen"] --> S10["10 Rest und<br/>Reiselogbuch"]
  end
  G1 --> G2 --> G3
```

| Schritt | Was geschieht | Fertig, wenn | Wirkung auf Apps |
|---|---|---|---|
| **1. Aufteilen** | `ui.js` und `design.css` in Ordner zerlegen, Werkzeug setzt sie für den Übergang wieder zusammen | zusammengesetzte Dateien sind Zeichen für Zeichen gleich wie vorher | keine |
| **2. Steckbriefe** | `bean.json` für jede Bean, Bean-Liste und Katalogtabellen entstehen daraus | Steckbriefe stimmen mit dem Code überein, neue Ringe werden rot | keine |
| **3. Probe `decimal`** | nach allen Regeln aus Kapitel 8, mit Griff und Versuch als Web Component | allgemeine Prüfungen sind aus dem Reiselogbuch umgezogen, Entscheidung zu 8.6 liegt vor | keine sichtbare |
| **4. Ring auflösen** | die vier Lösungen aus 8.7 | kein Ring unter den Beans, Gesten am Gerät geprüft | keine sichtbare |
| **5. Anschlüsse** | Gerätezugriffe nach `ports/` | keine Bean spricht direkt mit dem Gerät | keine sichtbare |
| **6. Ablauf und Paket** | `application` um Beschreibung und `uses` erweitern, Container mit gleichen Namen, Paket je App, Bean für Fenster aus Feldern, Vorlage umstellen | Vorlage kommt ohne eigene Verdrahtung aus und lädt nur ihre Beans | alter Weg geht weiter |
| **7. Stile** | Rundungen, Schriftart und übrige feste Farben werden Variablen, Bean `appearance` lädt Form und Farben nach, zwei Formen und zwei Farbkombinationen | die Vorgabe sieht aus wie vorher, jeder Stil besteht 9.5, Nutzer hat ihn im Katalog abgenommen | auf Wunsch wählbar |
| **8. Packliste** | zweite App auf der neuen Grundlage | Nutzer hat sie am Gerät abgenommen, was klemmte, ist im Framework gelöst | neue App |
| **9. Prüfauswahl** | Werkzeug wählt nach 15.2, AppDesign prüft sich an der Vorlage, Wege aus 14.5 | eine AppDesign-Version ist ohne das Reiselogbuch geprüft und veröffentlicht | Prüfläufe kürzer |
| **10. Rest** | übrige Kernteile zu Beans, Katalog ausbauen (13.1), Reiselogbuch Teil für Teil | Kern leer, Reiselogbuch ohne Verdrahtung und mit eigenem Paket | schrittweise |

**Warum diese Reihenfolge:** Schritt 1 und 2 ändern nichts Ausgeliefertes und machen alles Weitere sicher. Der Ring kommt früh, weil er die Prüfauswahl sonst wirkungslos macht. Die Packliste kommt vor der Umstellung des Reiselogbuchs, damit das Framework an einer zweiten App lernt (G-9). Die Stile kommen vor der Packliste, damit die erste neue App sie gleich mitbringt.

**Warum erst nach 3.83.0:** Solange die vorbereiteten Versionen noch zusammengeführt werden, würde das Zerlegen von `ui.js` jede Übernahme zum Konflikt machen.

**Zurück jederzeit möglich:** Jeder Schritt ist eine eigene Version. Apps bleiben auf ihrer festen Fassung, bis sie gehoben werden.

### 19.2 Wohin die Teile von heute gehen

Die 34 Beans aus `ui.js` bekommen je einen Ordner in `beans/`, `serviceworker` kommt dazu. Für die übrigen Teile von `ui.js` gilt dieser Vorschlag:

| Teil heute | Zeilen | Künftig |
|---|---|---|
| Kopf: Version, Berührung | 47 | `base/` |
| Icons | 73 | `base/icons` |
| Hilfen: HTML, Kalender, Zeichen | 69 | `base/` |
| Speicher der Seite | 7 | `ports/storage` |
| Menüs und Sprechblasen | 323 | Bean `menu` |
| Dialoge, Fenster in der Mitte | 343 | Bean `sheet` |
| Tastatur und sichtbarer Bereich | 335 | Bean `keyboardlayoutguide` |
| iPhone: Aufbau nach Gerät | 72 | `base/`, Name nach Apple `traitcollection` |
| Backup erstellen und laden | 112 | `ports/files`, `ports/share`, Rest in Bean `backup` |
| Abgleich zwischen Geräten | 330 | Rechnen nach `flow/`, Bericht als Bean |
| Messmodus | 122 | Bean `measure`, nur für die Fehlersuche |
| Namensraum `AD` | 101 | entsteht beim Zusammenbau |

### 19.3 Was sich an Regeln ändert

Betroffen sind Designrichtlinie 14 und 15, R-1.13 (Name einer Bean heute ‚fest und nie wiederverwendet‘), Abschnitte 2 bis 4 (Farben, Schrift, Schaltflächen: Vorgabe-Stil statt einziges Aussehen), R-1.14, R-10.3 (Paket statt gemeinsamer Datei) und Zusammenarbeit 0 Nr. 2. Jeder Wortlaut wird dem Nutzer vorher vorgelegt.

## 20. Arbeiten mit der Zentralkern-Architektur

### 20.1 In jedem Chat

1. **Vor der Arbeit** am Framework oder an einer neuen App: Kapitel 1 lesen und das Kapitel zur Aufgabe (Tabelle in 0).
2. **Während der Arbeit** gilt dieses Dokument. Passt es nicht zur Wirklichkeit, wird das gemeldet, nicht umgangen.
3. **Nach der Arbeit** neue Erkenntnisse nachtragen: Kapitel, Entscheidungen (20), Änderungsverlauf, PDF.

### 20.2 Änderungen

```mermaid
flowchart TD
  E(["Neue Erkenntnis"]) --> A{{"Ändert sie einen Grundsatz, eine<br/>Schicht oder eine Entscheidung?"}}
  A -- nein --> N["Nachtragen"]
  A -- ja --> F["Vorschlag mit Möglichkeiten an den Nutzer"]
  F -- "freigegeben" --> N
  F -- "abgelehnt" --> V["Als verworfen in Kapitel 21<br/>mit Grund festhalten"]
  N --> W(["Version, Änderungsverlauf und PDF erneuern"])
  V --> W
```

| Version dieses Dokuments | Wann |
|---|---|
| Haupt | Grundsatz oder Schicht geändert |
| Neben | neues Kapitel, neue Entscheidung, neuer Ablauf |
| Korrektur | klarer formuliert, Zahlen aktualisiert |

**PDF erzeugen:** `node werkzeug/architektur.mjs --module <Ordner>` baut `katalog/zentralkern-architektur.pdf` aus dieser Datei, die Diagramme sind darin als Mermaid-Text enthalten. `node werkzeug/architektur.mjs --check` meldet, wenn das PDF nicht mehr zum Text passt.

### 20.3 Vorschlag für die Zusammenarbeit (noch nicht eingesetzt)

Für `README - Zusammenarbeit allgemein.md`, Abschnitt 0:

> **Zentralkern-Architektur:** Der Aufbau des Frameworks steht in der Zentralkern-Architektur, auch Nucleus-Modell genannt (`README - Zentralkern-Architektur.md`, PDF im Bean-Katalog). Wer am Framework oder an einer neuen App arbeitet, liest vorher Kapitel 1 und das Kapitel zur Aufgabe und hält sich daran. Neue Erkenntnisse trägt Claude in derselben Version nach, mit Änderungsverlauf und PDF. Grundsätze, Schichten und Entscheidungen ändert nur der Nutzer.
>
> **Bean-Katalog:** Er ist die zentrale Drehscheibe für alle AD-Beans. Mit jeder Änderung an einer Bean zieht Claude in derselben Version Katalogseite, CHANGELOG (Zeile ‚AD-Bean‘) und Änderungslog nach. Eine Änderung an einer Bean probiert der Nutzer zuerst dort als Entwurf aus.

Für `CLAUDE.md` von AppDesign und der Apps, Abschnitt ‚Zuerst lesen‘:

> 4. `README - Zentralkern-Architektur.md` (AppDesign) – Kapitel 1 und das Kapitel zur Aufgabe, wenn am Framework oder an einer neuen App gearbeitet wird

## 21. Entscheidungen

### 21.1 Getroffen

| Nr. | Entscheidung | Wann und wo | Warum |
|---|---|---|---|
| **Nucleus/E-1** | AppDesign wird getrennt von den Apps geprüft und veröffentlicht, wie eine Java-Bibliothek | Nutzer 24.12.2026, Sitzung AppDesign 0063 | größter Hebel gegen den Testaufwand |
| **Nucleus/E-2** | Native App vorerst nicht, aber im Aufbau berücksichtigen | Nutzer 24.12.2026, Sitzung AppDesign 0063 | Weg offen halten ohne Aufwand heute |
| **Nucleus/E-3** | Nachbau bewährter Muster, kein fremdes Framework im ausgelieferten Code | APD-149, Recherche 26.11.2026 | keine gefundene Lösung deckt Befehle und Fensterstapel nach Apple-Vorbild zusammen ab |
| **Nucleus/E-11** | Vorhandene Beans behalten ihre Namen. Eine Bean darf den Namen einer vorhandenen tragen; die nächste gilt | Nutzer 24.12.2026, Sitzung AppDesign 0063 | anpassen, ohne etwas umzubauen |
| **Nucleus/E-12** | Eine App lädt nur die Beans, die sie wirklich braucht | Nutzer 24.12.2026, Sitzung AppDesign 0063 | schlanke Apps |
| **Nucleus/E-13** | Der Bean-Katalog ist die zentrale Drehscheibe, wird mit jeder Beanänderung erneuert und verlinkt das Änderungslog | Nutzer 24.12.2026, Sitzung AppDesign 0063 | ein Ort, immer der wahre Stand |
| **Nucleus/E-15** | Das Aussehen ist austauschbar: eine Basis-CSS für alle, dazu kleine Dateien für Form und Farben, die die App nachlädt; der Benutzer wählt. Rundungen stehen im Stil, nicht fest im Code | Nutzer 24.12.2026, Sitzung AppDesign 0063 | mehrere Stile ohne Änderung an Beans |

### 21.2 Vorgeschlagen, wartet auf Freigabe

| Nr. | Vorschlag | Kapitel |
|---|---|---|
| **Nucleus/E-4** | vier Schichten, Benutzung nur nach unten | 5 |
| **Nucleus/E-5** | gemeinsamer Kern in JavaScript; Java nur auf einem Server | 16, 17 |
| **Nucleus/E-7** | Steckbrief als einzige Quelle der Schnittstelle | 8.3 |
| **Nucleus/E-8** | Prüfauswahl mit allen abhängigen Beans, voller Lauf spätestens nach fünf Versionen | 15.2 |
| **Nucleus/E-9** | Anschlüsse immer asynchron | 10 |
| **Nucleus/E-10** | Packliste als zweite App, vor der Umstellung des Reiselogbuchs | 19 |
| **Nucleus/E-16** | Usability gehört dem Framework: Zuständigkeiten (9.1) und Seitenmuster (9.2) | 9 |
| **Nucleus/E-17** | Der Stil gilt je Gerät, Vorschau, HTML und PDF bleiben neutral | 9.4 |
| **Nucleus/E-14** | Paket je App liegt im Repo der App, gebaut aus einer festen Fassung (Umsetzung von Nucleus/E-12) | 14.3 |

Nucleus/E-6 (ein gemeinsames `ui.js` für alle Apps) ist verworfen und durch Nucleus/E-12 ersetzt.

### 21.3 Offen

| Frage | Wann entschieden |
|---|---|
| Web Components für Beans? | nach Schritt 3 |
| Name und Schnitt der neuen Kern-Beans (19.2) | je Schritt mit Muster |
| Oberfläche der Kommerzanwendung: AppDesign oder Vaadin | vor ihrem Beginn |
| Technik des Desktop-Agenten | vor seinem Beginn |

## 22. Risiken

| Risiko | Wahrscheinlich | Folge | Gegenmittel |
|---|---|---|---|
| Framework passt nur zum Reiselogbuch | mittel | nächste App wird teuer | zweite App früh, G-9 |
| Umbau der Gesten bricht Bedienung am Gerät | mittel | störend im Alltag | eigener Schritt, Messung am iPad, Usertest |
| Zu viele Stile | gering | jede sichtbare Änderung muss in allen gefallen | mit zwei Formen und zwei Farbkombinationen beginnen, nur Werte, eine Prüfung je Stil |
| Prüfauswahl lässt etwas aus | gering | Fehler kommt beim Nutzer an | im Zweifel voll, spätestens jede fünfte Version, Bericht nennt Ausgelassenes |
| Zu viele Einstellungen | mittel | Beans werden schwer verständlich | neue Einstellung erst, wenn zwei Apps sie brauchen |
| Ablauf verbirgt zu viel | mittel | Fehlersuche dauert länger | Beschreibung beim Start prüfen, Klartext |
| Umbau zieht sich hin | mittel | zwei Wege nebeneinander | jeder Schritt für sich nützlich, Stand in Kapitel 19 |
| Dieses Dokument veraltet | mittel | Chats arbeiten nach falschen Annahmen | 20.1, Prüfung des PDF |

## 23. Glossar

| Begriff | Bedeutung |
|---|---|
| **Ablauf** | Schicht 2, verbindet alles; bei Spring der Anwendungskontext |
| **AD-Bean** | fertiger Baustein der Oberfläche oder ein Dienst mit fester Schnittstelle |
| **Anschluss** | Vertrag mit dem Gerät, in Java ein Interface mit mehreren Implementierungen |
| **Basis** | CSS mit Größen, Anordnung und Bedienungshilfen, gilt in jedem Stil |
| **Beschreibung** | `app.js`, sagt, was die App ist |
| **Container** | Teil des Ablaufs, der Beans und Anschlüsse verbindet |
| **Fachregel** | reine Funktion mit Wissen der App |
| **Herkunft** | woher eine Bean kommt: Entwurf, App oder AppDesign |
| **Fassung** | unveränderliche Version von AppDesign |
| **Entwurf** | Bean zum Ausprobieren im Katalog, oft mit dem Namen einer vorhandenen |
| **Gegenprobe** | Prüfung mit eingebautem Fehler, muss rot werden |
| **Grundlage** | gemeinsame Hilfen ohne eigenes Verhalten |
| **Nucleus, Zentralkern** | schlanker Kern einer App: Beschreibung und Fachregeln |
| **Paket** | die Beans einer App in einer Datei, gebaut aus einer Fassung; bei Java das ausführbare JAR |
| **Prüf-Griff** | fachliche Schritte einer Bean für Prüfungen |
| **Ring** | Beans benutzen sich im Kreis |
| **Seitenmuster** | fertige Seite aus Beans, z. B. Liste oder Erfassen |
| **Steckbrief** | `bean.json`, sagt, was eine Bean ist und braucht |
| **Stil** | austauschbares Aussehen aus Form und Farben, enthält nur Werte; in Java Swing das Look and Feel |
| **Vorlage** | kleine Beispiel-App, Startpunkt und Prüf-App |

## 24. Quellen

| Quelle | Wofür |
|---|---|
| Enterprise Java, Kursnotizen (Jim Stafford, 14.02.2026), S. 24–38, 184–214, 274–277, 905–913, 1112–1114 | G-1, G-2, G-9, Schichten, Prüfarten |
| Spring Boot Reference 3.2.2 (19.01.2024), S. 7, 31–33, 158–159, 239–248 | G-3, G-5, Andocken, Ausschnitte prüfen |
| Spring Framework Documentation 6.0 (16.11.2022), S. 2–3, 27, 203, 477, 725 | G-4, G-6, G-7, Ereignisse |
| Spring Modulith 2.1.1, Quellcode von `spring-modulith-junit` | Prüfauswahl |
| Book of Vaadin 14 (10.09.2019), S. 19–27, 95–118, 286–294, 313–349, 630–655 | Komponenten, Formulare, Prüf-Griff |
| Messung an `design.css` 5.26.0 und Probe am Reiselogbuch 3.83.0 (24.12.2026, Sitzung AppDesign 0063) | Stile (9.3 bis 9.5) |
| `arbeit/APD-149 0063 Java-Vorbilder und Ziele.md` | Ziele des Nutzers, Grundsätze mit Fundstellen |
| `arbeit/APD-149 0063 Konzept Nucleus.md`, `arbeit/APD-147 0063 Konzept Bean einmal prüfen.md` | Zählungen und Messungen |

Die Zahlen zu Abhängigkeiten stammen aus einer Auswertung von `ui.js` 5.26.0 nach Namen oberster Ebene. Gleichnamige örtliche Variablen können einzelne Verbindungen vortäuschen. 5.21.0 bis 5.26.0 sind noch nicht veröffentlicht.

## Anhang: Beans und ihre Abhängigkeiten

Stand AppDesign 5.26.0. ‚Betroffen‘: So viele andere Beans hängen von ihr ab, auch über Umwege, wenn der Ring gelöst ist.

| Bean | Name | Bereich | Zeilen | Benutzt heute | Betroffen |
|---|---|---|---|---|---|
| `commands` | Befehle | Aktionen und Menüs | 133 | `presentation` | 0 |
| `largecontentviewer` | Großanzeige | Aktionen und Menüs | 92 | `highlight`, `liveregion`, `longpress` | 6 |
| `longpress` | Langes Drücken | Aktionen und Menüs | 180 | `field`, `highlight`, `swipeactions` | 15 |
| `sourcehighlight` | Hervorgehobene Quelle | Aktionen und Menüs | 67 | `liveregion` | 14 |
| `swipeactions` | Wischaktionen | Aktionen und Menüs | 327 | `highlight`, `liveregion`, `splitview` | 1 |
| `expansiontooltip` | Gekürzter Titel | Navigation und Suche | 76 | `liveregion`, `longpress`, `scrollview` | 0 |
| `navigationbar` | Kopfzeile | Navigation und Suche | 50 | `splitview` | 0 |
| `scrollanchor` | Lage der Liste | Navigation und Suche | 122 | `sourcehighlight` | 0 |
| `searchfield` | Suchfeld | Navigation und Suche | 158 | `field`, `liveregion`, `longpress`, `scrollview`, `swipeactions` | 0 |
| `sidebarlist` | Liste der Seitenleiste | Navigation und Suche | 53 | `longpress`, `presentation`, `splitview` | 0 |
| `splitview` | Spalten | Navigation und Suche | 371 | `highlight`, `presentation`, `scrollview`, `swipeactions` | 2 |
| `alert` | Hinweisfenster | Fenster und Meldungen | 108 | `liveregion`, `presentation`, `scrollview` | 5 |
| `notice` | Hinweis-Kasten | Fenster und Meldungen | 55 | `alert` | 4 |
| `autosave` | Automatisch speichern | Eingabe | 48 | `dateformatter` | 0 |
| `datepicker` | Datumsfeld | Eingabe | 39 | – | 0 |
| `decimal` | Zahlenfeld | Eingabe | 129 | – | 0 |
| `emojibar` | Smiley-Leiste | Eingabe | 82 | `longpress`, `presentation`, `segmentedcontrol` | 0 |
| `field` | Eingabefeld (Grundlage) | Eingabe | 340 | `highlight`, `largecontentviewer`, `liveregion` | 5 |
| `guidedform` | Geführte Erfassung | Eingabe | 188 | `field`, `liveregion`, `segmentedcontrol` | 0 |
| `segmentedcontrol` | Auswahl-Kapsel | Eingabe | 65 | – | 2 |
| `textview` | Mehrzeiliges Textfeld | Eingabe | 52 | `field` | 0 |
| `validation` | Pflichtfelder prüfen | Eingabe | 46 | `field` | 0 |
| `quicklook` | Vorschau und Ausgabe | Inhalt | 123 | `notice`, `presentation` | 0 |
| `recentlydeleted` | Zuletzt gelöscht | Inhalt | 126 | `dateformatter`, `field`, `liveregion`, `notice`, `presentation` | 0 |
| `scrollview` | Rollen und Drehen | Inhalt | 485 | `splitview` | 11 |
| `appearance` | Darstellung | Dienste | 67 | – | 2 |
| `application` | App | Dienste | 107 | `appearance`, `liveregion`, `notice`, `pathmonitor`, `presentation` | 0 |
| `backup` | Backup | Dienste | 153 | `appearance`, `dateformatter`, `notice`, `pathmonitor`, `presentation` | 0 |
| `dateformatter` | Datumstexte | Dienste | 36 | – | 3 |
| `highlight` | Berühren | Dienste | 106 | `largecontentviewer`, `longpress` | 22 |
| `liveregion` | Ansage | Dienste | 89 | – | 24 |
| `pathmonitor` | Offline-Hinweis | Dienste | 76 | `liveregion` | 2 |
| `presentation` | Stapel | Dienste | 408 | `alert`, `liveregion`, `longpress`, `sourcehighlight` | 12 |
| `storage` | Speicher | Dienste | 105 | `presentation` | 0 |
| `serviceworker` | Service Worker | Dienste | 112 | – (eigene Datei) | 0 |

## Änderungsverlauf

| Version | Datum | Änderung |
|---|---|---|
| 0.3.0 | 24.12.2026 | Rückmeldung des Nutzers (24.12.2026, Sitzung AppDesign 0063): neues Kapitel 9 ‚Oberfläche und Usability‘ mit Zuständigkeiten, Seitenmustern und austauschbaren Stilen aus Basis, Form und Farben (Nucleus/E-15); Grundsätze G-14 und G-15; Schritt 7 ‚Stile‘; klargestellt, dass vorhandene Beans ihre Namen behalten (12.3). Kapitel ab 9 sind um eins verschoben |
| 0.2.0 | 24.12.2026 | Rückmeldung des Nutzers (24.12.2026, Sitzung AppDesign 0063): neuer Name ‚Zentralkern-Architektur (Nucleus-Modell)‘, vorher ‚Bauplan‘; gleiche Namen für Beans erlaubt (11.3); eine App lädt nur ihre Beans (13.3), das ersetzt Nucleus/E-6; neues Kapitel 12 zum Bean-Katalog als Drehscheibe, Änderungslog gebaut (12.3). Kapitel ab 12 sind um eins verschoben |
| 0.1.0 | 24.12.2026 | Erste Fassung zur Freigabe (Nutzer 24.12.2026, Sitzung AppDesign 0063): Ziele, vier Schichten, Andocken, Prüfen, Umsetzung in neun Schritten. Ersetzt `arbeit/APD-149 0063 Gesamtkonzept Framework.md` |
