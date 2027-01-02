/* ---------- Der Ablauf: aus der Beschreibung wird eine laufende App (Zentralkern-Architektur 5.2 und 6.2) ---------- */

// Aufgaben des Ablaufs, je Datei eine, in der Reihenfolge aus v6/order.json. Eine Aufgabe meldet sich beim Laden an: flowTasks.push({ id, settings, start, stop })
//   settings(flow)   gleich zu Beginn, bevor es eine Bean gibt → { bean: { einstellung: Wert } }, was der Ablauf einer Bean vorgibt, z. B. Funktionen zum Zeichnen.
//                    Hier füllt sie auch flow.levels.device. Nicht asynchron
//   start(flow)      danach, der Reihe nach, asynchron erlaubt. Was sie zurückgibt, steht der App unter app.<id> zur Verfügung
//   stop(flow)       beim Beenden, in umgekehrter Reihenfolge, auch nach einem Fehler in start
// Ist alles gestartet, meldet das Fenster ‚ad-ready‘. Darauf hört die Notansicht (rescue.js): Bleibt es nach einem Fehler aus, erscheint sie.
// flow: { description, settings (get, origin), levels, container, app, beans, journal, trail, launchTime, text, useDays, raised, stop() }. beans: alle Beans dieser App, journal und trail: Fehlerprotokoll und Schritte (recording.js), launchTime: Dauer des Starts in ms. useDays (usedays.js) und raised(), die letzte Umstellung der Daten, gibt es ab der Aufgabe data. views: was die App zeichnet, setzt eine Aufgabe vor navigation (navigation.js). text(Schlüssel, Werte) → Text der App (texts.js), language: die Sprache dazu. Ohne languages erscheint bis Schritt 3.2 der Schlüssel. commands: Befehle, die der Ablauf selbst mitbringt (commands.js)
const flowTasks = [];
// Eigene Beans der App (12.4), gültig für jede danach angelegte App der Seite. Unter AD.define gibt es das erst, wenn AppDesign 6.0.0 den Namen in schnittstelle.json aufnimmt
const ownBeans = [];
function define(id, part, source = 'app') {
  if (source !== 'app' && source !== 'draft') throw new Error(`‚${id}‘: Herkunft ${notThere(source, ['app', 'draft'])}`);
  if (ownBeans.some(b => b.id === id && b.source === source)) throw new Error(`‚${id}‘ gibt es in ‚${source}‘ schon`);
  if (typeof part?.create !== 'function') throw new Error(`‚${id}‘: create fehlt`);
  // defaults wie im Container, oder settings wie im Steckbrief: { name: { default } }
  const fromSettings = Object.fromEntries(Object.entries(part.settings ?? {}).filter(([, s]) => 'default' in s).map(([n, s]) => [n, s.default]));
  ownBeans.push({ id, part: { ...part, defaults: { ...fromSettings, ...part.defaults } }, source });
}

function createFlow(description, { tasks = flowTasks, own = ownBeans } = {}) {
  const { journal, trail } = openRecording(description, { tasks, own }) ?? {};
  const parts = Object.entries(BRIEFS).map(([id, brief]) => ({ id, part: beanPart(id, brief), source: 'appdesign' }));
  for (const source of SOURCES) parts.push(...own.filter(b => b.source === source));
  // Was je Name gilt: Eine Bean mit extends kommt zur vorigen dazu, jede andere ersetzt sie
  const cards = {};
  for (const { id, part } of parts) {
    const before = part.extends && cards[id] || { requires: [], settings: {}, fixed: [] };
    cards[id] = { requires: [...before.requires, ...part.requires ?? []], settings: { ...before.settings, ...Object.fromEntries(Object.keys(part.defaults ?? {}).map(n => [n, { default: part.defaults[n] }])), ...part.settings }, fixed: [...before.fixed, ...part.fixed ?? []] };
  }
  const problems = checkDescription(description, { cards, icons: Object.keys(ICONS) });
  if (problems.length) throw Object.assign(new Error(`Die Beschreibung der App hat ${problems.length === 1 ? 'einen Fehler' : `${problems.length} Fehler`}:\n${problems.join('\n')}`), { name: 'DescriptionError', problems });

  const used = withRequired(description.uses, cards), container = createContainer({ known: Object.keys(cards) });
  for (const { id, part, source } of parts) if (used.has(id)) container.define(id, { ...part, create: (...a) => { try { return part.create(...a); } catch (e) { throw blame(e, id); } } }, source);
  const flat = beans => Object.fromEntries(Object.entries(beans).flatMap(([id, values]) => Object.entries(values).map(([n, v]) => [`${id}.${n}`, v])));
  const levels = { appdesign: flat(Object.fromEntries(Object.entries(cards).map(([id, { settings }]) => [id, Object.fromEntries(Object.entries(settings).map(([n, s]) => [n, s.default]))]))),
    app: flat(description.beans ?? {}), user: {}, device: {} };
  const settings = createSettings(levels), given = {}, give = values => { for (const [id, v] of Object.entries(values ?? {})) given[id] = { ...given[id], ...v }; };
  // Was eine Bean beim Anlegen bekommt: Vorgaben des Ablaufs, darüber App, Benutzer und Gerät. Die Vorgaben aus dem Steckbrief kennt sie schon
  const values = Object.defineProperties({}, Object.fromEntries(Object.entries(cards).map(([id, card]) => [id, { get: () => {
    const chosen = Object.keys(card.settings).filter(n => !['appdesign', undefined].includes(settings.origin(`${id}.${n}`)));
    return { ...given[id], ...Object.fromEntries(chosen.map(n => [n, settings.get(`${id}.${n}`)])) };
  } }])));

  let launched = null; const started = [];
  async function run() {
    try {
      give({ application: { name: document.title, version: description.version, requires: description.requires } });
      for (const task of tasks) try { give(task.settings?.(flow)); } catch (e) { throw blame(e, task.id); }
      container.start(values);
      for (const task of tasks) {
        if (task.id in app) throw new Error(`Aufgabe ‚${task.id}‘: diesen Namen gibt es an der App schon`);
        trail.add('start', task.id); started.push(task); let result; try { result = await task.start?.(flow); } catch (e) { throw blame(e, task.id); } if (result !== undefined) app[task.id] = result;
      }
    } catch (e) { stop(); throw e; }
    flow.launchTime = Math.round(performance.now()); trail.add('ready'); dispatchEvent(new Event('ad-ready'));
  }
  // Beendet alles in umgekehrter Reihenfolge. Scheitert etwas dabei, ist der Rest trotzdem dran
  function stop() {
    const quiet = end => { try { end(); } catch (e) { console.error(e); } };
    while (started.length) { const task = started.pop(); quiet(() => task.stop?.(flow)); delete app[task.id]; }
    quiet(() => container.stop());
  }
  const app = { launch: () => launched ??= run() }, flow = { description, settings, levels, container, app, beans: [...used].sort(), journal, trail, text: (key, { form } = {}) => form ? formOf(key, key, form) : key, language: 'de', commands: [], views: {}, stop };
  return flow;
}

// AD.createApplication kennt zwei Aufrufe: die Beschreibung einer App und wie bisher die Bean application mit name, version, requires, serviceWorker.
// Eine Beschreibung erkennt man an model. Fehlt es, an id oder uses, solange kein name dabei ist: So wird auch ein vergessenes model gemeldet
const isDescription = options => options !== null && typeof options === 'object' && ('model' in options || !('name' in options) && ('id' in options || 'uses' in options));
let openApplication = (...args) => isDescription(args[0]) ? createFlow(args[0]).app : createApplication(...args);
