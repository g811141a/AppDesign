// Speicher für viele Daten: schreibt mehrere Einträge ganz oder gar nicht. db: IndexedDB mit dem Bereich ‚entries‘
// Die letzte Änderung steht vorher in localStorage. Wird die App mittendrin beendet, holt recover() sie nach
function createStore({ db, area, app }) {
  const pending = `${app}.pending`;
  const commit = changes => new Promise((done, failed) => {
    const t = db.transaction('entries', 'readwrite'), entries = t.objectStore('entries');
    for (const [id, entry] of Object.entries(changes)) entry === null ? entries.delete(id) : entries.put(entry, id);
    t.oncomplete = done; t.onabort = () => failed(t.error);
  });
  const write = async changes => {
    const all = { ...JSON.parse(area.getItem(pending) ?? '{}'), ...changes };
    area.setItem(pending, JSON.stringify(all));
    await commit(all);
    if (area.getItem(pending) === JSON.stringify(all)) area.removeItem(pending);   // inzwischen kam nichts dazu
  };
  const read = id => new Promise(done => { const r = db.transaction('entries').objectStore('entries').get(id); r.onsuccess = () => done(r.result ?? null); });
  return { write, read, recover: () => write({}) };
}
