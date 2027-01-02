/* ---------- Aufgabe feedback: was der Benutzer erfährt, wenn etwas nicht geklappt hat (Zentralkern-Architektur 6.6 und 6.9) ---------- */

// Nur hier wird gezeigt, was die Aufgaben davor melden. Klappt alles, ist davon nichts zu sehen:
//   app.unsaved       Leiste ‚Noch nicht gespeichert‘ oben im Inhalt, bis es gelungen ist. Gibt es die Änderung nur noch in diesem Fenster, dazu einmal ein Hinweisfenster
//   app.commands      ein Hinweisfenster, wenn ein Befehl gescheitert ist oder es den Eintrag nicht mehr gibt
//   app.journal       ein Hinweisfenster mit ‚Protokoll teilen‘, wenn derselbe Fehler heute zum dritten Mal kam. Höchstens eines am Tag, auch nach einem Neustart
//   data.unreadable   einmal je Start ein Hinweisfenster, wenn Einträge nicht lesbar sind
//   data.outdated     Leiste ‚Diese App ist schon neuer‘, aber nicht neben ‚Noch nicht gespeichert‘: Die sagt dasselbe, und ihr Knopf lädt auch neu
//   Navigation        Leiste, wenn eine Adresse nicht zu öffnen war oder ein anderes Fenster den offenen Eintrag gelöscht hat. Sie geht mit x oder dem nächsten Wechsel
// Die Leisten rollen mit dem Inhalt mit. Breit stehen sie über dem Eintrag, schmal über dem, was man gerade sieht. Navigation setzt sie mit flow.framed(Spalte, Hinweis) nach jedem Zeichnen wieder ein,
// dasselbe Element, mit Fokus und Rollstand. Sie kommen, wechseln und gehen erst, wenn weder Fenster noch Feld offen ist:
// Sonst rückte die Zeile weg, in der man gerade tippt.
// VoiceOver erfährt es sofort. Was hier an Wortlauten steht, gehört AppDesign und nicht der App, deshalb kommt es nicht aus flow.text
const UNSAVED_TITLE = 'Noch nicht gespeichert', UNSAVED_TEXTS = {
  lost: 'Deine letzte Änderung gibt es nur in diesem Fenster. Lass es offen und erstelle ein Backup.',
  VersionError: 'In einem anderen Fenster läuft schon eine neuere Fassung. ‚Erneut versuchen‘ lädt die App neu, deine Änderung bleibt.',
  QuotaExceededError: 'Der Speicher ist voll. Deine Änderung ist da, aber noch nicht gespeichert.',
  other: 'Das Speichern hat nicht geklappt. Deine Änderung ist da, aber noch nicht gespeichert.',
};
const OUTDATED_BAR = { icon: 'info', title: 'Diese App ist schon neuer', text: 'In einem anderen Fenster läuft eine neue Version. Hier wird erst nach dem Neuladen wieder gespeichert.' };
const NOTICE_BARS = {
  unknown: { icon: 'info', title: 'Dieser Eintrag ist nicht da', text: 'Der Link führt zu einem Eintrag, den es hier nicht gibt.' },
  gone: { icon: 'info', title: 'Dieser Eintrag ist nicht da', text: 'Er wurde in einem anderen Fenster gelöscht.' },   // ohne ‚Zuletzt gelöscht‘
  deleted: { icon: 'trash', title: 'Dieser Eintrag ist gelöscht', text: 'Er liegt noch in ‚Zuletzt gelöscht‘.' },
};
const COMMAND_TEXTS = { failed: 'Das hat nicht geklappt. Es wurde nichts geändert.', gone: 'Diesen Eintrag gibt es nicht mehr. Er wurde in einem anderen Fenster gelöscht.' };
const REPEAT = { title: 'Etwas klappt gerade nicht', text: 'Derselbe Fehler ist heute dreimal aufgetreten. Mit dem Protokoll lässt er sich finden. Deine Eingaben stehen nicht darin.' };
const COUNT_WORDS = ['', 'Ein', 'Zwei', 'Drei', 'Vier', 'Fünf', 'Sechs', 'Sieben', 'Acht', 'Neun', 'Zehn', 'Elf', 'Zwölf'];
const unreadableText = n => `${n === 1 ? 'Ein Eintrag konnte nicht gelesen werden und fehlt in der Liste. Er bleibt' : `${COUNT_WORDS[n] ?? n} Einträge konnten nicht gelesen werden und fehlen in der Liste. Sie bleiben`} unverändert auf diesem Gerät. Bitte lade dein letztes Backup.`;
const feedbackStop = new WeakMap();
flowTasks.push({
  id: 'feedback',
  start(flow) {
    const { app, app: { data, unsaved, commands, journal } } = flow, windows = BRIEFS.presentation ? presentation : null, split = flow.beans.includes('splitview') ? flow.container.get('splitview') : null, side = document.getElementById('side'), content = document.getElementById('app');
    // Das nächste Hinweisfenster wartet, bis das vorige zu ist (presentation)
    const tell = (title, message) => { if (BRIEFS.alert) windows.present('alert', { title, message }); }, announce = (text, title = UNSAVED_TITLE) => { if (BRIEFS.liveregion) liveregion.announce(`${title}. ${text}`); };
    const offs = [commands.on('end', ({ id, outcome }) => { if (COMMAND_TEXTS[outcome]) tell(commands.label(id), COMMAND_TEXTS[outcome]); })];

    // Gab es heute schon einen anderen Fehler dreimal, ist der Hinweis schon gekommen. Was beim Speichern scheitert, zählt nicht, das sagt schon die Leiste. Gelesen wird vorher: Teilen geht nur sofort nach dem Tippen
    const often = () => { const today = new Date().toDateString(), kinds = {}; for (const e of journal.read()) if (e.bean !== 'data' && new Date(e.at).toDateString() === today) { const kind = JSON.stringify([e.version, e.bean, e.type, e.where]); kinds[kind] = (kinds[kind] ?? 0) + 1; } return Object.values(kinds).filter(n => n >= 3).length; };
    offs.push(journal.on('repeat', async () => {
      if (journal.read().at(-1)?.bean === 'data' || !BRIEFS.alert || often() > 1) return; const info = await app.about?.read(), box = document.createElement('div'); if (!info) return;
      createNotice(box, { message: REPEAT.text, buttons: [{ id: 'repeatShare', label: 'Protokoll teilen', primary: true }, { id: 'repeatLater', label: 'Später' }] }).on('action', ({ id }) => { if (id === 'repeatShare') shareJournal(flow, info); handle.dismiss(); });
      const handle = windows.present('alert', { title: REPEAT.title, message: box });
    }));

    // Erst wenn die App läuft: Scheitert der Start, erscheint die Notansicht. Mit # beginnt, was nur AppDesign ablegt, in der Liste fehlt davon nichts
    const unreadable = data.unreadable.filter(id => !id.startsWith('#')).length, ready = () => tell('Daten nicht lesbar', unreadableText(unreadable));
    if (unreadable) { addEventListener('ad-ready', ready, { once: true }); offs.push(() => removeEventListener('ad-ready', ready)); }

    // bars: Spalte → Art → Leiste · shown: was dasteht, [Art, Grund], von oben nach unten · note: Hinweis der Navigation · said: was VoiceOver schon weiß
    const bars = new Map([side, content].filter(Boolean).map(column => [column, new Map()])); let shown = [], note = null, said = null, warned = false;
    const reason = () => !unsaved.state ? null : !unsaved.kept ? 'lost' : Object.hasOwn(UNSAVED_TEXTS, unsaved.error?.name) ? unsaved.error.name : 'other';
    const isOutdated = () => data.outdated && !reason() && !data.unsaved.length;      // die gescheiterte Änderung meldet unsaved erst gleich danach
    const noteKind = () => note.reason === 'unknown' && note.elsewhere ? 'gone' : note.reason;
    const wanted = () => [reason() && ['unsaved', reason()], isOutdated() && ['outdated', ''], note && ['notice', noteKind()]].filter(Boolean), isSame = (a, b) => JSON.stringify(a) === JSON.stringify(b);
    const calm = () => !windows?.stack.length && !document.activeElement?.matches?.(TYPING_FIELD);
    const inSight = column => !split ? column === content : split.isCollapsed ? (split.topColumn === 'primary') === (column === side) : column === content;
    const focused = column => [...bars.get(column).values()].some(({ bar }) => bar.contains(document.activeElement)) ? document.activeElement.id : null;
    const retry = async () => { if (!await unsaved.retry() && reason()) announce(UNSAVED_TEXTS[reason()]); };   // zu sehen ist es noch, aber VoiceOver sagt sonst nichts
    // Was in einer Leiste steht. run bekommt die Kennung der Schaltfläche, für ihre Sprechblase
    const specs = {
      unsaved: why => ({ icon: 'info', title: UNSAVED_TITLE, text: UNSAVED_TEXTS[why], buttons: [{ id: 'retry', label: 'Erneut versuchen', run: retry },
        ...unsaved.backup && why !== 'VersionError' ? [{ id: 'backup', label: 'Backup erstellen', run: id => unsaved.backup(`#${id}`) }] : []] }),
      outdated: () => ({ ...OUTDATED_BAR, buttons: [{ id: 'reload', label: 'Neu laden', run: () => app.navigation.reload() }] }),
      // Breit steht der gelöschte Eintrag gleich neben der Liste, schmal kommt zuerst die Liste
      notice: why => ({ ...NOTICE_BARS[why], closable: true, buttons: why === 'deleted' ? [{ id: 'deleted', label: 'Zuletzt gelöscht', run: () => app.navigation.openDeleted(split && !split.isCollapsed ? note?.id : null) }] : [] }),
    };
    const makeBar = (column, kind, why) => {
      const bar = document.createElement('div'), { icon, title, text, closable = false, buttons } = specs[kind](why), idOf = id => `${column.id}-${kind}-${id}`;
      const notice = createNotice(bar, { style: 'bar', sticky: false, icon, closable, message: `<strong>${title}</strong>`, detail: text, buttons: buttons.map(b => ({ id: idOf(b.id), label: b.label })) });
      notice.on('action', ({ id }) => { buttons.find(b => idOf(b.id) === id).run(id); }); notice.on('close', () => app.navigation.closeNotice());
      if (closable) [...bar.querySelectorAll('button')].at(-1).id = idOf('close'); return bar;   // das x, damit der Fokus beim Zeichnen bleibt
    };
    // Setzt ein, was in shown steht, und nimmt alles andere heraus
    const place = (column, show, focus) => {
      const there = bars.get(column), next = show ? shown : []; for (const [kind, { why, bar }] of [...there]) if (!next.some(s => isSame(s, [kind, why]))) { there.delete(kind); bar.remove(); }
      for (const [kind, why] of [...next].reverse()) { const { bar } = there.get(kind) ?? { bar: makeBar(column, kind, why) }; there.set(kind, { why, bar }); (column.querySelector('.rolle, .side-list') ?? column).prepend(bar); }
      if (focus) { const target = document.getElementById(focus); if (target) target.focus({ preventScroll: true }); else fokusZurueck(null); }
    };
    // Ist schon gerollt, bleibt stehen, was man gerade liest
    const steady = (column, change) => {
      const rows = column.querySelector('.rolle, .side-list') ?? column, roller = placeScroller(column, document.scrollingElement), row = roller.scrollTop > 0 ? [...rows.children].find(e => ![...bars.get(column).values()].some(({ bar }) => bar === e)) : null, top = row?.getBoundingClientRect().top;
      change(); if (row?.isConnected) roller.scrollTop += row.getBoundingClientRect().top - top;
    };
    const update = () => {
      const now = wanted(); if (isSame(now, shown) || !calm()) return; shown = now;
      for (const column of bars.keys()) { const focus = focused(column), show = shown.length > 0 && inSight(column); if (show || bars.get(column).size) steady(column, () => place(column, show, focus)); }
    };
    // Ein neuer Hinweis der Navigation. Gezeichnet wird dabei ohnehin, also steht er sofort da
    const take = next => {
      if (next === note) return; note = next; shown = [...shown.filter(([kind]) => kind !== 'notice'), ...note ? [['notice', noteKind()]] : []];
      if (note) { const { title, text } = NOTICE_BARS[noteKind()]; announce(text, title); }
    };
    flow.framed = (column, next) => {
      take(next); const focus = focused(column), roller = bars.get(column).size ? placeScroller(column) : null, y = roller?.scrollTop; for (const { bar } of bars.get(column).values()) bar.remove();
      return () => { const show = shown.length > 0 && (column !== side || split?.isCollapsed); place(column, show, focus); if (show && roller?.isConnected && roller.scrollTop < y) roller.scrollTop = y; };
    };
    const look = () => {
      const now = reason(); update(); if (!now) warned = false;
      if (now === 'lost' && !warned) { warned = true; tell(UNSAVED_TITLE, UNSAVED_TEXTS.lost); } else if (now && now !== said) announce(UNSAVED_TEXTS[now]);
      said = now;
    };
    const lookNewer = () => { look(); if (isOutdated()) announce(OUTDATED_BAR.text, OUTDATED_BAR.title); };
    const left = () => { setTimeout(update); };                                     // beim Wechsel von Feld zu Feld hat kurz keines den Fokus
    document.addEventListener('focusout', left); offs.push(unsaved.on('change', look), data.on('outdated', lookNewer), windows?.on('change', update), () => document.removeEventListener('focusout', left), () => { for (const there of bars.values()) for (const { bar } of there.values()) bar.remove(); });
    feedbackStop.set(flow, () => offs.forEach(off => off?.())); lookNewer();
  },
  stop(flow) { feedbackStop.get(flow)?.(); feedbackStop.delete(flow); },
});
