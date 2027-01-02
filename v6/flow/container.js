/* ---------- Der Container verbindet Beans und Anschlüsse (Zentralkern-Architektur 6.5 und 12.4) ---------- */

// Er kennt nur Steckbriefe, nicht den Inhalt. Mehrere Beans dürfen gleich heißen: Es gilt die nächste, erst Entwurf, dann App, dann AppDesign.
//   define(id, part, source)   part: { scope: 'app' | 'use', requires, optional, defaults, create(use, options) → Bean }, dazu
//                                extends: true   baut auf der Bean gleichen Namens auf, sie steht als use.original bereit. create gibt nur zurück, was anders ist
//                                page: true      die Seite hat die Bean schon beim Laden angelegt. Der Container gibt sie nur weiter und beendet sie nicht
//   start(values)              legt an, was es einmal je App gibt. values: je Bean ihre Einstellungen, gelesen beim Anlegen
//   open() → { create(id, options), close() }   eine Ansicht oder ein Fenster mit seinen eigenen Beans
//   get(id), order(), stop()
// known: Namen aller Beans, die es gibt, auch wenn diese App sie nicht nennt. Nur für die Meldung
const SOURCES = ['appdesign', 'app', 'draft'], SCOPES = ['app', 'use'];
function createContainer({ known = [] } = {}) {
  const parts = new Map(), ready = new Map(), appBeans = [];
  let settings = {};
  const unknown = id => known.includes(id) ? `‚${id}‘ fehlt in uses` : notThere(id, [...parts.keys(), ...known]);
  const define = (id, part, source = 'appdesign') => {
    const same = parts.get(id) || {};
    if (!SOURCES.includes(source)) throw new Error(`‚${id}‘: Herkunft ${notThere(source, SOURCES)}`);
    if (same[source]) throw new Error(`‚${id}‘ gibt es in ‚${source}‘ schon`);
    if (!part.extends && !SCOPES.includes(part.scope)) throw new Error(`‚${id}‘: scope fehlt, ‚app‘ oder ‚use‘`);
    parts.set(id, { ...same, [source]: { requires: [], optional: [], defaults: {}, extends: false, ...part } });
  };
  // Alle Beans mit diesem Namen, die nächste zuerst; ohne extends endet die Reihe bei ihr
  const chain = id => {
    const all = SOURCES.filter(s => parts.get(id)[s]).reverse().map(s => parts.get(id)[s]), end = all.findIndex(p => !p.extends);
    if (end < 0) throw new Error(`‚${id}‘ erweitert eine Bean, die es nicht gibt`);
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
      if (!parts.has(id)) throw new Error(`‚${path.at(-1)}‘ braucht ‚${id}‘: ${unknown(id)}`);
      path.push(id); chain(id).flatMap(needs).forEach(visit); path.pop(); done.push(id);
    };
    [...parts.keys()].forEach(visit);
    return done;
  };
  // Legt eine Bean an. Was es einmal gibt, bekommt sie fertig, alles andere als Funktion zum Anlegen
  const build = (id, options, group) => {
    const make = ([part, ...rest]) => {
      const use = Object.fromEntries(needs(part).map(r => [r, once(r) ? ready.get(r) : o => build(r, o, group)])), original = part.extends ? make(rest) : null;
      const bean = part.create(original ? { ...use, original } : use, { ...part.defaults, ...settings[id], ...options });
      return original ? Object.create(original, Object.getOwnPropertyDescriptors(bean)) : bean;   // was sie nicht ändert, macht das Original, auch Werte, die sich später ändern
    };
    const bean = make(chain(id));
    group?.push(bean);
    return bean;
  };
  // Zuletzt angelegt, zuerst beendet. Scheitert eine beim Beenden, sind die übrigen trotzdem dran
  const end = group => {
    const errors = [];
    while (group.length) { try { group.pop()?.disconnect?.(); } catch (e) { errors.push(e); } }
    if (errors.length) throw errors[0];
  };
  const start = (values = {}) => {
    settings = values;
    for (const id of order().filter(once)) { const bean = build(id); ready.set(id, bean); if (!chain(id).at(-1).page) appBeans.push(bean); }
  };
  // Eine Ansicht oder ein Fenster: legt seine Beans an und beendet beim Schließen alle zusammen
  const open = () => {
    const group = [];
    const create = (id, options) => {
      if (!parts.has(id)) throw new Error(unknown(id));
      if (once(id)) throw new Error(`‚${id}‘ gibt es nur einmal`);
      return build(id, options, group);
    };
    return { create, close: () => end(group) };
  };
  return { define, order, start, open, get: id => { if (!parts.has(id)) throw new Error(unknown(id)); return ready.get(id); }, stop: () => { ready.clear(); end(appBeans); } };
}
