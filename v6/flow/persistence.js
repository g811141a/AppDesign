/* ---------- Aufgabe data: verbindet die Daten mit Speicher, Fenstern und Seite (Zentralkern-Architektur 6.1, 6.2 und 5.6) ---------- */

// Reihenfolge beim Start: Einstellungen dieses Geräts (sofort, noch vor dem ersten Bild), dann Liegengebliebenes nachholen, lesen, und erst danach die nächste Aufgabe mit der ersten Ansicht.
// Lässt sich die Datenbank nicht lesen, scheitert der Start. Eine leere App würde aussehen, als wären die Daten weg.
// Darstellung und Glas gelten nur auf diesem Gerät. Sie bleiben in localStorage, das sofort antwortet, unter ‚<App>.device‘. Die Bean storage hält sie, appearance liest und ändert sie dort
const dataLeave = new WeakMap();   // je laufender App: was beim Beenden abzumelden ist
// Ein Feld zum Tippen oder Wählen. Ein Schalter oder Knopf behält den Fokus nach dem Antippen, der hält nichts auf
const TYPING_FIELD = 'textarea, select, [contenteditable]:not([contenteditable="false"]), input:not([type=checkbox], [type=radio], [type=button], [type=submit], [type=reset], [type=file], [type=color], [type=range])';
flowTasks.push({
  id: 'data',
  settings({ description, levels }) {
    const key = description.beans?.storage?.key ?? `${description.id}.device`; let saved = {};
    try { saved = JSON.parse(storagePort.readNow(key))?.settings ?? {}; } catch { /* unlesbar oder gesperrt: Es gelten die Vorgaben, die Bean storage legt den Text beiseite */ }
    // Was der Benutzer hier gewählt hat, geht vor die Beschreibung der App
    if (BRIEFS.appearance && Object.hasOwn(APPEARANCES, saved.appearance ?? '')) levels.device['appearance.preferredColorScheme'] = saved.appearance;
    if (typeof saved.glas === 'boolean') levels.device['appearance.reducedTransparency'] = !saved.glas;
    return { storage: { key } };
  },
  async start(flow) {
    if (BRIEFS.appearance) appearance.refresh();                                   // vor dem ersten Warten, sonst blitzt beim Start der falsche Stil auf
    if (!pageStorage()) storagePort.persist().catch(() => {});                     // sonst hat die Bean storage schon darum gebeten (11.6)
    const { description } = flow, { model } = description, windows = BRIEFS.presentation ? presentation : null;
    const store = storagePort.openStore(description.id, { format: model.format, raise: (id, record, from) => raiseRecord(id, record, from, model) });
    const fieldNow = () => { const f = document.activeElement; return f?.matches?.(TYPING_FIELD) ? f : null; }; let field = fieldNow();
    const data = await openData({ store, model, waiting: () => Boolean(windows?.stack.length), typing: () => Boolean(field?.isConnected), report: reportError });
    const leave = () => { if (document.hidden && data.unsaved.length) data.save(); };   // beim Verlassen der App noch ein Versuch
    const entered = () => { field = fieldNow() ?? field; }, left = () => { setTimeout(() => { field = fieldNow(); data.draw(); }); };   // beim Wechsel von Feld zu Feld hat kurz keines den Fokus
    document.addEventListener('visibilitychange', leave); document.addEventListener('focusin', entered); document.addEventListener('focusout', left); const off = windows?.on('change', () => data.draw()), disconnect = connectWindows({ app: description.id, store, data });
    dataLeave.set(flow, () => { document.removeEventListener('visibilitychange', leave); document.removeEventListener('focusin', entered); document.removeEventListener('focusout', left); off?.(); disconnect(); });
    return data;
  },
  stop(flow) { dataLeave.get(flow)?.(); dataLeave.delete(flow); },
});
