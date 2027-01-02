/* ---------- Was das Fehlerprotokoll hört (Zentralkern-Architektur 6.6 und 16.2) ---------- */

// openRecording(description, { tasks, own }) → { journal, trail }, gleich zu Beginn, noch bevor die Beschreibung geprüft ist: Auch eine falsche und ein gescheiterter Start stehen dann im Protokoll.
// Ohne brauchbare Kennung gibt es keines, es wüsste ja niemand, wem es gehört. Gehört wird bis zum Schließen der Seite, auch nach stop(): Dass der Start gescheitert ist, erfährt das Fenster erst danach.
// Am Fenster kommen an: Fehler im Code der App, eine falsche Beschreibung, ein gescheiterter Start, Fehler aus Aufgaben der Uhr und was der Ablauf mit reportError meldet.
// blame(error, id) merkt sich, wo ein Fehler herkommt, Bean, Aufgabe oder Befehl. Die innerste Stelle gilt. reportFrom(id) → Funktion, die ihn so meldet
const recordings = new Map(), blamed = new WeakMap(), canBlame = error => error !== null && ['object', 'function'].includes(typeof error);
const blame = (error, id) => { if (canBlame(error) && !blamed.has(error)) blamed.set(error, id); return error; }, reportFrom = id => error => reportError(blame(error, id));
// Was ein Schritt nennen darf: diese Wörter, Beans, Aufgaben, und aus der Beschreibung die Namen der Einträge und Befehle
const STEP_ACTIONS = ['start', 'ready', 'stop', 'run', 'change', 'receive', 'settings', 'show', 'hide', 'day', 'open', 'close', 'alert', 'popover', 'sheet', 'menu', 'submenu', 'activity', 'back', 'link', 'reload'];
function namesOf({ model, commands }, tasks, own) {
  return new Set([...STEP_ACTIONS, ...Object.keys(BRIEFS), ...own.map(b => b.id), ...tasks.map(t => t.id), model?.entry, model?.items?.entry, `${model?.entry}.delete`, `${model?.items?.entry}.delete`, ...(Array.isArray(commands) ? commands : []).map(c => c?.id)].filter(isFileName));
}
function hear(event) {
  if (isHarmless(event)) return;
  const error = event.type === 'error' ? event.error : event.reason; for (const { journal } of recordings.values()) journal.add(error, { bean: canBlame(error) ? blamed.get(error) : '', event });
}
function openRecording(description, { tasks, own }) {
  if (typeof description?.id !== 'string' || !APP_ID.test(description.id)) return null;
  if (!recordings.size) { addEventListener('error', hear); addEventListener('unhandledrejection', hear); }
  const { id, version } = description, names = namesOf(description, tasks, own), trail = createTrail({ names }), recording = { trail, journal: createJournal({ storage: storagePort, app: id, version, names, steps: trail.read }) };
  recordings.set(id, recording); return recording;
}

// app.journal: read(), count und on('repeat', fn) wie in journal.js. Dazu kommt, was kein Fenster erfährt: Fehler beim Speichern und Befehle, die etwas Falsches hinterlassen hätten.
// Und die Schritte: welcher Befehl, welche Art Eintrag sich geändert hat, hier oder in einem anderen Fenster, welche Fenster und Menüs offen sind, ein neuer Tag, App verlassen und zurück
const journalStop = new WeakMap();
flowTasks.push({
  id: 'journal',
  start(flow) {
    const { app: { data, commands, clock }, journal, trail, description: { model } } = flow; let open = [];
    const failed = error => journal.add(error, { bean: 'data' }); if (data.error) failed(data.error);
    const moved = () => trail.add(document.hidden ? 'hide' : 'show'), layers = ({ stack }) => { if (stack.length > open.length) trail.add('open', stack.at(-1)); else if (stack.length < open.length) trail.add('close', open.at(-1)); open = stack; };
    document.addEventListener('visibilitychange', moved);
    const ends = [data.on('error', ({ error }) => failed(error)), data.on('change', ({ ids, other }) => { for (const what of new Set(ids.map(id => id.startsWith('#') ? 'settings' : model.entry))) trail.add(other ? 'receive' : 'change', what); }),
      commands.on('end', ({ id, outcome, error }) => { if (outcome === 'failed') journal.add(error, { bean: id }); }), clock.onDayChange(() => trail.add('day')).stop, BRIEFS.presentation ? presentation.on('change', layers) : () => {}, () => document.removeEventListener('visibilitychange', moved)];
    journalStop.set(flow, () => ends.forEach(end => end())); return { read: journal.read, get count() { return journal.count; }, on: journal.on };
  },
  stop(flow) { journalStop.get(flow)?.(); journalStop.delete(flow); },
});
