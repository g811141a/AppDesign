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
