// Anschluss update ohne Browser, nur für Prüfungen. Das Gerät spielt die Prüfung: worker (gibt es einen Service Worker?), asked (was gefragt wurde), say(version) (seine Antwort), takeOver() (ein neuer übernimmt), failure (Fehler beim Nachsehen), reloads
export function create() {
  const listeners = new Set(), ask = () => { if (port.worker) port.asked.push('Version?'); };
  const port = {
    worker: true, asked: [], failure: null, reloads: 0,
    say(version) { for (const fn of [...listeners]) fn(version); }, takeOver() { if (listeners.size) ask(); },
    async register() { return 'unavailable'; },
    onVersion(fn) { listeners.add(fn); ask(); return () => { listeners.delete(fn); }; },
    async check() { ask(); if (port.failure) throw port.failure; if (port.worker) port.asked.push('nachsehen'); },
    reload() { port.reloads++; },
  };
  return port;
}
