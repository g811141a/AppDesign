// Zwei Stände eines Eintrags Feld für Feld zusammenführen. Jeder Stand: { values, at } mit dem Zeitpunkt je Feld
// Mit base (letzter gemeinsamer Stand, kennt nur der Server) fällt ein Konflikt auf, ohne base gilt die neuere Änderung
function merge(mine, theirs, base) {
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b), values = {}, at = {}, conflicts = [];
  for (const field of new Set([...Object.keys(mine.values), ...Object.keys(theirs.values)])) {
    const time = side => side.at[field] ?? 0, changed = side => !base || !same(side.values[field], base.values[field]);
    let from = time(theirs) > time(mine) || !(field in mine.values) ? theirs : mine;
    if (base && changed(mine) !== changed(theirs)) from = changed(mine) ? mine : theirs;
    else if (base && changed(mine) && !same(mine.values[field], theirs.values[field])) conflicts.push(field);   // hier entscheidet der Benutzer
    values[field] = from.values[field]; at[field] = time(from);
  }
  return { values, at, conflicts };
}
