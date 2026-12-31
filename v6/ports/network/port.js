/* ---------- Anschluss network: ist Netz da? (R-1.5, Zentralkern-Architektur 10) ---------- */

// Zwei Quellen: Das Gerät meldet den Wechsel selbst (offline, online), und der Service Worker der App merkt, wenn das Netz da ist, aber hängt.
// networkPort.onStatus(fn) → abmelden – fn bekommt 'online' oder 'offline' bei jeder Meldung, auch wenn sich nichts geändert hat
// networkPort.recall()     fragt den Service Worker, was er zuletzt vom Netz wusste (beim Start: kam die App aus dem Speicher?)
// networkPort.check()      lässt ihn das Netz jetzt prüfen. Beide Antworten kommen über onStatus. Ohne Service Worker kommt keine
// networkPort.offlineNow() true, wenn das Gerät schon sicher weiß, dass kein Netz da ist. Sofortige Fassung für den Start, Schritt 2.4 löst sie ab
const networkPort = (() => {
  // Jede Frage hat eine laufende Nummer. Antworten auf Fragen von vor einer Meldung ‚offline‘ des Geräts gelten nicht (schnelles Hin und Her, seit 4.15.1)
  let seq = 0, blockedSeq = 0;
  const worker = () => navigator.serviceWorker?.controller, ask = what => { worker()?.postMessage({ netz: what, id: ++seq }); };
  const listeners = new Set(), tell = status => listeners.forEach(fn => fn(status));
  navigator.serviceWorker?.addEventListener('message', ({ data }) => {
    if (!data || !('netz' in data) || (data.id && data.id <= blockedSeq)) return;
    if (data.netz === 'aus') tell('offline'); else if (data.netz === 'an') tell('online');
  });
  navigator.serviceWorker?.startMessages?.();
  window.addEventListener('offline', () => { blockedSeq = seq; tell('offline'); });
  // ‚online‘ heißt nur, dass eine Verbindung da ist. Ob sie trägt, prüft der Service Worker
  window.addEventListener('online', () => { if (worker()) ask('pruefe'); else tell('online'); });
  return {
    offlineNow() { return navigator.onLine === false; },
    recall() { ask('?'); },
    check() { ask('pruefe'); },
    onStatus(fn) { listeners.add(fn); return () => { listeners.delete(fn); }; },
  };
})();
