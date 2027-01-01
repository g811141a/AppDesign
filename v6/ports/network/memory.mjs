// Anschluss network ohne Browser, nur für Prüfungen. Das Gerät spielt die Prüfung: worker (gibt es einen Service Worker?), onLine, lose() und gain() (Netz weg, Netz da), asked (Fragen an ihn), say(state, id) (seine Antwort)
export function create() {
  const listeners = new Set(), tell = state => { for (const fn of [...listeners]) fn(state); };
  let seq = 0, blockedSeq = 0; const ask = what => { if (port.worker) port.asked.push({ what, id: ++seq }); };
  const port = {
    worker: false, onLine: true, asked: [],
    lose() { blockedSeq = seq; tell('offline'); }, gain() { if (port.worker) ask('check'); else tell('online'); }, say(state, id) { if (!id || id > blockedSeq) tell(state); },
    files: {}, async readJson(address) {
      if (!port.onLine || port.files[address] === undefined) throw new DOMException(address, 'NetworkError');
      try { return JSON.parse(port.files[address]); } catch { throw new DOMException(address, 'NotReadableError'); }
    },
    offlineNow: () => !port.onLine, recall() { ask('recall'); }, check() { ask('check'); }, onStatus(fn) { listeners.add(fn); return () => { listeners.delete(fn); }; },
  };
  return port;
}
