/* ---------- AD-Bean backup, Teil 3: falsche Angaben in der Datei weglassen und sagen, was danach fehlt (R-9.2, Zentralkern-Architektur 11.5, seit Schritt 2.3) ---------- */

// Was falsch ist, sagt checkData (base/checkdata.js). Hier entsteht, was ‚Ohne sie weiter‘ weglässt, und der Text dazu. Beides steht beieinander, damit es zusammenpasst:
//   Eintrag unlesbar, Kennung fehlt, unlesbar oder doppelt      der Eintrag fehlt, bei doppelter Kennung bleibt der erste
//   Zeitpunkt einer Änderung unlesbar oder in der Zukunft       der Eintrag verliert alle Zeitpunkte, dann gilt beim Abgleichen der Stand hier. Nur einen wegzulassen, ließe für die
//                                                               anderen Felder weiter die Datei gelten, und der Text stimmte nicht
//   Tage, ein Tag oder ein Zähler unlesbar                      sie fehlen, samt ihren Zeitpunkten. Sonst gälten sie als geleert und verschwänden beim Abgleichen auch hier
//   Vermerk über Gelöschtes unlesbar oder ohne Zeitpunkt        der Vermerk fehlt. Liegt der Eintrag in ‚Zuletzt gelöscht‘, entsteht er von dort neu, umgekehrt ebenso
//   Feld eines Eintrags mit falscher Art (Apps mit Beschreibung)  das Feld fehlt, samt seinem Zeitpunkt. Ein Untereintrag fehlt dann ganz
//   Einstellungen, Zeitpunkt des Backups, eine ganze Liste      fehlt, als Zeitpunkt des Backups gilt der der Datei
// Apps mit Beschreibung nennen ihre Untereinträge mit eigenem Namen (subNouns in sync.config, siehe report.js), alle anderen sagen ‚Tag‘
// leaveOut(data, problems, sync.config, local) → Text für die Abfrage (HTML). Ändert data, local ist der Stand auf diesem Gerät
function leaveOut(data, problems, config, local) {
  const { list, sub, subAt, recentlyDeleted: bin, nouns, labels, subNouns = null } = config, subs = esc(subNouns?.[1] ?? 'Tage'), keyText = key => esc(keyTexts.get(config)?.(key) ?? key), BIN = '‚Zuletzt gelöscht‘';
  const rows = (d, key) => key && Array.isArray(d[key]) ? d[key] : [], isObject = v => v !== null && typeof v === 'object' && !Array.isArray(v);
  const here = id => rows(local, list).find(e => e?.id === id), binned = (d, id) => rows(d, bin).find(x => x?.id === id);
  const title = e => typeof e?.title === 'string' && e.title.trim() ? esc(e.title) : null, nameOf = (e, i) => title(e) ?? `${nouns[0]} ${i + 1}`;
  const STATE = { missing: 'fehlt', type: 'ist unlesbar', future: 'liegt in der Zukunft' };

  // Je Satz eine Zeile. Derselbe Satz zum selben Eintrag steht nur einmal da, auch wenn zehn Zeitpunkte falsch sind
  const lines = new Map(), say = (key, name, text) => lines.set(`${key}|${text}`, `• ${name}: ${text}`);
  const whole = new Set(), notes = new Set(), dropped = new Set(), lost = [], binLost = [], untimed = new Map(), days = new Map(), counted = new Map();
  const drop = (row, entry, all, name) => { if (dropped.has(row)) return; dropped.add(row).add(entry); all.push(name); };

  // Liste und ‚Zuletzt gelöscht‘ haben dieselben Einträge, dort steht er unter item
  function inEntry(root, i, path, reason) {
    const row = data[root][i], inList = root === list, ofItem = !inList && path[0] === 'item', entry = inList ? row : row?.item, [field, key] = ofItem ? path.slice(1) : path;
    const line = `${root} ${i}`, state = STATE[reason], short = nameOf(entry, i), name = `${short}${isObject(entry) && !title(entry) ? ' (ohne Titel)' : ''}${inList ? '' : ` in ${BIN}`}`;
    if (field === undefined || field === 'id') {
      const first = reason === 'twice' ? data[list].findIndex(e => e?.id === entry.id) : 0;
      say(line, name, field === undefined ? `Der Inhalt ${state}.` : reason === 'twice' ? `Die Kennung gibt es schon bei ${nameOf(data[list][first], first)}.` : `Die Kennung ${state}.`);
      drop(row, entry, inList ? lost : binLost, short);
    } else if (!inList && !ofItem) { say(line, name, `Der Zeitpunkt des Löschens ${state}.`); row.at = null; }
    else if (field === sub) {
      if (key === undefined) say(line, name, `Die ${subs} sind unlesbar.`); else say(`${line} ${key}`, `${name}, ${keyText(key)}`, `Der Inhalt ${state}.`);
      days.set(entry, { short, keys: [...days.get(entry)?.keys ?? [], key] });
    } else if ([subAt, 'metaAt', 'changedAt'].includes(field)) {
      const last = problems.some(p => p.reason === reason && p.path[0] === root && p.path[1] === i && p.path.at(-1) === 'changedAt');
      say(line, name, `Der Zeitpunkt ${last ? 'der letzten' : 'einer'} Änderung ${state}.`); untimed.set(entry, { short });
    } else { say(`${line} ${field}`, name, `${labels[field] ? `‚${esc(labels[field])}‘` : 'Ein Zähler'} ${state}.`); delete entry[field];
      if (subNouns && isObject(entry.metaAt)) delete entry.metaAt[field];          // sonst gälte es als geleert
      counted.set(entry, { short, fields: [...counted.get(entry)?.fields ?? [], `‚${esc(labels[field] ?? field)}‘`] }); }
  }
  for (const { path: [root, i, ...path], reason } of problems) {
    const state = STATE[reason];
    if (i === undefined) {
      whole.add(root);
      say(root, { settings: 'Einstellungen', savedAt: 'Backup', deleted: `Gelöschte ${nouns[1]}` }[root] ?? BIN, `Der ${root === 'savedAt' ? 'Zeitpunkt' : 'Inhalt'} ${state}.`);
    } else if (root === 'deleted') {
      const x = data.deleted[i], known = x && title(binned(data, x.id)?.item ?? here(x.id) ?? binned(local, x.id)?.item);
      say(`deleted ${i}`, known ? `${known} (gelöscht)` : `Gelöschte ${nouns[1]}, Nr. ${i + 1}`, `${{ id: 'Die Kennung', at: 'Der Zeitpunkt des Löschens' }[path[0]] ?? 'Der Inhalt'} ${state}.`);
      notes.add(x);
    } else inEntry(root, i, path, reason);
  }

  // Weglassen
  for (const key of whole) delete data[key];
  for (const e of untimed.keys()) for (const k of [subAt, 'metaAt', 'changedAt', 'changedOn']) delete e[k];
  for (const [e, { keys }] of days) for (const k of keys) if (k === undefined) { delete e[sub]; delete e[subAt]; } else { delete e[sub][k]; if (isObject(e[subAt])) delete e[subAt][k]; }
  if (notes.size) data.deleted = data.deleted.filter(x => !notes.has(x));
  const noted = new Map(rows(data, 'deleted').map(x => [x.id, x]));
  rows(data, bin).forEach((x, i) => { if (dropped.has(x) || x.at !== null) return; if (noted.has(x.id)) x.at = noted.get(x.id).at; else drop(x, x.item, binLost, nameOf(x.item, i)); });
  for (const key of [list, bin]) if (rows(data, key).some(x => dropped.has(x))) data[key] = data[key].filter(x => !dropped.has(x));
  if (notes.size || whole.has('deleted')) for (const { id, at, on } of rows(data, bin)) if (!noted.has(id)) { noted.set(id, { id, at, on }); (data.deleted ??= []).push(noted.get(id)); }

  // Was danach fehlt. Je Teil Verb, Anfang und Rest, denn das Verb steht einmal vorn, einmal hinten: ‚Ohne sie fehlt Perth, und bei Uluru gilt …‘
  const parts = [], part = (verb, start, rest = '') => parts.push([verb, start, rest]), missing = n => n === 1 ? 'fehlt' : 'fehlen';
  const join = (all, noun) => all.length > 3 ? `${all.length} ${noun}` : all.length > 1 ? `${all.slice(0, -1).join(', ')} und ${all.at(-1)}` : all[0];
  const those = (map, test) => [...map].filter(([e]) => !dropped.has(e) && test(e)), at = some => `bei ${join(some.map(([, { short }]) => short), nouns[2])}`;
  if (lost.length) part(missing(lost.length), join(lost, nouns[1]));
  if (binLost.length) part(missing(binLost.length), `in ${BIN}`, join(binLost, nouns[1]));
  if (whole.has(bin)) part('fehlt', BIN);
  const known = e => here(e.id) || binned(local, e.id) || rows(local, 'deleted').some(x => x?.id === e.id), older = those(untimed, known), fresh = those(untimed, e => !known(e));
  if (older.length) part('gilt', at(older), `beim Abgleichen der Stand auf diesem ${deviceName()}`);
  if (fresh.length) part('fehlt', at(fresh), 'der Zeitpunkt der letzten Änderung');
  // Tage und Zähler, die es hier auch gibt, bleiben beim Abgleichen
  for (const both of [true, false]) {
    const only = both ? 'beim Ersetzen ' : '', all = keys => keys.includes(undefined), kept = e => days.get(e).keys.every(k => k === undefined ? here(e.id)?.[sub] : here(e.id)?.[sub]?.[k]);
    const some = those(days, e => !all(days.get(e).keys) && both === Boolean(kept(e))), keys = some.flatMap(([, d]) => d.keys), every = those(days, e => all(days.get(e).keys) && both === Boolean(kept(e)));
    if (some.length) part(missing(keys.length), at(some), only + (keys.length > 1 ? `${keys.length} ${subs}` : subNouns ? `‚${keyText(keys[0])}‘` : `der Tag ${keyText(keys[0])}`));
    if (every.length) part('fehlen', at(every), `${only}die ${subs}`);
    const counters = those(counted, e => both === Boolean(here(e.id))); if (counters.length) {
      const fields = counters.flatMap(([, c]) => c.fields); part(missing(subNouns ? fields.length : 1), at(counters), only + (!subNouns ? 'der Zähler' : fields.length > 1 ? `${fields.length} Angaben` : fields[0]));
    }
  }
  const open = [...notes].filter(x => !noted.has(x?.id)), stays = open.map(x => title(here(x?.id))).filter(Boolean);
  if (stays.length) part(stays.length === 1 ? 'bleibt' : 'bleiben', join(stays, nouns[1]), 'beim Abgleichen hier stehen');
  if (whole.has('deleted') || open.some(x => !['string', 'number'].includes(typeof x?.id))) part('kann', 'beim Abgleichen', 'etwas stehen bleiben, das schon gelöscht war');
  if (whole.has('settings')) part('fehlen', 'beim Ersetzen', 'die Einstellungen');
  if (whole.has('savedAt')) part('gilt', 'für das Backup', 'der Zeitpunkt der Datei');
  const said = parts.map(([verb, start, rest], i) => (i ? `${start} ${verb} ${rest}` : `${verb} ${start} ${rest}`).trim()), n = lines.size;
  return `⚠️ <b>In der Datei ${n === 1 ? 'stimmt 1 Angabe' : `stimmen ${n} Angaben`} nicht:</b><br>${[...lines.values()].join('<br>')}<br><br>Ohne sie ${
    said.length > 1 ? `${said.slice(0, -1).join(', ')}, und ${said.at(-1)}` : said[0] ?? 'fehlt nichts'}. Die Datei bleibt, wie sie ist.`;
}

