/* ---------- Ein Backup einer App mit Beschreibung: übersetzen und zusammenführen (Zentralkern-Architektur 11.3 bis 11.5) ---------- */

// Die Datei hat dieselbe Form wie das Backup jeder anderen App, damit die Beans backup und sync sie kennen. Auch die Notansicht schreibt sie so:
//   app, format              Kennung der App und Format der Daten
//   entries                  Liste der Einträge, je { id, <feld>: Wert, metaAt: { <feld>: Zeitpunkt }, changedAt,
//                                                    items: { <Kennung>: { <feld>: Wert, '': true, '#': Platz } }, itemsAt: { <Kennung>: { <feld>: Zeitpunkt } } }
//   recentlyDeleted          ‚Zuletzt gelöscht‘, je { id, item: Eintrag wie oben, at: wann, on: Gerät }
//   deleted                  je { id, at: Zeitpunkt, purged: true }. Ohne purged liegt er noch in recentlyDeleted, oder nur die Frist war um
//   settings, settingsAt     was der Benutzer eingestellt hat, { <schlüssel>: Wert } und { <schlüssel>: Zeitpunkt }
//   reserved                 andere Einträge mit # vorn, aus einer neueren App
//   unreadable               nur wenn etwas fehlt: je { id } eines Eintrags, der beim Sichern nicht lesbar war, die Notansicht schreibt dazu, was da war (rescuefile.js). Geladen wird daraus nichts
//   savedAt, savedOn         wann und auf welchem Gerät, schreibt die Bean backup
// Das Gerät der letzten Änderung steht als ‚#on‘ beim Eintrag, sein Zeitpunkt in metaAt (entry.js). Ältere Dateien haben es nicht
// Kürzer geht es auch, so schreibt die Notansicht: { id, ...values, metaAt: at }, alles nebeneinander, auch ‚items/<Kennung>/<feld>‘ und ‚#deleted‘. Gelesen wird beides gleich
// Geleert heißt wie überall: Der Zeitpunkt ist da, das Feld fehlt. Namen, die oben schon vergeben sind, und solche mit / vorn bekommen ein / davor.
// Was in der Datenbank steht ({ values, at }, entry.js), kommt genau so zurück. Nur ein Vermerk über Gelöschtes, den eine spätere Änderung überholt hat, steht nicht darin, er bewirkt nichts mehr
const FILE_NAMES = ['id', 'metaAt', 'changedAt', 'changedOn', 'items', 'itemsAt'], inFile = key => FILE_NAMES.includes(key) || key.startsWith('/') ? `/${key}` : key, fromName = name => name.startsWith('/') ? name.slice(1) : name;
const withoutBin = side => { const { '#deleted': _, ...rest } = side; return rest; }, isTime = v => Number.isFinite(v) && v >= 0;

function toRow(id, { values, at }) {
  const split = side => {
    const fields = [], items = new Map();
    for (const [key, v] of Object.entries(side)) { const [, item, name] = itemKey(key); if (item === undefined) fields.push([inFile(key), v]); else { if (!items.has(item)) items.set(item, []); items.get(item).push([name, v]); } }
    return [Object.fromEntries(fields), Object.fromEntries([...items].map(([item, own]) => [item, Object.fromEntries(own)]))];
  };
  const [fields, items] = split(values), [metaAt, itemsAt] = split(at);
  return { id, ...fields, metaAt, changedAt: lastChange(at), items, itemsAt };
}
function fromRow({ id: _, metaAt, changedAt: __, changedOn: ___, items, itemsAt, ...fields }) {
  const pathOf = (item, name) => `items/${item}/${name}`, all = (side, each) => Object.entries(side ?? {}).flatMap(([item, own]) => each(own, item).map(([name, v]) => [pathOf(item, name), v]));
  // ein Zeitpunkt für alles (Dateien anderer Apps) oder einer je Feld
  const times = (at, own) => (typeof at === 'number' ? Object.keys(own ?? {}).map(name => [name, at]) : Object.entries(at ?? {})).filter(([, v]) => isTime(v));
  return { values: Object.fromEntries([...Object.entries(fields).map(([name, v]) => [fromName(name), v]), ...all(items, own => Object.entries(own))]),
    at: Object.fromEntries([...times(metaAt, fields).map(([name, v]) => [fromName(name), v]), ...all(itemsAt, (at, item) => times(at, items?.[item]))]) };
}

// state: { entries: { id: { values, at } }, deleted: { id: Zeitpunkt } } wie data.state()
function toBackup({ entries, deleted }, { app, format, list, unreadable = [] }) {
  const rows = [], bin = [], gone = [], reserved = [], { [SETTINGS_ID]: settings, [EXPIRED_ID]: expired } = entries;
  for (const [id, record] of Object.entries(entries)) {
    const binned = binOf(record);
    if (id.startsWith('#')) { if (id !== SETTINGS_ID && id !== EXPIRED_ID) reserved.push(toRow(id, record)); } else if (!binned) rows.push(toRow(id, record));
    else { bin.push({ id, item: toRow(id, { values: withoutBin(record.values), at: withoutBin(record.at) }), ...binned }); gone.push({ id, at: record.at['#deleted'] ?? 0, ...'on' in binned ? { on: binned.on } : {} }); }
  }
  for (const [id, at] of Object.entries(deleted)) if (!entries[id]) gone.push({ id, at, ...expired?.at[id] === at ? {} : { purged: true } });
  return { app, format, [list]: rows, recentlyDeleted: bin, deleted: gone, ...settings ? { settings: settings.values, settingsAt: settings.at } : {}, ...reserved.length ? { reserved } : {}, ...unreadable.length ? { unreadable: unreadable.map(id => ({ id })) } : {} };
}
// Nach checkData (base/checkdata.js) und moreChecks → { entries, deleted } wie oben
function fromBackup(data, { list }) {
  const entries = new Map(), deleted = new Map(), only = new Map(), notes = new Map();
  for (const { id, at, purged } of data.deleted ?? []) if (!notes.has(String(id)) || notes.get(String(id)).at < at || notes.get(String(id)).at === at && purged) notes.set(String(id), { at, purged });
  for (const row of [...data[list], ...data.reserved ?? []]) entries.set(String(row.id), fromRow(row));
  for (const { id: number, item, ...bin } of data.recentlyDeleted ?? []) {
    const id = String(number); if (entries.has(id)) continue;
    // Er liegt dort, also ist das Löschen die jüngste Änderung, auch wenn der Vermerk fehlt und die Uhr nachging
    const { values, at } = fromRow(item), time = Math.max(notes.get(id)?.at ?? bin.at ?? 0, lastChange(at)); notes.delete(id);
    entries.set(id, { values: { ...values, '#deleted': bin }, at: { ...at, ...time ? { '#deleted': time } : {} } });
  }
  for (const [id, { at, purged }] of notes) { if (!at) continue; const next = mergeEntry(entries.get(id) ?? null, 0, { deleted: at }); if (next.entry) continue; entries.delete(id); deleted.set(id, at); if (!purged) only.set(id, at); }
  if (data.settings) entries.set(SETTINGS_ID, { values: data.settings, at: Object.fromEntries(Object.entries(data.settingsAt ?? {}).filter(([, v]) => isTime(v))) });
  if (only.size) entries.set(EXPIRED_ID, { values: Object.fromEntries([...only].map(([id]) => [id, true])), at: Object.fromEntries(only) });
  return { entries: Object.fromEntries(entries), deleted: Object.fromEntries(deleted) };
}

// Passt ein Wert zur Art seines Felds? Leer passt immer. Stünde in einem Text eine Liste, könnten Fachregeln und Ansichten der App daran scheitern
const FIELD_VALUES = { text: v => typeof v === 'string', textview: v => typeof v === 'string', decimal: Number.isFinite, datepicker: v => /^\d{4}-\d\d-\d\d$/.test(v), toggle: v => typeof v === 'boolean' };
const wrongFields = (fields, values) => Object.keys(fields).filter(name => values[name] !== undefined && values[name] !== null && !FIELD_VALUES[fields[name].type](values[name]));

// Was nur eine App mit Beschreibung prüft, für checkData (more). Ohne richtige Angabe zu App und Format wird nichts übernommen.
// Die Art der Werte nur im Format dieser App: In einem älteren können Felder anders heißen (withoutWrong), ein neueres kennt sie nicht
const moreChecks = (app, model, list) => (data, wrong, latest) => {
  const isObject = v => v !== null && typeof v === 'object' && !Array.isArray(v);
  if (data.app !== app || !Number.isInteger(data.format) || data.format < 1) return 'app';
  const { settings, settingsAt, reserved } = data, times = Object.values(isObject(settingsAt) ? settingsAt : {});
  if (isObject(settings) && settingsAt !== undefined && (!isObject(settingsAt) || times.some(v => !isTime(v) || clockIsOff(v, latest)))) wrong(['settings'], 'type', null);
  // Davon versteht diese App nichts, also lässt sich dazu auch nichts sagen. Was nicht passt, bleibt weg
  if (reserved !== undefined) data.reserved = Array.isArray(reserved) ? reserved.filter(r => isObject(r) && /^#./.test(r.id) && ![SETTINGS_ID, EXPIRED_ID].includes(r.id) && isObject(r.metaAt ?? {}) && [r.items ?? {}, r.itemsAt ?? {}].every(side => isObject(side) && Object.values(side).every(isObject))) : [];
  const check = (entry, path) => {
    if (!isObject(entry)) return; const name = typeof entry.title === 'string' ? entry.title : null;
    for (const field of wrongFields(model.fields, entry)) wrong([...path, field], 'type', name);
    for (const [id, item] of Object.entries(isObject(entry.items) ? entry.items : {})) if (isObject(item)) for (const field of wrongFields(model.items?.fields ?? {}, item)) wrong([...path, 'items', id, field], 'type', name);
  };
  if (data.format === model.format) { data[list].forEach((entry, i) => check(entry, [list, i])); if (Array.isArray(data.recentlyDeleted)) data.recentlyDeleted.forEach((x, i) => check(x?.item, ['recentlyDeleted', i, 'item'])); }
  return null;
};
// Nach dem Anheben: Was dann nicht zur Art passt, bleibt mit seinem Zeitpunkt weg. So gilt beim Abgleichen, was hier steht
function withoutWrong({ values, at }, model) {
  const bad = new Set(wrongFields(model.fields, values));
  for (const key of Object.keys(values)) { const [, id, field] = itemKey(key); if (field && wrongFields(model.items?.fields ?? {}, { [field]: values[key] }).length) bad.add(key); }
  const keep = side => Object.fromEntries(Object.entries(side).filter(([key]) => !bad.has(key))); return bad.size ? { values: keep(values), at: keep(at) } : { values, at };
}

// Ruft run für jede Kennung, oder legt es in steps, ein Schritt je Eintrag aus entries, den man auch sieht. Was keiner ist, z. B. ein Vermerk über Gelöschtes, hängt am nächsten Schritt
function perEntry(ids, entries, steps, run) {
  if (!steps) { ids.forEach(run); return; }
  const groups = [[]]; for (const id of ids) { groups.at(-1).push(id); if (entries[id] && !id.startsWith('#') && !binOf(entries[id])) groups.push([]); }
  const rest = groups.pop(); if (groups.length) groups.at(-1).push(...rest); else if (rest.length) groups.push(rest); steps.push(...groups.map(group => () => group.forEach(run)));
}

// Das Backup auf das Format anheben, in dem die Datenbank ist (stored, sonst das der App). Aus einem neueren Format bleibt es, wie es ist: Unbekanntes wird mitgeführt (11.4).
// Ist die Datenbank schon neuer als diese App, kann sie ein älteres Backup nicht passend machen, dann ein Fehler
// steps: Liste, in die die Arbeit je Eintrag kommt, statt gleich zu geschehen. So lässt sie sich anzeigen und abbrechen (progress.js), fertig ist das Ergebnis danach
function raiseBackup(state, from, stored, model, { steps } = {}) {
  if (from >= stored) return state;
  if (stored > model.format) throw portError('VersionError', `Format ${from}, die Daten sind schon in Format ${stored}`);
  const entries = {}; perEntry(Object.keys(state.entries), state.entries, steps, id => { const raised = raiseRecord(id, state.entries[id], from, model); entries[id] = id.startsWith('#') ? raised : withoutWrong(raised, model); });
  return { ...state, entries };
}

// Zusammenführen zweier Stände, hier und im Backup, → { changes, stats }. Es gilt allein merge.js, dieselbe Regel wie in der Datenbank und zwischen zwei Fenstern.
//   changes   was danach anders ist, für data.load
//   stats     für Ergebnis und Bericht der Bean backup, in der Form des Anschlusses sync (ports/sync/port.js). Sie entstehen aus dem, was wirklich herauskommt: ein Feld steht unter
//             ‚Änderungen‘, wenn es hier danach anders ist, und unter ‚hier neuer‘, wenn es danach anders ist als im Backup. k ist bei Untereinträgen ‚items.<feld>‘, bei einer anderen
//             Reihenfolge ‚#‘. on ist das Gerät der letzten Änderung des Eintrags, nur wenn sie es war, und soweit bekannt
// steps: wie bei raiseBackup, changes und stats füllen sich dann Schritt für Schritt
// left(at): Tage bis zum Ende der Frist, hier · now(): die Uhr dieses Geräts · hasItems: Die Einträge dieser App haben Untereinträge
function mergeBackup(mine, theirs, { left, now, hasItems, steps }) {
  const changes = {}, stats = { updated: [], added: [], removed: [], keptDeleted: [], keptChanged: [], newer: [], same: 0, restored: [], keptProtected: [] };
  const view = (id, record) => record && !binOf(record) ? toEntry(id, record, hasItems) : null, itemsOf = entry => new Map((entry.items ?? []).map(i => [i.id, i]));
  const latest = fields => Math.max(0, ...fields.map(f => f.at));
  // Zeilen für alles, was in to anders ist als in from. record: der gespeicherte Stand von to
  const rowsOf = (from, to, record) => {
    const { at } = record;
    const row = (key, a, b, path, gone) => {
      const fields = [...new Set([...Object.keys(a), ...Object.keys(b)])].filter(k => k !== 'id' && k !== 'changedAt' && k !== 'changedOn' && k !== 'items' && (filled(a[k]) || filled(b[k])) && JSON.stringify(a[k]) !== JSON.stringify(b[k]))
        .map(k => ({ k: key === null ? k : `items.${k}`, v: b[k], old: a[k], at: gone ?? at[path + k] ?? 0, cleared: !filled(b[k]) }));
      return { key, fields };
    };
    const [a, b] = [itemsOf(from), itemsOf(to)];
    const keys = [...new Set([...a.keys(), ...b.keys()])], rows = [row(null, from, to, ''), ...keys.map(key => row(key, a.get(key) ?? {}, b.get(key) ?? {}, `items/${key}/`, b.has(key) ? undefined : at[`items/${key}/`] ?? 0))];
    // Nur umgestellt: Auch das muss im Bericht stehen. Ebenso ein Untereintrag ohne Inhalt, der dazukam oder wegfiel, sonst stünde der Eintrag ohne Zeile da
    const both = side => [...side.keys()].filter(key => a.has(key) && b.has(key)), moved = (name, some) => rows[0].fields.push({ k: '#', v: 'geändert', old: undefined, at: Math.max(0, ...some.map(key => at[`items/${key}/${name}`] ?? 0)), cleared: false });
    if (both(b).some((key, i) => key !== both(a)[i])) moved('#', both(b)); else if (keys.length > both(a).length && !rows.some(r => r.fields.length)) moved('', keys);
    return rows.filter(r => r.fields.length).map(r => { const time = latest(r.fields); return { ...r, at: time, on: time === lastChange(at) ? deviceOf(record) : null }; });
  };
  const expiredThere = id => theirs.entries[EXPIRED_ID]?.at[id] === theirs.deleted[id];
  const mergeOne = id => {
    const old = mine.entries[id] ?? null, gone = mine.deleted[id] ?? 0, there = theirs.entries[id] ?? null, end = theirs.deleted[id] ?? 0; let change = there ?? (end ? { deleted: end } : null);
    // Drüben war nur die Frist um, und hier wusste man vom Löschen noch nichts: Er kommt nach ‚Zuletzt gelöscht‘, statt sofort zu verschwinden (APD-197). Ist die Frist auch hier schon um,
    // beginnt sie neu. Der Zeitpunkt ist um 1 neuer, damit das andere Gerät ihn beim nächsten Mal ebenso bekommt. Liegt er hier schon dort, gilt die Frist hier
    if (end && old && lastChange(old.at) <= end && expiredThere(id)) change = binOf(old) ? null : { values: { '#deleted': { at: left(end) > 0 ? end : now() } }, at: { '#deleted': end + 1 } };
    const { entry: next } = change ? mergeEntry(old, gone, change) : { entry: old }, differs = old && next ? !isSameRecord(old, next) : Boolean(next || old) || end > gone;
    if (differs) changes[id] = change;
    if (id.startsWith('#')) return;

    const [before, after, other] = [view(id, old), view(id, next), view(id, there)], title = (after ?? before ?? other)?.title ?? id, subs = after?.items?.length ?? 0;
    if (before && after) {
      const rows = rowsOf(before, after, next), newer = other ? rowsOf(other, after, next) : [];
      if (rows.length) stats.updated.push({ title, subs: rows.filter(r => r.key !== null).length, rows }); else stats.same++;
      if (newer.length) stats.newer.push({ title, rows: newer });
      if (!other) { if (there || end) stats.keptChanged.push({ title, on: (there && binOf(there).on) ?? null }); else stats.newer.push({ title, rows: [], only: true, subs, at: before.changedAt, on: before.changedOn ?? null }); }
    } else if (after) stats.added.push({ title, subs, at: after.changedAt, on: after.changedOn ?? null });
    else if (before) stats.removed.push({ title, at: (next ? lastChange(next.at) : end), on: (next && binOf(next).on) ?? null });
    else if (other) stats.keptDeleted.push({ id, title, at: old ? lastChange(old.at) : gone, on: (old && binOf(old).on) ?? null, ...next ? { left: left(binOf(next).at) } : {} });
  };
  perEntry([...new Set([mine, theirs].flatMap(side => [...Object.keys(side.entries), ...Object.keys(side.deleted)]))], theirs.entries, steps, mergeOne); return { changes, stats };
}
// Alles im Backup, für ‚Ersetzen‘ in der Form von data.load
const allChanges = ({ entries, deleted }) => ({ ...entries, ...Object.fromEntries(Object.entries(deleted).map(([id, at]) => [id, { deleted: at }])) });
