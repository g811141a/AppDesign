/* ---------- Aufgabe navigation: welche Ansicht zu sehen ist (Zentralkern-Architektur 6.7, 16.1 und 16.4) ---------- */

// Was die App zeichnet, setzt eine frühere Aufgabe in flow.views, alles freiwillig. Gelesen wird in den Funktionen mit app.data, dann zeichnen sie von selbst neu, wenn sich etwas ändert:
//   list({ element, current, notice })   die Liste. current: welcher Eintrag blau ist, null: keiner, z. B. schmal nach dem Start (R-7.2). notice: warum eine Adresse nicht zu öffnen war, siehe unten
//   entry({ element, entry, notice })    ein Eintrag, entry null: Es gibt keinen · deleted({ element, current }) die Liste ‚Zuletzt gelöscht‘ · deletedEntry({ element, id }) Vorschau daraus
//   window({ entry, item }) → Griff      öffnet das Fenster eines Untereintrags mit presentation.present. Braucht es seine Quelle, kennt sie nur die App
//   start(entries, last) → Kennung       der aktuelle Eintrag beim Start in breiter Anordnung. Sonst der zuletzt geöffnete, dann der erste
// app.navigation:
//   view { entry, item, deleted } · current · address   was zu sehen ist, welcher Eintrag gewählt ist, und die Adresse dazu, z. B. für einen Link (address.js)
//   open(entry, item) · openDeleted(id) · back()   → ein Versprechen: true, wenn es dazu kam. entry und item: Eintrag oder Kennung. back() geht eine Ebene hinauf
//   draw()                     zeichnet neu, was die Daten nicht wissen, z. B. nach einer Eingabe in der Suche
//   notice · closeNotice()     { reason: 'unknown' } Adresse unbekannt oder Eintrag nicht mehr da, mit elsewhere: true hat ihn ein anderes Fenster gelöscht · { reason: 'deleted', id } er liegt in
//                              ‚Zuletzt gelöscht‘ · sonst null. Die Leiste dazu zeigt feedback.js. Sie verschwindet mit dem nächsten Wechsel
//   reload() → true, false     speichert, merkt sich Ansicht und Stelle und lädt neu. Nie, solange ein Fenster offen ist oder dabei etwas verloren ginge. Ein Feld mit Fokus wird vorher verlassen
//   on('change', fn) → abmelden   view, current oder notice haben sich geändert
// Jeder Wechsel geht durch go(): offene Fenster fragen, erst dann weiter. Auch Zurück und Vor des Browsers. Während einer Frage zählt kein zweiter Wechsel, und der Verlauf steht schon wieder auf dem, was zu sehen ist.
// Geste, Zurück-Schaltfläche und Escape gibt es nur, wenn nichts offen ist. Sie gehören der Bean splitview, hier kommen sie als willHide an.
// Ohne splitview hat die App nur eine Spalte (#app): Liste oder Eintrag
const navigations = new WeakMap();
flowTasks.push({
  id: 'navigation',
  settings(flow) {
    const nav = {}; navigations.set(flow, nav); if (!flow.beans.includes('splitview')) return {};
    // Die Bean entsteht, bevor es Daten gibt. Gezeichnet wird erst mit start
    return { splitview: { primary: () => nav.drawList?.(), secondary: () => nav.drawContent?.(), hasDetail: () => Boolean(nav.hasContent?.()), ...flow.beans.includes('scrollanchor') ? { scrollanchor: flow.listAnchor = createScrollanchor('#side .side-list', { insetBottom: '.side-foot .bhint' }) } : {} } };
  },
  start(flow) {
    const { app: { data }, description, trail, views } = flow, { id: app, model } = description, nav = navigations.get(flow), report = reportFrom('navigation'), listeners = new Set();
    const split = flow.beans.includes('splitview') ? flow.container.get('splitview') : null, windows = BRIEFS.presentation ? presentation : null, useBin = description.uses.includes('recentlydeleted');
    const side = document.getElementById('side'), content = document.getElementById('app'), narrow = () => !split || split.isCollapsed, idOf = target => target?.id ?? target ?? null;
    let view = LIST_VIEW, current = null, chosen = null, notice = null, win = null, asking = false, ended = false, starting = true, failure = null, lost = false;

    // Gibt es die Ansicht? Breit steht neben der Liste immer der gewählte Eintrag
    const inBin = id => useBin && data.recentlyDeleted.some(d => d.id === id);
    const exists = ({ entry, item, deleted }) => deleted ? useBin && (entry === null || inBin(entry)) : entry === null || Boolean(data.get(entry)) && (item === null || Boolean(data.get(entry).items?.some(i => i.id === item)));
    const settled = v => isSameView(v, LIST_VIEW) && !narrow() && current !== null ? viewOf({ entry: current }) : v;
    // Was verlangt war, oder die Liste mit Hinweis
    const resolve = target => target && exists(target) ? { to: target, why: null } : { to: LIST_VIEW, why: target && !target.deleted && inBin(target.entry) ? { reason: 'deleted', id: target.entry } : { reason: 'unknown' } };
    const firstEntry = last => [views.start?.(data.entries, last), last, data.entries[0]?.id].map(idOf).find(id => id !== null && data.get(id)) ?? null;
    const lastKey = `${app}.current`, readLast = () => { try { return storagePort.readNow(lastKey); } catch { return null; } };
    const keepLast = id => { try { if (id === null) storagePort.removeNow(lastKey); else storagePort.writeNow(lastKey, id); } catch { /* voll oder gesperrt: dann beginnt sie mit dem ersten Eintrag */ } };

    // Was in einem Feld des Inhalts getippt, aber noch nicht übernommen ist, geht in die Daten, bevor neu gezeichnet wird, etwa beim Drehen: setHtml lässt das Feld stehen, aber mit dem alten Text
    const taken = new WeakMap(), typed = () => { const f = document.activeElement; return f?.matches?.(TYPING_FIELD) && content?.contains(f) && f.defaultValue !== undefined && f.value !== (taken.get(f) ?? f.defaultValue) ? f : null; };
    const saveField = () => { const f = typed(); if (f) { taken.set(f, f.value); f.dispatchEvent(new Event('change', { bubbles: true })); } };
    // Zeichnen. data.view merkt sich, was gelesen wurde, auch wenn splitview von selbst neu aufbaut: Jeder Weg geht durch draw()
    const drawing = (paint, render) => {
      let now = false; const v = data.view(() => {
        if (starting === true) return;
        if (!now) { if (typed()) queueMicrotask(() => { saveField(); render(); }); else render(); return; }   // beim Zeichnen selbst darf sich nichts ändern
        now = false; try { paint(); } catch (e) { blame(e, 'navigation'); if (starting !== 'first') throw e; failure ??= e; }
      });
      return { draw: () => { now = true; try { v.draw(); } finally { now = false; } }, close: v.close };
    };
    // flow.framed setzt die Hinweisleisten ein (feedback.js), nach jedem Zeichnen wieder, auch die zu notice
    const framed = (element, paint) => { const put = flow.framed?.(element, notice); try { paint(element); } finally { put?.(); } };
    const paintList = element => view.deleted ? views.deleted?.({ element, current: view.entry }) : views.list?.({ element, current: narrow() && chosen !== current ? null : current, notice });
    const paintContent = element => view.deleted && view.entry !== null ? views.deletedEntry?.({ element, id: view.entry }) : views.entry?.({ element, entry: current === null ? null : data.get(current), notice });
    const inContent = () => view.entry !== null, parts = split
      ? [drawing(() => framed(side, paintList), () => split.render({ primary: true })), drawing(() => framed(content, paintContent), () => split.render({ secondary: true }))]
      : [drawing(() => framed(content, inContent() ? paintContent : paintList), () => parts[0].draw())];
    Object.assign(nav, { drawList: () => parts[0].draw(), drawContent: () => { saveField(); parts[1].draw(); }, hasContent: () => inContent() || current !== null });
    const redraw = () => { if (split) split.render({ keepWidth: view.deleted }); else parts[0].draw(); };

    const sync = () => places.write(levelsOf(view, { narrow: narrow(), current }));
    const changed = () => { sync(); for (const fn of [...listeners]) try { fn(); } catch (e) { report(e); } };
    // Was im Eintrag noch getippt ist, geht erst mit dem Verlassen des Felds in die Daten
    const leaveField = () => { const f = document.activeElement; if (f?.matches?.(TYPING_FIELD) && content?.contains(f)) f.blur(); };
    const openWindow = () => {
      if (view.item === null) return; const entry = data.get(view.entry); let opened = null; try { opened = views.window?.({ entry, item: entry.items.find(i => i.id === view.item) }) ?? null; } catch (e) { report(e); }
      if (!opened && windows) dismissPresented();                                  // sonst bliebe das vorige Fenster über der neuen Ansicht stehen
      const closed = () => { if (win !== opened) return; if (opened.open) { opened.on('dismiss', closed); return; } win = null; view = parentView(view); changed(); };   // open: nur neuer Inhalt im selben Fenster (replace)
      win = opened; opened?.on('dismiss', closed);
    };
    // Was im Inhalt steht. Ändert es sich, beginnt er ganz oben (R-7.4)
    const subject = () => view.deleted && view.entry !== null ? `#${view.entry}` : inContent() || !narrow() ? current : null;
    // Wechselt ohne weitere Frage. slide: schmal schiebt sich der Inhalt herein bzw. hinaus
    function move(to, { slide = false, why = null } = {}) {
      if (split) navSofort();                                                      // schiebt sich gerade noch etwas, ist es zuerst am Ziel, sonst gälte dessen Ende für die neue Ansicht
      const before = view, sameEntry = to.entry === before.entry && to.deleted === before.deleted, was = inContent(), old = subject(); win = null; leaveField();
      view = to; notice = why; if (!to.deleted && to.entry !== null) { current = chosen = to.entry; keepLast(current); }
      const now = inContent(), sliding = slide && narrow() && split && now !== was;
      trail.add(...to.item !== null ? ['open', model.items.entry] : to.deleted ? ['open', 'recentlydeleted'] : to.entry !== null ? ['open', model.entry] : ['back']);
      if (!sliding && to.item === null) { if (windows) dismissPresented(); }       // sonst macht es splitview, oder das neue Fenster tritt an die Stelle des alten
      if (sameEntry && !why) { if (to.item !== null) openWindow(); changed(); return; }
      const fresh = subject() !== null && subject() !== old, show = () => { redraw(); if (fresh && BRIEFS.scrollview) scrollview.open(null); };
      if (split && now && fresh) split.show('secondary', show, { animated: sliding });
      else if (split && was && !now && narrow()) split.show('primary', sliding ? undefined : show, { animated: sliding });
      else show();
      openWindow(); changed();
    }
    const closeNotice = () => { if (!notice) return; notice = null; redraw(); changed(); };
    async function go(target, { slide = true } = {}) {
      if (ended) return false;
      const same = () => { const { to, why } = resolve(target); return !why && isSameView(settled(to), view); };
      if (same()) { sync(); closeNotice(); return true; }
      let ok = true; if (windows) { try { ok = asksToLeave.get(windows)(); } catch (e) { ok = false; report(e); } }   // wer nicht antworten kann, verliert auch nichts
      if (ok !== true && ok !== false) { asking = true; sync(); try { ok = await ok; } catch (e) { ok = false; report(e); } finally { asking = false; } }
      if (!ok || ended) { if (!ended) { sync(); look(); } return false; }
      const { to, why } = resolve(target); move(settled(to), { slide: slide && !why, why }); return !why;
    }
    // Der gewählte Eintrag, sein Untereintrag oder die Vorschau gibt es nicht mehr. Solange etwas offen ist, bleibt alles stehen: Was hier bearbeitet wird, speichert sich zuerst und bringt den Eintrag zurück
    function look() {
      if (asking || ended || windows?.stack.length) return;
      // Bisher war nichts da, z. B. vor dem ersten Backup auf diesem Gerät: Jetzt gibt es einen aktuellen Eintrag, breit steht er gleich da
      if (current === null && data.entries.length) { current = firstEntry(null); keepLast(current); if (!isSameView(settled(view), view)) { move(settled(view)); return; } }
      const gone = current !== null && !data.get(current), elsewhere = lost && (inContent() || !narrow()); lost = false; if (!gone && exists(view)) return;
      if (gone) { const was = current; if (!view.deleted) { current = firstEntry(null); keepLast(current); move(settled(LIST_VIEW), { why: !elsewhere ? null : inBin(was) ? { reason: 'deleted', id: was } : { reason: 'unknown', elsewhere: true } }); return; } current = firstEntry(null); keepLast(current); }
      if (exists(view)) { redraw(); changed(); } else move(settled(view.deleted ? viewOf({ deleted: useBin }) : viewOf({ entry: view.entry })));
    }

    // Start: selbst neu geladen, ein Link, oder irgendein anderes Laden
    const memory = createPlace({ app, storage: storagePort }), place = memory.take();
    const places = createHistory({ app, model, single: navigator.standalone === true, onMove: to => go(to) });
    const linked = !places.isOwn && !['', '#', '#/'].includes(location.hash), want = resolve(place ? viewOf(place.view) : linked ? viewAt(location.hash, model) : LIST_VIEW);
    if (place || linked) trail.add(place ? 'reload' : 'link'); if ('scrollRestoration' in history) history.scrollRestoration = 'manual';   // sonst rollt der Browser bei Zurück selbst
    const last = readLast(); current = !want.to.deleted && want.to.entry || (data.get(place?.current ?? '') ? place.current : firstEntry(last)); view = settled(want.to); notice = want.why; if (want.to.entry !== null || place?.chosen) chosen = current;
    sync(); keepLast(null);                                                         // vor dem Zeichnen: Scheitert es an diesem Eintrag, kommt das nächste Laden nicht wieder hierher
    if (place?.sidebar === 'secondaryOnly' && !narrow()) navApp.sidebar.show(false);
    starting = 'first'; if (split && narrow() && inContent()) split.show('secondary', redraw, { animated: false }); else redraw();
    if (failure) throw failure; starting = false; keepLast(current);
    const restore = () => { restorePlace(side, place?.side); restorePlace(content, place?.content, document.scrollingElement); }; if (place) { restore(); requestAnimationFrame(restore); }
    if (view.item !== null) openWindow();

    const off = [data.on('change', ({ other }) => { lost ||= other; look(); }), windows?.on('change', ({ stack }) => { if (!stack.length) queueMicrotask(look); }),
      split?.on('willHide', ({ column }) => { if (column !== 'secondary' || !inContent()) return; leaveField(); view = view.deleted ? viewOf({ deleted: true }) : LIST_VIEW; notice = null; trail.add('back'); changed(); }),
      // Gedreht: Es ändert sich nur die Anordnung. Breit stand ‚Zuletzt gelöscht‘ neben dem Eintrag, schmal hat beides nicht Platz, dann bleibt, was zuletzt geöffnet wurde
      split?.on('collapse', ({ isCollapsed }) => {
        if (isCollapsed && view.deleted && view.entry === null) split.show('primary', () => {}, { animated: false }); else if (isCollapsed && !view.deleted && view.item === null && split.topColumn === 'primary') view = LIST_VIEW;
        else if (isCollapsed && view.item !== null && split.topColumn === 'primary') split.show('secondary', () => {}, { animated: false });
        view = settled(view); changed();
      }), places.stop, ...parts.map(p => p.close)];
    nav.stop = () => { ended = true; off.forEach(end => end?.()); };

    const open = () => Boolean(windows?.stack.length || document.activeElement?.matches?.(TYPING_FIELD));
    const reload = async () => {
      if (windows?.stack.length) return false; const f = document.activeElement; if (f?.matches?.(TYPING_FIELD)) f.blur();
      await data.save(); if (open() || ended || !data.kept) return false;
      trail.add('reload'); memory.note({ view, current, chosen: chosen === current, sidebar: split?.displayMode, side: readPlace(side), content: readPlace(content, document.scrollingElement) }); updatePort.reload(); return true;
    };
    if (description.uses.includes('application')) ownReloads.get(flow.container.get('application'))?.(reload);
    return {
      get view() { return view; }, get current() { return current; }, get notice() { return notice; }, get address() { return addressOf(view, model); },
      open: (entry, item) => go(viewOf({ entry: idOf(entry), item: idOf(item) })), openDeleted: id => go(viewOf({ entry: idOf(id), deleted: true })), back: () => { const up = parentView(view); return up && !isSameView(settled(up), view) ? go(up) : Promise.resolve(false); },
      draw: redraw, closeNotice, reload,
      on(name, fn) { if (name !== 'change') return () => {}; listeners.add(fn); return () => { listeners.delete(fn); }; },
    };
  },
  stop(flow) { navigations.get(flow)?.stop?.(); navigations.delete(flow); },
});
