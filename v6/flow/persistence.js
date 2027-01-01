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
    if (BRIEFS.storage) deviceStores.add(key); return { storage: { key } };
  },
  async start(flow) {
    if (BRIEFS.appearance) appearance.refresh();                                   // vor dem ersten Warten, sonst blitzt beim Start der falsche Stil auf
    if (!pageStorage()) storagePort.persist().catch(() => {});                     // sonst hat die Bean storage schon darum gebeten (11.6)
    const { description } = flow, { model } = description, windows = BRIEFS.presentation ? presentation : null;
    const store = storagePort.openStore(description.id, { format: model.format, raise: (id, record, from) => raiseRecord(id, record, from, model) });
    const fieldNow = () => { const f = document.activeElement; return f?.matches?.(TYPING_FIELD) ? f : null; }; let field = fieldNow();
    // Ebene 3: Was der Benutzer eingestellt hat, steht in den Daten. Was es hier nicht gibt, z. B. aus einer neueren App, bleibt gespeichert und gilt nicht
    const { levels } = flow, valuesOf = key => { const [, bean, name] = /^([^.]+)\.(.+)$/.exec(key) ?? []; return BRIEFS[bean]?.settings[name]?.values; }, fits = (key, value) => Object.hasOwn(levels.appdesign, key) && (valuesOf(key)?.includes(value) ?? true);
    const checkSetting = (key, value) => { if (!fits(key, value)) throw new Error(Object.hasOwn(levels.appdesign, key) ? `Einstellung ‚${key}‘: ${notThere(value, valuesOf(key))}` : `Einstellung ${notThere(key, Object.keys(levels.appdesign))}`); };
    const data = await openData({ store, model, useBin: description.uses.includes('recentlydeleted'), device: deviceName, checkSetting, waiting: () => Boolean(windows?.stack.length), typing: () => Boolean(field?.isConnected), report: reportFrom('data') });
    flow.raised = async () => { const p = await store.previous(); return p && { from: p.format, at: new Date(p.at).toISOString() }; };
    const before = (max, t) => t > max && t <= Date.now() ? t : max, { entries, deleted } = data.state();   // ein Zeitpunkt in der Zukunft sagt nichts
    flow.useDays = await openUseDays({ store, newest: () => [...Object.values(entries).map(({ at }) => at), deleted].flatMap(at => Object.values(at)).reduce(before, 0) });
    // Gelesen wird bei jeder Frage neu. So gilt sofort, was hier oder in einem anderen Fenster eingestellt wird, und eine Ansicht, die danach fragt, zeichnet neu
    Object.defineProperty(levels, 'user', { configurable: true, get: () => Object.fromEntries(Object.entries(data.settings).filter(([key, value]) => fits(key, value))) });
    const leave = () => { if (document.hidden && data.unsaved.length) data.save(); };   // beim Verlassen der App noch ein Versuch
    const entered = () => { field = fieldNow() ?? field; }, left = () => { setTimeout(() => { field = fieldNow(); data.draw(); }); };   // beim Wechsel von Feld zu Feld hat kurz keines den Fokus
    document.addEventListener('visibilitychange', leave); document.addEventListener('focusin', entered); document.addEventListener('focusout', left); const off = windows?.on('change', () => data.draw()), disconnect = connectWindows({ app: description.id, store, data });
    dataLeave.set(flow, () => { document.removeEventListener('visibilitychange', leave); document.removeEventListener('focusin', entered); document.removeEventListener('focusout', left); off?.(); disconnect(); });
    return data;
  },
  stop(flow) { dataLeave.get(flow)?.(); dataLeave.delete(flow); },
});
