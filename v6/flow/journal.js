/* ---------- Fehlerprotokoll auf dem Gerät (Zentralkern-Architektur 16.2) ---------- */

// Festgehalten werden Zeitpunkt, Version, Bean, Art und Stelle, dazu die Schritte davor. Nie ein Meldungstext oder etwas, das der Benutzer eingegeben hat (errorinfo.js).
// createJournal({ storage, app, version, names, steps, limit, now, places }) →
//   add(error, { bean, event })   wirft nie und meldet auch nichts weiter, sonst entstünde eine Schleife. Derselbe Fehler zählt einmal, auch wenn ihn zwei Stellen melden. bean gilt nur, wenn names ihn kennt
//   read() → [{ at, version, bean, type, where, count, steps }]   der älteste zuerst · count → wie viele Fehler das waren
//   on('repeat', fn)              der dritte gleiche Fehler an einem Tag: einmal darauf hinweisen
// Jeder Eintrag hat einen eigenen Schlüssel, <App>.journal.<Kennung>. So schreibt kein Fenster einem anderen etwas weg, und ein unlesbarer Eintrag kostet nur sich selbst. Sortiert wird nach einer laufenden Nummer und
// nicht nach der Uhr: Nach einer verstellten Uhr wäre sonst jeder neue Fehler der älteste und fiele sofort weg.
// Vom vierten gleichen Fehler an einem Tag an zählt nur noch der letzte Eintrag weiter. Ein Fehler in jedem Bild verdrängt also nicht die übrigen und schreibt auch nicht jedes Mal.
// Ist der Speicher voll, macht der älteste Eintrag Platz. Hilft auch das nicht, kennt dieses Fenster ihn trotzdem, bis es geschlossen wird
const SAME_A_DAY = 3;
function createJournal({ storage, app, version = '', names = new Set(), steps = () => [], limit = 50, now = Date.now, places = errorPlaces }) {
  const prefix = journalKey(app), own = new Map(), seen = new WeakSet(), listeners = new Set();
  const quiet = (run, other) => { try { return run(); } catch { return other; } }, remove = key => { own.delete(key); quiet(() => storage.removeNow(key)); };
  const stored = () => quiet(() => storage.keysNow(prefix), []).map(key => [key, journalEntry(quiet(() => storage.readNow(key), null))]);
  const sorted = list => [...new Map([...list.filter(([, e]) => e), ...own])].sort(([a, x], [b, y]) => x.n - y.n || (a < b ? -1 : 1)), all = () => sorted(stored());
  const put = (key, entry) => quiet(() => { storage.writeNow(key, JSON.stringify(entry)); return true; }, false);
  const day = entry => new Date(entry.at).toDateString(), kind = ({ version, bean, type, where }) => JSON.stringify([version, bean, type, where]);
  function write(error, { bean, event }) {
    if (error !== null && typeof error === 'object') { if (seen.has(error)) return; seen.add(error); }
    const there = stored(), known = sorted(there), entry = { n: (known.at(-1)?.[1].n ?? 0) + 1, at: new Date(now()).toISOString(), version, bean: names.has(bean) ? bean : '', type: errorType(error), where: quiet(() => places(error, { event }), []), count: 1, steps: quiet(steps, []) };
    const same = known.filter(([, e]) => kind(e) === kind(entry) && day(e) === day(entry)), mine = same.findLast(([key]) => own.has(key));
    if (same.length >= SAME_A_DAY && mine) { const [key, e] = mine; e.count++; if (Number.isInteger(Math.log2(e.count))) put(key, e); return; }
    const key = prefix + crypto.randomUUID(); own.set(key, entry);
    if (!put(key, entry) && known.length) { remove(known[0][0]); put(key, entry); }
    for (const [broken, e] of there) if (!e) remove(broken);
    for (const [old] of all().slice(0, -limit)) remove(old);
    if (same.length === SAME_A_DAY - 1) for (const fn of [...listeners]) quiet(fn);
  }
  const read = () => all().slice(-limit).map(([, { n, ...entry }]) => entry);
  return {
    add(error, { bean = '', event = null } = {}) { quiet(() => write(error, { bean, event })); }, read, get count() { return read().reduce((sum, e) => sum + e.count, 0); },
    on(name, fn) { if (name !== 'repeat') return () => {}; listeners.add(fn); return () => { listeners.delete(fn); }; },
  };
}
