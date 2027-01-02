/* ---------- Daten: ein Stand für alle, speichern, neu zeichnen (Zentralkern-Architektur 6.1, 6.3 und 11.2) ---------- */

// Alle lesen denselben Stand, und jede Änderung geht denselben Weg: gilt sofort, wird sofort gespeichert, zeichnet die betroffenen Ansichten einmal neu.
// openData({ store, model, useBin, device, checkSetting, waiting, typing, report, now }) → nach dem Lesen, vorher gibt es nichts zu sehen:
//   entries                       alle Einträge, nach Kennung sortiert, neue stehen hinten · get(id) → Eintrag oder null. Beide sind eingefroren (entry.js)
//   add(values) → Eintrag         ohne Kennung mit den Vorgaben der Beschreibung. Mit Kennung kommt er genau so, z. B. ein gelöschter Eintrag zurück
//   update(entry, run) → Eintrag  run(kopie) ändert die Kopie, nicht asynchron. entry: Eintrag oder Kennung. Ist er inzwischen gelöscht, kommt er mit der Änderung zurück
//   remove(entry)                 löschen. Mit useBin liegt er danach in ‚Zuletzt gelöscht‘ (7.10), ohne ist er endgültig weg
//   restore(entry) → Eintrag      holt ihn aus ‚Zuletzt gelöscht‘ zurück, wie er war, null: Er liegt dort nicht mehr · purge(entry) löscht endgültig, auch auf den anderen Geräten
//   recentlyDeleted → [{ id, item, at, on }]   was dort liegt, zuletzt Gelöschtes zuerst. item ist der Eintrag, on das Gerät. In entries und get kommt es nicht vor
//   expire(isOver)                räumt weg, wofür isOver(at) gilt. Auf einem Gerät, das vom Löschen noch nichts weiß, liegt der Eintrag danach in ‚Zuletzt gelöscht‘ und verschwindet nicht sofort
//   expireItems(isOver)           räumt die Felder gelöschter Untereinträge weg (withoutGoneItems in entry.js), hier und in der Datenbank. Zu sehen waren sie schon vorher nicht mehr
//   redraw()                      zeichnet alle Ansichten neu, z. B. an einem neuen Tag: Was sie aus der Uhr errechnen, ist keine Änderung an den Daten
//   state() → { entries: { id: { values, at } }, deleted: { id: Zeitpunkt } }   alles, wie es gespeichert ist, auch was noch nicht in der Datenbank steht. Für das Backup (backupfile.js)
//   load(changes, { replace })    ein Backup übernehmen, ganz oder gar nicht: zuerst in die Datenbank, dann gilt es hier. Scheitert es, wirft es, und alles ist wie vorher (store.js)
//   transaction()                 mehrere Änderungen zusammen: dieselben Namen, dazu commit() und abort(). Bis commit() sieht und speichert sie niemand, abort() verwirft sie.
//                                 Wirft eine Änderung einen Fehler, bleibt auch sonst alles, wie es war: add, update und remove einzeln sind selbst eine transaction.
//                                 ids: was sie betrifft. Ist sie beendet, ist jede weitere Änderung ein Fehler, sie ginge sonst verloren
//   settings → { schlüssel: Wert } · set(schlüssel, Wert)   was der Benutzer eingestellt hat, für alle seine Geräte (5.6, Ebene 3). Ohne Wert gilt wieder die Vorgabe. Sie liegen wie ein Eintrag
//                                 in der Datenbank, unter ‚#settings‘, und gehen deshalb denselben Weg: Zeitpunkt je Einstellung, Notiz, andere Fenster. In entries stehen sie nicht
//   save() → true, false          wartet, bis alles gespeichert ist, und versucht vorher noch einmal, was nicht geklappt hat. Wirft nie
//   unsaved → [id] · error        was noch nicht gespeichert ist und warum. Beides bleibt sichtbar, und die nächste Änderung versucht es mit
//   kept → true, false            false: Von dem, was nicht gespeichert ist, steht etwas auch in keiner Notiz. Es gibt es nur in diesem Fenster
//   outdated → true, false        true: Ein anderes Fenster hat die Daten schon in ein neueres Format gebracht. Hier lässt sich nichts mehr speichern, bis neu geladen ist. on('outdated') meldet es einmal
//   unreadable → [id]             Einträge, die nicht lesbar sind und deshalb hier fehlen. Sie bleiben unverändert in der Datenbank, bis unter ihrer Kennung etwas Neues gespeichert wird
//   view(draw) → { draw(), close() }   zeichnet sofort und merkt sich, was draw mit entries und get liest. Nur wenn sich davon etwas ändert, zeichnet es noch einmal,
//                                 auch nach mehreren Änderungen nur einmal. draw ändert nichts und benutzt setHtml, damit Feld und Rollbereich dieselben Elemente bleiben
//   draw()                        zeichnet sofort, was ansteht, statt gleich danach. Zuerst gilt, was receive aufgehoben hat · on('change' { ids, other } | 'save' {} | 'error' { error, ids } | 'write' { changes } oder { replaced: true }, fn) → abmelden
//                                 other: true kommt aus einem anderen Fenster. write: Das steht jetzt in der Datenbank, in der Form für receive
//   receive(changes)              was ein anderes Fenster gespeichert hat. Es gilt hier erst, wenn weder Fenster noch Feld offen ist, und dann auf einmal. Bis dahin bleibt alles stehen,
//                                 und was hier geändert wird, geht trotzdem nicht verloren: Die Datenbank führt beides zusammen · refresh() liest neu und nimmt so auf, was fehlt
// useBin: gelöscht wird nach ‚Zuletzt gelöscht‘ · device(): Name dieses Geräts. Er steht danach bei jeder Änderung an einem Eintrag dabei (changedOn) und beim Gelöschten
// waiting(): true, solange ein Fenster offen ist. Dann bewegt sich nichts dahinter, gezeichnet wird mit dem nächsten draw()
// typing(): true, solange ein Feld den Fokus hat. Eigene Änderungen sind trotzdem gleich zu sehen, die aus anderen Fenstern mit dem ersten draw() danach
// checkSetting(schlüssel, Wert) wirft einen Fehler, wenn es diese Einstellung nicht gibt
const SETTINGS_ID = '#settings', EXPIRED_ID = '#expired';   // Kennungen mit # vorn vergibt nur AppDesign. #expired: welches Löschen nur der Ablauf der Frist war, { Kennung: true } mit dessen Zeitpunkt
const settingsOf = state => { const { id, changedAt, ...settings } = state?.entry ?? {}; return Object.freeze(settings); };
async function openData({ store, model, useBin = false, device = () => '', checkSetting = () => {}, waiting = () => false, typing = () => false, report = console.error, now = Date.now }) {
  const state = new Map(), known = new WeakMap(), all = Symbol('alle'), byId = (a, b) => a.id < b.id ? -1 : 1, isOwn = id => id.startsWith('#'); let deleted = {}, list = null, binned = null;
  const put = (id, record) => { const entry = toEntry(id, record, Boolean(model.items) && !isOwn(id)); known.set(entry, record); return { record, entry, bin: binOf(record) }; };
  const live = (id, found) => found?.entry && !found.bin && !isOwn(id) ? found.entry : null;

  // Lesen: zuerst auf das Format der App anheben. Scheitert das, scheitert der Start, denn halb angehoben wäre schlimmer. Dann nachholen, was beim letzten Beenden nicht fertig wurde.
  // Scheitert dieses, ist es in stored trotzdem enthalten
  await store.upgrade(); let error = null; try { await store.recover(); } catch (e) { error = e; }
  const stored = await store.readAll(); let unreadable = new Set(stored.unreadable);
  deleted = stored.deleted; for (const [id, record] of Object.entries(stored.entries)) state.set(id, put(id, record));

  // Neu zeichnen
  const views = new Set(), listeners = { change: new Set(), save: new Set(), error: new Set(), write: new Set(), outdated: new Set() }, incoming = []; let reading = null, again = null;
  const emit = (name, info) => { for (const fn of [...listeners[name]]) try { fn(info); } catch (e) { report(e); } };
  const drawView = view => {
    const outer = reading, before = view.reads; reading = view.reads = new Set(); view.due = false;
    // Scheitert eine Ansicht, zeichnen die anderen weiter, und sie selbst versucht es bei der nächsten Änderung wieder
    try { view.run(); } catch (e) { view.reads = new Set([...before, ...view.reads]); report(e); } finally { reading = outer; }
  };
  const draw = () => { takeIn(); if (!waiting()) for (const view of [...views]) if (view.due && views.has(view)) drawView(view); };

  // Speichern. Jeder Eintrag geht immer ganz in die Datenbank, sie führt Feld für Feld zusammen. So fehlt auch dann nichts, wenn er dort inzwischen gelöscht oder unlesbar ist
  const writes = new Map(), running = new Set(), lost = new Set(); let count = 0, leftOver = false, outdated = false;
  const unsaved = () => [...writes].filter(([, w]) => w.failed > w.saved).map(([id]) => id);
  const noticeNewer = e => { if (e.name !== 'VersionError' || outdated) return; outdated = true; emit('outdated', {}); };
  const mark = (ids, what, number) => { for (const id of ids) writes.set(id, { saved: 0, failed: 0, ...writes.get(id), [what]: number }); };
  // fresh: was dabei neu ist. Nur davon gab es vorher noch keine Notiz
  const send = (ids, fresh) => {
    const number = ++count, changes = Object.fromEntries(ids.map(id => [id, state.get(id)?.record ?? { deleted: deleted[id] }]));
    return store.write(changes).then(() => { mark(ids, 'saved', number); for (const id of ids) lost.delete(id); emit('write', { changes }); return true; }, e => { mark(ids, 'failed', number); error = e; if (e.kept === false) for (const id of fresh) lost.add(id); else for (const id of ids) lost.delete(id); noticeNewer(e); return false; });
  };
  const write = ids => {
    const before = unsaved().filter(id => !ids.includes(id));
    const run = send([...ids, ...before], ids).then(async done => {
      if (!done && ids.length && before.length) await send(ids, ids);                     // vielleicht passt nur das Frühere nicht, die neue Änderung soll nicht daran hängen
      const open = unsaved(); if (open.length) { leftOver = true; emit('error', { error, ids: open }); return; }
      error = null; if (leftOver) { leftOver = false; await store.recover().catch(() => {}); }   // räumt die Notizen der gescheiterten Versuche weg
      emit('save', {});
    }).finally(() => running.delete(run));
    running.add(run);
  };
  if (error && stored.pending.length) { mark(stored.pending, 'failed', ++count); leftOver = true; }

  // Eine Regel für jede Änderung, dieselbe wie in der Datenbank (mergeEntry). Auch der Stand eines anderen Fensters kommt so herein, nur ohne write.
  // Ergebnis: die Kennungen, bei denen sich wirklich etwas geändert hat
  const apply = changes => {
    const ids = [];
    for (const [id, mine] of Object.entries(changes)) {
      const old = state.get(id)?.record ?? null, next = mergeEntry(old, deleted[id] ?? 0, mine);
      unreadable.delete(id); if (next.gone) deleted[id] = next.gone;
      if (old && next.entry ? isSameRecord(old, next.entry) : old === next.entry) continue;
      if (next.entry) state.set(id, put(id, next.entry)); else state.delete(id); ids.push(id);
    }
    return touch(ids);
  };
  const touch = ids => {
    if (!ids.length) return ids;
    list = binned = null;
    const entries = ids.some(id => !isOwn(id)); for (const view of views) view.due ||= entries && view.reads.has(all) || ids.some(id => view.reads.has(id));
    queueMicrotask(draw);                                                          // nach allem, was jetzt gerade noch geändert wird. Wer schon gezeichnet hat, ist nicht mehr dran
    return ids;
  };
  // Der Stand aus der Datenbank gilt ganz, denn ein anderes Fenster kann alles durch ein Backup ersetzt haben. Dazu kommt, was hier noch nicht gespeichert ist
  const assign = ({ entries, deleted: gone, unreadable: missing = [] }) => {
    unreadable = new Set(missing.filter(id => !entries[id]));
    const open = Object.fromEntries(unsaved().map(id => [id, state.get(id)?.record ?? { deleted: deleted[id] }])), before = new Map(state), after = new Map(Object.entries(entries));
    state.clear(); deleted = { ...gone }; for (const [id, record] of after) { const old = before.get(id); state.set(id, old && isSameRecord(old.record, record) ? old : put(id, record)); }
    return [...touch([...new Set([...before.keys(), ...after.keys()])].filter(id => before.get(id) !== state.get(id))), ...apply(open)];
  };
  function takeIn() {
    if (!incoming.length || waiting() || typing()) return;
    const ids = new Set();
    for (const { changes, all: now, number } of incoming.splice(0)) {
      if (now && count !== number) { api.refresh(); continue; }                    // inzwischen ist etwas dazugekommen, das der gelesene Stand nicht kennt: noch einmal lesen
      for (const id of now ? assign(now) : apply(changes)) ids.add(id);
    }
    if (ids.size) emit('change', { ids: [...ids], other: true });
  }
  const idle = async () => { while (running.size) await Promise.all(running); };

  const idOf = target => typeof target === 'string' ? target : target?.id;
  function transaction() {
    const changes = new Map(); let ended = false;   // id → { record, entry } oder { deleted }
    const open = () => { if (ended) throw new Error('Diese Änderung ist schon beendet'); };
    const at = id => changes.get(id) ?? state.get(id), get = id => live(id, at(id));
    const goneAt = id => Math.max(changes.get(id)?.deleted ?? deleted[id] ?? 0, at(id)?.bin ? lastChange(at(id).record.at) : 0), after = (id, { record }) => changedAt(Math.max(lastChange(record.at), goneAt(id)), now());
    const changed = (id, record, next) => changeRecord(id, record, next, { itemFields: model.items?.fields, now: now(), gone: goneAt(id) }), keep = (id, record) => { changes.set(id, put(id, record)); return get(id); }, sign = record => signed(record, device());
    const settings = () => settingsOf(at(SETTINGS_ID));
    return {
      get ids() { return [...changes.keys()]; }, get, get entries() { return [...new Set([...state.keys(), ...changes.keys()])].map(get).filter(Boolean).sort(byId); },
      add(values = {}) {
        open(); const { id = newId(now()) } = values; if (typeof id !== 'string' || !id) throw new TypeError('add: die Kennung ist ein Text');
        if (id.startsWith('#')) throw new TypeError('add: # am Anfang einer Kennung ist AppDesign vorbehalten');
        if (get(id)) throw new Error(`Eintrag ‚${id}‘ gibt es schon`);
        // Liegt unter der Kennung noch einer in ‚Zuletzt gelöscht‘, wird er zu diesem: Was hier nicht genannt ist, gilt als geleert
        const there = at(id)?.record, empty = { values: { ...there?.values, '': true }, at: { ...there?.at, '': changedAt(goneAt(id), now()) } };
        return keep(id, sign(changed(id, empty, { ...values.id === undefined ? defaultsOf(model.fields) : {}, ...values, id }) ?? empty));
      },
      update(target, run) {
        open(); const id = idOf(target), before = get(id) ? at(id) : known.has(target) ? { record: known.get(target), entry: target } : null;
        if (!before) throw new Error(`Eintrag ‚${id}‘ gibt es nicht`);
        const copy = structuredClone(before.entry); if (typeof run(copy)?.then === 'function') throw new TypeError('update: die Funktion darf nicht asynchron sein');
        const record = changed(id, before.record, copy); return record ? keep(id, sign(record)) : before.entry;
      },
      remove(target) {
        open(); const id = idOf(target), there = get(id) && at(id); if (!there) return;
        if (!useBin) { changes.set(id, { deleted: after(id, there) }); return; }
        const { values, at: times } = there.record; keep(id, { values: { ...values, '#deleted': { at: now(), on: device() } }, at: { ...times, '#deleted': after(id, there) } });
      },
      restore(target) {
        open(); const id = idOf(target), there = at(id); if (!there?.bin) return null;
        const { '#deleted': _, ...values } = there.record.values; return keep(id, sign({ values, at: { ...there.record.at, '#deleted': after(id, there) } }));
      },
      purge(target) { open(); const id = idOf(target), there = at(id); if (there?.record && !isOwn(id)) changes.set(id, { deleted: after(id, there) }); },
      get settings() { return settings(); },
      set(key, value) {
        open(); if (value !== undefined) checkSetting(key, value);
        const record = changed(SETTINGS_ID, at(SETTINGS_ID)?.record ?? {}, { ...settings(), [key]: value, id: SETTINGS_ID }); if (record) keep(SETTINGS_ID, record);
      },
      commit() {
        if (reading) throw new Error('Eine Ansicht darf beim Zeichnen nichts ändern');
        open(); ended = true; if (!changes.size) return;
        const ids = [...changes.keys()]; apply(Object.fromEntries([...changes].map(([id, c]) => [id, c.record ?? { deleted: c.deleted }]))); changes.clear();
        write(ids); emit('change', { ids, other: false });
      },
      abort() { ended = true; changes.clear(); },
    };
  }
  const single = run => { const t = transaction(), entry = run(t); t.commit(); return entry; };
  const get = id => { reading?.add(id); return live(id, state.get(id)); };
  const api = {
    get entries() { reading?.add(all); return list ??= Object.freeze([...state].map(([id, s]) => live(id, s)).filter(Boolean).sort(byId)); }, get,
    get recentlyDeleted() { reading?.add(all); return binned ??= Object.freeze([...state].filter(([, s]) => s.bin).map(([id, { entry, bin }]) => Object.freeze({ id, item: entry, at: bin.at, on: bin.on })).sort((a, b) => b.at - a.at || byId(a, b))); },
    add: values => { const { id } = single(t => t.add(values)); return get(id); }, update: (target, run) => { const entry = single(t => t.update(target, run)); return get(entry.id) ?? entry; }, remove: target => single(t => t.remove(target)), transaction,
    restore: target => single(t => t.restore(target)) && get(idOf(target)), purge: target => single(t => t.purge(target)),
    expire(isOver) {
      const over = [...state].filter(([, { bin }]) => bin && isOver(bin.at)).map(([id, { record }]) => [id, lastChange(record.at)]); if (!over.length) return;
      const own = state.get(EXPIRED_ID)?.record, ids = [...over.map(([id]) => id), EXPIRED_ID];
      apply({ ...Object.fromEntries(over.map(([id, at]) => [id, { deleted: at }])), [EXPIRED_ID]: { values: { ...own?.values, ...Object.fromEntries(over.map(([id]) => [id, true])) }, at: { ...own?.at, ...Object.fromEntries(over) } } });
      write(ids); emit('change', { ids, other: false });
    },
    async expireItems(isOver) {
      await idle(); if (unsaved().length) return;                                  // zuerst muss alles in der Datenbank stehen
      const less = [...state].map(([id, { record }]) => [id, withoutGoneItems(record, isOver)]).filter(([, record]) => record); if (!less.length) return;
      for (const [id, record] of less) { const found = state.get(id); found.record = record; known.set(found.entry, record); }   // für die App derselbe Eintrag
      await store.revise(less.map(([id]) => id), record => withoutGoneItems(record, isOver)); emit('write', { replaced: true });   // die anderen Fenster lesen neu, sonst schriebe eines die Felder wieder hinein
    },
    redraw() { for (const view of views) view.due = true; draw(); },
    state: () => ({ entries: Object.fromEntries([...state].map(([id, { record }]) => [id, record])), deleted: { ...deleted } }), get format() { return store.format; },
    async load(changes, { replace = false } = {}) {
      await idle(); const number = ++count; await store.load(changes, { replace });
      let ids; if (replace) {
        const of = Object.entries(changes); writes.clear(); lost.clear(); error = null;
        ids = assign({ entries: Object.fromEntries(of.filter(([, c]) => !c.deleted)), deleted: Object.fromEntries(of.filter(([, c]) => c.deleted).map(([id, c]) => [id, c.deleted])) });
      } else { ids = apply(changes); mark(Object.keys(changes), 'saved', number); }
      emit('write', replace ? { replaced: true } : { changes }); if (ids.length) emit('change', { ids, other: false });
      if (leftOver) write([]); else emit('save', {});                              // versucht, was noch offen ist, und räumt dessen Notizen weg
      if (replace) await api.refresh();                                            // mit dem, was inzwischen noch geändert wurde
    },
    get settings() { reading?.add(SETTINGS_ID); return settingsOf(state.get(SETTINGS_ID)); }, set: (key, value) => single(t => t.set(key, value)),
    async save() { if (unsaved().length && !running.size) write([]); await idle(); return !unsaved().length; },
    get unsaved() { return unsaved(); }, get error() { return error; }, get kept() { return !lost.size; }, get outdated() { return outdated; }, get unreadable() { return [...unreadable]; },
    view(run) { const view = { run, reads: new Set() }; views.add(view); drawView(view); return { draw: () => drawView(view), close: () => { views.delete(view); } }; },
    receive(changes) { count++; incoming.push({ changes }); draw(); },
    refresh: () => again ??= (async () => {
      await idle(); const number = count; try {
        const now = await store.readAll(), kept = now.unreadable.filter(id => state.has(id)).map(id => [id, state.get(id).record]);   // erst jetzt unlesbar geworden: Hier ist er noch ganz
        incoming.push({ all: { ...now, entries: { ...now.entries, ...Object.fromEntries(kept) } }, number });
      } catch (e) { noticeNewer(e); /* jetzt nicht lesbar: Es gilt weiter, was hier steht */ }
      again = null; draw();
    })(),
    draw, on(name, fn) { const s = listeners[name]; s?.add(fn); return () => { s?.delete(fn); }; },
  };
  return api;
}
