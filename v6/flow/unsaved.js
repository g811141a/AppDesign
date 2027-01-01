/* ---------- Aufgabe unsaved: ‚Noch nicht gespeichert‘ (Zentralkern-Architektur 6.6 und 6.9) ---------- */

// app.unsaved sagt, ob etwas offen ist, das nur zu sehen, aber nicht gespeichert ist. Der Hinweis bleibt, bis es gelungen ist, auch über einen Neustart. Gezeichnet wird hier nichts:
//   state              null: alles gespeichert · 'open': ‚Noch nicht gespeichert‘ zeigen · 'saving': ein neuer Versuch läuft
//   error              warum, z. B. QuotaExceededError (voll) oder VersionError (die App ist in einem anderen Fenster schon neuer)
//   kept               true: Die Änderung übersteht einen Neustart. false: Sie steht nur in diesem Fenster, es darf nicht geschlossen werden
//   retry() → true, false   ‚Erneut versuchen‘. Bei VersionError lädt es neu, denn nur so gelingt es noch, aber nie, wenn dabei etwas verloren ginge (reload in navigation.js)
//                      retry({ reload: false }) lädt nie neu, so versucht es die Uhr alle paar Minuten (schedule.js): Neu geladen wird nur auf Tipp (16.4)
//   backup(anchor)     ‚Backup erstellen‘, null ohne die Bean backup, dann fehlt die Schaltfläche
//   on('change', fn) → abmelden
flowTasks.push({
  id: 'unsaved',
  start({ app, container, description }) {
    const { data } = app, listeners = new Set(); let state = null, saving = null, mayReload = false;
    const look = () => {
      const now = !data.unsaved.length ? null : saving ? 'saving' : 'open'; if (now === state) return;
      state = now; for (const fn of [...listeners]) try { fn(); } catch (e) { reportFrom('unsaved')(e); }
    };
    const keptNow = () => data.error?.kept !== false;                              // ohne Angabe lag es schon beim Start als Notiz da
    data.on('error', look); data.on('save', look); look();
    return {
      get state() { return state; }, get error() { return state && data.error; }, get kept() { return !state || keptNow(); },
      retry: ({ reload = true } = {}) => { mayReload ||= reload; return saving ??= (async () => {
        const run = data.save(); queueMicrotask(look); const done = await run;
        if (!done && mayReload && data.error?.name === 'VersionError' && keptNow()) await app.navigation?.reload();
        return done;
      })().finally(() => { saving = null; mayReload = false; look(); }); },
      backup: description.uses.includes('backup') ? anchor => container.get('backup').create(anchor) : null,
      on(name, fn) { if (name !== 'change') return () => {}; listeners.add(fn); return () => { listeners.delete(fn); }; },
    };
  },
});
