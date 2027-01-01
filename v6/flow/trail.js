/* ---------- Die letzten Schritte vor einem Fehler (Zentralkern-Architektur 16.2) ---------- */

// Nur im Arbeitsspeicher, erst ein Fehler schreibt sie mit ins Protokoll (journal.js). Ein Schritt nennt nur Namen aus dem Code, z. B. ‚open trip‘.
// Alles andere ist ein Fehler im Programm, damit nie ein Inhalt hineingerät. Die Meldung nennt ihn deshalb auch nicht
// createTrail({ names, limit, elapsed }) → { add(was, woran), read() → ['12.3 s open trip', …] }. names: Set aller erlaubten Namen, elapsed(): Millisekunden seit dem Laden, unabhängig von der Uhr
function createTrail({ names, limit = 20, elapsed = () => performance.now() }) {
  const steps = [];
  return {
    add(action, target = '') {
      if (!names.has(action) || target !== '' && !names.has(target)) throw new Error('trail: Schritt mit unbekanntem Namen');
      steps.push(`${(elapsed() / 1000).toFixed(1)} s ${action} ${target}`.trim()); if (steps.length > limit) steps.shift();
    },
    read: () => [...steps],
  };
}
