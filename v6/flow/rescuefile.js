/* ---------- Das Backup der Notansicht (Zentralkern-Architektur 16.7) ---------- */

// rescueFile({ app, list, now, device, database, texts, missing }) → { file, any, partial }. Rechnet nur, gelesen wird in rescue.js
//   database   { entries, deleted: { id: Wert }, info: { format, outdated } } oder null, wenn es keine gibt · texts: alles aus localStorage, was dieser App gehört, { schlüssel: Text }
//   missing    true: Ein Teil ließ sich nicht lesen · list: Name der Liste in der Datei, wie beans.backup.list
//   file       Inhalt des Backups, kurze Form aus flow/backupfile.js. any: Es steht etwas vom Benutzer darin. partial: Etwas fehlt darin
// Notizen (ports/storage/store.js) können neuer sein als die Datenbank und kommen Feld für Feld dazu, außer ein Backup hat sie mit ‚Ersetzen‘ überholt (outdated).
// Sind sie in einem anderen Format, nennt die Datei das ältere: Beim Laden wird angehoben, und jeder Schritt verträgt auch einen Eintrag, der es schon ist (flow/format.js).
// Liegen Daten noch als ein Text in localStorage, wie ihn die Bean storage schreibt, kommt daraus alles in die Datei, was die Datenbank nicht kennt. Was sie gelöscht hat, kommt so nicht zurück.
// Fehlt etwas, hat die Datei die Liste unreadable, mit allem, was da, aber nicht zu verstehen ist. Ließ es sich gar nicht lesen, ist sie leer. Geladen wird daraus nichts, aber die Abfrage weist vor ‚Ersetzen‘ darauf hin (flow/backup.js)
function rescueFile({ app, list = 'entries', now, device, database, texts = {}, missing = false }) {
  const isObject = v => v !== null && typeof v === 'object' && !Array.isArray(v), isTime = v => Number.isFinite(v) && v > 0, isText = v => { try { return JSON.stringify(v) !== undefined; } catch { return false; } };   // isText: passt in eine Datei, ein Ring oder BigInt z. B. nicht
  const isEntry = e => isObject(e?.values) && isObject(e.at) && Object.values(e.at).every(Number.isFinite) && isText(e), lost = (id, value) => { unreadable.push(isText(value) ? { id, value } : { id }); };
  const pending = `${app}.pending.`, { outdated, format: there } = database?.info ?? {}, state = new Map(), unreadable = [], formats = [], own = [];
  const take = (id, change) => { const before = state.get(id) ?? { entry: null, gone: 0 }; state.set(id, mergeEntry(before.entry, before.gone, change)); };
  for (const [id, at] of Object.entries(database?.deleted ?? {})) if (isTime(at)) take(id, { deleted: at }); else lost(id, at);
  for (const [id, value] of Object.entries(database?.entries ?? {})) if (isEntry(value)) take(id, value); else lost(id, value);
  if (database && (Object.keys(database.entries).length || there !== undefined)) formats.push(there ?? 1);

  for (const [key, text] of Object.entries(texts)) {
    if ([`${app}.device`, `${app}.journal`].includes(key) || key.startsWith(`${app}.journal.`) || key.startsWith(pending) && outdated?.includes(key)) continue;
    let value; try { value = JSON.parse(text); } catch { if (key.startsWith(pending) || /^[[{]/.test(text)) lost(key, text); continue; }   // ein einzelnes Wort ist keine beschädigte Liste
    if (key.startsWith(pending)) {
      if (!isObject(value) || !Object.values(value).every(c => isEntry(c) || isTime(c?.deleted))) { lost(key, text); continue; }
      if (Object.values(value).some(c => !c.deleted)) formats.push(Number(/^(\d+)\./.exec(key.slice(pending.length))?.[1] ?? 1));
      for (const [id, change] of Object.entries(value)) take(id, change);
    } else if (Array.isArray(value?.[list])) own.push(value);
  }

  const names = ['id', 'metaAt', 'changedAt', 'changedOn', 'items', 'itemsAt'], named = side => Object.fromEntries(Object.entries(side).map(([key, v]) => [names.includes(key) || key.startsWith('/') ? `/${key}` : key, v]));
  const rows = [], deleted = [], reserved = [], expired = state.get('#expired')?.entry, settings = state.get('#settings')?.entry;
  for (const [id, { entry, gone }] of state) {
    if (!entry) deleted.push({ id, at: gone, ...expired?.at[id] === gone ? {} : { purged: true } });
    else if (!['#settings', '#expired'].includes(id)) (id.startsWith('#') ? reserved : rows).push({ ...named(entry.values), id, metaAt: named(entry.at) });
  }
  const partial = missing || unreadable.length > 0, known = formats.filter(n => Number.isInteger(n) && n > 0); let more = {}; const fresh = part => own.flatMap(d => Array.isArray(d[part]) ? d[part] : []).filter((x, i, all) => !state.has(String(x?.id)) && all.findIndex(y => y?.id === x?.id) === i);
  for (const value of own) more = { ...value, ...more };
  const { [list]: _, savedAt: __, savedOn: ___, ...rest } = more, all = [...rows, ...fresh(list)], bin = fresh('recentlyDeleted');
  const file = { ...rest, app, format: Math.min(...known.length ? known : [1]), [list]: all, recentlyDeleted: bin, deleted: [...deleted, ...fresh('deleted')], ...settings ? { settings: settings.values, settingsAt: settings.at } : {},
    ...reserved.length ? { reserved } : {}, ...partial ? { unreadable } : {}, savedAt: now, savedOn: device };
  return { file, any: Boolean(all.length || bin.length || reserved.length || Object.keys(settings?.values ?? {}).length), partial };
}
