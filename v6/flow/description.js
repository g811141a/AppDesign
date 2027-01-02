/* ---------- Die Beschreibung einer App prüfen (Zentralkern-Architektur 5.2 und 6.2) ---------- */

// Feldarten und die Bean, die das Feld zeigt. Eine neue Art kommt nur hier dazu
const FIELD_TYPES = { text: 'field', textview: 'textview', decimal: 'decimal', datepicker: 'datepicker', toggle: null };
// Namen, die jeder Eintrag schon hat (11.1)
const ENTRY_NAMES = ['id', 'items', 'metaAt', 'changedAt', 'changedOn'];
// Die Kennung einer App. Sie steht in jedem Schlüssel, im Namen der Datenbank und in jedem Backup (16.1)
const APP_ID = /^[a-z][a-z0-9-]*$/;
// Die genannten Beans und alles, was sie brauchen. Was es nicht gibt, meldet checkDescription
function withRequired(uses, cards) {
  const all = new Set(), visit = id => { if (all.has(id) || !Object.hasOwn(cards, id)) return; all.add(id); cards[id].requires.forEach(visit); };
  uses.forEach(visit); return all;
}

// checkDescription(Beschreibung, { cards, icons }) → alle Fehler auf einmal, je Zeile ‚Stelle: was falsch ist‘, leer heißt richtig
//   cards: je Bean { requires, settings: { name: { values } }, fixed }   icons: Namen aller Symbole
function checkDescription(description, { cards, icons }) {
  const errors = [], add = (place, text) => { errors.push(`${place}: ${text}`); };
  const isObject = v => v !== null && typeof v === 'object' && !Array.isArray(v), isText = v => typeof v === 'string' && v !== '', isFunction = v => typeof v === 'function';
  const KINDS = { Text: isText, Liste: Array.isArray, Objekt: isObject, Funktion: isFunction, 'ganze Zahl ab 1': v => Number.isInteger(v) && v > 0 };
  const ARTICLE = { Text: 'ein Text', Liste: 'eine Liste', Objekt: 'ein Objekt', Funktion: 'eine Funktion', 'ganze Zahl ab 1': 'eine ganze Zahl ab 1' };
  const is = (value, kind, place) => { const ok = KINDS[kind](value); if (!ok) add(place, `muss ${ARTICLE[kind]} sein`); return ok; };
  // Namen und Arten eines Objekts. kinds: { name: Art oder null }, needed: Pflichtangaben. Ergebnis: die Namen mit richtiger Art
  const shape = (value, place, kinds, needed = []) => {
    const at = name => place ? `${place}.${name}` : name, good = [];
    for (const name of Object.keys(value)) {
      if (!Object.hasOwn(kinds, name)) add(place || 'Beschreibung', notThere(name, Object.keys(kinds)));
      else if (value[name] !== undefined && (!kinds[name] || is(value[name], kinds[name], at(name)))) good.push(name);
    }
    for (const name of needed) if (value[name] === undefined) add(place || 'Beschreibung', `‚${name}‘ fehlt`);
    return name => good.includes(name);
  };
  const twice = (names, place) => { for (const name of new Set(names.filter((n, i) => names.indexOf(n) < i))) add(place, `‚${name}‘ steht doppelt`); };
  const texts = (list, place) => { list.forEach((x, i) => is(x, 'Text', `${place}[${i}]`)); const good = list.filter(isText); twice(good, place); return good; };
  const setting = (place, name, value, card) => {
    const values = card.settings[name].values;
    if (values && !values.includes(value)) add(`${place}.${name}`, `${notThere(value, values)}${nearest(value, values) === null ? `, möglich: ${values.map(v => `‚${v}‘`).join(', ')}` : ''}`);
  };
  if (!isObject(description)) return ['Beschreibung: muss ein Objekt sein'];

  const has = shape(description, '', { id: 'Text', version: 'Text', requires: 'Text', uses: 'Liste', model: 'Objekt', languages: 'Liste', appearance: 'Objekt', list: 'Objekt', detail: 'Objekt', commands: 'Liste', output: null, beans: 'Objekt' },
    ['id', 'version', 'requires', 'uses', 'model']);
  if (has('id') && !APP_ID.test(description.id)) add('id', `‚${description.id}‘ darf nur Kleinbuchstaben, Ziffern und Bindestriche haben, z. B. ‚packliste‘`);
  for (const name of ['version', 'requires']) if (has(name) && !/^\d+\.\d+\.\d+$/.test(description[name])) add(name, `‚${description[name]}‘ ist keine Version wie ‚1.0.0‘`);

  const uses = has('uses') ? texts(description.uses, 'uses') : [], used = withRequired(uses, cards);
  for (const id of new Set(uses)) if (!Object.hasOwn(cards, id)) add('uses', `Bean ${notThere(id, Object.keys(cards))}`);

  // Felder eines Eintrags. Ergebnis: die Schlüssel ihrer Texte
  const fields = (model, place) => {
    const keys = [];
    for (const [name, field] of Object.entries(model.fields)) {
      const at = `${place}.${name}`; keys.push(at);
      if (ENTRY_NAMES.includes(name)) add(at, 'diesen Namen vergibt AppDesign selbst');
      else if (!/^[A-Za-z]\w*$/.test(name)) add(at, 'ein Feldname besteht aus Buchstaben und Ziffern');
      if (!is(field, 'Objekt', at)) continue;
      if (field.type === undefined) { add(at, '‚type‘ fehlt'); continue; }
      if (!Object.hasOwn(FIELD_TYPES, field.type)) { add(at, `Art ${notThere(field.type, Object.keys(FIELD_TYPES))}`); continue; }
      const bean = FIELD_TYPES[field.type], card = cards[bean] ?? { settings: {} };
      if (bean && has('uses') && !used.has(bean)) add(at, `Art ‚${field.type}‘ braucht die Bean ‚${bean}‘, sie fehlt in uses`);
      const settings = field.type === 'text' ? {} : card.settings;   // die Einstellungen von field gelten für die ganze Seite, nicht für ein Feld
      for (const key of Object.keys(field)) if (!['type', 'required', 'value'].includes(key)) { if (Object.hasOwn(settings, key)) setting(at, key, field[key], { settings }); else add(at, notThere(key, ['type', 'required', 'value', ...Object.keys(settings)])); }
    }
    return keys;
  };
  const entry = (model, place, kinds, needed) => {
    const ok = shape(model, place, { entry: 'Text', fields: 'Objekt', check: 'Funktion', ...kinds }, ['entry', 'fields', ...needed]);
    if (ok('entry') && !/^[a-z][A-Za-z0-9]*$/.test(model.entry)) add(`${place}.entry`, `‚${model.entry}‘ muss mit einem Kleinbuchstaben beginnen und darf nur Buchstaben und Ziffern haben`);
    return { ok, keys: ok('fields') ? fields(model, ok('entry') ? model.entry : place) : [] };
  };
  const keys = [];
  if (has('model')) {
    const { model } = description, { ok, keys: own } = entry(model, 'model', { format: 'ganze Zahl ab 1', migrations: 'Objekt', items: 'Objekt' }, ['format']); keys.push(...own);
    if (ok('format')) {                                                            // zu jedem Format nach 1 gehört genau ein Schritt (format.js)
      const steps = model.migrations ?? {}, wanted = Array.from({ length: model.format - 1 }, (_, i) => String(i + 2));
      for (const n of wanted) if (!Object.hasOwn(steps, n)) add('model.migrations', `der Schritt auf Format ${n} fehlt`); else is(steps[n], 'Funktion', `model.migrations.${n}`);
      for (const n of Object.keys(steps)) if (!wanted.includes(n)) add('model.migrations', `‚${n}‘ passt nicht zu Format ${model.format}`);
    }
    if (ok('items')) {
      const items = entry(model.items, 'model.items', {}, []); keys.push(...items.keys);
      if (ok('entry') && model.items.entry === model.entry) add('model.items.entry', `‚${model.entry}‘ heißt schon der Eintrag selbst`);
    }
  }
  if (has('languages')) { if (!description.languages.length) add('languages', 'ist leer'); texts(description.languages, 'languages'); }
  if (has('appearance')) { const ok = shape(description.appearance, 'appearance', { form: 'Liste', color: 'Liste' }); for (const name of ['form', 'color']) if (ok(name)) { if (!description.appearance[name].length) add(`appearance.${name}`, 'ist leer'); texts(description.appearance[name], `appearance.${name}`); } }
  if (has('list')) shape(description.list, 'list', { detail: 'Funktion' });
  if (has('detail')) shape(description.detail, 'detail', { sections: 'Funktion' });
  if (has('commands')) {
    const ids = [];
    description.commands.forEach((command, i) => {
      const place = isText(command?.id) ? command.id : `commands[${i}]`; if (!is(command, 'Objekt', place)) return;
      const ok = shape(command, place, { id: 'Text', role: 'Text', icon: 'Text', available: 'Funktion', execute: 'Funktion' }, ['id', 'execute']);
      if (ok('icon') && !icons.includes(command.icon)) add(place, `Symbol ${notThere(command.icon, icons)}`);
      if (ok('id')) { ids.push(command.id); if (keys.includes(command.id)) add(place, 'so heißt schon ein Feld, beide hätten denselben Text'); }
    });
    twice(ids, 'commands');
  }
  if (has('beans')) for (const [id, values] of Object.entries(description.beans)) {
    const place = `beans.${id}`;
    if (!Object.hasOwn(cards, id)) { add('beans', `Bean ${notThere(id, Object.keys(cards))}`); continue; }
    if (has('uses') && !used.has(id)) add(place, 'die Bean fehlt in uses');
    if (!is(values, 'Objekt', place)) continue;
    for (const name of Object.keys(values)) {
      if (!Object.hasOwn(cards[id].settings, name)) add(place, `Einstellung ${notThere(name, Object.keys(cards[id].settings))}`);
      else if (cards[id].fixed.includes(name)) add(`${place}.${name}`, 'lässt sich nicht einstellen, die Bean entsteht schon beim Laden');
      else setting(place, name, values[name], cards[id]);
    }
  }
  return errors;
}
