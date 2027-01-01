/* ---------- Das Datenformat ändern (Zentralkern-Architektur 11.4) ---------- */

// Ändert sich, wie eine App ihre Einträge ablegt, steigt model.format um 1, und model.migrations bekommt einen Schritt dazu. Der Schlüssel nennt das neue Format:
//   format: 3, migrations: { 2: (entry, { rename }) => { rename(entry, 'length', 'days'); }, 3: entry => { entry.days = Number(entry.days); } }
// Ein Schritt bekommt den Eintrag wie die App ihn sieht, mit items, und ändert ihn, nicht asynchron. Er läuft auf jedem Gerät für sich, deshalb:
//   Aus demselben Eintrag macht er überall dasselbe, ohne Uhrzeit und Zufall. Neue Untereinträge bekommen eine feste Kennung
//   Er verträgt auch einen Eintrag, der schon angehoben ist: Den kann das Backup eines neueren Geräts mitgebracht haben
//   Umbenannt wird nur mit rename(Eintrag oder Untereintrag, alt, neu): Das Feld behält seinen Zeitpunkt, auch ein geleertes. Nur so gewinnt danach weiter die neuere Änderung
// raiseRecord(id, { values, at }, von, model) → der Stand im Format der App. Ein Zeitpunkt wird dabei nie jünger:
//   umgerechnet: sein eigener · neu, weil andere Felder wegfallen: der jüngste von diesen · neu aus dem Nichts: 0, also gilt jede Änderung des Benutzers
function raiseRecord(id, record, from, { format, migrations, items }) {
  if (id.startsWith('#')) return record;                                           // kein Eintrag der App, z. B. die Einstellungen des Benutzers (data.js)
  let { values, at } = structuredClone(record);
  for (let n = from + 1; n <= format; n++) {
    const entry = structuredClone(toEntry(id, { values, at }, Boolean(items))), fail = text => { throw new Error(`Anheben auf Format ${n}, Eintrag ‚${id}‘: ${text}`); };
    const pathOf = part => part === entry ? '' : `items/${part.id}/`;
    const rename = (part, old, name) => {
      const [a, b] = [pathOf(part) + old, pathOf(part) + name]; if (!(a in values) && !(a in at)) return;
      if ((at[a] ?? 0) >= (at[b] ?? 0)) { for (const side of [values, at]) { delete side[b]; if (a in side) side[b] = side[a]; } delete part[name]; if (old in part) part[name] = part[old]; }   // gibt es das neue Feld schon, gilt die neuere Änderung
      delete values[a]; delete at[a]; delete part[old];
    };
    if (typeof migrations[n](entry, { rename })?.then === 'function') fail('der Schritt darf nicht asynchron sein');
    if (entry.items?.some(item => !item.id)) fail('ein neuer Untereintrag braucht eine feste Kennung');
    const next = changeRecord(id, { values, at }, entry)?.values ?? values, gone = Object.keys(values).filter(key => !(key in next));
    const group = key => key.slice(0, key.lastIndexOf('/') + 1), times = {};
    for (const key of new Set([...Object.keys(at), ...Object.keys(next)])) if (key in at) times[key] = at[key]; else if (!(key in values)) times[key] = Math.max(0, ...gone.filter(k => group(k) === group(key)).map(k => at[k] ?? 0));
    for (const key of gone) delete times[key];
    values = next; at = times;
  }
  return { values, at };
}
