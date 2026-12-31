/* ---------- Anschluss update: neue Version der App (R-1.5, R-10.10, APD-195, Zentralkern-Architektur 10) ---------- */

// Der Service Worker der App lädt eine neue Version selbst, übernimmt die Seite und nennt auf Nachfrage seine Version (Bean serviceworker).
// updatePort.register(script) → 'registered' oder 'unavailable' (ohne https oder ohne Service Worker)
// updatePort.onVersion(fn)    → abmelden – fragt gleich und nach jeder Übernahme, fn bekommt die Version, die der Service Worker nennt
// updatePort.check()          fragt noch einmal und lässt den Browser nach einer neuen Fassung des Service Workers sehen
// updatePort.reload()         lädt die Seite neu
// Fehler von register und check: NetworkError (Skript nicht erreichbar oder fehlerhaft), NotAllowedError (vom Browser gesperrt)
const updatePort = (() => {
  const supported = 'serviceWorker' in navigator, ask = () => { if (supported) navigator.serviceWorker.controller?.postMessage({ version: '?' }); };
  const NAMES = { TypeError: 'NetworkError', SecurityError: 'NotAllowedError' }, named = e => NAMES[e.name] ? portError(NAMES[e.name], e.message) : e;
  return {
    async register(script) {
      if (!supported || location.protocol !== 'https:') return 'unavailable';
      try { await navigator.serviceWorker.register(script, { updateViaCache: 'none' }); return 'registered'; } catch (e) { throw named(e); }
    },
    onVersion(fn) {
      if (!supported) return () => {};
      const events = new AbortController(), { signal } = events;
      navigator.serviceWorker.addEventListener('message', ({ data }) => { if (typeof data?.version === 'string') fn(data.version); }, { signal });
      navigator.serviceWorker.addEventListener('controllerchange', () => ask(), { signal });
      navigator.serviceWorker.startMessages?.();
      ask();
      return () => events.abort();
    },
    async check() {
      ask();
      if (!supported) return;
      try { const registration = await navigator.serviceWorker.getRegistration(); await registration?.update(); } catch (e) { throw named(e); }
    },
    reload() { location.reload(); },
  };
})();
