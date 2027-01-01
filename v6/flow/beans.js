/* ---------- Die Beans für den Container: wie jede entsteht (Zentralkern-Architektur 6.5 und 12.4) ---------- */

// Hier steht nur, wie man eine Bean bekommt. Was sie braucht und was sich einstellen lässt, sagt ihr Steckbrief (BRIEFS). Jeder Zugriff ist eine Funktion: Fehlt die Bean im Paket,
// gibt es den Namen nicht, und niemand fragt danach.
// Diese legt ui.js beim Laden an, je Seite eine. Der Container gibt sie weiter, stellt sie ein und beendet sie nicht
const PAGE_BEANS = { alert: () => alert, appearance: () => appearance, dateformatter: () => dateformatter, expansiontooltip: () => expansiontooltip, field: () => field, highlight: () => highlight,
  largecontentviewer: () => largecontentviewer, liveregion: () => liveregion, pathmonitor: () => pathmonitor, presentation: () => presentation, scrollview: () => scrollview,
  segmentedcontrol: () => segmentedcontrol, sourcehighlight: () => sourcehighlight };
// Diese gehören zu einem Element, im Container die Angabe element: create('decimal', { element, unit: '€' })
const ELEMENT_BEANS = { autosave: () => createAutosave, datepicker: () => createDatepicker, decimal: () => createDecimal, emojibar: () => createEmojibar, guidedform: () => createGuidedform,
  longpress: () => createLongpress, navigationbar: () => createNavigationbar, notice: () => createNotice, recentlydeleted: () => createRecentlydeleted, scrollanchor: () => createScrollanchor,
  searchfield: () => createSearchfield, sidebarlist: () => createSidebarlist, swipeactions: () => createSwipeactions, textview: () => createTextview, validation: () => createValidation };
const OPTION_BEANS = { application: () => createApplication, backup: () => createBackup, commands: () => createCommands, quicklook: () => createQuicklook, splitview: () => createSplitview, storage: () => createStorage };
// Diese wirken, sobald ui.js geladen ist, und haben kein eigenes Objekt. Die Zahl der Fenster und Menüs kennt presentation
const LOADED_BEANS = { keyboardlayoutguide: null, measure: null, menu: 'presentation.present(\'menu\', …)', sheet: 'presentation.present(\'sheet\', …)' };

// Einstellungen, die sich nach dem Anlegen nicht mehr ändern lassen. Bei einer Bean, die beim Laden entsteht, kann eine App sie deshalb nicht setzen
const isFixed = (bean, name) => !Object.getOwnPropertyDescriptor(bean, name)?.set;
function beanPart(id, { scope, requires, optional, settings }) {
  const names = Object.keys(settings), part = { scope, requires, optional, defaults: {}, settings, fixed: [] };
  if (PAGE_BEANS[id]) {
    const bean = PAGE_BEANS[id]();
    // ohne defaults: Sonst überschriebe die Vorgabe, was der Benutzer schon gewählt hat, z. B. dunkel
    return { ...part, page: true, fixed: names.filter(n => isFixed(bean, n)), create: (use, options) => { for (const [n, v] of Object.entries(options)) if (bean[n] !== v) bean[n] = v; return bean; } };
  }
  if (id in LOADED_BEANS) return { ...part, page: true, create: () => { if (LOADED_BEANS[id] && scope === 'use') throw new Error(`‚${id}‘ öffnet man mit ${LOADED_BEANS[id]}`); return null; } };
  const needed = names.filter(n => settings[n].required), onElement = Boolean(ELEMENT_BEANS[id]), make = ELEMENT_BEANS[id] ?? OPTION_BEANS[id];
  // repeat und deviceOnly sind keine Einstellungen, die Bean bekommt sie als letztes: Mit repeat gibt schedule.js ihr die Uhr des Ablaufs, mit deviceOnly sagt persistence.js der Bean storage,
  // dass bei ihr nur die Einstellungen dieses Geräts liegen
  // Eine Einstellung, die heißt wie eine einmalige Bean im Steckbrief, bekommt genau diese Bean, z. B. backup bei quicklook. Was der Aufruf nennt, geht vor
  const partners = names.filter(n => [...requires, ...optional].includes(n));
  const defaults = Object.fromEntries(names.filter(n => 'default' in settings[n] && !partners.includes(n)).map(n => [n, settings[n].default]));
  return { ...part, defaults, create: (use, { element, repeat, deviceOnly, ...options }) => {
    for (const n of partners) if (options[n] === undefined && use[n] && typeof use[n] !== 'function') options[n] = use[n];
    const missing = [...onElement && !element ? ['element'] : [], ...needed.filter(n => options[n] === undefined)];
    if (missing.length) throw new Error(`‚${id}‘ braucht ${missing.map(n => `‚${n}‘`).join(', ')}`);
    return onElement ? make()(element, options, repeat) : make()(options, deviceOnly);
  } };
}

// quicklook zeigt den Abgleichbericht von backup. Keine der beiden braucht dafür die andere. Gilt beim Laden, auch für Apps ohne Beschreibung
if (BRIEFS.backup && BRIEFS.quicklook) connectReport(reportPreview);
