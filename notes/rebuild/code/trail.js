// Die letzten Schritte, nur im Arbeitsspeicher. Erst ein Fehler schreibt sie mit ins Protokoll (16.2)
// Ein Schritt nennt nur Namen aus dem Code, z. B. ‚open trip‘. Werte lehnt add ab, damit nie ein Inhalt hineingerät
function createTrail({ names, limit = 20, now = Date.now }) {
  const steps = [], begin = now();
  const add = (action, target = '') => {
    for (const name of [action, target]) if (name && !names.has(name)) throw new Error('trail: Schritt mit unbekanntem Namen');
    steps.push(`${((now() - begin) / 1000).toFixed(1)} s ${action} ${target}`.trim());
    if (steps.length > limit) steps.shift();                                       // die ältesten fallen weg
  };
  return { add, read: () => [...steps] };
}
