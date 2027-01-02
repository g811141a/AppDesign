/* ---------- Ein Eintrag für die App und für den Speicher (Zentralkern-Architektur 11.1) ---------- */

// Die App bekommt { id, changedAt, changedOn, feld: Wert, …, items: [{ id, feld: Wert, … }] }, eingefroren: Geändert wird nur über data (data.js).
// Gespeichert wird flach, { values, at } mit dem Zeitpunkt je Feld. So ändern zwei Fenster oder Geräte denselben Eintrag, ohne einander etwas wegzunehmen:
//   title                     ein Feld
//   items/<Kennung>/<feld>    ein Feld eines Untereintrags
//   items/<Kennung>/          true: Es gibt ihn. Gelöscht heißt, das fehlt, seine Felder bleiben liegen. Jede Änderung an einem Feld erneuert den Zeitpunkt,
//                             deshalb gilt wie beim Eintrag: gelöscht bleibt gelöscht, außer er wurde danach geändert, und dann ist er ganz wieder da
//   items/<Kennung>/#         sein Platz in der Reihenfolge, eine Zahl
//   #deleted                  { at, on }: in ‚Zuletzt gelöscht‘, wann und auf welchem Gerät. Sein Zeitpunkt gilt wie der einer Änderung: Wurde der Eintrag danach geändert, ist er wieder da.
//                             Wiederhergestellt heißt, es ist geleert. So gehen Löschen und Wiederherstellen denselben Weg wie jede Änderung, und alle Felder behalten ihre Zeitpunkte
//   #on                       Name des Geräts, auf dem der Eintrag zuletzt geändert wurde, mit dem Zeitpunkt dieser Änderung, für ‚geändert am … · iPhone‘. Es gehört zu jeder Änderung dazu und ist
//                             selbst keine: Es entscheidet keinen Abgleich (merge.js), und zwei Stände, die sich nur darin unterscheiden, sind gleich. Fehlt es, z. B. in älteren Daten, fehlt changedOn
//   (leerer Name)             true bei jedem neu angelegten Eintrag: So gilt auch einer ohne Inhalt als geändert
const itemKey = key => /^items\/(.+)\/([^/]*)/s.exec(key) ?? [];   // → [, Kennung, feld], leer: kein Untereintrag
const isName = key => /^[^/#]+$/.test(key);   // Alles andere kennt nur eine neuere App: Es bleibt gespeichert, zu sehen ist es nicht
const isRecord = v => v !== null && typeof v === 'object' && !Array.isArray(v);
const freezeAll = v => { if (v !== null && typeof v === 'object') { Object.values(v).forEach(freezeAll); Object.freeze(v); } return v; };

// { at, on }, solange der Eintrag in ‚Zuletzt gelöscht‘ liegt, sonst null
const binOf = ({ values, at }) => { const bin = values['#deleted']; return Number.isFinite(bin?.at) && lastChange(at) === (at['#deleted'] ?? 0) ? bin : null; };

// Gerät der letzten Änderung oder null. Ist danach etwas ohne Angabe geändert worden, z. B. gelöscht, sagt es nichts mehr
const deviceOf = ({ values: { [CHANGED_ON]: on }, at }) => typeof on === 'string' && at[CHANGED_ON] >= lastChange(at) ? on : null;
// Nach einer Änderung auf diesem Gerät. Ohne Namen bleibt es, wie es war
const signed = ({ values, at }, on) => on ? { values: { ...values, [CHANGED_ON]: on }, at: { ...at, [CHANGED_ON]: lastChange(at) } } : { values, at };

// Felder von Untereinträgen, die schon so lange gelöscht sind, dass isOver(Zeitpunkt) gilt, weglassen → der kleinere Stand oder null, wenn es nichts wegzuräumen gibt.
// Ihr Zeitpunkt geht mit, sie sind danach unbekannt und nicht geleert: Hat ein anderes Gerät den Untereintrag nach dem Löschen noch geändert, kommt er von dort mit allen Feldern zurück.
// Dass er gelöscht ist, bleibt für immer stehen, deshalb holt ihn auch ein altes Backup nicht zurück. Was jünger ist als das Löschen, bleibt, damit lastChange gleich bleibt
function withoutGoneItems({ values, at }, isOver) {
  const gone = key => { const [, item, name] = itemKey(key), path = `items/${item}/`; return Boolean(name) && !(path in values) && path in at && (at[key] ?? 0) <= at[path] && isOver(at[path]); };
  const keep = side => Object.fromEntries(Object.entries(side).filter(([key]) => !gone(key))), less = { values: keep(values), at: keep(at) };
  return isSameRecord(less, { values, at }) ? null : less;
}

// Zwei gespeicherte Stände desselben Eintrags sind gleich, mit allen Zeitpunkten. Ein fehlender Zeitpunkt ist dasselbe wie 0, das Gerät zählt nicht
const isSameRecord = (a, b) => [[a, b], [b, a]].every(([x, y]) => [...Object.keys(x.values), ...Object.keys(x.at)].every(k => k === CHANGED_ON || JSON.stringify(x.values[k]) === JSON.stringify(y.values[k]) && (x.at[k] ?? 0) === (y.at[k] ?? 0)));

// Kennung, nach der Zeit sortierbar (UUID Version 7): Nach Kennung sortiert steht ein neuer Eintrag hinten, auch zwei aus derselben Millisekunde
let lastId = 0;
function newId(now = Date.now()) {
  lastId = Math.max(now, lastId + 1); const time = lastId.toString(16).padStart(12, '0');
  return `${time.slice(0, 8)}-${time.slice(8)}-7${crypto.randomUUID().slice(15)}`;
}
// Vorgaben aus der Beschreibung, nur für etwas wirklich Neues: Was schon eine Kennung hat, kommt zurück, wie es war
const defaultsOf = (fields = {}) => Object.fromEntries(Object.entries(fields).filter(([, f]) => f.value !== undefined).map(([name, f]) => [name, f.value]));

// hasItems: Die Einträge dieser App haben Untereinträge, dann gibt es items immer
function toEntry(id, { values, at }, hasItems = false) {
  const fields = {}, items = new Map();
  for (const [key, value] of Object.entries(values)) {
    const [, item, name] = itemKey(key); if (item === undefined) { if (isName(key)) fields[key] = value; continue; }
    if (!items.has(item)) items.set(item, { there: false, place: 0, fields: {} });
    const found = items.get(item); if (name === '') found.there = true; else if (name === '#') found.place = value; else if (isName(name)) found.fields[name] = value;
  }
  const there = [...items].filter(([, i]) => i.there).sort(([a, x], [b, y]) => x.place - y.place || (a < b ? -1 : 1));
  const on = deviceOf({ values, at }); return freezeAll({ ...fields, id, changedAt: lastChange(at), ...on ? { changedOn: on } : {}, ...hasItems || there.length ? { items: there.map(([item, i]) => ({ ...i.fields, id: item })) } : {} });
}

// Was sich als Text und in der Datenbank genau gleich ablegen lässt. Alles andere (Datum, Funktion, NaN) käme nach einem Abbruch anders zurück als eingegeben, deshalb ein Fehler
const isStorable = v => v === null || typeof v === 'boolean' || typeof v === 'string' || Number.isFinite(v) || (Array.isArray(v) ? Array.from(v).every(isStorable)
  : Object.prototype.toString.call(v) === '[object Object]' && Object.values(v).every(x => x === undefined || isStorable(x)));

// Der gespeicherte Stand, nachdem die App den Eintrag geändert hat, oder null, wenn er gleich geblieben ist. next: der geänderte Eintrag, gone: wann er gelöscht wurde, sonst 0
// Zeitpunkte bekommt nur, was anders ist, und nie einen älteren als der Stand davor (changedAt in days.js)
function changeRecord(id, record, next, { itemFields, now = Date.now(), gone = 0 } = {}) {
  const values = { ...record.values }, at = { ...record.at }, fail = text => { throw new TypeError(`Eintrag ‚${id}‘: ${text}`); }; let changed = false;
  const set = (key, value, place = key) => {
    if (value !== undefined && !isStorable(value)) fail(`‚${place}‘ lässt sich nicht speichern`);
    const text = JSON.stringify(value); if (text === JSON.stringify(values[key])) return false;
    if (value === undefined) delete values[key]; else values[key] = JSON.parse(text);   // Kopie: Was die App danach damit macht, gehört nicht dazu
    at[key] = changedAt(Math.max(at[key] ?? 0, gone), now); return changed = true;
  };
  if (!isRecord(next)) fail('muss ein Objekt sein');
  if (next.id !== id) fail('die Kennung bleibt immer gleich');
  const nameOf = name => isName(name) ? name : fail(`‚${name}‘ geht nicht als Name`);
  const own = Object.keys(values), { id: _, changedAt: __, changedOn: ___, items = [], ...fields } = next;
  for (const name of new Set([...own.filter(isName), ...Object.keys(fields).map(nameOf)])) set(name, fields[name]);

  if (!Array.isArray(items)) fail('‚items‘ muss eine Liste sein');
  const stays = new Set(), before = { place: -Infinity };
  const placeOf = item => values[`items/${item.id}/#`], after = (place, item) => place > before.place || place === before.place && item.id > before.id;
  const list = items.map(item => {
    if (!isRecord(item)) fail('ein Untereintrag muss ein Objekt sein');
    const all = item.id === undefined ? { ...defaultsOf(itemFields), ...item, id: newId(now) } : item;
    if (typeof all.id !== 'string' || !all.id) fail('die Kennung eines Untereintrags ist ein Text');
    if (stays.has(all.id)) fail(`Untereintrag ‚${all.id}‘ steht doppelt`);
    stays.add(all.id); return all;
  });
  for (const item of list) {
    const path = `items/${item.id}/`, { id: _, ...fields } = item; let touched = !values[path];
    for (const name of new Set([...own.filter(k => k.startsWith(path)).map(k => k.slice(path.length)).filter(isName), ...Object.keys(fields).map(nameOf)])) touched = set(path + name, fields[name], `items.${name}`) || touched;
    if (touched) { values[path] = true; at[path] = changedAt(Math.max(at[path] ?? 0, gone), now); changed = true; }
    // Wer schon hinter seinem Vorgänger steht, behält seinen Platz. Alle anderen kommen zwischen ihn und den Nächsten, so ändert ein neuer Untereintrag die übrigen nicht
    let place = placeOf(item);
    if (!after(place, item)) {
      const next = list.map(placeOf).find(p => p > before.place);
      place = before.place === -Infinity ? (next ?? 2) - 1 : (before.place + (next ?? before.place)) / 2;
      if (place <= before.place) place = before.place + 1;
      set(`${path}#`, place);
    }
    Object.assign(before, { place, id: item.id });
  }
  for (const key of own) { const [, item, name] = itemKey(key); if (name === '' && !stays.has(item)) set(key, undefined); }
  return changed ? { values, at } : null;
}

// Was an einem Eintrag nicht stimmt: leere Pflichtfelder und was die Fachregel check nennt (5.3) → [{ item, field, text }], leer heißt richtig. item: Kennung des Untereintrags
// text ist der Schlüssel des Texts. Leer ist ein Feld ohne Wert, auch nur mit Leerzeichen. Aus und 0 sind ausgefüllt
function entryErrors(entry, model) {
  if (!entry) return [];
  const isEmpty = v => v === undefined || v === null || typeof v === 'string' && !v.trim();
  const errorsOf = (part, { entry: name, fields, check }, more) => [...Object.keys(fields).filter(f => fields[f].required && isEmpty(part[f])).map(field => ({ ...more, field, text: `${name}.${field}.required` })), ...(check?.(part) ?? []).map(e => ({ ...more, ...e }))];
  return [...errorsOf(entry, model), ...model.items ? (entry.items ?? []).flatMap(item => errorsOf(item, model.items, { item: item.id })) : []];
}
