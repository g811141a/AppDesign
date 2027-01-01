/* ---------- Daten: ein Stand für alle, speichern, neu zeichnen (Zentralkern-Architektur 6.1, 6.3 und 11.2) ---------- */

// Alle lesen denselben Stand, und jede Änderung geht denselben Weg: gilt sofort, wird sofort gespeichert, zeichnet die betroffenen Ansichten einmal neu.
// openData({ store, model, waiting, report, now }) → nach dem Lesen, vorher gibt es nichts zu sehen:
//   entries                       alle Einträge, nach Kennung sortiert, neue stehen hinten · get(id) → Eintrag oder null. Beide sind eingefroren (entry.js)
//   add(values) → Eintrag         ohne Kennung mit den Vorgaben der Beschreibung. Mit Kennung kommt er genau so, z. B. ein gelöschter Eintrag zurück
//   update(entry, run) → Eintrag  run(kopie) ändert die Kopie, nicht asynchron. entry: Eintrag oder Kennung. Ist er inzwischen gelöscht, kommt er mit der Änderung zurück
//   remove(entry)                 endgültig löschen
//   transaction()                 mehrere Änderungen zusammen: dieselben Namen, dazu commit() und abort(). Bis commit() sieht und speichert sie niemand, abort() verwirft sie.
//                                 Wirft eine Änderung einen Fehler, bleibt auch sonst alles, wie es war: add, update und remove einzeln sind selbst eine transaction.
//                                 ids: was sie betrifft. Ist sie beendet, ist jede weitere Änderung ein Fehler, sie ginge sonst verloren
//   save() → true, false          wartet, bis alles gespeichert ist, und versucht vorher noch einmal, was nicht geklappt hat. Wirft nie
//   unsaved → [id] · error        was noch nicht gespeichert ist und warum. Beides bleibt sichtbar, und die nächste Änderung versucht es mit
//   unreadable → [id]             Einträge, die nicht lesbar waren. Sie bleiben unverändert in der Datenbank
//   view(draw) → { draw(), close() }   zeichnet sofort und merkt sich, was draw mit entries und get liest. Nur wenn sich davon etwas ändert, zeichnet es noch einmal,
//                                 auch nach mehreren Änderungen nur einmal. draw ändert nichts und benutzt setHtml, damit Feld und Rollbereich dieselben Elemente bleiben
//   draw()                        zeichnet sofort, was ansteht, statt gleich danach · on('change' { ids } | 'save' {} | 'error' { error, ids }, fn) → abmelden
// waiting(): true, solange ein Fenster offen ist. Dann bewegt sich nichts dahinter, gezeichnet wird mit dem nächsten draw()
async function openData({ store, model, waiting = () => false, report = console.error, now = Date.now }) {
  const state = new Map(), known = new WeakMap(), all = Symbol('alle'), byId = (a, b) => a.id < b.id ? -1 : 1; let deleted = {}, list = null;
  const put = (id, record) => { const entry = toEntry(id, record, Boolean(model.items)); known.set(entry, record); return { record, entry }; };

  // Lesen: zuerst auf das Format der App anheben. Scheitert das, scheitert der Start, denn halb angehoben wäre schlimmer. Dann nachholen, was beim letzten Beenden nicht fertig wurde.
  // Scheitert dieses, ist es in stored trotzdem enthalten
  await store.upgrade(); let error = null; try { await store.recover(); } catch (e) { error = e; }
  const stored = await store.readAll(), { unreadable } = stored;
  deleted = stored.deleted; for (const [id, record] of Object.entries(stored.entries)) state.set(id, put(id, record));

  // Neu zeichnen
  const views = new Set(), listeners = { change: new Set(), save: new Set(), error: new Set() }; let reading = null;
  const emit = (name, info) => { for (const fn of [...listeners[name]]) try { fn(info); } catch (e) { report(e); } };
  const drawView = view => {
    const outer = reading, before = view.reads; reading = view.reads = new Set(); view.due = false;
    // Scheitert eine Ansicht, zeichnen die anderen weiter, und sie selbst versucht es bei der nächsten Änderung wieder
    try { view.run(); } catch (e) { view.reads = new Set([...before, ...view.reads]); report(e); } finally { reading = outer; }
  };
  const draw = () => { if (!waiting()) for (const view of [...views]) if (view.due && views.has(view)) drawView(view); };

  // Speichern. Jeder Eintrag geht immer ganz in die Datenbank, sie führt Feld für Feld zusammen. So fehlt auch dann nichts, wenn er dort inzwischen gelöscht oder unlesbar ist
  const writes = new Map(), running = new Set(); let count = 0, leftOver = false;
  const unsaved = () => [...writes].filter(([, w]) => w.failed > w.saved).map(([id]) => id);
  const mark = (ids, what, number) => { for (const id of ids) writes.set(id, { saved: 0, failed: 0, ...writes.get(id), [what]: number }); };
  const send = ids => {
    const number = ++count;
    return store.write(Object.fromEntries(ids.map(id => [id, state.get(id)?.record ?? { deleted: deleted[id] }]))).then(() => { mark(ids, 'saved', number); return true; }, e => { mark(ids, 'failed', number); error = e; return false; });
  };
  const write = ids => {
    const before = unsaved().filter(id => !ids.includes(id));
    const run = send([...ids, ...before]).then(async done => {
      if (!done && ids.length && before.length) await send(ids);                     // vielleicht passt nur das Frühere nicht, die neue Änderung soll nicht daran hängen
      const open = unsaved(); if (open.length) { leftOver = true; emit('error', { error, ids: open }); return; }
      error = null; if (leftOver) { leftOver = false; await store.recover().catch(() => {}); }   // räumt die Notizen der gescheiterten Versuche weg
      emit('save', {});
    }).finally(() => running.delete(run));
    running.add(run);
  };
  if (error && stored.pending.length) { mark(stored.pending, 'failed', ++count); leftOver = true; }

  // Eine Regel für jede Änderung, dieselbe wie in der Datenbank (mergeEntry). Auch der Stand eines anderen Fensters kommt so herein, nur ohne write
  const apply = changes => {
    for (const [id, mine] of Object.entries(changes)) {
      const next = mergeEntry(state.get(id)?.record ?? null, deleted[id] ?? 0, mine);
      if (next.gone) deleted[id] = next.gone;
      if (next.entry) state.set(id, put(id, next.entry)); else state.delete(id);
    }
    list = null; const ids = Object.keys(changes);
    for (const view of views) view.due ||= view.reads.has(all) || ids.some(id => view.reads.has(id));
    queueMicrotask(draw);                                                          // nach allem, was jetzt gerade noch geändert wird. Wer schon gezeichnet hat, ist nicht mehr dran
    return ids;
  };

  function transaction() {
    const changes = new Map(); let ended = false;   // id → { record, entry } oder { deleted }
    const open = () => { if (ended) throw new Error('Diese Änderung ist schon beendet'); };
    const at = id => changes.get(id) ?? state.get(id), goneAt = id => changes.get(id)?.deleted ?? deleted[id] ?? 0, get = id => at(id)?.entry ?? null;
    const changed = (id, record, next) => changeRecord(id, record, next, { itemFields: model.items?.fields, now: now(), gone: goneAt(id) }), keep = (id, record) => { changes.set(id, put(id, record)); return get(id); };
    return {
      get ids() { return [...changes.keys()]; }, get, get entries() { return [...new Set([...state.keys(), ...changes.keys()])].map(get).filter(Boolean).sort(byId); },
      add(values = {}) {
        open(); const { id = newId(now()) } = values; if (typeof id !== 'string' || !id) throw new TypeError('add: die Kennung ist ein Text');
        if (get(id)) throw new Error(`Eintrag ‚${id}‘ gibt es schon`);
        const empty = { values: { '': true }, at: { '': changedAt(goneAt(id), now()) } };
        return keep(id, changed(id, empty, { ...values.id === undefined ? defaultsOf(model.fields) : {}, ...values, id }) ?? empty);
      },
      update(target, run) {
        open(); const id = typeof target === 'string' ? target : target?.id, before = get(id) ? at(id) : known.has(target) ? { record: known.get(target), entry: target } : null;
        if (!before) throw new Error(`Eintrag ‚${id}‘ gibt es nicht`);
        const copy = structuredClone(before.entry); if (typeof run(copy)?.then === 'function') throw new TypeError('update: die Funktion darf nicht asynchron sein');
        const record = changed(id, before.record, copy); return record ? keep(id, record) : before.entry;
      },
      remove(target) { open(); const id = typeof target === 'string' ? target : target?.id, there = get(id) && at(id); if (there) changes.set(id, { deleted: changedAt(Math.max(lastChange(there.record.at), goneAt(id)), now()) }); },
      commit() {
        if (reading) throw new Error('Eine Ansicht darf beim Zeichnen nichts ändern');
        open(); ended = true; if (!changes.size) return;
        const ids = apply(Object.fromEntries([...changes].map(([id, c]) => [id, c.record ?? { deleted: c.deleted }]))); changes.clear();
        write(ids); emit('change', { ids });
      },
      abort() { ended = true; changes.clear(); },
    };
  }
  const single = run => { const t = transaction(), entry = run(t); t.commit(); return entry; };
  const get = id => { reading?.add(id); return state.get(id)?.entry ?? null; };
  return {
    get entries() { reading?.add(all); return list ??= Object.freeze([...state.values()].map(s => s.entry).sort(byId)); }, get,
    add: values => { const { id } = single(t => t.add(values)); return get(id); }, update: (target, run) => { const entry = single(t => t.update(target, run)); return get(entry.id) ?? entry; }, remove: target => single(t => t.remove(target)), transaction,
    async save() { if (unsaved().length && !running.size) write([]); while (running.size) await Promise.all(running); return !unsaved().length; },
    get unsaved() { return unsaved(); }, get error() { return error; }, get unreadable() { return [...unreadable]; },
    view(run) { const view = { run, reads: new Set() }; views.add(view); drawView(view); return { draw: () => drawView(view), close: () => { views.delete(view); } }; },
    draw, on(name, fn) { const s = listeners[name]; s?.add(fn); return () => { s?.delete(fn); }; },
  };
}
