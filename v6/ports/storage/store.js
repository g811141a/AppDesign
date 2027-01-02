/* ---------- Anschluss storage: Datenbank einer App (Zentralkern-Architektur 11.2) ---------- */

// Schreibt mehrere Einträge ganz oder gar nicht. Name der Datenbank ist die Kennung der App (16.1).
// Lesen, Zusammenführen (base/merge.js) und Schreiben sind ein einziger Vorgang der Datenbank, deshalb überschreiben sich zwei Fenster nie.
//   write({ id: { values, at } | { deleted: Zeitpunkt } }), scheitert es, sagt kept am Fehler, ob die Änderung wenigstens in einer Notiz steht und einen Neustart übersteht · read(id) → { values, at } oder null · writeFile(id, Blob | null) · readFile(id) → Blob oder null
//   readAll() → { entries: { id: { values, at } }, deleted: { id: Zeitpunkt }, unreadable: [id], pending: [id] }. unreadable: nicht lesbar, bleibt unangetastet.
//     pending: steht noch in einer Notiz, weil die Datenbank sie nicht angenommen hat, ist in entries und deleted aber schon enthalten
//   recover() beim Start: holt nach, was beim Beenden der App noch nicht fertig war
//   copies() → [{ id, value, at }]: Unlesbares, das beiseitegelegt wurde. Überschrieben wird es nie
//   upgrade() beim Start, vor allem anderen: hebt Daten aus einem älteren Format an (11.4), alle oder keinen, und legt vorher den alten Bestand als Kopie ab.
//     Starten zwei Fenster zugleich, hebt eines an. Scheitert es, bleibt alles, wie es war, und der nächste Start versucht es wieder. Daten aus einem neueren Format bleiben, wie sie sind
//   format: das Format der Daten, wie dieses Fenster sie kennt, nach upgrade() also das, in dem sie wirklich sind
//   previous() → { format, at, entries } oder null: der Bestand vor dem letzten Anheben
//     forgetPrevious(run) löscht ihn, wenn run(at) gilt, wann er entstand. Hat ein anderes Fenster inzwischen wieder angehoben, sieht run dessen Kopie
//   useDays(run) → die Tage, an denen die App offen war, in einem Zug gelesen und geschrieben: run(bisherige oder null) → neue (flow/usedays.js)
//     knownDays: dieselben Tage, wie readAll() sie zuletzt gelesen hat, sonst null. So wartet der Start dafür kein zweites Mal auf die Datenbank
//   revise([id], run)   ändert Einträge, ohne sie zusammenzuführen: run({ values, at }) → neuer Stand, null lässt ihn, wie er ist. Nur zum Wegräumen, denn was danach fehlt, gilt als nie gewusst
//   load({ id: wie bei write }, { replace }) → ein Backup laden, ganz oder gar nicht: Scheitert es, ist alles wie vorher, auch nach dem nächsten Start, denn es gibt dazu keine Notiz.
//     Ohne replace kommt es dazu, Feld für Feld wie bei write. Mit replace steht es an der Stelle von allem, was da war, auch von Notizen, die noch liegen. Unlesbares kommt beiseite
//   Fehler: QuotaExceededError (voll), NotReadableError (Eintrag nicht lesbar), VersionError (beim Schreiben und bei readAll: Ein anderes Fenster hat inzwischen angehoben), alles andere unverändert
// format: Datenformat der App, eine Zahl ab 1. raise(id, { values, at }, von) → derselbe Eintrag im Format der App. Steht kein Format in der Datenbank, ist es 1
function createStore(app, { format = 1, raise = (id, entry) => entry } = {}) {
  let current = format, days = null;   // Format der Datenbank, wie dieses Fenster sie kennt. Nur darin darf es schreiben. days: siehe knownDays
  const prefix = `${app}.pending.`, isObject = v => !!v && typeof v === 'object' && !Array.isArray(v);
  const isEntry = e => isObject(e?.values) && isObject(e.at) && Object.values(e.at).every(Number.isFinite);
  const isChange = c => isObject(c) && Object.values(c).every(e => isEntry(e) || e?.deleted > 0 && Number.isFinite(e.deleted));
  let opening = null;
  const open = () => opening ??= new Promise((done, failed) => {
    const r = indexedDB.open(app, 1);
    r.onupgradeneeded = () => { for (const part of ['entries', 'deleted', 'files']) r.result.createObjectStore(part); r.result.createObjectStore('unreadable', { autoIncrement: true }); r.result.createObjectStore('info'); };
    // Will ein anderes Fenster eine neuere Fassung der Datenbank anlegen, macht dieses Platz. Der nächste Zugriff öffnet neu
    r.onsuccess = () => { const database = r.result; database.onversionchange = database.onclose = () => { database.close(); opening = null; }; done(database); };
    r.onerror = () => failed(r.error);
  }).catch(e => { opening = null; throw e; });
  // Ein Vorgang der Datenbank. attempt: Wirft das Schreiben selbst einen Fehler, bleibt alles, wie es war. AbortError darf nicht nach außen, er hieße ‚vom Benutzer abgebrochen‘
  const change = async (parts, work) => {
    const database = await open();
    return new Promise((done, failed) => {
      const t = database.transaction(parts, 'readwrite'); let cause = null; const attempt = run => { try { run(); } catch (e) { cause ??= e; t.abort(); } };
      t.oncomplete = () => done(); t.onabort = () => failed(cause ?? (t.error && t.error.name !== 'AbortError' ? t.error : new Error('Die Datenbank hat das Schreiben abgebrochen')));
      attempt(() => work(attempt, ...parts.map(p => t.objectStore(p))));
    });
  };
  const wait = r => new Promise((done, failed) => { r.onsuccess = () => done(r.result); r.onerror = e => { e.preventDefault(); failed(r.error); }; });   // eine Anfrage in einem Vorgang, der auch nach einem Fehler weitergeht
  const get = async (part, id) => { const database = await open(); return new Promise((done, failed) => { const r = database.transaction(part).objectStore(part).get(id); r.onsuccess = () => done(r.result ?? null); r.onerror = () => failed(r.error); }); };
  const setAside = (unreadable, id, value) => unreadable.add({ id, value, at: Date.now() });
  const checkFormat = there => { if (there !== current) throw portError('VersionError', `Format ${there}`); };
  const commit = (changes, { replace = false, kept } = {}) => change(['entries', 'deleted', 'unreadable', 'info'], (attempt, entries, deleted, unreadable, info) => {
    const there = info.get('format');
    there.onsuccess = () => attempt(() => { if (there.result === undefined) info.put(current, 'format'); else checkFormat(there.result); });
    if (replace) {
      const ids = entries.getAllKeys();
      ids.onsuccess = () => attempt(() => {
        let left = ids.result.length;
        const cleared = () => {
          if (left-- > 0) return; entries.clear(); deleted.clear(); info.put(kept, 'outdated');
          for (const [id, e] of Object.entries(changes)) if (e.deleted) deleted.put(e.deleted, id); else entries.put(e, id);
        };
        for (const id of ids.result) {
          const r = entries.get(id); r.onerror = e => { if (r.error?.name === 'AbortError') return; e.preventDefault(); e.stopPropagation(); attempt(cleared); };   // was der Browser nicht hergibt, lässt sich auch nicht aufheben
          r.onsuccess = () => attempt(() => { if (!isEntry(r.result)) setAside(unreadable, id, r.result); cleared(); });
        }
        cleared();
      });
      return;
    }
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
  const note = (key, changes) => { try { localStorage.setItem(key, JSON.stringify(changes)); return true; } catch { return false; /* zu groß oder gesperrt */ } };
  // Das Format steht im Namen: <App>.pending.<Format>.<Kennung>. Eine Notiz aus einem älteren wird angehoben, eine aus einem neueren bleibt für die neuere App liegen (null)
  const formatOf = key => Number(/^(\d+)\./.exec(key.slice(prefix.length))?.[1] ?? 1);
  const inFormat = (key, changes) => {
    const from = formatOf(key); if (from === current) return changes; if (from > current || current !== format) return null;
    return Object.fromEntries(Object.entries(changes).map(([id, e]) => [id, e.deleted ? e : raise(id, e, from)]));
  };
  const notes = () => Object.keys(localStorage).filter(k => k.startsWith(prefix)).map(key => [key, localStorage.getItem(key)]).filter(([, text]) => text !== null);   // null: ein anderes Fenster war schneller
  const changesIn = text => { try { const changes = JSON.parse(text); return isChange(changes) ? changes : null; } catch { return null; } };
  const check = changes => { if (!isChange(changes)) throw new TypeError('storage: Eintrag braucht values und at oder deleted'); };
  // Notizen dieses Fensters, deren Schreiben gescheitert ist. Ein neuer Versuch ersetzt sie, sonst käme mit jedem eine dazu und der Platz wäre bald voll. Nur, wenn darin wirklich alles steckt
  const failed = new Map(), sorted = (_, v) => isObject(v) ? Object.fromEntries(Object.keys(v).sort().map(k => [k, v[k]])) : v;
  const covers = (changes, before) => Object.entries(before).every(([id, old]) => {
    if (!Object.hasOwn(changes, id)) return false; const own = mergeEntry(null, 0, changes[id]), after = change => JSON.stringify(mergeEntry(own.entry, own.gone, change), sorted);
    return after(old) === after(changes[id]);                                      // ändert das Frühere daran nichts, steckt es schon darin
  });
  const forget = key => { try { localStorage.removeItem(key); } catch { /* gesperrt */ } };
  return {
    get format() { return current; }, get knownDays() { return days; },
    async upgrade() {
      const t = (await open()).transaction(['entries', 'info']), [there, count] = await Promise.all([wait(t.objectStore('info').get('format')), wait(t.objectStore('entries').count())]);
      current = there ?? (count ? 1 : format); if (current >= format) return;
      await change(['entries', 'info'], (attempt, entries, info) => {
        const there = info.get('format'), ids = entries.getAllKeys(), old = {};
        ids.onsuccess = () => attempt(() => {
          const from = there.result ?? 1; if (from >= format) return;             // ein anderes Fenster war schneller
          let left = ids.result.length; const done = () => { if (left-- > 0) return; info.put({ format: from, at: Date.now(), entries: old }, 'previous'); info.put(format, 'format'); };
          for (const id of ids.result) {
            const r = entries.get(id); r.onerror = e => { if (r.error?.name === 'AbortError') return; e.preventDefault(); e.stopPropagation(); attempt(done); };   // was der Browser nicht hergibt, bleibt liegen und hält die anderen nicht auf
            r.onsuccess = () => attempt(() => { old[id] = r.result; if (isEntry(r.result)) entries.put(raise(id, structuredClone(r.result), from), id); done(); });
          }
          done();
        });
      });
      current = await get('info', 'format');
    },
    previous: () => get('info', 'previous'),
    forgetPrevious: run => change(['info'], (attempt, info) => { const r = info.get('previous'); r.onsuccess = () => attempt(() => { if (r.result && run(r.result.at)) info.delete('previous'); }); }),
    async useDays(run) { let days; await change(['info'], (attempt, info) => { const r = info.get('useDays'); r.onsuccess = () => attempt(() => { days = run(r.result ?? null); info.put(days, 'useDays'); }); }); return days; },
    revise: (ids, run) => change(['entries', 'info'], (attempt, entries, info) => {
      const there = info.get('format'); there.onsuccess = () => attempt(() => checkFormat(there.result ?? current));
      for (const id of ids) { const r = entries.get(id); r.onsuccess = () => attempt(() => { const next = isEntry(r.result) ? run(r.result) : null; if (next) entries.put(next, id); }); }
    }),
    async write(changes) {
      check(changes); const copy = structuredClone(changes), key = `${prefix}${current}.${crypto.randomUUID()}`;   // Kopie: Was der Aufrufer danach ändert, gehört zum nächsten Schreiben
      const older = [...failed].filter(([, before]) => covers(copy, before)).map(([k]) => k); let kept = note(key, copy);
      if (!kept && older.length) {                                                   // vielleicht ist an ihrer Stelle Platz. Sonst bleiben sie, das Ältere ist besser als nichts
        const texts = older.map(k => localStorage.getItem(k)); older.forEach(forget); kept = note(key, copy);
        if (!kept) for (const [i, k] of older.entries()) if (texts[i] !== null) try { localStorage.setItem(k, texts[i]); } catch { /* ein anderes Fenster war schneller */ }
      }
      const drop = () => { for (const k of older) { forget(k); failed.delete(k); } }; if (kept) drop();
      try { await commit(copy); } catch (e) { if (kept) failed.set(key, copy); e.kept = kept; throw e; } forget(key); drop();
    },
    async load(changes, { replace = false } = {}) {
      check(changes); const kept = replace ? notes().map(([key]) => key) : [];
      await commit(changes, { replace, kept }); kept.forEach(forget);               // kommt es nicht mehr dazu, kennt die Datenbank sie als überholt
    },
    async recover() {
      let error = null; const old = notes(), outdated = old.length ? await get('info', 'outdated') ?? [] : [];
      for (const [key, text] of old) {
        if (outdated.includes(key)) { forget(key); continue; }
        const changes = changesIn(text);
        try { const mine = changes && inFormat(key, changes); if (changes && !mine) continue; await (mine ? commit(mine) : change(['unreadable'], (_, unreadable) => { setAside(unreadable, key, text); })); forget(key); } catch (e) { error ??= e; }
      }
      if (error) throw error;                                                      // erst nach allen: Eine Notiz hält die anderen nicht auf
    },
    async read(id) { const e = await get('entries', id); if (e !== null && !isEntry(e)) throw portError('NotReadableError', `Eintrag ${id}`); return e; },
    async readAll() {
      const database = await open(), t = database.transaction(['entries', 'deleted', 'info']);
      const all = async (part, way) => wait(t.objectStore(part)[way]());
      // Gibt der Browser einen Eintrag nicht her, scheitert getAll ganz. Dann einzeln, und nur dieser fehlt
      const info = key => wait(t.objectStore('info').get(key)), [there, outdated, noted, ids, found, goneIds, times] = await Promise.all([info('format'), info('outdated'), info('useDays'), all('entries', 'getAllKeys'), all('entries', 'getAll').catch(() => null), all('deleted', 'getAllKeys'), all('deleted', 'getAll')]); checkFormat(there ?? current); days = noted ?? null;
      const values = found ?? await Promise.all(ids.map(id => get('entries', id).catch(() => null)));
      const entries = {}, deleted = Object.fromEntries(goneIds.map((id, i) => [id, times[i]])), unreadable = [], pending = new Set();
      ids.forEach((id, i) => { if (isEntry(values[i])) entries[id] = values[i]; else unreadable.push(id); });
      if (unreadable.length) await get('deleted', '');                             // ist inzwischen die ganze Datenbank weg, ist das ein Fehler und kein unlesbarer Eintrag
      for (const [key, text] of notes()) if (!outdated?.includes(key)) for (const [id, mine] of Object.entries(inFormat(key, changesIn(text) ?? {}) ?? {})) {
        pending.add(id); const next = mergeEntry(entries[id] ?? null, deleted[id] ?? 0, mine);
        if (next.gone) deleted[id] = next.gone;
        if (next.entry) entries[id] = next.entry; else delete entries[id];
      }
      return { entries, deleted, unreadable, pending: [...pending] };
    },
    // Fotos: nie über die Notiz, sie nimmt nur Text. Abgelegt werden Art und Bytes, denn einen Blob selbst nimmt WebKit nicht überall in die Datenbank (privates Fenster: UnknownError)
    async writeFile(id, file) { const saved = file && { type: file.type, bytes: await file.arrayBuffer() }; await change(['files'], (_, files) => { if (saved) files.put(saved, id); else files.delete(id); }); },
    async readFile(id) { const f = await get('files', id); return f && new Blob([f.bytes], { type: f.type }); },
    async copies() { const database = await open(); return new Promise((done, failed) => { const r = database.transaction('unreadable').objectStore('unreadable').getAll(); r.onsuccess = () => done(r.result); r.onerror = () => failed(r.error); }); },
  };
}
