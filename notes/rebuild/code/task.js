// Längerer Vorgang: Fortschritt, Abbrechen und Wiederholen. Jeder Schritt darf mehrfach laufen, ohne doppelt zu wirken
async function runTask(steps, { signal, onProgress = () => {}, retries = 2, pause = n => new Promise(r => setTimeout(r, 1000 * 2 ** n)) } = {}) {
  for (const [i, step] of steps.entries()) {
    for (let attempt = 0; ; attempt++) {
      signal?.throwIfAborted();
      try { await step(signal); break; }
      catch (error) { if (signal?.aborted || attempt >= retries) throw error; await pause(attempt); }
    }
    onProgress({ done: i + 1, all: steps.length });
  }
}
