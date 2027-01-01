/* ---------- Zusammenführen (Zentralkern-Architektur 11.3) ---------- */

// Zwei Stände eines Eintrags Feld für Feld zusammenführen. Jeder Stand: { values, at } mit dem Zeitpunkt je Feld
// Geleert heißt: Der Zeitpunkt ist da, das Feld fehlt. Er bleibt erhalten, sonst brächte ein älterer Stand den Wert zurück
// Leer sind ein fehlendes Feld, '', null, false und []. Mit base (letzter gemeinsamer Stand, kennt nur der Server) fällt ein Konflikt auf, ohne base gilt die neuere Änderung
// Das Gerät der letzten Änderung (#on, siehe flow/entry.js) ist selbst keine: Es gibt dazu keinen Konflikt, und lastChange zählt seinen Zeitpunkt nicht mit
const CHANGED_ON = '#on';
function merge(mine, theirs, base) {
  const sorted = (_, v) => v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.keys(v).sort().map(k => [k, v[k]])) : v;
  const text = ({ values }, field) => { const v = values[field]; return v === undefined || v === null || v === false || v.length === 0 ? '' : JSON.stringify(v, sorted); };   // Reihenfolge der Schlüssel zählt nicht
  const values = {}, at = {}, conflicts = [];
  for (const field of new Set([mine, theirs].flatMap(side => [...Object.keys(side.values), ...Object.keys(side.at)]))) {
    const time = side => side.at[field] ?? 0, here = text(mine, field), there = text(theirs, field), changed = side => base && field !== CHANGED_ON && text(side, field) !== text(base, field);
    let from = time(theirs) > time(mine) ? theirs : mine;
    // gleicher Zeitpunkt: feste Regel, damit beide Geräte denselben Wert wählen. Ein ausgefüllter gilt vor einem leeren. Ohne Zeitpunkte gilt der Wert hier, außer er ist leer
    if (time(mine) === time(theirs) && there > here && (time(mine) || !here)) from = theirs;
    if (changed(mine) !== changed(theirs)) from = changed(mine) ? mine : theirs;
    else if (changed(mine) && here !== there) conflicts.push(field);               // hier entscheidet der Benutzer
    if (field in from.values) values[field] = from.values[field];
    at[field] = time(from);
  }
  return { values, at, conflicts };
}

// Ein ganzer Eintrag nach einer Änderung, für die Datenbank und für den Stand im Speicher der Seite. before: { values, at } oder null · gone: wann er gelöscht wurde, sonst 0 ·
// mine: { values, at } oder { deleted: Zeitpunkt } → { entry, gone }, entry null: gelöscht. Gelöscht bleibt gelöscht, außer er wurde danach geändert
const lastChange = ({ [CHANGED_ON]: _, ...at }) => Math.max(0, ...Object.values(at));
function mergeEntry(before, gone, mine) {
  const end = Math.max(gone, mine.deleted ?? 0), { values, at } = mine.deleted ? before ?? { values: {}, at: {} } : before ? merge(mine, before) : mine;
  return { entry: end && lastChange(at) <= end ? null : { values, at }, gone: end };
}
