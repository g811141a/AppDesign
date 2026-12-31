/* ---------- Zusammenführen (Zentralkern-Architektur 11.3) ---------- */

// Zwei Stände eines Eintrags Feld für Feld zusammenführen. Jeder Stand: { values, at } mit dem Zeitpunkt je Feld
// Mit base (letzter gemeinsamer Stand, kennt nur der Server) fällt ein Konflikt auf, ohne base gilt die neuere Änderung
function merge(mine, theirs, base) {
  const sorted = (_, v) => v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.keys(v).sort().map(k => [k, v[k]])) : v;
  const text = v => v === undefined || v === null || v.length === 0 ? '' : JSON.stringify(v, sorted);   // Reihenfolge der Schlüssel zählt nicht
  const same = (a, b) => JSON.stringify(a, sorted) === JSON.stringify(b, sorted), values = {}, at = {}, conflicts = [];
  for (const field of new Set([...Object.keys(mine.values), ...Object.keys(theirs.values)])) {
    const time = side => side.at[field] ?? 0, changed = side => !base || !same(side.values[field], base.values[field]);
    let from = time(theirs) > time(mine) || !(field in mine.values) ? theirs : mine;
    // gleicher Zeitpunkt: feste Regel, damit beide Geräte denselben Wert wählen, ein ausgefüllter gilt vor einem leeren
    if (time(mine) && time(mine) === time(theirs) && text(theirs.values[field]) > text(mine.values[field])) from = theirs;
    if (base && changed(mine) !== changed(theirs)) from = changed(mine) ? mine : theirs;
    else if (base && changed(mine) && !same(mine.values[field], theirs.values[field])) conflicts.push(field);   // hier entscheidet der Benutzer
    values[field] = from.values[field]; at[field] = time(from);
  }
  return { values, at, conflicts };
}

