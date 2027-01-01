/* ---------- Aufgabe feedback: was der Benutzer erfährt, wenn etwas nicht geklappt hat (Zentralkern-Architektur 6.6 und 6.9) ---------- */

// Nur hier wird gezeigt, was die Aufgaben davor melden. Klappt alles, ist davon nichts zu sehen:
//   app.unsaved       Leiste ‚Noch nicht gespeichert‘ oben im Inhalt, bis es gelungen ist. Gibt es die Änderung nur noch in diesem Fenster, dazu einmal ein Hinweisfenster
//   app.commands      ein Hinweisfenster, wenn ein Befehl gescheitert ist oder es den Eintrag nicht mehr gibt
//   data.unreadable   einmal je Start ein Hinweisfenster, wenn Einträge nicht lesbar sind
// Die Leiste rollt mit dem Inhalt mit. Breit steht sie über dem Eintrag, schmal über dem, was man gerade sieht. Navigation setzt sie mit flow.framed(Spalte) nach jedem Zeichnen wieder ein,
// dasselbe Element, mit Fokus und Rollstand. Sie kommt, wechselt und geht erst, wenn weder Fenster noch Feld offen ist: Sonst rückte die Zeile weg, in der man gerade tippt.
// VoiceOver erfährt es sofort. Was hier an Wortlauten steht, gehört AppDesign und nicht der App, deshalb kommt es nicht aus flow.text
const UNSAVED_TITLE = 'Noch nicht gespeichert', UNSAVED_TEXTS = {
  lost: 'Deine letzte Änderung gibt es nur in diesem Fenster. Lass es offen und erstelle ein Backup.',
  VersionError: 'In einem anderen Fenster läuft schon eine neuere Fassung. ‚Erneut versuchen‘ lädt die App neu, deine Änderung bleibt.',
  QuotaExceededError: 'Der Speicher ist voll. Deine Änderung ist da, aber noch nicht gespeichert.',
  other: 'Das Speichern hat nicht geklappt. Deine Änderung ist da, aber noch nicht gespeichert.',
};
const COMMAND_TEXTS = { failed: 'Das hat nicht geklappt. Es wurde nichts geändert.', gone: 'Diesen Eintrag gibt es nicht mehr. Er wurde in einem anderen Fenster gelöscht.' };
const COUNT_WORDS = ['', 'Ein', 'Zwei', 'Drei', 'Vier', 'Fünf', 'Sechs', 'Sieben', 'Acht', 'Neun', 'Zehn', 'Elf', 'Zwölf'];
const unreadableText = n => `${n === 1 ? 'Ein Eintrag konnte nicht gelesen werden und fehlt in der Liste. Er bleibt' : `${COUNT_WORDS[n] ?? n} Einträge konnten nicht gelesen werden und fehlen in der Liste. Sie bleiben`} unverändert auf diesem Gerät. Bitte lade dein letztes Backup.`;
const feedbackStop = new WeakMap();
flowTasks.push({
  id: 'feedback',
  start(flow) {
    const { app: { data, unsaved, commands } } = flow, windows = BRIEFS.presentation ? presentation : null, split = flow.beans.includes('splitview') ? flow.container.get('splitview') : null, side = document.getElementById('side'), content = document.getElementById('app');
    // Das nächste Hinweisfenster wartet, bis das vorige zu ist (presentation)
    const tell = (title, message) => { if (BRIEFS.alert) windows.present('alert', { title, message }); }, announce = text => { if (BRIEFS.liveregion) liveregion.announce(`${UNSAVED_TITLE}. ${text}`); };
    const offs = [commands.on('end', ({ id, outcome }) => { if (COMMAND_TEXTS[outcome]) tell(commands.label(id), COMMAND_TEXTS[outcome]); })];

    // Erst wenn die App läuft: Scheitert der Start, erscheint die Notansicht. Mit # beginnt, was nur AppDesign ablegt, in der Liste fehlt davon nichts
    const unreadable = data.unreadable.filter(id => !id.startsWith('#')).length, ready = () => tell('Daten nicht lesbar', unreadableText(unreadable));
    if (unreadable) { addEventListener('ad-ready', ready, { once: true }); offs.push(() => removeEventListener('ad-ready', ready)); }

    const bars = new Map(); let shown = null, said = null, warned = false;   // Spalte → Leiste · shown: welcher Text dasteht · said: was VoiceOver schon weiß
    const reason = () => !unsaved.state ? null : !unsaved.kept ? 'lost' : Object.hasOwn(UNSAVED_TEXTS, unsaved.error?.name) ? unsaved.error.name : 'other';
    const calm = () => !windows?.stack.length && !document.activeElement?.matches?.(TYPING_FIELD);
    const inSight = column => !split ? column === content : split.isCollapsed ? (split.topColumn === 'primary') === (column === side) : column === content;
    const focused = bar => bar?.contains(document.activeElement) ? document.activeElement.id : null;
    const retry = async () => { if (!await unsaved.retry() && reason()) announce(UNSAVED_TEXTS[reason()]); };   // zu sehen ist es noch, aber VoiceOver sagt sonst nichts
    const makeBar = column => {
      const bar = document.createElement('div'), id = name => `${column.id}-unsaved-${name}`, backup = unsaved.backup && shown !== 'VersionError';
      createNotice(bar, { style: 'bar', sticky: false, icon: 'info', message: `<strong>${UNSAVED_TITLE}</strong>`, detail: UNSAVED_TEXTS[shown], buttons: [{ id: id('retry'), label: 'Erneut versuchen' }, ...backup ? [{ id: id('backup'), label: 'Backup erstellen' }] : []] })
        .on('action', ({ id: tapped }) => { if (tapped === id('retry')) retry(); else unsaved.backup(`#${tapped}`); });
      return bar;
    };
    const place = (column, focus) => {
      const bar = bars.get(column) ?? makeBar(column); bars.set(column, bar); (column.querySelector('.rolle, .side-list') ?? column).prepend(bar);
      if (focus) document.getElementById(focus)?.focus({ preventScroll: true });
    };
    // Ist schon gerollt, bleibt stehen, was man gerade liest
    const steady = (column, change) => {
      const roller = placeScroller(column, document.scrollingElement), row = roller.scrollTop > 0 ? (bars.get(column)?.nextElementSibling ?? column.querySelector('.rolle, .side-list')?.firstElementChild ?? column.firstElementChild) : null, top = row?.getBoundingClientRect().top;
      change(); if (row?.isConnected) roller.scrollTop += row.getBoundingClientRect().top - top;
    };
    const update = () => {
      const now = reason(); if (now === shown || !calm()) return; shown = now;
      for (const column of [side, content]) if (column) {
        const old = bars.get(column), focus = focused(old), show = now && inSight(column); if (!old && !show) continue;
        steady(column, () => { old?.remove(); bars.delete(column); if (show) place(column, focus); });
        if (focus && !bars.get(column)?.contains(document.activeElement)) fokusZurueck(null);
      }
    };
    flow.framed = column => {
      const old = bars.get(column), focus = focused(old), roller = old && placeScroller(column), y = roller?.scrollTop; old?.remove();
      return () => { if (!shown || column === side && !split?.isCollapsed) { bars.delete(column); return; } place(column, focus); if (roller?.isConnected && roller.scrollTop < y) roller.scrollTop = y; };
    };
    const look = () => {
      const now = reason(); update(); if (!now) warned = false;
      if (now === 'lost' && !warned) { warned = true; tell(UNSAVED_TITLE, UNSAVED_TEXTS.lost); } else if (now && now !== said) announce(UNSAVED_TEXTS[now]);
      said = now;
    };
    const left = () => { setTimeout(update); };                                     // beim Wechsel von Feld zu Feld hat kurz keines den Fokus
    document.addEventListener('focusout', left); offs.push(unsaved.on('change', look), windows?.on('change', update), () => document.removeEventListener('focusout', left), () => { for (const bar of bars.values()) bar.remove(); });
    feedbackStop.set(flow, () => offs.forEach(off => off?.())); look();
  },
  stop(flow) { feedbackStop.get(flow)?.(); feedbackStop.delete(flow); },
});
