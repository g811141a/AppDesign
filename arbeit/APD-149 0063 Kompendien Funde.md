# Funde aus den fünf Kompendien (Sitzung AppDesign 0063)

**Stand 25.12.2026** · Alle 15 Vorschläge sind freigegeben und in Zentralkern-Architektur 0.18.0 und Umsetzungsplan 0.4.13 eingearbeitet. Verglichen wurde mit Zentralkern-Architektur 0.17.1, Umsetzungsplan 0.4.12, Designrichtlinie und `v5/design.css`.

## Gelesen

Die Bücher liegen seit 25.12.2026 im privaten Repo `Kompendien` (Nutzer, im Chat), mit Übersicht und Umrechnung der Seitenzahlen in dessen `README.md`.

Alle fünf PDFs des Nutzers von vorn bis hinten, zusammen 4.597 Seiten. Gelesen ist der ganze Fließtext. Von längeren Code-Beispielen ist nur die erste Zeile gelesen, Text in Bildern gar nicht, reine Einstellungs- und Versionslisten in Spring Boot sind nur überflogen.

Seitenzahlen wie gedruckt: K = Kursnotizen (jhu784) · B = Spring Boot Reference · S = Spring Framework · V = Book of Vaadin 14. Die deutsche Spring-Boot-Sammlung brachte nichts Neues.

## Vorschläge für das Konzept

| Nr. | Vorschlag | Heute im Konzept | Fundstelle |
|---|---|---|---|
| **F-1** | **Lebensdauer einer Bean:** manche gibt es einmal je App (`presentation`, `storage`), manche je Verwendung neu (`decimal`, `field`). Wird ein Fenster geschlossen, werden seine Beans beendet, in umgekehrter Reihenfolge | Fehler: Der Container (6.5) legt jede Bean genau einmal an. Probe mit dem Code aus 6.5: Zwei Zahlenfelder sind dasselbe Teil, eine 7 im ersten steht auch im zweiten. `disconnect` ruft niemand auf | S 41, 53–66, 73 |
| **F-2** | **Ein Vertrag für alle Eingabefelder:** Wert, leer, Pflicht, gesperrt, nur lesen, Fehler, Fokus und das Ereignis `change`, das nur bei einer Eingabe des Benutzers kommt. Eine gemeinsame Prüfung wie bei den Anschlüssen | fehlt; `validation`, `autosave` und `guidedform` müssten jede Feldart einzeln kennen | V 95–111, 137–149, 332–350, 424 |
| **F-3** | **Fester Weg jedes Befehls:** darf er, geht es gerade, nachfragen, ausführen, prüfen, speichern, melden. ‚Fertig‘ sagt die App erst, wenn gespeichert ist. Kein Aspekt (AOP), nur eine feste Kette im Ablauf | 6.3 zeigt die Kette einer Änderung ohne diese Schritte. Offen ist, was zu sehen ist, wenn das Speichern scheitert | K 628–671, 854–858 · S 706–707, 723–724 |
| **F-4** | **Notansicht:** Scheitert der Start, erscheint eine kleine Seite ohne Beans mit ‚Neu laden‘, ‚Backup sichern‘, ‚Protokoll teilen‘ | 6.6 sagt nur ‚App startet nicht‘; der Rückweg (16.3) braucht erst eine neue Version | B 54–55, 59–63 · S 865 |
| **F-5** | **Selbstauskunft:** versteckte Seite hinter ‚Über diese App‘ mit Einstellungen und ihrer Herkunft, Datenformat, Startdauer, letzten Schritten vor einem Fehler, nie Inhalte | 16.2 nennt Version, Fassung, Beans, Speicher, Backup, offline | B 473–511, 533 · K 210–213, 227–231 |
| **F-6** | **Steckbrief vervollständigen:** veraltet (seit, warum, Ersatz), Beans, die sie nur nutzt, wenn sie da sind, erlaubte Werte, darf leer sein | 12.5 und 14.7 verlassen sich auf ‚veraltet‘ und ‚ersetzt durch‘, in 7.3 gibt es kein Feld dafür | B 861–864 · S 95, 431 |
| **F-7** | **Fehlerarten der Anschlüsse:** feste Liste wie voll, nicht erlaubt, abgebrochen, nicht erreichbar. Jede Art hat ihren Text | Vertrag in 10 beschreibt nur den Erfolg | S 725, 743, 977–979 · K 404–412 |
| **F-8** | **Zeitgesteuertes an einer Stelle:** Erinnerung ans Backup, Fristen, automatisch speichern, Tageswechsel. Nach einer Pause wird nachgeholt, nichts läuft doppelt | an vier Stellen einzeln erwähnt (6.4, 7.4, 11.3, 16.4) | S 1348–1363 |
| **F-9** | **Datei von außen erst ganz prüfen,** auch Größe und Art, alle Abweichungen auf einmal nennen, dann ganz oder gar nicht übernehmen | 11.5 nennt die Grenze, nicht die Reihenfolge | K 1064–1093 · S 848, 1114 |
| **F-10** | **Netz:** Höchstwartezeit bei jedem Aufruf, ‚gesendet‘ ist nicht ‚bestätigt‘. Fehlt bei einem Befehl das nötige Recht in der Beschreibung, ist das ein Fehler | erst für Kommerzanwendung und Agent nötig | B 443 · S 1233–1234, 1272, 1295–1296 · K 514–519 |
| **F-11** | **Prüfregeln:** Gespeichertes nach neuem Öffnen lesen, alle Abweichungen einer Prüfung auf einmal, unerwarteter Netzaufruf ist rot, Prüf-Griff auch für Seitenmuster | 15.3 und 15.5 nennen das nicht | S 588, 602, 619, 649–654, 660 · K 298–299 |

## Vorschläge für den Style Guide

| Nr. | Vorschlag | Heute | Fundstelle |
|---|---|---|---|
| **S-1** | **Benannte Stufen** für Abstände und Rundungen statt einzelner Zahlen | Schrift hat Stufen. Bei Abständen stehen 27 verschiedene px-Werte an 282 Stellen, bei Rundungen neun an 49 Stellen | V 798–807 |
| **S-2** | **Vollständige Liste der Stilwerte,** jede Fläche mit ihrer Textfarbe als Paar, der Kontrast wird je Paar geprüft | 8.3 zeigt nur einen Auszug; ein Paar gibt es nur beim Akzent (`--accent-fill`, `--accent-ink`) | V 798–807 |
| **S-3** | **Zustände:** Erledigt, Achtung, Hinweis als Farbe mit Symbol und als kleine Marke | 8.13 kennt keinen davon. Orange (`--warn`) gibt es in der Designrichtlinie, im Konzept fehlt es | V 798–807 |
| **S-4** | **Zahlen gleich breit** in Spalten und Statistik | nur an drei Stellen in `design.css` | V 806 |

## Bewusst nicht vorgeschlagen

- **Dichte als dritter Stilteil** (V 244): widerspricht 44 × 44 px. Die dichte Tabelle am Desktop ist schon vorgesehen (8.6).
- **Mehrfachauswahl** (V 60–64): erst, wenn eine App sie braucht (Grundsatz 9).
- **Eigenes Austauschformat für Backups** (K 906–909): lohnt sich nur mit Server, dort gibt es die beschriebene Schnittstelle (18.3).
- **Schon im Konzept:** Fehler in Klartext beim Start, Ringe finden, Herkunft einer Einstellung, Umstieg Schritt für Schritt, Rückweg, Prüf-Griff, wiederholbare Schritte, nichts doppelt senden, Offline-Vorgaben.

## Freigegeben

Eingearbeitet in Zentralkern-Architektur 0.18.0. Bei Abweichungen gilt das Konzept.

### F-1 Lebensdauer einer Bean (Nutzer 25.12.2026, Entscheidung Nucleus/E-36)

Wortlaut für 6.5, 7.3 (Pflichtfeld `scope`), 7.4 und 12.3:

- **`scope` im Steckbrief** sagt, wie oft es eine Bean gibt: `app` = einmal je App, z. B. `presentation` und der Speicher; `use` = je Verwendung neu, z. B. `decimal`. Fehlt die Angabe, ist das ein Fehler beim Bauen.
- **Was sich zwischen zwei Stellen unterscheiden kann,** etwa der Wert eines Felds, gehört in eine Bean mit `use`.
- **Ein Fenster oder eine Ansicht** legt seine Beans über `open()` an. `close()` beendet sie alle, die zuletzt angelegte zuerst.
- **Braucht eine Bean eine andere,** bekommt sie eine mit `app` fertig und eine mit `use` als Funktion zum Anlegen.
- **Legt eine Bean mit `app` kurzlebige Beans an,** beendet sie diese selbst.

Der Code ist geprüft: zwei Felder mit eigenem Wert, Einstellungen je Verwendung, Erweitern mit `extends`, Reihenfolge beim Beenden, doppeltes Schließen, Ring, fehlende Angabe.

```js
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

### F-2 Gemeinsamer Vertrag aller Eingabefelder (Nutzer 25.12.2026, Entscheidung Nucleus/E-37)

Neuer Abschnitt am Ende von Kapitel 7, Verweise aus 11.5 und 12.3:

| Teil | Bedeutung |
|---|---|
| `value` | der Inhalt als Zahl, Text, Datum oder Auswahl. Leer ist immer `null`, nur ein Schalter ist nie leer (`false`) |
| `required`, `disabled`, `readOnly` | Pflicht; gesperrt; nur lesen, aber gut lesbar und auswählbar |
| `error` | Fehlertext am Feld, leer = kein Fehler |
| `focus()` | setzt den Cursor in das Feld |
| `change` | nur bei einer Eingabe des Benutzers, mit `{ value }`. Setzt die App einen Wert, bleibt es still, wie bei HTML |

- **Neue Feldart:** Besteht sie die gemeinsame Prüfung, arbeiten `validation`, `autosave` und `guidedform` sofort mit ihr.
- **Umbau:** `textview.text` und `selection` der Auswahl werden zu `value`, der Leerwert von Text und Datum zu `null`. Gespeicherte Daten bleiben, wie sie sind: Ein leerer Text gilt beim Lesen als leer.

```js
// Dieselbe Prüfung für jedes Eingabefeld. enter: Eingabe wie vom Benutzer, sample: gültiger Wert, empty: Wert ohne Inhalt
function checkField(create, { enter, sample, empty = null }) {
  const errors = [], same = (a, b) => JSON.stringify(a) === JSON.stringify(b), events = [];
  const field = create({}), off = field.on('change', e => events.push(e.value));
  const expect = (ok, text) => { if (!ok) errors.push(text); };
  expect(same(field.value, empty), 'neues Feld ist nicht leer');
  field.value = sample; expect(same(field.value, sample), 'gesetzter Wert kommt nicht unverändert zurück');
  expect(events.length === 0, 'change gemeldet, obwohl die App den Wert gesetzt hat');
  field.value = empty; expect(same(field.value, empty), 'Feld lässt sich nicht leeren');
  enter(field, sample); expect(same(events, [sample]), 'Eingabe des Benutzers nicht genau einmal gemeldet');
  for (const state of ['required', 'disabled', 'readOnly']) { field[state] = true; expect(field[state] === true, `${state} fehlt`); field[state] = false; }
  field.error = 'Bitte prüfen.'; expect(field.error === 'Bitte prüfen.', 'error fehlt'); field.error = '';
  for (const state of ['disabled', 'readOnly']) {
    field.value = empty; field[state] = true; enter(field, sample);
    expect(same(field.value, empty) && events.length === 1, `${state}: Eingabe wirkt trotzdem`); field[state] = false;
  }
  off(); enter(field, sample); expect(events.length === 1, 'meldet nach der Abmeldung weiter');
  return errors;
}
```

### F-3 Der feste Weg jedes Befehls (Nutzer 25.12.2026, Entscheidung Nucleus/E-38)

Neuer Abschnitt am Ende von Kapitel 6, Verweise aus 5.2, 6.6 und 8.15:

1. **Erlaubt und möglich?** Sonst nennt die App den Grund.
2. **Nachfragen,** nur wenn etwas endgültig verloren ginge.
3. **Ausführen und prüfen.** Stimmt danach etwas nicht, gilt der Stand von vorher.
4. **Speichern.**
5. **Melden,** erst wenn wirklich gespeichert ist.

- **Scheitert das Speichern,** bleibt die Änderung sichtbar. Der Hinweis ‚noch nicht gespeichert‘ mit ‚Erneut versuchen‘ und ‚Backup erstellen‘ bleibt stehen, bis das Speichern gelungen ist.
- **Kein Schritt lässt sich überspringen.** Ein Befehl macht nur seine eigenen Angaben, z. B. `available`.
- **Kein Aspekt (AOP):** Der Weg steht an einer Stelle im Ablauf und ist dort zu lesen.

Geprüft: acht Fälle, darunter fehlendes Recht, Abbruch, Fehler mittendrin und gescheitertes Speichern.

```js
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

### F-4 Notansicht (Nutzer 25.12.2026, Entscheidung Nucleus/E-39)

Neuer Abschnitt am Ende von Kapitel 16, Verweise aus 5.1, 6.2, 6.6 und 16.3. Anlass: Probe am 25.12.2026, ein eingebauter Fehler beim Start des Reiselogbuchs ergibt heute eine leere Seite.

- **Wann:** nur, wenn vor der ersten Ansicht ein Fehler auftritt und die App 2 Sekunden später nicht läuft.
- **Was:** ‚Neu laden‘, ‚Backup sichern‘, ‚Protokoll teilen‘. ‚Deine Daten sind noch auf diesem Gerät‘ steht nur da, wenn wirklich welche gefunden wurden.
- **Sie steht für sich allein** in `index.html` und braucht keine Bean.
- **Sie liest nur** und ändert nichts an den Daten. Das Protokoll enthält Art und Stelle des Fehlers, nie Texte.
- **Das Backup** ist mit `rescue` gekennzeichnet. Jede gesunde Version der App kann es laden.
- **Geprüft** wird sie bei jeder Version: mit eingebautem Fehler starten, sichern, in einer gesunden App laden.

Muster geprüft in Chromium und WebKit: gesunder Start, harmloser Fehler, Skriptfehler, fehlende Datei, abgelehntes Promise, leerer Speicher, vorhandene Daten, keine Daten anderer Apps. Noch offen: Das Laden in einer gesunden App lässt sich erst mit AppDesign 6 prüfen, das Teilen-Menü nur am Gerät.

```js
// Notansicht: steht direkt in index.html, vor allem anderen, und braucht keine Bean. Sie liest nur und ändert nichts
// ready() meldet der Ablauf nach der ersten Ansicht. Ein Fehler davor zeigt die Notansicht, wenn die App 2 Sekunden später nicht läuft
function createRescue({ app, version, wait = 2000 }) {
  const T = navigator.language.startsWith('en')
    ? ['The app could not start', 'Your data is still on this device.', 'Reload', 'Save backup', 'Share log', 'Saving did not work.']
    : ['Die App konnte nicht starten', 'Deine Daten sind noch auf diesem Gerät.', 'Neu laden', 'Backup sichern', 'Protokoll teilen', 'Das Sichern hat nicht geklappt.'];
  let ready = false, waiting = false;
  const errors = [];
  const own = () => Object.fromEntries(Object.keys(localStorage).filter(k => k.startsWith(`${app}.`)).map(k => [k, localStorage.getItem(k)]));
  const entries = async () => {
    if (!(await indexedDB.databases()).some(d => d.name === app)) return {};         // nie eine leere Datenbank anlegen
    const get = r => new Promise((done, failed) => { r.onsuccess = () => done(r.result); r.onerror = () => failed(r.error); });
    const db = await get(indexedDB.open(app)), store = db.transaction('entries').objectStore('entries');
    const [keys, values] = await Promise.all([get(store.getAllKeys()), get(store.getAll())]);
    db.close();
    return Object.fromEntries(keys.map((k, i) => [k, values[i]]));
  };
  const send = async (name, content) => {
    const file = new File([JSON.stringify(content)], name, { type: 'application/json' });
    if (navigator.canShare?.({ files: [file] })) return navigator.share({ files: [file] });
    Object.assign(document.createElement('a'), { href: URL.createObjectURL(file), download: name }).click();
  };
  const show = () => {
    const box = document.createElement('main'), add = (tag, text) => box.appendChild(Object.assign(document.createElement(tag), { textContent: text }));
    box.style.cssText = 'max-width:22em;margin:20vh auto 0;padding:0 20px;font:17px/1.45 -apple-system,sans-serif;text-align:center';
    add('h1', T[0]).style.fontSize = '22px'; 
    const line = add('p', '');                                                        // der Satz steht nur da, wenn wirklich Daten da sind
    entries().then(e => { if (Object.keys({ ...e, ...own() }).length) line.textContent = T[1]; }, () => {});
    const note = add('p', ''); note.setAttribute('role', 'status');
    const button = (text, run) => {
      const b = add('button', text); b.style.cssText = 'display:block;width:100%;min-height:44px;margin:12px 0;font:inherit';
      b.onclick = async () => { note.textContent = ''; try { await run(); } catch (e) { if (e?.name !== 'AbortError') note.textContent = T[5]; } };
    };
    button(T[2], () => location.reload());
    button(T[3], async () => send(`Backup ${app} ${new Date().toISOString().slice(0, 10)}.json`, { app, version, rescue: true, entries: await entries(), local: own() }));
    button(T[4], () => send(`Protokoll ${app}.json`, { app, version, errors }));
    document.body.replaceChildren(box);
  };
  const failed = e => {
    if (ready) return;
    const error = e.error ?? e.reason;                                               // nur Art und Stelle, nie der Meldungstext
    errors.push({ type: error?.name ?? 'Datei fehlt', where: String(error?.stack ?? e.target?.src ?? '').match(/[\w.-]+\.(?:js|html)(?::\d+:\d+)?/g)?.slice(0, 3) ?? [] });
    if (!waiting) { waiting = true; setTimeout(() => ready || show(), wait); }
  };
  addEventListener('error', failed, true); addEventListener('unhandledrejection', failed);
  return { ready: () => { ready = true; } };
}
```

### F-5 Technische Auskunft (Nutzer 25.12.2026, Entscheidung Nucleus/E-40)

Ergänzung in 16.2: Langes Drücken auf die Versionsnummer in ‚Über diese App‘ öffnet die Seite ‚Technische Auskunft‘. Sie ist bewusst versteckt, wie bei Apple, und deshalb nur so erreichbar.

| Auskunft | Inhalt |
|---|---|
| **Einstellungen** | jeder Wert und seine Herkunft (`origin`, 5.6) |
| **Daten** | Datenformat, letzte Umstellung, Zahl der Einträge |
| **Start** | Dauer bis zur ersten Ansicht |
| **Letzte Schritte** | höchstens 20 vor jedem Fehler |

- **Nie Inhalte:** Ein Schritt nennt nur Namen aus dem Code, z. B. ‚open trip‘. Etwas anderes lehnt der Code ab.
- **Im Normalfall wird nichts gespeichert:** Die Schritte stehen nur im Arbeitsspeicher. Erst ein Fehler schreibt sie mit ins Fehlerprotokoll.
- **‚Teilen‘** schickt alles zusammen. Anders verlässt nichts das Gerät.

```js
// Die letzten Schritte, nur im Arbeitsspeicher. Erst ein Fehler schreibt sie mit ins Protokoll (16.2)
// Ein Schritt nennt nur Namen aus dem Code, z. B. ‚open trip‘. Werte lehnt add ab, damit nie ein Inhalt hineingerät
function createTrail({ names, limit = 20, now = Date.now }) {
  const steps = [], begin = now();
  const add = (action, target = '') => {
    for (const name of [action, target]) if (name && !names.has(name)) throw new Error('trail: Schritt mit unbekanntem Namen');
    steps.push(`${((now() - begin) / 1000).toFixed(1)} s ${action} ${target}`.trim());
    if (steps.length > limit) steps.shift();                                       // die ältesten fallen weg
  };
  return { add, read: () => [...steps] };
}
```

### F-6 bis F-11 Sechs Ergänzungen (Nutzer 25.12.2026, Entscheidung Nucleus/E-41)

**F-6 Steckbrief (7.3, 6.5, 12.5):**
- `optional`: Beans, die mitbenutzt werden, wenn die App sie hat. Das Paket holt sie nicht von selbst dazu. Beispiel: `textview` zeigt die Smiley-Leiste nur, wenn die App `emojibar` nennt. Im Container oben schon enthalten und geprüft.
- `deprecated`: `{ since, why, replacement }`, an der ganzen Bean oder an einer Einstellung. Daraus entstehen die Meldungen beim Heben einer App (14.7).
- `values`: erlaubte Werte einer Einstellung, wenn es eine feste Auswahl ist.

**F-7 Fehlerarten der Anschlüsse (10, 6.6):** Jeder Anschluss meldet Fehler nur mit diesen Namen der Web-Plattform. Alles andere gilt als unerwartet und kommt ins Fehlerprotokoll. Der Text zu jeder Art steht einmal in AppDesign.

| Name | Bedeutung |
|---|---|
| `QuotaExceededError` | Speicher voll |
| `NotAllowedError` | nicht erlaubt |
| `AbortError` | vom Benutzer abgebrochen, keine Meldung |
| `NetworkError` | nicht erreichbar |
| `TimeoutError` | keine Antwort in der Höchstwartezeit |
| `NotReadableError` | Datei oder Daten nicht lesbar |

**F-8 Zeitgesteuertes (6.1):** Erinnerung ans Backup, Ablauf von ‚Zuletzt gelöscht‘, automatisches Speichern und Tageswechsel meldet jede Bean beim Ablauf an. Er allein stellt die Uhr. Jede Aufgabe läuft nur einmal zur Zeit. War die App im Hintergrund, wird Versäumtes bei der Rückkehr einmal nachgeholt, nicht mehrfach.

**F-9 Dateien von außen (11.5):** Zuerst wird die ganze Datei geprüft: Größe, Art, App, Format, dann alle Werte. Erst danach ändert sich etwas, und dann ganz oder gar nicht. Ist die Datei beschädigt oder von einer anderen App, wird nichts übernommen. Sind nur einzelne Werte falsch, nennt die App alle auf einmal, und der Benutzer entscheidet: ohne sie laden oder abbrechen. So sperrt ein einziger falscher Wert nie ein ganzes Backup.

**F-10 Netz (10, 11.3, 18.2):** Jeder Aufruf hat eine Höchstwartezeit. Änderungen bleiben in einer Liste auf dem Gerät, bis der Server sie bestätigt hat, auch über einen Neustart. ‚Gesendet‘ reicht nicht. Nennt ein Befehl in einer App mit Anmeldung kein Recht, ist das ein Fehler beim Start.

**F-11 Prüfregeln (15.3, 15.5):**
- Ob etwas gespeichert ist, zeigt erst das Lesen nach einem Neustart der App.
- Eine Prüfung nennt alle Abweichungen, nicht nur die erste.
- Ein Netzaufruf, den die Prüfung nicht erwartet, ist rot.
- Auch jedes Seitenmuster (8.2) hat einen Prüf-Griff.

### S-1 bis S-4 Style Guide (Nutzer 25.12.2026, Entscheidung Nucleus/E-42)

Wortlaut in Zentralkern-Architektur 8.17. Werte der Marken aus dem Muster, das der Nutzer gesehen hat (Schrift auf Fläche):

| Zustand | Hell | Dunkel |
|---|---|---|
| Erledigt | `#1b6e30` auf `#e1f4e6`, 5,5 : 1 | `#6fdc88` auf `#17361f`, 7,7 : 1 |
| Achtung | `#8f4500` auf `#fdecd8`, 6,0 : 1 | `#ffb957` auf `#3f2b0e`, 7,9 : 1 |
| Fehler | `#a8221b` auf `#fde6e4`, 6,1 : 1 | `#ff958e` auf `#47211f`, 6,6 : 1 |
| Hinweis | `#4c4c52` auf `#e8e8ed`, 7,0 : 1 | `#d0d0d5` auf `#3e3e42`, 6,9 : 1 |
