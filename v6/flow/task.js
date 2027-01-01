/* ---------- Längere Vorgänge: Fortschritt, Abbrechen und Wiederholen (Zentralkern-Architektur 6.8) ---------- */

// await runTask([schritt, …], { signal, onProgress, retries, pause }) → nichts, wenn alle Schritte fertig sind. Sonst wirft es:
//   den Fehler des Schritts, wenn er auch nach retries Wiederholungen nicht gelingt. Was davor fertig wurde, bleibt
//   signal.reason (AbortError), sobald abgebrochen ist. Der laufende Schritt wird noch fertig, außer er beendet sich selbst: Er bekommt signal. Auch das Warten vor einer Wiederholung endet sofort.
//                 War es schon der letzte Schritt, ist alles erledigt und nichts abgebrochen
// Jeder Schritt muss zweimal laufen dürfen und danach dasselbe Ergebnis haben wie einmal.
//   onProgress({ done, all })   nach jedem fertigen Schritt, für ‚12 von 40‘. Ein Fehler darin hält den Vorgang nicht auf
//   pause(n)                    wartet vor der Wiederholung n + 1, sonst 1, 2, 4 … Sekunden
async function runTask(steps, { signal, onProgress = () => {}, retries = 2, pause = n => new Promise(r => setTimeout(r, 1000 * 2 ** n)), report = console.error } = {}) {
  const orAborted = wait => signal ? new Promise((done, failed) => {
    const end = () => failed(signal.reason); signal.addEventListener('abort', end);
    wait.then(done, failed).finally(() => signal.removeEventListener('abort', end));
  }) : wait;
  for (const [i, step] of steps.entries()) {
    for (let attempt = 0; ; attempt++) {
      signal?.throwIfAborted();
      try { await step(signal); break; } catch (error) { signal?.throwIfAborted(); if (attempt >= retries) throw error; await orAborted(pause(attempt)); }
    }
    try { onProgress({ done: i + 1, all: steps.length }); } catch (e) { report(e); }
  }
}
