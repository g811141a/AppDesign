/* ---------- Aufgaben recentlyDeleted und backup: verbinden beide Beans mit den Daten (Zentralkern-Architektur 11.3 bis 11.6) ---------- */

// recentlydeleted bekommt als data, was in flow.app.data liegt. Die Frist ist ihre Einstellung days. Was abgelaufen ist, räumt der Ablauf weg: beim Start und danach die Uhr (schedule.js)
// app.recentlyDeleted: expire() prüft die Frist, aber nur, soweit der Uhr zu trauen ist (usedays.js). Bis es weggeräumt ist, zeigt die Bean Abgelaufenes trotzdem nicht
const recentlyDeletedLeftNow = flow => { const days = flow.settings.get('recentlydeleted.days'); return at => days > 0 ? recentlyDeletedLeft(at, days) : Infinity; };   // ohne brauchbare Frist bleibt alles liegen
flowTasks.push({
  id: 'recentlyDeleted',
  settings: flow => ({ recentlydeleted: { list: backupList(flow), data: {
    get items() { return flow.app.data.recentlyDeleted; }, remove: entry => { flow.app.data.remove(entry); }, restore: id => flow.app.data.restore(id),
    purge(ids) { const t = flow.app.data.transaction(); ids.forEach(id => t.purge(id)); t.commit(); },
  } } }),
  start(flow) {
    if (!flow.description.uses.includes('recentlydeleted')) return undefined;
    const expire = () => flow.app.data.expire(flow.useDays.isOver(flow.settings.get('recentlydeleted.days'))); expire(); return { expire };
  },
});

// app.backup ist die Bean backup. Sie bekommt hier app, sync, list und storage. Die Datei schreibt und liest backupfile.js, geladen wird ganz oder gar nicht (load in data.js)
// Was nur dieses Gerät betrifft, steht nicht in der Datei: letztes Backup, Darstellung und Glas bleiben beim Laden, wie sie sind
const backupList = flow => flow.settings.get('backup.list') ?? 'entries';   // Name der Liste in der Datei. Er bleibt für immer, denn so steht er in jedem Backup
flowTasks.push({
  id: 'backup',
  settings(flow) {
    const { description } = flow, { model } = description, list = backupList(flow), data = () => flow.app.data, options = () => ({ app: description.id, format: data().format, list });
    const names = new Map(), learn = (id, item) => { if (filled(item?.title)) names.set(id, String(item.title)); };   // wie ein Untereintrag im Bericht heißt
    const learnHere = () => { for (const e of data().entries) for (const item of e.items ?? []) learn(item.id, item); };   // ist er in der Datei unlesbar, steht sein Name nur noch hier
    const fields = { ...Object.fromEntries(Object.keys(model.fields).map(f => [f, `${model.entry}.${f}`])), ...Object.fromEntries(Object.keys(model.items?.fields ?? {}).map(f => [`items.${f}`, `${model.items.entry}.${f}`])) };
    // flow.text ersetzt erst eine spätere Aufgabe, deshalb fragt jeder Zugriff neu. Einzahl, Mehrzahl und die Mehrzahl nach ‚mit‘
    const labels = Object.defineProperties({ '#': 'Reihenfolge' }, Object.fromEntries(Object.entries(fields).map(([name, key]) => [name, { enumerable: true, get: () => flow.text(key) }])));
    const nounsOf = key => Object.defineProperties([], Object.fromEntries(['one', 'other', 'dative'].map((form, i) => [i, { enumerable: true, get: () => flow.text(key, { form }) }]))), nouns = nounsOf(model.entry), subNouns = model.items ? nounsOf(model.items.entry) : [];
    const base = syncPort.create({ list, sub: 'items', nouns, labels, recentlyDeleted: 'recentlyDeleted', app: document.title }), check = moreChecks(description.id, model, list);
    const engine = { ...base, config: { ...base.config, subNouns, more(file, wrong, latest) { learnHere(); for (const row of file[list]) for (const [id, item] of Object.entries(row?.items ?? {})) learn(id, item); return check(file, wrong, latest); } },
      merge(_, { state }) { learnHere(); const steps = [], { changes, stats } = mergeBackup(data().state(), state, { left: recentlyDeletedLeftNow(flow), now: Date.now, hasItems: Boolean(model.items), steps }); return { data: { changes, steps }, stats }; } };   // gerechnet wird erst in replace, mit Anzeige

    // Die Einstellungen dieses Geräts hält die Bean storage. Fehlt sie, steht dasselbe an derselben Stelle
    const key = `${description.id}.device`, own = { settings: {} }; if (!description.uses.includes('storage')) try { own.settings = JSON.parse(storagePort.readNow(key))?.settings ?? {}; } catch { /* unlesbar oder gesperrt: noch kein Backup */ }
    const device = { get data() { return pageStorage()?.data ?? own; }, save: () => { if (pageStorage()) return pageStorage().save({ quiet: true }); try { storagePort.writeNow(key, JSON.stringify(own)); return true; } catch { return false; } } };
    let file = null, from = null; const fileNow = () => { const { entries } = data(); if (from !== entries || !file) { file = toBackup(data().state(), options()); from = entries; } return file; };
    const newerText = () => `Auf diesem ${deviceName()} ist schon eine neuere Fassung der App. Lade die App neu und versuch es noch einmal.`;
    // Wie viel noch kommt, weiß man bei den Einträgen. Das Schreiben geschieht in einem Zug
    const loading = (steps, options) => flow.app.progress.run(steps, { title: 'Backup wird geladen', done: 'Backup geladen', unit: nouns[steps.length === 1 ? 0 : 2], retries: 0, ...options });
    const storage = {
      // So kennt ihn die Bean: die Liste, ‚Zuletzt gelöscht‘ und Vermerke wie in der Datei, aber die Einstellungen dieses Geräts
      get data() { return { ...fileNow(), settings: device.data.settings }; }, save: () => device.save(), contents: () => toBackup(data().state(), { ...options(), unreadable: data().unreadable }),
      // null: abgebrochen
      async prepare(read, { sourceItem }) {
        let state; const steps = []; try { state = raiseBackup(fromBackup(read, options()), read.format, data().format, model, { steps }); if (!await loading(steps, { sourceItem, done: '' })) return null; } catch (e) {
          if (e.name === 'VersionError') throw Object.assign(e, { userText: newerText() });
          reportFrom('backup')(e); throw new Error('');                                // ein Fehler im Programm der App, dem Benutzer sagt der Text nichts
        }
        return { ...toBackup(state, options()), state, incomplete: Array.isArray(read.unreadable) };   // dort steht, was beim Sichern nicht lesbar war (backupfile.js)
      },
      async replace({ state, changes = allChanges(state), steps = [] }, { overwrite, sourceItem }) {
        try { return await loading(steps, { sourceItem, last: () => data().load(changes, { replace: overwrite }) }); } catch (e) {
          // Ein anderes Fenster hat inzwischen angehoben: wie in prepare, und kein Fehler im Programm
          const newer = e.name === 'VersionError', full = e.name === 'QuotaExceededError'; if (!full && !newer) reportFrom('backup')(e);
          await presentation.present('alert', newer ? { title: 'Backup laden', message: `⚠️ ${newerText()}` }
            : { title: 'Nicht gespeichert', message: `${full ? 'Das Backup passt nicht in den Speicher.' : 'Das Backup ließ sich nicht speichern.'} Deine bisherigen Daten sind unverändert.` }).result; return false;
        }
      },
    };
    return { backup: { app: document.title, list, storage, sync: { ...engine, ...syncViews(engine, { subLabel: id => names.get(id) ?? id }) } } };
  },
  start: flow => flow.description.uses.includes('backup') ? flow.container.get('backup') : undefined,
});
