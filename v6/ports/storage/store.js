/* ---------- Anschluss storage: Datenbank einer App (Zentralkern-Architektur 11.2) ---------- */

// Schreibt mehrere Einträge ganz oder gar nicht. Name der Datenbank ist die Kennung der App (16.1).
// Lesen, Zusammenführen (base/merge.js) und Schreiben sind ein einziger Vorgang der Datenbank, deshalb überschreiben sich zwei Fenster nie.
//   write({ id: { values, at } | { deleted: Zeitpunkt } }) · read(id) → { values, at } oder null · writeFile(id, Blob | null) · readFile(id) → Blob oder null
//   readAll() → { entries: { id: { values, at } }, deleted: { id: Zeitpunkt }, unreadable: [id], pending: [id] }. unreadable: nicht lesbar, bleibt unangetastet.
//     pending: steht noch in einer Notiz, weil die Datenbank sie nicht angenommen hat, ist in entries und deleted aber schon enthalten
//   recover() beim Start: holt nach, was beim Beenden der App noch nicht fertig war
//   copies() → [{ id, value, at }]: Unlesbares, das beiseitegelegt wurde. Überschrieben wird es nie
//   Fehler: QuotaExceededError (voll), NotReadableError (Eintrag nicht lesbar), alles andere unverändert
function createStore(app) {
  const prefix = `${app}.pending.`, isObject = v => !!v && typeof v === 'object' && !Array.isArray(v);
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
        const next = mergeEntry(before, gone.result ?? 0, mine);
        if (next.gone) deleted.put(next.gone, id);
        if (next.entry) entries.put(next.entry, id); else entries.delete(id);
      });
    }
  });
  // Notiz in localStorage, das sofort schreibt: für den Fall, dass die App mittendrin beendet wird. Passt sie nicht hinein, wird trotzdem gespeichert.
  // Scheitert die Datenbank, bleibt die Notiz liegen, und recover() versucht es beim nächsten Start noch einmal
  const note = (key, changes) => { try { localStorage.setItem(key, JSON.stringify(changes)); } catch { /* zu groß oder gesperrt */ } };
  const notes = () => Object.keys(localStorage).filter(k => k.startsWith(prefix)).map(key => [key, localStorage.getItem(key)]).filter(([, text]) => text !== null);   // null: ein anderes Fenster war schneller
  const changesIn = text => { try { const changes = JSON.parse(text); return isChange(changes) ? changes : null; } catch { return null; } };
  const forget = key => { try { localStorage.removeItem(key); } catch { /* gesperrt */ } };
  return {
    async write(changes) {
      if (!isChange(changes)) throw new TypeError('storage: Eintrag braucht values und at oder deleted');
      const copy = structuredClone(changes), key = prefix + crypto.randomUUID();   // Kopie: Was der Aufrufer danach ändert, gehört zum nächsten Schreiben
      note(key, copy); await commit(copy); forget(key);
    },
    async recover() {
      let error = null;
      for (const [key, text] of notes()) {
        const changes = changesIn(text);
        try { await (changes ? commit(changes) : change(['unreadable'], (_, unreadable) => { setAside(unreadable, key, text); })); forget(key); } catch (e) { error ??= e; }
      }
      if (error) throw error;                                                      // erst nach allen: Eine Notiz hält die anderen nicht auf
    },
    async read(id) { const e = await get('entries', id); if (e !== null && !isEntry(e)) throw portError('NotReadableError', `Eintrag ${id}`); return e; },
    async readAll() {
      const db = await open(), t = db.transaction(['entries', 'deleted']), wait = r => new Promise((done, failed) => { r.onsuccess = () => done(r.result); r.onerror = e => { e.preventDefault(); failed(r.error); }; });
      const all = async (part, way) => wait(t.objectStore(part)[way]());
      // Gibt der Browser einen Eintrag nicht her, scheitert getAll ganz. Dann einzeln, und nur dieser fehlt
      const [ids, found, goneIds, times] = await Promise.all([all('entries', 'getAllKeys'), all('entries', 'getAll').catch(() => null), all('deleted', 'getAllKeys'), all('deleted', 'getAll')]);
      const values = found ?? await Promise.all(ids.map(id => get('entries', id).catch(() => null)));
      const entries = {}, deleted = Object.fromEntries(goneIds.map((id, i) => [id, times[i]])), unreadable = [], pending = new Set();
      ids.forEach((id, i) => { if (isEntry(values[i])) entries[id] = values[i]; else unreadable.push(id); });
      if (unreadable.length) await get('deleted', '');                             // ist inzwischen die ganze Datenbank weg, ist das ein Fehler und kein unlesbarer Eintrag
      for (const [, text] of notes()) for (const [id, mine] of Object.entries(changesIn(text) ?? {})) {
        pending.add(id); const next = mergeEntry(entries[id] ?? null, deleted[id] ?? 0, mine);
        if (next.gone) deleted[id] = next.gone;
        if (next.entry) entries[id] = next.entry; else delete entries[id];
      }
      return { entries, deleted, unreadable, pending: [...pending] };
    },
    // Fotos: nie über die Notiz, sie nimmt nur Text. Abgelegt werden Art und Bytes, denn einen Blob selbst nimmt WebKit nicht überall in die Datenbank (privates Fenster: UnknownError)
    async writeFile(id, file) { const saved = file && { type: file.type, bytes: await file.arrayBuffer() }; await change(['files'], (_, files) => { if (saved) files.put(saved, id); else files.delete(id); }); },
    async readFile(id) { const f = await get('files', id); return f && new Blob([f.bytes], { type: f.type }); },
    async copies() { const db = await open(); return new Promise((done, failed) => { const r = db.transaction('unreadable').objectStore('unreadable').getAll(); r.onsuccess = () => done(r.result); r.onerror = () => failed(r.error); }); },
  };
}
