/* ---------- Aufgabe clock: was zu einer bestimmten Zeit geschieht (Zentralkern-Architektur 6.1, 6.6, 11.6, 16.3 und 16.4) ---------- */

// app.clock: repeat(run, every) und onDayChange(run) wie in clock.js, für alle späteren Aufgaben und die App.
// Die Beans autosave, application und pathmonitor stellen im Ablauf keinen eigenen Zeitgeber, sie bekommen repeat von hier. Dazu kommt:
//   beim Start und bei jedem Tageswechsel   wegräumen, was lange genug gelöscht ist, und die Kopie vor dem letzten Anheben
//   Tageswechsel                            alle Ansichten neu zeichnen: ‚heute‘, Fristen und die Erinnerung ans Backup stellen sich um
//   alle 3 Minuten                          noch ein Versuch, solange etwas nicht gespeichert ist
const RETRY_EVERY = 180000, flowClocks = new WeakMap();
flowTasks.push({
  id: 'clock',
  settings(flow) { const clock = createClock({ report: reportFrom('clock') }), { repeat } = clock; flowClocks.set(flow, clock); return { autosave: { repeat } }; },
  start(flow) {
    const clock = flowClocks.get(flow), { repeat, onDayChange } = clock, { app: { data, recentlyDeleted, unsaved }, container, description, settings, useDays } = flow;
    onDayChange(data.redraw);                                                       // zuerst und für sich: Das Zeichnen wartet nie auf die Datenbank
    // Auch eine App ohne ‚Zuletzt gelöscht‘ hat gelöschte Untereinträge. Fehlt die Bean im Paket, gilt ihre Vorgabe
    const steps = [() => data.expireItems(useDays.isOver(settings.get('recentlydeleted.days') ?? 30)), useDays.forgetPrevious], tidy = async () => { for (const step of steps) await step().catch(reportFrom('clock')); };
    onDayChange(async () => { await useDays.note(); recentlyDeleted?.expire(); await tidy(); });
    repeat(() => unsaved.state && unsaved.retry({ reload: false }), RETRY_EVERY);
    // pathmonitor entsteht schon beim Laden und hatte bis jetzt einen eigenen Zeitgeber, application mit dem Container
    if (BRIEFS.pathmonitor) ownTimers.get(pathmonitor)(repeat);
    if (description.uses.includes('application')) ownTimers.get(container.get('application'))?.(repeat);
    clock.start(); tidy(); return { repeat, onDayChange };
  },
  stop(flow) { flowClocks.get(flow).stop(); },
});
