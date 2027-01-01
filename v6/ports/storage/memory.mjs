// Anschluss storage im Arbeitsspeicher: hält denselben Vertrag wie port.js, nur für Prüfungen ohne Browser (Zentralkern-Architektur 10)
import { readFileSync } from 'node:fs';

const mergeEntry = new Function(`${readFileSync(new URL('../../base/merge.js', import.meta.url), 'utf8')}\nreturn mergeEntry;`)();
const fail = (name, text = '') => { throw new DOMException(text, name); };

export function create() {
  const texts = new Map(), sessions = new Map(), apps = new Map();
  // Lage des Geräts, stellt test.mjs ein: full (voll), databaseFull, locked (gesperrt), persistent (dauerhafter Speicher)
  const device = { full: false, databaseFull: false, locked: false, persistent: false };
  const readNow = key => device.locked ? fail('NotAllowedError') : texts.get(key) ?? null;
  const writeNow = (key, text) => { if (device.locked) fail('NotAllowedError'); if (device.full) fail('QuotaExceededError'); texts.set(key, String(text)); };
  const isObject = v => !!v && typeof v === 'object' && !Array.isArray(v), isEntry = e => isObject(e?.values) && isObject(e.at) && Object.values(e.at).every(Number.isFinite);
  const openStore = (app, { format = 1, raise = (id, entry) => entry } = {}) => {
    if (!apps.has(app)) apps.set(app, { entries: new Map(), deleted: new Map(), files: new Map(), copies: [], format: null, previous: null, useDays: null });
    const data = apps.get(app); let current = format, days = null;
    const check = changes => { if (changes && !(isObject(changes) && Object.values(changes).every(e => isEntry(e) || e?.deleted > 0))) throw new TypeError('storage: Eintrag braucht values und at oder deleted'); if (data.format !== null && data.format !== current) fail('VersionError'); };
    return {
      get format() { return current; }, get knownDays() { return days; },
      async upgrade() {
        current = data.format ?? (data.entries.size ? 1 : format); if (current >= format) return;
        const entries = new Map([...data.entries].map(([id, e]) => [id, isEntry(e) ? raise(id, structuredClone(e), current) : e])); if (device.databaseFull) fail('QuotaExceededError');
        Object.assign(data, { entries, previous: { format: current, at: Date.now(), entries: Object.fromEntries(data.entries) }, format }); current = format;
      },
      async previous() { return structuredClone(data.previous); },
      async forgetPrevious(run) { if (data.previous && run(data.previous.at)) data.previous = null; },
      async useDays(run) { const days = run(structuredClone(data.useDays)); if (device.databaseFull) fail('QuotaExceededError'); data.useDays = structuredClone(days); return days; },
      async revise(ids, run) {
        check(); const changed = ids.map(id => [id, isEntry(data.entries.get(id)) ? run(structuredClone(data.entries.get(id))) : null]).filter(([, next]) => next); if (device.databaseFull) fail('QuotaExceededError');
        for (const [id, next] of changed) data.entries.set(id, structuredClone(next));
      },
      async load(changes, { replace = false } = {}) {
        if (!replace) return this.write(changes);
        check(changes); if (device.databaseFull) fail('QuotaExceededError');
        const copy = Object.entries(structuredClone(changes)), copies = [...data.copies, ...[...data.entries].filter(([, e]) => !isEntry(e)).map(([id, value]) => ({ id, value, at: Date.now() }))];
        Object.assign(data, { entries: new Map(copy.filter(([, e]) => !e.deleted)), deleted: new Map(copy.filter(([, e]) => e.deleted).map(([id, e]) => [id, e.deleted])), copies, format: current });
      },
      async write(changes) {
        check(changes);
        const copy = structuredClone(changes), entries = new Map(data.entries), deleted = new Map(data.deleted), copies = [...data.copies];
        for (const [id, mine] of Object.entries(copy)) {
          const found = entries.get(id), before = isEntry(found) ? found : null; if (found !== undefined && !before) copies.push({ id, value: found, at: Date.now() });
          const next = mergeEntry(before, deleted.get(id) ?? 0, mine);
          if (next.gone) deleted.set(id, next.gone);
          if (next.entry) entries.set(id, next.entry); else entries.delete(id);
        }
        if (device.databaseFull) throw Object.assign(new DOMException('', 'QuotaExceededError'), { kept: !device.full });
        Object.assign(data, { entries, deleted, copies, format: current });
      },
      async recover() {},   // hier wird nie mittendrin beendet
      async read(id) { const e = data.entries.get(id) ?? null; if (e !== null && !isEntry(e)) fail('NotReadableError'); return structuredClone(e); },
      async readAll() {
        check(); days = structuredClone(data.useDays);
        const sorted = map => [...map].sort(([a], [b]) => a < b ? -1 : 1), good = sorted(data.entries).filter(([, e]) => isEntry(e));
        return structuredClone({ entries: Object.fromEntries(good), deleted: Object.fromEntries(sorted(data.deleted)), unreadable: sorted(data.entries).filter(([, e]) => !isEntry(e)).map(([id]) => id), pending: [] });
      },
      async writeFile(id, file) { if (device.databaseFull) fail('QuotaExceededError'); if (file === null) data.files.delete(id); else data.files.set(id, file); },
      async readFile(id) { return data.files.get(id) ?? null; },
      async copies() { return structuredClone(data.copies); },
    };
  };
  return { read: async key => readNow(key), write: async (key, text) => writeNow(key, text), readNow, writeNow,
    sessionReadNow: key => device.locked ? fail('NotAllowedError') : sessions.get(key) ?? null, sessionWriteNow: (key, text) => { if (device.locked) fail('NotAllowedError'); if (device.full) fail('QuotaExceededError'); sessions.set(key, String(text)); }, sessionRemoveNow: key => { if (device.locked) fail('NotAllowedError'); sessions.delete(key); },
    keysNow: prefix => device.locked ? fail('NotAllowedError') : [...texts.keys()].filter(key => key.startsWith(prefix)), removeNow: key => { if (device.locked) fail('NotAllowedError'); texts.delete(key); },
    usage: async () => ({ usage: [...texts.values()].join('').length, quota: null }), offlineReady: async () => false, persisted: async () => device.persistent, persist: async () => device.persistent, openStore, device, spoil: (app, id, value) => { openStore(app); apps.get(app).entries.set(id, value); } };
}
