/* ---------- Aufgabe commands: die Befehle der App, verbunden mit der Bean commands (Zentralkern-Architektur 6.9, 8.15 und 9.7) ---------- */

// app.commands, alle Befehle aus commands der Beschreibung. target: Eintrag, Kennung oder nichts
//   run(id, target, { sourceItem }) → { outcome, … } (command.js). Läuft derselbe Befehl für denselben Eintrag noch, z. B. nach einem doppelten Tipp: { outcome: 'running' }, es geschieht nichts
//   reason(id, target) → Text, warum er gerade nicht geht, oder null. Ein Befehl für einen Eintrag braucht target, sonst bekommt available null
//   connect(bean) → beenden       gibt alle Befehle in eine Bean commands. Ihr context nennt den Eintrag: { entry: Eintrag oder Kennung }. Ändern sich Daten, fragt sie neu
//   on('end', ({ id, target, outcome, reason, error }) => …) → abmelden. Angezeigt wird hier nichts
// label(id) → Beschriftung. flow.commands (launch.js): übliche Befehle, die der Ablauf selbst mitbringt, z. B. Löschen. Sie gehen denselben Weg, mit eigener Beschriftung label() und Frage question(Eintrag).
//   Nennt die App denselben Befehl, gilt ihrer
// Gefragt wird bei jeder Rolle außer delete und remove: Gelöschtes liegt in ‚Zuletzt gelöscht‘, Entferntes gibt es selbst weiter (9.7). Die Frage ist der Text ‚<id>.confirm‘ der App
const ROLES_WITHOUT_QUESTION = ['delete', 'remove'], commandsStop = new WeakMap();
flowTasks.push({
  id: 'commands',
  start(flow) {
    const { description, app } = flow, { data } = app, { model } = description, listeners = new Set(), running = new Set(), connected = new Set();
    const list = new Map([...flow.commands, ...description.commands ?? []].map(c => [c.id, { final: Boolean(c.role) && !ROLES_WITHOUT_QUESTION.includes(c.role), ...c }])), labelOf = c => c.label?.() ?? flow.text(c.id);
    const command = id => { if (!list.has(id)) throw new Error(`Befehl ${notThere(id, [...list.keys()])}`); return list.get(id); };
    const entryOf = target => target === undefined || target === null ? null : data.get(typeof target === 'string' ? target : target.id);
    const confirm = async (c, entry, sourceItem) => Boolean(await presentation.present('popover', { message: esc(c.question?.(entry) ?? flow.text(`${c.id}.confirm`)), buttons: [{ label: labelOf(c), cls: 'danger', value: true }, { label: 'Abbrechen', value: false }] }, { sourceItem }).result);
    const bean = {
      label: id => labelOf(command(id)),
      async run(id, target, { sourceItem = null } = {}) {
        const c = command(id), key = JSON.stringify([id, target?.id ?? target ?? null]); if (running.has(key)) return { outcome: 'running' };
        running.add(key); flow.trail.add('run', id); let result; try { result = await runCommand(c, target ?? undefined, { data, model, app, confirm: (_, entry) => confirm(c, entry, sourceItem) }); } finally { running.delete(key); }
        if (result.error && !result.error.errors) reportFrom(id)(result.error);      // ein Fehler im Programm der App. Die übrige Bedienung läuft weiter
        for (const fn of [...listeners]) try { fn({ id, target: target ?? null, ...result }); } catch (e) { reportFrom(id)(e); }
        return result;
      },
      reason(id, target) {
        const entry = entryOf(target); if (target && !entry) return '';            // gelöscht: geht nicht, und dazu gibt es nichts zu sagen
        const key = command(id).available?.(entry); return key ? flow.text(key) : null;
      },
      connect(commandsBean) {
        for (const c of list.values()) commandsBean.add({ id: c.id, label: labelOf(c), icon: c.icon, ...c.role === 'delete' || c.final ? { role: 'destructive' } : {},
          // Scheitert available, ist der Befehl blass, und das Menü geht trotzdem auf
          validate: ctx => { let reason = ''; try { reason = bean.reason(c.id, ctx?.entry); } catch (e) { reportFrom(c.id)(e); } return { label: labelOf(c), ...reason === null ? {} : { enabled: false, subtitle: reason } }; },
          execute: ctx => { bean.run(c.id, ctx?.entry, { sourceItem: ctx?.sourceView }); } });
        const view = data.view(() => { data.entries; commandsBean.revalidate(); }), end = () => { view.close(); connected.delete(end); }; connected.add(end); return end;
      },
      on(name, fn) { if (name !== 'end') return () => {}; listeners.add(fn); return () => { listeners.delete(fn); }; },
    };
    commandsStop.set(flow, () => { for (const end of connected) end(); });
    return bean;
  },
  stop(flow) { commandsStop.get(flow)?.(); commandsStop.delete(flow); },
});
