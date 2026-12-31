/* ---------- Anschluss storage: Speicher des Geräts (Zentralkern-Architektur 10 und 11.2, Umsetzungsplan Schritt 2.3) ---------- */

// Vertrag, geprüft in test.mjs für diese Fassung und memory.mjs:
//   read(key) → Text oder null · write(key, text) schreibt sofort, noch vor dem Ergebnis: Beim Verlassen der App geht nichts verloren
//   persist() → bittet das Gerät um dauerhaften Speicher, true: gewährt
//   openStore(app) → Datenbank der App (store.js). In 2.3 benutzt sie noch keine Bean, umgestellt wird in 2.4
//   Fehler: QuotaExceededError (voll, der alte Text bleibt), NotAllowedError (Speicher gesperrt), alles andere unverändert
const storagePort = (() => {
  const attempt = work => { try { return work(); } catch (e) { throw e?.name === 'SecurityError' ? portError('NotAllowedError', e.message) : e; } };
  // Sofort, ohne Promise: nur für das Lesen beim Start und für save() → true oder false. Schritt 2.4 löst beide ab
  const readNow = key => attempt(() => localStorage.getItem(key)), writeNow = (key, text) => attempt(() => { localStorage.setItem(key, text); });
  return {
    read: async key => readNow(key), write: async (key, text) => writeNow(key, text), readNow, writeNow,
    persist: async () => Boolean(navigator.storage?.persist && (await navigator.storage.persisted() || await navigator.storage.persist())),
    openStore: app => createStore(app),
  };
})();
