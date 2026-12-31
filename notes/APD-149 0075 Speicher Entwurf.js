// Speicher für viele Daten: schreibt mehrere Einträge ganz oder gar nicht. db: IndexedDB mit den Bereichen ‚entries‘ und ‚files‘
// Lesen, Zusammenführen und Schreiben geschehen in einem Vorgang der Datenbank, deshalb überschreiben sich zwei Fenster nie
function createStore({ db, area, app, merge }) {
  const prefix = `${app}.pending.`;
  const change = (part, work) => new Promise((done, failed) => {
    const t = db.transaction(part, 'readwrite'); work(t.objectStore(part));
    t.oncomplete = done; t.onabort = () => failed(t.error);
  });
  const commit = changes => change('entries', entries => {
    for (const [id, entry] of Object.entries(changes)) {
      if (entry === null) { entries.delete(id); continue; }
      const old = entries.get(id); old.onsuccess = () => entries.put(old.result ? merge(entry, old.result) : entry, id);
    }
  });
  // Notiz für den Fall, dass die App mittendrin beendet wird. Passt sie nicht in localStorage, wird trotzdem gespeichert
  const note = (key, changes) => { try { area.setItem(key, JSON.stringify(changes)); } catch { area.removeItem(key); } };
  const write = async changes => { const key = prefix + crypto.randomUUID(); note(key, changes); await commit(changes); area.removeItem(key); };
  const writeFile = (id, file) => change('files', files => files.put(file, id));   // Fotos: direkt in die Datenbank, nie über die Notiz
  const recover = async () => { for (const key of Object.keys(area).filter(k => k.startsWith(prefix))) { await commit(JSON.parse(area.getItem(key))); area.removeItem(key); } };
  const get = (part, id) => new Promise(done => { const r = db.transaction(part).objectStore(part).get(id); r.onsuccess = () => done(r.result ?? null); });
  return { write, writeFile, recover, read: id => get('entries', id), readFile: id => get('files', id) };
}
