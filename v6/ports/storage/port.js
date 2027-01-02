/* ---------- Anschluss storage: Speicher des Geräts (Zentralkern-Architektur 10 und 11.2, Umsetzungsplan Schritt 2.3) ---------- */

// Vertrag, geprüft in test.mjs für diese Fassung und memory.mjs:
//   read(key) → Text oder null · write(key, text) schreibt sofort, noch vor dem Ergebnis: Beim Verlassen der App geht nichts verloren
//   keysNow(Anfang) → alle Schlüssel, die so beginnen · removeNow(key) löscht sofort. Für das Fehlerprotokoll (flow/journal.js), denn dort schreibt jedes Fenster unter eigenen Schlüsseln
//   sessionReadNow(key), sessionWriteNow(key, text), sessionRemoveNow(key)  dasselbe nur für dieses Fenster. Es übersteht das Neuladen, nicht das Schließen (flow/place.js)
//   usage() → { usage, quota } in Bytes oder null, wenn der Browser es nicht sagt. Gezählt wird alles unter dieser Adresse, auch andere Apps (16.1)
//   offlineReady() → true, wenn die Seite selbst für den Betrieb ohne Netz abgelegt ist
//   persisted() → true, wenn der Browser die Daten nicht von selbst löscht ·
//   persist() → bittet das Gerät um dauerhaften Speicher, true: gewährt
//   openStore(app, { format, raise }) → Datenbank der App (store.js). Sie benutzt nur der Ablauf (flow/data.js), die Bean storage bleibt bei localStorage
//   Fehler: QuotaExceededError (voll, der alte Text bleibt), NotAllowedError (Speicher gesperrt), alles andere unverändert
const storagePort = (() => {
  const attempt = work => { try { return work(); } catch (e) { throw e?.name === 'SecurityError' ? portError('NotAllowedError', e.message) : e; } };
  // Sofort, ohne Promise: nur für das Lesen beim Start und für save() → true oder false
  const readNow = key => attempt(() => localStorage.getItem(key)), writeNow = (key, text) => attempt(() => { localStorage.setItem(key, text); });
  return {
    keysNow: prefix => attempt(() => Object.keys(localStorage).filter(key => key.startsWith(prefix))), removeNow: key => attempt(() => { localStorage.removeItem(key); }),
    sessionReadNow: key => attempt(() => sessionStorage.getItem(key)), sessionWriteNow: (key, text) => attempt(() => { sessionStorage.setItem(key, text); }), sessionRemoveNow: key => attempt(() => { sessionStorage.removeItem(key); }),
    usage: async () => { const now = await navigator.storage?.estimate?.(); return Number.isFinite(now?.usage) ? { usage: now.usage, quota: now.quota ?? null } : null; },
    offlineReady: async () => Boolean(globalThis.caches && (await caches.match('./') ?? await caches.match('index.html'))),
    read: async key => readNow(key), write: async (key, text) => writeNow(key, text), readNow, writeNow,
    persisted: async () => Boolean(await navigator.storage?.persisted?.()),
    persist: async () => Boolean(navigator.storage?.persist && (await navigator.storage.persisted() || await navigator.storage.persist())),
    openStore: (app, options) => createStore(app, options),
  };
})();
