// Speicher für viele Daten: schreibt mehrere Einträge ganz oder gar nicht. db: IndexedDB mit den Bereichen ‚entries‘, ‚deleted‘ und ‚files‘
// Lesen, Zusammenführen und Schreiben sind ein einziger Vorgang der Datenbank, deshalb überschreiben sich zwei Fenster nie
// Ein Eintrag ist { values, at } wie in merge.js, endgültig gelöscht wird mit { deleted: Zeitpunkt }
function createStore({ db, area, app, merge }) {
  const prefix = `${app}.pending.`, last = entry => Math.max(0, ...Object.values(entry.at));
  const change = (parts, work) => new Promise((done, failed) => {
    const t = db.transaction(parts, 'readwrite'); work(...parts.map(p => t.objectStore(p)));
    t.oncomplete = () => done(); t.onabort = () => failed(t.error);
  });
  const commit = changes => change(['entries', 'deleted'], (entries, deleted) => {
    for (const [id, mine] of Object.entries(changes)) {
      const gone = deleted.get(id), old = entries.get(id);
      old.onsuccess = () => {                                                      // gone ist dann auch schon gelesen
        const end = Math.max(gone.result ?? 0, mine.deleted ?? 0);
        const { values, at } = mine.deleted ? old.result ?? { at: {} } : old.result ? merge(mine, old.result) : mine;
        if (end) deleted.put(end, id);
        if (end && last({ at }) <= end) entries.delete(id); else entries.put({ values, at }, id);   // gelöscht bleibt gelöscht, außer es wurde danach geändert
      };
    }
  });
  // Notiz für den Fall, dass die App mittendrin beendet wird. Passt sie nicht in localStorage, wird trotzdem gespeichert
  const note = (key, changes) => { try { area.setItem(key, JSON.stringify(changes)); } catch { area.removeItem(key); } };
  const write = async changes => { const key = prefix + crypto.randomUUID(); note(key, changes); await commit(changes); area.removeItem(key); };
  const recover = async () => { for (const key of Object.keys(area).filter(k => k.startsWith(prefix))) { await commit(JSON.parse(area.getItem(key))); area.removeItem(key); } };
  const writeFile = (id, file) => change(['files'], files => file === null ? files.delete(id) : files.put(file, id));   // Fotos: nie über die Notiz
  const get = (part, id) => new Promise((done, failed) => { const r = db.transaction(part).objectStore(part).get(id); r.onsuccess = () => done(r.result ?? null); r.onerror = () => failed(r.error); });
  return { write, recover, writeFile, read: id => get('entries', id), readFile: id => get('files', id) };
}
