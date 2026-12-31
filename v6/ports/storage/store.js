/* ---------- Anschluss storage: Datenbank einer App (Zentralkern-Architektur 11.2) ---------- */

// Schreibt mehrere Einträge ganz oder gar nicht. Name der Datenbank ist die Kennung der App (16.1).
// Lesen, Zusammenführen (base/merge.js) und Schreiben sind ein einziger Vorgang der Datenbank, deshalb überschreiben sich zwei Fenster nie.
//   write({ id: { values, at } | { deleted: Zeitpunkt } }) · read(id) → { values, at } oder null · writeFile(id, Blob | null) · readFile(id) → Blob oder null
//   recover() beim Start: holt nach, was beim Beenden der App noch nicht fertig war
//   copies() → [{ id, value, at }]: Unlesbares, das beiseitegelegt wurde. Überschrieben wird es nie
//   Fehler: QuotaExceededError (voll), NotReadableError (Eintrag nicht lesbar), alles andere unverändert
function createStore(app) {
  const prefix = `${app}.pending.`, isObject = v => !!v && typeof v === 'object' && !Array.isArray(v), last = at => Math.max(0, ...Object.values(at));
  const isEntry = e => isObject(e?.values) && isObject(e.at) && Object.values(e.at).every(Number.isFinite);
  const isChange = c => isObject(c) && Object.values(c).every(e => isEntry(e) || e?.deleted > 0 && Number.isFinite(e.deleted));
  let opening = null;
  const open = () => opening ??= new Promise((done, failed) => {
    const r = indexedDB.open(app, 1);
    r.onupgradeneeded = () => { for (const part of ['entries', 'deleted', 'files']) r.result.createObjectStore(part); r.result.createObjectStore('unreadable', { autoIncrement: true }); };
    // Will ein anderes Fenster eine neuere Fassung der Datenbank anlegen, macht dieses Platz. Der nächste Zugriff öffnet neu
    r.onsuccess = () => { const db = r.result; db.onversionchange = db.onclose = () => { db.close(); opening = null; }; done(db); };
    r.onerror = () => failed(r.error);
  }).catch(e => { opening = null; throw e; });
  // Ein Vorgang der Datenbank. attempt: Wirft das Schreiben selbst einen Fehler, bleibt alles, wie es war. AbortError darf nicht nach außen, er hieße ‚vom Benutzer abgebrochen‘
  const change = async (parts, work) => {
    const db = await open();
    return new Promise((done, failed) => {
      const t = db.transaction(parts, 'readwrite'); let cause = null; const attempt = run => { try { run(); } catch (e) { cause ??= e; t.abort(); } };
      t.oncomplete = () => done(); t.onabort = () => failed(cause ?? (t.error && t.error.name !== 'AbortError' ? t.error : new Error('Die Datenbank hat das Schreiben abgebrochen')));
      attempt(() => work(attempt, ...parts.map(p => t.objectStore(p))));
    });
  };
  const get = async (part, id) => { const db = await open(); return new Promise((done, failed) => { const r = db.transaction(part).objectStore(part).get(id); r.onsuccess = () => done(r.result ?? null); r.onerror = () => failed(r.error); }); };
  const setAside = (unreadable, id, value) => unreadable.add({ id, value, at: Date.now() });
  const commit = changes => change(['entries', 'deleted', 'unreadable'], (attempt, entries, deleted, unreadable) => {
    for (const [id, mine] of Object.entries(changes)) {
      const gone = deleted.get(id), old = entries.get(id);
      old.onsuccess = () => attempt(() => {                                        // gone ist dann auch schon gelesen
        const found = old.result, before = isEntry(found) ? found : null; if (found !== undefined && !before) setAside(unreadable, id, found);
        const end = Math.max(gone.result ?? 0, mine.deleted ?? 0), { values, at } = mine.deleted ? before ?? { at: {} } : before ? merge(mine, before) : mine;
        if (end) deleted.put(end, id);
        if (end && last(at) <= end) entries.delete(id); else entries.put({ values, at }, id);   // gelöscht bleibt gelöscht, außer es wurde danach geändert
      });
    }
  });
  // Notiz in localStorage, das sofort schreibt: für den Fall, dass die App mittendrin beendet wird. Passt sie nicht hinein, wird trotzdem gespeichert.
  // Scheitert die Datenbank, bleibt die Notiz liegen, und recover() versucht es beim nächsten Start noch einmal
  const note = (key, changes) => { try { localStorage.setItem(key, JSON.stringify(changes)); } catch { /* zu groß oder gesperrt */ } };
  const forget = key => { try { localStorage.removeItem(key); } catch { /* gesperrt */ } };
  return {
    async write(changes) {
      if (!isChange(changes)) throw new TypeError('storage: Eintrag braucht values und at oder deleted');
      const copy = structuredClone(changes), key = prefix + crypto.randomUUID();   // Kopie: Was der Aufrufer danach ändert, gehört zum nächsten Schreiben
      note(key, copy); await commit(copy); forget(key);
    },
    async recover() {
      let error = null;
      for (const key of Object.keys(localStorage).filter(k => k.startsWith(prefix))) {
        const text = localStorage.getItem(key); if (text === null) continue;       // ein anderes Fenster war schneller
        let changes = null; try { changes = JSON.parse(text); } catch { /* unlesbar */ }
        try { await (isChange(changes) ? commit(changes) : change(['unreadable'], (_, unreadable) => { setAside(unreadable, key, text); })); forget(key); } catch (e) { error ??= e; }
      }
      if (error) throw error;                                                      // erst nach allen: Eine Notiz hält die anderen nicht auf
    },
    async read(id) { const e = await get('entries', id); if (e !== null && !isEntry(e)) throw portError('NotReadableError', `Eintrag ${id}`); return e; },
    // Fotos: nie über die Notiz, sie nimmt nur Text. Abgelegt werden Art und Bytes, denn einen Blob selbst nimmt WebKit nicht überall in die Datenbank (privates Fenster: UnknownError)
    async writeFile(id, file) { const saved = file && { type: file.type, bytes: await file.arrayBuffer() }; await change(['files'], (_, files) => { if (saved) files.put(saved, id); else files.delete(id); }); },
    async readFile(id) { const f = await get('files', id); return f && new Blob([f.bytes], { type: f.type }); },
    async copies() { const db = await open(); return new Promise((done, failed) => { const r = db.transaction('unreadable').objectStore('unreadable').getAll(); r.onsuccess = () => done(r.result); r.onerror = () => failed(r.error); }); },
  };
}
