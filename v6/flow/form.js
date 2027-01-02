/* ---------- Ein Fenster zum Erfassen, aus der Feldliste (Zentralkern-Architektur 6.4) ---------- */

// openForm(flow, { entry, item, isItem, title, sub, source, done }) → Griff des Fensters. entry null: neuer Eintrag. isItem: Es geht um einen Untereintrag von entry, item null: ein neuer
// Gespeichert wird alle 10 s, beim Verlassen der App und mit dem Häkchen (Bean autosave), und nur die Felder, die hier geändert wurden. Fehlt eine Angabe oder stimmt etwas nicht
// (entryErrors), wird noch nicht gespeichert: In den Daten steht nie ein halber Eintrag. x fragt nach, Verwerfen stellt den Stand vom Öffnen her, ein neuer Eintrag ist dann wieder weg.
// Hat ein Untereintrag kein Pflichtfeld und ist ganz leer, gibt es ihn mit dem Häkchen nicht mehr bzw. gar nicht erst.
// done(Kennung) nach dem Häkchen, wenn es etwas zu sehen gibt
function openForm(flow, { entry = null, item = null, isItem = false, title, sub = '', source, done = () => {} }) {
  const { app: { data }, description: { model } } = flow, part = isItem ? model.items : model, fields = openFields({ fields: part.fields, prefix: part.entry, text: flow.text });
  const original = isItem ? item : entry, isNew = !original, group = flow.container.open(), isEmpty = values => Object.values(values).every(v => v === undefined || v === false);
  let id = original?.id ?? null, owner = entry, auto = null, check = null, stored = {};
  const errorsOf = values => entryErrors(isItem ? { ...owner, items: [{ ...original, ...values, id: id ?? '' }] } : { ...original, ...values }, isItem ? model : { ...model, items: undefined }).filter(e => !isItem || e.item !== undefined);
  // Nennt eine Fachregel kein Feld dieses Fensters, steht ihre Meldung am ersten
  const errorOf = name => { const found = errorsOf(fields.read()).find(e => e.field === name || !Object.hasOwn(part.fields, e.field) && name === Object.keys(part.fields)[0]); return found ? flow.text(found.text) : ''; };
  const mayVanish = values => isItem && !errorsOf(values).length && isEmpty(values);
  // Schreibt, was sich gegenüber before unterscheidet. Gibt es den Eintrag nicht mehr, weil ihn ein anderes Fenster gelöscht hat, bringt ihn die Änderung zurück (data.update)
  const write = (before, now) => {
    if (!isItem && id === null) { owner = data.add(Object.fromEntries(Object.entries(now).filter(([, v]) => v !== undefined))); id = owner.id; return; }
    id ??= newId();
    owner = data.update(data.get(owner.id) ?? owner, e => { let target = e; if (isItem) { target = e.items.find(i => i.id === id); if (!target) e.items.push(target = { ...original, id }), before = opened; } diffFields(target, before, now); });
  };
  const save = now => { if (errorsOf(now).length || mayVanish(now)) return false; write(stored, now); stored = now; return true; };
  const removeItem = () => { if (data.get(owner.id)?.items.some(i => i.id === id)) data.update(owner.id, e => { e.items = e.items.filter(i => i.id !== id); }); };
  const revert = () => { if (isNew && id !== null) { if (isItem) removeItem(); else data.purge(id); } else if (!isNew && !isSameValue(stored, opened) && data.get(owner.id)) write(stored, opened); };

  const handle = presentation.present('sheet', `<form method="dialog">${dlgHead(esc(title), { sub: esc(sub) })}<div class="dlg-body">${fields.html}</div></form>`, { ...source, dirty: () => Boolean(auto?.edited) });
  fields.connect({ root: handle.el, create: group.create, values: original ?? defaultsOf(part.fields), onChange: name => check?.touch(name) });
  const opened = stored = fields.read(); if (isNew) stored = {};
  auto = group.create('autosave', { element: handle, value: fields.read, save, revert });
  check = group.create('validation', { element: handle.el, unchanged: () => !auto.edited, rules: fields.rules(errorOf) });
  handle.on('dismiss', ({ reason, returnValue }) => {                              // nach autosave, das hat mit dem Häkchen schon gespeichert
    const ok = reason !== 'replaced' && returnValue === 'ok', vanish = ok && mayVanish(fields.read()); if (vanish && id !== null) removeItem();
    group.close(); if (ok && !vanish && id !== null) done(id);
  });
  return handle;
}
