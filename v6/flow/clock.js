/* ---------- Eine Uhr für alles Zeitgesteuerte (Zentralkern-Architektur 6.1 und 16.4) ---------- */

// Nur sie stellt einen Zeitgeber, und immer nur einen. createClock() → steht, bis start() gerufen ist:
//   repeat(run, every) → { run(), stop() }   ruft run alle every Millisekunden. run() am Ergebnis: jetzt gleich, danach beginnt der Abstand neu. Gibt run ein Promise zurück, zählt der Abstand
//                                            ab dessen Ende, vorher läuft die Aufgabe kein zweites Mal
//   onDayChange(run) → { run(), stop() }     ein neuer Kalendertag oder eine andere Zeitzone, auch rückwärts. Kommt das, während run noch läuft, läuft es danach noch einmal
//   start() · stop()                         danach steht sie, und alle Aufgaben sind abgemeldet
// Im Hintergrund steht sie. Nach der Rückkehr läuft jede Aufgabe, die inzwischen dran war, einmal. Ein Fehler in einer Aufgabe hält weder sie noch die anderen auf.
// Gemessen wird doppelt: an der Zeit seit dem Laden, die niemand verstellen kann, und an der Uhr des Geräts, die auch weitergeht, wenn das Gerät schläft. Geht die Uhr zurück, steht also nichts still,
// und geht sie vor, läuft jede Aufgabe höchstens einmal zu früh
const CLOCK_LOOKS = 60000;   // spätestens dann sieht sie nach, ob jemand die Uhr oder die Zeitzone verstellt hat
function createClock({ page = document, elapsed = () => performance.now(), time = Date.now, today = calendar.today, zone = () => new Intl.DateTimeFormat().resolvedOptions().timeZone,
  setTimer = (go, ms) => setTimeout(go, ms), clearTimer = id => clearTimeout(id), report = console.error } = {}) {
  const jobs = new Set(), daily = new Set(), view = page.defaultView; let timer = null, on = false, key = null;
  const now = () => [elapsed(), time()], keyNow = () => `${today()} ${zone()}`;
  const left = ({ every, from }) => Math.min(...now().map((t, i) => every - (t - from[i])));
  function start(job) {
    if (job.busy) { job.again = job.daily; return; }
    const end = () => { job.busy = false; job.from = now(); if (job.again && on) { job.again = false; start(job); } arm(); }; let result = null;
    job.busy = true; try { result = job.run(); } catch (e) { report(e); }
    if (typeof result?.then === 'function') result.then(null, report).then(end); else end();
  }
  const wait = ms => { clearTimer(timer); timer = on && !page.hidden ? setTimer(tick, ms) : null; };
  function arm() {
    const n = new Date(time()), midnight = new Date(n.getFullYear(), n.getMonth(), n.getDate() + 1) - n;
    wait(Math.max(0, Math.ceil(Math.min(CLOCK_LOOKS, midnight, ...[...jobs].filter(j => !j.busy).map(left)))));
  }
  function tick() {
    const next = keyNow(); if (next !== key) { key = next; for (const job of [...daily]) if (daily.has(job)) start(job); }
    for (const job of [...jobs]) if (jobs.has(job) && !job.busy && left(job) <= 0) start(job);
    arm();
  }
  // Erst nach allen anderen Hörern: Hat eine Bean bei der Rückkehr schon selbst nachgesehen, ist ihre Aufgabe nicht mehr dran
  const back = () => wait(0), events = [[page, 'visibilitychange'], [view, 'pageshow']];
  const add = (set, job) => { set.add(job); arm(); return { run: () => start(job), stop: () => { set.delete(job); job.again = false; } }; };
  return {
    repeat: (run, every) => add(jobs, { run, every: Math.max(1, every || 0), from: now() }),
    onDayChange: run => add(daily, { run, daily: true }),
    start() { on = true; key = keyNow(); for (const job of jobs) job.from = now(); for (const [target, name] of events) target.addEventListener(name, back); arm(); },
    stop() { on = false; wait(0); jobs.clear(); daily.clear(); for (const [target, name] of events) target.removeEventListener(name, back); },
  };
}
