/* ---------- Der feste Weg jedes Befehls (Zentralkern-Architektur 6.9 und 8.15) ---------- */

// Löschen, duplizieren, ‚Alles auspacken‘: erlaubt und möglich? · nachfragen · ausführen und prüfen · speichern · melden. Kein Befehl kann einen Schritt auslassen.
// runCommand(command, target, flow) → { outcome, … }, wirft nie. target: Eintrag, Kennung oder nichts, wenn der Befehl zu keinem Eintrag gehört. Gehört er zu einem Untereintrag:
// { entry, item }, jeweils er selbst oder seine Kennung. available, confirm und execute bekommen ihn dann zuletzt
//   flow: { data, model, app, allowed(command), confirm(command, entry, item) → true oder false }. Was davon zu sehen ist, entscheidet der Aufrufer am Ergebnis (commands.js):
//   done                      ausgeführt und wirklich gespeichert, erst jetzt darf etwas gemeldet werden
//   unsaved                   ausgeführt und zu sehen, aber noch nicht gespeichert
//   refused { reason }        geht gerade nicht: Schlüssel des Grunds aus available, 'right' ohne Erlaubnis
//   cancelled                 der Benutzer hat Nein gesagt
//   gone                      den Eintrag oder Untereintrag gibt es nicht mehr, z. B. in einem anderen Fenster gelöscht
//   failed { error }          nichts ist geändert. error.errors nennt, was nach dem Ausführen nicht gestimmt hätte (entryErrors)
// Der Befehl ändert nur eine Vorschau (transaction in data.js), egal wie viele Einträge er anlegt, ändert oder löscht. Erst wenn alles stimmt, gilt sie, im Ganzen.
// targetOf(target) → { id, item }, zwei Kennungen. Ein Eintrag hat immer eine id, auch wenn eines seiner Felder item heißt
const targetOf = target => { const idOf = x => typeof x === 'string' ? x : x?.id; return target?.item !== undefined && target.id === undefined ? { id: idOf(target.entry), item: idOf(target.item) } : { id: idOf(target) }; };
async function runCommand(command, target, { data, model, app = {}, allowed = () => true, confirm }) {
  const { id, item: itemId } = targetOf(target), change = data.transaction(); let entry = null, item;
  const refusal = () => {
    entry = data.get(id);
    item = itemId === undefined ? undefined : entry?.items?.find(i => i.id === itemId);
    if (id !== undefined && !entry || itemId !== undefined && !item) return { outcome: 'gone' };
    const reason = allowed(command) ? command.available?.(entry, item) : 'right';
    return reason ? { outcome: 'refused', reason } : null;
  };
  try {
    let no = refusal(); if (no) return no;
    if (command.final) {                                                           // nur, wenn etwas endgültig weg wäre
      if (!await confirm(command, entry, item)) return { outcome: 'cancelled' };
      data.draw(); no = refusal(); if (no) return no;                              // während der Frage kann sich etwas geändert haben
    }
    // Ohne await davor: Teilen und Drucken gehen am iPhone nur sofort nach dem Tippen
    const { get, add, update, remove, restore, purge } = change; await command.execute(entry, { ...app, data: { get, add, update, remove, restore, purge, get entries() { return change.entries; } } }, item);
    // Was schon vorher nicht gestimmt hat, hält den Befehl nicht auf
    const errors = change.ids.flatMap(one => { const before = entryErrors(data.get(one), model).map(e => JSON.stringify(e)); return entryErrors(change.get(one), model).filter(e => !before.includes(JSON.stringify(e))).map(e => ({ id: one, ...e })); });
    if (errors.length) throw Object.assign(new Error(`Danach stimmt etwas nicht: ${errors.map(e => e.text).join(', ')}`), { errors });
    const { ids } = change; change.commit(); await data.save();
    return { outcome: data.unsaved.some(one => ids.includes(one)) ? 'unsaved' : 'done' };
  } catch (error) { change.abort(); return { outcome: 'failed', error }; }
}
