// Der feste Weg jedes Befehls. Was gefragt, gezeichnet, gespeichert und gemeldet wird, stellt der Ablauf bereit (flow)
async function runCommand(command, entry, flow) {
  if (!flow.allowed(command)) return flow.tell(command, 'right');
  const reason = command.available?.(entry);
  if (reason) return flow.tell(command, reason);
  if (command.final && !await flow.confirm(command)) return 'cancelled';           // nur, wenn etwas endgültig weg wäre
  const before = structuredClone(entry);
  try {
    await command.execute(entry);
    const errors = flow.check(entry);
    if (errors.length) throw Object.assign(new Error('check'), { errors });
  } catch (error) {                                                                // nichts halb Geändertes bleibt stehen
    for (const key of Object.keys(entry)) delete entry[key];
    Object.assign(entry, before);
    flow.draw(entry);
    return flow.fail(command, error);
  }
  flow.draw(entry);
  if (!await flow.save(entry)) return flow.unsaved(command);                       // Änderung bleibt sichtbar, Hinweis bleibt bis gespeichert ist
  return flow.report(command);
}
