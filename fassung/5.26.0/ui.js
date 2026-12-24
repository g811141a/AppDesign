// AppDesign 5.26.0 · ui.js – gemeinsame Bausteine der iPad-Web-Apps von g811141a (Apple-like)
// Einbinden am Ende von <body>, vor dem Skript der App:  <script src="../AppDesign/fassung/X.Y.Z/ui.js"></script> (feste Fassung, R-10.3)
// Klassisches Skript. Seit 5.0.0 (APD-145, R-1.14) steht global nur AD: die App ruft AD.<Name>, z. B. AD.setHtml(…), AD.createSync(…), AD.alert.
//
// Die App muss bereitstellen (Schnittstelle):
//   <dialog id="dlg"></dialog> und <dialog id="msg"></dialog> im Dokument
//   optional: function onDialogOpen()                                       – wird bei jedem Öffnen eines Fensters aufgerufen
// Ihre Daten legt die App mit der AD-Bean storage an (AD.createStorage, seit 5.11.0, APD-142 Schritt 4); daraus liest ui.js settings.appearance
// ('auto' | 'light' | 'dark') und settings.glas und speichert sie – bis 5.10.0 über die globalen Namen db und save() der App.
// Von ui.js nutzt die App nur AD.<Name> mit den Namen aus schnittstelle.json (Teil app; R-1.14, Prüfung tests/schnittstelle.mjs, seit 4.64.0;
// Namensraum AD seit 5.0.0).
//
// Inhalt: Icons (ic) · esc · Beträge (money, formatEuro) · Langes Drücken (AD-Bean longpress, seit 5.12.0) · Darstellung
// (AD-Bean appearance mit Glas, seit 5.13.0) · Menüs, Sprechblasen, Fenster und Meldungen (AD-Bean presentation) · gekürzter Titel (Sprechblase, seit 4.47.0) ·
// hervorgehobene Quelle (AD-Bean sourcehighlight, seit 4.67.0) · Stapel und Befehle (AD-Beans presentation und commands, seit 5.0.0) · Hinweis-Kasten (AD-Bean notice, seit 4.70.0) · Suchfeld (AD-Bean searchfield, seit 5.6.0) · Kopfzeile (AD-Bean navigationbar, seit 5.18.0) · App: Versionsprüfung und Start (AD-Bean application, seit 5.4.0) · Fenster (openDialog, dlgHead) ·
// Speicher und Backup (AD-Beans storage und backup, seit 5.11.0) ·
// Berühren (R-3.6) und Großanzeige (R-2.6, seit 4.48.0) · Auswahl-Kapsel und Wischzeile (AD-Bean segmentedcontrol, seit 5.13.0) · Tastatur/sichtbarer Bereich (placeDialogs) · iPhone (isPhone, applyLayout) ·
// Messmodus (measureMenuItems, seit 4.26.0) · Schnellroll-Griff (seit 4.30.0) · Spalten, Navigation und Gesten (AD-Bean splitview,
// seit 5.18.0; Gesten seit 4.30.0) · Bedienungshilfen (Ansage: AD-Bean liveregion, seit 5.12.0; Eingabefelder: AD-Bean field, seit 5.18.0; Fokus und Tasten in Menüs, Sprechblasen
// und Fenstern, seit 4.35.0)
// Regeln dazu: README - Designrichtlinie allgemein.md

'use strict';
// Namensraum AD (seit 5.0.0, APD-145, R-1.14): der ganze Code steht in einer Funktion, seine Namen sind innen. Ohne eigene Einrückung, damit
// Zeilen und Stellen der Gegenproben gleich bleiben. Am Ende gibt sie AD zurück – das Einzige, was global wird.
const AD = (() => {
// Version der Bausteine (R-10.3): die App vergleicht sie beim Start mit der benötigten Fassung.
const AD_VERSION = '5.26.0';
// ‚Bewegung reduzieren‘ (R-1.9) – die eine Abfrage für alle Bausteine (seit 4.64.0, APD-135/B-4.2; vorher fünfmal eigens gebaut)
const bewegungRuhig = () => !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
// APD-129 Teil 2 (seit 4.59.2, Messung 14.11.2026 arbeit/APD-129/messung-2026-11-14-2137.txt, Zeilen 9–17, 207–216, 263–272; Designrichtlinie 13
// ‚Oberer Rand nach dem Drehen‘): iPhone vom Home-Bildschirm quer → hoch – nach der Meldung 812 bleibt env(safe-area-inset-top) noch 250–300 ms
// auf 62; alles mit --safe-top stünde so lange 62 px zu tief und spränge dann hoch. Ist das Fenster hoch und niedriger als der Bildschirm, liegt
// die Statusleiste außerhalb des Fensters: der obere Rand ist 0 (randOben). Teil B: Safaris Verschiebung nach dem Drehen im selben Ereignis
// zurück (drehRestWeg), nicht erst mit der nächsten Meldung. Beide als erste Hörer von ‚resize‘, vor allen, die messen.
// Zurückgenommen wird nur der eigene Wert (randEigen) – eine andere Angabe am Element bleibt (z. B. die Gerätewerte der Prüfung R-1.7 in hig.mjs)
let randEigen = false;
function randOben() {
  const heim = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const aus = heim && innerHeight > innerWidth && innerHeight + 1 < Math.max(screen.width, screen.height) && isPhone();
  const root = document.documentElement.style;
  if (aus) { if (root.getPropertyValue('--safe-top') !== '0px') { root.setProperty('--safe-top', '0px'); randEigen = true; return true; } }
  else if (randEigen) { randEigen = false; if (root.getPropertyValue('--safe-top') === '0px') root.removeProperty('--safe-top'); return true; }
  return false;
}
// Ändert sich der Rand, stellt placeDialogs das Fenster sofort neu (es steht über style.top, R-4.6)
addEventListener('resize', () => { if (randOben()) placeDialogs(); drehRestWeg(); });
/* ---------- Icons ---------- */

// Schaltflächen-Icons aus Lucide (ISC-Lizenz), direkt eingebettet, damit die App offline funktioniert.
const ICONS = {
  // lock, lock-open (seit 4.68.0, RLB-125): Reiselogbuch sperren und entsperren (lucide-static 1.76.0)
  'lock': '<rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
  'lock-open': '<rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 9.9-1"/>',
  'eye': '<path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"/><circle cx="12" cy="12" r="3"/>',
  'info': '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>',
  // hand (seit 4.65.0, APD-140): Symbol der Bean swipeactions im Bean-Katalog (lucide-static 1.76.0)
  'hand': '<path d="M18 11V6a2 2 0 0 0-2-2a2 2 0 0 0-2 2"/><path d="M14 10V4a2 2 0 0 0-2-2a2 2 0 0 0-2 2v2"/><path d="M10 10.5V6a2 2 0 0 0-2-2a2 2 0 0 0-2 2v8"/><path d="M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15"/>',
  'book-open': '<path d="M12 5v16"/><path d="M20.001 19A2 2 0 0022 17V5a2 2 0 00-1.999-2L16 3.002A5 5 0 0012 5a5 5 0 00-4-2H4a2 2 0 00-2 2v12a2 2 0 001.999 2H8a5 5 0 014 2 5 5 0 014-2z"/>',
  'fold-vertical': '<path d="M12 22v-6"/><path d="M12 8V2"/><path d="M4 12H2"/><path d="M10 12H8"/><path d="M16 12h-2"/><path d="M22 12h-2"/><path d="m15 19-3-3-3 3"/><path d="m15 5-3 3-3-3"/>',
  'list-chevrons-up-down': '<path d="M3 5h8"/><path d="M3 12h8"/><path d="M3 19h8"/><path d="m15 8 3-3 3 3"/><path d="m15 16 3 3 3-3"/>',
  'moon': '<path d="M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401"/>',
  'sun': '<circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/>',
  'share': '<path d="M12 2v13"/><path d="m16 6-4-4-4 4"/><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/>',
  'search': '<path d="m21 21-4.34-4.34"/><circle cx="11" cy="11" r="8"/>',
  'arrow-up-to-line': '<path d="M5 3h14"/><path d="m18 13-6-6-6 6"/><path d="M12 7v14"/>',
  'chevrons-up-down': '<path d="m7 15 5 5 5-5"/><path d="m7 9 5-5 5 5"/>',   // seit 4.30.0: Schnellroll-Griff (APD-37)
  'arrow-down-to-line': '<path d="M12 17V3"/><path d="m6 11 6 6 6-6"/><path d="M19 21H5"/>',
  'check': '<path d="M20 6 9 17l-5-5"/>',
  'sun-moon': '<path d="M12 8a2.83 2.83 0 0 0 4 4 4 4 0 1 1-4-4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.9 4.9 1.4 1.4"/><path d="m17.7 17.7 1.4 1.4"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.3 17.7-1.4 1.4"/><path d="m19.1 4.9-1.4 1.4"/>',
  'ban': '<circle cx="12" cy="12" r="10"/><path d="M4.929 4.929 19.07 19.071"/>',
  'x': '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
  'save': '<path d="M15.2 3a2 2 0 0 1 1.4.6l3.8 3.8a2 2 0 0 1 .6 1.4V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z"/><path d="M17 21v-7a1 1 0 0 0-1-1H8a1 1 0 0 0-1 1v7"/><path d="M7 3v4a1 1 0 0 0 1 1h7"/>',
  'folder-open': '<path d="m6 14 1.5-2.9A2 2 0 0 1 9.24 10H20a2 2 0 0 1 1.94 2.5l-1.54 6a2 2 0 0 1-1.95 1.5H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H18a2 2 0 0 1 2 2v2"/>',
  'plus': '<path d="M5 12h14"/><path d="M12 5v14"/>',
  'pencil': '<path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z"/><path d="m15 5 4 4"/>',
  'trash': '<path d="M10 11v6"/><path d="M14 11v6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M3 6h18"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>',
  'mic': '<path d="M12 19v3"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><rect x="9" y="2" width="6" height="13" rx="3"/>',
  'list-ordered': '<path d="M11 5h10"/><path d="M11 12h10"/><path d="M11 19h10"/><path d="M4 4h1v5"/><path d="M4 9h2"/><path d="M6.5 20H3.4c0-1 2.6-1.925 2.6-3.5a1.5 1.5 0 0 0-2.6-1.02"/>',
  'chevron-up': '<path d="m18 15-6-6-6 6"/>',
  'chevron-down': '<path d="m6 9 6 6 6-6"/>',
  'chevron-left': '<path d="m15 18-6-6 6-6"/>',
  'chevron-right': '<path d="m9 18 6-6-6-6"/>',
  'file-code': '<path d="M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z"/><path d="M14 2v5a1 1 0 0 0 1 1h5"/><path d="M10 12.5 8 15l2 2.5"/><path d="m14 12.5 2 2.5-2 2.5"/>',
  'file-text': '<path d="M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z"/><path d="M14 2v5a1 1 0 0 0 1 1h5"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/>',
  'rotate-ccw': '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>',
  'calendar': '<path d="M8 2v4"/><path d="M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/>',
  'panel-left': '<rect width="18" height="18" x="3" y="3" rx="2"/><path d="M9 3v18"/>',
  // Seit 4.15.0 (R-1.5, APD-6): Offline-Hinweis
  'wifi-off': '<path d="M12 20h.01"/><path d="M8.5 16.429a5 5 0 0 1 7 0"/><path d="M5 12.859a10 10 0 0 1 5.17-2.69"/><path d="M19 12.859a10 10 0 0 0-2.007-1.523"/><path d="M2 8.82a15 15 0 0 1 4.177-2.643"/><path d="M22 8.82a15 15 0 0 0-11.288-3.764"/><path d="m2 2 20 20"/>',
  'wifi': '<path d="M12 20h.01"/><path d="M2 8.82a15 15 0 0 1 20 0"/><path d="M5 12.859a10 10 0 0 1 14 0"/><path d="M8.5 16.429a5 5 0 0 1 7 0"/>',
  'activity': '<path d="M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2"/>',
  'circle-stop': '<circle cx="12" cy="12" r="10"/><rect x="9" y="9" width="6" height="6" rx="1"/>',
  'ellipsis': '<circle cx="12" cy="12" r="1.3"/><circle cx="19" cy="12" r="1.3"/><circle cx="5" cy="12" r="1.3"/>',
  'ellipsis-vertical': '<circle cx="12" cy="12" r="1.3"/><circle cx="12" cy="5" r="1.3"/><circle cx="12" cy="19" r="1.3"/>',
  'settings': '<path d="M9.671 4.136a2.34 2.34 0 0 1 4.659 0 2.34 2.34 0 0 0 3.319 1.915 2.34 2.34 0 0 1 2.33 4.033 2.34 2.34 0 0 0 0 3.831 2.34 2.34 0 0 1-2.33 4.033 2.34 2.34 0 0 0-3.319 1.915 2.34 2.34 0 0 1-4.659 0 2.34 2.34 0 0 0-3.32-1.915 2.34 2.34 0 0 1-2.33-4.033 2.34 2.34 0 0 0 0-3.831A2.34 2.34 0 0 1 6.35 6.051a2.34 2.34 0 0 0 3.319-1.915"/><circle cx="12" cy="12" r="3"/>'
};
// Seit 4.42.0 (APD-87, R-4.1): das Icon der Mehr-Schaltfläche trägt data-mehr – bei offenem Menü zeigt es senkrechte Punkte (mehrKippen).
// Seit 4.66.0 (APD-136 b3): ein unbekannter Name gibt einen Konsolenfehler und kein svg (vorher ein unsichtbares svg mit dem Text ‚undefined‘);
// checkWerte (Icons) prüft, dass jeder Name in ic('…') in ui.js, Vorlage und App in ICONS steht.
const ic = (name, cls = '') => {
  if (!Object.hasOwn(ICONS, name)) { console.error(`ic: unbekanntes Symbol ‚${name}‘`); return ''; }
  return `<svg class="ic ${cls}" viewBox="0 0 24 24" aria-hidden="true"${name === 'ellipsis' ? ' data-mehr' : ''}>${ICONS[name]}</svg>`;
};
// R-7.7 (seit 4.50.0, APD-30, Designrichtlinie 15.23; Testfall-Liste arbeit/APD-30 Testfall-Liste.md L-1 bis L-20): leerer Zustand wie Apple
// ContentUnavailableView – Symbol (für VoiceOver verborgen), Titel als Überschrift, Satz, optional eine getönte Schaltfläche { id, label }, die dasselbe
// auslöst wie die Schaltfläche oder der Menüpunkt, für die sie steht (die App setzt ihren onclick; Schlüssel actions). compact: Seitenleiste neben dem
// Inhalt (nur Symbol und Titel, ohne description und actions aufrufen); search: ‚Keine Treffer für ‚…‘‘ – title und description werden hier maskiert
// (Begriff als Text, nie HTML). Schlüssel englisch seit 5.0.0 (APD-145; vorher titel, satz, aktion, klein, suche).
function contentUnavailableHtml({ icon, title, description = '', actions = null, compact = false, search = false } = {}) {
  return `<div class="leer${compact ? ' klein' : ''}${search ? ' suche' : ''}">${ic(icon, 'sym')}<h3>${esc(title)}</h3>${description ? `<p>${esc(description)}</p>` : ''}`
    + `${actions ? `<button type="button" class="leer-knopf" id="${esc(actions.id)}">${esc(actions.label)}</button>` : ''}</div>`;
}
const searchUnavailableHtml = (term, compact = false) => contentUnavailableHtml({ icon: 'search', title: `Keine Treffer für ‚${term}‘`, description: 'Schreibweise prüfen oder nach etwas anderem suchen.', compact, search: true });

// Feste Elemente jeder App: <dialog id="dlg"> (Fenster) und <dialog id="msg"> (Meldungen).
const dlg = document.getElementById('dlg');
const msg = document.getElementById('msg');
let sheetDirty = null;       // Prüft, ob im offenen Fenster etwas geändert wurde

/* ---------- Hilfen ---------- */

function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
// Seit 4.7.0: Sehr lange Wörter (über 20 Zeichen, auch Reihen von Smileys) bekommen nach jedem Zeichen eine unsichtbare
// Umbruchstelle, damit sie auch in Tabellen genau am Spaltenrand umbrechen, statt über die Zelle hinauszuragen (R-6.3).
// Seit 4.8.0 nach ganzen Zeichen (Graphemen): zusammengesetzte Smileys wie 🤷🏻‍♂️ bleiben ganz. Normale Wörter bleiben ganz.
const graphemeSeg = typeof Intl !== 'undefined' && Intl.Segmenter ? new Intl.Segmenter('de', { granularity: 'grapheme' }) : null;
// Seit 5.26.0 (APD-201): sichtbare Zeichen eines Textes (ein zusammengesetzter Smiley ist eines) und nur die Smileys daraus
const graphemes = text => graphemeSeg ? Array.from(graphemeSeg.segment(text || ''), s => s.segment) : Array.from(text || '');
const isEmoji = symbol => /\p{Extended_Pictographic}/u.test(symbol);
const emojis = text => graphemes(text).filter(isEmoji);
// Seit 5.26.0 (APD-201): Rechnen mit Kalendertagen im Format JJJJ-MM-TT, unabhängig von Zeitzone und Zeitumstellung (Namen nach Foundation Calendar)
//   calendar.today() · calendar.adding(iso, days) · calendar.days(from, to) – Zahl der Tage dazwischen · calendar.isDate(text)
const calendar = (() => {
  const utc = iso => { const [y, m, d] = iso.split('-').map(Number); return Date.UTC(y, m - 1, d); }, iso = ms => new Date(ms).toISOString().slice(0, 10);
  return {
    today() { const n = new Date(); return iso(Date.UTC(n.getFullYear(), n.getMonth(), n.getDate())); },
    adding(day, days) { return iso(utc(day) + days * 864e5); },
    days(from, to) { return Math.round((utc(to) - utc(from)) / 864e5); },
    isDate(text) { return typeof text === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(text) && !Number.isNaN(Date.parse(text)); },
  };
})();
// Seit 5.26.0 (APD-201, R-6.5, R-6.6): Kachel mit Feldern statt einer Tabelle – Kopf und je Feld Bezeichnung und Wert; Felder ohne Wert fehlen. headHtml und valueHtml sind HTML der App.
//   fieldTileHtml({ headHtml, fields: [{ label, valueHtml, word }], className, attributes, interactive }) – word: die Bezeichnung ist ein Wort in normaler Schrift, sonst Emojis mit
//   mittigen Buchstaben daneben · attributes: weitere Attribute (z. B. { 'data-day': … }) · interactive: antippbar (role=button, mit Tab erreichbar)
function fieldTileHtml({ headHtml = '', fields = [], className = '', attributes = {}, interactive = false } = {}) {
  const field = f => f.valueHtml ? `<div class="kv"><span class="k ${f.word ? 'word' : ''}"><span class="l">${f.word ? f.label : f.label.replace(/\p{L}+/gu, w => `<span class="w">${w}</span>`)}</span></span><span class="v">${f.valueHtml}</span></div>` : '';
  return `<div class="box ${className}"${Object.entries(attributes).map(([k, v]) => ` ${k}="${v}"`).join('')}${interactive ? ' role="button" tabindex="0"' : ''}>
      <div class="h">${headHtml}</div>
      ${fields.map(field).join('\n      ')}
    </div>`;
}
function breakable(text) {
  return String(text ?? '').replace(/\S{21,}/gu, w => graphemes(w).join('\u200B'));
}
// Seit 4.42.0 (APD-90, R-10.5): Icon und Text eines Eintrags bleiben zusammen – ein Eintrag ist ein Block in der Zeile (.ict), die Zeile
// bricht nur zwischen den Einträgen um; ist ein Eintrag allein zu lang, bricht er im Text, nie direkt nach dem Icon (festes Leerzeichen).
const iconText = (icon, text) => `<span class="ict">${esc(icon)}\u00a0${esc(text)}</span>`;
// Seit 4.57.0 (RLB-122, R-10.5): Aufz\u00e4hlung mit Trennpunkt (z. B. \u201a8\u00d7\u2600\ufe0f \u00b7 6\u00d7\ud83c\udf27\ufe0f\u2018) \u2013 der \u201a\u00b7\u2018 bleibt am Ende der
// Zeile, umgebrochen wird nur danach, die neue Zeile beginnt mit dem n\u00e4chsten Eintrag.
// Seit 4.59.0 (RLB-121, R-10.5): auch lange Eintr\u00e4ge (z. B. Quartiere \u201aHotel Krone (120,00 \u20ac) \u00b7 \u2026\u2018). Jeder Eintrag ist ein Block (.ict.az,
// inline-block, h\u00f6chstens so breit wie die Zeile): passt er in die Zeile, bleibt er am St\u00fcck; ist er allein breiter, bricht er im Text um.
// Der \u201a\u00b7\u2018 steht mit gesch\u00fctztem Leerzeichen im Block des Eintrags davor (.az-n, nowrap) \u2013 nach einem inline-block br\u00e4che der Browser
// sonst vor dem \u201a\u00b7\u2018 um (Chromium und WebKit gemessen); ein Zusatz in Klammern (z. B. der Preis) steht ebenso darin und bleibt ganz.
// liste: Texte oder [Text, Zusatz], z. B. ['Hotel Krone', '(120,00\u00a0\u20ac)'].
function listHtml(liste) {
  return liste.map((x, i) => {
    const [text, zusatz] = Array.isArray(x) ? x : [x, ''];
    const n = (zusatz ? '\u00a0' + esc(zusatz) : '') + (i < liste.length - 1 ? '\u00a0\u00b7' : '');
    return `<span class="ict az">${esc(text)}${n ? `<span class="az-n">${n}</span>` : ''}</span>`;
  }).join(' ');
}
// Ganze Zahl mit Tausenderpunkt, z. B. 4850 → "4.850".
function thousands(n) {
  return String(Math.round(Number(n) || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}
// Betrag mit zwei Nachkommastellen wie bei Apple: "4.850,00" (ohne Währung).
function money(n) {
  const [i, d] = (Math.round((Number(n) || 0) * 100) / 100).toFixed(2).split('.');
  return thousands(i) + ',' + d;
}
function formatEuro(value) {
  return money(value) + ' €';
}

const growAll = () => dlg.querySelectorAll('textarea').forEach(ta => field.sizeToFit(ta));   // AD-Bean field

/* ---------- AD-Bean longpress: Langes Drücken (seit 5.12.0, APD-135/B-3.3 Schritt 3, R-3.5, R-1.15, R-3.6, R-1.13) ---------- */

// R-3.5 (seit 4.33.0, APD-76): langes Drücken gilt nur, solange der Finger still steht – wandert er mehr als allowableMovement oder rollt die
// Fläche um ihn herum (Smiley-Leiste seitlich ziehen), ist es abgebrochen (wie Apple). Safari meldet beim Ziehen der Leiste kein
// pointercancel – vorher fragte die Leiste nach 0,6 s, ob das Smiley unter dem Finger entfernt werden soll.
// Seit 4.48.0 (APD-105, R-3.5 ‚Anheben‘): ab liftDelay hebt sich der Eintrag an (Klasse .lifted: wächst, Schatten; ‚Bewegung reduzieren‘:
// nur Schatten) und senkt sich bei Abbruch wieder; löst das lange Drücken aus, senkt er sich und die Rückmeldung beim Berühren endet (AD-Bean highlight).
// Seit 4.48.1 (APD-106 Variante C, R-3.5): langes Drücken, das etwas entfernt (Smiley), löst erst nach 1000 ms aus (minimumPressDuration: 1000;
// Apple: Kontextmenü nach etwa 0,5 s; länger, weil Entfernen nicht rückgängig zu machen ist – Nutzer 01.11.2026). In der Kapsel hebt sich
// das Zeichen auf einem hellen Kreis mit Schatten als eigene Ebene (.lift-layer, sichtbar mit .up, beim Senken .gone) über die Leiste – die
// Kapsel schneidet sonst ab.
// Seit 4.48.2 (APD-107/S-7): der Kreis hängt im offenen Fenster (wie die Großanzeige) – an body lag er hinter dem modalen Fenster (P-88/4);
// gemessen und nachgerückt, falls das Fenster selbst verschoben ist.
// Seit 5.12.0 (APD-135/B-3.3 Schritt 3, Wortlaut arbeit/APD-135 0041 B-3.3 Schritt 3 Wortlaut Beans.md, Testfall-Liste APD-135/T-1 bis T-16): AD-Bean
// longpress, ersetzt onLongPress(btn, onLong, onTap, { entfernen }); Klassen englisch (.hebt → .lifted, .schwebt/.hoch/.weg → .lift-layer/.up/.gone).
// Namen nach Vorbild (Zusammenarbeit 1): UIKit UILongPressGestureRecognizer mit minimumPressDuration und allowableMovement.
// Schnittstelle (R-1.13, Liste der AD-Beans in Designrichtlinie 15) – die App nutzt nur diese Namen:
//   createLongpress(element, { minimumPressDuration, allowableMovement, liftDelay }) – je Element (AD.createLongpress)
//   l.disconnect() – nimmt alle Hörer ab
//   l.on('longpress', ({ element }) => …) – Frist erreicht · l.on('tap', ({ element }) => …) – kurz angetippt; on gibt eine Abmelde-Funktion zurück
const LANG_WEG = 10, LANG_HEBEN = 150, LANG_DAUER = 600;
function createLongpress(element, { minimumPressDuration = LANG_DAUER, allowableMovement = LANG_WEG, liftDelay = LANG_HEBEN } = {}) {
  const hoerer = { longpress: new Set(), tap: new Set() }, btn = element, weg = [];
  const melde = name => hoerer[name].forEach(fn => { try { fn({ element }); } catch (e) { console.error(e); } });
  const bean = {
    disconnect() { if (!(btn instanceof Element)) return; stop(); weg.forEach(([ev, fn]) => btn.removeEventListener(ev, fn)); weg.length = 0; delete btn.dataset.adBean; },
    on(name, fn) { const h = hoerer[name]; if (!h || typeof fn !== 'function') return () => {}; h.add(fn); return () => { h.delete(fn); }; },
  };
  if (!(btn instanceof Element)) { console.error('longpress: element fehlt'); return bean; }
  let timer = null, heben = null, ebene = null;
  let fired = false, x0 = 0, y0 = 0;
  const rollt = e => { if (e.target.contains?.(btn)) stop(); };
  const senken = () => {
    btn.classList.remove('lifted');
    if (ebene) { const e = ebene; ebene = null; e.classList.add('gone'); setTimeout(() => e.remove(), 200); }
  };
  const anheben = () => {
    btn.classList.add('lifted');
    if (!btn.closest('.ad-segmentedcontrol')) return;
    const r = btn.getBoundingClientRect(), d = Math.max(44, Math.min(r.width, r.height));
    ebene = document.createElement('div');
    ebene.className = 'lift-layer'; ebene.setAttribute('aria-hidden', 'true');
    ebene.style.cssText = `left:${r.left + r.width / 2 - d / 2}px;top:${r.top + r.height / 2 - d / 2}px;width:${d}px;height:${d}px;font-size:${getComputedStyle(btn).fontSize}`;
    ebene.textContent = btn.textContent;
    (btn.closest('dialog') || document.body).append(ebene);
    const r1 = ebene.getBoundingClientRect(), x1 = r.left + r.width / 2 - d / 2, y1 = r.top + r.height / 2 - d / 2;
    if (Math.abs(r1.left - x1) > 0.5 || Math.abs(r1.top - y1) > 0.5) { ebene.style.left = `${2 * x1 - r1.left}px`; ebene.style.top = `${2 * y1 - r1.top}px`; }
    requestAnimationFrame(() => requestAnimationFrame(() => ebene?.classList.add('up')));
  };
  function stop() { clearTimeout(timer); clearTimeout(heben); timer = heben = null; senken(); removeEventListener('scroll', rollt, true); }
  const hoere = (ev, fn) => { btn.addEventListener(ev, fn); weg.push([ev, fn]); };
  hoere('pointerdown', e => {
    stop();
    fired = false; x0 = e.clientX; y0 = e.clientY;
    addEventListener('scroll', rollt, { capture: true, passive: true });
    heben = setTimeout(() => { heben = null; if (!navZug?.aktiv && !swipeZieht) anheben(); }, liftDelay);
    timer = setTimeout(() => { stop(); if (navZug?.aktiv || swipeZieht) return; fired = true; highlight.clear(); melde('longpress'); }, minimumPressDuration);   // seit 4.30.0: nicht während einer Wischgeste (APD-61)
  });
  hoere('pointermove', e => { if (timer && Math.hypot(e.clientX - x0, e.clientY - y0) > allowableMovement) stop(); });
  ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => hoere(ev, stop));
  hoere('contextmenu', e => e.preventDefault());
  hoere('click', e => {
    e.preventDefault();
    if (fired) { fired = false; return; }
    melde('tap');
  });
  btn.dataset.adBean = 'longpress';
  return bean;
}

// R-2.3 (seit 4.25.0, APD-21): Suche mit mehreren Begriffen wie Mail und Notizen – Leerzeichen trennt Wörter, ein Eintrag passt,
// wenn alle darin vorkommen (Reihenfolge und Groß/klein egal); „…“ sucht eine genaue Wortfolge. Was ‚ein Eintrag‘ ist, sagt
// die App (Reiselogbuch: das ganze Reiselogbuch; gezeigt werden dann die Tage mit mindestens einem Wort).
// Seit 4.29.0 (APD-63 C2) ohne Akzente wie Apple: ‚Zurich‘ findet ‚Zürich‘ und umgekehrt – verglichen wird ohne Akzentzeichen
// (Unicode-Zerlegung, Zeichen der Klasse ‚Mark‘ entfernt); ß, ø, æ sind eigene Buchstaben und bleiben.
// Gemerkt je Text: beim Tippen werden dieselben Texte bei jedem Buchstaben wieder verglichen (APD-61/F-11: 30 Reiselogbücher unter 50 ms)
const foldMerk = new Map();
function fold(t) {
  const s = String(t ?? '');
  let f = foldMerk.get(s);
  if (f === undefined) {
    f = /^[\x00-\x7F]*$/.test(s) ? s.toLowerCase() : s.toLocaleLowerCase('de').normalize('NFD').replace(/\p{M}/gu, '');
    if (foldMerk.size > 5000) foldMerk.clear();
    foldMerk.set(s, f);
  }
  return f;
}
const QUOTES = /["„“”]/g;
function searchWords(term) {
  const out = [];
  const rest = fold(term).replace(/["„“”]([^"„“”]*)["„“”]/g, (_, w) => {
    if ((w = w.trim().replace(/\s+/g, ' '))) out.push(w);
    return ' ';
  });
  rest.replace(QUOTES, ' ').split(/\s+/).forEach(w => w && out.push(w));
  return [...new Set(out)];
}
const findsAll = (text, words) => { const t = fold(text); return words.length > 0 && words.every(w => t.includes(w)); };
const findsAny = (text, words) => { const t = fold(text); return words.some(w => t.includes(w)); };
// Buchstaben mit Akzent je Grundbuchstabe (lateinisch und griechisch), z. B. u → ùúûüũūŭůűųǔǖǘǚǜ… – für die Markierung
let akzente = null;
function mitAkzent(ch) {
  if (!akzente) {
    akzente = {};
    for (const [a, b] of [[0xC0, 0x24F], [0x370, 0x3FF], [0x1E00, 0x1EFF], [0x1F00, 0x1FFF]]) for (let cp = a; cp <= b; cp++) {
      const c = String.fromCodePoint(cp), f = fold(c);
      if (f.length === 1 && f !== c.toLocaleLowerCase('de')) akzente[f] = (akzente[f] || '') + c;
    }
  }
  return akzente[ch] || '';
}
// Alle Wörter im (bereits maskierten) Text gelb markieren, längere zuerst; aneinanderstoßende Stellen sind eine Markierung.
// Zwischen den Zeichen darf eine unsichtbare Umbruchstelle stehen (lange Wörter, R-6.3). Seit 4.29.0 trifft jeder Buchstabe
// auch seine Formen mit Akzent (ü, ú …) und angehängte Zeichen (Akzent als eigenes Zeichen, Emoji-Variante) – markiert wird
// das ganze Wort, wie es im Text steht.
// Seit 4.55.0 (APD-122, Designrichtlinie 15.2 ‚Smileys (Emoji)‘): ein Smiley wird als ganzes Zeichen markiert – mit Hautton
// (‚👍‘ trifft ‚👍🏽‘ ganz) und als Folge mit Verbinder (‚👨‘ trifft ‚👨‍👩‍👧‘ ganz); ‚👍🏽‘ trifft ‚👍‘ nicht.
const EMOJI_REST = '(?:\\p{M}|\\p{Emoji_Modifier})*(?:\\u200D\\p{Extended_Pictographic}(?:\\p{M}|\\p{Emoji_Modifier})*)*';
function markWords(html, words) {
  if (!words.length) return html;
  const pattern = [...words].sort((a, b) => b.length - a.length)
    .map(w => (esc(w).match(/&[a-z0-9#]+;|./gsu) || []).map((ch, i, alle) => {
      const v = ch.length === 1 && mitAkzent(ch);
      // nach einem Smiley am Ende des Worts (bzw. vor einem anderen Zeichen als Hautton/Verbinder) das ganze Zeichen mitnehmen
      const rest = /\p{Extended_Pictographic}/u.test(ch) && !/^(?:\p{Emoji_Modifier}|\u200D)/u.test(alle[i + 1] || '') ? EMOJI_REST : '\\p{M}*';
      return (v ? `[${ch}${v}]` : ch.replace(/[.*+?^${}()|[\]\\\/]/g, '\\$&')) + rest;
    }).join('\u200B?')).join('|');
  return html.replace(new RegExp(pattern, 'giu'), m => `<mark>${m}</mark>`).replaceAll('</mark><mark>', '');
}

// R-2.3 (seit 4.25.1, APD-24): Seite neu aufbauen, ohne das Feld mit dem Fokus zu ersetzen. Die App ruft setHtml(el, html) statt
// el.innerHTML = html. Liegt der Fokus in einem Eingabefeld darin (z. B. Suche beim Tippen), wird der neue Inhalt in den alten
// eingearbeitet: das Feld und seine Vorfahren bleiben dieselben Elemente (Fokus, Cursor, Tastatur bleiben), alles andere wird
// angeglichen. Sonst ersetzt Safari am iPhone mit dem Feld auch die Tastatur kurz – Kopf- und Suchzeile zittern bei jedem Buchstaben.
// Seit 4.27.0 (APD-28): der Rollbereich (.rolle mit id, direkt in el) bleibt dasselbe Element – nur sein Inhalt wird ersetzt. So
// bleibt der Rollstand beim Neuaufbau erhalten (wie früher der des Fensters), und ein laufender Schwung reißt nicht ab.
function setHtml(el, html) {
  if (measurement?.an) messEreignis('neuaufbau ' + (el.id || el.className || el.tagName.toLowerCase()));
  // seit 4.29.0: das ⓧ im Feld (APD-63 C3) steht nicht im neuen Inhalt – vorher heraus, danach wieder an das Feld mit Fokus
  field[FIELD_DETACH](el);
  const f = document.activeElement;
  const tpl = document.createElement('template');
  tpl.innerHTML = html;
  if (!f?.matches?.('input, textarea') || !el.contains(f) || !f.id || !tpl.content.getElementById(f.id)) {
    const alt = el.querySelector(':scope > .rolle[id]'), neu = alt && tpl.content.getElementById(alt.id);
    if (!neu || neu.parentNode !== tpl.content || !neu.matches('.rolle')) { el.innerHTML = html; return; }
    for (const { name } of [...alt.attributes]) if (!neu.hasAttribute(name)) alt.removeAttribute(name);
    for (const { name, value } of [...neu.attributes]) if (alt.getAttribute(name) !== value) alt.setAttribute(name, value);
    // nie aus dem Dokument nehmen (sonst ist der Rollstand weg): Geschwister davor und danach ersetzen, Inhalt in einem Zug
    const vorher = [...tpl.content.childNodes], i = vorher.indexOf(neu);
    for (const n of [...el.childNodes]) if (n !== alt) n.remove();
    alt.before(...vorher.slice(0, i));
    alt.after(...vorher.slice(i + 1));
    alt.replaceChildren(...neu.childNodes);
    return;
  }
  // gleich = gleiches Tag und (falls vorhanden) gleiche id; Eingabefelder außer dem mit dem Fokus werden immer ersetzt
  const same = (a, b) => a.nodeType === b.nodeType && a.nodeName === b.nodeName && (a.id || '') === (b.id || '')
    && (a === f || !a.matches?.('input, textarea, select'));
  const attrs = (a, b) => {
    for (const { name } of [...a.attributes]) if (!b.hasAttribute(name) && !(a === f && name === 'value')) a.removeAttribute(name);
    for (const { name, value } of [...b.attributes]) if (a.getAttribute(name) !== value && !(a === f && name === 'value')) a.setAttribute(name, value);
  };
  const kids = (a, b) => {
    const neu = [...b.childNodes];
    neu.forEach((nb, i) => {
      const na = a.childNodes[i];
      if (na && same(na, nb)) {
        if (na.nodeType !== 1) { if (na.nodeValue !== nb.nodeValue) na.nodeValue = nb.nodeValue; }
        else if (na !== f) { attrs(na, nb); kids(na, nb); }
        else { attrs(na, nb); const v = nb.getAttribute('value') ?? ''; if (f.tagName === 'INPUT' && f.value !== v) f.value = v; }   // z. B. x leert
      } else if (na?.contains(f)) a.insertBefore(nb, na);   // den Weg zum Feld nie entfernen
      else if (na) a.replaceChild(nb, na);
      else a.appendChild(nb);
    });
    while (a.childNodes.length > neu.length) a.removeChild(a.lastChild);
  };
  kids(el, tpl.content);
}

/* ---------- AD-Bean field: Eingabefeld, Grundlage (seit 5.18.0, APD-136 Paket 2, R-5.2, R-5.3, R-5.5, R-5.6, R-5.11, R-1.13) ---------- */

// Alles, was jedes Textfeld von selbst macht, auch ein später eingefügtes: ⓧ und Rückgängig, Cursor am Ende, Mitwachsen, Großbuchstabe, Leerzeichen, Eingabetaste
// und Fehlermeldung. Bis 5.17.0 an fünf Stellen von ui.js, dort AD.autoGrow, AD.setFieldError, AD.focusFirstInvalid (Umzug ohne neues Verhalten).
// Vorbilder (Zusammenarbeit 1): UITextField.clearButtonMode, UIView.sizeToFit() und die Web-Attribute enterkeyhint und aria-invalid.
// Schnittstelle (R-1.13, Liste der AD-Beans in Designrichtlinie 15) – die App nutzt nur diese Namen:
//   createField(root, { clearButtonMode }) – ui.js legt die eine Bean der Seite an (AD.field); root: das Dokument
//   f.clearButtonMode ('whileEditing') – 'never': kein ⓧ auf der Seite; für ein einzelnes Feld data-noclear
//   f.active (nur lesen) – das Textfeld mit dem Fokus oder null
//   f.setError(fields, element, text) – Fehlermeldung setzen, leerer Text nimmt sie weg · f.focusFirstInvalid(root) – zum ersten fehlerhaften Feld
//   f.sizeToFit(field) – ein mehrzeiliges Feld so hoch wie sein Inhalt (nur nötig, wenn die App den Wert selbst setzt)
//   f.on('clear' | 'undo', ({ field }) => …) – ⓧ bzw. Rückgängig hat gewirkt; gibt die Abmeldung zurück
// Das Zeichen ⓧ (Text löschen) – auch für die Suchfelder der App (seit 4.64.0, APD-135/B-4.2; vorher dreimal Zeichen für Zeichen gleich)
const FX_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="currentColor"/><path d="M15 9l-6 6M9 9l6 6" stroke="#fff" stroke-width="2" stroke-linecap="round"/></svg>';
const FX = 'input:is([type=text], [type=email], [type=url], [type=tel]):not([readonly], [disabled], [data-noclear]), textarea:not([readonly], [disabled], [data-noclear])';
const CE = 'input:is([type=text], [type=search], [type=email], [type=url], [type=tel], [type=number], :not([type])), textarea';
const SINGLE_LINE = 'input:not([type]), input[type=text], input[type=number], input[type=email], input[type=tel], input[type=url], input[type=password]';
const LEER_FELD = 'textarea, input[type=text], input[type=search], input:not([type])';
const blank = c => c === ' ' || c === '\t';
// Antippen von ⓧ und Rückgängig (AD-Bean field) und vom ⓧ der Suchfelder (AD-Bean searchfield), eine Stelle für beide (seit 5.19.2, APD-124, P-154/5; Name wie
// UIControl.Event.touchUpInside). Mit dem Finger wirkt das Loslassen (pointerup), nicht erst der Klick: Rollt beim Drücken etwas (die Tastatur geht auf), verwirft die
// AD-Bean highlight den Klick (P-147/6). Meldet Safari das Loslassen nicht, wirkt es TOUCH_END_MAX nach dem Aufsetzen, und das Zeichen wird wieder klein: am iPad kam bei 36 von
// 36 Berührungen von ⓧ und Pfeil kein Ende an, das Aufsetzen immer (Messung P-154/5, Auslöser unbekannt, nach einem Neustart der App ging alles). Bis 5.19.1 hielt field dafür
// touchstart an. Über 10 px gewandert: nichts. Maus, Taste und VoiceOver: click. Kommt der Klick einer Berührung nach, die schon gewirkt hat, zählt er nicht.
// Ab AX1 gehört langes Drücken auf eine Leisten-Schaltfläche der Großanzeige (R-2.6, ⓧ der Suche in der Seitenleiste): dort nur der Klick wie bei jeder anderen.
const TOUCH_END_MAX = 300;
const touchActions = new WeakMap();   // Schaltfläche → Aktion; noch einmal angemeldet (searchfield nach jedem Aufbau) ersetzt sie nur
function touchUpInside(button, action) {
  const known = touchActions.has(button);
  touchActions.set(button, action);
  if (known) return;
  let touch = null, clickOnly = false, doneAt = -Infinity;   // doneAt: Zeit der letzten Wirkung bzw. des Loslassens; Infinity = gewirkt, das Ende steht noch aus
  const moved = e => Math.hypot(e.clientX - touch.x, e.clientY - touch.y) > 10;
  const end = () => { clearTimeout(touch?.timer); touch = null; };
  const fire = at => { end(); doneAt = at; highlight.clear(); if (button.isConnected) touchActions.get(button)(); };
  button.addEventListener('pointerdown', e => {
    end();
    clickOnly = e.pointerType === 'mouse' || (document.documentElement.classList.contains('ts-ax') && button.matches(BAR_ITEMS));   // auch das Loslassen zählt dann nicht (Fund 0069/F-9: der Klick galt sonst als erledigt)
    if (clickOnly) { doneAt = -Infinity; return; }
    touch = { id: e.pointerId, x: e.clientX, y: e.clientY, timer: setTimeout(() => fire(Infinity), TOUCH_END_MAX) };
  });
  button.addEventListener('pointermove', e => { if (touch?.id === e.pointerId && moved(e)) end(); });
  button.addEventListener('pointercancel', e => { if (touch?.id === e.pointerId) end(); if (doneAt === Infinity) doneAt = performance.now(); });
  button.addEventListener('pointerup', e => {
    if (clickOnly || (touch && touch.id !== e.pointerId)) return;
    // Leeren und Zurückholen ändern die Höhe des Felds, der Inhalt rückt nach: der Klick dieser Berührung träfe dann, was jetzt unter dem Finger liegt, z. B. ↺ der
    // Smiley-Leiste oder das Häkchen (Fund 0069/F-2, seit 5.19.2). Er gehört zur Berührung und zählt nirgends.
    if (touch && !moved(e)) { klickVerschlucken(e.clientX, e.clientY); fire(performance.now()); }
    else { if (doneAt === Infinity) klickVerschlucken(e.clientX, e.clientY); end(); doneAt = performance.now(); }
  });
  button.addEventListener('keydown', () => { doneAt = -Infinity; });
  button.addEventListener('click', e => {
    e.preventDefault();
    if (touch) return;   // der Finger liegt noch: der Klick gehört zur Berührung davor
    if (doneAt === Infinity) { doneAt = -Infinity; return; }
    if (performance.now() - doneAt > 400) touchActions.get(button)();
  });
}
// Innen: die Hörer, die erst nach denen der Menüs und Fenster kommen dürfen (Reihenfolge, siehe Aufruf weiter unten)
const FIELD_LISTEN = Symbol('field: Hörer nach Menüs und Fenstern');
const FIELD_END = Symbol('field.end');   // für den Tastaturbereich: Cursor ans Ende, solange das Feld nach dem Antippen noch ohne Auswahl ist
const FIELD_DETACH = Symbol('field.detach');   // für setHtml: das ⓧ aus el nehmen, danach steht es wieder am Feld mit Fokus
function createField(root, { clearButtonMode = 'whileEditing' } = {}) {
  const hoerer = { clear: new Set(), undo: new Set() };
  const melde = (name, e) => hoerer[name].forEach(fn => { try { fn(e); } catch (x) { console.error(x); } });

  // Textfeld so hoch wie sein Inhalt (mindestens die eingestellte Höhe).
  // Seit 4.57.0 (APD-126/W-1): auch niedriger – die Höhe erst auf 0 (sonst zählen die alte Höhe bzw. rows mit), leer eine Zeile (design.css
  // min-height 44 px); der Rollstand des Bereichs bleibt, auch wenn das Feld dabei kurz niedriger ist.
  function autoGrow(ta) {
    const c = ta.closest('.dlg-body, .rolle'), y = c?.scrollTop;
    ta.style.height = '0px';
    ta.style.height = (ta.scrollHeight + 2) + 'px';
    if (c && c.scrollTop !== y) c.scrollTop = y;
  }

  // Komponente ⓧ in Textfeldern (seit 4.29.0, APD-63 C3, R-5.6) wie Apple (UIKit ‚clearButtonMode = whileEditing‘): solange ein
  // Textfeld den Fokus hat und etwas drinsteht, steht rechts darin ein graues ⓧ (wie im Suchfeld, 44 × 44 Antippfläche). Antippen
  // leert das Feld, Cursor und Tastatur bleiben; die App erfährt es über ein input-Ereignis (wie beim Löschen per Taste). Eine Schaltfläche
  // für alle Felder, gleich hinter das Feld gesetzt (rollt mit); abschaltbar mit data-noclear.
  // Seit 4.41.0 (APD-81, Testfall-Liste arbeit/APD-81 Testfall-Liste.md): auch in mehrzeiligen Feldern – oben rechts auf Höhe der
  // ersten Zeile (APD-81/F-1). Geleert wird in allen Feldern über den Bearbeiten-Befehl (Text auswählen, execCommand('delete')) – so
  // holen Undo-Taste und drei Finger den Text zurück (F-5, gemessen APD-81/M-1 bis M-4, Designrichtlinie 13); geht der Befehl nicht,
  // über den Wert wie bisher.
  // Seit 4.57.0 (APD-124, R-5.6, Muster arbeit/APD-124/index.html Variante A): Antippen leert sofort, auch mehrzeilig (keine Sprechblase
  // ‚Text löschen?‘ mehr, APD-124/E-1); die Zwischenablage bleibt seit 5.19.1, wie sie ist (P-148/1). An Stelle des ⓧ steht dann ein graues Rückgängig
  // (Lucide undo-2 als Linie, Klasse undo) – es holt den ganzen Text zurück, danach wieder das ⓧ; mit der ersten Eingabe oder wenn das
  // Feld den Fokus verliert, verfällt es (APD-124/E-2, APD-124/E-3).
  const fxBtn = document.createElement('button');
  fxBtn.type = 'button'; fxBtn.className = 'ad-field-clear'; fxBtn.dataset.adBean = 'field'; fxBtn.tabIndex = -1; fxBtn.setAttribute('aria-label', 'Eingabe löschen');
  fxBtn.innerHTML = FX_SVG;
  const FX_X = fxBtn.innerHTML;
  const FX_RUECK = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/></svg>';
  // fxRueck: nach dem Leeren merkt sich das Feld den Text – bis zur ersten Eingabe bzw. bis es den Fokus verliert
  let fxFeld = null, fxTippt = false, fxRahmen = null, fxRueck = null, fxArt = 'x', mode = 'whileEditing';
  function fxZeigen() {
    const f = document.activeElement;
    if (fxRueck && fxRueck.feld !== f && !fxTippt) fxRueck = null;   // APD-124/E-2: Fokus weg – Rückgängig verfällt
    // ⓧ mit Text; im leeren Feld, solange es einen Text zum Zurückholen hat, das Rückgängig
    const an = mode !== 'never' && f?.matches?.(FX) && (f.value !== '' || fxRueck?.feld === f) ? f : null;
    const art = an && an.value === '' ? 'undo' : 'x';
    if (art !== fxArt) { fxArt = art; fxBtn.innerHTML = art === 'undo' ? FX_RUECK : FX_X;
      fxBtn.setAttribute('aria-label', art === 'undo' ? 'Löschen widerrufen' : 'Eingabe löschen'); fxBtn.classList.toggle('undo', art === 'undo'); }
    if (fxFeld && fxFeld !== an) { fxFeld.classList.remove('ad-field-clearable'); if (fxFeld.tagName === 'TEXTAREA') autoGrow(fxFeld); }
    // Bezugsrahmen ist das Element um das Feld (sonst läge er womöglich außerhalb des Rollbereichs und das ⓧ rollte nicht mit)
    if (fxRahmen && fxRahmen !== an?.parentElement) { fxRahmen.style.position = ''; fxRahmen = null; }
    fxFeld = an;
    if (!an) { fxBtn.remove(); return; }
    // mehrzeilig: der Innenabstand rechts ändert den Umbruch – das Feld wächst gleich mit (sonst wäre die letzte Zeile abgeschnitten)
    if (!an.classList.contains('ad-field-clearable')) { an.classList.add('ad-field-clearable'); if (an.tagName === 'TEXTAREA') autoGrow(an); }
    if (fxBtn.previousSibling !== an) an.after(fxBtn);
    // jedes Mal neu setzen – ein Neuaufbau (setHtml) gleicht die Attribute des Rahmens an und nimmt es wieder weg
    const pa = an.parentElement;
    if (fxRahmen === pa || getComputedStyle(pa).position === 'static') { fxRahmen = pa; pa.style.position = 'relative'; }
    // Lage über den Ursprung des Bezugsrahmens gemessen (gleich, wo das Feld steht – Fenster, Inhalt, Tabelle)
    fxBtn.style.left = fxBtn.style.top = '0px';
    const o = fxBtn.getBoundingClientRect(), r = an.getBoundingClientRect();
    // seit 4.37.0 (APD-43 B5): mit der tatsächlichen Größe – das ⓧ wächst mit der Textgröße (R-1.10)
    // seit 5.19.1 (P-148) über die Mitte: beim Loslassen ist die Schaltfläche noch vergrößert (R-3.6), ihre Mitte bleibt dabei an ihrer Stelle
    const w = fxBtn.offsetWidth || 44, h = fxBtn.offsetHeight || 44;
    fxBtn.style.left = Math.round(r.right - w - (o.left + o.width / 2 - w / 2)) + 'px';
    // einzeilig senkrecht in der Mitte; mehrzeilig mittig auf der ersten Zeile (APD-81/F-1) – bleibt stehen, wenn das Feld wächst
    const mitte = an.tagName === 'TEXTAREA' ? r.top + fxErsteZeile(an) : r.top + r.height / 2;
    fxBtn.style.top = Math.round(mitte - h / 2 - (o.top + o.height / 2 - h / 2)) + 'px';
  }
  // Mitte der ersten Zeile, vom oberen Rand des Feldes gemessen
  function fxErsteZeile(ta) {
    const cs = getComputedStyle(ta), lh = parseFloat(cs.lineHeight) || parseFloat(cs.fontSize) * 1.2;
    return parseFloat(cs.borderTopWidth) + parseFloat(cs.paddingTop) + lh / 2;
  }
  // APD-124: Text merken, dann leeren. Nicht in die Zwischenablage (bis 5.19.0): wer kopiert, leert und einsetzt, bekam sonst den alten Text zurück (P-148/1)
  function fxLeeren(f) {
    const text = f.value;
    fxLeerenOhne(f);
    if (f.value === '') fxRueck = { feld: f, text };
  }
  // APD-124 Rückgängig: Text über den Bearbeiten-Befehl wieder einsetzen (die Undo-Taste kennt den Schritt dann auch), Cursor am Ende;
  // liefert der Befehl false, über den Wert
  function fxZurueck(f, text) {
    if (document.activeElement !== f) f.focus({ preventScroll: true });
    fxRueck = null;
    let ok = false;
    try { ok = document.execCommand('insertText', false, text); } catch {}
    if (!ok || f.value !== text) { f.value = text; f.dispatchEvent(new Event('input', { bubbles: true })); }
    try { f.setSelectionRange(text.length, text.length); } catch {}
  }
  // APD-81/F-5: über den Bearbeiten-Befehl leeren – Safari legt dafür einen Schritt zum Rückgängigmachen an, beim Setzen des Werts
  // nicht (M-1, M-2); das input-Ereignis kommt dann vom Browser. Liefert der Befehl false oder bleibt Text stehen: über den Wert.
  function fxLeerenOhne(f) {
    if (document.activeElement !== f) f.focus();
    let ok = false;
    try { f.select(); ok = document.execCommand('delete'); } catch {}
    if (ok && f.value === '') return;
    f.value = '';
    f.dispatchEvent(new Event('input', { bubbles: true }));
  }
  // Antippen: den Fokus nicht abgeben (Tastatur bleibt), leeren bzw. zurückholen (APD-124, ohne Sprechblase), die App benachrichtigen
  fxBtn.addEventListener('pointerdown', e => { fxTippt = true; e.preventDefault(); });
  fxBtn.addEventListener('mousedown', e => e.preventDefault());
  const fxTun = () => {
    fxTippt = false;
    const f = fxFeld; if (!f) return;
    const zurueck = fxArt === 'undo' && fxRueck?.feld === f;
    if (zurueck) fxZurueck(f, fxRueck.text);
    else fxLeeren(f);
    fxZeigen();
    if (zurueck) melde('undo', { field: f }); else if (f.value === '') melde('clear', { field: f });
  };
  touchUpInside(fxBtn, fxTun);
  root.addEventListener('focusin', fxZeigen);
  // APD-124/E-3: die erste Eingabe nach dem Leeren lässt das Rückgängig verfallen (danach wieder das ⓧ, ohne Text keine Schaltfläche)
  root.addEventListener('input', e => { if (fxRueck && e.target === fxRueck.feld && e.target.value !== '') fxRueck = null; queueMicrotask(fxZeigen); });
  root.addEventListener('focusout', () => setTimeout(() => { if (!fxTippt) fxZeigen(); }, 0));
  root.addEventListener('pointerup', () => setTimeout(() => { fxTippt = false; }, 400), true);
  window.addEventListener('resize', () => requestAnimationFrame(fxZeigen));
  // Größe des Feldes (Rahmen, nicht Innenraum – das ⓧ ändert den Innenabstand), im nächsten Bild: sonst meldet Safari eine Schleife
  if (window.ResizeObserver) { const ro = new ResizeObserver(() => fxFeld && requestAnimationFrame(fxZeigen)); root.addEventListener('focusin', e => { ro.disconnect(); if (e.target.matches?.(FX)) ro.observe(e.target, { box: 'border-box' }); }); }

  // ---------- Seit 4.57.0 (APD-126, Muster arbeit/APD-126/index.html): Textfelder leer einzeilig, Cursor am Ende ----------
  // APD-126/W-1 (R-5.2, 8): jedes Textfeld wächst und schrumpft beim Tippen, Einfügen und Leeren mit – in ui.js für alle Felder, die App setzt
  // nichts selbst; leer ist es eine Zeile hoch (design.css).
  root.addEventListener('input', e => { if (e.target.tagName === 'TEXTAREA') autoGrow(e.target); });
  // APD-126/W-2 (R-5.11): wird ein Feld aktiviert (Antippen, Tab, Fokus durch die App), steht der Cursor am Ende; im aktiven Feld setzt Antippen
  // ihn an die Stelle. Safari setzt den Cursor nach dem Fokus noch selbst (beim Loslassen bzw. per selectionchange) – nach Antippen und Tab kurz
  // nachsetzen (ceBis). Fokus durch die App ohne Antippen des Felds: nur einmal ans Ende – setzt die App danach selbst einen Cursor (z. B. Smiley
  // in der Zeile), bleibt er.
  let ceFeld = null, ceBis = 0, ceZeiger = null, ceTab = -1e9;
  const ceEnde = f => { try { const n = f.value.length; if (f.selectionStart !== n || f.selectionEnd !== n) f.setSelectionRange(n, n); } catch {} };
  addEventListener('pointerdown', e => { ceZeiger = { ziel: e.target, t: performance.now() }; }, { capture: true, passive: true });
  addEventListener('click', () => setTimeout(() => { ceZeiger = null; }), true);   // die Berührung ist vorbei – ein späterer Fokus durch die App ist kein Antippen
  addEventListener('keydown', e => { if (e.key === 'Tab') ceTab = performance.now(); }, true);
  addEventListener('focusin', e => {
    const f = e.target;
    if (!f.matches?.(CE)) return;
    const jetzt = performance.now(), getippt = ceZeiger?.ziel === f && jetzt - ceZeiger.t < 1500, tab = jetzt - ceTab < 500;
    ceFeld = f; ceBis = getippt || tab ? jetzt + 700 : 0;
    if (ceBis) { ceEnde(f); setTimeout(() => ceFeld === f && ceEnde(f)); return; }
    // Fokus durch die App: gleich danach ans Ende – es sei denn, die App hat selbst ausgewählt bzw. den Cursor gesetzt (select() vor focus() übernimmt
    // der Browser erst nach dem Fokus; setSelectionRange danach)
    const s0 = f.selectionStart, e0 = f.selectionEnd;
    setTimeout(() => { if (ceFeld === f && document.activeElement === f && f.selectionStart === s0 && f.selectionEnd === e0 && s0 === e0) ceEnde(f); });
  }, true);
  root.addEventListener('selectionchange', () => { const f = document.activeElement;
    if (f === ceFeld && performance.now() <= ceBis && (f.selectionStart === f.selectionEnd || f.selectionStart === 0 && f.selectionEnd === f.value.length)) ceEnde(f); });   // Tab wählt alles aus
  for (const t of ['pointerup', 'mouseup', 'touchend']) addEventListener(t, e => { if (e.target === ceFeld && performance.now() <= ceBis) setTimeout(() => ceFeld && ceEnde(ceFeld)); }, true);
  addEventListener('click', e => { if (e.target !== ceFeld || performance.now() > ceBis) return;
    setTimeout(() => { if (ceFeld) ceEnde(ceFeld); ceBis = performance.now() + 120; }); }, true);   // danach gilt Antippen wieder der Stelle
  addEventListener('focusout', e => { if (e.target === ceFeld) { ceFeld = null; ceBis = 0; } }, true);

  // R-5.3 (V10): Fehlermeldung eines oder mehrerer Felder (felder: Feld oder Liste, zeile: Element der Meldung). Mit Text: roter Rand,
  // aria-invalid, die Meldung mit den Feldern verknüpft (aria-describedby) und einmal angesagt – beim Erscheinen und bei neuem Text.
  // Ohne Text: alles weg. Ergebnis: true, solange ein Fehler steht.
  let fehlerNr = 0;
  function setFieldError(felder, zeile, text = '') {
    felder = [felder].flat().filter(Boolean);
    const alt = zeile.hidden ? '' : zeile.textContent;
    zeile.textContent = text;
    zeile.hidden = !text;
    if (!zeile.id) zeile.id = 'fieldError' + ++fehlerNr;
    for (const f of felder) {
      f.classList.toggle('ad-field-invalid', !!text);
      if (text) f.setAttribute('aria-invalid', 'true'); else f.removeAttribute('aria-invalid');
      const ids = (f.getAttribute('aria-describedby') || '').split(/\s+/).filter(x => x && x !== zeile.id);
      if (text) ids.push(zeile.id);
      if (ids.length) f.setAttribute('aria-describedby', ids.join(' ')); else f.removeAttribute('aria-describedby');
    }
    if (text && text !== alt) liveregion.announce(text);
    return !!text;
  }
  // Häkchen mit Fehler: der Abschnitt des ersten fehlerhaften Felds rollt in die Mitte (‚Bewegung reduzieren‘: springt, R-1.9),
  // danach hat das Feld den Fokus. Ergebnis: false, wenn kein Feld fehlerhaft ist.
  function focusFirstInvalid(root = dlg) {
    const f = root.querySelector('[aria-invalid="true"]');
    if (!f) return false;
    const ruhig = bewegungRuhig();
    (f.closest('.step') || f).scrollIntoView({ behavior: ruhig ? 'instant' : 'smooth', block: 'center' });
    setTimeout(() => f.focus({ preventScroll: true }), ruhig ? 0 : 350);
    return true;
  }

  // Seit 4.3.0: Der erste Buchstabe jeder Zeile (und nach . ! ?) wird groß – iOS macht das nicht zuverlässig,
  // z. B. nach einem Smiley am Zeilenanfang. Seit 4.4.0 schon vor der Eingabe (beforeinput), damit die Tastatur nicht
  // zurückschreibt. Seit 4.57.0 (APD-126/W-3, W-4, R-5.2): nach einem Vorschlag geht es klein weiter.
  function capWanted(f, pos) {
    const before = f.value.slice(f.value.lastIndexOf('\n', pos - 1) + 1, pos);
    return !/[\p{L}\p{N}]/u.test(before) || /[.!?]\s+$/.test(before);
  }
  // Seit 4.31.0 (APD-65): löscht oder ersetzt der Nutzer einen Großbuchstaben (Rücktaste, markieren und überschreiben), erzwingt die App an
  // dieser Stelle keine Großschreibung mehr – die Tastatur entscheidet (wie iOS nach einer Korrektur von Hand); data-cap-frei = Stelle.
  // Nur für genau einen Buchstaben: wer ein ganzes Wort oder Feld löscht, bekommt danach wieder Großschreibung.
  function capFrei(f, von, bis) {
    if (/^\p{Lu}$/u.test(f.value.slice(von, bis))) f.dataset.capFrei = String(von); else delete f.dataset.capFrei;   // genau ein Großbuchstabe
  }
  function capBefore(e) {
    const f = e.target;
    if (!f.matches?.('textarea, input[type=text]')) return;
    const start = f.selectionStart, end = f.selectionEnd;
    if (/^delete(ContentBackward|ContentForward)$/.test(e.inputType)) {
      if (start !== end) capFrei(f, start, end);
      else if (e.inputType === 'deleteContentBackward') capFrei(f, Math.max(0, start - 1), start);
      else capFrei(f, start, start + 1);
      return;
    }
    if (e.inputType !== 'insertText') return;
    if (start !== end) capFrei(f, start, end);
    else if (f.dataset.capFrei !== undefined && +f.dataset.capFrei !== start) delete f.dataset.capFrei;
    if (!e.data || !/^\p{Ll}/u.test(e.data)) return;
    if (f.dataset.capFrei !== undefined || !capWanted(f, start)) return;
    e.preventDefault();
    f.setRangeText(e.data.charAt(0).toLocaleUpperCase('de') + e.data.slice(1), start, end, 'end');
    f.dispatchEvent(new Event('input', { bubbles: true }));
  }
  // Rückfall, falls die Eingabe nicht abgefangen werden konnte: Buchstabe nachträglich groß machen.
  function autoCapital(e) {
    const f = e.target;
    if (e.inputType !== 'insertText' || !e.data || !f.matches?.('textarea, input[type=text]')) return;
    const pos = f.selectionStart;
    const ch = f.value.charAt(pos - 1);
    if (!/^\p{Ll}$/u.test(ch)) return;
    if (f.dataset.capFrei !== undefined && +f.dataset.capFrei === pos - 1) { delete f.dataset.capFrei; return; }   // APD-65
    if (!capWanted(f, pos - 1)) return;
    f.setRangeText(ch.toLocaleUpperCase('de'), pos - 1, pos, 'end');
  }

  function markEnterDone(n) {
    if (n.nodeType !== 1) return;
    [...(n.matches(SINGLE_LINE) ? [n] : []), ...n.querySelectorAll(SINGLE_LINE)]
      .forEach(f => { if (!f.hasAttribute('enterkeyhint')) f.setAttribute('enterkeyhint', 'done'); });
  }

  const bean = {
    get clearButtonMode() { return mode; },
    set clearButtonMode(v) { mode = v === 'never' ? 'never' : 'whileEditing'; fxZeigen(); },
    get active() { const f = document.activeElement; return f?.matches?.(CE) ? f : null; },
    setError: setFieldError,
    focusFirstInvalid,
    sizeToFit(f) { if (f?.tagName === 'TEXTAREA') autoGrow(f); },
    on(name, fn) { const h = hoerer[name]; if (!h || typeof fn !== 'function') return () => {}; h.add(fn); return () => { h.delete(fn); }; },
    [FIELD_END](f) { if (ceFeld === f && f.selectionStart === f.selectionEnd) ceEnde(f); },
    [FIELD_DETACH](el) { if (el.contains(fxBtn)) { fxBtn.remove(); queueMicrotask(fxZeigen); } },
    [FIELD_LISTEN]() {
      // R-5.5 (seit 4.19.0, APD-14): in einzeiligen Feldern bestätigt die Eingabetaste und schließt die Tastatur (‚Fertig‘, HIG);
      // mehrzeilige Felder machen einen Zeilenumbruch. Das Suchfeld (type=search) behält ‚Suchen‘ und seine eigene Eingabetaste.
      markEnterDone(document.documentElement);
      new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(markEnterDone)))
        .observe(document.documentElement, { childList: true, subtree: true });
      root.addEventListener('keydown', e => {
        if (e.key !== 'Enter' || e.isComposing || e.defaultPrevented || !e.target.matches?.(SINGLE_LINE)) return;
        e.preventDefault();
        e.target.blur();
      });
      dlg.addEventListener('beforeinput', capBefore);
      dlg.addEventListener('input', autoCapital);
      // Seit 4.31.0 (APD-64, R-5.2): keine doppelten Leerzeichen in Textfeldern (ein- und mehrzeilig, auch im Suchfeld) – ein Leerzeichen direkt
      // neben einem Leerzeichen wird nicht eingefügt; beim Einfügen werden mehrere Leerzeichen oder Tabs zu einem (Zeilenumbrüche bleiben,
      // einzeilige Felder machen aus ihnen ein Leerzeichen). Der iOS-Kurzbefehl ‚.‘ (zweimal Leertaste) ersetzt das erste Leerzeichen selbst.
      root.addEventListener('beforeinput', e => {
        const f = e.target;
        if (e.inputType !== 'insertText' || e.data !== ' ' || !f.matches?.(LEER_FELD) || f.selectionStart == null) return;
        if (blank(f.value.charAt(f.selectionStart - 1)) || blank(f.value.charAt(f.selectionEnd))) e.preventDefault();
      }, true);
      root.addEventListener('paste', e => {
        const f = e.target, t = e.clipboardData?.getData('text/plain');
        if (t == null || !f.matches?.(LEER_FELD) || f.selectionStart == null) return;
        const a = f.selectionStart, b = f.selectionEnd;
        let x = (f.matches('textarea') ? t : t.replace(/\r?\n/g, ' ')).replace(/[ \t]+/g, ' ');
        if (x.startsWith(' ') && (a === 0 ? false : blank(f.value.charAt(a - 1)))) x = x.slice(1);
        if (x.endsWith(' ') && blank(f.value.charAt(b))) x = x.slice(0, -1);
        if (x === t) return;
        e.preventDefault();
        f.setRangeText(x, a, b, 'end');
        f.dispatchEvent(new InputEvent('input', { bubbles: true, inputType: 'insertFromPaste', data: x }));   // wie vom Browser, data braucht die AD-Bean decimal (5.19.1)
      }, true);
    },
  };
  bean.clearButtonMode = clearButtonMode;
  return bean;
}
const field = createField(document);

/* ---------- AD-Bean textview: Mehrzeiliges Textfeld (seit 5.19.0, APD-149 Stufe 4, R-5.2, R-4.5, R-1.13) ---------- */

// Vorschläge und Smileys in ein mehrzeiliges Feld setzen; bis 5.18.0 appendLine und insertEmoji im Reiselogbuch (RLB-123, RLB-94, APD-126/W-4).
// ⓧ, Mitwachsen, Cursor am Ende und Großbuchstabe kommen aus der AD-Bean field.
// Namen nach Vorbild (Zusammenarbeit 1): UIKit UITextView.
// Schnittstelle (R-1.13, Liste der AD-Beans in Designrichtlinie 15) – die App nutzt nur diese Namen:
//   createTextview(textarea, { text }) – für ein vorhandenes mehrzeiliges Feld (AD.createTextview); ohne text bleibt sein Inhalt
//   t.text – lesen und setzen; das Feld wächst mit, setzen meldet nichts
//   t.appendLine(text) – Vorschlag als neue Zeile nach der letzten, auch wenn der Cursor woanders steht; leerer Text hängt eine leere Zeile an, ist die
//     letzte schon leer, keine zweite. Danach steht der Cursor am Ende; liegt die Zeile unter dem Bereich, rollt er zu ihr (R-4.5)
//   t.insertSymbol(symbol) – Smiley an der Stelle des Cursors: in einer leeren Zeile und hinter Smileys daneben, sonst in einer neuen Zeile
//   t.on('change', ({ text }) => …) – bei jeder Eingabe und nach beiden Methoden; on gibt eine Abmelde-Funktion zurück
function createTextview(textarea, { text } = {}) {
  const hoerer = { change: new Set() }, f = textarea instanceof HTMLTextAreaElement ? textarea : null;
  const melde = () => hoerer.change.forEach(fn => { try { fn({ text: f.value }); } catch (e) { console.error(e); } });
  // Die Eingabe meldet sich wie beim Tippen (input): das Feld wächst mit, das ⓧ steht richtig, ein Rückgängig nach dem Leeren verfällt (R-5.6)
  const put = (text, pos, preventScroll) => {
    f.value = text;
    f.focus({ preventScroll });
    f.setSelectionRange(pos, pos);
    f.dispatchEvent(new Event('input', { bubbles: true }));
  };
  // liegt das Ende des Felds unter dem Bereich (bei offener Tastatur endet er über ihr), rollt er so weit, dass es zu sehen ist
  const reveal = () => {
    const c = f.closest('.dlg-body, .rolle'), d = c ? f.getBoundingClientRect().bottom - (c.getBoundingClientRect().bottom - 16) : 0;
    if (d > 0) c.scrollTop += d;
  };
  const bean = {
    get text() { return f ? f.value : ''; },
    set text(v) { if (!f) return; f.value = v ?? ''; field.sizeToFit(f); },
    appendLine(text = '') {
      if (!f) return;
      const v = f.value, next = v + (v && !v.endsWith('\n') ? '\n' : '') + text;
      put(next, next.length, true);
      reveal();
    },
    insertSymbol(symbol) {
      if (!f || !symbol) return;
      const v = f.value, pos = f.selectionStart ?? v.length, start = pos ? v.lastIndexOf('\n', pos - 1) + 1 : 0, head = v.slice(start, pos);
      const alone = graphemes(head).every(g => isEmoji(g) || /^\s+$/.test(g));
      const before = alone ? v.slice(0, start) + head.trimEnd() + symbol + ' ' : v.slice(0, pos) + '\n' + symbol + ' ';
      put(before + v.slice(pos).replace(/^[ \t]+/, ''), before.length, false);   // seit 5.25.0 (APD-149/S-84, R-5.2): stand der Cursor vor einem Leerzeichen, blieben sonst zwei
    },
    on(name, fn) { const h = hoerer[name]; if (!h || typeof fn !== 'function') return () => {}; h.add(fn); return () => { h.delete(fn); }; },
  };
  if (!f) { console.error('textview: textarea fehlt'); return bean; }
  f.dataset.adBean = 'textview';
  if (text !== undefined) bean.text = text;
  f.addEventListener('input', melde);
  return bean;
}

/* ---------- AD-Bean decimal: Zahlenfeld (seit 5.19.0, APD-149 Stufe 4, R-5.1, R-5.6, R-5.8, R-1.13) ---------- */

// Ein Feld für Zahlen mit Komma: Betrag (‚4.850,00 €‘) oder Kilometer (‚12,5 km‘). Bis 5.18.0 zwei eigene Lösungen im Reiselogbuch (bindMoney, fKmDay;
// RLB-138, RLB-139, Prüfungen APD-142/T-41 bis T-50). ⓧ, Rückgängig und ‚Fertig‘ kommen aus der AD-Bean field.
// Namen nach Vorbild (Zusammenarbeit 1): Foundation NumberFormatter.
// Schnittstelle (R-1.13, Liste der AD-Beans in Designrichtlinie 15) – die App nutzt nur diese Namen:
//   createDecimal(element, { … }) – element: ein leerer Platz; steht schon ein Eingabefeld darin, nimmt die Bean dieses (setHtml behält so beim Neuaufbau das
//     Feld mit dem Fokus, R-2.3); null: nur string(), ohne Feld (AD.createDecimal)
//   maximumFractionDigits 2 · maximumIntegerDigits 9 · usesGroupingSeparator true · allowsZero true (false: 0 wird leer) · unit '' (steht rechts daneben) ·
//   placeholder '' (leer = aus den Stellen, ‚0,00‘) · minimumWidth '' (Text, der mindestens passt) · id '' · label '' (Name für VoiceOver)
//   d.value – Zahl oder null, lesen und setzen; setzen meldet nichts · d.element – das Eingabefeld (nur lesen)
//   d.string(number) – Text wie nach dem Verlassen, ohne Einheit
//   d.on('change', ({ value }) => …) – bei jeder gültigen Eingabe; on gibt eine Abmelde-Funktion zurück
// Regeln des Tippens: Ziffern und ein Komma, ein getippter Punkt gilt als Komma · ‚,5‘ wird ‚0,5‘, führende Nullen vor dem Cursor fallen weg, wenn eine Ziffer folgt · was über die Höchstzahl der Stellen
// ginge, nimmt das Feld nicht an, es bleibt wie vorher · der Cursor bleibt an seiner Ziffer · eingefügter Text ohne Leerzeichen, ‚€‘ und ‚km‘ (normalize) ·
// beim Verlassen kommen fehlende Nachkommastellen dazu.
const decimalInputs = new WeakMap();   // Eingabefeld → Hörer der Bean abnehmen (nimmt eine neue Bean dasselbe Feld)
function createDecimal(element, { maximumFractionDigits = 2, maximumIntegerDigits = 9, usesGroupingSeparator = true, allowsZero = true, unit = '', placeholder = '', minimumWidth = '',
  id = '', label = '', value = null } = {}) {
  const hoerer = { change: new Set() };
  const group = int => usesGroupingSeparator ? int.replace(/\B(?=(\d{3})+$)/g, '.') : int;
  const strip = text => text.replace(/\./g, '');   // unsere Tausenderpunkte
  const string = n => {
    if (n == null || n === '' || !Number.isFinite(Number(n)) || !allowsZero && !Number(n)) return '';
    const f = 10 ** maximumFractionDigits, [i, d] = Math.abs(Math.round(Number(n) * f) / f).toFixed(maximumFractionDigits).split('.');
    return (Number(n) < 0 && Number(i + '.' + (d || 0)) ? '-' : '') + group(i) + (d ? ',' + d : '');
  };
  // Eingefügter Text → Ziffern mit höchstens einem Komma, sonst null. Punkt und Komma da: das letzte Zeichen trennt die Nachkommastellen. Ein einzelner Punkt mit
  // genau drei Ziffern dahinter (‚1.250‘) ist ein Tausenderpunkt, sonst ein Komma; dasselbe Zeichen mehrmals trennt Tausender, aber nur vor lauter Dreiergruppen.
  // Anführungszeichen am Rand und Satzzeichen dahinter gehören nicht zum Betrag (seit 5.19.1, P-148/1: aus ‚12.50.‘ wurde 1.250,00)
  const normalize = text => {
    const s = text.replace(/\s|€|km/gi, '').replace(/^[‚‘’'"„“”«»‹›(]+|[‚‘’'"„“”«»‹›).,;:!?]+$/g, ''), count = c => s.split(c).length - 1, comma = s.lastIndexOf(','), dot = s.lastIndexOf('.');
    if (!/^[\d.,]+$/.test(s) || !/\d/.test(s)) return null;
    let at = -1;
    if (comma >= 0 && dot >= 0) at = Math.max(comma, dot);
    else if (count(',') === 1) at = comma;
    else if (count('.') === 1 && !/^[1-9]\d{0,2}\.\d{3}$/.test(s)) at = dot;
    const int = at < 0 ? s : s.slice(0, at);
    if (/[.,]/.test(int) && !/^\d+([.,])\d{3}(\1\d{3})*$/.test(int)) return null;
    return int.replace(/[.,]/g, '') + (at < 0 ? '' : ',' + s.slice(at + 1));
  };
  let input = null, last = '', number = null;   // last: der Text, wie ihn die Bean zuletzt gesetzt hat
  const show = text => { last = input.value = text;
    // Breite in Ziffern (Punkt und Komma zählen halb): der breitere aus Text und Mindestbreite, design.css rechnet den Platz für das ⓧ dazu
    input.style.setProperty('--ad-decimal-digits', Math.max(...[text, minimumWidth, input.placeholder].map(t => t.replace(/[.,]/g, '').length + (t.match(/[.,]/g) || []).length / 2))); };
  const bean = {
    get value() { return number; },
    set value(v) { const text = string(v); number = text ? Number(strip(text).replace(',', '.')) : null; if (input) show(text); },
    get element() { return input; },
    string,
    on(name, fn) { const h = hoerer[name]; if (!h || typeof fn !== 'function') return () => {}; h.add(fn); return () => { h.delete(fn); }; },
  };
  if (element === null) { bean.value = value; return bean; }
  if (!(element instanceof Element)) { console.error('decimal: element fehlt'); return bean; }
  input = element.querySelector('input') || document.createElement('input');
  decimalInputs.get(input)?.();
  for (const [k, v] of Object.entries({ type: 'text', inputmode: 'decimal', autocomplete: 'off', placeholder: placeholder || (maximumFractionDigits ? '0,' + '0'.repeat(maximumFractionDigits) : '0'), id, 'aria-label': label }))
    if (v) input.setAttribute(k, v); else input.removeAttribute(k);
  input.classList.add('ad-decimal-field');
  element.classList.add('ad-decimal'); element.dataset.adBean = 'decimal';
  [...element.childNodes].forEach(n => { if (n !== input) n.remove(); });
  if (input.parentNode !== element) element.append(input);   // ein Feld mit Fokus nicht umhängen
  if (unit) { const u = document.createElement('span'); u.className = 'ad-decimal-unit'; u.textContent = unit; element.append(u); }
  let selected = null;   // Text und Auswahl vor der Eingabe
  const select = () => { selected = { text: input.value, start: input.selectionStart ?? 0, end: input.selectionEnd ?? 0 }; };
  const typed = ({ data, inputType } = {}) => {
    // was wurde eingefügt? Auswahl vor der Eingabe (beforeinput) bzw. eingefügter Text (data) sagen es genau. Raten allein genügt nicht: ersetzt ‚12.50‘ den Betrag
    // ‚12.000,00‘, ist ‚12.‘ gleich, aber neu (seit 5.19.1, P-148/1). Fehlt beides (Löschen, Undo-Taste): davor und hinter dem Cursor steht der alte Text
    const now = input.value, caret = input.selectionStart ?? now.length, s = selected;
    selected = null;
    let after = now.slice(caret), inserted, from = 0, known = true;
    if (s && s.text === last && now.length >= s.start + last.length - s.end && now.startsWith(last.slice(0, s.start)) && now.endsWith(last.slice(s.end))) {
      from = s.start; after = last.slice(s.end);
    } else {
      if (!last.endsWith(after)) after = '';
      const to = now.length - after.length, start = data ? to - data.length : -1;
      if (start >= 0 && now.slice(start, to) === data && last.startsWith(now.slice(0, start)) && start <= last.length - after.length) from = start;
      else { known = false; const room = Math.min(last.length - after.length, to); while (from < room && last[from] === now[from]) from++; }
    }
    inserted = now.slice(from, now.length - after.length);
    let before = strip(last.slice(0, from)), rest = strip(after);
    const end = last.length - after.length;
    // Cursor gleich hinter bzw. vor unserem Tausenderpunkt: gelöscht wird die Ziffer daneben, der Punkt kommt von uns (Fund 0069/F-10, vorher blieb die Rücktaste ohne Wirkung)
    if (!inserted && last.slice(from, end) === '.') { if (inputType === 'deleteContentBackward') before = before.slice(0, -1); else if (inputType === 'deleteContentForward') rest = rest.slice(1); }
    const reject = () => { show(last); if (document.activeElement === input) input.setSelectionRange(from, inserted ? end : from); };
    // Ziffern vor dem Komma ohne führende Nullen, Nachkommastellen; null: mehr, als das Feld annimmt
    const digits = t => strip(t).split(',')[0].replace(/^0+/, '').length;
    const split = (raw, max) => {
      const [int0, dec] = raw.split(','), zeros = Math.min(raw.length - rest.length, int0.length - int0.replace(/^0+(?=\d)/, '').length), int = int0.slice(zeros);
      return digits(int) > max || dec !== undefined && (!maximumFractionDigits || dec.length > maximumFractionDigits) ? null : { int, dec };
    };
    const max = Math.max(maximumIntegerDigits, inserted ? digits(last) : 0);
    let parts;
    if (inserted.length > 1 || inserted && inputType === 'insertFromPaste') {
      // für sich gelesen, nicht mit dem Text daneben: sonst würde ‚1.25‘ vor einer ‚0‘ zu 1.250 (seit 5.19.1); ist die Stelle nur geraten (die Seite setzt value und
      // meldet input), zusammen mit dem Text daneben: aus ‚15.234,00‘ wird ‚1.234,00‘, geraten neu ist nur ‚.234,00‘
      const conflict = /[.,]/.test(inserted) && /,/.test(before + rest), read = normalize(known ? inserted : before + inserted + rest);
      if (read === null || conflict && !known) return reject();
      parts = conflict ? null : split(known ? before + read + rest : read, max);
      if (!parts && !known) return reject();
      // passt der Betrag nicht zu dem, was dasteht, ersetzt er ihn ganz (seit 5.19.1, Nutzer 23.12.2026, P-148/1)
      if (!parts) { before = rest = ''; parts = split(read, maximumIntegerDigits); }
    } else {
      if (inserted === '.') inserted = ',';   // ein getippter Punkt gilt als Komma
      if (inserted && !/[\d,]/.test(inserted)) return reject();
      const raw = before + inserted + rest;
      if (raw.split(',').length > 2) return reject();
      parts = split(raw, max);
    }
    if (!parts) return reject();
    const { int, dec } = parts;
    const text = int || dec !== undefined ? group(int || '0') + (dec === undefined ? '' : ',' + dec) : '', changed = text !== last;
    show(text);
    number = text ? Number(strip(text).replace(',', '.')) : null;
    if (number === 0 && !allowsZero) number = null;
    // Cursor: rechts von ihm stehen gleich viele Ziffern wie vorher; an einem Tausenderpunkt davor (die Rücktaste löscht dann die Ziffer)
    let pos = text.length;
    for (let n = rest.length; n > 0 && pos > 0; pos--) if (text[pos - 1] !== '.') n--;
    if (text[pos - 1] === '.') pos--;
    if (document.activeElement === input) input.setSelectionRange(pos, pos);
    if (changed) hoerer.change.forEach(fn => { try { fn({ value: number }); } catch (e) { console.error(e); } });
  };
  const leave = () => show(string(number));
  input.addEventListener('beforeinput', select); input.addEventListener('input', typed); input.addEventListener('blur', leave);
  decimalInputs.set(input, () => { input.removeEventListener('beforeinput', select); input.removeEventListener('input', typed); input.removeEventListener('blur', leave); });
  bean.value = value;
  return bean;
}

/* ---------- AD-Bean datepicker: Datumsfeld (seit 5.19.0, APD-149 Stufe 4, R-5.1, R-1.13) ---------- */

// Safaris Datumsfeld mit unserem Kalender-Icon, so breit wie das Datum. Bis 5.18.0 dateBox und fitDate im Reiselogbuch und die Klasse .datebox.
// Namen nach Vorbild (Zusammenarbeit 1): UIKit UIDatePicker, Form compact.
// Schnittstelle (R-1.13, Liste der AD-Beans in Designrichtlinie 15) – die App nutzt nur diese Namen:
//   createDatepicker(element, { value '', minimumDate '', maximumDate '', id '', label '' }) – element: ein leerer Platz; Datum als JJJJ-MM-TT (AD.createDatepicker)
//   p.value, p.minimumDate, p.maximumDate – lesen und setzen; setzen meldet nichts · p.element – das Eingabefeld (nur lesen)
//   p.on('change', ({ value }) => …) – das Datum hat sich geändert, auch geleert (''); on gibt eine Abmelde-Funktion zurück
function createDatepicker(element, { value = '', minimumDate = '', maximumDate = '', id = '', label = '' } = {}) {
  const hoerer = { change: new Set() }, input = document.createElement('input');
  // Das Datum steht in der Sprache des Geräts im Feld; gemessen wird die breiteste Schreibweise, leer ein langes Datum. In em wächst die Breite mit der Textgröße.
  const fit = () => {
    if (!input.isConnected) return;
    const cs = getComputedStyle(input), ctx = (createDatepicker.ctx ||= document.createElement('canvas').getContext('2d')), d = new Date((input.value || '2000-12-28') + 'T12:00');
    const two = { day: '2-digit', month: '2-digit', year: 'numeric' };
    ctx.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
    const w = Math.max(...[d.toLocaleDateString('de-DE', two), d.toLocaleDateString(), d.toLocaleDateString(undefined, two)].map(t => ctx.measureText(t).width));
    input.style.setProperty('--ad-datepicker-text', `${(w / parseFloat(cs.fontSize)).toFixed(3)}em`);
  };
  const limit = (name, v) => { if (v) input.setAttribute(name, v); else input.removeAttribute(name); };
  const bean = {
    get value() { return input.value; }, set value(v) { input.value = v || ''; fit(); },
    get minimumDate() { return input.min; }, set minimumDate(v) { limit('min', v); },
    get maximumDate() { return input.max; }, set maximumDate(v) { limit('max', v); },
    get element() { return input; },
    on(name, fn) { const h = hoerer[name]; if (!h || typeof fn !== 'function') return () => {}; h.add(fn); return () => { h.delete(fn); }; },
  };
  if (!(element instanceof Element)) { console.error('datepicker: element fehlt'); return bean; }
  input.type = 'date'; input.className = 'ad-datepicker-field';
  if (id) input.id = id;
  if (label) input.setAttribute('aria-label', label);
  element.classList.add('ad-datepicker'); element.dataset.adBean = 'datepicker';
  element.replaceChildren(input);
  element.insertAdjacentHTML('beforeend', ic('calendar')); element.lastElementChild.classList.add('ad-datepicker-icon');
  Object.assign(bean, { minimumDate, maximumDate, value });
  input.addEventListener('input', () => { fit(); hoerer.change.forEach(fn => { try { fn({ value: input.value }); } catch (e) { console.error(e); } }); });
  return bean;
}

/* ---------- AD-Bean dateformatter: Datum und Uhrzeit als Text (seit 5.19.0, APD-149 Stufe 4, R-10.7, R-1.13) ---------- */

// Alle Datumstexte von App und AppDesign, in der Zeitzone des Geräts. Bis 5.18.0 an fünf Stellen in ui.js und in fünf Funktionen im Reiselogbuch.
// Mit Tagen rechnen (nächster Tag, Zahl der Tage) bleibt Sache der App. Namen nach Vorbild (Zusammenarbeit 1): Foundation DateFormatter.
// Schnittstelle (R-1.13, Liste der AD-Beans in Designrichtlinie 15) – die App nutzt nur diese Namen:
//   AD.dateformatter.string(date, style, { separator ' um ' }) – date: JJJJ-MM-TT, Zeitpunkt in ms oder Date; ohne gültiges Datum ''. separator: zwischen Datum und
//     Uhrzeit bei dateTime
//   style: date 05.03.2026 · dayMonth 05.03. · weekday Do, 05.03. · full Donnerstag, 05.03.2026 · time 14:07 · dateTime 05.03.2026 um 14:07 ·
//     file 2026.03.05 · fileTime 2026.03.05 14.07 (Dateinamen, R-1.6)
function createDateformatter() {
  const WEEKDAYS = ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'];
  const two = n => String(n).padStart(2, '0');
  const STYLES = {
    date: d => `${STYLES.dayMonth(d)}${d.getFullYear()}`,
    dayMonth: d => `${two(d.getDate())}.${two(d.getMonth() + 1)}.`,
    weekday: d => `${WEEKDAYS[d.getDay()].slice(0, 2)}, ${STYLES.dayMonth(d)}`,
    full: d => `${WEEKDAYS[d.getDay()]}, ${STYLES.date(d)}`,
    time: d => `${two(d.getHours())}:${two(d.getMinutes())}`,
    dateTime: (d, separator) => `${STYLES.date(d)}${separator}${STYLES.time(d)}`,
    file: d => `${d.getFullYear()}.${two(d.getMonth() + 1)}.${two(d.getDate())}`,
    fileTime: d => `${STYLES.file(d)} ${two(d.getHours())}.${two(d.getMinutes())}`,
  };
  document.documentElement.dataset.adBean = 'dateformatter';
  return {
    string(date, style = 'date', { separator = ' um ' } = {}) {
      if (!Object.hasOwn(STYLES, style)) { console.error(`dateformatter: style ‚${style}‘ gibt es nicht`); return ''; }
      if (date == null || date === '') return '';
      // JJJJ-MM-TT ist ein Tag am Gerät: new Date('2026-03-05') wäre Mitternacht in UTC, westlich davon also der Vortag
      const day = typeof date === 'string' && date.match(/^(\d{4})-(\d{2})-(\d{2})$/);
      const d = day ? new Date(day[1], day[2] - 1, day[3]) : new Date(date);
      return Number.isNaN(d.getTime()) ? '' : STYLES[style](d, separator);
    },
  };
}
const dateformatter = createDateformatter();

/* ---------- Bedienungshilfen (seit 4.35.0, APD-43 Teil 1: R-1.8 VoiceOver, R-4.7 Hardware-Tastatur, R-5.3, R-3.4) ---------- */

/* ---------- AD-Bean liveregion: Ansage (seit 5.12.0, APD-135/B-3.3 Schritt 3, R-1.8, R-1.13) ---------- */

// R-1.8 (V9, V13): Ergebnisse höflich ansagen – VoiceOver liest sie, sobald es fertig gesprochen hat. Der Ansage-Bereich (.live-region,
// aria-live="polite") liegt im obersten offenen Fenster (Meldung bzw. Fenster – außerhalb eines modalen Fensters hört VoiceOver nichts), sonst auf der
// Seite. delay (ms, seit 5.0.0; vorher warten): erst nach einer Pause (Suche beim Tippen: 700); eine neue Ansage ersetzt eine wartende. Gleicher Text noch
// einmal: der Bereich wird erst geleert, damit VoiceOver ihn wieder liest. ‚Automatisch gespeichert‘ wird nie angesagt (V11).
// Seit 5.12.0 (APD-135/B-3.3 Schritt 3, Wortlaut arbeit/APD-135 0041 B-3.3 Schritt 3 Wortlaut Beans.md, APD-135/T-8): AD-Bean liveregion, ersetzt
// announce(text, { delay }); Klasse englisch (.ansage → .live-region). Vorbild (Zusammenarbeit 1): ARIA ‚live region‘ mit aria-live="polite".
// Schnittstelle (R-1.13, Liste der AD-Beans in Designrichtlinie 15) – die App nutzt nur diese Namen:
//   createLiveregion(root) – ui.js legt die eine Bean der Seite an (AD.liveregion); root: der Ort ohne offenes Fenster (document.body)
//   l.announce(text, { delay }) – höflich ansagen
function createLiveregion(root) {
  let ansageUhr = 0;
  const ansageBereich = () => {
    const host = msg.open ? msg : dlg.open ? dlg : root;
    let a = host.querySelector(':scope > .live-region');
    if (!a) { a = document.createElement('div'); a.className = 'live-region'; a.dataset.adBean = 'liveregion'; a.setAttribute('aria-live', 'polite'); a.setAttribute('aria-atomic', 'true'); host.append(a); }
    return a;
  };
  return {
    announce(text, { delay = 0 } = {}) {
      clearTimeout(ansageUhr);
      ansageUhr = setTimeout(() => {
        const a = ansageBereich();
        a.textContent = '';
        ansageUhr = setTimeout(() => { ansageBereich().textContent = text; }, 50);
      }, delay);
    },
  };
}
const liveregion = createLiveregion(document.body);

// R-3.4 / R-4.7 (K6, K9): der Fokusring steht nur bei Bedienung mit der Tastatur – html.tastatur ab einer Taste zum Bewegen
// (Tab, Pfeile, Esc, Eingabe, Leertaste …), weg bei jeder Berührung bzw. jedem Klick. Textfelder haben nie einen Ring (design.css):
// `:focus-visible` trifft bei ihnen auch beim Antippen zu (gemessen in WebKit und Chromium), der Cursor zeigt den Fokus.
const BEWEG_TASTEN = /^(Tab|Escape|Enter|ArrowUp|ArrowDown|ArrowLeft|ArrowRight|Home|End|PageUp|PageDown| )$/;
addEventListener('keydown', e => { if (BEWEG_TASTEN.test(e.key) && !(e.key === ' ' && e.target.matches?.('input, textarea'))) document.documentElement.classList.add('tastatur'); }, true);
addEventListener('pointerdown', () => document.documentElement.classList.remove('tastatur'), true);
// Fokus ohne Rollen (R-7.3); Ziele, die sonst keinen Fokus nehmen (Kopfzeile, Titel), bekommen tabindex -1 (nicht mit Tab erreichbar)
const FOKUSBAR = 'button:not(:disabled), a[href], input:not(:disabled):not([type=hidden]), textarea:not(:disabled), select:not(:disabled), [tabindex]:not([tabindex="-1"])';
function focus(el) {
  if (!el?.isConnected || !el.getClientRects().length || el.closest('[inert]')) return false;
  if (!el.matches('button, a[href], input, textarea, select, [tabindex]')) el.tabIndex = -1;
  el.focus({ preventScroll: true });
  return document.activeElement === el;
}
// V5, V6: nach Menü bzw. Sprechblase zurück auf ihre Schaltfläche; gibt es sie nicht mehr, auf die Kopfzeile (Fenster bzw. Seite)
// R-1.8 (seit 4.50.1, APD-112): nach dem Schließen eines Fensters bzw. einer Meldung zurück auf die Schaltfläche bzw. die Zeile, die es
// öffnete (sel: gemerkte Schaltfläche, sonst das Element, das beim Öffnen den Fokus hatte) – baut die App neu auf, das neue Element mit derselben
// Kennung; gibt es keins: die Kopfzeile des Fensters darunter bzw. der Seite. Hat die App bzw. der Browser den Fokus schon sinnvoll gesetzt
// (ein Element außerhalb geschlossener Fenster) oder ist ein Menü bzw. eine Sprechblase offen, bleibt er dort. Ring nur mit der Tastatur (K6).
let dlgVorher = null, msgVorher = null;
function wiederFinden(el) {
  if (!el || el === document.body) return null;
  if (el.isConnected) return el.closest('dialog:not([open])') ? null : el;
  const key = el.id ? '#' + CSS.escape(el.id) : el.dataset?.id ? `.${CSS.escape(el.classList[0] || '')}[data-id="${CSS.escape(el.dataset.id)}"]`
    : el.dataset?.day ? `[data-day="${CSS.escape(el.dataset.day)}"]` : '';
  return key ? document.querySelector(key) : null;
}
function fokusNachFenster(sel, vorher) {
  const a = document.activeElement;
  if (a && a !== document.body && a.isConnected && !a.closest('dialog:not([open])')) return;
  if (document.querySelector('.menu, .pop')) return;
  const k = (sel && document.querySelector(sel)) || wiederFinden(vorher);
  if (k && focus(k)) return;
  if (dlg.open) focus(dlg.querySelector('.dlg-head h3') || dlg);
  else focus(document.querySelector('#app .ad-navigationbar, .ad-navigationbar'));
}
function fokusZurueck(anchor, host) {
  const a = anchor && liveAnchor(anchor);
  if (a && focus(a)) return;
  if (host?.matches?.('dialog[open]')) focus(host.querySelector('.dlg-head h3') || host);
  else focus(document.querySelector('#app .ad-navigationbar, .ad-navigationbar'));
}
// R-1.4 (V7): bei offenem Menü und offener Sprechblase ist alles außerhalb für VoiceOver und Tastatur gesperrt (inert) – die übrigen
// Teile des Fensters bzw. der Seite; frei bleiben genau die übergebenen Teile und alles, was danach dazukommt (Untermenü).
function sperreAusser(host, frei) {
  const gesperrt = [...host.children].filter(c => !frei.includes(c) && !c.inert && c.tagName !== 'SCRIPT' && c.tagName !== 'STYLE');
  gesperrt.forEach(c => { c.inert = true; });
  return () => gesperrt.forEach(c => { c.inert = false; });
}
// R-4.7: Tasten für das oberste Menü bzw. die oberste Sprechblase – solange eins offen ist, bekommt es jede Taste zuerst
const tastenStapel = [];
// der Stapel zeigt das Hinweisfenster der Seite selbst (AD-Bean alert, showModal ohne Eintrag auf dem Stapel) – nur innen, nicht in der Schnittstelle
const OHNE_STAPEL = Symbol('ohne Stapel');
document.addEventListener('keydown', e => { const h = tastenStapel.at(-1); if (h && !e.defaultPrevented) h(e); }, true);
const verbrauchen = e => { e.preventDefault(); e.stopImmediatePropagation(); };
const istAbbruch = e => e.key === 'Escape' || (e.metaKey && e.key === '.');

/* ---------- Speicher der Seite (AD-Bean storage, seit 5.11.0) ---------- */

// Seit 5.11.0 (APD-142 Schritt 4, APD-142/W-21): Darstellung und Glas stehen in den Daten der AD-Bean storage – das eine Exemplar der Seite (AD.storage, unten
// im Abschnitt der Bean angelegt). Ohne storage (Prüfseite ohne App) gilt ‚auto‘, Glas ein, und nichts wird gespeichert.
let storage = null;
const pageStorage = () => storage;   // für createBackup (dort heißt die Eigenschaft ebenso storage)

/* ---------- AD-Bean appearance: Darstellung mit Glas (seit 5.13.0, APD-135 Schritt 4, R-1.2, R-3.9, R-1.13) ---------- */

// Wie Apple: die App folgt der Darstellung des iPads; im Mehr-Menü lässt sie sich übersteuern.
// Seit 4.43.0 (APD-92, R-1.2): ‚Darstellung ›‘ steht im Mehr-Menü der Seitenleiste (iPhone: Startliste) nach Backup erstellen und
// Backup laden – nie im Menü eines Eintrags, denn sie gilt für die ganze App; rechts grau der aktuelle Wert, Untermenü mit Häkchen.
// Seit 4.54.0 (APD-120, Testfall-Liste arbeit/APD-120 Testfall-Liste.md APD-120/J-1 bis J-13, Variante A): darunter als eigene Gruppe der Schalter ‚Glas‘ –
// das Menü bleibt beim Umschalten offen; aus macht Schwebendes deckend wie ‚Transparenz reduzieren‘ (R-3.9; die Einstellung des iPads kommt in Safari nicht
// an, Designrichtlinie 13). settings.glas: fehlt = noch keine Wahl auf diesem Gerät (Glas ein); beim Laden eines Backups gilt der Wert aus der Datei nur
// dann (AD-Bean backup, seit 5.11.0).
// Seit 5.13.0 (APD-135 Schritt 4, Wortlaut arbeit/APD-135 0045 Schritt 4 Wortlaut Beans.md, Testfall-Liste APD-135/T-33 bis T-46): AD-Bean appearance, ersetzt
// AD.appearanceMenuItem und AD.applyTheme; statt render() der App aufzurufen meldet sie das Ereignis change (die App: AD.appearance.on('change', render)).
// Klassen an <html> (R-1.13): ad-appearance-light bzw. ad-appearance-dark – genau eine (bis 5.12.1 das Attribut data-theme) – und
// ad-appearance-reduced-transparency (bis 5.12.1 ohne-glas). Gespeichert bleibt wie bisher settings.appearance ('auto' | 'light' | 'dark') und settings.glas
// (R-9.2). Namen nach Vorbild (Zusammenarbeit 1): CSS color-scheme und prefers-color-scheme, SwiftUI colorScheme und preferredColorScheme(_:) ('auto' statt
// nil, der gespeicherte Wert), prefers-reduced-transparency bzw. navigator.preferences.reducedTransparency (ein = Glas aus).
// Schnittstelle (R-1.13, Liste der AD-Beans in Designrichtlinie 15) – die App nutzt nur diese Namen:
//   createAppearance(root, { preferredColorScheme, reducedTransparency }) – ui.js legt die eine Bean der Seite an (AD.appearance); root: <html>, dort stehen
//     die Klassen; preferredColorScheme ('auto') und reducedTransparency (aus) gelten, solange nichts gewählt bzw. kein storage da ist
//   a.preferredColorScheme – 'auto' (folgt dem Gerät) · 'light' · 'dark'; setzen speichert über AD.storage (ohne storage nur auf dieser Seite) und meldet change
//   a.reducedTransparency – ein = Schwebendes deckend (Schalter ‚Glas‘ aus); gilt je Gerät; setzen speichert und meldet change
//   a.colorScheme (nur lesen) – 'light' oder 'dark', was gerade gilt
//   a.menuItem() – ‚Darstellung ›‘ fürs Mehr-Menü · a.refresh() – Darstellung aus den Einstellungen neu anwenden (Start, nach dem Laden eines Backups)
//   a.on('change', fn) – nach jedem Umschalten und wenn das Gerät bei ‚Automatisch‘ wechselt; fn bekommt { colorScheme, preferredColorScheme, reducedTransparency }
const APPEARANCES = { auto: 'Automatisch', light: 'Hell', dark: 'Dunkel' };
const darkQuery = window.matchMedia?.('(prefers-color-scheme: dark)');
function createAppearance(root, { preferredColorScheme = 'auto', reducedTransparency = false } = {}) {
  const hoerer = { change: new Set() };
  // ohne storage gilt die Wahl nur auf dieser Seite – nichts wird gespeichert
  const eigen = { preferredColorScheme, reducedTransparency };
  const einstellungen = () => storage?.data?.settings;
  const anwenden = () => {
    const dunkel = bean.colorScheme === 'dark';
    root.classList.toggle('ad-appearance-dark', dunkel);
    root.classList.toggle('ad-appearance-light', !dunkel);
    root.classList.toggle('ad-appearance-reduced-transparency', bean.reducedTransparency);
  };
  const melde = () => { const e = { colorScheme: bean.colorScheme, preferredColorScheme: bean.preferredColorScheme, reducedTransparency: bean.reducedTransparency };
    hoerer.change.forEach(fn => { try { fn(e); } catch (x) { console.error(x); } }); };
  const bean = {
    get preferredColorScheme() { const s = einstellungen(), v = s ? s.appearance : eigen.preferredColorScheme; return v in APPEARANCES ? v : preferredColorScheme; },
    set preferredColorScheme(v) {
      if (!(v in APPEARANCES)) return;
      const s = einstellungen();
      if (s) { s.appearance = v; storage.save(); } else eigen.preferredColorScheme = v;
      anwenden(); melde();
    },
    get reducedTransparency() { const s = einstellungen(); return s ? (typeof s.glas === 'boolean' ? !s.glas : reducedTransparency) : eigen.reducedTransparency; },
    set reducedTransparency(v) {
      const s = einstellungen();
      if (s) { s.glas = !v; storage.save(); } else eigen.reducedTransparency = !!v;
      anwenden(); melde();
    },
    get colorScheme() { const p = bean.preferredColorScheme; return p === 'auto' ? (darkQuery?.matches ? 'dark' : 'light') : p; },
    menuItem() {
      return { icon: 'sun-moon', label: 'Darstellung', value: APPEARANCES[bean.preferredColorScheme],
        submenu: [...Object.entries(APPEARANCES).map(([k, l]) => ({ tick: bean.preferredColorScheme === k, label: l, act: () => { bean.preferredColorScheme = k; } })),
          'sep', { schalter: !bean.reducedTransparency, label: 'Glas', act: an => { bean.reducedTransparency = !an; } }] };
    },
    refresh() { anwenden(); },
    on(name, fn) { const h = hoerer[name]; if (!h || typeof fn !== 'function') return () => {}; h.add(fn); return () => { h.delete(fn); }; },
  };
  darkQuery?.addEventListener?.('change', () => { if (bean.preferredColorScheme === 'auto') { anwenden(); melde(); } });
  root.dataset.adBean = 'appearance';
  return bean;
}
const appearance = createAppearance(document.documentElement);

/* ---------- Rahmen und Rollbereich (seit 4.27.0, APD-28, R-2.1) ---------- */

// Die Seite rollt nie, nur der Inhalt. Die App baut #app als Rahmen aus festen Zeilen: oben die Kopfzeile (AD-Bean navigationbar,
// mit Suchzeile), darunter der Rollbereich <div class="rolle" id="rolle">…Inhalt…</div>. Der Rahmen ist so hoch wie der sichtbare
// Bereich (--vv-h, Variante B1) und endet über der Tastatur. Weil das Fenster nicht rollt, hat Safari beim Tippen nichts zu
// verschieben (APD-27: jedes Rollen des Fensters bei offener Tastatur verschob den sichtbaren Bereich, der Ausgleich kam 2 Bilder
// zu spät; Muster APD-28 und Versuch APD-28/M-1 am iPhone: 0 px). Alle Bausteine (Leiste, R-3.2, R-7.3, R-7.4, R-8.1, Messmodus) rollen
// nur über die AD-Bean scrollview; die App ruft nie window.scrollTo. Ohne Rollbereich (App noch nicht umgebaut)
// rollt wie bisher das Fenster.
/* ---------- AD-Bean scrollview: Rollbereich der Seite (seit 5.20.0, APD-136 Paket 3, R-2.1, R-2.7, R-3.2, R-7.3, R-7.4, R-8.1, R-1.10, R-1.13) ---------- */

// Bis 5.19.0 scrollView mit openAt, keepPlace, fabTop, fabEnd und onRoll; das Markup der Kapsel ‚Nach oben / Ans Ende‘ (#toTop, #toEnd) schrieb jede App selbst.
// Name und scrollsToTop nach Vorbild (Zusammenarbeit 1): UIKit UIScrollView; contentSizeCategory: UITraitCollection.preferredContentSizeCategory.
// Schnittstelle (R-1.13, Liste der AD-Beans in Designrichtlinie 15) – die App nutzt nur diese Namen:
//   createScrollview(root, { scrollsToTop, scrollButtons, fastScroll }) – ui.js legt die eine Bean der Seite an (AD.scrollview); root: Ort von Kapsel und Griff
//     (document.body), scrollsToTop: Titel antippen rollt nach oben (R-2.7), scrollButtons: Kapsel ‚Nach oben / Ans Ende‘ (R-3.2), fastScroll: Schnellroll-Griff
//   s.element, s.y, s.max, s.remaining (nur lesen) – Rollbereich, Lage, größte Lage, Abstand zum Ende
//   s.contentSizeCategory (nur lesen) – Textgröße 'normal', 'xxl' (ab 21 px) oder 'ax' (ab 28 px, R-1.10)
//   s.to(y, smooth), s.by(d), s.end(smooth), s.stop() – rollen und anhalten
//   s.open(element) – Lage beim Öffnen (R-7.4): das Element steht direkt unter dem Kopf, null = ganz oben
//   s.keepPlace(change) – ändert die App die Anordnung selbst, bleibt oben derselbe Eintrag (R-8.1)
//   s.on('scroll' | 'contentSizeCategoryChange', fn) – { y }, höchstens einmal je Bild · { contentSizeCategory }; gibt die Abmelde-Funktion zurück
// Die App nennt mit data-day bzw. data-keep, welche Einträge oben stehen bleiben, und mit data-marke, wie der Griff sie beschriftet.
const SCROLLVIEW_PART = Symbol('scrollview: Teile für andere Bausteine von ui.js');
function createScrollview(root, { scrollsToTop = true, scrollButtons = true, fastScroll = true } = {}) {
  const listeners = { scroll: new Set(), contentSizeCategoryChange: new Set() };
  const emit = (name, data) => { for (const fn of [...listeners[name]]) { try { fn(data); } catch (e) { console.error(e); } } };
  // Ereignis scroll: höchstens einmal je Bild, mit der Lage in diesem Bild
  let scrollFrame = 0;
  const announceScroll = () => { if (!listeners.scroll.size || scrollFrame) return; scrollFrame = requestAnimationFrame(() => { scrollFrame = 0; emit('scroll', { y: bean.y }); }); };
  // Rollen hören (Fenster und Rollbereich): scroll-Ereignisse von Elementen steigen nicht auf – deshalb in der Einfangphase.
  const onRoll = fn => window.addEventListener('scroll', e => { if (e.target === document || e.target === bean.element) fn(e); }, { capture: true, passive: true });

  /* Seite still, solange ein Fenster offen ist (R-7.3) */

  // Seite sperren, solange ein Fenster offen ist: Wischen wirkt nur im Fenster (seit 4.2.0).
  // R-7.3 (seit 4.18.0, APD-13): Solange ein Fenster offen ist, steht die Seite dahinter still. Safari schiebt beim Öffnen der
  // Tastatur trotz overflow: hidden die ganze Seite und schiebt sie nicht zurück – deshalb wird der Scrollstand beim Öffnen
  // gemerkt und beim Schließen genau wiederhergestellt (position: fixed ginge nicht: der Tabellenkopf ist sticky).
  // Seit 4.23.1 (P-51/5): zusätzlich die oberste Zeile unter der Leiste samt Abstand in px – nach dem Schließen und dem
  // Neuaufbau durch die App steht genau sie wieder dort (auch wenn Safari die Seite für die Tastatur verschoben hat).
  // Seit 4.23.2 (P-52/2–4): die Zeile wird nach dem Schließen 1,5 s lang festgehalten – Safari rollt, während die Tastatur
  // zugeht, die Seite noch einmal bzw. ändert die Fensterhöhe; jede solche Bewegung wird sofort zurückgenommen. Ein Tippen
  // oder Wischen des Nutzers beendet das Festhalten. Auch nach ‹ › im Fenster steht die Liste wie beim Öffnen (Wunsch des Nutzers).
  let lockY = null, lockTop = null, holdTop = null, holdUntil = 0;
  function lockAnchor() {
    if (bean.y < 4) return null;
    const edge = keepEdge();
    const e = [...document.querySelectorAll(KEEP_SEL)].find(x => x.getClientRects().length && x.getBoundingClientRect().bottom > edge + 1);
    return e ? { sel: keepKey(e), top: e.getBoundingClientRect().top - edge } : null;
  }
  function alignTop(a) {
    if (!a) return;
    const e = [...document.querySelectorAll(KEEP_SEL.split(', ').map(s => `${s.split(' ')[0]} ${a.sel}`).join(', '))].find(x => x.getClientRects().length);
    const d = e ? Math.round(e.getBoundingClientRect().top - keepEdge() - a.top) : 0;
    bean.by(d);
  }
  function lockPage() {
    if (lockY === null) { lockY = bean.y; lockTop = lockAnchor(); holdTop = null; }
    document.documentElement.classList.add('locked');
  }
  function unlockPage() {
    if (dlg.open || msg.open) return;
    document.documentElement.classList.remove('locked');
    if (lockY === null) return;
    const y = lockY, a = lockTop;
    lockY = null; lockTop = null;
    // gedreht, während das Fenster offen war (R-8.1) – nur eine neue Breite zählt: die Tastatur ändert die Höhe
    if (innerWidth !== keepWidth) return restoreTop();
    keepHeight = innerHeight;
    if (Math.round(bean.y) !== Math.round(y)) bean.to(y);
    holdTop = a; holdUntil = performance.now() + 1500; alignTop(a);
  }
  // Festhalten nach dem Schließen: bei jeder Bewegung (Neuaufbau, Safari, Tastatur) die Zeile zurück an ihren Platz.
  function holdAlign() {
    if (!holdTop) return;
    if (performance.now() > holdUntil) { holdTop = null; return; }
    alignTop(holdTop);
  }
  function listenHold() {
    onRoll(holdAlign);
    window.addEventListener('resize', holdAlign, { passive: true });
    window.visualViewport?.addEventListener('resize', holdAlign);
    window.visualViewport?.addEventListener('scroll', holdAlign);
    ['touchstart', 'wheel', 'mousedown'].forEach(t => window.addEventListener(t, () => { if (!dlg.open && !msg.open) holdTop = null; }, { passive: true, capture: true }));
  }

  /* Titel antippen (R-2.7) */

  // R-2.7 (seit 4.49.0, APD-62 / APD-38/T-43, Testfall-Liste arbeit/APD-62 Titel antippen Testfall-Liste und Wortlaut.md H-1 bis H-10): Titel
  // antippen = nach oben – kurzes Antippen des Titels rollt den zugehörigen Bereich sanft ganz nach oben: Kopfzeile (15.3) den Inhalt,
  // Seitenleiste (15.4) ihre Liste, Fenster-Kopfzeile (15.8) den Inhalt des Fensters. Ersatz für das Antippen der Statusleiste bei Apple,
  // das in der Home-Bildschirm-App für eigene Rollbereiche nicht wirkt (Abweichung, Designrichtlinie 16). Schon oben: nichts. Ein Tipp oder
  // Wischen während des Rollens hält es an; ‚Bewegung reduzieren‘: sofort oben (Inhalt blendet über wie bei ‚Nach oben‘, R-1.9). Kein Rollen
  // nach langem Drücken (R-2.5) und während eines Seitenwechsels bzw. Zurückwischens (R-7.5). Der Titel bleibt Überschrift (R-1.8).
  const TITEL_OBEN = [['.ad-navigationbar-title', () => bean.element || document.scrollingElement],
    ['.side-head .ttl, .side-head > h2', t => t.closest('#side')?.querySelector('.side-list')],
    ['.dlg-head h3', t => t.closest('dialog')?.querySelector('.dlg-body')]];
  let titelTipp = null, titelRollt = null;
  // Eigenes Rollen Bild für Bild statt scrollTo smooth: Chromium hält ein weiches Rollen unter Last nicht verlässlich an, WebKit gar nicht
  // (bean.stop) – hier heißt Anhalten nur ‚kein weiteres Bild‘, in beiden Browsern gleich (H-6). Seit 4.57.0 (R-1.12, APD-127/B-5) mit der
  // Feder aus Notizen über 0,5 s (bis 4.56.0 kubisch auslaufend in 0,3 bis 0,7 s je nach Weg).
  function titelRoll(el) {
    const y0 = el.scrollTop, t0 = performance.now(), dauer = GLEIT_AUF_MS, lauf = titelRollt = { el };
    const f = jetzt => {
      if (titelRollt !== lauf || !el.isConnected) return;
      const k = Math.min(1, (jetzt - t0) / dauer);
      el.scrollTop = y0 * (1 - gleitFeder(k));
      if (k < 1) requestAnimationFrame(f); else titelRollt = null;
    };
    requestAnimationFrame(f);
  }
  const titelRollHalt = () => { titelRollt = null; };
  // H-6: jeder Tipp bzw. jedes Wischen hält das Rollen an – und löst wie bei Apple sonst nichts aus (der Klick danach entfällt)
  let titelHaltKlick = false;
  function listenTitle() {
    addEventListener('pointerdown', e => {
      titelHaltKlick = !!titelRollt; titelRollHalt();
      titelTipp = e.isPrimary && e.button <= 0 && e.target.closest?.(TITEL_OBEN.map(([s]) => s).join(', ')) ? performance.now() : null;
    }, true);
    addEventListener('wheel', titelRollHalt, { capture: true, passive: true });
    addEventListener('click', e => { if (titelHaltKlick) { titelHaltKlick = false; e.preventDefault(); e.stopImmediatePropagation(); } }, true);
    ['pointercancel', 'keydown'].forEach(t => addEventListener(t, () => { titelHaltKlick = false; }, true));   // gewischt bzw. Taste: kein Klick, der zu sperren wäre
    // Seit 4.49.1 (APD-109, Usertest P-90, Messung tests/messungen/2026-11-02 iPad quer Titel antippen Messmodus.txt; Designrichtlinie 13): am
    // document, nicht am window – Safari schickt den Klick auf den Titel (kein antippbares Element) nur, wenn er, ein Element darüber oder das
    // document einen Hörer hat; am iPad kam er sonst nie an (Kopfzeile, Seitenleiste), am iPhone nur, weil die Kopfzeile tabindex hat (R-1.8).
    document.addEventListener('click', e => {
      const start = titelTipp; titelTipp = null;
      if (!scrollsToTop) return;
      if (start === null || performance.now() - start >= 600 || e.defaultPrevented) return;   // nur kurzes Antippen (R-2.5: lang = Blase)
      if (navZug?.aktiv || sheetDrag?.aktiv || /(^|\s)(nav-|sheet-gliding|sheet-dragging)/.test(document.documentElement.className)) return;
      const treffer = TITEL_OBEN.find(([s]) => e.target.closest?.(s));
      const el = treffer && treffer[1](e.target.closest(treffer[0]));
      if (!el || el.scrollTop <= 0) return;   // H-4: schon oben
      const los = weich => { if (weich) titelRoll(el); else el.scrollTo({ top: 0, behavior: 'instant' }); };
      if (el === bean.element || el === document.scrollingElement) nachTastatur(() => rolleSpringt(los));
      else los(!bewegungRuhig());
    });
  }

  /* Oberster Eintrag bleibt: Drehen, Fenstergröße, Seitenleiste (R-8.1) */

  // R-8.1 (seit 4.11.2): Beim Drehen (und jeder anderen Größenänderung) bleibt oben derselbe Eintrag stehen. Safari kennt
  // keinen Scroll-Anker – ohne Hilfe springt die Seite, weil sich die Höhen beim Drehen ändern. Gemerkt wird beim Scrollen
  // der oberste sichtbare Eintrag unter der Leiste (Elemente mit data-day bzw. data-keep) samt Abstand; nach einer
  // Größenänderung (auch nach dem Neuaufbau durch die App) wird er wieder an dieselbe Stelle gerückt.
  const KEEP_SEL = '#app [data-day], #app [data-keep]';
  // Als Drehen zählt eine neue Breite oder eine um mehr als 150 px andere Höhe (Leisten von Safari ändern sie weniger).
  let keepTop = null, keepWidth = innerWidth, keepHeight = innerHeight, keepBusy = false;
  // Seit 4.59.3 (APD-133, R-8.1): die zuletzt mit resize gemeldete Größe. Das Fenster kann die neue Größe schon haben, bevor ihr resize ankommt
  // (WebKit der Prüfumgebung unter Last, rund 200 ms). Lief das von der Zwischengröße geplante restoreTop in dieser Lücke, galt das Drehen als
  // erledigt; baute die App danach um und rutschte der Rollbereich ans Ende, überschrieb rememberTop das Gedächtnis mit ‚ganz am Ende‘.
  // restoreTop übernimmt deshalb nur die gemeldete Größe – bis das resize da ist, bleibt keepTurned() wahr und rememberTop gesperrt.
  let keepMeldW = innerWidth, keepMeldH = innerHeight;
  // Seit 5.10.0 (APD-142/W-3, AD-Bean scrollanchor): eine Erkennung des Drehens für ui.js – die Grenze 150 px steht nur hier (keepTurnedFrom: Fenster
  // anders als die Größe w × h), ebenso KEEP_TURN_MS. Ein Drehen meldet mehrere resize (gemessen am iPhone 14.11.2026, arbeit/APD-129/messung-2026-11-14-2137.txt:
  // über 326 ms verteilt); bis KEEP_TURN_MS nach dem letzten resize eines Drehens gilt keepTurning() – ebenso, solange das Fenster schon anders ist als die
  // zuletzt mit resize gemeldete Größe (Designrichtlinie 13). keepTurned() allein reicht dafür nicht: es wird schon zwei Bilder nach dem resize wieder
  // falsch (restoreTop setzt keepWidth). Bis 5.9.0 hatte das Reiselogbuch eine eigene Erkennung (sideTurning, 3.59.2, RLB-129).
  const KEEP_TURN_MS = 600;
  let keepTurnEnd = 0;
  const keepTurnedFrom = (w, h) => innerWidth !== w || Math.abs(innerHeight - h) > 150;
  const keepTurned = () => keepTurnedFrom(keepWidth, keepHeight);
  const keepTurning = () => performance.now() < keepTurnEnd || keepTurnedFrom(keepMeldW, keepMeldH);
  // noch im Drehen, das resize der neuen Größe ist aber da (AD-Bean splitview, P-147/7; nie in der Lücke davor, APD-133)
  const keepTurnReported = () => performance.now() < keepTurnEnd && !keepTurnedFrom(keepMeldW, keepMeldH);
  const keepEdge = () => document.querySelector('.ad-navigationbar')?.getBoundingClientRect().bottom || 0;
  // Seit 4.48.1 (RLB-115, R-8.1): Kante für einen Eintrag – unter der Leiste und, steht er in einer Tabelle mit haftendem Kopf, unter dem
  // Tabellenkopf; vorher zog nur openAt den Kopf ab, nach dem Aus- und Einblenden der Seitenleiste stand der oberste Tag halb darunter
  const kopfHoehe = el => { const th = el?.closest?.('table')?.tHead?.querySelector('th');
    return th && !th.closest('thead')?.contains(el) && getComputedStyle(th).position === 'sticky' ? th.offsetHeight : 0; };
  // Seit 5.24.0 (R-8.1, R-7.4): darunter auch die Hinweisleiste der AD-Bean notice, die über dem Inhalt stehen bleibt (gesperrt, gelöscht) – sonst stand der oberste
  // Eintrag nach dem Drehen hinter ihr
  const leisteHoehe = () => { const n = bean.element?.querySelector(':scope > .ad-notice.bar'); return n && getComputedStyle(n).position === 'sticky' ? n.offsetHeight : 0; };
  const keepKante = el => keepEdge() + leisteHoehe() + kopfHoehe(el);
  const keepKey = e => e.dataset.day ? `[data-day="${CSS.escape(e.dataset.day)}"]` : `[data-keep="${CSS.escape(e.dataset.keep)}"]`;
  // Oberster sichtbarer Eintrag unter der Leiste; ganz oben → null (ganz oben bleibt ganz oben). Steht oben kein Eintrag
  // (Ende der Seite, z. B. Fazit und Statistik), zählt der Abstand zum Ende – ganz unten bleibt ganz unten (seit 4.21.1).
  const scrollRest = () => bean.remaining;
  function topAnchor() {
    if (bean.y < 4) return null;
    const alle = [...document.querySelectorAll(KEEP_SEL)].filter(x => x.getClientRects().length);
    const e = alle.find(x => x.getBoundingClientRect().bottom > keepKante(x) + 1);
    const edge = keepKante(e);
    // Abstand als Anteil der Höhe: nach dem Drehen ist der Eintrag anders hoch, der sichtbare Teil bleibt gleich.
    return e ? { sel: keepKey(e), part: (e.getBoundingClientRect().top - edge) / (e.getBoundingClientRect().height || 1), ab: e.getBoundingClientRect().top - edge, erstes: e === alle[0] } : { rest: scrollRest() };
  }
  function rememberTop() {
    if (keepBusy || keepTurned() || lockY !== null) return;   // bei offenem Fenster (R-7.3) und während des Drehens nichts überschreiben
    keepTop = topAnchor();
  }
  function restoreTop() {
    keepWidth = keepMeldW; keepHeight = keepMeldH;
    if (!keepTop) return;
    if ('rest' in keepTop) {
      keepBusy = true;
      bean.to(bean.y + scrollRest() - keepTop.rest);
      keepFrei();
      return;
    }
    const e = [...document.querySelectorAll(KEEP_SEL.split(', ').map(s => `${s.split(' ')[0]} ${keepTop.sel}`).join(', '))].find(x => x.getClientRects().length);
    if (!e) return;
    keepBusy = true;
    const r = e.getBoundingClientRect();
    // Seit 4.45.0 (APD-97): ändert die App die Breite (keepPlace) und steht der erste Eintrag ganz unter der Kante (darüber der Kopf des
    // Inhalts), bleibt sein Abstand in px – als Anteil seiner Höhe rückte er mit, wenn er schmaler bzw. breiter anders hoch wird (große
    // Schrift, Seitenleiste am iPad hoch). Liegt ein Eintrag darüber, bleibt es beim Anteil – sonst schaute dessen Unterkante hervor.
    bean.by(r.top - keepKante(e) - (keepTop.app && keepTop.erstes && keepTop.part > 0 ? keepTop.ab : keepTop.part * r.height));
    keepFrei();
  }
  // Seit 5.20.0 (APD-193, R-8.1): bekommt der Inhalt seine neue Breite erst nach dem letzten restoreTop des Drehens (WebKit unter Last), stellt die AD-Bean
  // splitview den gemerkten Eintrag damit noch einmal ein; bei offenem bzw. gerade geschlossenem Fenster hält lockPage die Stelle
  const restoreTurn = () => { if (lockY === null && !holdTop) restoreTop(); };
  // Ende einer eigenen Rollbewegung im nächsten Bild; hat inzwischen jemand anderes gerollt (Finger, unter Last auch die Prüfung), gilt
  // sein Stand fürs nächste Drehen – sonst bliebe das Gedächtnis beim alten Eintrag (seit 4.37.0)
  function keepFrei() {
    const ziel = bean.y;
    requestAnimationFrame(() => { keepBusy = false; if (Math.abs(bean.y - ziel) > 2) rememberTop(); });
  }

  // R-8.1 (seit 4.21.0, APD-17): Ändert die App die Anordnung selbst (z. B. Seitenleiste ein/aus – die Breite des Inhalts und
  // damit die Zeilenhöhen ändern sich, das Fenster nicht), bleibt oben derselbe Eintrag: keepPlace(() => { …; render(); }).
  function keepPlace(change) {
    // Seit 5.20.0 (APD-192, R-8.1): hat das Fenster schon die neue Größe, resize aber noch nicht (Umbau ab Text 23 über den ResizeObserver, unter Last), ist die
    // Seite schon gedreht – dann gilt der vor dem Drehen gemerkte Eintrag, wie in rememberTop, nicht der, der jetzt oben liegt
    const turned = keepTurned(), anchor = turned ? keepTop : topAnchor();
    if (!turned && anchor && 'sel' in anchor) anchor.app = true;
    change();
    // Seit 4.59.0 (RLB-121/W-4, R-8.1): der Umbau bei großer Schrift folgt der neuen Breite von main sofort – kam er erst ein Bild später
    // (ResizeObserver), stand nach Seitenleiste ein/aus am iPad hoch ein anderer Eintrag oben und das Gedächtnis war veraltet
    textUm();
    keepTop = anchor;
    if (anchor) { restoreTop(); delete anchor.app; return; }   // beim nächsten Drehen wieder als Anteil
    keepBusy = true;
    if (bean.y) bean.to(0);
    keepFrei();
  }

  /* Textgröße (seit 4.37.0, APD-43 Teil 2, R-1.10) */

  // G3: Safari meldet die Einstellung ‚Textgröße‘ als Grundgröße (html { font: -apple-system-body }, design.css). Eine unsichtbare Probe
  // mit 1rem zeigt jeden Wechsel – ResizeObserver meldet ihn sofort (auch über das Kontrollzentrum bei offener App), dazu beim Zurückkehren
  // in die App. Stufe = nächster der 12 Body-Werte von Apple → html[data-ts] (design.css: Textstile); ts-gross ab 21, ts-ax ab 28 pt,
  // ts-um (Umbau: untereinander, U1/U2) ab 28 pt, auf dem iPhone hoch schon ab 21 pt. Mac und Chromium: 17 px = Standard.
  const TEXT_STUFEN = { xs: 14, s: 15, m: 16, l: 17, xl: 19, xxl: 21, xxxl: 23, ax1: 28, ax2: 33, ax3: 40, ax4: 47, ax5: 53 };
  let textName = '';
  const textPx = () => TEXT_STUFEN[textName] || 17;
  // Seit 4.59.0 (RLB-121/W-3, W-4, R-1.10): ab 21 px untereinander, wenn der Inhalt (main) schmaler als 600 px ist – iPhone hoch wie bisher,
  // dazu iPad hoch neben der Seitenleiste und geteilter Bildschirm; neu berechnet beim Drehen und wenn sich die Breite von main ändert.
  const inhaltBreite = () => (document.querySelector('main') || document.documentElement).clientWidth || innerWidth;
  const umSoll = () => { const px = textPx(); return px >= 28 || (px >= 21 && inhaltBreite() < 600); };
  function textUm() {
    document.documentElement.classList.toggle('ts-um', umSoll());
  }
  // Umbau, wenn sich nur die Breite von main ändert (ResizeObserver): der oberste Eintrag bleibt (keepPlace, R-8.1) – sonst stand am iPad hoch bei
  // Text 23 nach dem Öffnen der Tag nicht mehr unter dem Kopf (R-7.4); bei offenem Fenster (R-7.3) nur umschalten
  function textUmHalten() {
    if (document.documentElement.classList.contains('ts-um') === umSoll()) return;
    if (lockY !== null) textUm(); else keepPlace(textUm);
  }
  function textStufe() {
    const px = parseFloat(getComputedStyle(document.documentElement).fontSize) || 17;
    const name = Object.keys(TEXT_STUFEN).reduce((a, k) => Math.abs(TEXT_STUFEN[k] - px) < Math.abs(TEXT_STUFEN[a] - px) ? k : a, 'l');
    if (name === textName) return;
    const erst = !textName, alt = textName;
    const setzen = () => {
      const r = document.documentElement;
      textName = name; r.dataset.ts = name;
      r.classList.toggle('ts-gross', TEXT_STUFEN[name] >= 21); r.classList.toggle('ts-ax', TEXT_STUFEN[name] >= 28); textUm();
    };
    if (erst) return setzen();
    if (measurement?.an) messEreignis(`text ${alt} → ${name}`);   // W4
    textWechsel(setzen);
  }
  // W1: ein Wechsel bei offener App wirkt wie das Drehen (R-8.1) – oberster Eintrag bleibt, Leisten, Menüs, Sprechblasen und Fenster
  // richten sich neu aus (alle Größen-Hörer laufen), ein offenes Fenster bleibt offen; die App baut über ihren resize-Hörer neu auf.
  function textWechsel(setzen) {
    // gemerkt beim letzten Rollen (rememberTop) – jetzt zu messen ginge nicht mehr: die Schrift ist schon größer, der Aufbau noch alt
    const anchor = keepTop, category = bean.contentSizeCategory;
    setzen();
    const now = bean.contentSizeCategory;
    if (now !== category) emit('contentSizeCategoryChange', { contentSizeCategory: now });
    window.dispatchEvent(new Event('resize'));
    keepTop = anchor;
    if (!anchor) return;
    restoreTop(); requestAnimationFrame(() => requestAnimationFrame(restoreTop)); setTimeout(restoreTop, 350);
  }
  function listenTurn() {
    onRoll(() => { if (!keepBusy) rememberTop(); announceScroll(); });
    // Seit 4.23.2: bei offenem bzw. gerade geschlossenem Fenster ändert nur die Tastatur die Höhe – das ist kein Drehen (R-7.3).
    // Seit 5.10.0 (APD-142/W-3): vor dem Übernehmen der gemeldeten Größe das Ende des Drehens merken (keepTurning, AD-Bean scrollanchor).
    window.addEventListener('resize', () => { if (keepTurnedFrom(keepMeldW, keepMeldH)) keepTurnEnd = performance.now() + KEEP_TURN_MS; keepMeldW = innerWidth; keepMeldH = innerHeight; if ((lockY !== null || holdTop) && innerWidth === keepWidth) { keepHeight = innerHeight; return; } if (!keepTurned()) return; requestAnimationFrame(() => requestAnimationFrame(restoreTop)); setTimeout(restoreTop, 350); });
    const textProbe = document.createElement('div');
    textProbe.className = 'textprobe'; textProbe.setAttribute('aria-hidden', 'true');
    textProbe.style.cssText = 'position:absolute;left:-9999px;top:0;width:1rem;height:1rem;visibility:hidden;pointer-events:none;';
    document.documentElement.appendChild(textProbe);
    textStufe();
    // im nächsten Bild – im Rückruf selbst umgebaut, meldet Safari ‚ResizeObserver loop completed with undelivered notifications‘
    if (window.ResizeObserver) new ResizeObserver(() => requestAnimationFrame(textStufe)).observe(textProbe);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) textStufe(); });
    window.addEventListener('resize', textUm);
    // Seitenleiste ein/aus ändert die Breite von main ohne resize (RLB-121) – im nächsten Bild, sonst meldet Safari eine ResizeObserver-Schleife
    { let umBreite = 0; const umRo = new ResizeObserver(es => { const w = Math.round(es[0].contentRect.width); if (w === umBreite) return; umBreite = w; requestAnimationFrame(textUmHalten); });
      const umMain = () => { const m = document.querySelector('main'); if (m) umRo.observe(m); else requestAnimationFrame(umMain); }; umMain(); }
  }

  /* Kapsel ‚Nach oben / Ans Ende‘ und Schnellroll-Griff (R-3.2) */

  // Kapsel ‚Nach oben / Ans Ende‘ (R-3.2): gleich hinter dem Inhalt, dort las sie VoiceOver bisher auch
  const capsule = document.createElement('div');
  capsule.className = 'ad-scrollview-buttons'; capsule.hidden = true;
  capsule.innerHTML = `<button type="button" id="toTop" aria-label="Nach oben">${ic('arrow-up-to-line')}</button><button type="button" id="toEnd" aria-label="Ans Ende">${ic('arrow-down-to-line')}</button>`;
  const content = document.getElementById('app');
  if (content?.parentNode === root) content.after(capsule); else root.append(capsule);
  capsule.querySelector('#toTop').onclick = () => fabTop();
  capsule.querySelector('#toEnd').onclick = () => fabEnd();
  capsule.dataset.adBean = 'scrollview';

  // R-3.2 (seit 4.20.0, APD-15): ‚Nach oben / Ans Ende‘ (.ad-scrollview-buttons) nur, wenn es etwas zu scrollen gibt – iPad und iPhone.
  // Seit 4.27.0 (APD-28) am Rollbereich gemessen; updateBar() ruft es nach jedem Aufbau der Seite. fabTop()/fabEnd() rollen den Inhalt.
  // Seit 4.27.1 (APD-33): die Kapsel überdeckt nie Kopf- oder Suchzeile – passt sie nicht mit 16 px Abstand oben und unten in den
  // sichtbaren Teil des Rollbereichs (iPhone quer mit offener Tastatur: 126 px sichtbar, davon gut 100 px Leisten), ist sie
  // ausgeblendet; neu geprüft, sobald sich der sichtbare Bereich ändert (Tastatur auf und zu).
  // Seit 4.30.0 (APD-37 B): nur die Pfeile, die etwas bewirken – ganz oben nur ‚Ans Ende‘, am Ende nur ‚Nach oben‘, dazwischen beide;
  // näher als eine halbe Höhe des Rollbereichs an einem Ende fehlt dessen Pfeil. Die Kapsel steht unten fest (ihr unterer Rand
  // bleibt, sie wird nur niedriger); gemessen wird mit ihrer vollen Höhe, damit sie nicht zwischen da und weg springt.
  let fabH = 0;
  const fabKnoepfe = f => [f.querySelector('button:first-of-type'), f.querySelector('button:last-of-type')];
  function updateFab() {
    const f = capsule;
    const [oben, unten] = fabKnoepfe(f), e = bean.element, vv = window.visualViewport;
    // seit 5.20.0 (APD-136/Y-37): ohne Inhalt (iPhone: Startliste) und im leeren Zustand (R-7.7) von selbst weg – bis 5.19.0 setzte die App fab.hidden
    f.hidden = e ? !!e.querySelector(':scope > .leer:only-child') : !document.getElementById('app')?.childElementCount;
    f.classList.toggle('off', !scrollButtons);
    const nah = (e ? e.clientHeight : innerHeight) / 2, ende = bean.max - platzVon(e);
    oben.hidden = !(bean.y > nah);
    unten.hidden = !(ende - bean.y > nah);
    const knopf = [oben, unten].find(b => b.offsetHeight)?.offsetHeight;
    if (knopf) fabH = 2 * knopf + 1;   // volle Höhe (zwei Pfeile und Rand); ausgeblendet hat sie keine Höhe – dann die zuletzt gemessene
    const raum = e ? Math.min(e.getBoundingClientRect().bottom, vv ? vv.offsetTop + vv.height : innerHeight) - e.getBoundingClientRect().top : Infinity;
    f.classList.toggle('unavailable', bean.max <= 1 || (oben.hidden && unten.hidden) || raum < (fabH || 97) + 32);
    schnellZeigen(false);
    navKlassen();   // nach jedem Aufbau: wo gewischt werden kann, hängt auch vom Inhalt ab (z. B. erst ein offener Eintrag)
  }
  // R-1.9 (seit 4.35.0, M2): mit ‚Bewegung reduzieren‘ springen ‚Nach oben / Ans Ende‘ direkt, der Inhalt blendet in 0,15 s über
  // (WCAG 2.3.3; Apple rollt beim Antippen der Statusleiste auch dann) – sonst rollen sie sanft
  function rolleSpringt(fn) {
    if (!bewegungRuhig()) return fn(true);
    fn(false);
    bean.element?.animate?.([{ opacity: 0.4 }, { opacity: 1 }], { duration: 150, easing: 'ease-out' });
  }
  const fabTop = () => nachTastatur(() => rolleSpringt(weich => bean.to(0, weich)));
  const fabEnd = () => nachTastatur(() => rolleSpringt(weich => bean.end(weich)));

  // R-3.2 (seit 4.30.0, APD-37 C): Schnellroll-Griff wie in Apple Fotos – beim Rollen erscheint rechts ein Griff; ihn halten und ziehen
  // springt durch den ganzen Inhalt, eine Blase links daneben zeigt die Marke des Abschnitts oben im Bild (die App setzt data-marke an
  // Tage und Abschnitte, ohne Marken keine Blase). Nach 1,5 s ohne Rollen blendet er aus (nur Deckkraft, auch bei ‚Bewegung
  // reduzieren‘). Da ist er nur zusammen mit der Kapsel (Inhaltsansicht, nicht bei offener Tastatur oder offenem Fenster) und erst ab
  // drei Höhen des Rollbereichs Inhalt. Seine Bahn beginnt 8 px unter der Kopf- bzw. Suchzeile und endet über der Kapsel in voller
  // Höhe (zwei Pfeile und 8 px Abstand) – sie springt nicht, wenn ein Pfeil wegfällt. Ganz oben bzw. unten (auch darüber hinaus)
  // gezogen = Anfang bzw. Ende. VoiceOver: Regler ‚Schnell rollen‘ (Wert = Marke), Wischen nach oben/unten springt einen Abschnitt.
  const SCHNELL_AB = 3, SCHNELL_RUHE = 1500, SCHNELL_KAPSEL = 2 * 48 + 8;
  const fastScroller = document.createElement('div');
  fastScroller.className = 'ad-scrollview-fastscroll idle';
  fastScroller.hidden = true;
  fastScroller.innerHTML = `<div class="ad-scrollview-label" aria-hidden="true"></div><div class="ad-scrollview-handle" role="slider" tabindex="-1" aria-label="Schnell rollen"
    aria-orientation="vertical" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><span>${ic('chevrons-up-down', 'ad-scrollview-icon')}</span></div>`;
  const schnellGriff = fastScroller.querySelector('.ad-scrollview-handle'), schnellBlase = fastScroller.querySelector('.ad-scrollview-label');
  let schnellZieht = null, schnellRuhe = 0, schnellH = 0;
  const schnellEnde = () => Math.max(0, bean.max - platzVon(bean.element));
  function schnellMoeglich() {
    const f = capsule, e = bean.element;
    return fastScroll && !!e && !f.hidden && !f.classList.contains('unavailable') && f.getClientRects().length > 0 && !kbOffen()
      && !document.documentElement.classList.contains('locked') && e.scrollHeight >= SCHNELL_AB * e.clientHeight;
  }
  // Marken in der Reihenfolge des Inhalts (Tage, Überschriften der Abschnitte); es gilt die letzte, die oben schon begonnen hat –
  // davor (Kopf des Inhalts) die erste. Steht oben eine Tabelle mit haftendem Kopf, zählt die Kante unter dem Kopf.
  const schnellMarken = () => [...bean.element.querySelectorAll('[data-marke]')];
  function schnellKante(marken) {
    let kante = bean.element.getBoundingClientRect().top + 4;
    const tab = marken.find(m => m.closest('table'))?.closest('table'), th = tab?.tHead?.querySelector('th');
    if (th && getComputedStyle(th).position === 'sticky' && tab.getBoundingClientRect().bottom > kante + th.offsetHeight) kante += th.offsetHeight;
    return kante;
  }
  function schnellMarke(marken = schnellMarken()) {
    if (!marken.length) return -1;
    const kante = schnellKante(marken);
    let lo = 0, hi = marken.length - 1;
    while (lo < hi) { const m = (lo + hi + 1) >> 1; if (marken[m].getBoundingClientRect().top <= kante) lo = m; else hi = m - 1; }
    return lo;
  }
  // rollt: der Inhalt hat sich bewegt – Griff einblenden und nach 1,5 s Ruhe wieder aus
  function schnellZeigen(rollt) {
    if (!schnellMoeglich()) { fastScroller.hidden = true; fastScroller.classList.add('idle'); return; }
    fastScroller.hidden = false;
    const r = bean.element.getBoundingClientRect(), f = capsule.getBoundingClientRect();
    const oben = r.top + 8, h = Math.max(0, f.bottom - SCHNELL_KAPSEL - oben);
    fastScroller.style.top = oben + 'px'; fastScroller.style.height = h + 'px';
    schnellH = Math.max(0, h - schnellGriff.offsetHeight);
    const ende = schnellEnde(), a = ende ? Math.min(1, Math.max(0, bean.y / ende)) : 0;
    schnellGriff.style.transform = `translateY(${Math.round(a * schnellH)}px)`;
    const marken = schnellMarken(), i = schnellMarke(marken), marke = i < 0 ? '' : marken[i].dataset.marke;
    schnellGriff.setAttribute('aria-valuenow', Math.round(a * 100));
    if (marke) schnellGriff.setAttribute('aria-valuetext', marke); else schnellGriff.removeAttribute('aria-valuetext');
    if (schnellBlase.textContent !== marke) schnellBlase.textContent = marke;
    schnellBlase.style.transform = `translateY(${Math.round(a * schnellH + schnellGriff.offsetHeight / 2)}px) translateY(-50%)`;
    if (!rollt) return;
    fastScroller.classList.remove('idle');
    clearTimeout(schnellRuhe);
    if (!schnellZieht) schnellRuhe = setTimeout(() => fastScroller.classList.add('idle'), SCHNELL_RUHE);
  }
  function listenButtons() {
    if (window.ResizeObserver) new ResizeObserver(() => requestAnimationFrame(updateFab)).observe(document.body);
    window.addEventListener('resize', () => requestAnimationFrame(updateFab));
    window.visualViewport?.addEventListener('resize', () => requestAnimationFrame(updateFab));
    root.append(fastScroller);
    onRoll(() => { if (!keepBusy) schnellZeigen(true); });
    schnellGriff.addEventListener('pointerdown', e => {
      if (e.button > 0 || fastScroller.classList.contains('idle')) return;
      e.preventDefault(); e.stopPropagation();
      bean.stop();   // ein laufendes weiches Rollen (‚Ans Ende‘) endet, der Griff folgt dem Finger (APD-37/F-5)
      try { schnellGriff.setPointerCapture(e.pointerId); } catch {}
      schnellZieht = { id: e.pointerId, y: e.clientY, a: schnellEnde() ? bean.y / schnellEnde() : 0 };
      fastScroller.classList.add('dragging'); clearTimeout(schnellRuhe);
    });
    schnellGriff.addEventListener('pointermove', e => {
      if (schnellZieht?.id !== e.pointerId) return;
      e.preventDefault();
      const a = schnellH ? Math.min(1, Math.max(0, schnellZieht.a + (e.clientY - schnellZieht.y) / schnellH)) : 0;
      bean.to(a * schnellEnde());
    }, { passive: false });
    const schnellLos = e => {
      if (schnellZieht?.id !== e.pointerId) return;
      schnellZieht = null; fastScroller.classList.remove('dragging'); schnellZeigen(true);
    };
    schnellGriff.addEventListener('pointerup', schnellLos);
    schnellGriff.addEventListener('pointercancel', schnellLos);
    schnellGriff.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); });
    // VoiceOver (Wischen nach oben/unten) und Tastatur: einen Abschnitt weiter bzw. zurück, ohne Marken eine Höhe des Rollbereichs
    schnellGriff.addEventListener('keydown', e => {
      const d = { ArrowUp: -1, ArrowLeft: -1, PageUp: -1, ArrowDown: 1, ArrowRight: 1, PageDown: 1 }[e.key];
      if (e.key === 'Home' || e.key === 'End') { e.preventDefault(); bean.to(e.key === 'Home' ? 0 : schnellEnde()); return; }
      if (!d) return;
      e.preventDefault();
      const marken = schnellMarken(), i = schnellMarke(marken), top = schnellKante(marken) - 4;
      if (i < 0) return bean.to(Math.min(schnellEnde(), bean.y + d * bean.element.clientHeight));
      // zurück: steht der Anfang der aktuellen Marke über dem Rand, zuerst an ihren Anfang
      const j = d > 0 ? i + 1 : marken[i].getBoundingClientRect().top < top - 4 ? i : i - 1;
      const ziel = marken[Math.max(0, Math.min(marken.length - 1, j))];
      bean.to(Math.min(schnellEnde(), bean.y + ziel.getBoundingClientRect().top - top));
    });
  }

  const bean = {
    get scrollsToTop() { return scrollsToTop; }, set scrollsToTop(v) { scrollsToTop = !!v; },
    get scrollButtons() { return scrollButtons; }, set scrollButtons(v) { scrollButtons = !!v; updateFab(); },
    get fastScroll() { return fastScroll; }, set fastScroll(v) { fastScroll = !!v; updateFab(); },
    get element() { return document.querySelector('#app > .rolle'); },
    get y() { const e = bean.element; return e ? e.scrollTop : scrollY; },
    get max() { const e = bean.element; return Math.max(0, e ? e.scrollHeight - e.clientHeight : document.documentElement.scrollHeight - innerHeight); },
    get remaining() { return bean.max - bean.y; },
    get contentSizeCategory() { const px = textPx(); return px >= 28 ? 'ax' : px >= 21 ? 'xxl' : 'normal'; },
    to(y, smooth = false) { (bean.element || window).scrollTo({ top: Math.max(0, Math.round(y)), behavior: smooth ? 'smooth' : 'instant' }); },
    by(d) { if (Math.round(d)) bean.to(bean.y + d); },
    // seit 4.28.1 (APD-36): bis zum Ende des Inhalts – Platz, der nach dem Schließen der Tastatur noch darunter steht, zählt nicht
    end(smooth = false) { bean.to(bean.max - platzVon(bean.element), smooth); },
    // seit 4.30.0 (7 APD-37/F-5, 1 APD-61/F-10): ein weiches Rollen (‚Nach oben / Ans Ende‘) sofort anhalten – WebKit hält es bei scrollTo
    // nicht an, wohl aber, wenn der Bereich kurz nicht rollen darf
    stop() { const e = bean.element; if (!e) return; const y = e.scrollTop; e.style.overflowY = 'hidden'; e.scrollTop = y; void e.offsetHeight; e.style.overflowY = ''; e.scrollTop = y; },
    // R-7.4 (seit 4.21.0, APD-16): Position beim Öffnen eines Eintrags – ganz oben; gibt die App einen ‚nächsten offenen‘ Eintrag
    // an, steht er direkt unter dem Kopf (Leiste und haftender Tabellenkopf), nie in der Mitte. open(null) = ganz oben.
    open(element) {
      let top = 0;
      if (element) {
        top = Math.max(0, Math.round(bean.y + element.getBoundingClientRect().top - keepKante(element)));
      }
      keepBusy = true;
      bean.to(top);
      keepTop = topAnchor();
      keepFrei();
    },
    keepPlace,
    on(name, fn) { const l = listeners[name]; if (!l || typeof fn !== 'function') return () => {}; l.add(fn); return () => { l.delete(fn); }; },
    [SCROLLVIEW_PART]: {
      onRoll, leisteHoehe, listenHold, listenTitle, listenButtons, listenTurn, updateFab, lockPage, unlockPage, holdAlign, restoreTop, restoreTurn, KEEP_SEL, keepTurnedFrom, keepTurning, keepTurnReported,
      get textName() { return textName; }, get textPx() { return textPx(); },
    },
  };
  return bean;
}
const scrollview = createScrollview(document.body);
// Teile, die andere Bausteine von ui.js brauchen (Fenster, Kopfzeile, splitview, scrollanchor, Hervorheben); die Apps kennen sie nicht
const { onRoll, lockPage, unlockPage, holdAlign, updateFab, restoreTop, restoreTurn, KEEP_SEL, keepTurnedFrom, keepTurning, keepTurnReported } = scrollview[SCROLLVIEW_PART];

/* ---------- Menüs und Sprechblasen ---------- */

// Ebene hinter Menü und Sprechblase: daneben tippen schließt (seit 4.60.0 nur das Menü – die Sprechblase ruft sie ohne schliessen auf und graut
// alles daneben ein, APD-30/V-7), Wischen bewegt die Seite dahinter nicht.
// Seit 4.54.0 (APD-118, Designrichtlinie 13 ‚Am oberen Rand kein Klick‘, Testfall-Liste APD-118/X-1 bis X-9): sie schließt schon beim Loslassen
// (pointerup), wenn der Finger bzw. die Maus auf ihr aufsetzte und höchstens SCHICHT_WEG px wanderte – am oberen Rand (iPhone quer, Home-Bildschirm)
// schickt Safari keinen click. Den Klick danach verschluckt sie (sonst träfe er, was unter der Schicht lag, z. B. die Mehr-Schaltfläche: wieder offen);
// ein Klick ohne pointerdown (el.click() aus dem Skript, Tastatur) schließt wie bisher.
const SCHICHT_WEG = 20, SCHICHT_KLICK_MS = 700;
function klickVerschlucken(x, y) {
  const weg = e => { if (Math.hypot(e.clientX - x, e.clientY - y) > 40) return; e.preventDefault(); e.stopImmediatePropagation(); if (e.type === 'click') aus(); };
  const typen = ['mousedown', 'mouseup', 'click'];
  const aus = () => { clearTimeout(t); for (const typ of typen) window.removeEventListener(typ, weg, true); };
  for (const typ of typen) window.addEventListener(typ, weg, true);
  const t = setTimeout(aus, SCHICHT_KLICK_MS);
}
function blockingLayer(schliessen = () => {}) {
  const layer = document.createElement('div');
  layer.className = 'layer';
  layer.addEventListener('touchmove', e => e.preventDefault(), { passive: false });
  let start = null;
  layer.addEventListener('pointerdown', e => { start = e.isPrimary ? { id: e.pointerId, x: e.clientX, y: e.clientY } : null; });
  layer.addEventListener('pointercancel', () => { start = null; });
  layer.addEventListener('pointerup', e => {
    const s = start; start = null;
    if (!s || s.id !== e.pointerId || Math.hypot(e.clientX - s.x, e.clientY - s.y) > SCHICHT_WEG) return;
    klickVerschlucken(e.clientX, e.clientY);
    schliessen();
  });
  layer.addEventListener('click', () => { start = null; schliessen(); });
  return layer;
}

scrollview[SCROLLVIEW_PART].listenHold();   // Seite still: Hörer an dieser Stelle der Reihe

// Fenster ohne Fokus-Rahmen öffnen: der Fokus liegt auf dem Fenster selbst, nicht auf dem x.
function showModalQuiet(d) {
  d.tabIndex = -1;
  d.showModal();
  d.focus({ preventScroll: true });
  lockPage();
}

// Menü oder Sprechblase unter (bzw. über) der Schaltfläche, im Bildschirm gehalten.
// R-1.7 (seit 4.29.0, APD-63): Abstände von Menüs und Sprechblasen zum Rand – 12 px, mindestens die sicheren Ränder
// (bei offener Tastatur liegt die Home-Leiste unter ihr)
function popoverMargins() {
  const g = safeRand();
  return { L: Math.max(12, g.left), R: Math.max(12, g.right), T: Math.max(12, g.top), B: Math.max(12, kbOffen() ? 0 : g.bottom) };
}
// Seit 5.21.0 (APD-187): Lage der Schaltfläche in Ruhegröße – unter dem Finger ist sie bis 1,3-fach gewachsen (R-3.6) und wächst um ihre Mitte; gemessen in
// diesem Augenblick rutschte das Menü bis 7 px
function restRect(el) {
  const r = el.getBoundingClientRect(), t = getComputedStyle(el).transform, m = t && t !== 'none' ? new DOMMatrixReadOnly(t) : null;
  if (!m || !(m.a > 0) || !(m.d > 0)) return r;
  const w = r.width / m.a, h = r.height / m.d;
  return new DOMRect(r.left + (r.width - w) / 2, r.top + (r.height - h) / 2, w, h);
}
// Seit 5.21.0 (APD-187): die feste Leiste, in der die Schaltfläche steht – Kopfzeile, Kopf der Seitenleiste, Fensterkopf
const fixedBar = el => el.closest('.ad-navigationbar, .side-head, .dlg-head');
function placeAt(el, anchor, align) {
  // R-4.5/R-8.1: Menü und Sprechblase stehen unter ihrer Schaltfläche und passen immer ganz auf den Bildschirm.
  // Reicht der Platz darunter nicht, scrollt ihr Inhalt darin (erst bei weniger als 200 px Platz darunter
  // öffnen sie nach oben). 'beside': rechts neben dem Eintrag (Kontextmenü in der Seitenleiste), oben bündig; ohne Platz daneben darunter bzw.
  // darüber (APD-143).
  el.style.maxHeight = ''; el.style.overflowY = '';   // nach dem Drehen neu messen
  // Seit 4.29.0 (R-1.7, APD-63): Abstand 12 px vom Rand, mindestens aber die sicheren Ränder (Aussparung, Home-Leiste)
  const { L, R, T, B } = popoverMargins();
  let r = align === 'beside' ? anchor.getBoundingClientRect() : restRect(anchor);
  const fit = room => { if (el.scrollHeight > room) { el.style.maxHeight = room + 'px'; el.style.overflowY = 'auto'; el.style.overscrollBehavior = 'contain'; } };
  let top;
  // Seit 4.10.0: ist neben dem Eintrag kein Platz (iPhone: Kachel so breit wie der Bildschirm), steht das Menü
  // linksbündig unter der Kachel – ganz sichtbar über der Backup-Kachel (R-4.2).
  // Seit 4.67.0 (APD-143, wie Apple – HIG Context menus ‚above or below‘): reicht der Platz darunter nicht, steht es über der Kachel; die Liste
  // bleibt dabei stehen, auch beim Schließen. Nur wenn das Menü weder darunter noch darüber ganz passt (z. B. große Schrift), rückt die Liste
  // dafür und bekommt bei wenigen Einträgen unten Platz (Rückfall wie bis 4.66.0).
  if (align === 'beside' && innerWidth - (r.right - 40) - R < el.offsetWidth) {
    // seit 4.34.0 (APD-74): ohne Backup-Kachel über der Offline-Zeile bzw. dem unteren Rand
    const list = anchor.closest('.side-list'), tr = sideFootRect(anchor.closest('#side'));
    const limit = tr && tr.height ? Math.min(innerHeight - B, tr.top - 12) : innerHeight - B;
    const left = Math.max(L, Math.min(r.left, innerWidth - el.offsetWidth - R));
    // seit 4.68.0: nur an einer sichtbaren Kachel – beim erneuten Platzieren (Drehen, Größe) kann sie schon nach oben hinausgerückt sein (große Schrift)
    const sichtbar = !list || r.bottom > list.getBoundingClientRect().top;
    if (sichtbar && (r.bottom + 8 + el.offsetHeight <= limit || r.top - 8 - el.offsetHeight >= T)) {
      top = r.bottom + 8 + el.offsetHeight <= limit ? r.bottom + 8 : r.top - 8 - el.offsetHeight;
      el.style.left = left + 'px';
      el.style.top = top + 'px';
      return;
    }
    // Seit 4.68.0 (RLB-125, iPhone quer): passt es weder darunter noch darüber, ist die Kachel aber mindestens doppelt so breit wie das Menü, steht
    // es rechtsbündig auf der Kachel, oben bündig mit ihr bzw. ganz über der Backup-Kachel – die Liste bleibt stehen (wie neben der Kachel am iPad).
    if (r.width >= 2 * el.offsetWidth && el.offsetHeight <= limit - T) {
      el.style.left = Math.max(L, Math.min(r.right - el.offsetWidth, innerWidth - el.offsetWidth - R)) + 'px';
      el.style.top = Math.max(T, Math.min(r.top, limit - el.offsetHeight)) + 'px';
      return;
    }
    const need = r.bottom + 8 + el.offsetHeight - limit;
    if (need > 0 && list) {
      // Reicht der Scrollweg nicht (wenige Einträge), bekommt die Liste unten so viel Platz, dass sie weit genug rückt.
      const from = list.scrollTop;
      list.scrollTop = from + need;
      if (list.scrollTop - from < need - 1) {   // Liste kürzer als nötig: unten eine Bildschirmhöhe Platz dazugeben
        list.style.paddingBottom = (parseFloat(getComputedStyle(list).paddingBottom) + list.clientHeight) + 'px';
        list.dataset.padded = '1';   // wird beim Schließen des Menüs wieder entfernt
        list.scrollTop = from + need;
      }
      r = anchor.getBoundingClientRect();
    }
    top = r.bottom + 8;
    // Seit 4.11.0: rückt die Liste trotzdem nicht weit genug (z. B. iOS hält die Liste fest, solange der Finger
    // noch liegt), steht das Menü linksbündig über der Kachel statt hinter der Backup-Kachel (wie Apple).
    if (top + el.offsetHeight > limit + 2 && r.top - 8 - el.offsetHeight >= T) top = r.top - 8 - el.offsetHeight;
    // seit 4.68.0: nie über den oberen Rand und nie über die Backup-Kachel – ist das Menü höher als der Platz (große Schrift), rollt sein Inhalt (R-4.5)
    top = Math.max(T, top);
    // seit 4.71.0 (RLB-126, größte Schrift): rückt die Liste nicht weit genug (Kachel höher als der Bildschirm, z. B. nach dem Drehen), steht das Menü
    // trotzdem ganz im Bild: bleiben darunter weniger als 120 px (und weniger als das Menü), steht es unten bündig über der Backup-Kachel, notfalls über
    // der Kachel, sein Inhalt rollt (R-4.5, R-8.1)
    if (limit - top < Math.min(120, el.scrollHeight)) top = Math.max(T, limit - el.scrollHeight);
    fit(limit - top);
    el.style.left = Math.max(L, Math.min(r.left, innerWidth - el.offsetWidth - R)) + 'px';
    el.style.top = top + 'px';
    return;
  }
  if (align === 'beside') {
    // Neben der Kachel (iPad): nie über bzw. hinter die Backup-Kachel – unten endet das Menü über ihr (R-4.2).
    const tr = sideFootRect(anchor.closest('#side'));
    const left0 = Math.max(L, Math.min(r.right - 40, innerWidth - el.offsetWidth - R));
    const bottom = tr && tr.height && left0 < tr.right ? tr.top - 12 : innerHeight - B;
    fit(bottom - T);
    top = Math.max(T, Math.min(r.top, bottom - el.offsetHeight));
  } else {
    // Seit 5.21.0 (APD-187): steht die Schaltfläche in einer festen Leiste, beginnt das Menü genau am Ende der Leiste (dazwischen blitzte die Seite durch),
    // sonst 8 px unter der Schaltfläche; die Sprechblase steht immer 8 px darunter
    const bar = el.classList.contains('menu') ? fixedBar(anchor) : null, start = bar ? Math.max(r.bottom, bar.getBoundingClientRect().bottom) : r.bottom + 8;
    const below = innerHeight - start - B, above = r.top - 8 - T;
    if (el.scrollHeight <= below || below >= 200 || below >= above) { fit(below); top = start; }
    else { fit(above); top = r.top - 8 - el.offsetHeight; }
  }
  const w = el.offsetWidth;
  let left = align === 'right' ? r.right - w : align === 'beside' ? r.right - 40 : r.left;
  left = Math.max(L, Math.min(left, innerWidth - w - R));
  el.style.left = left + 'px';
  el.style.top = Math.max(T, top) + 'px';
}

// Einträge: { icon, label, sub, red, tick, disabled, act } (tick und icon zusammen: Häkchen vorne, dann Icon und Text) · { …, value, submenu: [Einträge] } (Untermenü ›, eine Ebene)
// · { label, schalter: true|false, act(an) } (Schalter, seit 4.54.0) · 'sep' (Abstand) · 'line' (Strich) · { note } (graue Zeile) · { note, longPress: true } (graue Zeile, langes Drücken schaltet den Messmodus frei,
// seit 4.40.0, APD-77) · { messPlatz } (Platz des versteckten Messmodus, zeigt nichts). Ein Abstand ohne Eintrag danach entfällt.
// Seit 4.35.0 (R-1.8, V3, V4): Einträge mit Häkchen-Spalte sind menuitemcheckbox mit aria-checked (‚Hell, ausgewählt‘), Einträge mit
// Untermenü haben aria-haspopup und aria-expanded, die graue Zeile darunter ist ihre Beschreibung.
let menuNr = 0;
const menuDanach = (items, i) => items.slice(i + 1).find(x => !x?.messPlatz);
const menuHtml = items => { const nr = ++menuNr; return items.map((it, i) => it?.messPlatz ? ''
  : it === 'sep' ? (n => !n || n === 'sep' || n === 'line' ? '' : '<div class="sep" role="separator"></div>')(menuDanach(items, i))
  : it === 'line' ? '<div class="line" role="separator"></div>'
  : it.note ? `<div class="note${it.longPress ? ' halten' : ''}" role="presentation">${esc(it.note)}</div>`
  // seit 4.54.0 (APD-120): Schalter im Menü – Rolle ‚Schalter‘ mit Zustand, rechts der Schalter wie in den Einstellungen (15.15)
  : 'schalter' in it ? `<button type="button" class="mi sw" data-i="${i}" role="switch" aria-checked="${it.schalter ? 'true' : 'false'}">${esc(it.label)}<span class="schalter" aria-hidden="true"></span></button>`
  : `<button type="button" class="mi ${it.red ? 'red' : ''} ${it.sub ? 'has-sub' : ''}" data-i="${i}" ${it.disabled ? 'disabled' : ''} role="${'tick' in it ? 'menuitemcheckbox' : 'menuitem'}"${
      'tick' in it ? ` aria-checked="${it.tick ? 'true' : 'false'}"` : ''}${it.submenu ? ' aria-haspopup="menu" aria-expanded="false"' : ''}${it.sub ? ` aria-describedby="mi${nr}-${i}"` : ''}>${
      'tick' in it ? `<span class="tick">${it.tick ? ic('check') : ''}</span>` : ''}${it.icon ? ic(it.icon) : ''}${esc(it.label)}${
      it.value ? `<span class="val">${esc(it.value)}</span>` : ''}${it.submenu ? ic('chevron-right', 'chev') : ''}</button>${
      it.sub ? `<div class="sub" id="mi${nr}-${i}">${esc(it.sub)}</div>` : ''}`).join(''); };
// Seit 4.10.0 (R-8.1): Menüs, Untermenüs und Sprechblasen bleiben beim Drehen (quer ↔ hoch) und bei jeder
// Größenänderung an ihrer Schaltfläche – neu ausgerichtet, ganz sichtbar. Baut die App die Leiste dabei neu
// auf, wird die Schaltfläche über ihre id wiedergefunden; gibt es sie nicht mehr, schließt sich das Menü.
const floating = new Set();
function liveAnchor(anchor) {
  if (anchor.isConnected) return anchor.getClientRects().length ? anchor : null;
  const again = wiederFinden(anchor);
  if (again) sourcehighlight.refresh(document);   // seit 4.67.0 (APD-136): die Bean tönt die wiedergefundene Schaltfläche, wenn sie Quelle ist
  return again || null;
}
function placeFloating() { floating.forEach(f => f()); }
const replaceSoon = () => { requestAnimationFrame(() => requestAnimationFrame(placeFloating)); setTimeout(placeFloating, 350); };
window.addEventListener('resize', replaceSoon);
window.addEventListener('orientationchange', replaceSoon);
window.visualViewport?.addEventListener('resize', replaceSoon);

// Seit 4.42.0 (APD-87, R-4.1): die Mehr-Schaltfläche zeigt bei offenem Menü drei senkrechte Punkte (ellipsis-vertical), beim Schließen
// wieder waagrechte – sofort, ohne Bewegung; andere Schaltflächen (Kontextmenü, Auswahl) behalten ihr Icon.
function mehrKippen(knopf, offen) {
  const s = knopf?.querySelector?.(':scope > svg[data-mehr]');
  if (s) s.innerHTML = ICONS[offen ? 'ellipsis-vertical' : 'ellipsis'];
}
// R-4.13 (seit 4.53.0, APD-38/T-16, Testfall-Liste APD-62/M-1 bis M-11): Menü, Untermenü, Kontextmenü und Sprechblase wachsen in 0,35 s aus
// ihrer Schaltfläche (20 % → volle Größe, Kurve wie das Blatt) und schrumpfen beim Schließen in 0,25 s dorthin zurück (wie Muster Variante A:
// auf 60 % und ausgeblendet). Die Lage setzt placeAt wie ohne Bewegung – die Bewegung ist nur eine Animation ohne fill, die Endlage ist dieselbe.
// Beim Schließen ist der Baustein sofort weg (Zustand, Fokus, Sperre wie bisher); ein Abbild (.zu-geist, mit den berechneten Stilen, nicht
// bedienbar, für VoiceOver verborgen) schrumpft ab der aktuellen Stelle – auch mitten im Öffnen (M-3). ‚Bewegung reduzieren‘: nur Überblenden 0,2 s.
const WACHS_KURVE = 'cubic-bezier(.32,.72,0,1)', WACHS_MS = 350, SCHRUMPF_MS = 250, RUHIG_MS = 200;
// R-1.12 (seit 4.57.0, APD-127, gemessen an der Seitenleiste in Notizen): Gleitbewegungen – öffnen, hinein und nach oben mit einer Feder ohne
// Nachschwingen, Antwortzeit 0,35 s (1 − (1 + ωt)·e^(−ωt), ω = 2π/0,35 s; als linear()-Kurve über GLEIT_AUF_MS 0,5 s, 99 % nach 370 ms – dieselbe
// Kurve steht in design.css bei dialog.gleitet); schließen und hinaus ease-in-out in GLEIT_ZU_MS 0,25 s; nach einer Geste der Rest anteilig,
// mindestens GLEIT_MIN_MS 0,15 s. Menü und Sprechblase (R-4.13) bleiben bei WACHS_KURVE.
const gleitWert = t => 1 - (1 + 2 * Math.PI / 0.35 * t) * Math.exp(-2 * Math.PI / 0.35 * t);
const GLEIT_AUF_MS = 500, GLEIT_ZU_MS = 250, GLEIT_MIN_MS = 150, GLEIT_ZU = 'ease-in-out';
const GLEIT_FEDER = 'linear(' + Array.from({ length: 31 }, (_, i) => (gleitWert(i / 30 * 0.5) / gleitWert(0.5)).toFixed(4)).join(', ') + ')';
// dieselbe Feder für eigenes Rollen Bild für Bild (Titel antippen): k = Anteil der 0,5 s
const gleitFeder = k => k >= 1 ? 1 : gleitWert(k * 0.5) / gleitWert(0.5);
function wachsUrsprung(el, anchor) {
  // Lage aus left/top (setzt placeAt) – getBoundingClientRect wäre mitten in der Bewegung verkleinert
  const b = el.getBoundingClientRect(), x = parseFloat(el.style.left), y = parseFloat(el.style.top);
  const r = { left: Number.isFinite(x) ? x : b.left, top: Number.isFinite(y) ? y : b.top };
  const a = anchor?.isConnected && anchor.getClientRects().length ? anchor.getBoundingClientRect() : null;
  return a ? `${Math.round(a.left + a.width / 2 - r.left)}px ${Math.round(a.top + a.height / 2 - r.top)}px` : '50% 50%';
}
function wachsen(el, anchor) {
  if (!el.animate) return;
  if (bewegungRuhig()) { el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: RUHIG_MS, easing: 'ease-out' }); return; }
  el.style.transformOrigin = wachsUrsprung(el, anchor);
  el.animate([{ opacity: 0, transform: 'scale(.2)' }, { opacity: 1, transform: 'none' }], { duration: WACHS_MS, easing: WACHS_KURVE });
}
function schrumpfen(el, anchor) {
  if (!el.animate || !el.isConnected || !el.getClientRects().length) return;
  const ruhig = bewegungRuhig(), cs = getComputedStyle(el), von = { opacity: cs.opacity, transform: cs.transform === 'none' ? 'none' : cs.transform };
  const g = el.cloneNode(true), quellen = [el, ...el.querySelectorAll('*')], ziele = [g, ...g.querySelectorAll('*')];
  quellen.forEach((q, i) => { const s = getComputedStyle(q), z = ziele[i]; for (const p of s) z.style.setProperty(p, s.getPropertyValue(p)); z.removeAttribute('id'); });
  g.className = 'zu-geist'; g.dataset.von = el.className;   // data-von: woraus das Abbild stammt (für die Prüfung)
  g.removeAttribute('role'); g.removeAttribute('aria-label'); g.removeAttribute('aria-labelledby'); g.removeAttribute('aria-modal');
  g.setAttribute('aria-hidden', 'true'); g.inert = true;
  g.style.pointerEvents = 'none'; g.style.transition = 'none';
  if (!ruhig) g.style.transformOrigin = wachsUrsprung(el, anchor);
  el.parentNode.append(g);
  const a = g.animate(ruhig ? [{ opacity: von.opacity }, { opacity: 0 }] : [von, { opacity: 0, transform: 'scale(.6)' }],
    { duration: ruhig ? RUHIG_MS : SCHRUMPF_MS, easing: ruhig ? 'ease-out' : 'ease-in', fill: 'forwards' });
  const weg = () => g.remove();
  a.onfinish = weg; a.oncancel = weg;
  setTimeout(weg, SCHRUMPF_MS + 500);   // falls der Bildwechsel ausbleibt (Seite im Hintergrund)
}

// Abfrage als Sprechblase an der angetippten Schaltfläche. Seit 4.60.0 (APD-30/V-7, V-8, R-1.4): alles daneben ist eingegraut (Schwarz 20 %)
// und gesperrt – daneben tippen ändert nichts; Esc bzw. ⌘. = ‚Abbrechen‘.
// Schaltflächen ohne Icons wie in Apple-Abfragen: die Aktion rot gefüllt, darunter der Weg zurück in normaler Schrift.
// Seit 4.9.0: Abfrage mit mehreren Wegen (wie eine Apple-Abfrage mit drei Schaltflächen): die bevorzugte Aktion blau
// gefüllt (cls 'primary'), eine zerstörende in roter Schrift (cls 'danger-text'), zuletzt der Weg zurück.
// Ergebnis: value der gewählten Schaltfläche; Esc bzw. ⌘. ergibt null. Seit 4.60.0 (APD-30/V-7, V-8, R-1.4) graut die Ebene dahinter alles daneben ein
// (Schwarz 20 %, .layer.schleier) und daneben tippen ändert nichts (bis 4.59.x: ergab null). Gehört der Anker zu einer offenen Kachel der
// Wischaktionen (schleierFrei), bleiben Kachel und Kapseln frei (ein Loch im Grau, APD-30/W-22).
// Seit 4.41.0 (APD-81/F-2): feld – die Abfrage gehört zu diesem Textfeld (ⓧ); Fokus und Tastatur bleiben darin, solange sie offen ist
// (nichts wird gesperrt oder fokussiert, Antippen der Blase und daneben nimmt dem Feld den Fokus nicht).
// Seit 5.14.0 (APD-149/J-10): die Sprechblase liegt auf dem Stapel der Seite (Art popover); der Stapel tönt die Schaltfläche, solange sie offen ist.
// choosePopInner zeichnet sie (der Stapel ruft sie); zu(v) schließt sie mit dem Ergebnis v. Ohne sichtbare Schaltfläche steht sie mittig.
function choosePopInner(anchor, html, buttons, { feld = null } = {}) {
  let zu = null;
  const r = new Promise(resolve => {
    const visible = anchor?.isConnected && anchor.getClientRects().length;
    const host = (visible && anchor.closest('dialog')) || (dlg.open ? dlg : document.body);
    const layer = blockingLayer();   // daneben tippen ändert nichts (APD-30/V-7)
    layer.classList.add('schleier');
    const loch = (anchor && schleierFrei.get(anchor)) || null;
    if (loch) { layer.classList.add('mit-loch'); layer.append(Object.assign(document.createElement('div'), { className: 'schleier-loch' })); }
    // das Loch folgt der offenen Kachel samt Kapseln (nach dem Drehen neu gemessen)
    const lochSetzen = () => { const l = layer.querySelector('.schleier-loch'); if (!l) return; const r = loch();
      if (!r) { layer.classList.remove('mit-loch'); l.remove(); return; }
      Object.assign(l.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' }); };
    const pop = document.createElement('div');
    pop.className = 'pop';
    // Seit 4.10.0 (R-9.2): Wege mit Erklärung (desc) stehen je in einer eigenen Kachel – Erklärung, darunter die Schaltfläche;
    // Wege ohne Erklärung (z. B. Abbrechen) darunter wie bisher.
    const btn = (b, i) => `<button type="button" class="${b.cls || ''}" data-i="${i}">${esc(b.label)}</button>`;
    const tiles = buttons.map((b, i) => b.desc ? `<div class="tile"><p>${b.desc}</p>${btn(b, i)}</div>` : '').join('');
    // R-1.8 (seit 4.35.0, V6): Abfrage für VoiceOver – alertdialog mit dem Text als Name, modal; der Fokus liegt auf der Blase
    const pid = 'pop' + ++popNr;
    pop.innerHTML = `<p id="${pid}">${html}</p>${tiles ? `<div class="tiles">${tiles}</div>` : ''}<div class="btns">${buttons.map((b, i) => b.desc ? '' : btn(b, i)).join('')}</div>`;
    pop.setAttribute('role', 'alertdialog');
    pop.setAttribute('aria-modal', 'true');
    pop.setAttribute('aria-labelledby', pid);
    pop.tabIndex = -1;
    if (tiles) pop.classList.add('wide');
    const place = () => {
      lochSetzen();
      if (!visible) { pop.style.left = (innerWidth - pop.offsetWidth) / 2 + 'px'; return; }
      const a = liveAnchor(anchor);
      // Schaltfläche nicht mehr zu sehen: die Abfrage bleibt offen und steht mittig (eine Entscheidung geht nicht verloren).
      if (!a) { pop.style.left = (innerWidth - pop.offsetWidth) / 2 + 'px'; pop.style.top = Math.max(popoverMargins().T, (innerHeight - pop.offsetHeight) / 2) + 'px'; return; }
      anchor = a;
      placeAt(pop, anchor, anchor.classList.contains('side-row') ? 'beside' : anchor.getBoundingClientRect().left > innerWidth / 2 ? 'right' : 'left');
    };
    floating.add(place);
    let entsperren = null;
    const done = v => {
      if (!pop.isConnected) return;
      floating.delete(place); schrumpfen(pop, visible ? anchor : null); layer.remove(); pop.remove();
      entsperren?.(); tastenStapel.splice(tastenStapel.indexOf(tasten) >>> 0, 1);
      if (!feld) fokusZurueck(visible ? anchor : null, host);   // V6: zurück auf die Schaltfläche bzw. die Kopfzeile, ohne Rollen
      resolve(v);
    };
    zu = done;
    pop.querySelectorAll('[data-i]').forEach(b => b.onclick = () => done(buttons[b.dataset.i].value));
    // R-4.7 (K4): Eingabe = der blaue Weg, sonst der Weg zurück – nie die rote Aktion; Esc bzw. ⌘. = Abbrechen (das Fenster bleibt);
    // Tab und Pfeile markieren mit Umlauf, die Leertaste drückt die markierte Schaltfläche (auch die rote)
    const tasten = e => {
      const bs = [...pop.querySelectorAll('[data-i]')];
      if (istAbbruch(e)) { verbrauchen(e); done(null); return; }
      if (e.key === 'Enter') {
        verbrauchen(e);
        const blau = buttons.findIndex(b => b.cls === 'primary'), zurueck = buttons.findLastIndex(b => !b.cls || !/danger/.test(b.cls));
        const i = blau >= 0 ? blau : zurueck;
        done(i >= 0 ? buttons[i].value : null);
        return;
      }
      const d = { Tab: e.shiftKey ? -1 : 1, ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
      if (!d) return;
      verbrauchen(e);
      const i = bs.indexOf(document.activeElement);
      focus(bs[i < 0 ? (d > 0 ? 0 : bs.length - 1) : (i + d + bs.length) % bs.length]);
    };
    host.append(layer, pop);
    lochSetzen();
    if (visible) placeAt(pop, anchor, anchor.classList.contains('side-row') ? 'beside' : anchor.getBoundingClientRect().left > innerWidth / 2 ? 'right' : 'left');
    else { pop.style.left = (innerWidth - pop.offsetWidth) / 2 + 'px'; pop.style.top = '120px'; }
    wachsen(pop, visible ? anchor : null);   // R-4.13: die Sprechblase wächst aus ihrer Schaltfläche
    tastenStapel.push(tasten);
    if (feld) { for (const el of [layer, pop]) { el.addEventListener('pointerdown', e => e.preventDefault()); el.addEventListener('mousedown', e => e.preventDefault()); } return; }
    entsperren = sperreAusser(host, [layer, pop]);
    focus(pop);
  });
  r.zu = v => zu?.(v);
  return r;
}
let popNr = 0;

/* ---------- AD-Bean expansiontooltip: ganzer Titel beim langen Drücken (seit 5.20.0 als Bean, APD-136 Paket 4, R-2.5, R-1.13) ---------- */

// R-2.5 (seit 4.47.0, APD-101): gekürzter Titel – ist der Titel der Kopfzeile (15.3) bzw. der Fenster-Kopfzeile (15.8) mit ‚…‘ gekürzt,
// zeigt langes Drücken (R-3.5: still, 0,6 s) den ganzen Titel in einer Sprechblase direkt unter der Kopfzeile, Pfeil zur Mitte des Titels,
// Schrift wie der Titel, umgebrochen, ganz auf dem Bildschirm (R-4.5). Sie bleibt, bis man irgendwo tippt (dieser Tipp schließt nur sie),
// rollt, Esc drückt oder dreht. Ein ganz sichtbarer Titel und kurzes Antippen zeigen nichts. Apple zeigt hier die Großanzeige in der
// Mitte (Abweichung, Designrichtlinie 16). Für VoiceOver trägt der Titel selbst den ganzen Text (R-1.8) – die Blase ist nur zu sehen.
// Name nach Vorbild (Zusammenarbeit 1): AppKit NSControl.allowsExpansionToolTips – der ganze Text, wenn er gekürzt ist.
// Schnittstelle (R-1.13, Liste der AD-Beans in Designrichtlinie 15) – die App muss nichts tun:
//   createExpansiontooltip(root, { items }) – ui.js legt die eine Bean der Seite an (AD.expansiontooltip); root: Ort der Blase ohne offenes Fenster
//     (document.body), items: Selektor der Titel
//   e.current (nur lesen) – der Titel mit offener Blase oder null
// CSS nur unter .ad-expansiontooltip.
const TITLE_ITEMS = '.dlg-head h3, .ad-navigationbar-title';
function createExpansiontooltip(root, { items = TITLE_ITEMS } = {}) {
  const truncated = t => t.scrollWidth > t.clientWidth + 1 && +getComputedStyle(t).opacity > 0.5;
  let press = null, bubble = null, clickLockUntil = 0;
  function pressEnd() { if (press) { clearTimeout(press.timer); press = null; } }
  function hide() {
    const b = bubble; if (!b) return;
    bubble = null; b.el.remove();
    removeEventListener('resize', b.turned); tastenStapel.splice(tastenStapel.indexOf(b.keys) >>> 0, 1);
  }
  function show(t) {
    hide();
    const host = t.closest('dialog') || root;
    const el = document.createElement('div');
    el.className = 'ad-expansiontooltip';
    el.setAttribute('aria-hidden', 'true');
    el.textContent = t.textContent.trim();
    const c = getComputedStyle(t);
    el.style.font = c.font;
    host.append(el);
    // unter der ganzen Zeile des Titels (Schaltflächen daneben eingeschlossen), waagrecht mittig unter dem Titel, im Bildschirm gehalten
    const r = t.getBoundingClientRect(), row = t.closest('.dlg-head') || t.parentElement;
    const bottom = Math.max(r.bottom, ...[...row.querySelectorAll('button')].map(k => k.getBoundingClientRect())
      .filter(k => k.height && k.top < r.bottom && k.bottom > r.top).map(k => k.bottom));
    const { L, R } = popoverMargins(), w = el.offsetWidth, middle = r.left + r.width / 2;
    const left = Math.max(L, Math.min(middle - w / 2, innerWidth - R - w));
    el.style.left = left + 'px';
    el.style.top = (bottom + 10) + 'px';
    el.style.setProperty('--pfeil', Math.max(16, Math.min(w - 16, middle - left)) + 'px');
    const keys = e => { if (istAbbruch(e)) { verbrauchen(e); hide(); } };
    const width = innerWidth, turned = () => { if (innerWidth !== width) hide(); };
    addEventListener('resize', turned);
    tastenStapel.push(keys);
    bubble = { el, t, keys, turned };
  }
  // Ein Tipp bei offener Blase schließt nur sie: pointerdown schließt, der Klick danach (und das Fokussieren eines Felds) entfällt.
  addEventListener('pointerdown', e => {
    pressEnd();
    if (bubble) {
      if (bubble.el.isConnected) { hide(); clickLockUntil = performance.now() + 1000; return; }
      hide();
    }
    const t = e.target.closest?.(items);
    if (!t || !e.isPrimary || e.button > 0 || document.querySelector('.menu, .pop')) return;
    press = { t, x0: e.clientX, y0: e.clientY, timer: setTimeout(() => {
      press = null;
      if (navZug?.aktiv || sheetDrag?.aktiv || !t.isConnected || !truncated(t)) return;
      clickLockUntil = performance.now() + 1000;   // das Loslassen danach löst nichts aus
      show(t);
    }, 600) };
  }, true);
  addEventListener('pointermove', e => { if (press && Math.hypot(e.clientX - press.x0, e.clientY - press.y0) > LANG_WEG) pressEnd(); }, true);
  ['pointerup', 'pointercancel'].forEach(t => addEventListener(t, e => { pressEnd(); if (e.type === 'pointercancel') clickLockUntil = 0; }, true));
  addEventListener('mousedown', e => { if (performance.now() < clickLockUntil) e.preventDefault(); }, true);
  addEventListener('click', e => { if (performance.now() < clickLockUntil) { clickLockUntil = 0; e.preventDefault(); e.stopImmediatePropagation(); } }, true);
  addEventListener('scroll', () => { pressEnd(); hide(); }, { capture: true, passive: true });
  if (root instanceof Element) root.dataset.adBean = 'expansiontooltip';
  return { get current() { return bubble?.el.isConnected ? bubble.t : null; } };
}
const expansiontooltip = createExpansiontooltip(document.body);

scrollview[SCROLLVIEW_PART].listenTitle();   // Titel antippen: Hörer an dieser Stelle der Reihe

/* ---------- AD-Bean highlight: Rückmeldung beim Berühren und Klicksperre (seit 5.12.0, APD-135/B-3.3 Schritt 3, R-3.6, R-1.15, R-1.13) ---------- */

// R-3.6 (seit 4.48.0, APD-105 Variante C, Testfall-Liste arbeit/APD-105 Testfall-Liste.md B-1 bis B-8): Rückmeldung beim Berühren wie Apple –
// solange der Finger liegt, wird eine Schaltfläche blass (Klasse .highlighted: Icon und Text 35 %), eine Listen- oder Tabellenzeile grau
// (rows; Zeilen ohne <button> zählen, wenn die App ihnen ein onclick gibt). Schaltflächen sofort, in Rollbereichen (Liste,
// Smiley-Leiste, Kapsel – jede Fläche, die rollen kann) erst nach delay, damit beim Rollen nichts aufblitzt. Wandert der Finger
// mehr als allowableMovement oder rollt die Fläche, verschwindet sie, und der Klick danach löst nichts aus. Loslassen blendet in 0,15 s aus
// (.highlight-fade). Gesperrte Schaltflächen zeigen nichts. ‚Blau getönt = gedrückt‘ (.on, offenes Menü) bleibt davon unberührt.
// Seit 4.48.2 (APD-107 Variante C, Testfall-Liste arbeit/APD-107 Testfall-Liste.md S-1 bis S-13): eine Schaltfläche einer Leiste (items der AD-Bean largecontentviewer) hebt sich
// stattdessen als helle Fläche mit Schatten 1,3-fach über seine Kapsel (design.css); das Loslassen nach dem Abbruch ist gesperrt, wie lange
// der Finger auch liegt – Safari meldet beim Wegziehen in einer Leiste kein pointercancel und schickt beim Loslassen den Klick (Messung P-88/1:
// 843 ms nach dem Abbruch öffnete sich das Menü, die Sperre galt nur 600 ms).
// Seit 5.12.0 (APD-135/B-3.3 Schritt 3, Wortlaut arbeit/APD-135 0041 B-3.3 Schritt 3 Wortlaut Beans.md, Testfall-Liste APD-135/T-1 bis T-16): AD-Bean
// highlight mit der Klicksperre (clickLock, bis 5.11.0 klickSperre mit an, los, frei, aktiv, nimm) und dem eigenen Klick (click, bis 5.11.0 eigenKlick);
// Klassen englisch (.beruehrt → .highlighted, .beruehrt-aus → .highlight-fade, .tippziel → .tap-target). Namen nach Vorbild (Zusammenarbeit 1): UIKit
// UIControl.isHighlighted (Zustand ‚highlighted‘, ohne is) und allowableMovement wie bei der AD-Bean longpress.
// Schnittstelle (R-1.13, Liste der AD-Beans in Designrichtlinie 15) – die App nutzt nur diese Namen:
//   createHighlight(root, { delay, rows, exclude, allowableMovement }) – ui.js legt die eine Bean der Seite an (AD.highlight); root: Grenze der Suche
//     nach dem berührten Element (document.body)
//   h.current (nur lesen) – das berührte Element oder null
//   h.cancel() – bricht ab, der Klick danach löst nichts aus · h.clear() – nimmt die Hervorhebung sofort weg
//   h.clickLock() → Sperre { begin(), end(), release(), active, take() } – Wischen tippt nie an (Erklärung unten) · h.click(element) – Klick von ui.js
//     selbst, ohne Sperre
const BERUEHR_VERZUG = 80;
const BERUEHR_ZEILE = '.side-row, .irow, .menu .mi, tr, .box, li';
const BERUEHR_NICHT = 'input, textarea, select, label, a, dialog, .layer, .nav-schleier, .menu .note';
// R-3.6 (seit 4.67.2, P-118/F-1 Variante B): Maß des Hebens aus der Breite – 1,3-fach, höchstens aber 24 px breiter (design.css --press-scale)
function pressScale(el) { const w = el.offsetWidth; if (w > 0) el.style.setProperty('--press-scale', Math.min(1.3, (w + 24) / w).toFixed(3)); }
function createHighlight(root, { delay = BERUEHR_VERZUG, rows = BERUEHR_ZEILE, exclude = BERUEHR_NICHT, allowableMovement = LANG_WEG } = {}) {
  let beruehr = null, beruehrWeg = null, klickEigen = false;
  const beruehrZiel = t => {
    for (let el = t?.nodeType === 1 ? t : t?.parentElement; el && el !== root; el = el.parentElement) {
      if (el.matches('button')) return el.disabled || el.getAttribute('aria-disabled') === 'true' || el.closest('.menu .note') ? null : el;
      if (el.matches(exclude)) return null;
      if (typeof el.onclick === 'function' && el.matches(rows)) return el;
    }
    return null;
  };
  // Rollbereich: eine Fläche über dem Element ist zum Rollen gemacht (overflow auto/scroll – wie Apple auch, solange sie noch nicht voll
  // ist); eine feste oder haftende Leiste bzw. ein Fenster davor beendet die Suche (Leisten-Schaltflächen: sofort)
  const imRollbereich = el => {
    for (let p = el.parentElement; p && p !== root && p !== document.documentElement; p = p.parentElement) {
      const c = getComputedStyle(p);
      if (c.position === 'fixed' || c.position === 'sticky' || p.matches('dialog')) return false;
      if (/auto|scroll/.test(c.overflowY + ' ' + c.overflowX)) return true;
    }
    const d = document.scrollingElement;
    return !!d && d.scrollHeight > d.clientHeight + 1;
  };
  const beruehrAus = (sofort = false) => {
    const b = beruehr; if (!b) return;
    beruehr = null; clearTimeout(b.timer);
    const el = b.el;
    if (!el.classList.contains('highlighted')) return;
    if (!sofort) { el.classList.add('highlight-fade'); setTimeout(() => el.classList.remove('highlight-fade'), 200); }
    el.classList.remove('highlighted');
  };
  // der Klick nach einem abgebrochenen Berühren (gewandert, gerollt) löst nichts aus – nur dieser eine: gesperrt bis zum Loslassen, dann noch
  // 400 ms für den Klick, der ihm folgt (seit 4.48.2, APD-107/S-1, S-5); die Tastatur gibt sofort frei (S-6)
  const beruehrAbbruch = () => { if (!beruehr) return; beruehrWeg = { el: beruehr.el, bis: Infinity }; beruehrAus(true); };
  addEventListener('pointerdown', e => {
    beruehrAus(true); beruehrWeg = null;
    if (!e.isPrimary || e.button > 0) return;
    const el = beruehrZiel(e.target); if (!el) return;
    if (!el.matches('button')) el.classList.add('tap-target');   // R-3.6 (seit 4.48.1, APD-106): keine Textauswahl und Lupe beim Halten
    else pressScale(el);
    const an = () => { if (beruehr?.el === el && el.isConnected && !el.classList.contains('lifted')) { el.classList.remove('highlight-fade'); el.classList.add('highlighted'); } };
    beruehr = { el, x0: e.clientX, y0: e.clientY, timer: 0 };
    if (imRollbereich(el)) beruehr.timer = setTimeout(an, delay); else an();
  }, true);
  addEventListener('pointermove', e => {
    if (beruehr && Math.hypot(e.clientX - beruehr.x0, e.clientY - beruehr.y0) > allowableMovement) beruehrAbbruch();
  }, true);
  addEventListener('pointerup', () => beruehrAus(), true);
  addEventListener('pointercancel', () => beruehrAbbruch(), true);
  addEventListener('scroll', e => { if (beruehr && (e.target === document || e.target.contains?.(beruehr.el))) beruehrAbbruch(); }, { capture: true, passive: true });
  ['pointerup', 'pointercancel'].forEach(t => addEventListener(t, () => { if (beruehrWeg?.bis === Infinity) beruehrWeg.bis = performance.now() + 400; }, true));
  addEventListener('keydown', () => { beruehrWeg = null; }, true);
  addEventListener('click', e => {
    const w = beruehrWeg; beruehrWeg = null;
    if (w && performance.now() < w.bis && w.el.contains(e.target) && !largeContentClick) { e.preventDefault(); e.stopImmediatePropagation(); }
  }, true);
  const bean = {
    get current() { return beruehr?.el || null; },
    cancel() { beruehrAbbruch(); },
    clear() { beruehrAus(true); },
    // Seit 4.50.0 (APD-108, Testfall-Liste arbeit/APD-108 Testfall-Liste.md W-1 bis W-13; Designrichtlinie 13 ‚Klick nach dem Wischen‘): Safari
    // schickt nach dem Loslassen einen Klick an das Element unter dem Aufsetzen, auch nach weitem Weg, als eigene Aufgabe 1–4 ms nach pointerup –
    // nach einem setTimeout 0 (Messung APD-106, Fall 3). Eine Sperre ‚Wischen tippt nie an‘ gilt darum wie nach dem Abbruch oben: begin() bis zum
    // Loslassen, end() danach noch 400 ms für genau einen Klick (der erste verbraucht ihn: take()); das nächste Aufsetzen (release()) und jede Taste
    // geben frei. Klicks, die ui.js selbst auslöst (click(element), z. B. das x nach dem Ziehen des Fensters), sperrt sie nicht.
    clickLock() {
      let bis = 0;
      const s = { begin() { bis = Infinity; }, end() { if (bis === Infinity) bis = performance.now() + 400; }, release() { bis = 0; },
        get active() { return performance.now() < bis; },
        take() { if (klickEigen || performance.now() >= bis) return false; bis = 0; return true; } };
      addEventListener('keydown', s.release, true);
      return s;
    },
    click(element) { klickEigen = true; try { element.click(); } finally { klickEigen = false; } },
  };
  if (root instanceof Element) root.dataset.adBean = 'highlight';
  return bean;
}
const highlight = createHighlight(document.body);

/* ---------- AD-Bean largecontentviewer: Großanzeige der Leisten-Schaltflächen (seit 5.20.0 als Bean, APD-136 Paket 4, R-2.6, R-1.10, R-1.13) ---------- */

// R-2.6 (seit 4.48.0, APD-104 Variante A, Testfall-Liste arbeit/APD-104 Testfall-Liste.md L-1 bis L-9): Großanzeige für Leisten-Schaltflächen wie
// Apple (WWDC19 Session 261) – ab der Textgröße AX1 (html.ts-ax) zeigt langes Drücken (R-3.5: still, 0,6 s) auf eine Schaltfläche einer Leiste
// (Kopfzeile, Fenster-Kopfzeile, Seitenleiste, schwebende Schaltflächen) Icon und Namen groß in der Mitte des Bildschirms; gleitet der Finger über
// die Schaltflächen, wechselt die Anzeige; Loslassen über einer Schaltfläche löst sie aus, daneben schließt sie nur. Unter AX1 und bei kurzem Antippen
// nichts davon. Esc und Drehen schließen sie ohne Auslösen. Die Anzeige ist nur zu sehen (aria-hidden) – VoiceOver nennt jede Schaltfläche (R-1.8).
// Solange sie offen ist, rollt die Seite nicht mit (touchmove), damit Safari den Finger nicht übernimmt.
// Name nach Vorbild (Zusammenarbeit 1): UIKit UILargeContentViewerInteraction.
// Schnittstelle (R-1.13, Liste der AD-Beans in Designrichtlinie 15) – die App muss nichts tun:
//   createLargecontentviewer(root, { items }) – ui.js legt die eine Bean der Seite an (AD.largecontentviewer); root: Ort der Anzeige ohne offenes Fenster
//     (document.body), items: Selektor der Schaltflächen aller Leisten
//   l.current (nur lesen) – die gezeigte Schaltfläche oder null
// CSS nur unter .ad-largecontentviewer.
let largeContentClick = false;   // die Großanzeige löst gerade eine Schaltfläche aus – die Klicksperre der AD-Bean highlight (oben) lässt diesen Klick durch
const BAR_ITEMS = ':is(.ad-navigationbar, .bbar, .dlg-head, .side-head, #side .ad-searchfield, .ad-scrollview-buttons) button';
function createLargecontentviewer(root, { items = BAR_ITEMS } = {}) {
  let press = null, view = null, clickLockUntil = 0;   // press: { button, x0, y0, open, timer }
  const label = k => (k.getAttribute('aria-label') || k.textContent || '').trim();
  function buttonAt(x, y) {
    const k = document.elementFromPoint(x, y)?.closest?.(items);
    return k && k.getClientRects().length && !k.closest('[inert]') ? k : null;
  }
  function removeView() {
    view?.remove(); view = null;
    if (press?.button) press.button.classList.remove('highlighted');
  }
  function hide() { if (!press) return; clearTimeout(press.timer); removeView(); press = null; }
  function show(k) {
    if (press.button && press.button !== k) press.button.classList.remove('highlighted');
    press.button = k; pressScale(k); k.classList.add('highlighted');
    const host = k.closest('dialog') || root;
    if (!view || view.parentNode !== host) {
      view?.remove();
      view = document.createElement('div');
      view.className = 'ad-largecontentviewer';
      view.setAttribute('aria-hidden', 'true');
      host.append(view);
    }
    const svg = k.querySelector('svg');
    view.innerHTML = (svg ? svg.outerHTML : '') + `<span>${esc(label(k))}</span>`;
    // in der Mitte des sichtbaren Bereichs – gemessen und nachgerückt, falls der Rahmen (Fenster) selbst verschoben ist
    view.style.left = view.style.top = '0px';
    const vv = window.visualViewport, h = vv ? vv.height : innerHeight, top = vv ? vv.offsetTop : 0;
    const r0 = view.getBoundingClientRect();
    view.style.left = Math.round((innerWidth - r0.width) / 2 - r0.left) + 'px';
    view.style.top = Math.round(top + Math.max(12, (h - r0.height) / 2) - r0.top) + 'px';
  }
  addEventListener('pointerdown', e => {
    hide();
    const k = e.target.closest?.(items);
    if (!k || !e.isPrimary || e.button > 0 || !document.documentElement.classList.contains('ts-ax')) return;
    press = { button: null, x0: e.clientX, y0: e.clientY, open: false, timer: setTimeout(() => {
      if (!press || navZug?.aktiv || sheetDrag?.aktiv || !k.isConnected) { press = null; return; }
      press.open = true; clickLockUntil = Infinity;   // der Klick nach dem Loslassen gehört der Großanzeige
      highlight.clear();   // die Rückmeldung beim Berühren übernimmt die Großanzeige (seit 5.12.0 über die AD-Bean highlight)
      show(k);
    }, 600) };
  }, true);
  addEventListener('pointermove', e => {
    if (!press) return;
    if (!press.open) { if (Math.hypot(e.clientX - press.x0, e.clientY - press.y0) > LANG_WEG) hide(); return; }
    const k = buttonAt(e.clientX, e.clientY);
    if (k && k !== press.button) show(k);
  }, true);
  function release(e) {
    if (!press) return;
    clearTimeout(press.timer);
    if (!press.open) { press = null; return; }
    const k = e.type === 'pointerup' ? buttonAt(e.clientX, e.clientY) : null;
    removeView(); press = null;
    clickLockUntil = performance.now() + 400;
    // seit 4.50.0 (APD-108): eigener Klick – die Sperre ‚Wischen tippt nie an‘ (clickLock der AD-Bean highlight) gilt für ihn nicht, der Finger glitt über die Schaltflächen
    if (k && !k.disabled) { largeContentClick = true; try { highlight.click(k); } finally { largeContentClick = false; } }
  }
  addEventListener('pointerup', release, true);
  addEventListener('pointercancel', release, true);
  addEventListener('click', e => {
    if (largeContentClick || performance.now() >= clickLockUntil) return;
    clickLockUntil = 0; e.preventDefault(); e.stopImmediatePropagation();
  }, true);
  addEventListener('touchmove', e => { if (press?.open && e.cancelable) e.preventDefault(); }, { passive: false, capture: true });
  addEventListener('contextmenu', e => { if (document.documentElement.classList.contains('ts-ax') && e.target.closest?.(items)) e.preventDefault(); }, true);
  addEventListener('scroll', () => { if (press && !press.open) hide(); }, { capture: true, passive: true });
  // Esc bei offener Anzeige schließt nur sie (am iPhone sonst auch ‚zurück‘) – die Stelle dieser Anmeldung bleibt: vor Menü und Fenster
  addEventListener('keydown', e => { if (!press || !istAbbruch(e)) return; if (press.open) verbrauchen(e); hide(); clickLockUntil = performance.now() + 400; }, true);
  { let width = innerWidth; addEventListener('resize', () => { if (innerWidth !== width) hide(); width = innerWidth; }); }
  if (root instanceof Element) root.dataset.adBean = 'largecontentviewer';
  return { get current() { return press?.open ? press.button : null; } };
}
const largecontentviewer = createLargecontentviewer(document.body);

/* ---------- AD-Bean sourcehighlight: Hervorgehobene Quelle (seit 4.67.0, APD-136, R-3.3, R-4.13, R-8.1, R-1.13) ---------- */

// Die Schaltfläche, Zeile oder Kachel, aus der etwas kommt – ein Fenster, ein Menü, ein Untermenü, eine Sprechblase oder eine laufende Aktion
// (Teilen, Dateiauswahl) –, bleibt blau getönt (Klasse `on`, R-3.3), bis es fertig ist, auch nach einem Neuaufbau und nach dem Drehen (R-8.1).
// Ersetzt seit 4.67.0 (APD-136, Listenzeile und Testfall-Liste arbeit/0145 APD-136 Bean sourcehighlight Vorschlag.md S-1 bis S-13) hold, release,
// markHeld, setOpener, markOpener und dlgOpener sowie die Tönung im Menü, im Untermenü und in der Sprechblase. Namen nach Vorbild (Zusammenarbeit 1):
// Apple `sourceItem` (UIPopoverPresentationController), `highlighted` (UIControl ohne `is`), Web-Ereignis `change`.
// Schnittstelle (R-1.13, Liste der AD-Beans in Designrichtlinie 15) – die App nutzt nur diese Namen:
//   createSourcehighlight(root) – ui.js legt die eine Bean für die Seite an (AD.sourcehighlight)
//   s.sourceItem (lesen und setzen; Standard '') – Quelle des offenen Fensters: setzen tönt sie und gibt die vorige frei, '' gibt frei
//   s.heldItems (nur lesen) – gehaltene Quellen (laufende Aktion, offenes Menü, Untermenü, Sprechblase)
//   s.hold(item) · s.release(item) · s.refresh(root) – item = CSS-Auswahl oder Element; refresh tönt nach einem Neuaufbau in root alle Quellen wieder
//   s.on('change', ({ item, highlighted }) => …) → abmelden
// Eine Stelle ist frei erst, wenn sie weder Quelle noch gehalten ist. Ein Element, das die App neu aufgebaut hat, findet refresh über id, data-id
// bzw. data-day wieder (wie fokusNachFenster); hold und release mit dem alten Element wirken danach auf das neue (seit 4.70.2, P-124/F-2).
function createSourcehighlight(root, { sourceItem = '' } = {}) {
  const hoerer = { change: new Set() };
  const gehalten = new Set();
  // Seit 4.70.2 (P-124/F-2): tauscht refresh ein gehaltenes Element gegen das neu aufgebaute, merkt die Bean den Tausch (alt → neu) – release(alt) und
  // hold(alt) wirken dann auf das neue (vorher blieb nach einem Neuaufbau bei offenem Menü die Schaltfläche gehalten und getönt)
  const getauscht = new Map();
  const aktuell = item => { for (let i = 0; item instanceof Element && getauscht.has(item) && i < 100; i++) item = getauscht.get(item); return item; };
  let quelle = '';
  const melde = (item, highlighted) => hoerer.change.forEach(fn => { try { fn({ item, highlighted }); } catch (e) { console.error(e); } });
  const finde = (item, r = root) => !item ? null : typeof item === 'string' ? (r.querySelector?.(item) || null) : item instanceof Element ? item : null;
  const getoent = el => !!el && (finde(quelle) === el || [...gehalten].some(i => finde(i) === el));
  const toenen = item => finde(item)?.classList.add('on');
  const freigeben = item => { const el = finde(item); if (el && !getoent(el)) el.classList.remove('on'); };
  const bean = {
    get sourceItem() { return quelle; },
    set sourceItem(v) {
      v = v || '';
      if (v) endReveal();   // APD-23: eine laufende Hervorhebung endet, sobald das nächste Fenster aufgeht
      if (v === quelle) { toenen(v); return; }
      const vorher = quelle; quelle = v;
      if (vorher) { freigeben(vorher); melde(vorher, false); }
      if (v) { toenen(v); melde(v, true); }
    },
    get heldItems() { return [...gehalten]; },
    hold(item) { if (!item) return; item = aktuell(item); const neu = !gehalten.has(item); gehalten.add(item); toenen(item); if (neu) melde(item, true); },
    release(item) {
      if (!item) return; item = aktuell(item);
      if (!gehalten.delete(item)) return;
      for (const alt of [...getauscht.keys()]) if (aktuell(alt) === item) getauscht.delete(alt);
      freigeben(item); melde(item, false);
    },
    refresh(r = root) {
      // seit 5.15.0 (APD-149/J-13): die wiedergefundene Quelle behält ihren Platz in der Reihenfolge (bis 5.14.0 ans Ende – dann galt z. B. für scrollanchor
      // eine früher gehaltene Kachel als die zuletzt gehaltene, RLB-132/T-2, wenn der Stapel die Quelle des Menüs schon vorher neu gefunden hatte)
      const liste = [...gehalten].map(item => {
        if (!(item instanceof Element) || item.isConnected) return item;
        const neu = wiederFinden(item); if (!neu || neu === item) return item;
        getauscht.set(item, neu); return neu;
      });
      gehalten.clear(); liste.forEach(item => gehalten.add(item));
      [...gehalten, quelle].forEach(item => { if (item instanceof Element) { if (item.isConnected && (r === document || r.contains(item))) item.classList.add('on'); } else if (item) r.querySelector?.(item)?.classList.add('on'); });
    },
    on(name, fn) { const h = hoerer[name]; if (!h || typeof fn !== 'function') return () => {}; h.add(fn); return () => { h.delete(fn); }; },
  };
  if (!(root instanceof Node)) { console.error('sourcehighlight: root fehlt'); return bean; }
  if (root instanceof Element) root.dataset.adBean = 'sourcehighlight';
  else document.documentElement.dataset.adBean = 'sourcehighlight';
  if (sourceItem) bean.sourceItem = sourceItem;
  return bean;
}
const sourcehighlight = createSourcehighlight(document.body);

/* ---------- Backup erstellen und laden (R-9.1, R-9.2, seit 4.10.0) ---------- */

// Ergebnis des Teilen-Menüs als Text für das kleine Fenster (✅ bzw. ⚠️ davor).
// Seit 4.57.0 (APD-116, R-10.8): der Dateiname steht allein in einer eigenen Zeile unter dem Satz (.fname, fett, ohne Punkt danach); jedes
// Wort am Stück (.fw), deshalb bricht er nur nach einem Leerzeichen – nie nach ‚-‘ oder ‚.‘.
const fileNameHtml = name => `<b class="fname">${String(name).split(' ').map(w => `<span class="fw">${esc(w)}</span>`).join(' ')}</b>`;
const SHARE_RESULT = {
  shared: name => `Teilen-Menü abgeschlossen für${fileNameHtml(name)}<div class="hint">Wenn du ‚In Dateien sichern‘ gewählt hast, liegt die Datei im gewählten Ordner.</div>`,
  downloaded: name => `Wird geladen:${fileNameHtml(name)}<div class="hint">Du findest die Datei in der Dateien-App unter ‚Downloads‘.</div>`,
  aborted: name => `Teilen-Menü abgebrochen – nicht gespeichert:${fileNameHtml(name)}`,
  error: name => `Konnte nicht übergeben werden:${fileNameHtml(name)}`,
  print: name => `Drucken-Menü geöffnet für${fileNameHtml(name)}<div class="hint">Dort über ‚Teilen‘ → ‚In Dateien sichern‘ als PDF ablegen.</div>`,
};
const shareResultText = (result, name) => `${result === 'aborted' || result === 'error' ? '⚠️' : '✅'} ${SHARE_RESULT[result](name)}`;
const MIME = { json: 'application/json', html: 'text/html', txt: 'text/plain' };
// R-6.2 (seit 4.11.3): Mustertabelle der Ausgabe (Designrichtlinie allgemein 10) – eine Quelle für jede Ausgabe, Vorschau und
// jeden Bericht (z. B. HTML-Ausgabe des Reiselogbuchs, Abgleichbericht): Systemschrift 11 pt, h1 20 pt, h2 14 pt, Tabellen
// mit Linien 1 px #999 (außen und Kopf #a5a5a5), Kopf fett mit dem Kopfverlauf von oben Weiß nach unten #d9d9d9 (seit 4.57.0, RLB-120:
// #ffffff 0 %, #ffffff 25 %, #f6f6f6 50 %, #e9e9e9 75 %, #d9d9d9 100 %), jede zweite Zeile #f5f5f5, Zeilen nicht über
// Seitenumbrüche teilen, dezente letzte Zeile 9 pt grau. scope: Klasse des Inhalts (z. B. '.rt').
const outputCss = scope => `
  ${scope} { font: 11pt/1.4 -apple-system, "Segoe UI", Roboto, Arial, sans-serif; color: #000; }
  ${scope}, ${scope} * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  ${scope} h1 { font-size: 20pt; margin: 0 0 8px; }
  ${scope} h2 { font-size: 14pt; margin: 20px 0 6px; break-after: avoid; page-break-after: avoid; }
  ${scope} table { border-collapse: collapse; }
  ${scope} .ict { display: inline-block; max-width: 100%; }
  ${scope} .ict .az-n { white-space: nowrap; }
  ${scope} .meta td { border: none; padding: 1px 16px 1px 0; vertical-align: top; }
  ${scope} table.grid { width: 100%; margin-top: 12px; table-layout: auto; }
  ${scope} table.grid.fit { width: auto; }
  ${scope} table.grid th, ${scope} table.grid td { border: 1px solid #999; padding: 6px 8px; vertical-align: top; text-align: left; }
  ${scope} table.grid thead th { background: linear-gradient(to bottom, #ffffff 0%, #ffffff 25%, #f6f6f6 50%, #e9e9e9 75%, #d9d9d9 100%); border-color: #a5a5a5; font-weight: 700; }
  ${scope} table.grid tr > :first-child { border-left-color: #a5a5a5; }
  ${scope} table.grid tr > :last-child { border-right-color: #a5a5a5; }
  ${scope} table.grid tbody:last-child tr:last-child > * { border-bottom-color: #a5a5a5; }
  ${scope} table.grid tbody tr:nth-child(even) { background: #f5f5f5; }
  ${scope} table.grid td.nw { white-space: nowrap; }
  ${scope} table.grid td.num, ${scope} table.grid th.num { text-align: right; white-space: nowrap; }
  ${scope} table.grid tr { break-inside: avoid; }
  ${scope} .created { margin-top: 28px; font-size: 9pt; color: #6b6b6b; }`;
// Dateien über das Teilen-Menü (iOS) weitergeben, sonst herunterladen. Ergebnis: shared · downloaded · aborted · error.
async function shareFiles(files) {
  const list = files.map(f => new File([f.content], f.name, { type: MIME[f.type] || 'application/octet-stream' }));
  if (navigator.canShare && navigator.canShare({ files: list })) {
    try { await navigator.share({ files: list }); return 'shared'; }
    catch (e) { return e.name === 'AbortError' ? 'aborted' : 'error'; }
  }
  files.forEach(f => downloadFile(f.name, f.content, MIME[f.type]));
  return 'downloaded';
}
function downloadFile(name, content, type) {
  const blob = new Blob([content], { type });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
// Oberstes sichtbares Element im Fuß (Backup-Kachel, sonst Offline-Zeile): Menüs und die Meldung ‚Du bist offline‘ bleiben darüber.
const sideFootRect = side => side?.querySelector('.side-foot .bhint, .side-foot .ad-pathmonitor-line:not([hidden])')?.getBoundingClientRect();
// Seit 4.34.0 (APD-74): fn läuft, sobald ein neuer Kalendertag beginnt – um 0:00 und bei der Rückkehr in die App (im Hintergrund
// hält Safari Zeitgeber an). Die App zeichnet damit die Liste neu (Backup-Kachel kommt wieder).
function onDayChange(fn) {
  let tag = new Date().toDateString(), timer = null;
  const plane = () => { clearTimeout(timer); const n = new Date(); n.setHours(24, 0, 1, 0); timer = setTimeout(pruefe, n - Date.now()); };
  const pruefe = () => { const t = new Date().toDateString(); if (t !== tag) { tag = t; fn(); } plane(); };
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') pruefe(); });
  plane();
}

// Lage eines schwebenden Hinweises unten (Meldung der AD-Bean pathmonitor, seit 4.15.0; AD-Bean notice mit style 'floating', APD-195): mittig im freien
// Bereich neben einer sichtbaren Seitenleiste, mit Platz für ‚Nach oben / Ans Ende‘, über Backup-Kachel, Offline-Zeile, unterer Leiste und Tastatur.
// stays: der Hinweis bleibt stehen – seine Breite hängt dann nicht davon ab, ob die Schaltflächen gerade zu sehen sind; am iPhone steht er über ihnen.
// keepPlaced hält ihn an seiner Stelle, bis die zurückgegebene Funktion läuft.
function placeFloatingNotice(t, stays = false) {
  if (!t.getClientRects().length) return;
  const side = document.getElementById('side'), phone = document.documentElement.classList.contains('phone');
  const r = side && !side.hidden && !phone ? side.getBoundingClientRect() : null;
  const left = r && r.width ? r.right : 0;
  // Mittig im freien Bereich; seitlich Platz für ‚Nach oben / Ans Ende‘ (72 px je Seite)
  t.style.setProperty('--toast-x', Math.round((left + innerWidth) / 2) + 'px');
  const fab = document.querySelector('.ad-scrollview-buttons:not([hidden]):not(.unavailable):not(.off)');
  // stays: neben den Schaltflächen, wenn dort genug Platz bleibt (sie wachsen mit der Textgröße), sonst über ihnen
  const buttons = stays ? document.querySelector('.ad-scrollview-buttons')?.getBoundingClientRect() : null;
  const margin = Math.max(144, 2 * Math.round((buttons?.width || 0) + 28));
  const beside = stays ? !phone && innerWidth - left - margin >= 300 * (buttons?.width || 44) / 44 : fab || left || innerWidth >= 700;
  t.style.setProperty('--toast-w', Math.max(200, Math.round(innerWidth - left - (beside ? stays ? margin : 144 : 32))) + 'px');
  // Über einer festen unteren Leiste (iPhone, .bbar), sonst am unteren Rand
  // iPhone-Startliste: über der Backup-Kachel bzw. (ohne Kachel, seit 4.34.0) über der Offline-Zeile – die Meldung verdeckt sie nicht
  const bar = document.querySelector('.bbar')?.getBoundingClientRect();
  const tile = !left && side && !side.hidden ? sideFootRect(side) : null;
  // die kurze Meldung steht über einem Hinweis, der bleibt
  const card = stays ? null : document.querySelector('.ad-notice.floating:not([hidden])');
  if (card) placeFloatingNotice(card, true);   // zuerst: die Offline-Zeile hebt gerade auch ihn an
  const below = card?.getBoundingClientRect();
  const above = (box, gap) => box && box.height ? innerHeight - box.top - 28 + gap : 0;
  const lift = Math.max(bar && bar.height ? innerHeight - bar.top : 0, above(tile, 10), above(beside ? null : buttons, 10), above(below, 10));
  t.style.setProperty('--toast-lift', Math.round(lift) + 'px');
}
function keepPlaced(t, root = document.body, stays = false) {
  const place = () => requestAnimationFrame(() => t.isConnected && placeFloatingNotice(t, stays));
  placeFloatingNotice(t, stays);
  // Wechselt die Seite, solange der Hinweis steht (z. B. iPhone: zurück in die Startliste), neu ausrichten
  const watch = new MutationObserver(place);
  watch.observe(root, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden', 'class'] });
  window.addEventListener('resize', place);
  return () => { watch.disconnect(); window.removeEventListener('resize', place); };
}

/* ---------- AD-Bean pathmonitor: Offline-Hinweis (seit 4.15.0, R-1.5, APD-6 Variante c; seit 5.20.0 als Bean, APD-136 Paket 4, R-1.13) ---------- */

// Solange die App offline arbeitet, steht unter der Backup-Kachel (Seitenleiste bzw. Startliste) grau ‚Offline – alles
// bleibt auf diesem Gerät‘; beim Wechsel (und beim Start ohne Netz) erscheint unten kurz eine Meldung, mittig im freien
// Bereich neben einer sichtbaren Seitenleiste – sie verschwindet nach 4 s, Antippen schließt sie, sie sperrt nichts.
// Erkannt wird ‚Netz aus‘ über Safari (online/offline) und ‚Netz hängt‘ über den Service Worker der App: er liefert nach
// 3 s aus dem Speicher und meldet { netz: 'aus' | 'an' }; die Seite fragt ihn beim Start ({ netz: '?' }) und bei der
// Rückkehr in die App bzw. wenn Safari wieder Netz meldet ({ netz: 'pruefe' }).
// Namen nach Vorbild (Zusammenarbeit 1): Network NWPathMonitor mit status 'satisfied' (online) und 'unsatisfied' (offline).
// Schnittstelle (R-1.13, Liste der AD-Beans in Designrichtlinie 15) – die App muss nichts tun, die Zeile kommt mit tileHtml() der AD-Bean backup:
//   createPathmonitor(root) – ui.js legt die eine Bean der Seite an (AD.pathmonitor); root: Ort der Meldung (document.body)
//   m.status (nur lesen) – 'satisfied' oder 'unsatisfied'
//   m.lineHtml() – die graue Zeile für den Fuß der Liste (.side-foot), ausgeblendet, solange die App online ist; die Bean blendet sie beim Wechsel ein und aus
//   m.on('change', ({ status }) => …) → abmelden – nur beim Wechsel
// CSS nur unter .ad-pathmonitor-line und .ad-pathmonitor-toast. Prüfungen melden den Wechsel wie Safari (Ereignis offline bzw. online am window).
function createPathmonitor(root) {
  const hoerer = { change: new Set() };
  let status = 'satisfied', toastTimer = null, toastClose = null;
  const offline = () => status === 'unsatisfied';
  function showToast() {
    toastClose?.();   // höchstens eine Meldung zugleich (samt Beobachter)
    clearTimeout(toastTimer);
    const t = document.createElement('div');
    t.className = 'ad-pathmonitor-toast';
    t.innerHTML = offline()
      ? `${ic('wifi-off')}<div><b>Du bist offline</b><small>Die App arbeitet weiter; alles bleibt auf diesem Gerät.</small></div>`
      : `${ic('wifi')}<div><b>Wieder online</b></div>`;
    // Über einem offenen Fenster sichtbar (oberste Ebene), ohne etwas zu sperren
    if (t.showPopover) t.popover = 'manual';
    root.appendChild(t);
    try { t.showPopover?.(); } catch {}
    const stopPlacing = keepPlaced(t, root);
    const close = toastClose = () => { stopPlacing(); t.remove(); toastClose = null; };
    t.onclick = close;
    toastTimer = setTimeout(close, 4000);
    // R-1.8 (seit 4.35.0, V13): angesagt über den Ansage-Bereich (auch bei offenem Fenster), die Meldung selbst ohne role="status"
    liveregion.announce(offline() ? 'Du bist offline. Die App arbeitet weiter; alles bleibt auf diesem Gerät.' : 'Wieder online');
  }
  function update(next) {
    if (next === status) return;
    status = next;
    document.querySelectorAll('.ad-pathmonitor-line').forEach(l => { l.hidden = !offline(); });
    showToast();
    hoerer.change.forEach(fn => { try { fn({ status }); } catch (e) { console.error(e); } });
  }
  // Seit 4.15.1 (Fund P-39/1 und /2): Das iPad als Home-Bildschirm-App meldet den Wechsel nicht zuverlässig (keine
  // Ereignisse offline/online, navigator.onLine bleibt stehen) – deshalb fragt die App, solange sie sichtbar ist, alle 10 s
  // den Service Worker; die Ereignisse beschleunigen nur. Jede Frage hat eine laufende Nummer: Antworten auf Fragen, die vor
  // einer Meldung ‚offline‘ von Safari gestellt wurden, gelten nicht (schnelles Hin und Her).
  let seq = 0, blockedSeq = 0;
  const ask = what => navigator.serviceWorker?.controller?.postMessage({ netz: what, id: ++seq });
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.addEventListener('message', e => {
      if (!e.data || !('netz' in e.data)) return;
      if (e.data.id && e.data.id <= blockedSeq) return;
      if (e.data.netz === 'aus') update('unsatisfied'); else if (e.data.netz === 'an') update('satisfied');
    });
    navigator.serviceWorker.startMessages?.();
  }
  window.addEventListener('offline', () => { blockedSeq = seq; update('unsatisfied'); });
  window.addEventListener('online', () => { if (navigator.serviceWorker?.controller) ask('pruefe'); else update('satisfied'); });
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') ask('pruefe'); });
  setInterval(() => { if (document.visibilityState === 'visible') ask('pruefe'); }, 10000);
  // Beim Start: Safari meldet kein Netz → offline; sonst den Service Worker fragen (er weiß, ob die App aus dem Speicher kam).
  const start = () => { if (navigator.onLine === false) update('unsatisfied'); else ask('?'); };
  // Nicht erst bei ‚load‘ – das wartet bei hängendem Netz zusätzlich auf Manifest und Icons.
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else setTimeout(start);
  if (root instanceof Element) root.dataset.adBean = 'pathmonitor';
  return {
    get status() { return status; },
    lineHtml() { return `<div class="ad-pathmonitor-line"${offline() ? '' : ' hidden'}>${ic('wifi-off')}Offline – alles bleibt auf diesem Gerät</div>`; },
    on(name, fn) { const h = hoerer[name]; if (!h || typeof fn !== 'function') return () => {}; h.add(fn); return () => { h.delete(fn); }; },
  };
}
const pathmonitor = createPathmonitor(document.body);

/* ---------- Abgleich zwischen Geräten (R-9.2 bis R-9.4, seit 4.10.0) ---------- */

// Zeitpunkt als ‚12.10.2026 um 13:55‘.
const whenText = ms => dateformatter.string(ms, 'dateTime');

// ‚Zuletzt gelöscht‘ (seit 5.0.0, APD-152): Restzeit in ganzen Kalendertagen (auch über die Zeitumstellung) – am Tag des Löschens `days`, danach je
// Tag einer weniger, bei 0 endgültig weg; recentlyDeletedDays: Frist je Feld aus der AD-Bean recentlydeleted (für den Hinweis im Abgleichbericht).
const recentlyDeletedDays = new Map();
function recentlyDeletedLeft(at, days = 30) {
  const d = new Date(at), n = new Date();
  return days - Math.round((Date.UTC(n.getFullYear(), n.getMonth(), n.getDate()) - Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())) / 86400000);
}

// Gemeinsamer Baustein für den Abgleich zwischen iPad und iPhone über ein Backup. Die App beschreibt ihre Daten:
//   const sync = createSync({ list: 'trips', sub: 'days', subAt: 'dayAt', maxFields: ['outputCounter'],
//                             nouns: ['Reiselogbuch', 'Reiselogbücher', 'Reiselogbüchern'] });
// list = Liste der Einträge (je Eintrag eine id und ein title), sub = Unterdaten je Schlüssel (z. B. Tage), subAt = Feld für deren
// Zeitpunkte (seit 4.66.0 mit Standardwert `${sub}At`, APD-136 b2 – ohne Angabe landeten sie unter ‚undefined‘), maxFields = Felder ohne Zeitpunkt, beim Abgleich gilt der größere Wert (z. B. Dateinummer).
// Jede Änderung bekommt je Feld Zeitpunkt und Gerät (metaAt = { Feld: Zeitpunkt }, subAt = { Schlüssel: { Feld: Zeitpunkt } },
// changedAt/changedOn für ‚geändert am … · Gerät‘). Gelöschte Einträge stehen in data.deleted ({ id, at, on }).
// R-9.3: je Feld gilt die neuere Änderung; gleich alt: das Vorhandene hier bleibt, Fehlendes kommt dazu.
// R-9.3: ein gelöschter Eintrag bleibt gelöscht, solange er danach nicht mehr geändert wurde – mit Hinweisen.
// Seit 4.11.0: labels – Namen der Felder für die Tabelle der Änderungen ({ title: 'Titel', … }); Unterdaten mit einem
// ISO-Datum als Schlüssel erscheinen als ‚Mo 12.10.2026‘, sonst über subLabel(key).
// Seit 4.12.1: values – je Feld, wie ein Wert im Abgleichbericht angezeigt wird ({ transport: v => … }), damit dort dasselbe
// steht wie in der App (R-10.1) und nicht der gespeicherte Wert (z. B. Kürzel).
// Seit 4.68.0 (RLB-125): protect – sagt, welche Einträge gesperrt sind (z. B. e => e.locked). Ein gesperrter Eintrag wird beim Abgleich
// nie gelöscht, auch nicht, wenn das andere Gerät ihn gelöscht hat, ohne die Sperre zu kennen (15.18 Fall 23, R-9.3): auf dem Gerät, das
// gelöscht hat, kommt er gesperrt zurück (restored), auf dem Gerät mit der Sperre bleibt er (keptProtected); sein Eintrag in deleted entfällt.
// Seit 4.71.0 (RLB-126, R-7.10): recentlyDeleted – Name des Felds mit ‚Zuletzt gelöscht‘ (AD-Bean recentlydeleted, z. B. 'recentlyDeleted'). Beim Abgleich
// gilt je Eintrag der jüngere Löschzeitpunkt beider Geräte; er bleibt in ‚Zuletzt gelöscht‘, solange er nach dem Abgleich nicht in der Liste steht
// (wiederhergestellt, danach geändert oder gesperrt), sein Eintrag in deleted besteht und nicht endgültig gelöscht ist (purged – gleich alt: purged gilt).
// Seit 5.0.0 (APD-152, R-7.10, 15.24): snapshot merkt sich mit recentlyDeleted auch die Einträge in ‚Zuletzt gelöscht‘ (deleted: true). Kommt einer von
// dort in die Liste zurück, vergleicht stamp ihn mit seinem Stand beim Löschen: Felder und Unterdaten behalten ihre Zeitpunkte, nur changedAt/changedOn
// sind neu (damit das Wiederherstellen die Löschung auf dem anderen Gerät schlägt); was danach geändert wird, bekommt wie sonst einen neuen Zeitpunkt.
// Löschen schreibt deleted; endgültig löschen und das Ende der Frist schreiben keinen neuen Eintrag. Hinweis keptDeleted (15.18 Fall 2): liegt der
// Eintrag hier noch in ‚Zuletzt gelöscht‘, heißt es ‚Zurückholen in ‚Zuletzt gelöscht‘ → ‚Wiederherstellen‘ (noch N Tage)‘ (Frist aus der AD-Bean
// recentlydeleted desselben Felds, sonst 30 Tage), sonst wie bisher ‚Zurückholen nur mit ‚Backup laden‘ → ‚Ersetzen‘‘.
function createSync({ list, sub, subAt = `${sub}At`, maxFields = [], nouns = ['Eintrag', 'Einträge', 'Einträgen'], labels = {}, values = {}, subLabel = null, protect = null, recentlyDeleted = null, app = document.title }) {
  const STAMPS = [sub, subAt, 'metaAt', 'changedAt', 'changedOn', ...maxFields];
  const metaKeys = e => Object.keys(e).filter(k => !STAMPS.includes(k));
  const metaObj = e => Object.fromEntries(metaKeys(e).map(k => [k, e[k]]));
  // Leere Felder ('' · false · null · []) gelten als nicht vorhanden: ein Fenster, das beim Sichern alle Felder schreibt,
  // überschreibt so beim Abgleich nichts mit ‚leer‘. Wird ein Feld geleert, zählt das als Änderung (es verschwindet).
  const filled = v => !(v === undefined || v === null || v === '' || v === false || (Array.isArray(v) && !v.length));
  const fieldsOf = o => Object.fromEntries(Object.entries(o || {}).filter(([, v]) => filled(v)).map(([k, v]) => [k, JSON.stringify(v)]));
  // Ältere Daten mit nur einem Zeitpunkt je Eintrag bzw. Unterdatum: der gilt für alle Felder.
  const metaTime = (e, k) => typeof e.metaAt === 'number' ? e.metaAt : e.metaAt?.[k] || 0;
  const subTime = (e, key, k) => { const a = e[subAt]?.[key]; return typeof a === 'number' ? a : a?.[k] || 0; };
  const fieldState = e => ({ meta: fieldsOf(metaObj(e)), subs: Object.fromEntries(Object.entries(e[sub] || {}).map(([key, d]) => [key, fieldsOf(d)])) });
  // Seit 5.0.0 (APD-152): mit recentlyDeleted auch die Einträge in ‚Zuletzt gelöscht‘, mit ihrem Stand beim Löschen (deleted: true)
  const snapshot = data => {
    const states = new Map();
    if (recentlyDeleted) for (const x of data[recentlyDeleted] || []) if (x?.id && x.item && typeof x.item === 'object') states.set(x.id, { ...fieldState(x.item), deleted: true });
    for (const e of data[list]) states.set(e.id, fieldState(e));
    return states;
  };
  // Vergleicht mit dem zuletzt gespeicherten Stand und stempelt jedes geänderte Feld; gibt den neuen Stand zurück.
  function stamp(data, before, now = Date.now(), on = deviceName()) {
    data.deleted ||= [];
    const next = snapshot(data);
    for (const e of data[list]) {
      const b = before.get(e.id), a = next.get(e.id);
      e[subAt] ||= {};
      if (typeof e.metaAt !== 'object' || !e.metaAt) e.metaAt = {};
      // APD-152: kommt aus ‚Zuletzt gelöscht‘ zurück – die Zeitpunkte der Felder bleiben, nur changedAt/changedOn sind neu
      let changed = !!b?.deleted;
      for (const k of new Set([...Object.keys(b?.meta || {}), ...Object.keys(a.meta)])) {
        if (!b || b.meta[k] !== a.meta[k]) { e.metaAt[k] = now; changed = true; }
      }
      for (const key of new Set([...Object.keys(b?.subs || {}), ...Object.keys(a.subs)])) {
        const bs = b?.subs[key] || {}, as = a.subs[key] || {};
        for (const k of new Set([...Object.keys(bs), ...Object.keys(as)])) {
          if (bs[k] !== as[k]) { if (typeof e[subAt][key] !== 'object' || !e[subAt][key]) e[subAt][key] = {}; e[subAt][key][k] = now; changed = true; }
        }
      }
      if (changed) { e.changedAt = now; e.changedOn = on; }
    }
    // gelöscht: vorher in der Liste, jetzt nicht mehr (auch nach ‚Zuletzt gelöscht‘ verschoben); endgültig löschen und Ablauf der Frist schreiben nichts
    for (const [id, b] of before) if (!b.deleted && (!next.has(id) || next.get(id).deleted)) data.deleted = [...data.deleted.filter(x => x.id !== id), { id, at: now, on }];
    return next;
  }
  // Letzte Änderung eines Datenbestands (geändert oder gelöscht).
  const latest = data => Math.max(0, ...data[list].map(e => e.changedAt || 0), ...(data.deleted || []).map(x => x.at || 0));
  // Seit 4.11.0 mit Feldlisten: taken – aus dem Backup übernommen (geleert: cleared), kept – hier neuer, das Backup ist älter.
  const same = (a, b) => (filled(a) ? JSON.stringify(a) : '') === (filled(b) ? JSON.stringify(b) : '');
  // stamped (0069, D-3): auch Felder, die nur noch einen Zeitpunkt haben – auf beiden Geräten geleert. Fiele er weg, brächte ein älteres Backup den alten Wert zurück (R-9.3)
  const stampedOf = at => at && typeof at === 'object' ? Object.keys(at) : [];
  function mergeFields(l, r, timeL, timeR, stamped = []) {
    const out = {}, at = {}, taken = [], cleared = [], kept = [];
    for (const k of new Set([...Object.keys(l || {}), ...Object.keys(r || {}), ...stamped])) {
      const la = timeL(k), ra = timeR(k);
      const useR = ra > la || (ra === la && !filled(l?.[k]) && filled(r?.[k]));
      const v = useR ? r?.[k] : l?.[k];
      if (v !== undefined) out[k] = structuredClone(v);
      if (Math.max(la, ra)) at[k] = useR ? ra : la;
      if (same(l?.[k], r?.[k])) continue;
      if (useR) (filled(r?.[k]) ? taken : cleared).push({ k, v: r?.[k], old: l?.[k], at: ra, cleared: !filled(r?.[k]) });
      else kept.push({ k, v: l?.[k], old: r?.[k], at: la, cleared: !filled(l?.[k]) });
    }
    return { out, at, taken, cleared, kept, fromR: taken.length + cleared.length > 0 };
  }
  // Abgleichen: Ergebnis { data, stats } – stats: updated [{ title, subs, rows }] (rows: [{ key (null = Kopfdaten), fields:
  // [{ k, v, at, cleared }], at, on }]), added [{ title, subs, at, on }], removed [{ title, at, on }], keptDeleted [{ id, title, at,
  // on, left }] (left seit 5.0.0, APD-152: Tage in ‚Zuletzt gelöscht‘, nur mit recentlyDeleted), keptChanged [{ title, on }], newer [{ title, rows, only, at, on }] (hier neuer als im Backup), same (Anzahl unverändert),
  // restored [{ title, on }] (hier gelöscht, drüben gesperrt – kommt zurück), keptProtected [{ title, on }] (drüben gelöscht, hier gesperrt).
  // on = Gerät der Änderung, soweit bekannt (sonst null: das Gerät des Backups bzw. dieses Gerät).
  function merge(local, remote) {
    const stats = { updated: [], added: [], removed: [], keptDeleted: [], keptChanged: [], newer: [], same: 0, restored: [], keptProtected: [] };
    const locked = e => !!(protect && protect(e));
    // Zeile der Tabelle: Felder, jüngster Zeitpunkt; Gerät, wenn es die letzte Änderung des Eintrags war.
    const row = (key, fields, e) => { const at = Math.max(0, ...fields.map(f => f.at || 0)); return { key, fields, at, on: at && at === e.changedAt ? e.changedOn : null }; };
    const del = new Map();
    for (const x of [...(local.deleted || []), ...(remote.deleted || [])]) if (!del.has(x.id) || del.get(x.id).at < x.at || (del.get(x.id).at === x.at && x.purged)) del.set(x.id, x);
    const L = new Map(local[list].map(e => [e.id, e])), R = new Map(remote[list].map(e => [e.id, e]));
    // ein Eintrag aus zwei Fassungen: je Feld gilt das Neuere (R-9.3)
    const mergeItem = (l, r) => {
      const meta = mergeFields(metaObj(l), metaObj(r), k => metaTime(l, k), k => metaTime(r, k), [...stampedOf(l.metaAt), ...stampedOf(r.metaAt)]);
      const e = { id: l.id, ...meta.out, metaAt: meta.at, [sub]: {}, [subAt]: {} };
      const rows = [], newerRows = [];
      if (meta.taken.length + meta.cleared.length) rows.push(row(null, [...meta.taken, ...meta.cleared], r));
      if (meta.kept.length) newerRows.push(row(null, meta.kept, l));
      for (const key of [...new Set([...Object.keys(l[sub] || {}), ...Object.keys(r[sub] || {}), ...Object.keys(l[subAt] || {}), ...Object.keys(r[subAt] || {})])].sort()) {
        const d = mergeFields(l[sub]?.[key], r[sub]?.[key], k => subTime(l, key, k), k => subTime(r, key, k), [...stampedOf(l[subAt]?.[key]), ...stampedOf(r[subAt]?.[key])]);
        if (Object.keys(d.out).length) e[sub][key] = d.out;
        if (Object.keys(d.at).length) e[subAt][key] = d.at;
        if (d.fromR) rows.push(row(key, [...d.taken, ...d.cleared], r));
        if (d.kept.length) newerRows.push(row(key, d.kept, l));
      }
      const subs = rows.filter(x => x.key !== null).length;
      const newer = (r.changedAt || 0) > (l.changedAt || 0) ? r : l;
      e.changedAt = newer.changedAt; e.changedOn = newer.changedOn;
      for (const k of maxFields) e[k] = Math.max(l[k] || 0, r[k] || 0);
      return { e, rows, newerRows, subs };
    };
    // die Fassung eines Geräts in ‚Zuletzt gelöscht‘: Bleibt der Eintrag trotz der Löschung (danach geändert oder gesperrt), gehört dazu, was dort vor dem Löschen geschrieben
    // war – sie fällt dabei aus ‚Zuletzt gelöscht‘ und wäre sonst ganz weg (Fund 0069/F-7, R-9.3)
    const trashed = (d, id) => { const i = recentlyDeleted && (d[recentlyDeleted] || []).find(x => x?.id === id)?.item; return i && typeof i === 'object' ? i : null; };
    const out = [];
    // Gesperrt gilt mit dem Stand beider Geräte: Wurde drüben entsperrt und danach gelöscht, schützt die alte Sperre von hier nicht mehr (Fund 0069/F-7)
    const protectedWith = (e, other) => locked(other ? mergeItem(e, other).e : e);
    const keep = (l, id) => {
      const other = trashed(remote, id), m = other && mergeItem(l, other);
      out.push(m ? m.e : l);
      if (m?.rows.length) stats.updated.push({ title: m.e.title, subs: m.subs, rows: m.rows }); else stats.same++;
    };
    for (const id of new Set([...L.keys(), ...R.keys()])) {
      const l = L.get(id), gone = del.get(id);
      let r = R.get(id);
      if (l && r) {
        const { e, rows, newerRows, subs } = mergeItem(l, r);
        out.push(e);
        if (rows.length) stats.updated.push({ title: e.title, subs, rows }); else stats.same++;
        if (newerRows.length) stats.newer.push({ title: e.title, rows: newerRows });
      } else if (l) {
        if (gone && gone.at > (l.changedAt || 0) && protectedWith(l, trashed(remote, id))) {   // Fall 23: drüben gelöscht, hier gesperrt – bleibt
          keep(l, id); stats.keptProtected.push({ title: l.title, on: gone.on }); del.delete(id);
        } else if (gone && gone.at > (l.changedAt || 0)) stats.removed.push({ title: l.title, at: gone.at, on: gone.on });
        else {
          keep(l, id);
          if (gone) stats.keptChanged.push({ title: l.title, on: gone.on });
          else stats.newer.push({ title: l.title, rows: [], only: true, subs: Object.keys(l[sub] || {}).length, at: l.changedAt, on: l.changedOn });   // nur hier
        }
      } else if (gone && gone.at >= (r.changedAt || 0) && !protectedWith(r, trashed(local, id))) {
        stats.keptDeleted.push({ id, title: r.title, at: gone.at, on: gone.on });
      } else {
        if (gone && gone.at >= (r.changedAt || 0)) { stats.restored.push({ title: r.title, on: r.changedOn }); del.delete(id); }   // Fall 23: hier gelöscht, drüben gesperrt – kommt zurück
        const old = trashed(local, id); if (old) r = mergeItem(old, r).e;
        out.push(structuredClone(r)); stats.added.push({ title: r.title, subs: Object.keys(r[sub] || {}).length, at: r.changedAt, on: r.changedOn });
      }
    }
    const result = { ...local, [list]: out, deleted: [...del.values()] };
    if (recentlyDeleted) {
      const rd = new Map(), inList = new Set(out.map(e => e.id));
      for (const x of [...(local[recentlyDeleted] || []), ...(remote[recentlyDeleted] || [])]) if (x?.id && (!rd.has(x.id) || rd.get(x.id).at < x.at)) rd.set(x.id, x);
      // seit 5.25.0 (APD-197): Drüben ist die Frist schon um (oder das Gerät kennt ‚Zuletzt gelöscht‘ noch nicht), hier war der Eintrag bis jetzt da – er kommt hier nach
      // ‚Zuletzt gelöscht‘ statt sofort zu verschwinden, nach der Frist beginnt sie mit dem Abgleich neu. Endgültig Gelöschtes (purged) bleibt weg
      for (const [id, l] of L) { const g = del.get(id); if (!inList.has(id) && g && !g.purged && !rd.has(id)) rd.set(id, { id, item: l, at: recentlyDeletedLeft(g.at, recentlyDeletedDays.get(recentlyDeleted)) > 0 ? g.at : Date.now(), on: g.on }); }
      // der ganze Inhalt (R-7.10): dazu, was das andere Gerät noch in der Liste oder in ‚Zuletzt gelöscht‘ hat, je Feld das Neuere – sonst fehlte nach dem Wiederherstellen,
      // was dort vor dem Löschen geschrieben, aber noch nicht abgeglichen war (Fund 0069/F-6)
      const versions = x => [trashed(local, x.id), trashed(remote, x.id), L.get(x.id), R.get(x.id)].filter(i => i && i !== x.item);
      result[recentlyDeleted] = [...rd.values()].filter(x => !inList.has(x.id) && del.has(x.id) && !del.get(x.id).purged)
        .map(x => structuredClone({ ...x, item: versions(x).reduce((a, b) => mergeItem(a, b).e, x.item) }));
      // APD-152: hier gelöscht und noch in ‚Zuletzt gelöscht‘ – Restzeit für den Hinweis (left > 0: ‚Wiederherstellen‘ statt ‚Ersetzen‘)
      const kept = new Map(result[recentlyDeleted].map(x => [x.id, x]));
      for (const k of stats.keptDeleted) if (kept.has(k.id)) k.left = recentlyDeletedLeft(kept.get(k.id).at, recentlyDeletedDays.get(recentlyDeleted));
    }
    return { data: result, stats };
  }
  // R-9.2: Abfrage beim Laden eines Backups – Zeitpunkt und Gerät, neuer oder älter, kurze Erklärung der Wege.
  function question(local, remote, savedAt, savedOn, unit = 'Tag') {
    const n = remote[list].length, here = deviceName(), mine = latest(local), theirs = latest(remote) || savedAt;
    const cmp = !mine ? '' : `<br>Es ist <b>${theirs > mine ? 'neuer' : theirs < mine ? 'älter' : 'gleich alt'}</b> ${theirs === mine ? 'wie' : 'als'} die Daten auf diesem ${here} (zuletzt geändert am ${whenText(mine)}).`;
    return `Backup vom <b>${whenText(savedAt)}</b>${savedOn ? ` (${esc(savedOn)})` : ''} mit ${n} ${n === 1 ? nouns[0] : nouns[2]}.${cmp}`;
  }
  // R-9.2: je Weg eine Kachel mit Erklärung und Schaltfläche; Abbrechen darunter.
  // Seit 4.68.0 (RLB-125/J-3): mit protect nennt ‚Ersetzen‘ die gesperrten Einträge auf diesem Gerät – ‚Darunter 2 gesperrte Reiselogbücher.‘;
  // die Endung im Singular steht in nouns[3] (‚es‘ für ‚1 gesperrtes Reiselogbuch‘, Standard ‚er‘ für ‚1 gesperrter Eintrag‘).
  const lockedText = local => {
    const n = protect && local ? local[list].filter(e => protect(e)).length : 0;
    return !n ? '' : n === 1 ? ` Darunter 1 gesperrt${nouns[3] || 'er'} ${nouns[0]}.` : ` Darunter ${n} gesperrte ${nouns[1]}.`;
  };
  const choices = (unit = 'Tag', local = null) => [
    { label: 'Abgleichen', cls: 'primary', value: 'merge', desc: `Je ${nouns[0]} und ${unit} gilt die neuere Fassung; gelöschte ${nouns[1]} werden auch hier gelöscht.` },
    { label: 'Ersetzen', cls: 'danger-text', value: 'replace', desc: `Alle Daten auf diesem ${deviceName()} werden durch das Backup ersetzt.${lockedText(local)}` },
    { label: 'Abbrechen', value: null }];
  const ask = (anchor, local, remote, savedAt, savedOn) => presentation.present('popover',
    { message: question(local, remote, savedAt, savedOn), buttons: choices(undefined, local) }, { sourceItem: anchor }).result;
  // R-9.4 (seit 4.11.0): Ergebnis in zwei Stufen. Das kleine Fenster ‚Abgleichen‘ nennt nur Backup (Gerät, Zeitpunkt) und
  // das Ergebnis in einem Satz; gibt es etwas zu berichten, öffnet die Schaltfläche ‚Abgleichbericht anzeigen‘ den Bericht –
  // eine Vorschau wie die Ausgabe der App (weiß, Tabellen mit grauem Kopf, teilbar als HTML). Ohne jede Änderung bleibt es bei
  // ‚Alles war schon auf dem gleichen Stand.‘ ohne Schaltfläche. here: dieses Gerät; savedOn: Gerät des Backups.
  const keyText = key => subLabel ? subLabel(key) : /^\d{4}-\d{2}-\d{2}$/.test(key)
    ? dateformatter.string(key, 'weekday') + key.slice(0, 4) : key;
  const valueText = (v, k) => !filled(v) ? '–' : values[k] ? String(values[k](v)) : typeof v === 'boolean' ? (v ? 'ja' : 'nein') : Array.isArray(v) ? v.join(', ') : String(v);
  const anything = st => st.updated.length + st.added.length + st.removed.length > 0;
  const worthReport = st => anything(st) || (st.newer || []).length + st.keptDeleted.length + st.keptChanged.length + (st.keptProtected || []).length > 0;
  function resultText(stats, savedAt, savedOn, here = deviceName()) {
    const head = `✅ Abgeglichen mit dem Backup ${savedOn ? `vom <b>${esc(savedOn)}</b> ` : ''}(${whenText(savedAt)}).`;
    if (anything(stats)) return `${head}<br><br>Auf diesem ${esc(here)} hat sich etwas geändert – Einzelheiten im Abgleichbericht.`;
    if (worthReport(stats)) return `${head}<br><br>Auf diesem ${esc(here)} hat sich nichts geändert – Hinweise im Abgleichbericht.`;
    return `${head}<br><br>Alles war schon auf dem gleichen Stand.`;
  }
  // Tabellen wie die HTML-Ausgabe der App (R-6.2): Linien 1 px #999, Kopf #d9d9d9 mit Rand #a5a5a5, überall gleich stark.
  // Bericht: Kopf mit Gerät, Backup und Ergebnis; Tabelle ‚Änderungen auf diesem Gerät‘ (je Feld eine Zeile mit neuem Inhalt,
  // vorherigem Inhalt, Gerät und Zeitpunkt), Tabelle ‚Auf diesem Gerät neuer als im Backup – bleibt so‘, Hinweise, Unverändertes.
  // Tabellen und Schrift aus der Mustertabelle der Ausgabe (outputCss, R-6.2); hier nur, was der Bericht zusätzlich braucht:
  // feste Spaltenbreiten, Umbruch mit Silbentrennung (R-6.3), Eintrag-Zelle über ihre Zeilen weiß, Farben für neu/gelöscht.
  const REPORT_CSS = outputCss('.sync-report') + `
    .sync-report table.grid { table-layout: fixed; }
    .sync-report table.grid col.c1 { width: 15%; } .sync-report table.grid col.c2 { width: 13%; } .sync-report table.grid col.c3 { width: 13%; }
    .sync-report table.grid col.c4 { width: 22%; } .sync-report table.grid col.c5 { width: 14%; } .sync-report table.grid col.c6 { width: 10%; } .sync-report table.grid col.c7 { width: 13%; }
    .sync-report table.grid td, .sync-report table.grid th { overflow-wrap: break-word; -webkit-hyphens: auto; hyphens: auto; }
    .sync-report table.grid tbody th { font-weight: 700; }
    /* Grau je Tabellenzeile = je Eintrag (zusammengefasste erste Spalte), nicht je Feldzeile. */
    .sync-report table.grid tbody tr:nth-child(even) { background: none; }
    .sync-report table.grid tbody.z > tr { background: #f5f5f5; }
    .sync-report .new { color: #0a5bd3; font-weight: 600; } .sync-report .del { color: #c0362c; font-weight: 600; }
    .sync-report .old { color: #555; }
    .sync-report p { margin: 8px 0; }`;
  const atText = at => at ? dateformatter.string(at, 'dateTime', { separator: ' ' }) : '–';
  // Eine Gruppe je Eintrag; je Feld eine Zeile; Eintrag und Tag über ihre Zeilen zusammengefasst (rowspan).
  // Je Reiselogbuch (allgemein: Eintrag) eine Tabellenzeile: sein Name ist in der ersten Spalte über alle seine Feldzeilen
  // zusammengefasst, Tag, Gerät und Zeitpunkt je Tag. Zusammengefasste Zellen in der ersten Spalte gelten als eine
  // Tabellenzeile – alle Zellen dahinter haben ihre Farbe, weiß und grau wechseln je Eintrag (R-6.2).
  function reportTable(groups, cols) {
    const body = groups.map((g, k) => {
      const lines = g.rows.flatMap(r => r.fields.map((f, i) => ({ r, f, first: !i })));
      return `<tbody data-kind="${g.kind}" data-title="${esc(g.title)}"${k % 2 ? ' class="z"' : ''}>${lines.map((x, i) => `<tr>${i ? '' : `<th scope="rowgroup" rowspan="${lines.length}">${esc(g.title)}</th>`}${
        x.first ? `<td rowspan="${x.r.fields.length}">${x.r.key === null ? '–' : esc(keyText(x.r.key))}</td>` : ''}<td>${x.f.label}</td><td>${x.f.now}</td><td class="old">${x.f.before}</td>${
        x.first ? `<td rowspan="${x.r.fields.length}">${esc(x.r.on || '–')}</td><td rowspan="${x.r.fields.length}">${atText(x.r.at)}</td>` : ''}</tr>`).join('')}</tbody>`;
    }).join('');
    return `<table class="grid"><colgroup>${[1, 2, 3, 4, 5, 6, 7].map(i => `<col class="c${i}">`).join('')}</colgroup><thead><tr><th>${esc(nouns[0])}</th><th>Tag</th><th>Feld</th><th>${cols[0]}</th><th>${cols[1]}</th><th>Vom Gerät</th><th>Geändert am</th></tr></thead>${body}</table>`;
  }


  const fieldRows = (rows, dflt) => (rows || []).map(r => ({ key: r.key, on: r.on || dflt, at: r.at, fields: r.fields.map(f => ({
    label: esc(labels[f.k] || f.k), now: f.cleared ? '<i>geleert</i>' : esc(valueText(f.v, f.k)).replace(/\n/g, '<br>'), before: esc(valueText(f.old, f.k)).replace(/\n/g, '<br>') })) }));
  const one = (now, n, unit) => [{ key: null, on: null, at: 0, fields: [{ label: '–', now: `${now}${n ? ` (${n} ${n === 1 ? unit[0] : unit[1]})` : ''}`, before: '–' }] }];
  function reportHtml(stats, savedAt, savedOn, here = deviceName(), unit = ['Tag', 'Tage'], now = Date.now()) {
    const { updated, added, removed, keptDeleted, keptChanged, same } = stats, newer = stats.newer || [];
    const withBy = (rows, on, at) => rows.map(r => ({ ...r, on, at }));
    const groups = [
      ...updated.map(u => ({ title: u.title, kind: 'updated', rows: fieldRows(u.rows, savedOn) })),
      ...added.map(a => ({ title: a.title, kind: 'added', rows: withBy(one('<span class="new">neu angelegt</span>', a.subs, unit), a.on || savedOn, a.at) })),
      ...removed.map(r => ({ title: r.title, kind: 'removed', rows: withBy(one('<span class="del">gelöscht</span>', 0, unit), r.on || savedOn, r.at) }))];
    const newerGroups = newer.map(n => ({ title: n.title, kind: 'newer', rows: n.only
      ? withBy(one('<span class="new">nur hier vorhanden</span>', n.subs, unit), n.on || here, n.at) : fieldRows(n.rows, here) }));
    const count = (n, w) => n ? [`${n} ${w}`] : [];
    const result = [...count(updated.length, 'aktualisiert'), ...count(added.length, 'neu'), ...count(removed.length, 'gelöscht'), ...count(same, 'unverändert')].join(' · ') || '–';
    const notes = [];
    // Seit 5.0.0 (APD-152, 15.18 Fall 2): liegt der Eintrag hier noch in ‚Zuletzt gelöscht‘ (left: Tage bis zum Ende der Frist), geht er mit
    // ‚Wiederherstellen‘ zurück – je Restzeit ein Hinweis; sonst nur mit ‚Ersetzen‘
    const keptHead = `<b>Auf diesem ${esc(here)} gelöscht, im Backup vom ${savedOn ? esc(savedOn) : 'anderen Gerät'} noch vorhanden:</b>`;
    const keptList = l => `${l.map(k => `${esc(k.title)} (gelöscht am ${whenText(k.at)})`).join(', ')} – ${l.length === 1 ? 'bleibt' : 'bleiben'} gelöscht.`;
    for (const left of [...new Set(keptDeleted.filter(k => k.left > 0).map(k => k.left))]) notes.push(`${keptHead} ${keptList(keptDeleted.filter(k => k.left === left))} Zurückholen in ‚Zuletzt gelöscht‘ → ‚Wiederherstellen‘ (noch ${left === 1 ? '1 Tag' : `${left} Tage`}).`);
    const replaceOnly = keptDeleted.filter(k => !(k.left > 0));
    if (replaceOnly.length) notes.push(`${keptHead} ${keptList(replaceOnly)} Zurückholen nur mit ‚Backup laden‘ → ‚Ersetzen‘ (ersetzt alle Daten auf diesem ${esc(here)}).`);
    for (const on of [...new Set(keptChanged.map(k => k.on))]) {
      const l = keptChanged.filter(k => k.on === on), other = !(on || savedOn) ? 'dem anderen Gerät' : (on || savedOn) === here ? `dem anderen ${esc(on || savedOn)}` : `dem ${esc(on || savedOn)}`;
      notes.push(`<b>Auf ${other} gelöscht, auf diesem ${esc(here)} danach noch geändert:</b> ${l.map(k => esc(k.title)).join(', ')} – ${l.length === 1 ? 'bleibt' : 'bleiben'} erhalten.`);
    }
    // 15.18 Fall 23 (protect): gesperrt geht vor gelöscht.
    const otherDevice = on => !(on || savedOn) ? 'dem anderen Gerät' : (on || savedOn) === here ? `dem anderen ${esc(on || savedOn)}` : `dem ${esc(on || savedOn)}`;
    const restored = stats.restored || [], keptProtected = stats.keptProtected || [];
    for (const on of [...new Set(restored.map(k => k.on))]) {
      const l = restored.filter(k => k.on === on);
      notes.push(`<b>Auf ${otherDevice(on)} gesperrt, auf diesem ${esc(here)} gelöscht:</b> ${l.map(k => esc(k.title)).join(', ')} – wiederhergestellt.`);
    }
    for (const on of [...new Set(keptProtected.map(k => k.on))]) {
      const l = keptProtected.filter(k => k.on === on);
      notes.push(`<b>Auf ${otherDevice(on)} gelöscht, auf diesem ${esc(here)} gesperrt:</b> ${l.map(k => esc(k.title)).join(', ')} – ${l.length === 1 ? 'bleibt' : 'bleiben'} erhalten.`);
    }
    return `<div class="sync-report" lang="de"><style>${REPORT_CSS}</style>
      <h1>Abgleichbericht</h1>
      <table class="meta"><tr><td><b>Abgeglichen am:</b></td><td>${whenText(now)} auf diesem ${esc(here)}</td></tr>
        <tr><td><b>Backup:</b></td><td>vom ${savedOn ? esc(savedOn) : 'anderen Gerät'}, erstellt am ${whenText(savedAt)}</td></tr>
        <tr><td><b>Ergebnis:</b></td><td>${result} (${esc(nouns[1])})</td></tr></table>
      <h2>Änderungen auf diesem ${esc(here)}</h2>
      ${groups.length ? reportTable(groups, ['Neu', 'Vorher']) : '<p>Keine – hier hat sich nichts geändert.</p>'}
      ${same ? `<p>${same === 1 ? `1 ${esc(nouns[0])} ist` : `${same} ${esc(nouns[1])} sind`} unverändert.</p>` : ''}
      ${newerGroups.length ? `<h2>Auf diesem ${esc(here)} neuer als im Backup – bleibt so</h2>${reportTable(newerGroups, [`Auf diesem ${esc(here)}`, 'Im Backup'])}
        <p>Damit das ${savedOn ? esc(savedOn) : 'andere Gerät'} diesen Stand bekommt: hier ‚Backup erstellen‘, dort ‚Backup laden‘ → ‚Abgleichen‘.</p>` : ''}
      ${notes.length ? `<h2>Hinweise</h2>${notes.map(n => `<p>ℹ️ ${n}</p>`).join('')}` : ''}
      <div class="created">Erstellt mit ${esc(app)} am ${whenText(now)}</div></div>`;
  }
  const reportName = (now = Date.now()) => `Abgleichbericht ${app} ${dateformatter.string(now, 'fileTime')}`;
  // Bericht als Vorschau (wie die Ausgabe der App, immer hell) – seit 5.17.0 (APD-149 Stufe 2) über die AD-Bean quicklook mit eigenen Befehlen (report.…): Fenster,
  // PDF, Teilen und Meldung wie bei der Ausgabe; das PDF ist hoch (Designrichtlinie 10). Angelegt beim ersten Bericht, danach dasselbe Exemplar.
  let reportItem = null, reportQuicklook = null;
  function openReport(stats, savedAt, savedOn) {
    const now = Date.now();
    reportItem = { title: 'Abgleichbericht', name: reportName(now), html: reportHtml(stats, savedAt, savedOn, deviceName(), undefined, now), css: '', [PREVIEW_TITLE]: 'Abgleichbericht' };
    reportQuicklook ||= createQuicklook({ item: () => reportItem, commands: createCommands(), prefix: 'report' });
    reportQuicklook.preview();
  }
  // R-9.4: dritte Zeile der Kachel.
  const changedLine = e => e.changedAt ? `<small class="chg">geändert am ${whenText(e.changedAt)}${e.changedOn ? ' · ' + esc(e.changedOn) : ''}</small>` : '';
  // R-9.4: kleines Fenster nach dem Abgleichen; mit Schaltfläche zum Bericht, wenn es etwas zu berichten gibt.
  const showResult = (stats, savedAt, savedOn, title = 'Abgleichen') => presentation.present('alert', { title, message: resultText(stats, savedAt, savedOn),
    action: worthReport(stats) ? { label: 'Abgleichbericht anzeigen', icon: 'eye', run: () => openReport(stats, savedAt, savedOn) } : null }).result;
  // Seit 5.11.0 (APD-142 Schritt 4, APD-142/W-24, RLB-118): ‚Änderungen verwerfen‘ nach dem automatischen Sichern – stamps(item) merkt beim Öffnen die Zeitstempel
  // eines Eintrags, restoreStamps(item, stamps) stellt sie wieder her (die App: storage.save(), restoreStamps, storage.save() – 15.18). Bis 5.10.0 kannte
  // die App dafür die inneren Felder (SYNC_STAMPS im Reiselogbuch).
  const STAMP_FIELDS = [subAt, 'metaAt', 'changedAt', 'changedOn'];
  const stamps = item => structuredClone(Object.fromEntries(STAMP_FIELDS.map(k => [k, item[k]])));
  function restoreStamps(item, saved) { for (const k of STAMP_FIELDS) if (saved?.[k] === undefined) delete item[k]; else item[k] = structuredClone(saved[k]); }
  return { snapshot, stamp, stamps, restoreStamps, latest, merge, question, choices, ask, resultText, reportHtml, openReport, showResult, changedLine, config: { list, sub, subAt, maxFields, nouns, labels, values, protect, recentlyDeleted, app } };
}

/* ---------- Meldungen und Sicherheitsabfragen ---------- */

// Kleines Fenster mit rundem x; Abfragen mit Entscheidung sind Sprechblasen (AD-Bean presentation, Art popover).
// Seit 4.11.0: { wide: true } – breiteres Fenster; { action: { label, icon, run } } – eine blaue Schaltfläche unter dem
// Text (z. B. ‚Abgleichbericht anzeigen‘, R-9.4): schließt das Fenster und führt run() aus.
/* ---------- AD-Bean alert: Hinweisfenster (seit 4.64.0, APD-138, R-10.8, R-1.13; Kennung alert seit 4.67.0, APD-136) ---------- */

// Seit 4.64.0 (APD-138, R-10.8, R-1.13): das Hinweisfenster ist eine AD-Bean (Fenster und Meldungen) auf <dialog id="msg">; ui.js legt sie
// einmal an (AD.alert); gezeigt wird sie über die AD-Bean presentation (Art alert). Seit 4.67.0 (APD-136, Zusammenarbeit 1 ‚Code englisch‘) heißt sie `alert` (ersetzt
// `hinweis`) – Namen nach Vorbild: Web `alert()` und `<dialog>` (`open`, `showModal()`, `close()`, Ereignis `close`), Apple *alert* (`title`, `message`).
// Eigenschaft fitFileName (Standard ein): steht ein Dateiname (.fname) im Text, wird das Fenster am iPad so breit, dass er in einer Zeile
// steht – mindestens die Grundbreite, höchstens die verfügbare Breite (Bildschirmbreite − 32 px, quer also breiter als hoch; R-10.8); darüber
// Umbruch nur nach einem Leerzeichen (.fw). Am iPhone bleibt die Breite aus design.css.
// Seit 4.70.2 (P-124/F-1, Nutzer 26.11.2026, Sitzung 0162 – arbeit/0162 AD-Bean alert – wie sie rechnet.md): eine Funktion layout() rechnet Breite,
// Höhe und Lage auf einmal – vorher Grundbreite aus design.css, Höchstbreite geborgt vom breiten Fenster (600 px), MutationObserver und Lage in
// placeDialogs. Verfügbare Fläche = sichtbarer Bereich (visualViewport) minus sichere Ränder und ein fester Rand ALERT_RAND (16 px) je Seite
// (ersetzt 32 px, 90vw und oben/unten 10 px). Breite = was der Inhalt braucht, mindestens 360 px × Textgröße (breit 600 px × Textgröße), höchstens die
// verfügbare Breite; Höhe = Inhalt, höchstens die verfügbare Höhe (darüber rollt der Text); die Bean zentriert in der Fläche. Der Inhalt ist vor dem
// Öffnen fertig: message ist HTML oder ein Element (z. B. Kästen der AD-Bean notice, vor showModal angelegt). Neu gerechnet bei resize (Drehen,
// Textgröße – textWechsel meldet resize), über placeDialogs (Tastatur, sichtbarer Bereich), wenn die AD-Bean notice im Fenster neu aufbaut, und
// wenn sich die Größe sonst ändert (ResizeObserver, im nächsten Bild – im Rückruf selbst meldete Safari eine ResizeObserver-Schleife).
// Schnittstelle (R-1.13, Liste der AD-Beans in Designrichtlinie 15) – die App nutzt nur diese Namen:
//   Die App zeigt eine Meldung mit AD.presentation.present('alert', { title, message, wide, action }, { sourceItem }) – message: HTML oder Element
//   createAlert(dialog, { fitFileName = true }) – ui.js legt die eine Bean für #msg an
//   a.fitFileName (lesen und setzen) · a.open (nur lesen) · a.showModal(title, message, { wide, action, sourceItem }) → Promise · a.close() · a.on('close', fn) → abmelden
// CSS nur unter .ad-alert (Fenster), .ad-alert-wide, -form, -head, -message, -buttons, -button (seit 4.66.0 unter der Bean, APD-136 b1; englisch seit 4.67.0).
const ALERT_RAND = 16;
const alertLayouts = new Map();   // dialog → layout() jeder AD-Bean alert (placeDialogs und AD-Bean notice rufen sie)
function createAlert(dialog, { fitFileName = true } = {}) {
  const hoerer = { close: new Set() };
  let fertig = null;
  const bean = {
    get fitFileName() { return fitFileName; },
    set fitFileName(v) { fitFileName = !!v; layout(); },
    get open() { return !!dialog?.open; },
    // seit 5.14.0 (APD-149/J-10): das Hinweisfenster der Seite (#msg) liegt auf dem Stapel (AD-Bean presentation, Art alert) – sourceItem: Quelle, die der
    // Stapel tönt, bis es zu ist; ein zweites wartet, bis das offene zu ist (H-4; bis 5.17.0 ersetzte es das offene). Ein anderes Fenster zeigt die Bean ohne Stapel.
    showModal(title, message, opts = {}) {
      return dialog === msg ? presentation.present('alert', { title, message, wide: !!opts.wide, action: opts.action || null }, { sourceItem: opts.sourceItem || null }).result
        : showModal(title, message, opts);
    },
    [OHNE_STAPEL]: (title, message, opts) => showModal(title, message, opts),
    close() { fertig?.(); },
    on(name, fn) { const h = hoerer[name]; if (!h || typeof fn !== 'function') return () => {}; h.add(fn); return () => { h.delete(fn); }; },
  };
  if (!(dialog instanceof HTMLDialogElement)) { console.error('alert: dialog fehlt'); return bean; }
  dialog.dataset.adBean = 'alert';
  dialog.classList.add('ad-alert');
  // Verfügbare Fläche: sichtbarer Bereich (bei offener Tastatur darüber) minus sichere Ränder und ALERT_RAND je Seite
  function flaeche() {
    const vv = window.visualViewport, s = safeRand(), kb = kbOffen();
    const top = vv ? Math.max(0, scrollview.element ? Math.min(vv.offsetTop, scrollY) : vv.offsetTop) : 0;   // wie placeDialogs (APD-115/N-11)
    const links = s.left + ALERT_RAND, oben = s.top + ALERT_RAND, unten = (kb ? 0 : s.bottom) + ALERT_RAND;
    return { top, left: (vv ? vv.offsetLeft : 0) + links, oben,
      breite: Math.max(0, (vv ? vv.width : innerWidth) - links - s.right - ALERT_RAND),
      hoehe: Math.max(200, (vv ? vv.height : innerHeight) - oben - unten) };
  }
  // Breite, die der Inhalt braucht: der Dateiname in einer Zeile + Rand des Fensters um den Text; ohne Dateiname die Mindestbreite
  function braucht(minimum) {
    const n = fitFileName && dialog.querySelector('.fname');
    if (!n) return minimum;
    const probe = n.cloneNode(true);
    probe.style.cssText = 'position:absolute;visibility:hidden;white-space:nowrap;display:inline-block;width:auto;left:0;top:0';
    n.parentNode.append(probe);
    const name = probe.getBoundingClientRect().width;
    probe.remove();
    return Math.ceil(name + dialog.getBoundingClientRect().width - n.getBoundingClientRect().width + 1);
  }
  function layout() {
    if (!dialog.open) return;
    const f = flaeche();
    dialog.style.setProperty('--msg-max', Math.round(f.hoehe) + 'px');
    if (isPhone()) { dialog.style.width = ''; dialog.style.maxWidth = ''; }   // iPhone: Breite aus design.css
    else {
      const t = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--f-body')) || 1;
      const grund = dialog.classList.contains('ad-alert-wide') ? 600 : 360, minimum = Math.max(grund, grund * t);
      dialog.style.width = Math.floor(Math.min(f.breite, Math.max(minimum, braucht(minimum)))) + 'px';
      dialog.style.maxWidth = 'none';
    }
    const b = dialog.getBoundingClientRect();
    dialog.style.margin = '0'; dialog.style.right = 'auto'; dialog.style.bottom = 'auto';
    dialog.style.left = Math.round(f.left + Math.max(0, (f.breite - b.width) / 2)) + 'px';
    dialog.style.top = Math.round(f.top + f.oben + Math.max(0, (f.hoehe - b.height) / 2)) + 'px';
  }
  alertLayouts.set(dialog, layout);
  addEventListener('resize', layout);
  if (window.ResizeObserver) new ResizeObserver(() => requestAnimationFrame(layout)).observe(dialog);
  function showModal(title, message, { wide = false, action = null } = {}) {
    return new Promise(resolve => {
      dialog.classList.toggle('ad-alert-wide', wide);
      dialog.innerHTML = `
      <form method="dialog" class="ad-alert-form">
        <div class="dlg-head ad-alert-head"><div class="hl"><button type="button" class="round" data-x aria-label="Schließen">${ic('x')}</button></div>
          <div class="mid"><h3 id="msgTitel">${esc(title)}</h3></div><div class="hr"></div></div>
        <div class="dlg-body"><div class="ad-alert-message" id="msgText">${message instanceof Node ? '' : message}</div>${action ? `<div class="ad-alert-buttons"><button type="button" class="primary ad-alert-button" data-act>${action.icon ? ic(action.icon) : ''}${esc(action.label)}</button></div>` : ''}</div>
      </form>`;
      if (message instanceof Node) dialog.querySelector('#msgText').append(message);
      const done = () => { fertig = null; if (dialog.open) dialog.close(); hoerer.close.forEach(fn => { try { fn(); } catch (e) { console.error(e); } }); resolve(); };
      fertig = done;
      if (action) dialog.querySelector('[data-act]').onclick = () => { done(); action.run(); };
      dialog.querySelector('[data-x]').onclick = done;
      dialog.oncancel = e => { e.preventDefault(); done(); };
      dialog.setAttribute('aria-labelledby', 'msgTitel');   // R-1.8 (V2): Name = Titel, Beschreibung = Text
      dialog.setAttribute('aria-describedby', 'msgText');
      if (!dialog.open) msgVorher = document.activeElement;   // R-1.8 (APD-112)
      showModalQuiet(dialog);
      layout();
    });
  }
  return bean;
}
const alert = createAlert(msg);

/* ---------- AD-Bean notice: Hinweis-Kasten (seit 4.70.0, P-122/F-2, R-3.10, R-1.13) ---------- */

// Seit 4.70.0 (P-122/F-2, R-3.10, Nutzer 22.11.2026, Sitzung 0159): Hinweis-Kasten für Ergebnisse und Erinnerungen – im Fenster wie im Hinweisfenster
// (AD-Bean alert). Text, darunter grau das Detail, darunter die Schaltflächenzeile, alles mittig; die App richtet nichts selbst aus. Ein Vorbild bei
// Apple gibt es nicht (HIG: kein Baustein für einen Hinweis-Kasten im Inhalt), Kennung nach der Aufgabe; Namen wie bei alert (`message`, `label`, `icon`).
// Schnittstelle (R-1.13, Liste der AD-Beans in Designrichtlinie 15) – die App nutzt nur diese Namen:
//   createNotice(element, { message, detail, buttons, style, icon, closable }) – macht element (z. B. ein leeres <div class="step">) zum Hinweis-Kasten
//   n.message (HTML, lesen und setzen) · n.detail (HTML, Standard '') · n.buttons (Standard [], je { id, label, icon, primary }) – setzen baut neu auf
//   n.style ('box' = Kasten, mittig; 'bar' = Hinweisleiste; 'floating' = schwebende Karte unten) · n.icon (Symbol der Leiste) · n.closable (x ‚Hinweis ausblenden‘ in der Leiste) – ebenso
//   n.remove() · n.on('action', ({ id }) => …) → abmelden – eine Schaltfläche wurde angetippt · n.on('close', …) – das x wurde angetippt
// Seit 5.19.0 (APD-149 Stufe 5): Hinweisleiste (style 'bar'), z. B. ‚gesperrt‘ über einer Vorschau – Symbol, Text und Schaltfläche links in einer Zeile,
// rechts das x; sie steht beim Rollen unter der Kopfzeile fest. Vorbild TipView (TipKit: Symbol, Text, Schaltfläche, x). Nach close nimmt die Bean die
// Leiste weg, wenn die App sie nicht schon neu aufgebaut hat. Bis dahin baute das Reiselogbuch sie selbst (‚gesperrt‘).
// APD-195 (Entwurf): schwebende Karte (style 'floating') unten über der Seite, für einen Hinweis, der bleibt, bis man ihn antippt oder schließt – Text,
// Schaltfläche und x in einer Zeile, Lage wie die Meldung ‚Du bist offline‘ (placeFloatingNotice). Sie sperrt nichts; angesagt wird sie von dem, der sie zeigt.
// CSS nur unter .ad-notice (Kasten; .ad-notice.floating Karte; .ad-notice.bar Leiste mit .ad-notice-content, .ad-notice-icon, .ad-notice-text, .ad-notice-close) und
// .ad-notice-buttons (Schaltflächenzeile).
function createNotice(element, { message = '', detail = '', buttons = [], style = 'box', icon = '', closable = false } = {}) {
  const hoerer = { action: new Set(), close: new Set() };
  const stand = { message, detail, buttons, style, icon, closable };
  let stopPlacing = null;
  const melde = (name, info) => hoerer[name].forEach(fn => { try { fn(info); } catch (e) { console.error(e); } });
  function aufbauen() {
    if (!(element instanceof Element)) return;
    const karte = stand.style === 'floating', leiste = stand.style === 'bar' || karte;
    const knoepfe = (stand.buttons || []).map((b, i) => `<button type="button" data-i="${i}"${b.id ? ` id="${esc(b.id)}"` : ''}${b.primary ? ' class="primary"' : ''}>${b.icon ? ic(b.icon) : ''}${esc(b.label || '')}</button>`).join('');
    const text = `${stand.message || ''}${stand.detail ? `<div class="hint">${stand.detail}</div>` : ''}`, zeile = knoepfe ? `<div class="ad-notice-buttons">${knoepfe}</div>` : '';
    element.classList.toggle('bar', leiste && !karte);
    element.classList.toggle('floating', karte);
    element.innerHTML = leiste ? `<div class="ad-notice-content"${karte ? '' : ' role="status"'}>${stand.icon ? `<span class="ad-notice-icon">${ic(stand.icon)}</span>` : ''}<div class="ad-notice-text">${text}</div>${zeile}${
      stand.closable ? `<button type="button" class="round ad-notice-close" aria-label="Hinweis ausblenden">${ic('x')}</button>` : ''}</div>` : text + zeile;
    element.querySelectorAll('.ad-notice-buttons button').forEach(x => x.onclick = () => melde('action', { id: stand.buttons[+x.dataset.i]?.id || '' }));
    stopPlacing?.(); stopPlacing = karte && element.isConnected ? keepPlaced(element, document.body, true) : null;
    const x = element.querySelector('.ad-notice-close');
    if (x) x.onclick = () => { melde('close'); if (x.isConnected) bean.remove(); };
    // seit 4.70.2 (P-124/F-1): steht der Kasten in einem offenen Hinweisfenster (AD-Bean alert), rechnet es Breite und Lage sofort neu
    const d = element.closest('dialog'); if (d?.open) alertLayouts.get(d)?.();
  }
  const bean = {
    get message() { return stand.message; }, set message(v) { stand.message = v || ''; aufbauen(); },
    get detail() { return stand.detail; }, set detail(v) { stand.detail = v || ''; aufbauen(); },
    get buttons() { return [...stand.buttons]; }, set buttons(v) { stand.buttons = Array.isArray(v) ? v : []; aufbauen(); },
    get style() { return stand.style; }, set style(v) { stand.style = ['bar', 'floating'].includes(v) ? v : 'box'; aufbauen(); },
    get icon() { return stand.icon; }, set icon(v) { stand.icon = v || ''; aufbauen(); },
    get closable() { return stand.closable; }, set closable(v) { stand.closable = !!v; aufbauen(); },
    remove() { stopPlacing?.(); stopPlacing = null; element?.remove?.(); },
    on(name, fn) { const h = hoerer[name]; if (!h || typeof fn !== 'function') return () => {}; h.add(fn); return () => { h.delete(fn); }; },
  };
  if (!(element instanceof Element)) { console.error('notice: element fehlt'); return bean; }
  element.dataset.adBean = 'notice';
  element.classList.add('ad-notice');
  aufbauen();
  return bean;
}

/* ---------- AD-Bean emojibar: Smiley-Leiste (seit 5.19.0, APD-149 Stufe 5, R-3.5, R-5.4, R-1.13) ---------- */

// Seit 5.19.0 (APD-149 Stufe 5, APD-142/F-15): Schnellauswahl von Smileys über einem mehrzeiligen Feld – eine Zeile zum Wischen (AD-Bean segmentedcontrol),
// rechts daneben ↺. Antippen fügt ein, 1 s drücken fragt ‚Entfernen‘ (AD-Bean longpress), ↺ fragt ‚Zurücksetzen‘. Bis dahin baute das Reiselogbuch sie selbst
// (mountMoodRow, quickMoods, countMoods). Einen Baustein dafür gibt es bei Apple nicht; Form wie die Tapback-Leiste in Nachrichten, Name nach der Aufgabe.
// Die Daten gehören der App und stehen in ihrem Backup (R-9.2): die Bean ändert nur den Inhalt von usage() und hidden() und meldet change, die App speichert.
// Schnittstelle (R-1.13, Liste der AD-Beans in Designrichtlinie 15) – die App nutzt nur diese Namen:
//   createEmojibar(element, { defaults, usage, hidden, textview, label }) – macht das leere element zur Leiste, je Leiste ein Exemplar
//     defaults (Pflicht, Smileys in Standardreihenfolge) · usage (Pflicht, Funktion → Objekt { Smiley: Anzahl } der App) · hidden (Pflicht, Funktion → Liste der
//     entfernten Smileys der App) · textview (AD-Bean textview, in die ein Tipp einfügt; null = nur select) · label (Name für VoiceOver)
//   b.items (nur lesen: Smileys in der gezeigten Reihenfolge) · b.count(before, after) – Zähler nach einer Textänderung anpassen; ein wieder benutzter
//     entfernter Smiley gehört wieder dazu. Zeichnet nicht neu, sonst sprängen die Smileys unter dem Finger · b.refresh() – neu zeichnen, die Lage bleibt
//   b.on('select', ({ symbol }) => …) – angetippt, nach dem Einfügen · b.on('change', ({ reason }) => …) – 'remove' oder 'reset', die App speichert → abmelden
// CSS: .ad-emojibar steht am Element; Form und Maße wie jede einzeilige Leiste mit Kapsel (.emoji-row.strip, z. B. Wetter).
function createEmojibar(element, { defaults, usage, hidden, textview = null, label = 'Smileys' } = {}) {
  const listeners = { select: new Set(), change: new Set() };
  const emit = (name, info) => listeners[name].forEach(fn => { try { fn(info); } catch (e) { console.error(e); } });
  let items = [];
  // nach Häufigkeit, noch nie benutzte dahinter in Standardreihenfolge; entfernte fehlen
  const ordered = () => {
    const n = usage(), gone = new Set(hidden()), at = m => { const i = defaults.indexOf(m); return i < 0 ? 999 : i; };
    return [...new Set([...Object.keys(n), ...defaults])].filter(m => !gone.has(m) && (defaults.includes(m) || n[m] > 0))
      .sort((a, b) => (n[b] || 0) - (n[a] || 0) || at(a) - at(b));
  };
  const ask = (sourceItem, message, action) => presentation.present('popover', { message, buttons: [{ label: action, cls: 'danger', value: true }, { label: 'Abbrechen', value: false }] },
    { sourceItem }).result.then(v => v === true);
  const scroller = () => element.querySelector('.ad-segmentedcontrol-scroll');
  function draw() {
    const left = scroller()?.scrollLeft || 0;
    items = ordered();
    element.innerHTML = segmentedcontrol.html(items.map(m => `<button type="button" data-m="${esc(m)}">${esc(m)}</button>`).join(''), element.id ? { id: `${element.id}Strip` } : {})
      + `<button type="button" class="reset" aria-label="Standard-Smileys wiederherstellen">${ic('rotate-ccw')}</button>`;
    scroller().scrollLeft = left;
    segmentedcontrol.refresh(element);
    // R-3.5: Entfernen erst nach 1 s
    element.querySelectorAll('[data-m]').forEach(b => {
      const symbol = b.dataset.m, press = createLongpress(b, { minimumPressDuration: 1000 });
      press.on('longpress', async () => {
        if (!await ask(b, `${esc(symbol)} aus der Schnellauswahl entfernen?`, 'Entfernen')) return;
        if (!hidden().includes(symbol)) hidden().push(symbol);
        delete usage()[symbol];
        emit('change', { reason: 'remove' });
        draw();
      });
      press.on('tap', () => { textview?.insertSymbol(symbol); emit('select', { symbol }); });
    });
    element.querySelector('.reset').onclick = async e => {
      if (!await ask(e.currentTarget, 'Standard-Smileys wiederherstellen und alle Zähler auf null setzen?', 'Zurücksetzen')) return;
      const n = usage(); Object.keys(n).forEach(m => { delete n[m]; });
      hidden().length = 0;
      emit('change', { reason: 'reset' });
      draw();
    };
  }
  const bean = {
    get defaults() { return [...defaults]; }, get usage() { return usage; }, get hidden() { return hidden; },
    get textview() { return textview; }, set textview(v) { textview = v || null; },
    get label() { return label; }, set label(v) { label = v || 'Smileys'; element.setAttribute('aria-label', label); },
    get items() { return [...items]; },
    count(before, after) {
      const n = usage(), diff = {};
      emojis(after).forEach(m => { diff[m] = (diff[m] || 0) + 1; });
      emojis(before).forEach(m => { diff[m] = (diff[m] || 0) - 1; });
      for (const [m, d] of Object.entries(diff)) {
        if (!d) continue;
        n[m] = Math.max(0, (n[m] || 0) + d);
        if (!n[m]) delete n[m];
        if (d > 0) { const gone = hidden(); for (let i = gone.length - 1; i >= 0; i--) if (gone[i] === m) gone.splice(i, 1); }
      }
    },
    refresh() { draw(); },
    on(name, fn) { const h = listeners[name]; if (!h || typeof fn !== 'function') return () => {}; h.add(fn); return () => { h.delete(fn); }; },
  };
  if (!(element instanceof Element) || !Array.isArray(defaults) || typeof usage !== 'function' || typeof hidden !== 'function') {
    console.error('emojibar: element, defaults, usage oder hidden fehlt'); return bean; }
  element.dataset.adBean = 'emojibar';
  element.classList.add('ad-emojibar', 'emoji-row', 'strip');
  element.setAttribute('role', 'group'); element.setAttribute('aria-label', label);
  draw();
  return bean;
}

/* ---------- AD-Bean sidebarlist: Liste der Seitenleiste bzw. Startliste (seit 5.26.0, APD-201, R-3.5, R-4.2, R-7.6, R-7.7, R-1.13) ---------- */

// Die Spalte primary der AD-Bean splitview: Kopf mit Titel und Anzahl, Platz für Schaltflächen und ‚Seitenleiste ausblenden‘, Suchzeile, Zeilen mit Abschnitten, leerer Zustand,
// Fuß. Kurz tippen meldet select, lange drücken contextmenu. Bis 5.25.0 schrieben Reiselogbuch (zweimal) und Vorlage dasselbe selbst.
// Namen nach Vorbild (Zusammenarbeit 1): UIKit UICollectionLayoutListConfiguration mit appearance ‚sidebar‘, HIG ‚Sidebars‘.
// Schnittstelle (R-1.13, Liste der AD-Beans in Designrichtlinie 15) – die App nutzt nur diese Namen:
//   createSidebarlist(element, { title, subtitle, items, searchfield, placeholder, accessory, footer, replacement })
//     title: Titel im Kopf · subtitle: Funktion (Zeilen aus items) → Anzahl darunter · items (Pflicht): Funktion → [{ id, titleHtml, detailHtml, section, current }] – section: Kopf vor der ersten Zeile
//     jedes Abschnitts (z. B. das Jahr) · searchfield: AD-Bean der Suche in der Liste · placeholder: Funktion → leerer Zustand (HTML) · accessory: Funktion → HTML hinter den
//     Zeilen · footer: Funktion → HTML unter der Liste (z. B. backup.tileHtml()) · replacement: Funktion (hideButton) → HTML anstelle von Kopf, Suche und Liste, '' = nichts ersetzen
//   l.refresh() – neu zeichnen
//   l.on('select', ({ id }) => …) · l.on('contextmenu', ({ id, row }) => …) · l.on('refresh', () => …) – gezeichnet, z. B. für commands.toolbar an .side-head .grp → abmelden
function createSidebarlist(element, { title = '', subtitle = null, items, searchfield = null, placeholder = null, accessory = null, footer = null, replacement = null } = {}) {
  const listeners = { select: new Set(), contextmenu: new Set(), refresh: new Set() };
  const emit = (name, info) => listeners[name].forEach(fn => { try { fn(info); } catch (e) { console.error(e); } });
  const hideButton = `<button type="button" class="round" id="sideHide" aria-label="Seitenleiste ausblenden">${ic('panel-left')}</button>`;
  const rowHtml = (x, i, all) => `${x.section && (!i || all[i - 1].section !== x.section) ? `<h3 class="side-sec">${esc(x.section)}</h3>` : ''}<button type="button" class="side-row ${x.current ? 'current' : ''}" data-id="${esc(x.id)}">
        <span class="t"><b>${x.titleHtml}</b>${x.detailHtml || ''}</span>${ic('chevron-right')}</button>`;
  const listHtml = () => {
    const rows = items();
    return `
    <div class="side-head"><div class="ttl"><h2>${esc(title)}</h2><small>${subtitle?.(rows) || ''}</small></div>
      <span class="grp"></span>
      ${hideButton}
    </div>
    ${searchfield?.html() || ''}
    <div class="side-list">${rows.length ? rows.map(rowHtml).join('') : placeholder?.() || ''}${accessory?.() || ''}</div>`;
  };
  const bean = {
    get title() { return title; }, set title(v) { title = v || ''; },
    get items() { return items; }, get searchfield() { return searchfield; },
    refresh() {
      const other = replacement?.(hideButton) || '';
      setHtml(element, `${other || listHtml()}
    ${footer?.() || ''}`);
      if (!other) emit('refresh');
      const hide = element.querySelector('#sideHide'); if (hide) hide.onclick = () => splitview.hide('primary');
      presentation.refresh();   // die Quelle eines offenen Fensters bzw. Menüs bleibt nach dem Neuaufbau getönt (R-3.3)
      element.querySelectorAll('.side-list [data-id]').forEach(row => {
        const press = createLongpress(row), id = row.dataset.id;
        press.on('longpress', () => emit('contextmenu', { id, row }));
        press.on('tap', () => emit('select', { id }));
      });
      if (!other) searchfield?.refresh();
    },
    on(name, fn) { const h = listeners[name]; if (!h || typeof fn !== 'function') return () => {}; h.add(fn); return () => { h.delete(fn); }; },
  };
  if (!(element instanceof Element) || typeof items !== 'function') { console.error('sidebarlist: element oder items fehlt'); return bean; }
  element.dataset.adBean = 'sidebarlist';
  element.classList.add('ad-sidebarlist');   // das Aussehen der Zeilen gilt auch außerhalb von #side
  return bean;
}

/* ---------- AD-Bean autosave: Automatisch speichern und verwerfen (seit 5.26.0, APD-199, R-5.10, R-1.13) ---------- */

// Ein Fenster zum Erfassen speichert von selbst: alle 10 s, sobald die App in den Hintergrund geht (dort hält iOS die Uhr an und kann die App beenden, 0069/F-3), und mit dem
// Häkchen. ‚Änderungen verwerfen‘ stellt den Stand vom Öffnen her. Gespeichert wird nur, was sich seit dem letzten Speichern geändert hat – verglichen wird die Maske mit der
// Maske, nicht mit den gespeicherten Daten, die Felder weglassen können (0069/F-4): ansehen ändert nichts. Bis 5.25.0 stand das im Reiselogbuch, je Fenster noch einmal.
// Namen nach Vorbild (Zusammenarbeit 1): UIKit UIDocument (autosave, hasUnsavedChanges, revert).
// Schnittstelle (R-1.13, Liste der AD-Beans in Designrichtlinie 15) – die App nutzt nur diese Namen:
//   createAutosave(sheet, { value, save, revert, interval }) – sheet: der Griff von presentation.present('sheet', …), nach dem Füllen aller Felder anlegen
//     value (Pflicht): Funktion → Inhalt der Maske, vergleichbar über JSON (Text, Objekt oder null) · save (Pflicht): Funktion (value) schreibt ihn in die Daten der App und
//     speichert; false = hat nicht geklappt, beim nächsten Mal noch einmal · revert: Funktion, stellt die Daten vom Öffnen her (nur nach dem Verwerfen) · interval (10000 ms)
//   a.edited (nur lesen: anders als beim Öffnen – für dirty von presentation) · a.hasUnsavedChanges (nur lesen: anders als zuletzt gespeichert)
//   a.save() – jetzt speichern, true, wenn gespeichert wurde (z. B. vor dem Blättern)
//   a.on('save', ({ value }) => …) · a.on('revert', () => …) → abmelden
// Endet von selbst mit dem Fenster (dismiss), auch wenn sein Inhalt ersetzt wird. Unter dem Titel steht ‚Automatisch gespeichert um …‘ (nie angesagt, R-1.8 V11).
function createAutosave(sheet, { value, save, revert = null, interval = 10000 } = {}) {
  const listeners = { save: new Set(), revert: new Set() };
  const emit = (name, info) => listeners[name].forEach(fn => { try { fn(info); } catch (e) { console.error(e); } });
  const read = () => { const v = value(); return [v, JSON.stringify(v ?? null)]; };
  let opened = '', saved = '', running = false;
  const bean = {
    get interval() { return interval; },
    get edited() { return running && read()[1] !== opened; },
    get hasUnsavedChanges() { return running && read()[1] !== saved; },
    save() {
      if (!running) return false;
      const [v, text] = read(); if (text === saved) return false;
      if (save(v) === false) return false;
      saved = text;
      const line = sheet.el?.querySelector('.dlg-head .sub'); if (line) line.textContent = `Automatisch gespeichert um ${dateformatter.string(Date.now(), 'time')}`;
      emit('save', { value: v });
      return true;
    },
    on(name, fn) { const h = listeners[name]; if (!h || typeof fn !== 'function') return () => {}; h.add(fn); return () => { h.delete(fn); }; },
  };
  if (!sheet?.on || typeof value !== 'function' || typeof save !== 'function') { console.error('autosave: sheet, value oder save fehlt'); return bean; }
  [, opened] = read(); saved = opened; running = true;
  const timer = setInterval(bean.save, interval), hidden = () => { if (document.visibilityState === 'hidden') bean.save(); };
  document.addEventListener('visibilitychange', hidden); addEventListener('pagehide', bean.save);
  sheet.on('dismiss', e => {
    if (!running) return;
    if (e.reason !== 'replaced' && e.returnValue === 'ok') bean.save();
    running = false; clearInterval(timer); document.removeEventListener('visibilitychange', hidden); removeEventListener('pagehide', bean.save);
    if (e.reason !== 'replaced' && e.returnValue !== 'ok') { revert?.(); emit('revert'); }
  });
  if (sheet.el) sheet.el.dataset.adBean = 'autosave';
  return bean;
}

/* ---------- AD-Bean validation: Pflichtfelder prüfen (seit 5.26.0, APD-200, R-5.3, R-1.8, R-1.9, R-1.13) ---------- */

// Prüft die Angaben eines Fensters. Eine Meldung erscheint rot unter ihrem Feld, aber erst nach einer Eingabe: wenn ein Textfeld leer verlassen oder geleert wurde, sonst mit
// touch(). Das Häkchen zeigt alle fehlenden Angaben und springt zur ersten; ohne Änderung schließt es einfach. Meldung, roter Rand und Ansage kommen aus der AD-Bean field
// (setError). Bis 5.25.0 schrieben Reiselogbuch und Vorlage das je Fenster selbst. Apple: HIG ‚Entering data‘ – Werte früh prüfen; einen Baustein dafür gibt es nicht.
// Schnittstelle (R-1.13, Liste der AD-Beans in Designrichtlinie 15) – die App nutzt nur diese Namen:
//   createValidation(root, { rules, unchanged }) – root: das Fenster (dialog) mit dem Häkchen #dlgOk
//     rules (Pflicht): { Name: { fields, message, text, after } } – fields: Eingabefelder (Liste, darf leer sein) · message: Element oder Selektor der Meldung · text: Funktion →
//     Meldung, '' = in Ordnung · after: Name einer anderen Regel – ihre Eingabe genügt, damit auch diese Meldung erscheint
//     unchanged: Funktion, true = nichts geändert, das Häkchen schließt ohne Prüfung
//   v.isValid (nur lesen: ohne Meldungen zu zeigen) · v.validate() – prüfen und Meldungen zeichnen, true = alles in Ordnung · v.touch(name) – die Angabe wurde geändert
function createValidation(root, { rules, unchanged = null } = {}) {
  const state = new Map(Object.entries(rules || {}).map(([name, r]) => [name, { ...r, fields: [r.fields || []].flat(), box: typeof r.message === 'string' ? root?.querySelector?.(r.message) : r.message, touched: false, filled: false }]));
  const bean = {
    get isValid() { return [...state.values()].every(r => !r.text()); },
    validate() {
      let valid = true;
      for (const r of state.values()) {
        const text = r.text(); if (text) valid = false;
        field.setError(r.fields, r.box, text && (r.touched || state.get(r.after)?.filled) ? text : '');
      }
      return valid;
    },
    touch(name) { const r = state.get(name); if (r) r.touched = true; return bean.validate(); },
  };
  if (!(root instanceof Element) || !state.size || [...state.values()].some(r => !r.box || typeof r.text !== 'function')) { console.error('validation: root, rules, message oder text fehlt'); return bean; }
  for (const [name, r] of state) for (const f of r.fields.filter(x => x.matches('textarea, input[type=text]'))) {
    r.filled ||= Boolean(f.value.trim());
    f.addEventListener('input', () => { if (f.value.trim()) r.filled = true; else if (r.filled) r.touched = true; bean.validate(); });
    f.addEventListener('blur', () => bean.touch(name));
  }
  root.querySelector('#dlgOk')?.addEventListener('click', e => {
    if (unchanged?.()) { e.preventDefault(); root.close('cancel'); return; }
    if (bean.validate()) return;
    e.preventDefault();
    state.forEach(r => { r.touched = true; }); bean.validate();
    // Fokus aufs erste fehlerhafte Feld; fehlt nur eine Auswahl ohne Eingabefeld, auf die erste Schaltfläche ihres Abschnitts
    if (field.focusFirstInvalid(root)) return;
    const step = [...state.values()].find(r => !r.box.hidden)?.box.closest('.step');
    step?.scrollIntoView({ behavior: bewegungRuhig() ? 'instant' : 'smooth', block: 'center' }); focus(step?.querySelector('button'));
  });
  root.dataset.adBean = 'validation';
  bean.validate();
  return bean;
}

/* ---------- AD-Bean guidedform: Geführte Erfassung (seit 5.23.0, APD-139, R-5.2, R-5.3, R-5.5, R-5.6, R-5.10, R-5.11, R-1.8, R-1.13) ---------- */

// Führt Seite für Seite durch ein vorhandenes Formular in einem Fenster (Gestaltung A + E, Muster arbeit/APD-139 0063 Muster geführte Erfassung.html). Die Bean zeigt die
// vorhandenen Felder, sie kopiert nichts: was nicht zur Seite gehört, ist ausgeblendet (display: none, also auch nicht mit Tab erreichbar). Darum gilt alles weiter, was die
// Felder können – ⓧ und Rückgängig, Vorschläge, Smiley-Leisten, Fehlermeldung, automatisches Speichern, Cursor am Ende. Die Maske selbst bleibt unverändert.
// Apple: HIG ‚Sheets‘ (developer.apple.com/design/human-interface-guidelines/sheets) – ab dem zweiten Schritt ersetzt ‚Zurück‘ das ‚Abbrechen‘, nie alle drei zusammen;
// HIG ‚Entering data‘. Einen Baustein dafür gibt es nicht, Name nach der Aufgabe.
// Schnittstelle (R-1.13, Liste der AD-Beans in Designrichtlinie 15) – die App nutzt nur diese Namen:
//   createGuidedform(form, { pages, active }) – form: das Formular eines Fensters mit .dlg-head und .dlg-body; die Bean setzt das Icon ‚Geführt erfassen‘ in die Kopfzeile
//     pages (Pflicht): Liste { title, hint, elements, when, value } – elements: Selektoren oder Elemente, die zusammen eine Seite sind · when: Funktion, gibt es die Seite
//     gerade · value: Funktion → Text für die Übersicht (ohne: der Inhalt der Felder und das Ausgewählte)
//   g.active (aus, setzbar) · g.index (nur lesen, ab 0; −1 = Übersicht) · g.count (nur lesen, Zahl der Seiten, die es gerade gibt)
//   g.next() · g.back() · g.show(index) · g.overview()
//   g.on('change', ({ index }) => …) – andere Seite · g.on('complete', () => …) – ‚Fertig‘ in der Übersicht, danach steht wieder die Maske da
function createGuidedform(form, { pages = [], active = false } = {}) {
  const listeners = { change: new Set(), complete: new Set() };
  const emit = (name, info) => listeners[name].forEach(fn => { try { fn(info); } catch (e) { console.error(e); } });
  const FIELDS = 'textarea, input:not([type=checkbox], [type=radio], [type=hidden])';
  let running = false, current = null, last = null, chrome = 0;   // current: die gezeigte Seite, null = Übersicht; last: die letzte gezeigte Seite
  let head, body, toggle, backButton, progress, bar, stepButton, foot, title, list;
  const elementsOf = p => (p.elements || []).flatMap(e => typeof e === 'string' ? [...form.querySelectorAll(e)] : [e]).filter(Boolean);
  const available = () => pages.filter(p => (!p.when || p.when()) && elementsOf(p).length);
  const shown = e => !e.closest('[hidden]');
  const valueOf = p => {
    if (p.value) return String(p.value() || '').trim();
    const all = sel => elementsOf(p).flatMap(e => [...(e.matches(sel) ? [e] : []), ...e.querySelectorAll(sel)]).filter(shown);
    return [all('[aria-pressed="true"]').map(b => b.textContent.trim()).join(' '), ...all(FIELDS).map(f => f.value.trim())].filter(Boolean).join(', ').replace(/\s*\n+\s*/g, ' · ');
  };
  const setClass = (name, on) => form.classList.toggle(name, on);
  const make = (tag, cls, html = '') => { const e = document.createElement(tag); if (tag === 'button') e.type = 'button'; e.className = cls; e.innerHTML = html; return e; };

  // Klassen an den Teilen der Maske, nur solange geführt: ausgeblendet, unsichtbare Beschriftung, Kasten ohne Karte, Kopf des Kastens, Optionen links
  const PARTS = { '.step': 'ad-guidedform-plain', '.step-head': 'ad-guidedform-row', '.head-checks': 'ad-guidedform-checks' };
  const MARKS = ['ad-guidedform-off', 'ad-guidedform-label', ...Object.values(PARTS)];
  const icon = name => ic(name, 'ad-guidedform-icon');
  function unmark() { form.querySelectorAll(MARKS.map(m => `.${m}`).join()).forEach(e => e.classList.remove(...MARKS)); }
  // Nur die Elemente der Seite bleiben stehen. Die Beschriftung eines Felds, die nicht zur Seite zählt, sieht man nicht, sie gibt dem Feld aber weiter seinen Namen (R-1.8).
  function mark() {
    unmark();
    const els = current ? elementsOf(current) : [];
    const labels = [...body.querySelectorAll('label[for]')].filter(l => { const f = form.querySelector(`#${CSS.escape(l.htmlFor)}`); return f && els.some(e => e.contains(f)) && !els.some(e => e.contains(l)); });
    const walk = node => [...node.children].forEach(c => {
      if (c === title || c === list || c.classList.contains('ad-field-clear') || els.includes(c)) return;
      if (labels.includes(c)) c.classList.add('ad-guidedform-label');
      else if (els.some(e => c.contains(e)) || labels.some(l => c.contains(l))) walk(c);
      else c.classList.add('ad-guidedform-off');
    });
    walk(body);
    Object.entries(PARTS).forEach(([sel, cls]) => body.querySelectorAll(sel).forEach(e => e.classList.add(cls)));
    [...head.querySelectorAll('.hr > *')].forEach(c => { if (c !== toggle && c.id !== 'dlgOk') c.classList.add('ad-guidedform-off'); });
  }
  // Fortschritt, Übersicht und Fußzeile nach dem Stand der Felder
  function update() {
    if (!running || !form.isConnected) return;
    let list0 = available();
    if (current && !list0.includes(current)) { current = list0.find(p => pages.indexOf(p) > pages.indexOf(current)) || list0.at(-1) || null; last = current; render(); return; }
    const i = list0.indexOf(current), n = list0.length, name = current ? `Schritt ${i + 1} von ${n}` : 'Übersicht';
    const parts = list0.map((p, k) => `<i${(current ? k <= i : valueOf(p)) ? ' class="on"' : ''}></i>`).join(''), html = name + icon(current ? 'chevron-down' : 'chevron-up');
    if (bar.innerHTML !== parts) bar.innerHTML = parts;
    if (stepButton.dataset.step !== name) { stepButton.dataset.step = name; stepButton.innerHTML = html; }
    stepButton.setAttribute('aria-label', current ? `${name}, Übersicht zeigen` : 'Übersicht schließen');
    stepButton.setAttribute('aria-expanded', String(!current));
    const text = !current ? 'Fertig' : valueOf(current) ? 'Weiter' : 'Überspringen';
    if (foot.firstChild.textContent !== text) foot.firstChild.textContent = text;
    if (!current) {
      const rows = list0.map((p, k) => { const v = valueOf(p);
        return `<button type="button" class="irow" data-page="${k}"><span class="ad-guidedform-state${v ? ' on' : ''}">${v ? icon('check') : ''}</span><span class="t"><b>${esc(p.title)}</b><small class="ad-guidedform-value">${esc(v) || 'noch leer'}</small></span>${ic('chevron-right')}</button>`; }).join('');
      if (list.innerHTML !== rows) list.innerHTML = rows;
    }
    const x = head.querySelector('#dlgX'), back = !current || i > 0;
    if (x) x.hidden = back;
    backButton.hidden = !back;
  }
  function render(direction = 0) {
    const field0 = form.contains(document.activeElement) && document.activeElement.matches(CE) ? document.activeElement : null;
    title.hidden = !current; list.hidden = !!current;
    if (current) { title.innerHTML = `<h4>${esc(current.title)}</h4>${current.hint ? `<p>${esc(current.hint)}</p>` : ''}`; last = current; }
    mark();
    update();
    body.scrollTop = 0;
    // Tastatur bleibt ruhig: war sie offen und hat die neue Seite ein Textfeld, geht der Cursor noch in derselben Berührung dorthin; sonst schließt sie
    if (field0 && !shownNow(field0)) { const next = textFields()[0]; next ? next.focus() : field0.blur(); }
    form.querySelectorAll('textarea').forEach(ta => { if (shownNow(ta)) field.sizeToFit(ta); });
    segmentedcontrol.refresh(body);
    if (direction) slide(direction);
    fit();
  }
  const shownNow = e => e.getClientRects().length > 0;
  const textFields = () => current ? [...body.querySelectorAll(CE)].filter(f => shownNow(f) && !f.disabled && !f.readOnly) : [];
  // Der Inhalt gleitet von der Seite herein; ‚Bewegung reduzieren‘ überblendet nur (R-1.12). Nie ganz durchsichtig: beginnt die Bewegung verspätet, stünde sonst kurz eine leere Seite da
  function slide(direction) {
    const from = bewegungRuhig() ? { opacity: .4 } : { opacity: .4, transform: `translateX(${direction * 48}px)` };
    [...body.children].filter(shownNow).forEach(c => c.animate?.([from, { opacity: 1, transform: 'none' }], { duration: 250, easing: 'ease-out' }));
  }
  // Wenig Höhe (iPhone quer mit Tastatur, große Schrift): Fortschritt und ‚Weiter‘ in einer Zeile, damit das Feld Platz behält
  function fit() {
    if (!running) return;
    const compact = form.classList.contains('ad-guidedform-compact');
    if (!compact) chrome = head.offsetHeight + progress.offsetHeight + foot.offsetHeight;
    const next = form.clientHeight < chrome + 120;
    if (next !== compact) setClass('ad-guidedform-compact', next);
  }
  const resized = window.ResizeObserver ? new ResizeObserver(() => { if (form.isConnected) fit(); else resized.disconnect(); }) : null;
  const say = () => { const p = available(); liveregion.announce(current ? `Schritt ${p.indexOf(current) + 1} von ${p.length}, ${current.title}` : 'Übersicht'); };
  function go(page) {
    if (!running || page === current) return;
    const at = p => p ? pages.indexOf(p) : pages.length, direction = at(page) > at(current) ? 1 : -1;
    current = page;
    render(direction);
    say();
    emit('change', { index: bean.index });
  }
  // R-5.3: mit einem Fehler auf der Seite geht es nicht weiter, der Cursor geht ins fehlerhafte Feld
  function blocked() {
    const wrong = current && [...body.querySelectorAll('[aria-invalid="true"]')].find(shownNow);
    if (wrong) field.focusFirstInvalid(body);
    return !!wrong;
  }
  const onKey = e => {
    // R-5.5 in der geführten Erfassung: in einzeiligen Feldern geht die Eingabetaste weiter – zum nächsten einzeiligen Feld der Seite, sonst zur nächsten Seite
    if (!running || e.key !== 'Enter' || e.isComposing || e.defaultPrevented || !current || !e.target.matches?.(SINGLE_LINE)) return;
    e.preventDefault();
    const f = textFields(), next = f[f.indexOf(e.target) + 1];
    if (next) next.focus(); else bean.next();
  };
  const later = () => setTimeout(update);
  function setHints(on) {
    body.querySelectorAll(SINGLE_LINE).forEach(f => {
      if (on) { f.dataset.guidedformHint = f.getAttribute('enterkeyhint') || ''; f.setAttribute('enterkeyhint', 'next'); }
      else if (f.dataset.guidedformHint !== undefined) { f.setAttribute('enterkeyhint', f.dataset.guidedformHint || 'done'); delete f.dataset.guidedformHint; }
    });
  }
  function start() {
    const p = available(); if (!p.length) return;
    running = true; current = p[0];
    head.after(progress); body.after(foot); body.prepend(title, list);
    setClass('ad-guidedform-on', true); body.classList.add('ad-guidedform-body'); head.classList.add('ad-guidedform-head');
    toggle.setAttribute('aria-pressed', 'true');
    setHints(true);
    resized?.observe(form);
    render(1); say(); refreshOk();
    emit('change', { index: 0 });
  }
  function stop() {
    running = false; current = last = null;
    unmark(); setHints(false); resized?.disconnect();
    [progress, foot, title, list].forEach(e => e.remove());
    body.classList.remove('ad-guidedform-body'); head.classList.remove('ad-guidedform-head'); setClass('ad-guidedform-on', false); setClass('ad-guidedform-compact', false);
    toggle.setAttribute('aria-pressed', 'false');
    backButton.hidden = true; const x = head.querySelector('#dlgX'); if (x) x.hidden = false;
    body.scrollTop = 0;
    segmentedcontrol.refresh(body); refreshOk();
  }
  const bean = {
    get pages() { return [...pages]; },
    get active() { return running; }, set active(v) { if (!!v !== running && toggle) v ? start() : stop(); },
    get index() { return running && current ? available().indexOf(current) : -1; },
    get count() { return available().length; },
    next() { if (!running || !current || blocked()) return; const p = available(); go(p[p.indexOf(current) + 1] || null); },
    back() { if (!running) return; const p = available(); if (!current) go(p.includes(last) ? last : p.at(-1)); else if (p.indexOf(current) > 0) go(p[p.indexOf(current) - 1]); },
    show(index) { const p = available()[index]; if (p) go(p); },
    overview() { go(null); },
    on(name, fn) { const h = listeners[name]; if (!h || typeof fn !== 'function') return () => {}; h.add(fn); return () => { h.delete(fn); }; },
  };
  head = form?.querySelector?.('.dlg-head'); body = form?.querySelector?.('.dlg-body');
  if (!head || !body || !pages.length) { console.error('guidedform: form mit .dlg-head und .dlg-body oder pages fehlt'); return bean; }
  form.dataset.adBean = 'guidedform';
  toggle = make('button', 'round ad-guidedform-toggle', ic('list-ordered'));
  toggle.setAttribute('aria-label', 'Geführt erfassen'); toggle.setAttribute('aria-pressed', 'false');
  toggle.onclick = () => { bean.active = !running; };
  head.querySelector('.hr').prepend(toggle);
  backButton = make('button', 'round ad-guidedform-back', ic('chevron-left')); backButton.setAttribute('aria-label', 'Zurück'); backButton.hidden = true;
  backButton.onclick = () => bean.back();
  head.querySelector('.hl').append(backButton);
  // Fortschritt: Balken und darunter die schwebende Kapsel ‚Schritt 1 von 6‘ (R-3.2), sie öffnet und schließt die Übersicht
  progress = make('div', 'ad-guidedform-progress'); bar = make('div', 'ad-guidedform-bar'); bar.setAttribute('aria-hidden', 'true');
  stepButton = make('button', 'ad-guidedform-step'); stepButton.onclick = () => current ? bean.overview() : bean.back();
  progress.append(bar, stepButton);
  foot = make('div', 'ad-guidedform-foot', '<button type="button" class="primary"></button>');
  foot.firstChild.onclick = () => { if (current) bean.next(); else { stop(); emit('complete', {}); } };
  title = make('div', 'ad-guidedform-title'); list = make('div', 'ilist ad-guidedform-list');
  list.onclick = e => { const row = e.target.closest('[data-page]'); if (row) bean.show(+row.dataset.page); };
  form.addEventListener('keydown', onKey);
  ['input', 'change', 'click'].forEach(ev => form.addEventListener(ev, later));
  if (active) start();
  return bean;
}

/* ---------- AD-Bean application: App (seit 5.4.0, APD-142/J-3, R-10.3, R-1.5, R-1.13) ---------- */

// Seit 5.4.0 (APD-142 Schritt 1, Klärung arbeit/APD-142 0023 Klärung application.md, Entscheidungen APD-142/J-3 und APD-142/J-4): was jede App beim Start
// gleich braucht – Versionsprüfung (R-10.3), Versionszeile im Mehr-Menü und der Start (Darstellung, scrollRestoration, Service Worker, R-1.5). Vorbild
// UIApplication und application(_:didFinishLaunchingWithOptions:) (UIKit); version und built wie CFBundleShortVersionString und CFBundleVersion.
// Die App legt die Bean ganz oben im Skript an: die Versionsprüfung läuft über setTimeout, der Hinweis erscheint so auch dann, wenn später im Skript
// ein Fehler auftritt (z. B. weil eine andere Fassung einen Namen nicht kennt). Ohne eigene Oberfläche – der Hinweis kommt über die AD-Bean alert.
// Schnittstelle (R-1.13, Liste der AD-Beans in Designrichtlinie 15) – die App nutzt nur diese Namen:
//   createApplication({ name, version, built, requires, serviceWorker }) – eine Bean je Seite; name, version, requires Pflicht; built '' = ohne
//     ‚erstellt am‘; serviceWorker 'sw.js', '' = keiner (die Vorlage)
//   a.loaded (nur lesen: { script, style } – geladene Fassung von ui.js und design.css) · a.outdated (nur lesen: wahr, wenn eine andere Fassung geladen ist)
//   a.versionItem() → { note: '<name> · Version <version>[ · erstellt am <built>] · AppDesign <Fassung>', longPress: true } (Eintrag fürs Mehr-Menü)
//   a.launch() – Darstellung anwenden, history.scrollRestoration 'manual', Service Worker anmelden (nur unter https, updateViaCache 'none')
//   a.on('mismatch', ({ requires, loaded }) => …) → abmelden – der Hinweis ‚Neue Version wird geladen‘ erscheint
// APD-195 (Entwurf, Wortlaut nicht freigegeben): neue Version. launch() fragt bei der Rückkehr in die App, sobald wieder Netz da ist, und alle 10 min,
// solange sie sichtbar ist, nach einer neuen sw.js. Der neue Service Worker lädt alle Dateien, übernimmt die Seite und nennt auf { version: '?' } seine
// Version ({ version }, AD-Bean serviceworker). Ist sie neuer als version, steht unten die Karte ‚Neue Version‘ mit ‚Neu laden‘ und x (AD-Bean notice, floating).
// Sie ist ausgeblendet, solange etwas offen ist (Fenster, Menü, Sprechblase, Teilen) oder ein Eingabefeld den Fokus hat – so geht beim Neuladen keine Eingabe
// verloren. Ohne Netz kommt keine Meldung; nach dem x kommt sie für diese Version nicht wieder.
//   a.update (nur lesen: '' oder die Version, die bereitliegt) · a.reload() → false, solange etwas offen ist, sonst lädt die App neu
//   a.on('update', ({ version }) => …) → abmelden – eine neue Version liegt bereit
// Kein eigenes CSS.
const UPDATE_EVERY = 600000;
const newerVersion = (a, b) => { const x = String(a).split('.').map(Number), y = String(b).split('.').map(Number);
  for (let i = 0; i < 3; i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0);
  return false; };
function createApplication({ name, version, built = '', requires, serviceWorker = 'sw.js' } = {}) {
  const hoerer = { mismatch: new Set(), update: new Set() };
  let update = '', card = null, launched = false;
  const busy = () => presentation.stack.length > 0 || Boolean(document.activeElement?.matches?.(FELD));
  function showCard() {
    if (!card) return;
    const off = busy();
    if (card.hidden !== off) { card.hidden = off; if (!off) placeFloatingNotice(card, true); }   // sofort an seiner Stelle, nicht erst im nächsten Bild
    if (off || card.dataset.announced) return;
    card.dataset.announced = '1';
    liveregion.announce(`Neue Version. ${name} ${update} ist bereit.`);
  }
  function offer(v) {
    if (!/^\d+(\.\d+)*$/.test(v) || !newerVersion(v, update || version)) return;
    update = v;
    card?.remove();
    card = document.createElement('div');
    card.hidden = true;
    document.body.append(card);
    const n = createNotice(card, { style: 'floating', message: '<b>Neue Version</b>', detail: `${esc(name)} ${esc(v)}`,
      buttons: [{ id: 'adReload', label: 'Neu laden' }], closable: true });
    n.on('action', () => bean.reload());
    n.on('close', () => { n.remove(); card = null; });
    showCard();
    hoerer.update.forEach(fn => { try { fn({ version: v }); } catch (e) { console.error(e); } });
  }
  function watchUpdates() {
    const sw = navigator.serviceWorker, ask = () => sw.controller?.postMessage({ version: '?' });
    const check = () => {
      if (document.visibilityState !== 'visible' || pathmonitor.status !== 'satisfied') return;
      ask();
      sw.getRegistration().then(r => r?.update()).catch(() => {});   // ohne Netz scheitert die Frage – keine Meldung
    };
    sw.addEventListener('message', e => { if (typeof e.data?.version === 'string') offer(e.data.version); });
    sw.addEventListener('controllerchange', ask);
    sw.startMessages?.();
    ask();
    document.addEventListener('visibilitychange', check);
    window.addEventListener('pageshow', e => { if (e.persisted) check(); });
    pathmonitor.on('change', check);
    setInterval(check, UPDATE_EVERY);
    presentation.on('change', showCard);
    ['focusin', 'focusout'].forEach(ev => document.addEventListener(ev, () => requestAnimationFrame(showCard)));
  }
  // design.css nennt ihre Fassung in --ad-version; fehlt sie, ist die Datei älter
  const geladen = () => ({ script: AD_VERSION,
    style: getComputedStyle(document.documentElement).getPropertyValue('--ad-version').trim().replace(/"/g, '') || 'älter' });
  const anders = l => l.script !== requires || l.style !== requires;
  const bean = {
    get name() { return name; }, get version() { return version; }, get built() { return built; },
    get requires() { return requires; }, get serviceWorker() { return serviceWorker; },
    get loaded() { return geladen(); },
    get outdated() { return anders(geladen()); },
    get update() { return update; },
    reload() { if (busy()) return false; location.reload(); return true; },
    versionItem() { return { note: `${name} · Version ${version}${built ? ` · erstellt am ${built}` : ''} · AppDesign ${AD_VERSION}`, longPress: true }; },
    launch() {
      appearance.refresh();
      // Beim Start immer am Anfang beginnen (den Sprung an eine Stelle macht die App, nicht Safari)
      if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
      // R-1.5: Service Worker ‚network first‘ – nur unter https (GitHub Pages); ein Fehler beim Anmelden hält die App nicht auf
      if (serviceWorker && 'serviceWorker' in navigator && location.protocol === 'https:') {
        try { navigator.serviceWorker.register(serviceWorker, { updateViaCache: 'none' }).catch(() => {}); } catch (e) { /* ohne Service Worker */ }
      }
      if (serviceWorker && 'serviceWorker' in navigator && !launched) { launched = true; watchUpdates(); }
    },
    on(ereignis, fn) { const h = hoerer[ereignis]; if (!h || typeof fn !== 'function') return () => {}; h.add(fn); return () => { h.delete(fn); }; },
  };
  (document.body || document.documentElement).dataset.adBean = 'application';
  // R-10.3: Versionsprüfung beim Start – nach dem Skript der App, auch wenn es mit einem Fehler abbricht
  setTimeout(() => {
    const l = geladen();
    if (!anders(l)) return;
    presentation.present('alert', { title: 'Neue Version wird geladen', message:
      `⚠️ ${esc(name)} ${esc(version)} braucht AppDesign ${esc(requires)}, geladen ist ${l.script === l.style ? l.script : `${l.script} / ${l.style}`}.<br><br>` +
      'Bitte die App ganz schließen (vom unteren Rand nach oben wischen und wegschieben) und nach ein paar Minuten neu öffnen.' });
    hoerer.mismatch.forEach(fn => { try { fn({ requires, loaded: l }); } catch (e) { console.error(e); } });
  });
  return bean;
}

/* ---------- AD-Bean storage: Speicher (seit 5.11.0, APD-142/J-10, J-11, R-1.13, R-9.1) ---------- */

// Seit 5.11.0 (APD-142 Schritt 4 mit APD-148, Möglichkeit a, Wortlaut arbeit/APD-142 0040 Wortlaut backup und storage.md, freigegeben APD-142/J-11): Laden
// und Speichern der Daten der App im localStorage – bis Reiselogbuch 3.67.0 und zur Vorlage von 5.10.0 schrieb jede App load(), save(), db, lastSnap und die
// Anforderung des dauerhaften Speichers selbst. Vorbild die Web-Plattform (Web Storage, navigator.storage; Bestandsaufnahme B-19). Ein Exemplar je Seite
// (AD.storage): ui.js liest daraus Darstellung und Glas (APD-142/W-21), die AD-Bean backup sichert und lädt seine Daten.
//   - Laden: key, ohne key die früheren Schlüssel (formerKeys, in dieser Reihenfolge); unlesbar = leer; dann normalize der App. Beim Laden wird nichts
//     geschrieben – unter key steht es mit dem ersten save().
//   - data ist immer dasselbe Objekt (APD-142/W-22): die App hält es als const db = store.data; replace(data) tauscht den Inhalt darin aus.
//   - Mit sync (createSync) merkt sich die Bean den Stand beim Laden; save() stempelt jede Änderung (sync.stamp), replace(data) übernimmt einen Stand
//     ohne neue Zeitstempel – übernommene Änderungen behalten Zeitpunkt und Gerät von drüben (APD-142/W-23). Ohne sync speichert save() ohne Stempel.
//   - Beim Anlegen fordert die Bean einmal den dauerhaften Speicher an (navigator.storage.persist(), nicht, wenn er schon gewährt ist); das Ergebnis
//     steht in persisted und im Satz zum Speicher (noteItem(), 15.4).
// Schnittstelle (R-1.13, Liste der AD-Beans in Designrichtlinie 15) – die App nutzt nur diese Namen:
//   createStorage({ key, formerKeys, normalize, sync, title }) – key Pflicht; formerKeys []; normalize d => d; sync null; title 'die App' (Name im Satz,
//     mit Artikel) – ein Exemplar je Seite, danach AD.storage (das erste, das die Seite anlegt)
//   s.data · s.persisted (nur lesen) · s.save() → true, scheitert es: Hinweis ‚Speichern fehlgeschlagen‘, → false · s.replace(data) (gespeichert, → wie save())
//   s.noteItem() → { note } – der Satz zum Speicher fürs Mehr-Menü
// Kein eigenes CSS.
function createStorage({ key, formerKeys = [], normalize = d => d, sync = null, title = 'die App' } = {}) {
  const data = {};
  let snap = null, persisted = false, failed = null;
  let unreadable = null;   // Speicher war beim Start nicht lesbar – wird vor dem ersten Speichern beiseitegelegt (0072)
  let written = null;      // was dieses Fenster zuletzt gelesen bzw. geschrieben hat (seit 5.25.0, APD-196)
  let foreign = null;      // Stand eines anderen Fensters derselben App, der hier noch nicht geladen ist
  if (!key) console.error('storage: key fehlt');
  // normalize der App; settings ist immer ein Objekt (Darstellung, Glas, letztes Backup)
  const prepare = d => {
    const n = normalize(d && typeof d === 'object' && !Array.isArray(d) ? d : {}) || d;
    if (!n.settings || typeof n.settings !== 'object') n.settings = {};
    return n;
  };
  const fill = d => { for (const k of Object.keys(data)) delete data[k]; Object.assign(data, d); };
  // Was lesbar ist, bleibt sichtbar: Scheitert normalize an einzelnen Einträgen der Liste, starten die übrigen; sonst leer (0072)
  const rescue = text => {
    const list = sync?.config?.list, read = () => JSON.parse(text);
    const fits = d => { try { return prepare(d); } catch (e) { return null; } };
    try {
      const n = Array.isArray(read()?.[list]) ? read()[list].length : 0;
      const good = Array.from({ length: n }, (_, i) => i).filter(i => fits({ [list]: [read()[list][i]] }));
      if (good.length) return fits({ ...read(), [list]: good.map(i => read()[list][i]) }) || prepare({ [list]: good.map(i => read()[list][i]) });
    } catch (e) { /* kein lesbares JSON */ }
    return prepare({});
  };
  let raw = null;
  try {
    raw = written = localStorage.getItem(key);
    for (const k of formerKeys) { if (raw !== null) break; raw = localStorage.getItem(k); }
    fill(prepare(raw ? JSON.parse(raw) : {}));
  } catch (e) { unreadable = raw; fill(rescue(raw)); }
  // seit 5.25.0 (APD-198): sagen, dass etwas fehlt – nach dem Aufbau der Seite, damit das Hinweisfenster über der App steht
  if (unreadable) { const tell = () => setTimeout(() => presentation.present('alert', { title: 'Daten nicht lesbar',
    message: 'Ein Teil der gespeicherten Daten konnte nicht gelesen werden. Eine Kopie bleibt auf diesem Gerät erhalten. Bitte dein letztes Backup laden.' }), 0);
    if (document.readyState === 'complete') tell(); else addEventListener('load', tell, { once: true }); }
  if (sync) snap = sync.snapshot(data);
  const bean = {
    get key() { return key; }, get formerKeys() { return [...formerKeys]; }, get normalize() { return normalize; }, get sync() { return sync; },
    get title() { return title; },
    get data() { return data; },
    get persisted() { return persisted; },
    // overwrite (nur innen): ‚Backup laden‘ mit ‚Ersetzen‘ hat den Stand gewählt, dann zählt kein anderer
    save({ overwrite = false } = {}) {
      if (sync) snap = sync.stamp(data, snap);
      try {
        // Unlesbares nie überschreiben: Es kommt vorher unter `${key}.unreadable` (eine frühere Kopie bleibt stehen). Passt die Kopie nicht mehr in den
        // Speicher, wird nicht gespeichert und es bleibt beim Alten – mit dem Hinweis wie bei vollem Speicher.
        if (unreadable) {
          const copy = `${key}.unreadable`;
          localStorage.setItem(localStorage.getItem(copy) === null ? copy : `${copy}.${Date.now()}`, unreadable);
          unreadable = null; written = localStorage.getItem(key);
        }
        // Seit 5.25.0 (APD-196): Hat inzwischen ein anderes Fenster derselben App gespeichert, wird sein Stand dazugeführt (sync.merge, je Feld das Neuere) statt
        // überschrieben. Die Daten in diesem Fenster bleiben dieselben Objekte, offene Fenster der App halten sie fest; der gemeinsame Stand erscheint beim nächsten Start.
        const now = localStorage.getItem(key);
        if (overwrite) foreign = null;
        else if (sync && now && now !== written) { try { foreign = prepare(JSON.parse(now)); } catch (e) { /* unlesbar: der Stand hier gilt */ } }
        const text = JSON.stringify(foreign ? sync.merge(data, foreign).data : data);
        localStorage.setItem(key, text);
        written = text;
        return true;
      } catch (e) {
        // der Hinweis kommt einmal: jedes weitere Speichern, solange er offen ist oder hinter einem anderen wartet, stellt keinen zweiten an (seit 5.18.0, APD-136/Y-12)
        if (!failed?.open && !failed?.queued) failed = presentation.present('alert', { title: 'Speichern fehlgeschlagen', message: 'Der Speicher ist voll oder nicht verfügbar. Bitte ein Backup erstellen.' });
        return false;
      }
    },
    replace(next, { overwrite = true } = {}) {
      fill(prepare(next === data ? { ...data } : next));
      if (sync) snap = sync.snapshot(data);   // ohne neue Zeitstempel
      return bean.save({ overwrite });
    },
    noteItem() {
      return { note: persisted ? `Die Daten bleiben in Safari gespeichert, solange ${title} auf dem Home-Bildschirm nicht entfernt wird.`
        : 'Safari kann die Daten bei Speichermangel löschen – bitte regelmäßig ein Backup erstellen.' };
    },
  };
  // Dauerhaften Speicher anfordern (einmalig, ohne Rückfrage), damit Safari die Daten nicht von selbst löscht
  try {
    if (navigator.storage?.persist) navigator.storage.persisted().then(p => p || navigator.storage.persist()).then(p => { persisted = Boolean(p); }).catch(() => {});
  } catch (e) { /* ohne navigator.storage */ }
  document.documentElement.dataset.adBean = 'storage';
  storage ||= bean;   // das erste Exemplar der Seite ist AD.storage – ein weiteres (z. B. im Bean-Katalog) bekommt die AD-Bean backup über ihre Eigenschaft storage
  return bean;
}

/* ---------- AD-Bean backup: Backup erstellen und Backup laden (seit 5.11.0, APD-142/J-10, J-11, APD-148, R-9.1, R-9.2, R-1.13) ---------- */

// Seit 5.11.0 (APD-142 Schritt 4 mit APD-148, Wortlaut freigegeben APD-142/J-11): der ganze Ablauf von 15.19 – bis Reiselogbuch 3.67.0 und zur Vorlage von
// 5.10.0 schrieb jede App ihn selbst mit den Bausteinen backupFileOf, backupTileHtml, backupMenuEntries, readBackup und glassFromBackup. Kein direktes
// Vorbild bei Apple, nach der Aufgabe benannt (Bestandsaufnahme B-84); Teilen-Menü und Dateien-App wie HIG ‚Activity views‘ und ‚File management‘.
// Die Daten kommen aus der AD-Bean storage, Abfrage, Abgleich und Ergebnis aus createSync (15.18).
//   - Kachel und Mehr-Menü (R-9.1): tileHtml() setzt die App in den Fuß der Seitenleiste bzw. Startliste – die Kachel steht nur, solange heute auf diesem
//     Gerät noch kein Backup erstellt wurde und die Liste list nicht leer ist; ihre Schaltfläche (#hintBackup) bindet die Bean selbst (APD-142/W-27).
//     menuItems(anchor): ‚Backup erstellen‘ (darunter ‚Letztes Backup …‘, bei leerer Liste gesperrt) und ‚Backup laden‘.
//   - create(anchor, { inBox }): Teilen-Menü (shareFiles); ‚Letztes Backup‘ (settings.lastBackup, je Gerät) zählt nur, wenn das Teilen abgeschlossen
//     wurde – dann speichert die Bean und meldet change (die App baut die Liste neu); ohne inBox danach das Fenster ‚Backup‘. anchor bleibt bis dahin blau;
//     ist anchor danach weg (die Kachel), geht der Fokus auf focus. → Text des Ergebnisses (für inBox).
//   - remind(box): Erinnerung nach einer Ausgabe im Kasten box (AD-Bean notice, Designrichtlinie 10) mit ‚Backup erstellen‘ (#backupNow); danach steht dort
//     das Ergebnis statt der Erinnerung.
//   - open(anchor): eigene Dateiauswahl (APD-142/W-25) → readBackup → normalize der AD-Bean storage → Abfrage (sync.ask) → Abgleichen (sync.merge) oder Ersetzen
//     → storage.replace (ohne neue Zeitstempel) → Werte je Gerät zurück (APD-142/W-28: lastBackup, Glas aus der Datei nur, wenn hier noch nicht gewählt, perDevice)
//     → Darstellung, das offene Fenster dlg zu → load ({ choice }) → Ergebnis (sync.showResult). anchor bleibt blau bis zum Ende, bei Abbrechen wird er
//     frei; unlesbare Datei: Fenster ‚Backup laden‘ mit ⚠️ und dem Grund.
// Schnittstelle (R-1.13, Liste der AD-Beans in Designrichtlinie 15) – die App nutzt nur diese Namen:
//   createBackup({ app, storage, sync, list, perDevice, focus }) – app, sync, list Pflicht; storage AD.storage; perDevice []; focus '#sideMore'
//   b.last · b.today (nur lesen) · b.create(anchor, { inBox }) · b.open(anchor) · b.menuItems(anchor) · b.tileHtml() · b.remind(box)
//   b.on('change' | 'load', fn) → abmelden; load meldet { choice: 'merge' | 'replace' }
// Kein eigenes CSS (die Kachel .bhint im Fuß .side-foot wie bisher).
function createBackup({ app, storage = null, sync, list, perDevice = [], focus = '#sideMore' } = {}) {
  const hoerer = { change: new Set(), load: new Set() };
  const melde = (name, info) => hoerer[name].forEach(fn => { try { fn(info); } catch (e) { console.error(e); } });
  const store = () => storage || pageStorage();
  const data = () => store()?.data || {};
  const last = () => data().settings?.lastBackup || 0;
  const empty = () => !(data()[list] || []).length;
  // seit 5.20.0 (APD-136 Paket 4) hier innen: ‚Letztes Backup erstellt am …‘ (je Gerät) und ob heute schon eins erstellt wurde (sonst steht die Kachel da)
  const lastText = () => last() ? `Letztes Backup erstellt am ${whenText(last())}` : 'Noch kein Backup erstellt.';
  const today = () => Boolean(last()) && new Date(last()).toDateString() === new Date().toDateString();
  const element = a => typeof a === 'string' ? document.querySelector(a) : a instanceof Element ? a : null;
  // Dateiauswahl der Bean (bis 5.10.0 <input id="importFile"> der App)
  const input = document.createElement('input');
  Object.assign(input, { type: 'file', accept: 'application/json,.json', hidden: true });
  input.dataset.adBean = 'backup';
  (document.body || document.documentElement).append(input);
  // Schaltfläche, von der ‚Backup laden‘ kommt – bleibt bis zum Ende blau: seit 5.14.0 (APD-149/J-10) eine laufende Aktion auf dem Stapel der Seite (AD-Bean
  // presentation, Art activity), die mit loadEnd endet (abgebrochen, keine Wahl, fertig); bis 5.13.0 hold/release hier
  let loadAnchor = null, loadDone = null;
  const loadEnd = () => { const f = loadDone; loadDone = null; f?.(); };
  input.addEventListener('cancel', loadEnd);
  input.onchange = async () => {
    const file = input.files[0], anchor = loadAnchor;
    input.value = '';
    if (!file) return loadEnd();
    try {
      const s = store();
      const { data: d, savedAt, savedOn } = await readBackup(file, list);
      const incoming = s.normalize(d) || d;
      // Abfrage (R-9.2): Zeitpunkt und Gerät des Backups, neuer oder älter – Abgleichen · Ersetzen · Abbrechen
      const choice = await sync.ask(element(anchor), s.data, incoming, savedAt, savedOn);
      if (!choice) return loadEnd();
      // Werte je Gerät (APD-142/W-28): das letzte Backup und perDevice bleiben die dieses Geräts; Glas (seit 4.54.0, APD-120) aus der Datei nur, wenn hier noch
      // nicht gewählt (Neuinstallation)
      const vorher = s.data.settings || {}, lastBackup = vorher.lastBackup, glas = vorher.glas, eigene = perDevice.map(k => [k, vorher[k]]);
      let stats = null, next = incoming;
      if (choice === 'merge') ({ data: next, stats } = sync.merge(s.data, incoming));
      s.replace(next, { overwrite: choice !== 'merge' });   // übernommene Änderungen behalten Zeitpunkt und Gerät von drüben
      const jetzt = s.data.settings;
      for (const [k, v] of [['lastBackup', lastBackup], ...eigene]) if (v === undefined) delete jetzt[k]; else jetzt[k] = v;
      if (typeof glas === 'boolean') jetzt.glas = glas; else if (typeof jetzt.glas !== 'boolean') delete jetzt.glas;
      s.save();
      appearance.refresh();
      if (dlg.open) dlg.close();
      // die App baut ihre Ansicht neu: Abgleichen bleibt in der aktuellen Ansicht, Ersetzen beginnt wie beim Start (APD-142/W-26)
      melde('load', { choice });
      // R-9.4: Ergebnis mit Tabelle der Änderungen auf diesem Gerät (breites Fenster)
      if (stats) await sync.showResult(stats, savedAt, savedOn);
      loadEnd();
    } catch (e) {
      await presentation.present('alert', { title: 'Backup laden', message: '⚠️ Die Datei konnte nicht gelesen werden. ' + esc(e.message) }).result;
      loadEnd();
    }
  };
  const bean = {
    get last() { return last(); },
    get today() { return today(); },
    async create(anchor, { inBox = false } = {}) {
      const file = backupFileOf(app, data());
      const sharing = shareFiles([file]);   // direkt aus dem Antippen heraus, sonst blockiert Safari das Teilen-Menü
      const run = async () => {
        const result = await sharing;
        if (result === 'shared' || result === 'downloaded') {
          const s = store();
          if (s) { s.data.settings.lastBackup = Date.now(); s.save(); }
          melde('change');
        }
        const text = shareResultText(result, file.name);
        if (!inBox) await presentation.present('alert', { title: 'Backup', message: text }).result;
        return text;
      };
      // seit 5.14.0 (APD-149/J-10): anchor bleibt blau als laufende Aktion auf dem Stapel (Art activity) bis zum Ende, auch über dem Fenster ‚Backup‘
      // (bis 5.13.0 hold/release hier); läuft schon eine Aktion (H-8), läuft das Backup ohne Tönung
      const h = presentation.present('activity', run, { sourceItem: anchor || null });
      const text = await (h ? h.result : run());
      // RLB-105: nach dem Backup ist die Kachel weg – der Fokus geht auf focus (‚Mehr‘) statt ins Leere
      if (anchor && !element(anchor)?.isConnected) document.querySelector(focus)?.focus({ preventScroll: true });
      return text;
    },
    open(anchor = focus) {
      loadEnd();   // eine vorige Auswahl ohne ‚cancel‘ (älteres Safari) endet hier
      loadAnchor = anchor;
      const fertig = new Promise(r => { loadDone = r; });
      presentation.present('activity', () => fertig, { sourceItem: anchor || null });
      input.click();   // direkt aus dem Antippen heraus (Safari)
    },
    menuItems(anchor = focus) {
      return [{ icon: 'save', label: 'Backup erstellen', sub: lastText(), disabled: empty(), act: () => bean.create(anchor) },
        { icon: 'folder-open', label: 'Backup laden', act: () => bean.open(anchor) }];
    },
    // Fuß der Seitenleiste bzw. Startliste. Seit 4.34.0 (R-9.1, APD-74): die gelbe Backup-Kachel steht nur, solange heute auf diesem
    // Gerät noch kein Backup erstellt wurde und es etwas zu sichern gibt (leer = keine Einträge); danach verschwindet sie (wie die
    // Hinweise in den Einstellungen) – ‚Backup erstellen‘ und ‚Letztes Backup …‘ bleiben im Mehr-Menü. Um 0:00 kommt sie wieder
    // (onDayChange). Seit 4.15.0 (R-1.5): darunter grau die Zeile ‚Offline – …‘, solange die App offline arbeitet – seit 4.34.0 auch
    // ohne Kachel; die App setzt den Fuß deshalb immer, auch bei leerer Liste.
    tileHtml() {
      return `<div class="side-foot">${empty() || today() ? '' : `<div class="bhint"><div>${lastText()}</div>
      <button type="button" id="hintBackup">${ic('save')}Backup erstellen</button></div>`}${pathmonitor.lineHtml()}</div>`;
    },
    remind(box) {
      const n = createNotice(box, { message: '<strong>💾 Denk daran, auch ein Backup zu erstellen.</strong>', detail: lastText(),
        buttons: [{ id: 'backupNow', label: 'Backup erstellen', icon: 'save', primary: true }] });
      n.on('action', async () => {
        const text = await bean.create(undefined, { inBox: true });
        if (text && box.isConnected) { n.detail = ''; n.buttons = []; n.message = text; }
      });
    },
    on(name, fn) { const h = hoerer[name]; if (!h || typeof fn !== 'function') return () => {}; h.add(fn); return () => { h.delete(fn); }; },
  };
  // Die Schaltfläche der Kachel (#hintBackup, aus tileHtml) – ein Hörer am Dokument (APD-142/W-27)
  document.addEventListener('click', e => { if (e.target.closest?.('#hintBackup')) bean.create('#hintBackup'); });
  return bean;
}

// Die Datei des Backups schreiben und lesen – nur innen für createBackup und für die Prüfungen (schnittstelle.json, Teil pruefungen)
// Backup-Datei: ‚Ω Backup <App> JJJJ.MM.TT hh.mm.json‘, mit Zeitpunkt und Gerät (für den Abgleich, R-9.2).
function backupFileOf(app, data) {
  return { name: `Ω Backup ${app} ${dateformatter.string(Date.now(), 'fileTime')}.json`, type: 'json',
    content: JSON.stringify({ ...data, savedAt: Date.now(), savedOn: deviceName() }, null, 2) };
}
// Backup-Datei lesen und prüfen; Ergebnis { data, savedAt, savedOn } – Fehler mit verständlichem Grund.
async function readBackup(file, list) {
  let data;
  try { data = JSON.parse(await file.text()); } catch (e) { throw new Error('Die Datei ist kein Backup (kein lesbarer Inhalt).'); }
  if (!data || !Array.isArray(data[list]) || data[list].some(e => !e || typeof e !== 'object')) throw new Error('Die Datei ist kein Backup dieser App.');
  const savedAt = data.savedAt || file.lastModified, savedOn = data.savedOn;
  delete data.savedAt; delete data.savedOn;
  return { data, savedAt, savedOn };
}

/* ---------- AD-Bean recentlydeleted: Zuletzt gelöscht (seit 4.71.0, RLB-126, R-7.10, R-4.12, R-1.13) ---------- */

// Seit 4.71.0 (RLB-126, Muster AppDesign arbeit/RLB-126, Wortlaut freigegeben RLB-126/J-10): Löschen eines Eintrags der zentralen Liste verschiebt ihn
// ohne Abfrage nach ‚Zuletzt gelöscht‘ (R-4.12 Ausnahme, HIG ‚Alerts‘: rückgängig zu machen); dort bleibt er mit ganzem Inhalt `days` Kalendertage
// (Standard 30, je App), danach fällt er beim Start, beim Tageswechsel und beim Lesen weg. Vorbild Apple *Recently Deleted* (Notizen, Fotos, Dateien).
// Daten je Eintrag { id, item, at, on } (ganzer Inhalt, Zeitpunkt, Gerät) im Feld `field` der Daten der App – so kommt ‚Zuletzt gelöscht‘ mit
// Löschdatum ins Backup; der Abgleich (createSync mit recentlyDeleted) gilt auf beiden Geräten. Endgültig löschen vermerkt `purged` am Eintrag in
// data.deleted (createSync), damit es auch auf dem anderen Gerät wegfällt; Wiederherstellen nimmt den Eintrag aus data.deleted (zählt als Änderung).
// Oberfläche (R-7.10): letzte Kachel der Liste mit Papierkorb und Anzahl (entryHtml, nur wenn nicht leer) · Liste mit Kopf ‹, Titel, Anzahl, Hinweis zur
// Frist, zuletzt gelöschte oben, je Kachel ‚Gelöscht am … · noch N Tage‘ (listHtml) · Hinweis über der Vorschau mit ‚Wiederherstellen‘ (noticeHtml) ·
// Kontextmenü und Wischen ‚Wiederherstellen‘ · ‚Endgültig löschen‘ (rot, einzige Abfrage; actions). Die Kacheln tragen data-id – die App bindet
// Antippen, langes Drücken und Wischen wie bei ihren eigenen Kacheln; ‹, Kachel und ‚Wiederherstellen‘ bindet die Bean selbst.
// Schnittstelle (R-1.13, Liste der AD-Beans in Designrichtlinie 15) – die App nutzt nur diese Namen, kein CSS der Bean:
//   createRecentlydeleted(root, { data, list, field, days, nouns, label, detail, question }) – root: Liste (z. B. die Seitenleiste)
//   r.items (nur lesen, zuletzt gelöscht oben, ohne Abgelaufenes) · r.remove(item) · r.restore(id) · r.purge(id) · r.purgeAll() · r.daysLeft(id)
//   r.entryHtml() · r.listHtml({ current, end }) · r.noticeHtml(id) · r.actions(row)
//   r.on('change' | 'restore' | 'purge' | 'open' | 'close', fn) → abmelden; restore meldet { id, item, origin: 'notice' | 'menu' }
// CSS nur unter .ad-recentlydeleted… (Kachel, Anzahl, Hinweis zur Frist, Zeile, Hinweis über der Vorschau).
function createRecentlydeleted(root, { data, list, field = 'recentlyDeleted', days = 30, nouns = null, label = x => x.title || '',
  detail = () => '', question = null } = {}) {
  nouns ||= ['Eintrag', 'Einträge', 'Dieser Eintrag'];   // Einzahl, Mehrzahl, ‚Dieser …‘ (Hinweis über der Vorschau)
  const hoerer = { change: new Set(), restore: new Set(), purge: new Set(), open: new Set(), close: new Set() };
  const melde = (name, info) => hoerer[name].forEach(fn => { try { fn(info); } catch (e) { console.error(e); } });
  const store = () => { const d = data?.(); if (!d) return null; if (!Array.isArray(d[field])) d[field] = []; return d; };
  // Restzeit in ganzen Kalendertagen (auch über die Zeitumstellung): am Tag des Löschens `days`, danach je Tag einer weniger, bei 0 endgültig weg
  const left = at => recentlyDeletedLeft(at, days);
  recentlyDeletedDays.set(field, days);   // APD-152: Frist für den Hinweis im Abgleichbericht (createSync)
  const countText = n => `${n} ${n === 1 ? nouns[0] : nouns[1]}`;
  const leftText = n => n === 1 ? 'noch 1 Tag' : `noch ${n} Tage`;
  const inDays = n => n === 1 ? 'in 1 Tag' : `in ${n} Tagen`;
  // Abgelaufenes fällt weg; true, wenn etwas wegfiel
  function expire() {
    const d = store(); if (!d) return false;
    const vorher = d[field].length;
    d[field] = d[field].filter(x => x && typeof x.id === 'string' && x.item && Number.isFinite(x.at) && left(x.at) > 0);
    return d[field].length !== vorher;
  }
  const find = id => (store()?.[field] || []).find(x => x.id === id);
  const sorted = () => { expire(); return [...(store()?.[field] || [])].sort((a, b) => b.at - a.at); };
  const bean = {
    get items() { return sorted(); },
    daysLeft(id) { const x = find(id); return x ? Math.max(0, left(x.at)) : 0; },
    // verschiebt item aus der Liste der App nach ‚Zuletzt gelöscht‘ (ohne Abfrage); den Eintrag in data.deleted schreibt createSync beim Speichern
    remove(item) {
      const d = store(); if (!d || !item) return;
      d[list] = (d[list] || []).filter(e => e.id !== item.id);
      d[field] = [{ id: item.id, item: structuredClone(item), at: Date.now(), on: deviceName() }, ...d[field].filter(x => x.id !== item.id)];
      expire();
      liveregion.announce(`‚${label(item)}‘ nach ‚Zuletzt gelöscht‘ verschoben`);
      melde('change');
    },
    restore(id, origin = 'menu') {
      const d = store(), x = find(id); if (!d || !x) return;
      d[field] = d[field].filter(y => y.id !== id);
      d.deleted = (d.deleted || []).filter(y => y.id !== id);
      d[list] = [...(d[list] || []).filter(e => e.id !== id), x.item];
      liveregion.announce(`‚${label(x.item)}‘ wiederhergestellt`);
      melde('change'); melde('restore', { id, item: x.item, origin });
    },
    purge(id) {
      const d = store(); if (!d || !find(id)) return;
      d[field] = d[field].filter(y => y.id !== id);
      const t = (d.deleted || []).find(y => y.id === id); if (t) t.purged = true;
      melde('change'); melde('purge', { id });
    },
    purgeAll() {
      const d = store(); if (!d || !d[field].length) return;
      for (const x of d[field]) { const t = (d.deleted || []).find(y => y.id === x.id); if (t) t.purged = true; }
      const ids = d[field].map(x => x.id); d[field] = [];
      melde('change'); ids.forEach(id => melde('purge', { id }));
    },
    entryHtml() {
      const n = sorted().length; if (!n) return '';
      return `<button type="button" class="side-row ad-recentlydeleted-entry"><span class="ad-recentlydeleted-icon">${ic('trash')}</span><span class="t"><b>Zuletzt gelöscht</b></span><span class="ad-recentlydeleted-count">${n}</span>${ic('chevron-right')}</button>`;
    },
    // Der Hinweis zur Frist steht in der Liste und rollt mit (große Schrift, iPhone quer: sonst lägen die Kacheln hinter der Backup-Kachel, R-6.3)
    listHtml({ current = null, end = '' } = {}) {
      const items = sorted();
      return `<div class="side-head"><button type="button" class="round ad-recentlydeleted-back" aria-label="${esc(nouns[1])}">${ic('chevron-left')}</button>
      <div class="ttl"><h2>Zuletzt gelöscht</h2><small>${countText(items.length)}</small></div>${end}</div>
    <div class="side-list"><p class="ad-recentlydeleted-note">Gelöschte ${esc(nouns[1])} bleiben hier ${days} Tage. Danach werden sie endgültig gelöscht.</p>${items.map(x => `<button type="button" class="side-row${x.id === current ? ' current' : ''}" data-id="${esc(x.id)}"><span class="t"><b>${esc(label(x.item))}</b>${detail(x.item) ? `<small>${detail(x.item)}</small>` : ''}<small class="chg ad-recentlydeleted-left">Gelöscht am ${dateformatter.string(x.at, 'date')} · ${leftText(left(x.at))}</small></span>${ic('chevron-right')}</button>`).join('')}</div>`;
    },
    noticeHtml(id) {
      const x = find(id); if (!x) return '';
      // seit 5.19.0 (APD-149 Stufe 5): Hinweisleiste der AD-Bean notice; ‚Wiederherstellen‘ bindet der Hörer am Dokument (unten) über data-restore
      const leiste = document.createElement('div');
      leiste.className = 'ad-recentlydeleted-notice'; leiste.dataset.restore = id;
      createNotice(leiste, { style: 'bar', icon: 'trash', message: `<b>${esc(nouns[2])} ist gelöscht.</b><br>Gelöscht am ${dateformatter.string(x.at, 'date')} – wird ${inDays(Math.max(1, left(x.at)))} endgültig gelöscht.`,
        buttons: [{ label: 'Wiederherstellen', icon: 'rotate-ccw' }] });
      return leiste.outerHTML;
    },
    // Einträge für Kontextmenü und Wischen (wie in einem Menü, mit shortTitle; act bekommt { sourceView } von swipeactions)
    actions(row) {
      const id = row?.dataset?.id, x = find(id); if (!x) return [];
      return [
        { icon: 'rotate-ccw', label: 'Wiederherstellen', shortTitle: 'Wiederherstellen', act: () => bean.restore(id, 'menu') },
        'sep',
        { icon: 'trash', label: 'Endgültig löschen', shortTitle: 'Löschen', red: true, act: async w => {
          // seit 5.0.0 (APD-149/E-1, APD-154/T-3, R-8.1, R-3.3): hat die App die Liste seit dem langen Drücken neu aufgebaut (z. B. Drehen mit offenem Menü),
          // ist row ein altes Element – die Kachel wird über data-id neu gesucht (wiederFinden). Bis 4.71.1 hielt die Bean das alte Element: die
          // Sprechblase stand mittig, die Kachel blieb danach blau und gehalten, und die App hielt beim nächsten Drehen sie im Bild statt der Kachel
          // des offenen Menüs (Reiselogbuch sideMenuRow).
          // seit 5.14.0 (APD-149/J-10): die Kachel tönt der Stapel als Quelle der Sprechblase (bis 5.13.0 zusätzlich hold hier)
          const kachel = wiederFinden(row) || row;
          const frage = question ? question(x.item) : `‚${esc(label(x.item))}‘ endgültig löschen? Das kann nicht rückgängig gemacht werden.`;
          const yes = await presentation.present('popover', { message: frage, buttons: [{ label: 'Endgültig löschen', cls: 'danger', value: true }, { label: 'Abbrechen', value: false }] },
            { sourceItem: w?.sourceView || kachel }).result;
          if (yes === true) bean.purge(id);
        } },
      ];
    },
    on(name, fn) { const h = hoerer[name]; if (!h || typeof fn !== 'function') return () => {}; h.add(fn); return () => { h.delete(fn); }; },
  };
  if (!(root instanceof Element)) { console.error('recentlydeleted: root fehlt'); return bean; }
  root.dataset.adBean = 'recentlydeleted';
  document.addEventListener('click', e => {
    const b = e.target.closest?.('.ad-recentlydeleted-entry, .ad-recentlydeleted-back, .ad-recentlydeleted-notice .ad-notice-buttons button'); if (!b) return;
    const leiste = b.closest('.ad-recentlydeleted-notice');
    if (leiste) bean.restore(leiste.dataset.restore, 'notice');
    else melde(b.classList.contains('ad-recentlydeleted-entry') ? 'open' : 'close');
  });
  if (expire()) setTimeout(() => melde('change'));
  onDayChange(() => { if (expire()) melde('change'); });
  return bean;
}

/* ---------- Dialoge ---------- */

// Seit 5.14.0 (APD-149/J-10): das Fenster liegt auf dem Stapel der Seite (AD-Bean presentation, Art sheet), der Stapel tönt seine Quelle, solange es offen ist.
// openDialogInner zeichnet das Fenster (der Stapel ruft es); x, Escape und Ziehen fragen über den Stapel (wireSheet, shouldDismiss).
// Der Dialog bleibt offen und bekommt nur neuen Inhalt; so kommt kein verspätetes Schließ-Ereignis an.
function openDialogInner(html, wide = false) {
  if (typeof onDialogOpen === 'function') onDialogOpen(); // App-Haken, z. B. automatisches Speichern beenden
  dlg.classList.toggle('wide', wide);
  dlg.onclose = null;
  sheetDirty = null;
  dlg.innerHTML = html;
  fensterName(dlg);
  dlgFest = 0;
  dlg.returnValue = '';
  const neu = !dlg.open;
  if (neu) dlgVorher = document.activeElement;   // R-1.8 (APD-112): Rückgabe des Fokus, wenn keine Schaltfläche gemerkt ist
  if (neu) showModalQuiet(dlg);
  placeDialogs();
  if (neu) showSheet();   // R-4.6 (seit 4.32.0, APD-72; seit 5.0.0 auf iPad und iPhone gleich, APD-151): das Fenster gleitet von unten herein
  dlg.querySelector('.dlg-body')?.scrollTo(0, 0);
  sourcehighlight.refresh(document);
  segmentedcontrol.refresh(dlg);
  growAll();
  requestAnimationFrame(growAll);
}

// R-1.8 (seit 4.35.0, V2): Fenster heißen wie ihr Titel (aria-labelledby), die graue Zusatzzeile ist die Beschreibung.
function fensterName(d) {
  const h = d.querySelector('.dlg-head h3'), s = d.querySelector('.dlg-head .sub');
  if (h) { h.id ||= d.id + 'Titel'; d.setAttribute('aria-labelledby', h.id); } else d.removeAttribute('aria-labelledby');
  if (s) { s.id ||= d.id + 'Zusatz'; d.setAttribute('aria-describedby', s.id); } else d.removeAttribute('aria-describedby');
}

// Kopfzeile der Fenster: rundes x links, Titel (mit grauer Zusatzzeile) in der Mitte,
// rechts weitere Schaltflächen und das runde Häkchen (grau, bis etwas geändert wurde).
function dlgHead(title, { sub = '', right = '', check = true } = {}) {
  return `<div class="dlg-head">
      <div class="hl"><button type="button" class="round" id="dlgX" aria-label="${check ? 'Abbrechen' : 'Schließen'}">${ic('x')}</button></div>
      <div class="mid"><h3>${title}</h3><span class="sub" id="dlgSub">${sub}</span></div>
      <div class="hr">${right}${check ? `<button class="round" value="ok" id="dlgOk" aria-label="Fertig">${ic('check')}</button>` : ''}</div>
    </div>`;
}

// Häkchen blau, sobald etwas geändert wurde; Textfelder wachsen mit.
function refreshOk() {
  // seit 5.23.0 (APD-139): in der geführten Erfassung ist ‚Weiter‘ die eine blaue Hauptaktion (R-3.3), das Häkchen bleibt dort weiß
  dlg.querySelector('#dlgOk')?.classList.toggle('primary', Boolean(sheetDirty?.()) && !dlg.querySelector('.ad-guidedform-on'));
  growAll();
  placeDialogs();
}
scrollview[SCROLLVIEW_PART].listenButtons();   // Kapsel und Schnellroll-Griff: Hörer an dieser Stelle der Reihe

// AD-Bean field: Eingabetaste, Großbuchstabe und Leerzeichen hören hier – nach der Tastenliste der Menüs (sie verbraucht die Eingabetaste zuerst) und vor refreshOk
// (das Mitwachsen misst sonst den Text vor dem Großbuchstaben)
field[FIELD_LISTEN]();
dlg.addEventListener('input', refreshOk);
dlg.addEventListener('change', refreshOk);
dlg.addEventListener('click', () => setTimeout(refreshOk));
// Escape wirkt wie das x.
dlg.addEventListener('cancel', e => { e.preventDefault(); dlg.querySelector('#dlgX')?.click(); });
// R-4.7 (seit 4.35.0, K5): ⌘. wie Esc – in Fenster und Meldung (auch aus einem Feld); Tab und Umschalt+Tab bleiben im obersten
// Fenster (mit Umlauf)
document.addEventListener('keydown', e => {
  if (e.defaultPrevented || tastenStapel.length) return;
  const d = msg.open ? msg : dlg.open ? dlg : null;
  if (!d) return;
  if (e.metaKey && e.key === '.') { verbrauchen(e); if (d === msg) msg.querySelector('[data-x]')?.click(); else if (dlg.querySelector('#dlgX')) dlg.querySelector('#dlgX').click(); else dlg.close('cancel'); return; }
  if (e.key !== 'Tab') return;
  const z = [...d.querySelectorAll(FOKUSBAR)].filter(x => x.getClientRects().length && !x.closest('[inert]') && x.tabIndex >= 0);
  if (!z.length) return;
  const i = z.indexOf(document.activeElement), j = i < 0 ? (e.shiftKey ? z.length - 1 : 0) : i + (e.shiftKey ? -1 : 1);
  if (i < 0 || j < 0 || j >= z.length) { e.preventDefault(); focus(z[(j + z.length) % z.length]); }
});
msg.addEventListener('close', unlockPage);
// seit 5.15.0 (APD-149/J-13): Quelle eines Fensters des Stapels als Selektor (sourceItem) – nach dem Schließen hervorheben (R-7.3)
let sheetRevealSel = '';
dlg.addEventListener('close', () => {
  dlgFest = 0;
  unlockPage();
  if (dlg.open) return;
  const sel = sourcehighlight.sourceItem || sheetRevealSel;
  sourcehighlight.sourceItem = ''; sheetRevealSel = '';
  // R-7.3: nach dem Neuaufbau durch die App die oberste Zeile zurück an ihren Platz, die Zeile aus dem Fenster kurz hervorheben
  // (seit 4.23.2 rollt nichts mehr – auch nach ‹ › nicht)
  requestAnimationFrame(() => { holdAlign(); if (sel) revealRow(sel); });
  // R-1.8 (seit 4.50.1, APD-112; 4.50.0 nur bei der Schaltfläche eines leeren Zustands, APD-30/L-3): danach liegt der Fokus wieder auf der Schaltfläche bzw.
  // der Zeile, die das Fenster öffnete, ohne Rollen
  const vorher = dlgVorher; dlgVorher = null;
  requestAnimationFrame(() => requestAnimationFrame(() => { if (!dlg.open) fokusNachFenster(sel, vorher); }));
});
msg.addEventListener('close', () => { const vorher = msgVorher; msgVorher = null;
  requestAnimationFrame(() => requestAnimationFrame(() => { if (!msg.open) fokusNachFenster('', vorher); })); });

// R-7.3 (seit 4.18.0, APD-13): Zeile bzw. Kasten, aus dem ein Fenster kam, nach dem Schließen kurz hervorheben.
// Seit 4.23.2 rollt dafür nichts mehr (vorher: nach ‹ › bis die zuletzt gezeigte Zeile sichtbar war) – die Liste steht wie beim Öffnen.
// Seit 4.24.0 (APD-23): REVEAL_HOLD voll blau, dann in REVEAL_FADE ausblenden (vorher 1 s ausblenden);
// ‚Bewegung reduzieren‘: REVEAL_HOLD voll blau, dann ohne Ausblenden weg.
// Schaltflächen sind keine Zeilen und werden nicht hervorgehoben.
const REVEAL_HOLD = 2000, REVEAL_FADE = 1000;
let revealing = null;
function endReveal() { revealing?.cancel(); revealing = null; }
function revealRow(sel) {
  endReveal();
  const el = document.querySelector(sel);
  if (!el || !el.matches(KEEP_SEL) || !el.getClientRects().length) return;
  if (!el.animate) return;
  const from = getComputedStyle(document.documentElement).getPropertyValue('--sel-bg').trim(), to = getComputedStyle(el).backgroundColor;
  const still = bewegungRuhig();
  revealing = still
    ? el.animate([{ backgroundColor: from }, { backgroundColor: from }], { duration: REVEAL_HOLD })
    : el.animate([{ backgroundColor: from }, { backgroundColor: from, offset: REVEAL_HOLD / (REVEAL_HOLD + REVEAL_FADE), easing: 'ease-in' }, { backgroundColor: to }],
      { duration: REVEAL_HOLD + REVEAL_FADE });
}

/* ---------- AD-Bean segmentedcontrol: Auswahl-Kapsel und Wischzeile (seit 5.13.0, APD-135 Schritt 4, R-5.4, R-1.13) ---------- */

// Auswahl-Kapsel (R-5.4, 15.12): Schaltflächen in einer Kapsel; ist sie zu schmal, lässt sich der Inhalt wischen, ein Verlauf am Rand zeigt, wo es
// weitergeht. Seit 4.33.0 (APD-75) steht im freien Rand dazu ein kleiner Pfeil (nur Anzeige, aria-hidden) – nur, solange es auf seiner Seite weitergeht;
// Rollen, Drehen und andere Größenänderungen stellen beides neu. Wischzeile (seit 4.40.0, APD-86): eine Zeile Text, die seitlich wischt (z. B. Reisemittel
// im Kopf am iPhone) – Verlauf und Pfeile wie in der Kapsel, ohne Kapsel-Form; die App stellt beide nach dem Aufbau der Seite (refresh).
// Seit 5.13.0 (APD-135 Schritt 4, Wortlaut arbeit/APD-135 0045 Schritt 4 Wortlaut Beans.md, Testfall-Liste APD-135/T-38 bis T-41): AD-Bean segmentedcontrol,
// ersetzt AD.capHtml, AD.scrollRowHtml und AD.mountCap; Klassen englisch (.cap → .ad-segmentedcontrol, .weiter → .ad-segmentedcontrol-row, .scroll →
// .ad-segmentedcontrol-scroll, .pf mit .l/.r → .ad-segmentedcontrol-arrow mit .leading/.trailing, Verlauf .fl/.fr → .fade-leading/.fade-trailing, Pfeil
// sichtbar .an → .visible). Vorbild (Zusammenarbeit 1): Apple HIG ‚Segmented controls‘ – Apples Kapsel wischt nicht, unsere schon (Tapback-Leiste); die
// Wischzeile ist eine Form derselben Bean (row: true), weil beide genau einen Mechanismus teilen.
// Schnittstelle (R-1.13, Liste der AD-Beans in Designrichtlinie 15) – die App nutzt nur diese Namen:
//   createSegmentedcontrol(root) – ui.js legt die eine Bean der Seite an (AD.segmentedcontrol); root: Ort, den refresh() ohne Angabe durchsucht (document.body)
//   s.html(buttons, { id, row }) – Kapsel mit den Schaltflächen (HTML); id an der Rollfläche; row: true = Wischzeile ohne Kapsel-Form
//   s.refresh(root) – Verlauf und Pfeile für neue Kapseln und Zeilen in root, nach dem Aufbau (ein Fenster stellt ui.js selbst)
//   s.control(element, { attribute, selection, allowsMultipleSelection }) – seit 5.26.0 (APD-200): die Schaltflächen in element sind eine Auswahl (R-3.3, aria-pressed). Jede nennt
//     ihren Wert in data-<attribute> ('value'); selection: die gewählten Werte; allowsMultipleSelection (ein; aus = genau einer). Ergebnis c: c.selection (lesen und setzen; in der
//     Reihenfolge der Schaltflächen, Werte ohne Schaltfläche bleiben am Ende erhalten, z. B. aus einer neueren Version) · c.on('change', ({ value, selected }) => …) → abmelden
function createSegmentedcontrol(root) {
  const fertig = new WeakMap();   // Rollfläche → Verlauf und Pfeile neu bestimmen
  return {
    html(buttons, { id = '', row = false } = {}) {
      return `<div class="${row ? 'ad-segmentedcontrol-row' : 'ad-segmentedcontrol'}"><div class="ad-segmentedcontrol-scroll" ${id ? `id="${id}"` : ''}>${buttons}</div>`
        + `${ic('chevron-left', 'ad-segmentedcontrol-arrow leading')}${ic('chevron-right', 'ad-segmentedcontrol-arrow trailing')}</div>`;
    },
    refresh(el = root) {
      el.querySelectorAll(':is(.ad-segmentedcontrol, .ad-segmentedcontrol-row) > .ad-segmentedcontrol-scroll').forEach(strip => {
        // seit 5.24.0: schon eingerichtet – setHtml behält die Rollfläche, setzt aber ihre Klassen zurück (beim Suchen fehlten Verlauf und Pfeil)
        if (fertig.has(strip)) return fertig.get(strip)();
        const box = strip.parentElement;
        box.dataset.adBean = 'segmentedcontrol';
        const fade = () => {
          const l = strip.scrollLeft > 2, r = strip.scrollLeft + strip.clientWidth < strip.scrollWidth - 2;
          strip.classList.toggle('fade-leading', l);
          strip.classList.toggle('fade-trailing', r);
          box.querySelector(':scope > .ad-segmentedcontrol-arrow.leading')?.classList.toggle('visible', l);
          box.querySelector(':scope > .ad-segmentedcontrol-arrow.trailing')?.classList.toggle('visible', r);
        };
        fertig.set(strip, fade);
        strip.addEventListener('scroll', fade, { passive: true });
        new ResizeObserver(fade).observe(strip);
        requestAnimationFrame(fade);
      });
    },
    control(element, { attribute = 'value', selection = [], allowsMultipleSelection = true } = {}) {
      const listeners = new Set(), chosen = new Set(selection), buttons = [...(element?.querySelectorAll(`button[data-${attribute}]`) || [])], valueOf = b => b.dataset[attribute];
      const draw = () => buttons.forEach(b => b.setAttribute('aria-pressed', chosen.has(valueOf(b))));
      if (!buttons.length) console.error(`segmentedcontrol: keine Schaltfläche mit data-${attribute}`);
      buttons.forEach(b => b.addEventListener('click', () => {
        const value = valueOf(b), selected = !allowsMultipleSelection || !chosen.has(value);
        if (!allowsMultipleSelection) { if (chosen.has(value)) return; chosen.clear(); }
        if (selected) chosen.add(value); else chosen.delete(value);
        draw(); listeners.forEach(fn => { try { fn({ value, selected }); } catch (e) { console.error(e); } });
      }));
      draw();
      return {
        get selection() { const known = buttons.map(valueOf); return [...known.filter(v => chosen.has(v)), ...[...chosen].filter(v => !known.includes(v))]; },
        set selection(v) { chosen.clear(); [v].flat().forEach(x => chosen.add(x)); draw(); },
        on(name, fn) { if (name !== 'change' || typeof fn !== 'function') return () => {}; listeners.add(fn); return () => { listeners.delete(fn); }; },
      };
    },
  };
}
const segmentedcontrol = createSegmentedcontrol(document.body);

/* ---------- iPhone ---------- */

// Wie Apple: auf dem iPhone (hoch und quer) und in sehr schmalen Fenstern gilt die kompakte Ansicht –
// eine Seite nach der anderen; Fenster stehen wie am iPad in der Mitte (R-4.6, seit 5.0.0, APD-151 – 4.32.0 bis 4.71.1 als Blatt). <html> bekommt dann die Klasse 'phone'.
// Die App fragt isPhone() und baut ihre Seiten danach; bei einem Wechsel ruft ihr resize-Handler render().
// Seit 4.28.1 (APD-36): die Höhe ohne Tastatur zählt (APD-36/S-3: verschiebt Safari den sichtbaren Bereich, wird innerHeight kleiner – das
// iPad galt mit offener Tastatur als iPhone, das Fenster sprang an den linken Rand).
// Seit 4.45.0 (APD-97): dieselbe Grenze für den Inhalt (z. B. am iPad hoch neben der Seitenleiste) – wechselt sie, baut splitview neu auf. Seit 5.24.0 (RLB-141, R-6.6)
// hat der Inhalt in jeder Breite denselben Aufbau, darum steht compactWidth nicht mehr in der Schnittstelle.
const SCHMAL = 700;
const isPhone = () => innerWidth < SCHMAL || seitenHoehe() < 500;
const compactWidth = el => !!el && el.clientWidth < SCHMAL;
// Seit 4.9.0: Name des Geräts für ‚geändert am … · iPad‘ und den Abgleich (iPadOS meldet sich als Mac mit Touch).
function deviceName() {
  const ua = navigator.userAgent;
  if (/iPhone/.test(ua)) return 'iPhone';
  if (/iPad/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)) return 'iPad';
  return isPhone() ? 'iPhone' : 'iPad';
}
function applyLayout() { document.documentElement.classList.toggle('phone', isPhone()); }
applyLayout();
// Schalter (seit 4.29.0, APD-63 C4, 15.15): kennt der Browser den eingebauten Schalter (Safari ab 17.4, <input type="checkbox" switch>),
// zeichnet Safari ihn selbst – gleitet, ziehbar, Haptik, VoiceOver ‚Schalter‘, Aussehen der iOS-Version; sonst unser Schalter (design.css)
document.documentElement.classList.toggle('natsw', 'switch' in HTMLInputElement.prototype);
window.addEventListener('resize', applyLayout);

// Großer Titel (iPhone): sobald er unter die Leiste geschoben ist, steht er klein in der Leiste (.ad-navigationbar.titled).
// Die Leiste bekommt beim Scrollen eine Haarlinie. updateBar() ruft die AD-Bean navigationbar nach jedem Aufbau (refresh) – bis 5.17.0 die App selbst.
window.visualViewport?.addEventListener('resize', () => untenMessen());   // B7: auch wenn sich die sicheren Ränder ändern
function updateBar() {
  const bar = document.querySelector('.ad-navigationbar');
  if (!bar) return;
  bar.classList.toggle('line', scrollview.y > 4);
  untenMessen();
  const big = document.querySelector('.ltitle');
  // Ohne großen Titel steht der Titel immer in der Leiste.
  if (isPhone()) bar.classList.toggle('titled', !big || big.getBoundingClientRect().bottom < bar.getBoundingClientRect().bottom);
  updateFab();
}
onRoll(updateBar);
window.addEventListener('resize', updateBar);
// B7 (seit 4.37.0, APD-43 Teil 2): der Platz unter der Liste kommt aus der gemessenen Höhe dessen, was unten fest darüber liegt –
// Kapsel Nach oben/Ans Ende bzw. untere Leiste (iPhone) und Backup-Kachel der Seitenleiste; sie wachsen mit der Textgröße (L1), der
// letzte Eintrag bleibt erreichbar (R-7.1). Ohne Messung gelten die Werte von früher (design.css).
function untenMessen() {
  const r = document.documentElement, bb = document.querySelector('.bbar');
  const fb = parseFloat(getComputedStyle(r).getPropertyValue('--fb')) || 1;
  const unten = r.classList.contains('phone')
    ? Math.max((bb?.querySelector('.bnote') ? 150 : 120) * fb, bb ? bb.offsetHeight + 30 : 0)
    : 100 * fb;   // die volle Kapsel (2 × 44 × --fb + 12) – nicht die gerade sichtbaren Pfeile, sonst wandert das Ende beim Rollen
  r.style.setProperty('--unten-h', Math.round(unten) + 'px');
  const fuss = document.querySelector('#side .side-foot');
  if (!fuss) return;
  // ein neu aufgebauter Fuß meldet sich selbst, sobald er Größe bekommt (Seitenleiste eingeblendet, Kachel neu, Textgröße)
  if (!untenBeobachtet.has(fuss)) { untenBeobachtet.add(fuss); untenRO?.observe(fuss); }
  if (fuss.querySelector('.bhint') && fuss.offsetHeight > 0) document.querySelector('#side')?.style.setProperty('--fuss-h', Math.round(fuss.offsetHeight) + 'px');
}
const untenBeobachtet = new WeakSet(), untenRO = window.ResizeObserver ? new ResizeObserver(() => requestAnimationFrame(untenMessen)) : null;

scrollview[SCROLLVIEW_PART].listenTurn();   // oberster Eintrag und Textgröße: Hörer nach denen der Kopfzeile

// R-2.1: Die Leiste (mit oder ohne Suchzeile) bewegt sich beim Wischen keinen Millimeter.
// Bei offener Tastatur würde iOS beim Wischen den sichtbaren Bereich verschieben; die Leiste müsste ihm
// hinterherlaufen und zittert. Deshalb schließt das erste Wischen nur die Tastatur – die Seite bewegt sich
// bei diesem Wischen nicht (seit 4.8.1; 4.8.0 ließ die Seite dabei schon scrollen). Das nächste Wischen scrollt.
document.addEventListener('touchmove', e => {
  const a = document.activeElement;
  if (!a?.matches?.('.ad-searchfield-input') || e.target.closest?.('.ad-searchfield-box, dialog')) return;
  if (e.cancelable) e.preventDefault();
  a.blur();
}, { passive: false });

/* ---------- AD-Bean splitview: Spalten, Navigation und Gesten (seit 5.18.0, APD-149 Stufe 3 Teil 2, R-1.13; Gesten seit 4.30.0, APD-61 Teil 1, R-7.5) ---------- */

// Wie iOS 26 (Variante ‚Überall‘, Nutzer 22.10.2026): Im iPhone-Aufbau schiebt sich der Inhalt beim Öffnen von rechts über die
// Startliste, die Liste weicht ein Drittel nach links und dunkelt leicht ab; zurück umgekehrt – mit der Zurück-Schaltfläche oder durch
// Wischen nach rechts von überall im Inhalt; die Seite folgt dem Finger. Am iPad (quer und hoch) holt Wischen nach rechts von überall
// im Inhalt die ausgeblendete Seitenleiste herein, der Inhalt rückt mit; aus blendet sie nur panel-left (genauso als Bewegung). Fertig nach halber Breite oder schnellem
// Wischen (über 0,3 px/ms in den letzten 100 ms), sonst federt die Seite zurück. ‚Bewegung reduzieren‘: Überblenden statt Schieben.
// Vorrang (APD-38/T-35) an dieser einen Stelle: senkrecht rollt der Browser (touch-action pan-y), Bereiche mit eigenem waagrechtem Rollen,
// Felder, Schaltflächen, Kapseln, Kapsel ‚Nach oben / Ans Ende‘ und Schnellroll-Griff behalten ihre Geste; entschieden wird nach 10 px –
// deutlich waagrecht (1,2 × so weit wie senkrecht) in der richtigen Richtung, sonst nichts; wer erst hält (langes Drücken), wischt
// nicht. Kein Wischen bei offenem Fenster, Menü oder offener Sprechblase. Drehen bricht ein Ziehen ab (Zustand wie vorher, R-8.1),
// eine laufende Bewegung springt an ihr Ziel. Je Bild nur transform und opacity (APD-59), die Bewegung als Web-Animation.
// Spalten seit 5.18.0 (Vorbild UISplitViewController): #side ist die Liste (primary: iPad Seitenleiste, iPhone Startliste), #app der Inhalt (secondary). Die Bean
// kennt den Zustand – was am iPhone zu sehen ist, ob die Seitenleiste am iPad da ist, ob schon ein Eintrag geöffnet wurde (bis 5.17.0 drei Merker in jeder
// App) –, baut beide Spalten beim Wechsel von Aufbau, Textgröße (AX1) und Breite des Inhalts (700 px) neu auf und setzt die Breite der Seitenleiste.
// Schnittstelle (R-1.13, Liste der AD-Beans in Designrichtlinie 15) – die App nutzt nur diese Namen:
//   createSplitview({ primary, secondary, hasDetail, scrollanchor }) – ein Exemplar je Seite, danach AD.splitview; primary() zeichnet die Liste in #side,
//   secondary() den Inhalt in #app; hasDetail() – ein Eintrag ist offen; scrollanchor – AD-Bean der Liste, damit sie beim Neuaufbau stehen bleibt
//   b.isCollapsed (iPhone-Aufbau) · b.topColumn ('primary' oder 'secondary', iPhone-Aufbau) · b.displayMode ('twoBesideSecondary' oder 'secondaryOnly') ·
//   b.opened (seit dem Neuladen wurde ein Eintrag geöffnet, R-7.2) · b.primaryColumnWidth (px)
//   b.render({ primary, secondary, keepWidth }) – neu aufbauen, ohne Angabe beide; keepWidth: true hält die Breite der Hauptliste, solange eine Unterliste
//   (z. B. ‚Zuletzt gelöscht‘) zu sehen ist (APD-156), false misst wieder, ohne Angabe bleibt es, wie es ist
//   b.show('secondary', change, { animated }) – Eintrag öffnen; change ändert den Zustand der App und baut neu auf (ohne change baut die Bean auf); am iPhone
//   schiebt er sich herein (animated: false – ohne Bewegung) · b.show('primary') – iPhone zurück zur Startliste, iPad Seitenleiste ein · b.hide('primary') ·
//   b.toggle() · b.on('willShow' | 'willHide', { column }) – nur bei einem wirklichen Wechsel, nicht beim abgebrochenen Wischen · b.on('collapse', { isCollapsed })
const NAV_ENTSCHEID = 10, NAV_WAAGRECHT = 1.2, NAV_TEMPO = 0.3, NAV_HALTEN = 500, NAV_DUNKEL = 0.1, NAV_EDGE = 24;
const NAV_EIGEN = 'input, textarea, select, [contenteditable], .ad-segmentedcontrol, .ad-scrollview-buttons, .ad-scrollview-fastscroll, .ad-searchfield-box, [data-eigene-geste], button:not(.side-row)';
const navSchleier = document.createElement('div');
navSchleier.className = 'nav-schleier';
document.body.append(navSchleier);
let navApp = null, navZug = null, navLauf = null;
const navSperre = highlight.clickLock();   // seit 4.50.0 (APD-108) statt navKlickWeg; seit 5.12.0 Sperre der AD-Bean highlight
// seit 4.30.1 (APD-67): die Entscheidungen der Gestenstelle stehen in der Messung (15.21) – ‚nav kandidat‘, ‚nav verworfen‘, ‚nav aktiv‘,
// ‚nav fertig‘, ‚nav zurück gefedert‘, ‚nav abgebrochen‘ mit Weg (Anteil der Breite) und Tempo (px/ms)
const navMess = t => { if (measurement?.an) messEreignis('nav ' + t); };
// touch-action: pan-y nur, wo gewischt werden kann (Seite mit AD-Bean splitview) – sonst bleibt alles wie bisher
function navKlassen() {
  document.documentElement.classList.toggle('wischt', !!navApp);
}
const navTeile = art => art === 'phone'
  ? [document.getElementById('app'), document.querySelector('.ad-scrollview-buttons'), document.getElementById('side'), navSchleier].filter(Boolean)
  : [document.getElementById('side'), document.getElementById('app'), document.querySelector('.ad-scrollview-buttons')].filter(Boolean);
// Lage aller Ebenen zum Anteil p: iPhone 0 = Startliste, 1 = Inhalt; iPad 0 = Seitenleiste weg, 1 = Seitenleiste da.
// Seit 4.31.0 (APD-68, Variante B ‚Mitschieben‘): am iPad (art ‚fest‘) rückt der Inhalt mit – bei p = 1 steht er dort, wo er neben der
// festen Seitenleiste beginnt (ihr rechter Rand + 4 px = w − 6), und behält bis zum Einrasten seine volle Breite (html.nav-fest).
function navBild(art, el, p, w) {
  const ruhig = bewegungRuhig();
  if (art === 'phone') {
    if (el.id === 'side') return { transform: ruhig ? 'none' : `translate3d(${Math.round(-0.3 * w * p)}px,0,0)`, opacity: 1 };
    if (el === navSchleier) return { transform: 'none', opacity: ruhig ? 0 : NAV_DUNKEL * p };
    return ruhig ? { transform: 'none', opacity: p } : { transform: `translate3d(${Math.round((1 - p) * w)}px,0,0)`, opacity: 1 };
  }
  if (el.id === 'side') return ruhig ? { transform: 'none', opacity: p } : { transform: `translate3d(${Math.round((p - 1) * w)}px,0,0)`, opacity: 1 };
  return { transform: ruhig ? 'none' : `translate3d(${Math.round(p * (w - 6))}px,0,0)`, opacity: 1 };
}
const navBreite = art => art === 'phone' ? innerWidth : (document.getElementById('side')?.getBoundingClientRect().right || 360) + 10;
function navSetze(art, p, w) {
  for (const el of navTeile(art)) { const b = navBild(art, el, p, w); el.style.transform = b.transform; el.style.opacity = b.opacity; }
}
function navAnfang(art) {
  navSofort();
  const H = document.documentElement;
  H.classList.add(...art === 'phone' ? ['nav-schiebt'] : ['nav-seite', 'nav-fest']);
  return navBreite(art);
}
function navAufraeumen() {
  for (const el of navTeile('phone')) {
    el.getAnimations?.().forEach(a => { if (a.id === 'nav') a.cancel(); });
    el.style.transform = ''; el.style.opacity = '';
  }
  document.documentElement.classList.remove('nav-schiebt', 'nav-seite', 'nav-fest', 'nav-zieht', 'nav-faehrt');
}
// Bewegung von p = von nach p = nach (Web-Animation, damit die Prüfungen auf ihr Ende warten); fertig() danach.
function navFahre(art, von, nach, w, fertig) {
  const H = document.documentElement;
  H.classList.remove('nav-zieht');
  const ende = () => { navLauf = null; fertig?.(); navAufraeumen(); updateFab(); };
  if (von === nach) return ende();
  H.classList.add('nav-faehrt');
  // R-1.12 (seit 4.57.0, APD-127/B-3, B-4): hinein bzw. ein (nach > von) mit der Feder, zurück bzw. aus ease-in-out; nach einer Geste der Rest
  // anteilig, mindestens 0,15 s (bis 4.56.0 beides 0,35 s mit cubic-bezier(.2,.8,.2,1))
  const auf = nach > von, dauer = bewegungRuhig() ? 200 : Math.max(GLEIT_MIN_MS, (auf ? GLEIT_AUF_MS : GLEIT_ZU_MS) * Math.abs(nach - von));
  const anims = navTeile(art).map(el => {
    const a = el.animate([navBild(art, el, von, w), navBild(art, el, nach, w)], { duration: dauer, easing: bewegungRuhig() ? 'cubic-bezier(.2,.8,.2,1)' : auf ? GLEIT_FEDER : GLEIT_ZU, fill: 'forwards' });
    a.id = 'nav';
    return a;
  });
  navLauf = { ende, anims };
  anims[0].onfinish = () => { if (navLauf?.anims === anims) ende(); };
}
// laufende Bewegung sofort an ihr Ziel (neue Bewegung, Drehen)
function navSofort() { if (navLauf) navLauf.ende(); }
// Öffnen aus der Startliste (iPhone-Aufbau): change() baut den Inhalt auf, er schiebt sich über die Liste
function navPush(change) {
  dismissPresented();   // APD-149/J-7 (S-17): zuerst ist der Stapel leer, dann wechselt die Ebene
  navSofort();
  change();
  if (!navApp || !isPhone() || !navApp.back.shown()) return;
  focus(document.querySelector('#app .ad-navigationbar'));   // R-1.8 (seit 4.35.0, V12): VoiceOver beginnt mit dem Seitentitel, ohne Rollen
  const w = navAnfang('phone');
  navApp.back.below(true);
  navSetze('phone', 0, w);
  navFahre('phone', 0, 1, w, () => navApp.back.below(false));
}
// Zurück-Schaltfläche (iPhone-Aufbau): bei offener Tastatur erst sie schließen (APD-36), dann schiebt sich der Inhalt hinaus
function navPop() {
  dismissPresented();   // APD-149/J-7 (S-17): wie navPush
  const z = navApp?.back;
  if (!z || !isPhone() || !z.shown()) return;
  if (kbOffen()) document.activeElement?.blur?.();
  nachTastatur(() => {
    if (!z.shown()) return;
    const w = navAnfang('phone');
    z.below(true);
    navSetze('phone', 1, w);
    navFahre('phone', 1, 0, w, () => { z.go(); navZurueckFokus(); });
  });
}
// R-1.8 (seit 4.35.0, V12): zurück in der Startliste liegt der Fokus auf der blauen Zeile, sonst auf ihrem Titel – ohne Rollen
function navZurueckFokus() {
  focus(document.querySelector('#side .current')) || focus(document.querySelector('#side .side-head h2, #side .pnav-head, .pnav-head'));
}
// panel-left am iPad: die Seitenleiste gleitet herein bzw. hinaus; ohne an schaltet sie um
function navSidebar(an) {
  const s = navApp?.sidebar;
  if (!s || isPhone()) return;
  an ??= !s.shown();
  if (an !== s.shown()) navFest(an);
}
// Seit 4.31.0 (APD-68): am iPad gleitet die feste Seitenleiste herein und der Inhalt rückt mit; am Ende rastet sie ein – der Inhalt wird
// schmaler, der oberste Eintrag bleibt (keepPlace, R-8.1). Hinaus: erst wird der Inhalt wieder ganz breit (unter der Seitenleiste,
// oberster Eintrag bleibt), dann gleiten beide nach links.
function navEinrasten() { scrollview.keepPlace(() => { navAufraeumen(); navApp.sidebar.refresh(); }); }
function navFest(an) {
  const s = navApp.sidebar;
  s.announce(an);
  if (an) { navAnfang('fest'); s.show(true); const w = navBreite('fest'); navSetze('fest', 0, w); navFahre('fest', 0, 1, w, navEinrasten); return; }
  let w;
  scrollview.keepPlace(() => { w = navAnfang('fest'); navSetze('fest', 1, w); });
  navFahre('fest', 1, 0, w, () => scrollview.keepPlace(() => { navAufraeumen(); s.show(false); s.refresh(); }));
}
// Hat das Element (oder ein Vorfahr bis zur Seite) einen eigenen waagrechten Rollbereich, gehört ihm das Wischen.
function navEigenesRollen(t, bis) {
  for (let e = t; e && e !== bis && e !== document.body; e = e.parentElement) {
    if (e.scrollWidth > e.clientWidth + 1 && /auto|scroll/.test(getComputedStyle(e).overflowX)) return true;
  }
  return false;
}
// Seit 5.18.0 (APD-155, Nutzer 22.12.2026): beginnt der Finger in den 24 px am linken Rand (NAV_EDGE), gilt das Zurückwischen bzw. am iPad das Hereinholen der
// Seitenleiste auch über seitlich rollendem Inhalt (z. B. der Vorschau eines gelöschten Reiselogbuchs); weiter innen rollt der Inhalt. edge: dieser Fall
function navCandidate(e) {
  if (!navApp || e.button > 0 || !e.isPrimary || navLauf) return null;
  const t = e.target;
  if (!(t instanceof Element) || dlg.open || msg.open || document.querySelector('.menu, .pop, .layer') || t.closest(NAV_EIGEN)) return null;
  if (swipeFaengt(t)) return null;   // seit 4.60.0 (APD-30, R-7.8): auf einer wischbaren Kachel gehört das Wischen den Wischaktionen
  const app = document.getElementById('app');
  if (!app?.contains(t)) return null;
  const scrolls = navEigenesRollen(t, app), edge = scrolls && e.clientX <= NAV_EDGE;
  if (scrolls && !edge) return null;
  if (isPhone()) return navApp.back.shown() ? { art: 'phone', richtung: 1, von: 1, nach: 0, edge } : null;
  // seit 4.31.0 (APD-68): am iPad nur herein – ausblenden nur mit panel-left (die Kacheln bleiben frei für Wischaktionen, APD-38/T-10)
  return navApp.sidebar.shown() ? null : { art: 'fest', richtung: 1, von: 0, nach: 1, edge };
}
// Wischen tippt nie an: ein Zeiger, der sich zwischen Drücken und Loslassen mehr als 10 px bewegt hat, löst kein Antippen aus (am Gerät
// erkennt iOS so kein Tippen; mit Maus und Zeichenstift schon) – außer in Feldern (Text markieren). Seit 4.50.0 (APD-108/W-B) zählt der größte
// Weg seit dem Aufsetzen (38 px weg und zurück auf 6 px ist ein Wischen), die Sperre gilt bis zum Loslassen plus 400 ms (navSperre).
let navStart = null;
window.addEventListener('pointerdown', e => {
  if (!e.isPrimary) return;
  navSperre.release();
  navStart = { x: e.clientX, y: e.clientY, id: e.pointerId, feld: !!e.target.closest?.('input, textarea, select, [contenteditable]') };
}, true);
const navWeit = (a, e) => !!a && a.id === e.pointerId && !a.feld && !e.target.closest?.('input, textarea, select, [contenteditable]')
  && Math.hypot(e.clientX - a.x, e.clientY - a.y) > NAV_ENTSCHEID;
window.addEventListener('pointermove', e => { if (navWeit(navStart, e)) navSperre.begin(); }, true);
['pointerup', 'pointercancel'].forEach(t => window.addEventListener(t, e => {
  const a = navStart;
  if (!a || a.id !== e.pointerId) return;
  navStart = null;
  if (t === 'pointerup' && navWeit(a, e)) navSperre.begin();
  navSperre.end();
}, true));
window.addEventListener('pointerdown', e => {
  const k = navCandidate(e);
  navZug = k && { ...k, x0: e.clientX, y0: e.clientY, t0: e.timeStamp, id: e.pointerId, aktiv: false, spur: [[e.timeStamp, e.clientX]],
    breite: innerWidth, hoehe: innerHeight };
  if (navApp) navMess(k ? `kandidat ${k.art}` : `kein kandidat${e.target.closest?.(NAV_EIGEN) ? ' eigen' : ''}`);
}, true);
function navAktiv(z, e) {
  z.aktiv = true;
  navSperre.begin();
  navMess(`aktiv ${z.art} ${Math.round(e.clientX - z.x0)} ${Math.round(e.clientY - z.y0)}`);
  if (kbOffen()) document.activeElement?.blur?.();   // APD-68/F-16: die Tastatur schließt, zurück geht es danach
  scrollview.stop();                                         // APD-68/F-10: ein weiches Rollen endet, das Wischen gilt
  try { e.target.setPointerCapture?.(e.pointerId); } catch {}
  z.w = navAnfang(z.art);
  if (z.art === 'phone') navApp.back.below(true);
  else { navApp.sidebar.show(true); z.w = navBreite('fest'); }
  document.documentElement.classList.add('nav-zieht');
  navSetze(z.art, z.von, z.w);
}
window.addEventListener('pointermove', e => {
  const z = navZug;
  if (!z || e.pointerId !== z.id) return;
  const dx = e.clientX - z.x0, dy = e.clientY - z.y0;
  if (!z.aktiv) {
    if (Math.abs(dx) < NAV_ENTSCHEID && Math.abs(dy) < NAV_ENTSCHEID) return;
    const waagrecht = Math.abs(dx) > Math.abs(dy) * NAV_WAAGRECHT && Math.sign(dx) === z.richtung;
    if (!waagrecht || e.timeStamp - z.t0 > NAV_HALTEN || document.querySelector('.menu, .pop, .layer') || dlg.open) {
      navMess(`verworfen ${!waagrecht ? 'richtung' : e.timeStamp - z.t0 > NAV_HALTEN ? 'gehalten' : 'offen'} ${Math.round(dx)} ${Math.round(dy)}`);
      navZug = null; return;
    }
    navAktiv(z, e);
  }
  if (e.cancelable) e.preventDefault();
  z.spur.push([e.timeStamp, e.clientX]); if (z.spur.length > 8) z.spur.shift();
  z.p = Math.max(0, Math.min(1, z.von + (z.nach - z.von) * Math.abs(dx) / z.w));
  navSetze(z.art, z.p, z.w);
}, { capture: true, passive: false });
function navLoslassen(e, abbruch) {
  const z = navZug;
  if (!z || e.pointerId !== z.id) return;
  navZug = null;
  if (!z.aktiv) { if (abbruch) navMess('abgebrochen vor der entscheidung'); return; }
  navSperre.end();
  const spur = z.spur.filter(([t]) => t >= e.timeStamp - 100);
  const tempo = spur.length > 1 && spur.at(-1)[0] > spur[0][0] ? (spur.at(-1)[1] - spur[0][1]) / (spur.at(-1)[0] - spur[0][0]) * z.richtung : 0;
  const weg = Math.abs((z.p ?? z.von) - z.von);
  const geschafft = !abbruch && (weg > 0.5 || (tempo > NAV_TEMPO && weg > 0.05));
  const p = z.p ?? z.von;
  navMess(`${abbruch ? 'abgebrochen' : geschafft ? 'fertig' : 'zurück gefedert'} weg ${weg.toFixed(2)} tempo ${tempo.toFixed(2)}`);
  if (z.art === 'phone') {
    if (geschafft) navFahre('phone', p, 0, z.w, () => { navApp.back.go(); navZurueckFokus(); });
    else navFahre('phone', p, 1, z.w, () => navApp.back.below(false));
  } else {
    if (geschafft) navApp.sidebar.announce(true);
    navFahre('fest', p, geschafft ? 1 : 0, z.w, geschafft ? navEinrasten : () => navApp.sidebar.show(false));
  }
}
// APD-67 (Messung P-65): wo der Browser senkrecht rollen darf, beginnt Safari ab 10 px senkrechter Abweichung zu rollen und nimmt der
// Seite den Finger (pointercancel) – auch mitten im Zurückwischen. Ist die Geste entschieden, verhindert touchmove das; nur touchmove
// hält Safari auf (nicht pointermove). Vorher bleibt alles frei – senkrecht rollt der Browser wie bisher.
// Am Rand über seitlich rollendem Inhalt (edge, APD-155) reicht das nicht: Der Browser rollt ihn schon vor den 10 px und nimmt den Finger. Dort hält das erste
// touchmove, das nach rechts geht, ihn auf; senkrecht und nach links rollt er wie bisher.
window.addEventListener('touchmove', e => {
  const z = navZug, f = e.touches?.[0];
  if (z?.edge && !z.aktiv && !z.held && f) z.held = f.clientX - z.x0 > Math.abs(f.clientY - z.y0);
  if ((z?.aktiv || z?.held) && e.cancelable) e.preventDefault();
}, { capture: true, passive: false });
window.addEventListener('pointerup', e => navLoslassen(e, false), true);
window.addEventListener('pointercancel', e => navLoslassen(e, true), true);
// Nach einer Wischgeste kein Antippen dessen, worauf sie begann
window.addEventListener('click', e => { if (navSperre.take()) { e.preventDefault(); e.stopPropagation(); } }, true);
// APD-67/F-14 (R-8.1): Drehen bricht ein Ziehen ab – Zustand wie vor dem Ziehen; eine laufende Bewegung springt an ihr Ziel
window.addEventListener('resize', () => {
  const z = navZug;
  if (z?.aktiv && keepTurnedFrom(z.breite, z.hoehe)) {   // seit 5.10.0 (APD-142/W-3): dieselbe Erkennung wie keepTurned
    navZug = null;
    navMess('abgebrochen drehen');
    // das Loslassen danach tippt nichts an: navSperre bleibt bis zum Loslassen (navAktiv), dann noch 400 ms (APD-108/W-12)
    if (z.art === 'phone') navApp.back.below(false);
    else navApp.sidebar.show(false);
    navAufraeumen();
  }
  navSofort();
});

function createSplitview({ primary, secondary, hasDetail = () => true, scrollanchor = null } = {}) {
  if (splitview) { console.error('splitview: es gibt schon ein Exemplar (ein Exemplar je Seite, AD.splitview)'); return splitview; }
  if (typeof primary !== 'function' || typeof secondary !== 'function') console.error('splitview: primary und secondary fehlen');
  const side = document.getElementById('side'), app = document.getElementById('app');
  const listeners = { willShow: new Set(), willHide: new Set(), collapse: new Set() };
  const emit = (name, data) => { for (const fn of [...listeners[name]]) { try { fn(data); } catch (e) { console.error(e); } } };
  // Zustand: top und opened für den iPhone-Aufbau (auch gemerkt, wenn das Fenster breit ist), open für die Seitenleiste am iPad – quer und hoch derselbe, nur
  // Tippen und Wischen ändern ihn, nie das Drehen (R-8.1). Neu geladen beginnt der iPhone-Aufbau in der Startliste (R-7.2)
  let top = isPhone() ? 'primary' : 'secondary', opened = !isPhone(), open = true;
  let width = 0, keep = false;   // APD-156: gemessene Breite der Hauptliste; keep – eine Unterliste ist zu sehen
  const large = () => document.documentElement.classList.contains('ts-ax');
  let layout = { phone: isPhone(), large: large(), compact: false };
  // --side-w (Beginn des Inhalts neben der Seitenleiste) setzt nur die Bean; gemessen wird die Hauptliste
  function measure() {
    if (side.hidden) return;
    document.documentElement.style.setProperty('--side-w', side.offsetWidth + 'px');
    if (!isPhone() && !keep) width = side.getBoundingClientRect().width;
  }
  // Liste zeichnen; under: am iPhone unter dem Inhalt (Zurück, Zurückwischen), der Zustand bleibt
  function drawPrimary(under = false) {
    const phone = isPhone(), shown = phone ? under || bean.topColumn === 'primary' : open;
    side.hidden = !shown;
    side.classList.toggle('page', phone && shown);
    document.body.classList.toggle('docked', shown && !phone);
    if (!shown) return;
    side.style.width = keep && width && !phone ? width + 'px' : '';   // Mindest- und Höchstwert aus design.css gelten weiter
    primary();
    measure();
    scrollanchor?.restore();
  }
  function drawSecondary() {
    if (isPhone() && bean.topColumn === 'primary') { app.innerHTML = ''; updateFab(); }
    else secondary();
    layout = { phone: isPhone(), large: large(), compact: compactWidth(app) };
  }
  // zurück in die Startliste (iPhone-Aufbau), am Ende der Bewegung
  function goPrimary(change) {
    if (bean.topColumn === 'secondary') {
      emit('willHide', { column: 'secondary' }); emit('willShow', { column: 'primary' });
      scrollview.to(0);
    }
    top = 'primary';
    if (change) change(); else bean.render();
  }
  const bean = {
    get isCollapsed() { return isPhone(); },
    get topColumn() { return top === 'secondary' && hasDetail() ? 'secondary' : 'primary'; },
    get displayMode() { return open ? 'twoBesideSecondary' : 'secondaryOnly'; },
    get opened() { return opened; },
    get primaryColumnWidth() { return side.hidden ? width : side.getBoundingClientRect().width; },
    render({ primary: first, secondary: second, keepWidth } = {}) {
      if (keepWidth !== undefined) keep = !!keepWidth;
      const both = !first && !second;
      if (both || first) drawPrimary();
      if (both || second) drawSecondary();
    },
    show(column, change, { animated = true } = {}) {
      if (column === 'primary') {
        if (!isPhone()) { change?.(); navSidebar(true); }
        else if (animated && !change && navApp.back.shown()) navPop();
        else goPrimary(change);
        return;
      }
      const go = () => {
        if (isPhone() && bean.topColumn === 'primary') { emit('willHide', { column: 'primary' }); emit('willShow', { column: 'secondary' }); }
        top = 'secondary'; opened = true;
        if (change) change(); else bean.render();
      };
      if (animated) navPush(() => { if (isPhone()) scrollview.to(0); go(); }); else go();
    },
    hide(column) { if (column === 'primary') navSidebar(false); },
    toggle() { navSidebar(); },
    on(name, fn) { const l = listeners[name]; if (!l || typeof fn !== 'function') return () => {}; l.add(fn); return () => { l.delete(fn); }; },
  };
  splitview = bean;
  navSchleier.dataset.adBean = 'splitview';
  navApp = {
    back: { shown: () => isPhone() && bean.topColumn === 'secondary', go: () => goPrimary(),
      below: an => { if (an) drawPrimary(true); else if (isPhone() && bean.topColumn === 'secondary') { side.hidden = true; side.classList.remove('page'); } } },
    sidebar: { shown: () => open, show: an => { open = an; drawPrimary(); }, refresh: () => bean.render(),
      announce: an => emit(an ? 'willShow' : 'willHide', { column: 'primary' }) },
  };
  navKlassen();
  // Drehen, Fenstergröße, Textgröße: neu aufbauen, wenn sich Aufbau, Textgröße über AX1 oder die Grenze von 700 px ändert, sonst nur messen.
  // Der Hörer läuft nach denen von ui.js (oberster Eintrag gemerkt, R-8.1); die Liste bleibt stehen (hold der AD-Bean scrollanchor)
  const check = () => {
    // R-8.1: ist ein Menü oder eine Abfrage aus der Seitenleiste offen, bleibt sie in jedem Fall sichtbar
    if (document.querySelector('#side .on') && document.querySelector('.menu, .pop')) open = true;
    const phone = isPhone(), changed = phone !== layout.phone;
    if (!changed && large() === layout.large && (phone || compactWidth(app) === layout.compact)) return measure();
    if (changed) emit('collapse', { isCollapsed: phone });
    if (scrollanchor) scrollanchor.hold(() => bean.render()); else bean.render();
  };
  window.addEventListener('resize', check);
  // Safari gibt festen Elementen beim Drehen am iPad ihre neue Größe erst nach resize (RLB-130) – im resize zählt dann noch die alte Breite des Inhalts, und
  // nichts wurde neu aufgebaut. Darum noch einmal, sobald der Inhalt seine neue Breite hat, solange gedreht wird; nicht während die Seitenleiste fährt,
  // sie baut am Ende selbst neu auf (seit 5.19.0, P-147/7)
  // erst nach dem resize der neuen Größe, nie in der Lücke davor (APD-133)
  // danach der oberste Eintrag noch einmal: das letzte restoreTop des Drehens kann schon vorbei sein (seit 5.20.0, APD-193)
  const late = () => { if (keepTurnReported() && !navZug && !navLauf) { check(); restoreTurn(); } };
  if (window.ResizeObserver) new ResizeObserver(() => requestAnimationFrame(late)).observe(app);   // im nächsten Bild: check ändert selbst die Breite
  return bean;
}
let splitview = null;   // das Exemplar der Seite (AD.splitview)
/* ---------- AD-Bean swipeactions: Wischaktionen (seit 4.60.0, APD-30, APD-136, R-7.8, R-1.13) ---------- */

// Wie Notizen und Mail (iOS 26, Muster arbeit/APD-30 Wischaktionen Muster.html, Variante D ‚Kapsel mit Wort‘; Testfall-Liste arbeit/APD-30
// Wischaktionen Testfall-Liste.md D-1 bis D-11, W-1 bis W-80): Wischen nach links auf einer Kachel zeigt rechts neben ihr die Aktionen ihres
// Kontextmenüs als Kapseln 66 × 44 (wachsen mit der Textgröße, seit 4.60.1) mit Symbol und dem Wort darunter – gleiche Reihenfolge, die zerstörende
// rot und ganz außen, ein Abstand für alles: 11 pt (Kachel–Kapsel, zwischen den Kapseln, rechts außen; seit 4.60.2, P-108). Die Kachel folgt dem Finger,
// bleibt ab halber Aktionsbreite offen (bei zwei Aktionen 165 px), sonst federt sie zurück. Wie Notizen (gemessen 18.11.2026): jede Kapsel steht an ihrem
// Platz und wächst aus ihrer Mitte – ab dem Weg, an dem die Kachel die halbe Kapsel freigibt, bis auch der Abstand dahinter frei ist; zurück genau umgekehrt.
// Kein Durchwischen (P-108/Q-2): darüber hinaus folgt die Kachel nur mit Widerstand (höchstens 60 px), die Kapseln rücken anteilig mit und wachsen bis
// 6 %, Loslassen federt auf ‚offen‘. Gelöscht wird über die Kapsel – sie fragt mit der Sprechblase, die aus ihr wächst; die Kachel bleibt bis zur
// Entscheidung offen. Höchstens eine Kachel ist offen; sie schließt bei
// Tippen auf die Kachel oder daneben in der Liste (das Tippen löst sonst nichts aus; Schaltflächen außerhalb der Liste – auch Schaltflächen im Kopf
// der Liste wie panel-left, plus und Mehr – wirken sofort und schließen sie dabei, APD-30/V-12, W-42), Rollen, Wischen an einer anderen Kachel,
// Neuaufbau der Liste (die Bean hört an der Liste mit), Drehen und Esc; das Ausblenden der Seitenleiste meldet die App mit close(). Entschieden wird wie in R-7.5 (nach
// NAV_ENTSCHEID, deutlich waagrecht NAV_WAAGRECHT – sonst rollt die Liste); eine geschlossene Kachel bewegt sich nicht nach rechts; kein Wischen
// nach langem Drücken (NAV_HALTEN), bei offenem Fenster, Menü oder offener Sprechblase und an Kacheln ohne Aktionen. Geschlossen sind die Kapseln
// nicht im Dokument (VoiceOver und Tastatur erreichen die Aktionen über das Kontextmenü, D-7), offen sind sie Schaltflächen mit dem Namen der
// Aktion. ‚Bewegung reduzieren‘ (D-8): die Kachel folgt dem Finger, die Kapseln stehen an ihrem Platz in voller Größe und blenden an denselben Stellen
// nur ein und aus (kein Wachsen, kein Mitrücken); je Bild nur transform und opacity. Textgröße (D-9): das Wort wächst mit, die offene Breite so weit, dass kein Wort abgeschnitten wird (sonst bricht es um).
// Schnittstelle (R-1.13, Liste der AD-Beans in Designrichtlinie 15) – die App nutzt nur diese Namen, kein CSS der Bean; englisch nach Vorbild seit
// 4.67.0 (APD-136, Zusammenarbeit 1: Apple UISwipeActionsConfiguration ‚rows‘, ‚actions‘, UIContextualAction ‚sourceView‘, ‚destructive‘; Web
// ‚disconnect()‘, Ereignis ‚toggle‘ mit ‚newState‘):
//   const w = createSwipeactions(list, { rows: '[data-id]', actions: row => Einträge })   – einmal je Liste
//   Einträge wie in einem Menü: { icon, label, shortTitle, red, act } ('sep' wird übergangen; leere Liste = Kachel nicht wischbar); shortTitle = Wort
//   unter der Kapsel, label = Name für VoiceOver. act({ sourceView: Kapsel }) – gibt act ein Promise zurück, bleibt die Kachel bis dahin offen.
//   w.openRow (offene Kachel oder null) · w.metrics (Maße bei Textgröße ‚groß‘ und Schwellen, nur lesen) · w.close() · w.disconnect() ·
//   w.on('toggle', ({ row, newState: 'open' | 'closed' }) => …) → abmelden
// Messmodus (15.21): ‚wisch kandidat‘, ‚wisch verworfen dx dy‘, ‚wisch offen|zurück gefedert|abgebrochen weg W‘ (Weg in px).
let swipeZieht = false;                 // eine Kachel folgt gerade dem Finger – langes Drücken löst dann nicht aus (AD-Bean longpress)
const swipeBeans = new Set();           // angemeldete Listen – die Gestenstelle (navCandidate) überlässt ihnen das Wischen auf ihren Kacheln
const swipeFaengt = t => [...swipeBeans].some(f => f(t));
const SWIPE_BEDIENBAR = 'button, a[href], input, select, textarea, label, summary, [contenteditable], [role=button], [role=link], [role=menuitem], [role=switch]';
const schleierFrei = new WeakMap();     // Kapsel → () => Rechteck der offenen Kachel samt Kapseln (bleibt beim Grau der Sprechblase frei, choosePopInner)
function createSwipeactions(list, { rows, actions } = {}) {
  const liste = list, kacheln = rows, aktionen = actions;   // innere Namen bleiben (Zusammenarbeit 1: umbenannt wird nur die Schnittstelle)
  const masse = Object.freeze({ buttonWidth: 66, buttonHeight: 44, gap: 11, margin: 11, openAt: 0.5, overshootMax: 60, overshootGrow: 0.06,
    decideAfter: NAV_ENTSCHEID, horizontal: NAV_WAAGRECHT });
  const hoerer = { toggle: new Set() };
  let offen = null;
  const bean = { metrics: masse, get openRow() { return offen; }, close() {}, disconnect() {},
    on(name, fn) { const h = hoerer[name]; if (!h || typeof fn !== 'function') return () => {}; h.add(fn); return () => { h.delete(fn); }; } };
  // Pflichtangaben (APD-136/W-75): ohne sie meldet die Bean den Fehler und tut nichts – die Liste bleibt bedienbar wie ohne Wischaktionen
  const fehlt = was => { console.error(`swipeactions: ${was} fehlt`); return bean; };
  if (!(liste instanceof Element)) return fehlt('list');
  if (!kacheln || typeof kacheln !== 'string') return fehlt('rows');
  if (typeof aktionen !== 'function') return fehlt('actions');
  const melde = (newState, row) => hoerer.toggle.forEach(fn => { try { fn({ row, newState }); } catch (e) { console.error(e); } });
  const wm = t => { if (measurement?.an) messEreignis('wisch ' + t); };
  const kachelVon = t => { const k = t instanceof Element ? t.closest(kacheln) : null; return k && k !== liste && liste.contains(k) ? k : null; };
  const eintraegeVon = k => {
    let alle;
    try { alle = aktionen(k) || []; } catch (e) { console.error(e); return []; }
    const e = alle.filter(x => x && typeof x === 'object' && typeof x.act === 'function' && !x.submenu && !('schalter' in x));
    const ohne = e.find(x => !x.shortTitle);
    if (ohne) { console.error(`swipeactions: shortTitle für ‚${ohne.label || '?'}‘ fehlt`); return []; }
    return e;
  };
  const gesperrt = () => dlg.open || msg.open || !!document.querySelector('.menu, .pop, .layer');
  // ‚daneben in der Liste‘ (APD-30/V-12): andere Kachel oder Fläche ohne Bedienelement in der Liste – schließt nur; alles außerhalb der Liste und jedes
  // Bedienelement in ihr, das keine Kachel ist (Kopf, Suchzeile, Backup-Kachel), wirkt sofort
  const nurSchliessen = (t, k) => !!k || (t instanceof Element && liste.contains(t) && !t.closest(SWIPE_BEDIENBAR));
  const eigene = new WeakSet();   // Bausteine der Bean in der Liste (zählen nicht als Neuaufbau)
  let ui = null, z = null, warten = false;
  const sperre = highlight.clickLock();   // das schließende Tippen löst sonst nichts aus (D-3)

  // Aufbau: die Kapseln liegen neben der Kachel (nie darin, W-64) in einem Kasten so groß wie die Kachel, hinter ihr; die Kachel rückt nach links.
  function aufbauen(k, e) {
    abbauen();
    const traeger = k.parentElement;
    traeger.classList.add('ad-swipeactions-host');
    k.classList.add('ad-swipeactions-row');
    const box = document.createElement('div');
    box.className = 'ad-swipeactions-actions';
    box.inert = true;   // erst offen erreichbar (D-7)
    box.innerHTML = e.map((x, i) =>
      `<div class="ad-swipeactions-action" data-i="${i}"><button type="button" class="ad-swipeactions-button${x.red ? ' destructive' : ''}" aria-label="${esc(x.label || x.shortTitle)}">${
        x.icon ? ic(x.icon) : ''}</button><span class="ad-swipeactions-title" aria-hidden="true">${esc(x.shortTitle)}</span></div>`).join('');
    eigene.add(box);
    k.after(box);
    const u = { k, e, box, traeger, r: 0,
      ein: [...box.querySelectorAll('.ad-swipeactions-action')].map((el, i) => ({ x: e[i], el, kapsel: el.firstElementChild, wort: el.lastElementChild })) };
    u.ein.forEach((d, i) => { d.kapsel.onclick = () => ausloesen(u, i); });
    messen(u);
    ui = u;
    return u;
  }
  // Maße aus der Kachel und den Wörtern (D-9): je Aktion so breit wie die Kapsel bzw. das Wort; passt es nicht, bricht das Wort um
  function messen(u) {
    const { k, box } = u, bw = k.offsetWidth, bh = k.offsetHeight, n = u.ein.length;
    const K = Math.max(masse.buttonWidth, u.ein[0]?.kapsel.offsetWidth || 0);   // Kapselbreite wächst mit der Textgröße (--fb, F-4)
    const f = K / masse.buttonWidth, A = Math.round(masse.gap * f), R = Math.round(masse.margin * f);   // Abstände wachsen mit (P-108, M-9)
    Object.assign(box.style, { left: k.offsetLeft + 'px', top: k.offsetTop + 'px', width: bw + 'px', height: bh + 'px' });
    const platz = Math.max(K, Math.floor((bw - 60 - 2 * R - (n - 1) * A) / n));   // von der Kachel bleibt etwas sichtbar (W-1, W-54)
    let x = R;
    u.ein.forEach(d => {
      d.wort.classList.remove('wrap'); d.el.style.width = '';
      const soll = Math.max(K, Math.ceil(d.wort.scrollWidth) + 4);
      d.w = Math.min(soll, Math.max(K, platz));
      d.wort.classList.toggle('wrap', soll > d.w);
      d.el.style.width = d.w + 'px';
      d.xl = x; x += d.w + A;
    });
    u.breite = x - A + R; u.bw = bw; u.A = A;
    let von = R;   // von außen: ab welchem Weg die Kapsel erscheint (W-81)
    for (let i = n - 1; i >= 0; i--) { u.ein[i].von = von; von += u.ein[i].w + A; }
    u.ein.forEach(d => { d.left = bw - u.breite + d.xl; d.el.style.left = d.left + 'px'; d.el.style.top = Math.max(0, Math.round((bh - d.el.offsetHeight) / 2)) + 'px'; });
  }
  // P-109 (seit 4.60.3, wie Notizen gemessen – Wortlaut arbeit/0130 P-109 Wortlaut.md P-109/V-1, V-2; W-100 bis W-102): die Kachel gleitet mit der
  // Feder aus Notizen (ω = 12,6/s, Antwortzeit 0,5 s, unabhängig vom Weg). Jede Kapsel hat ihre eigene Zeit: Ziel ‚da‘, sobald die Kachel sie ganz
  // freigibt (r ≥ d.von + d.w), dann wächst sie aus ihrer Mitte in 0,25 s (ease-out) und ist nach 0,1 s ganz deckend; Ziel ‚weg‘, sobald die Kachel
  // sie erreicht, beim Schließen durch Tippen daneben bzw. auf eine andere Kachel für alle zugleich (u.alleAus) – sie vergeht in 0,23 s. Über die
  // offene Breite hinaus rücken die Kapseln anteilig mit und wachsen bis 6 % (P-108). ‚Bewegung reduzieren‘ (D-8): die Kachel steht sofort, die
  // Kapseln an ihrem Platz in voller Größe, nur die Deckkraft zu denselben Zeitpunkten. Ein Bild je requestAnimationFrame (nur transform und
  // opacity); eine Uhr-Animation an der Aktionsfläche hält document.getAnimations() bis zum letzten Bild ‚laufend‘ (die Prüfungen warten darauf).
  const SW_OMEGA = 12.6, SW_FEDER_MS = 750, SW_EIN_MS = 250, SW_DECK_MS = 100, SW_AUS_MS = 230;
  const swFeder = t => 1 - (1 + SW_OMEGA * t) * Math.exp(-SW_OMEGA * t), swEnde = swFeder(SW_FEDER_MS / 1000);
  const kanal = (d, k, ziel, ms, kurve, now) => { const c = d[k] ??= { v: 0, ziel: 0, v0: 0, t0: now };
    if (ziel !== c.ziel) { c.ziel = ziel; c.v0 = c.v; c.t0 = now; }
    if (c.v !== ziel) { const t = Math.min(1, (now - c.t0) / ms); c.v = t >= 1 ? ziel : c.v0 + (ziel - c.v0) * kurve(t); }
    return c.v; };
  const linear = t => t, easeOut = t => 1 - (1 - t) * (1 - t);
  function male(u, now) {
    const ruhig = bewegungRuhig(), ueber = Math.max(0, u.r - u.breite);
    let laeuft = false;
    u.k.style.transform = u.r ? `translate3d(${-Math.round(u.r)}px,0,0)` : '';
    u.ein.forEach(d => {
      const ziel = !u.alleAus && u.r >= d.von + d.w - 0.5 ? 1 : 0;
      const g = ruhig ? 1 : kanal(d, 'g', ziel, ziel ? SW_EIN_MS : SW_AUS_MS, ziel ? easeOut : linear, now);
      const o = kanal(d, 'o', ziel, ziel ? SW_DECK_MS : SW_AUS_MS, linear, now);
      if (d.o.v !== ziel || (!ruhig && d.g.v !== ziel)) laeuft = true;
      const dx = ruhig ? 0 : -ueber * (d.von + d.w) / u.breite, s = ruhig ? 1 : g * (1 + Math.min(masse.overshootGrow, ueber * masse.overshootGrow / 30));
      d.el.style.transform = `translate3d(${dx.toFixed(1)}px,0,0) scale(${Math.max(0.001, s).toFixed(3)})`;
      d.el.style.opacity = String(+o.toFixed(3));
    });
    return laeuft;
  }
  let takt = 0, uhr = null;
  function uhrAus() { if (takt) cancelAnimationFrame(takt); takt = 0; if (uhr) { uhr.cancel(); uhr = null; } }
  // die Zeit immer aus performance.now() – der Zeitstempel von requestAnimationFrame kann davon abweichen (z. B. mit fester Uhr in den Prüfungen)
  function tick() {
    const now = performance.now();
    takt = 0;
    const u = ui; if (!u) return uhrAus();
    let weiter = false;
    const f = u.fahrt;
    if (f) { const ms = now - f.t0; if (ms >= SW_FEDER_MS) { u.r = f.nach; u.fahrt = null; } else { u.r = f.von + (f.nach - f.von) * Math.max(0, swFeder(ms / 1000)) / swEnde; weiter = true; } }
    if (male(u, now)) weiter = true;
    if (weiter) { takt = requestAnimationFrame(tick); return; }
    uhrAus();
    const fertig = u.fertig; u.fertig = null; fertig?.();
  }
  function anstossen(u) {
    if (!uhr && u.box.animate) { uhr = u.box.animate([{ opacity: 1 }, { opacity: 1 }], { duration: 60000 }); uhr.id = 'swipeactions'; }
    if (!takt) takt = requestAnimationFrame(tick);
  }
  // Finger: die Kachel steht genau unter dem Finger, die Kapseln laufen mit ihrer Zeit weiter
  function setze(u, r) { u.r = r; u.alleAus = false; if (male(u, performance.now())) anstossen(u); }
  // Gleiten mit der Feder (nicht bei ‚Bewegung reduzieren‘); fertig erst, wenn auch die Kapseln am Ziel sind
  function fahre(u, von, nach, fertig) {
    stoppe();
    const ruhig = bewegungRuhig() || von === nach || !u.k.isConnected;
    u.r = ruhig ? nach : von; u.fahrt = ruhig ? null : { von, nach, t0: performance.now() }; u.fertig = fertig;
    if (!male(u, performance.now()) && !u.fahrt) { u.fertig = null; uhrAus(); return fertig?.(); }
    anstossen(u);
  }
  // Abbruch einer laufenden Bewegung: die Kachel steht am Ziel (wie bisher), fertig läuft sofort
  function stoppe() { const u = ui; if (!u) return; if (u.fahrt) { u.r = u.fahrt.nach; u.fahrt = null; } const f = u.fertig; u.fertig = null; f?.(); }
  function abbauen() {
    const u = ui; if (!u) return;
    stoppe(); ui = null; uhrAus();
    u.box.remove(); u.k.classList.remove('ad-swipeactions-row'); u.k.style.transform = '';
    if (!u.traeger.querySelector(':scope > .ad-swipeactions-actions')) u.traeger.classList.remove('ad-swipeactions-host');
  }
  function oeffnen(u, von, fertig) {
    const war = offen === u.k;
    offen = u.k; u.box.inert = false; u.alleAus = false;
    fahre(u, von, u.breite, fertig);
    if (!war) melde('open', u.k);
  }
  // alle (P-109/V-1): Schließen durch Tippen daneben bzw. auf eine andere Kachel, Rollen, close() – alle Kapseln vergehen zugleich;
  // sonst (Tippen auf die offene Kachel, Zurückwischen) jede, sobald die Kachel sie erreicht
  function zumachen(sofort = false, alle = true) {
    const u = ui, war = offen;
    offen = null;
    if (u) { u.box.inert = true; if (sofort || !u.k.isConnected) abbauen(); else { u.alleAus = alle; fahre(u, u.r, 0, abbauen); } }
    if (war) melde('closed', war);
  }
  function ziehenAus() { if (z?.aktiv) { swipeZieht = false; sperre.end(); } z = null; }
  // Aktion: act bekommt die Kapsel als sourceView (die Sprechblase wächst aus ihr, D-6); ein Promise hält die Kachel offen, bis es erfüllt ist
  function ausloesen(u, i) {
    const d = u.ein[i];
    if (!d || ui !== u || offen !== u.k || warten) return;
    schleierFrei.set(d.kapsel, () => { if (ui !== u || !u.k.isConnected) return null;
      // sichtbarer Teil: die Kachel läuft links unter den Rand der Liste
      const a = u.k.getBoundingClientRect(), b = u.box.getBoundingClientRect(), t = u.traeger.getBoundingClientRect(), l = Math.max(a.left, t.left);
      return { left: l, top: a.top, width: Math.min(b.right, t.right) - l, height: a.height }; });
    warten = true;
    let r;
    try { r = d.x.act({ sourceView: d.kapsel }); } catch (e) { console.error(e); }
    const fertig = () => {
      warten = false;
      if (ui !== u || offen !== u.k) return;
      const a = document.activeElement, zurueck = !a || a === document.body || u.box.contains(a);
      zumachen();
      if (zurueck) focus(u.k);   // W-14: Fokus auf der Kachel
    };
    if (r && typeof r.then === 'function') r.then(fertig, fertig); else fertig();
  }

  // Gesten. Aufsetzen: Tippen daneben in der Liste schließt die offene Kachel und löst nichts aus, eine Schaltfläche außerhalb schließt sie und wirkt
  // (W-42, W-43); auf die offene Kachel entscheidet das Loslassen
  const druck = e => {
    if (!e.isPrimary) { if (z?.aktiv) los(e, true, true); return; }   // zweiter Finger = Abbruch (W-39)
    sperre.release();
    const k = kachelVon(e.target), inBox = !!ui?.box.contains(e.target);
    if (offen && !warten && !inBox && k !== offen) { zumachen(); if (nurSchliessen(e.target, k)) sperre.begin(); }
    z = null;
    if (e.button > 0 || !k || inBox || warten || gesperrt()) return;
    if (ui?.k === k) stoppe();   // P-109/F-2: nur die eigene Bewegung anhalten – das Schließen einer anderen Kachel gleitet weiter
    z = { k, id: e.pointerId, x0: e.clientX, y0: e.clientY, t0: e.timeStamp, aktiv: false, start: offen === k && ui?.k === k ? ui.breite : 0, tipp: offen === k };
    wm('kandidat');
  };
  const zug = e => {
    if (!z || e.pointerId !== z.id) return;
    const dx = e.clientX - z.x0, dy = e.clientY - z.y0;
    if (!z.aktiv) {
      if (Math.abs(dx) < masse.decideAfter && Math.abs(dy) < masse.decideAfter) return;
      const waagrecht = Math.abs(dx) > Math.abs(dy) * masse.horizontal && (dx < 0 || z.start > 0);   // D-4: geschlossen nie nach rechts
      const eintr = waagrecht && e.timeStamp - z.t0 <= NAV_HALTEN && !gesperrt() ? (z.start ? ui.e : eintraegeVon(z.k)) : [];
      if (!eintr.length) { wm(`verworfen ${Math.round(dx)} ${Math.round(dy)}`); z = null; return; }
      if (offen && offen !== z.k) zumachen(true);
      if (ui?.k !== z.k) aufbauen(z.k, eintr);
      z.aktiv = true; swipeZieht = true; sperre.begin();
      if (kbOffen()) document.activeElement?.blur?.();   // wie R-7.5: die Tastatur schließt zuerst
      try { e.target.setPointerCapture?.(e.pointerId); } catch {}
    }
    if (e.cancelable) e.preventDefault();
    // über die offene Breite hinaus mit Widerstand wie am Rand einer Rollfläche, höchstens masse.overshootMax (kein Durchwischen, P-108)
    const roh = Math.max(0, z.start - dx), M = masse.overshootMax, B = ui.breite;
    z.r = roh > B ? B + (1 - 1 / ((roh - B) * 0.55 / M + 1)) * M : roh;
    setze(ui, z.r);
  };
  function los(e, abbruch, egal = false) {
    if (!egal) sperre.end();
    if (!z || (!egal && e.pointerId !== z.id)) return;
    const a = z;
    ziehenAus();
    const u = ui;
    if (!a.aktiv) {
      // Tippen auf die offene Kachel schließt sie und öffnet nichts (W-4)
      if (!abbruch && a.tipp && offen === a.k && !warten) { sperre.begin(); sperre.end(); zumachen(false, false); }
      return;
    }
    if (!u || u.k !== a.k) return;
    const r = a.r ?? a.start, weg = `weg ${Math.round(r)}`;
    if (abbruch) { wm(`abgebrochen ${weg}`); if (a.start) oeffnen(u, r); else fahre(u, r, 0, abbauen); return; }   // Zustand wie vorher
    if (r > u.breite * masse.openAt) { wm(`offen ${weg}`); oeffnen(u, r); }
    else { wm(`zurück gefedert ${weg}`); if (offen === u.k) zumachen(false, false); else fahre(u, r, 0, abbauen); }
  }
  const hoch = e => los(e, false), abbruch = e => los(e, true);
  const klick = e => { if (sperre.take()) { e.preventDefault(); e.stopImmediatePropagation(); } };
  const touch = e => { if (z?.aktiv && e.cancelable) e.preventDefault(); };   // Safari nimmt dem Finger die Geste sonst weg (W-65)
  const taste = e => {
    if (!offen || warten || !istAbbruch(e) || e.defaultPrevented || tastenStapel.length || dlg.open || msg.open) return;
    verbrauchen(e);
    const k = offen, f = !!ui?.box.contains(document.activeElement);
    zumachen();
    if (f) focus(k);
  };
  const roll = e => { if (!offen || warten || z?.aktiv) return; const t = e.target; if (t === document || t.contains?.(offen)) zumachen(); };
  let breiteVorher = innerWidth;
  const groesse = () => {
    if (innerWidth === breiteVorher) return;   // nur Drehen (neue Breite) – die Tastatur ändert nur die Höhe
    breiteVorher = innerWidth;
    if (z?.aktiv) { wm(`abgebrochen weg ${Math.round(z.r || 0)}`); ziehenAus(); zumachen(true); return; }
    if (warten && ui) { messen(ui); setze(ui, ui.breite); return; }
    if (offen || ui) zumachen(true);
  };
  // Neuaufbau der Liste (Abgleich, Suche, Speichern): die offene bzw. gezogene Kachel schließt sofort
  const mo = new MutationObserver(rs => {
    if (!ui) return;
    const fremd = rs.some(r => !(eigeneDrin(r.target) || [...r.addedNodes, ...r.removedNodes].every(n => eigene.has(n))));
    if (!ui.k.isConnected || fremd) { ziehenAus(); zumachen(true); }
  });
  const eigeneDrin = n => { for (let e = n; e && e !== liste; e = e.parentNode) if (eigene.has(e)) return true; return false; };
  const faengt = t => !!kachelVon(t);
  addEventListener('pointerdown', druck, true);
  addEventListener('pointermove', zug, { capture: true, passive: false });
  addEventListener('pointerup', hoch, true);
  addEventListener('pointercancel', abbruch, true);
  addEventListener('click', klick, true);
  addEventListener('touchmove', touch, { capture: true, passive: false });
  document.addEventListener('keydown', taste, true);
  addEventListener('scroll', roll, { capture: true, passive: true });
  addEventListener('resize', groesse);
  mo.observe(liste, { childList: true, subtree: true });
  swipeBeans.add(faengt);
  liste.classList.add('ad-swipeactions');
  liste.dataset.adBean = 'swipeactions';
  bean.close = () => { ziehenAus(); zumachen(); };
  bean.disconnect = () => {
    ziehenAus(); zumachen(true);
    removeEventListener('pointerdown', druck, true); removeEventListener('pointermove', zug, { capture: true });
    removeEventListener('pointerup', hoch, true); removeEventListener('pointercancel', abbruch, true); removeEventListener('click', klick, true);
    removeEventListener('touchmove', touch, { capture: true }); document.removeEventListener('keydown', taste, true);
    removeEventListener('scroll', roll, { capture: true }); removeEventListener('resize', groesse);
    mo.disconnect(); swipeBeans.delete(faengt);
    liste.classList.remove('ad-swipeactions'); delete liste.dataset.adBean;
    bean.close = () => {}; bean.disconnect = () => {};
  };
  return bean;
}

// Seit 4.43.0 (APD-91, R-2.3, R-4.7): die Suche öffnet ‚Suchen‘ als erster Punkt im Mehr-Menü (darunter ein Strich, wie ‚Find in
// Note‘ in Notizen) oder ⌘F – im offenen Eintrag, ohne offenen Eintrag in allen. Ist die Suche schon offen, kommt nur der Cursor ins Feld; bei
// offenem Fenster, Meldung oder Menü wirkt ⌘F nicht. Seit 5.22.0 (APD-189) macht das die AD-Bean searchfield: command() ist der Menüpunkt, ⌘F öffnet das
// erste Suchfeld, dessen available() ja sagt – zuerst eins im Inhalt (navigator), dann das der Liste (bis 5.21.0 searchMenuItems und searchRegister).
const searchfields = new Set();
document.addEventListener('keydown', e => {
  if (!e.metaKey || e.altKey || e.ctrlKey || e.key?.toLowerCase() !== 'f' || !searchfields.size) return;
  e.preventDefault();
  if (dlg.open || msg.open || document.querySelector('.menu, .pop')) return;
  [...searchfields].sort((a, b) => b.navigator - a.navigator).find(s => s.available())?.present();
});
// Runde Schaltfläche x rechts in der Suchzeile (15.2): schließt die Suchzeile – Filter und Markierung weg, der Inhalt steht ganz oben.
const searchCancelHtml = id => `<button type="button" class="round sclose" id="${id}" aria-label="Suche beenden">${ic('x')}</button>`;

/* ---------- AD-Bean searchfield: Suchfeld (seit 5.6.0, APD-142/J-7, R-2.3, R-2.4, R-1.8, R-4.7, R-5.5, R-1.13) ---------- */

// Seit 5.6.0 (APD-142/J-7, Muster arbeit/APD-142 0029 Muster searchfield.md, Antworten F-1 a und F-2 a): Suchzeile und Trefferführung (15.2, 15.4) als
// AD-Bean (Navigation und Suche) – bis 5.5.0 baute jede App sie selbst (.nb2, .searchbox, .navgrp). Vorbild Apple UIFindInteraction (‚3 von 57‘
// mit ⌃ ⌄) und die Suche in Notizen und Mail (die Liste filtert ohne Pfeile). Die App legt zwei Exemplare an: im Inhalt mit Trefferführung, in der Liste
// navigator: false. Sie setzt html() in ihren Aufbau (setHtml – das Feld bleibt beim Tippen dasselbe Element mit Fokus) und ruft danach refresh();
// bei input, present und dismiss baut sie neu auf. Markiert wird sofort, gesprungen erst nach der
// Tipp-Pause (SEARCHFIELD_PAUSE, 0,5 s) – der aktuelle Treffer direkt unter der Suchzeile (und offset(), z. B. dem Tabellenkopf); angesagt nach 0,7 s
// (R-1.8). Öffnen, ⓧ und x ‚Suche beenden‘ rollen scrollView ganz nach oben (null = die App rollt selbst, z. B. die Liste der Seitenleiste); nach x
// bekommt sourceItem den Fokus (‚Mehr‘, R-4.7). ⓧ steht im Inhalt erst bei einem Begriff ohne Leerzeichen am Rand, in der Liste schon bei einem
// Zeichen (wie bis 5.5.0).
// Schnittstelle (R-1.13, Liste der AD-Beans in Designrichtlinie 15) – die App nutzt nur diese Namen, kein CSS der Bean:
//   createSearchfield(root, { placeholder, navigator, hits, row, offset, prefix, sourceItem, scrollView, announcement, text, active }) – root: Bereich
//   der Suchzeile (Inhalt bzw. Seitenleiste); ids mit prefix wie bis 5.5.0 (#search, #scount, #sclear, #sprev, #snext, #sclose; 'l': #lsearch …)
//   s.text · s.active (lesen und setzen – ohne Ereignis, Sprung, Ansage, Rollen und Fokus) · s.resultCount · s.highlightedResultIndex · s.words
//   s.html() · s.refresh() · s.present() · s.dismiss() · s.findNext() · s.findPrevious() · s.scrollToResult({ pause })
//   s.on('input' | 'present' | 'dismiss', fn) → abmelden; input meldet { text, linked } (linked: auch linkedSearchfield hat den Begriff bekommen)
// Seit 5.22.0 (APD-189) sucht, filtert und zählt die Bean – die App nennt nur, was durchsucht wird:
//   entries(item) → die Einträge eines Objekts (z. B. Tage) · fields(item, entry) → durchsuchte Felder: Text oder { text, html(term) } – html zeichnet das Feld
//   wie die App, gezählt werden dann seine Markierungen (‚N Treffer‘ = ‚1 von N‘, auch wo die App Smileys, Uhrzeiten oder Links umformt)
//   scope 'item' (jedes Wort irgendwo im Objekt, gezeigt werden die Einträge mit mindestens einem Wort) oder 'entry' (jedes Wort im selben Eintrag)
//   linkedSearchfield: ein Begriff für beide Suchfelder – ist das andere offen, wird jede Eingabe 1:1 übernommen (15.4); available() → geht die Suche gerade
//   s.matches(item) · s.visibleEntries(item) (ohne Begriff alle) · s.resultCountOf(item) · s.command() → Menüpunkt ‚Suchen‘ mit Strich für commands.menu
// CSS nur unter .ad-searchfield… (Zeile, Feld, Anzeige, ⓧ, Pfeile, x) und mark.ad-searchfield-current (aktueller Treffer); mark (gelb) für markWords.
const SEARCHFIELD_PAUSE = 500;   // ms bis zum Sprung zum ersten Treffer (15.2 ‚kurze Tipp-Pause‘); Gegenprobe APD-142/Q-13: 0
function createSearchfield(root, { placeholder = 'Suchen', navigator = true, hits = () => [], row = '', offset = () => 0, prefix = '', sourceItem = '',
  scrollView = scrollview, announcement = null, text = '', active = false, entries = item => [item], fields = () => [], scope = 'item',
  linkedSearchfield = null, available = null } = {}) {
  const hoerer = { input: new Set(), present: new Set(), dismiss: new Set() };
  const melde = (name, info) => hoerer[name].forEach(fn => { try { fn(info); } catch (e) { console.error(e); } });
  const stand = { text: String(text ?? ''), active: Boolean(active), index: 0 };
  let sprung = null;   // Zeitgeber für den Sprung nach der Tipp-Pause
  const id = name => prefix + name;
  const teil = name => root?.querySelector?.('#' + id(name)) || null;
  const treffer = () => [...(hits?.() || [])];
  // ⓧ: im Inhalt erst bei einem Begriff (ohne Leerzeichen am Rand), in der Liste schon bei einem Zeichen
  const gefuellt = () => navigator ? Boolean(stand.text.trim()) : Boolean(stand.text);
  const ansage = () => { if (announcement) return announcement(); const n = treffer().length; return n ? `${n} Treffer` : 'Keine Treffer'; };
  // Fokus und Cursor ans Ende zurück (nach dem Neuaufbau der App)
  const zurueck = () => { const s = teil('search'); if (!s) return; s.focus(); s.selectionStart = s.selectionEnd = s.value.length; };
  function html() {
    if (!stand.active) return '';
    const t = gefuellt();
    const pfeil = (name, label, icon) => `<button type="button" class="ad-searchfield-step" id="${id(name)}" aria-label="${label}" ${t ? '' : 'disabled'}>${ic(icon)}</button>`;
    return `<div class="ad-searchfield" data-ad-bean="searchfield">
    <span class="ad-searchfield-box">${ic('search', 'ad-searchfield-icon')}<input type="search" class="ad-searchfield-input" id="${id('search')}" placeholder="${esc(placeholder)}" value="${esc(stand.text)}" autocomplete="off" autocapitalize="off" enterkeyhint="search">${t ? `
      <span class="ad-searchfield-status">${navigator ? `<span class="ad-searchfield-count" id="${id('scount')}"></span>` : ''}<button type="button" class="ad-searchfield-clear" id="${id('sclear')}" aria-label="Suche löschen">${FX_SVG.replace('<svg ', '<svg class="ad-searchfield-clear-icon" ')}</button></span>` : ''}</span>
    ${navigator ? `<span class="ad-searchfield-navigator">${pfeil('sprev', 'Voriger Treffer', 'chevron-up')}${pfeil('snext', 'Nächster Treffer', 'chevron-down')}</span>` : ''}
    <button type="button" class="round ad-searchfield-cancel" id="${id('sclose')}" aria-label="Suche beenden">${ic('x')}</button>
  </div>`;
  }
  // Anzeige ‚3 von 57‘ bzw. ‚0‘, Pfeile am Rand gesperrt, aktueller Treffer hellorange; scroll: ihn direkt unter die Suchzeile rollen
  function zeigen(scroll) {
    const marks = treffer(), n = marks.length;
    if (stand.index >= n) stand.index = Math.max(0, n - 1);
    marks.forEach((m, i) => m.classList.toggle('ad-searchfield-current', i === stand.index));
    const count = teil('scount');
    if (!count) return;
    count.textContent = n ? `${stand.index + 1} von ${n}` : '0';
    teil('search').style.paddingRight = (count.parentElement.offsetWidth + 14) + 'px';
    teil('sprev').disabled = !n || stand.index <= 0;
    teil('snext').disabled = !n || stand.index >= n - 1;
    if (scroll && n) unterDieZeile(marks[stand.index]);
  }
  // Seit 4.27.0 (APD-28) rollt nur der Rollbereich – gemessen ab seiner Oberkante (= Unterkante der Leiste), mit 12 px Abstand
  function unterDieZeile(m) {
    if (!scrollView) return;
    const ziel = (row && m.closest(row)) || m;
    const oben = scrollView.element?.getBoundingClientRect().top ?? teil('search')?.closest('.ad-searchfield')?.parentElement?.getBoundingClientRect().bottom ?? 0;
    scrollView.to(scrollView.y + ziel.getBoundingClientRect().top - oben - (scrollView[SCROLLVIEW_PART]?.leisteHoehe() || 0) - (offset?.() || 0) - 12);
  }
  function schritt(dir) {
    const n = treffer().length, next = stand.index + dir;
    if (next < 0 || next >= n) return;
    stand.index = next;
    zeigen(true);
    liveregion.announce(`Treffer ${stand.index + 1} von ${n}`);   // RLB-100 (R-1.8, V9)
  }
  function scrollToResult({ pause = false } = {}) {
    if (!pause) return zeigen(true);
    clearTimeout(sprung);
    sprung = setTimeout(() => zeigen(true), SEARCHFIELD_PAUSE);
  }
  // seit 5.22.0 (APD-189): Suchen, Filtern und Zählen – ohne Suche (zu oder nur Leerzeichen) sind alle Einträge zu sehen und kein Objekt hat Treffer
  const searching = () => stand.active && Boolean(stand.text.trim());
  const fieldsOf = (item, entry) => [...(fields(item, entry) || [])].map(f => typeof f === 'string' ? { text: f } : f).filter(f => f?.text);
  const textOf = (item, entry) => fieldsOf(item, entry).map(f => f.text).join('\n');
  const matchesItem = (item, words) => scope === 'entry' ? entries(item).some(e => findsAll(textOf(item, e), words)) : findsAll(entries(item).map(e => textOf(item, e)).join('\n'), words);
  function found(item) {
    const words = searchWords(stand.text);
    if (!searching() || !matchesItem(item, words)) return [];
    return entries(item).filter(e => (scope === 'entry' ? findsAll : findsAny)(textOf(item, e), words));
  }
  const marksIn = f => ((f.html ? f.html(stand.text.trim()) : markWords(esc(f.text), searchWords(stand.text))).match(/<mark>/g) || []).length;
  // Eingabe: Begriff merken, ggf. ins andere Suchfeld übernehmen (am iPhone nie aus der Liste – der Inhalt ist dort zu), melden
  function entered(text) {
    stand.text = text; stand.index = 0;
    const other = bean.linkedSearchfield, linked = Boolean(other?.active && (navigator || !isPhone()));
    if (linked) other.text = text;
    melde('input', { text, linked });
    if (linked && !navigator) other.scrollToResult({ pause: true });
  }
  function refresh() {
    const feld = teil('search');
    const close = teil('sclose'); if (close) close.onclick = () => bean.dismiss();
    if (!feld) return;
    feld.closest('.ad-searchfield').dataset.adBean = 'searchfield';
    feld.oninput = () => {
      entered(feld.value);
      zurueck();
      if (navigator) scrollToResult({ pause: true });
      if (stand.text.trim()) liveregion.announce(ansage(), { delay: 700 });   // RLB-100 (R-1.8, V9): nach der Tipp-Pause
    };
    // Eingabetaste: mit Pfeilen der nächste Treffer (wie Safari), sonst schließt ‚Suchen‘ nur die Tastatur (R-5.5)
    feld.onkeydown = e => { if (e.key !== 'Enter') return; e.preventDefault(); if (navigator) schritt(1); else feld.blur(); };
    // APD-29: ⓧ leert die Suche und rollt ganz nach oben; der Fokus bleibt im Feld
    const clear = teil('sclear');
    if (clear) touchUpInside(clear, () => { clearTimeout(sprung); entered(''); scrollView?.to(0); zurueck(); });   // seit 5.19.2 (P-154/5)
    if (!navigator || !gefuellt()) return;
    teil('sprev').onclick = () => schritt(-1);
    teil('snext').onclick = () => schritt(1);
    zeigen(false);
  }
  const bean = {
    get text() { return stand.text; }, set text(v) { stand.text = String(v ?? ''); stand.index = 0; },
    get active() { return stand.active; }, set active(v) { stand.active = Boolean(v); },
    get resultCount() { return treffer().length; },
    get highlightedResultIndex() { return stand.index; },
    get words() { return searchWords(stand.text); },
    linkedSearchfield,
    html, refresh, scrollToResult,
    matches: item => searching() && matchesItem(item, searchWords(stand.text)),
    visibleEntries: item => searching() ? found(item) : [...entries(item)],
    resultCountOf: item => found(item).reduce((n, e) => n + fieldsOf(item, e).reduce((m, f) => m + marksIn(f), 0), 0),
    command: () => ({ items: () => !available || available() ? [{ icon: 'search', label: 'Suchen', act: () => bean.present() }, 'line'] : [] }),
    // Seit 3.41.0 der Apps (APD-91, R-2.3): ‚Suchen‘ im Mehr-Menü bzw. ⌘F – ist die Suche offen, kommt nur der Cursor ins Feld
    present() {
      if (!stand.active) { stand.active = true; melde('present'); scrollView?.to(0); }
      teil('search')?.focus();
    },
    // x ‚Suche beenden‘: Suchzeile zu, Begriff leer, ganz oben; der Fokus geht auf sourceItem (R-4.7)
    dismiss() {
      clearTimeout(sprung);
      stand.active = false; stand.text = ''; stand.index = 0;
      melde('dismiss');
      scrollView?.to(0);
      if (sourceItem) focus(root?.querySelector?.(sourceItem) || document.querySelector(sourceItem));
    },
    findNext() { schritt(1); },
    findPrevious() { schritt(-1); },
    on(name, fn) { const h = hoerer[name]; if (!h || typeof fn !== 'function') return () => {}; h.add(fn); return () => { h.delete(fn); }; },
  };
  if (!(root instanceof Element)) console.error('searchfield: root fehlt');
  if (linkedSearchfield && !linkedSearchfield.linkedSearchfield) linkedSearchfield.linkedSearchfield = bean;   // gilt in beide Richtungen
  if (available) searchfields.add({ navigator: Boolean(navigator), available, present: () => bean.present() });   // ⌘F
  return bean;
}

/* ---------- AD-Bean navigationbar: Kopfzeile (seit 5.18.0, APD-149 Stufe 3, R-2.1, R-2.2, R-2.4, R-1.8, R-1.13) ---------- */

// Seit 5.18.0 (APD-149 Stufe 3 Teil 1): die oberste Zeile des Inhalts am iPad und am iPhone (15.3,
// 15.17) – bis 5.17.0 baute jede App sie selbst, am iPad (.nb) und am iPhone (.pnav) mit eigenem Aufbau. Vorbild UINavigationItem: die Seite nennt Titel und
// Schaltflächen, die Leiste zeichnet das System. Links steht im iPhone-Aufbau Zurück, am iPad panel-left, solange die Seitenleiste weg ist – das entscheidet
// die Bean über die angemeldete Navigation; in der Mitte der Titel (Text, die Bean maskiert ihn), davor ein Symbol mit Namen; rechts die Schaltflächen aus den
// Befehlen (commands.toolbar); darunter die Suchzeile der AD-Bean searchfield. Ein leerer Titel bleibt leer, die Leiste behält ihre Höhe.
// Schnittstelle (R-1.13, Liste der AD-Beans in Designrichtlinie 15) – die App nutzt nur diese Namen, kein CSS der Bean:
//   createNavigationbar(root, { title, titleSymbol, trailingItems, backTitle, searchfield, commands }) – root: der Inhalt (#app); alle lesen und setzen, sie
//   wirken beim nächsten Aufbau; titleSymbol { icon, label }; trailingItems Einträge wie bei commands.toolbar (ein Feld ist eine Kapsel)
//   b.element (gezeichnete Kopfzeile oder null) · b.html() (Aufbau für setHtml, vor dem Rollbereich .rolle) · b.refresh() (nach dem Aufbau: Schaltflächen,
//   Zurück bzw. panel-left, Suchzeile und Haarlinie anmelden; die Schaltflächen des vorigen Aufbaus sind dann abgemeldet)
// CSS nur unter .ad-navigationbar…; die ids #bar und #back bleiben.
function createNavigationbar(root, { title = '', titleSymbol = null, trailingItems = [], backTitle = 'Zurück', searchfield = null, commands = null } = {}) {
  let toolbarOff = null;
  // links: iPhone-Aufbau Zurück, iPad panel-left ohne Seitenleiste
  const leading = () => isPhone() ? `<button type="button" class="round" id="back" aria-label="${esc(bean.backTitle)}">${ic('chevron-left')}</button>`
    : navApp && !navApp.sidebar.shown() ? `<button type="button" class="round" data-side-toggle aria-label="Seitenleiste einblenden">${ic('panel-left')}</button>` : '';
  const symbol = s => s ? `<span class="ad-navigationbar-symbol" role="img" aria-label="${esc(s.label)}">${ic(s.icon)}</span>` : '';
  const bean = {
    title, titleSymbol, trailingItems, backTitle, searchfield, commands,
    get element() { return root?.querySelector?.(':scope > .ad-navigationbar') || null; },
    html: () => `<div class="ad-navigationbar" id="bar" data-ad-bean="navigationbar"><span class="ad-navigationbar-leading">${leading()}</span><span class="ad-navigationbar-title">${
      symbol(bean.titleSymbol)}${esc(bean.title ?? '')}</span><span class="ad-navigationbar-trailing"></span>${bean.searchfield?.html() || ''}</div>`,
    refresh() {
      toolbarOff?.(); toolbarOff = null;
      const el = bean.element; if (!el) return;
      el.dataset.adBean = 'navigationbar';
      const back = el.querySelector('#back'), toggle = el.querySelector('[data-side-toggle]');
      if (back) back.onclick = () => navPop();   // der Inhalt schiebt sich hinaus (R-7.5)
      if (toggle) toggle.onclick = () => navSidebar();
      if (bean.trailingItems?.length) {
        if (bean.commands) toolbarOff = bean.commands.toolbar(el.querySelector('.ad-navigationbar-trailing'), bean.trailingItems);
        else console.error('navigationbar: trailingItems ohne commands');
      }
      bean.searchfield?.refresh();
      updateBar();
    },
  };
  if (!(root instanceof Element)) console.error('navigationbar: root fehlt');
  return bean;
}

// APD-61/F-20 (VoiceOver): die ‚Zurück‘-Geste (Z) bzw. Escape geht zurück; die Seitenleiste am iPad lässt sie stehen
document.addEventListener('keydown', e => {
  if (e.key !== 'Escape' || e.defaultPrevented || !navApp || dlg.open || msg.open || document.querySelector('.menu, .pop')) return;
  if (e.target.closest?.('input, textarea, select, [contenteditable]')) return;
  if (isPhone() && navApp.back.shown()) { e.preventDefault(); navPop(); }
});

/* ---------- AD-Bean scrollanchor: Lage einer Liste (seit 5.10.0, APD-142/J-8, J-9, R-7.1, R-8.1, R-1.13) ---------- */

// Seit 5.10.0 (APD-142 Schritt 3, Wortlaut arbeit/APD-142 0038 Wortlaut scrollanchor.md, Designrichtlinie 15.4 ‚Lage der Liste‘ und 13): die Lage der Liste
// der Seitenleiste (iPhone: Startliste) als AD-Bean (Navigation und Suche) – bis 5.9.0 im Reiselogbuch (3.66.0: keepSideScroll, sideHold, sideTop, sideKept,
// sideFollow, sideRestore, sideTurning), die Vorlage hatte keine. Vorbild der Kennung: CSS Scroll Anchoring (overflow-anchor), das Safari nicht kann.
// Verhalten wie Reiselogbuch 3.66.0 (Umzug, kein neues Verhalten):
// - restore() nach jedem Aufbau: die Liste steht, wo sie stand; der gewählte Eintrag (current) rückt ganz ins Bild – nicht unter Kopf oder das feste
//   Element insetBottom (z. B. die Backup-Kachel); bei großer Schrift genügt sein Anfang (seit Reiselogbuch 3.35.0, RLB-101).
// - hold(change): die Liste bleibt genau stehen, auch wenn der gewählte Eintrag außerhalb liegt (seit Reiselogbuch 3.58.1, P-120/F-2); gilt nur für den
//   Neuaufbau in change. Läuft er, während turning gilt (Neuaufbau beim Wechsel des Aufbaus nach einem Drehen, W-4), bleibt oben derselbe Eintrag im
//   selben Abstand (top – auch wenn sich bei großer Schrift mit der Breite die Höhen der Kacheln ändern), sichtbar gehalten wird nur die Kachel eines
//   offenen Menüs bzw. einer Sprechblase (die zuletzt gehaltene Quelle der AD-Bean sourcehighlight in der Liste; seit Reiselogbuch 3.61.0, RLB-132).
// - reset(): beim nächsten Aufbau ganz nach oben.
// - Gemerkt wird nur, wohin du rollst bzw. die Bean bewusst rollt (seit Reiselogbuch 3.59.2, RLB-129): kürzt der Browser beim Drehen den Rollweg,
//   ändert das die gemerkte Lage nicht (kept) – zurück in der alten Lage steht oben wieder derselbe Eintrag; reicht der Rollweg nicht, bleibt der
//   vorige oberste Eintrag ganz sichtbar. Ein Rollen gilt nicht als deines, solange turning gilt (keepTurning, KEEP_TURN_MS nach dem letzten resize).
// - Wählst du nach einem Drehen einen Eintrag, solange die Liste noch steht, wo das Drehen sie hingestellt hat (kept), hält das nächste Drehen ihn im
//   Bild, bis du rollst (follow, RLB-129/T-6); sonst bleibt oben derselbe Eintrag (RLB-114/Y-7).
// - Ohne Neuaufbau stellt die Bean die Liste in ihrem resize-Hörer zurück; am iPad meldet Safari resize, bevor die feste Seitenleiste ihre neue Höhe
//   hat – darum noch einmal, sobald die Liste ihre neue Größe hat (ResizeObserver, solange turning gilt; seit Reiselogbuch 3.59.3, RLB-130).
// Schnittstelle (R-1.13, Liste der AD-Beans in Designrichtlinie 15) – die App nutzt nur diese Namen:
//   createScrollanchor(list, { rows, current, insetBottom }) – list: Selektor der Liste; rows ('[data-id]', Selektor der Kacheln, ihr data-id ist der
//   Schlüssel), current ('.current', der gewählte Eintrag), insetBottom ('', festes Element über dem unteren Rand der Liste) – alle bei jedem Messen
//   frisch gesucht (die App schreibt die Liste bei jedem Aufbau neu)
//   a.top (nur lesen) – oberster sichtbarer Eintrag { id, offset }, null = keiner · a.turning (nur lesen) – gerade gedreht
//   a.hold(change) · a.restore() · a.reset() · a.reveal(row)
function createScrollanchor(list, { rows = '[data-id]', current = '.current', insetBottom = '' } = {}) {
  let scroll = 0, holding = false, turn = false, anchor = null, top = null, kept = false, follow = null;
  const listEl = () => { const l = typeof list === 'string' && list ? document.querySelector(list) : null; if (l) l.dataset.adBean = 'scrollanchor'; return l; };
  const rowOf = (l, id) => id == null ? null : [...l.querySelectorAll(rows)].find(r => r.dataset.id === id) || null;
  // oberster sichtbarer Eintrag der Liste und sein Abstand zur Oberkante – merken bzw. wiederherstellen (seit Reiselogbuch 3.59.1, RLB-128)
  const note = l => {
    if (!l.clientHeight) return;   // Liste ausgeblendet: nichts zu messen, es bleibt der letzte Stand
    const t = l.getBoundingClientRect().top, r = [...l.querySelectorAll(rows)].find(x => x.getBoundingClientRect().bottom > t + 1);
    top = r ? { id: r.dataset.id, offset: r.getBoundingClientRect().top - t } : null;
  };
  const topHold = l => {
    const r = top && l.clientHeight && rowOf(l, top.id);
    if (!r) return;
    const at = () => r.getBoundingClientRect().top - l.getBoundingClientRect().top;
    l.scrollTop += at() - top.offset;
    // reicht der Rollweg nicht (der Browser kürzt scrollTop), bleibt der Eintrag ganz sichtbar (RLB-129)
    if (Math.abs(at() - top.offset) > 1 && at() < 0) l.scrollTop += at();
  };
  // Rollt die Liste nur so weit, dass die Kachel ganz sichtbar ist (nicht unter Kopf oder insetBottom)
  const reveal = (l, r) => {
    const lr = l.getBoundingClientRect(), b = r.getBoundingClientRect();
    const tile = insetBottom ? document.querySelector(insetBottom)?.getBoundingClientRect() : null;
    const bottom = Math.min(lr.bottom, tile ? tile.top : lr.bottom);
    // ist die Kachel bei großer Schrift höher als der Platz, genügt ihr Anfang – steht er im Bild, bleibt die Liste (RLB-101)
    if (b.height > bottom - lr.top - 12) { if (b.top < lr.top + 6 || b.top > bottom - 40) l.scrollTop += b.top - lr.top - 6; }
    else if (b.top < lr.top + 6) l.scrollTop += b.top - lr.top - 6;
    else if (b.bottom > bottom - 6) l.scrollTop += b.bottom - bottom + 6;
  };
  // der zuletzt gewählte Eintrag bleibt nach dem Drehen im Bild, solange du seither nicht gerollt hast (RLB-129/T-6)
  const followInView = l => { const r = follow && rowOf(l, follow); if (r && l.clientHeight) reveal(l, r); };
  // Kachel der Liste, an der ein Menü bzw. eine Sprechblase offen ist: die zuletzt gehaltene Quelle der AD-Bean sourcehighlight, die eine Kachel der
  // Liste ist; ist das Element nach einem Neuaufbau nicht mehr im Dokument, gilt die Kachel mit derselben data-id (RLB-132)
  const menuRow = l => {
    if (!l || !document.querySelector('.menu, .pop')) return null;
    for (const item of sourcehighlight.heldItems.reverse()) {
      let e = typeof item === 'string' ? document.querySelector(item) : item;
      if (e instanceof Element && !e.isConnected) e = e.dataset.id ? rowOf(l, e.dataset.id) : null;
      if (e instanceof Element && l.contains(e) && e.matches(rows)) return e;
    }
    return null;
  };
  const onScroll = e => {
    const l = e.currentTarget;
    if (Math.abs(l.scrollTop - scroll) < 1) return;   // eigenes Setzen bzw. keine Bewegung
    scroll = l.scrollTop;
    if (keepTurning()) return;   // beim Drehen vom Browser erzwungen: die gemerkte Lage bleibt (RLB-129)
    kept = false; follow = null; note(l);
  };
  // ohne Neuaufbau nach einer Größenänderung: oben derselbe Eintrag, die gemerkte Lage bleibt (bis 5.9.0 sideRestore im Reiselogbuch)
  const settle = () => {
    const l = listEl();
    if (!l?.clientHeight) return;
    topHold(l);
    followInView(l);
    const r = menuRow(l); if (r) reveal(l, r);
    scroll = l.scrollTop; kept = true;
  };
  const seen = new WeakMap();   // Liste → Größe beim Beobachten (die erste Meldung des ResizeObserver ist keine Größenänderung)
  const size = l => `${l.clientWidth}x${l.clientHeight}`;
  const ro = window.ResizeObserver ? new ResizeObserver(entries => {
    let changed = false;
    for (const { target } of entries) if (seen.get(target) !== size(target)) { seen.set(target, size(target)); changed = true; }
    if (changed && keepTurning()) settle();
  }) : null;
  const watch = l => { if (seen.has(l)) return; seen.set(l, size(l)); ro?.observe(l); l.addEventListener('scroll', onScroll); };
  function restore() {
    const l = listEl();
    if (!l) return;
    watch(l);
    l.scrollTop = scroll;
    if (turn) topHold(l);
    const before = l.scrollTop;
    const cur = holding ? (anchor ? rowOf(l, anchor) : null) : l.querySelector(current);
    if (cur) reveal(l, cur);
    if (!holding) follow = kept ? l.querySelector(current)?.dataset.id || null : null;
    if (turn) followInView(l);
    scroll = l.scrollTop;
    if (turn) kept = true;
    else if (!keepTurning() && (!kept || Math.abs(l.scrollTop - before) > 1)) { kept = false; note(l); }
  }
  addEventListener('resize', settle);
  return {
    get top() { return top && { ...top }; },
    get turning() { return keepTurning(); },
    hold(change) {
      const t = keepTurning();
      anchor = t ? menuRow(listEl())?.dataset.id || null : null;
      holding = true; turn = t;
      try { return change(); } finally { holding = turn = false; anchor = null; }
    },
    restore,
    reset() { scroll = 0; },
    reveal(row) { const l = listEl(), r = typeof row === 'string' ? l?.querySelector(row) : row; if (l && r instanceof Element && l.contains(r)) reveal(l, r); },
  };
}

/* ---------- Fenster in der Mitte, nach unten ziehen – auf iPad und iPhone gleich (R-4.6; seit 5.0.0, APD-151) ---------- */

// Wie ein Formblatt in iPadOS (z. B. ‚Neuer Kontakt‘; APD-72 Variante B, Testfall-Liste arbeit/APD-72 Testfall-Liste.md APD-72/D-1 bis APD-72/D-21): jedes
// Fenster (#dlg) steht im sichtbaren Bereich in der Mitte, so hoch wie sein Inhalt (placeDialogs), gleitet beim Öffnen und Schließen von unten,
// beim Ziehen fährt nur das Fenster mit, die Abdunkelung (0,35) wird heller, die Seite bleibt. Nach unten ziehen schließt wie das x: am Kopf immer,
// im Inhalt, wenn er ganz oben steht, ein schnelles Wischen genügt; mit Änderungen seit dem Öffnen (sheetDirty) zieht es sich zäh, federt zurück und
// fragt am x (R-4.4). Bei offener Tastatur schließt der Zug nach unten zuerst die Tastatur; beginnt er auf einem Feld, zieht er im selben Zug das
// Fenster wie am Kopf (seit 4.32.1, APD-71: R-4.5 hat den Inhalt gerollt, nicht der Nutzer – ein Feld, das selbst gerollt ist, rollt weiter); im
// gerollten Inhalt daneben rollt er weiter. Antippen der Abdunkelung schließt nicht (wie iPadOS). Meldungen (#msg) bleiben kleine Fenster in der Mitte.
// Seit 5.0.0 (APD-151/J-2, J-3; Testfall-Liste arbeit/APD-151 Testfall-Liste.md APD-151/M-1 bis APD-151/M-20) gilt das auch im iPhone-Aufbau, hoch
// und quer – bis 4.71.1 war das Fenster dort ein Blatt von knapp unter der Statusleiste bis unten (APD-61 Teil 2), die Seite wich verkleinert zurück
// und Antippen der Abdunkelung schloss. Abweichung von Apple, bewusst: dort liegen Blätter am iPhone unten an (R-1.1, APD-151/J-2).
// Entschieden nach 8 px, deutlich senkrecht (1,2 × so weit wie waagerecht); waagerecht rollende Bereiche behalten ihr Rollen. Beim Loslassen zählt,
// wo das Fenster mit dem Tempo auslaufen würde. Je Bild nur translate und opacity (Web-Animation, damit die Prüfungen auf ihr Ende warten);
// ‚Bewegung reduzieren‘: Überblenden, das Ziehen folgt weiter dem Finger. Das Schließen bleibt sofort (dlg.close, Häkchen): ein Abbild des
// Fensters gleitet hinaus. Die Namen sheet… sind innere Namen von ui.js, ebenso
// die Klassen html.sheet-open, .sheet-scrim, .sheet-ghost, .sheet-gliding und .sheet-dragging (seit 5.21.0, APD-136/Y-47; bis 5.20.0 blatt…).
const SHEET_DECISION = 8, SHEET_VERTICAL = 1.2, SHEET_RESISTANCE = 0.3, SHEET_DIMMING = 0.35, SHEET_RUNOUT = 400;
// Kurven und Dauern seit 4.57.0 nach R-1.12 (GLEIT_FEDER, GLEIT_ZU; bis 4.56.0 BLATT_KURVE = cubic-bezier(.32,.72,0,1))
const sheetScrim = document.createElement('div');
sheetScrim.className = 'sheet-scrim';
sheetScrim.setAttribute('aria-hidden', 'true');
document.body.append(sheetScrim);
let sheetOffset = 0, sheetDrag = null, sheetRun = null, sheetGhostElement = null;
const sheetClickLock = highlight.clickLock();   // seit 4.50.0 (APD-108) statt blattKlickWeg; seit 5.12.0 Sperre der AD-Bean highlight
// Versatz, bei dem das Fenster unten ganz hinaus ist – vom Platz des Fensters in der Mitte aus (APD-72; seit 5.0.0 auch am iPhone, APD-151)
const sheetClosedOffset = () => Math.max(innerHeight, seitenHoehe()) - Math.min(innerHeight - 1, parseFloat(dlg.style.top) || 0);
// Bild zum Versatz o (0 = offen, sheetClosedOffset() = unten hinaus): Fenster und Abdunkelung – die Seite dahinter bleibt (seit 5.0.0 auch am iPhone, APD-151)
function sheetFrame(o) {
  const q = Math.max(0, Math.min(1, 1 - o / sheetClosedOffset()));
  return { sheet: `0 ${Math.round(o)}px`, schleier: +(SHEET_DIMMING * q).toFixed(3) };
}
function setSheetOffset(o) {
  sheetOffset = o;
  const b = sheetFrame(o);
  dlg.style.translate = o ? b.sheet : '';
  sheetScrim.style.opacity = b.schleier;
}
// laufende Bewegung an der Stelle anhalten, an der sie gerade ist (Anfassen mitten im Gleiten)
function stopSheet() {
  if (!sheetRun) return;
  const l = sheetRun; sheetRun = null;
  const t = getComputedStyle(dlg).translate, o = t && t !== 'none' ? parseFloat(t.split(' ')[1]) || 0 : 0;
  l.anims.forEach(a => a.cancel());
  document.documentElement.classList.remove('sheet-gliding');
  if (dlg.open) setSheetOffset(o);
}
function animateSheet(teile, dauer, easing, fertig) {
  const H = document.documentElement;
  H.classList.add('sheet-gliding');
  const anims = teile.map(([el, von, nach]) => el.animate([von, nach], { duration: dauer, easing, fill: 'forwards' }));
  const l = { anims };
  sheetRun = l;
  anims[0].onfinish = () => {
    if (sheetRun !== l) return;
    sheetRun = null;
    fertig?.();
    anims.forEach(a => a.cancel());
    H.classList.remove('sheet-gliding');
  };
}
// weich zum Versatz nach – Kurve wie iOS (schnell los, lang auslaufend), Dauer nach dem Weg
function glideSheet(nach, fertig, dauer) {
  stopSheet();
  const von = sheetOffset;
  // R-1.9 (seit 4.35.0, M5): mit ‚Bewegung reduzieren‘ gleitet das Blatt nach dem Loslassen nicht (kein Nachfedern) – es steht sofort am Ziel
  if (Math.abs(von - nach) < 1) { setSheetOffset(nach); fertig?.(); return; }
  // erst nach dem Loslassen; das x kommt trotz sheetClickLock an (highlight.click in closeSheetLikeButton, APD-108)
  if (bewegungRuhig()) { setSheetOffset(nach); setTimeout(() => fertig?.()); return; }
  // R-1.12 (seit 4.57.0, APD-127/B-1): hinauf (öffnen, zurück nach dem Loslassen) mit der Feder in 0,5 s, hinunter (zu) ease-in-out in 0,25 s –
  // je nach Weg anteilig, mindestens 0,15 s (bis 4.56.0 0,22–0,48 s je nach Weg, Kurve BLATT_KURVE)
  const zu = nach > von;
  dauer = dauer || Math.max(GLEIT_MIN_MS, (zu ? GLEIT_ZU_MS : GLEIT_AUF_MS) * Math.min(1, Math.abs(nach - von) / Math.max(1, sheetClosedOffset())));
  const a = sheetFrame(von), b = sheetFrame(nach);
  setSheetOffset(Math.min(von, nach));
  animateSheet([[dlg, { translate: a.sheet }, { translate: b.sheet }], [sheetScrim, { opacity: a.schleier }, { opacity: b.schleier }]],
    dauer, zu ? GLEIT_ZU : GLEIT_FEDER, () => { setSheetOffset(nach); fertig?.(); });
}
// Öffnen: von unten herein (APD-72/D-1); ‚Bewegung reduzieren‘: überblenden
function showSheet() {
  stopSheet();
  if (!dlg.open) return;
  document.documentElement.classList.add('sheet-open');
  if (bewegungRuhig()) {
    setSheetOffset(0);
    animateSheet([[dlg, { opacity: 0 }, { opacity: 1 }], [sheetScrim, { opacity: 0 }, { opacity: sheetFrame(0).schleier }]], 200, 'ease-out');
    return;
  }
  setSheetOffset(sheetClosedOffset());
  glideSheet(0);
}
// geschlossen: alles zurück
function hideSheet() {
  stopSheet();
  sheetOffset = 0;
  dlg.style.translate = '';
  sheetScrim.style.opacity = 0;
  document.documentElement.classList.remove('sheet-open', 'sheet-dragging');
}
// Abbild des Fensters beim Schließen: dlg.close() bleibt sofort (die App baut danach neu auf), das Abbild gleitet hinaus
function createSheetGhost() {
  if (sheetGhostElement || !dlg.open || !document.documentElement.classList.contains('sheet-open')) return;
  const r = dlg.getBoundingClientRect();
  if (r.top >= innerHeight - 1) return;
  const g = document.createElement('dialog');
  g.className = `${dlg.className} sheet-ghost`;
  g.setAttribute('aria-hidden', 'true');
  g.inert = true;
  for (const n of dlg.childNodes) g.append(n.cloneNode(true));
  g.querySelectorAll('[id], [name]').forEach(e => { e.removeAttribute('id'); e.removeAttribute('name'); });
  g.style.cssText = `display:block;position:fixed;inset:auto;margin:0;left:${r.left}px;top:${parseFloat(dlg.style.top) || 0}px;width:${r.width}px;height:${dlg.offsetHeight}px;max-height:none;translate:0 ${Math.round(sheetOffset)}px`;
  document.body.append(g);
  const alt = [...dlg.querySelectorAll('*')], neu = [...g.querySelectorAll('*')];
  alt.forEach((e, i) => { if ((e.scrollTop || e.scrollLeft) && neu[i]) { neu[i].scrollTop = e.scrollTop; neu[i].scrollLeft = e.scrollLeft; } });
  sheetGhostElement = g;
  const weg = () => { g.remove(); if (sheetGhostElement === g) sheetGhostElement = null; };
  const a = bewegungRuhig() ? g.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, easing: 'ease-out', fill: 'forwards' })
    : g.animate([{ translate: `0 ${Math.round(sheetOffset)}px` }, { translate: `0 ${Math.round(sheetClosedOffset())}px` }], { duration: GLEIT_ZU_MS, easing: GLEIT_ZU, fill: 'forwards' });   // R-1.12 (seit 4.57.0): 0,25 s ease-in-out
  a.onfinish = weg; a.oncancel = weg;
}
// geschlossen: die Abdunkelung geht, gleichzeitig mit dem Abbild
function dismissSheet() {
  const H = document.documentElement;
  if (!H.classList.contains('sheet-open')) return;
  sheetDrag = null;
  stopSheet();
  const von = sheetFrame(sheetOffset);
  H.classList.remove('sheet-dragging');
  if (!von.schleier) return hideSheet();
  animateSheet([[sheetScrim, { opacity: von.schleier }, { opacity: 0 }]],
    bewegungRuhig() ? 200 : GLEIT_ZU_MS, bewegungRuhig() ? 'ease-out' : GLEIT_ZU, hideSheet);   // R-1.12 (seit 4.57.0): gleich mit dem Abbild (bis 4.56.0 0,38 s)
}
const dlgSchliessen = dlg.close.bind(dlg);
dlg.close = v => { createSheetGhost(); dlgSchliessen(v); };
// Häkchen in <form method="dialog">: der Browser schließt nach dem submit-Ereignis
dlg.addEventListener('submit', e => { if (!e.defaultPrevented && e.target.getAttribute?.('method') === 'dialog') createSheetGhost(); });
dlg.addEventListener('close', () => { if (!dlg.open) dismissSheet(); });
// Drehen bzw. anderer Aufbau mit offenem Fenster: bleibt offen in der Mitte (APD-72/D-15, APD-151/M-11; placeDialogs stellt es)
window.addEventListener('resize', () => {
  if (!dlg.open) return;
  document.documentElement.classList.add('sheet-open');
  if (!sheetRun && !sheetDrag?.aktiv) setSheetOffset(sheetOffset);
});
const sheetCloseButton = () => dlg.querySelector('#dlgX');
// wie das x (Ziehen): mit Änderungen fragt die Sprechblase am x
function closeSheetLikeButton() { const x = sheetCloseButton(); if (x) highlight.click(x); else dlg.close('cancel'); }
const outsideSheet = e => { if (e.target !== dlg) return false; const r = dlg.getBoundingClientRect();
  return e.clientY < r.top || e.clientY > r.bottom || e.clientX < r.left || e.clientX > r.right; };
// Antippen der Abdunkelung schließt nicht, auf iPad und iPhone (wie iPadOS; seit 5.0.0, APD-151/J-3 Nr. 4 – bis 4.71.1 am iPhone wie x)
window.addEventListener('click', e => { if (sheetClickLock.take()) { e.preventDefault(); e.stopPropagation(); } }, true);
window.addEventListener('pointerdown', e => { if (e.isPrimary) sheetClickLock.release(); }, true);
// steht der Inhalt unter dem Finger schon ganz oben? (auch Bereiche mit eigenem senkrechten Rollen)
function sheetScrolledToTop(t) {
  for (let e = t; e && e !== dlg; e = e.parentElement) if (e.scrollTop > 0 && e.scrollHeight > e.clientHeight + 1) return false;
  return true;
}
const sheetFocusedField = () => { const a = document.activeElement; return dlg.contains(a) && a.matches?.(FELD) ? a : null; };
dlg.addEventListener('pointerdown', e => {
  sheetDrag = null;
  if (!dlg.open || !e.isPrimary || e.button > 0 || outsideSheet(e) || document.querySelector('.pop, .menu')) return;
  if (e.target.closest?.('[data-eigene-geste], input[type=range], .pop, .menu')) return;
  sheetDrag = { id: e.pointerId, x0: e.clientX, y0: e.clientY, o: sheetOffset, kopf: !!e.target.closest('.dlg-head'), t: e.target, aktiv: false,
    feld: sheetFocusedField() ? e.target.closest?.(FELD) : null, spur: [[e.timeStamp, e.clientY]] };
});
function sheetDragAllowed(z, dx, dy) {
  if (dy <= 0 || Math.abs(dy) <= Math.abs(dx) * SHEET_VERTICAL) return false;
  if (z.feld) return !(z.feld.scrollTop > 0 && z.feld.scrollHeight > z.feld.clientHeight + 1);   // APD-71: Feld bei offener Tastatur
  return z.kopf || sheetScrolledToTop(z.t);
}
// Ist der Zug entschieden, verhindert touchmove das Rollen (Safari entscheidet sonst selbst, 13)
dlg.addEventListener('touchmove', e => {
  const z = sheetDrag, t = e.touches?.[0];
  if (!z || !t || z.nurTastatur) return;
  if (e.cancelable && (z.aktiv || (Math.abs(t.clientY - z.y0) > 1 && sheetDragAllowed(z, t.clientX - z.x0, t.clientY - z.y0)))) e.preventDefault();
}, { passive: false });
window.addEventListener('pointermove', e => {
  const z = sheetDrag;
  if (!z || e.pointerId !== z.id) return;
  // seit 4.32.2 (APD-73, P-69/3): ein Zug, der das Blatt nicht zieht (zuerst nach oben oder waagerecht), bleibt bei offener Tastatur
  // beobachtet – geht der Finger danach mindestens 8 px unter seinen höchsten Punkt, deutlich senkrecht, schließt die Tastatur (wie iOS);
  // der Inhalt rollt dabei weiter (touchmove bleibt frei). Gemessen am Rand: 244 → 76 → 302, entschieden war nach 8 px ‚nach oben‘.
  if (z.nurTastatur) {
    if (e.clientY < z.hy) { z.hx = e.clientX; z.hy = e.clientY; }
    const hx = e.clientX - z.hx, hy = e.clientY - z.hy;
    if (hy >= SHEET_DECISION && hy > Math.abs(hx) * SHEET_VERTICAL) { sheetFocusedField()?.blur(); sheetDrag = null; }
    return;
  }
  const dx = e.clientX - z.x0, dy = e.clientY - z.y0;
  if (!z.aktiv) {
    if (Math.abs(dx) < SHEET_DECISION && Math.abs(dy) < SHEET_DECISION) return;
    // nach unten ziehen schließt die Tastatur (wie iOS) – im gerollten Inhalt rollt er weiter, am Kopf, auf einem Feld bzw. ganz oben
    // folgt das Blatt
    if (dy > Math.abs(dx) * SHEET_VERTICAL) sheetFocusedField()?.blur();
    if (!sheetDragAllowed(z, dx, dy)) { sheetDrag = sheetFocusedField() ? Object.assign(z, { nurTastatur: true, hx: e.clientX, hy: Math.min(e.clientY, z.y0) }) : null; return; }
    z.aktiv = true;
    sheetClickLock.begin();
    stopSheet();
    z.o = sheetOffset;
    document.documentElement.classList.add('sheet-dragging');
    try { dlg.setPointerCapture(e.pointerId); } catch {}
  }
  if (e.cancelable) e.preventDefault();
  sheetFocusedField()?.blur();                              // während des Ziehens bekommt kein Feld den Fokus (WebKit mit Maus)
  z.spur.push([e.timeStamp, e.clientY]);
  if (z.spur.length > 8) z.spur.shift();
  let o = z.o + dy;
  if (o < 0) o = -Math.pow(-o, 0.7);               // über ‚groß‘ hinaus: Gummiband
  z.roh = o;                                        // ungebremst – danach wird entschieden
  if (o > 0 && sheetDirty?.()) o *= SHEET_RESISTANCE;       // mit Änderungen zäh: es schließt nicht
  setSheetOffset(o);
}, { passive: false });
function releaseSheet(e, abbruch) {
  const z = sheetDrag;
  if (!z || e.pointerId !== z.id) return;
  sheetDrag = null;
  if (!z.aktiv) return;
  document.documentElement.classList.remove('sheet-dragging');
  sheetFocusedField()?.blur();
  sheetClickLock.begin(); sheetClickLock.end();   // APD-108: bis 400 ms nach dem Loslassen genau ein Klick
  const spur = z.spur.filter(([t]) => t >= e.timeStamp - 100);
  const tempo = spur.length > 1 && spur.at(-1)[0] > spur[0][0] ? (spur.at(-1)[1] - spur[0][1]) / (spur.at(-1)[0] - spur[0][0]) : 0;   // px/ms nach unten
  const wohin = (z.roh ?? sheetOffset) + tempo * SHEET_RUNOUT, zu = sheetClosedOffset();
  if (abbruch || Math.abs(wohin) <= Math.abs(zu - wohin)) { glideSheet(0); return; }
  if (sheetDirty?.()) { glideSheet(0); setTimeout(() => { if (dlg.open) closeSheetLikeButton(); }, 260); return; }
  glideSheet(zu, () => { closeSheetLikeButton(); if (dlg.open) glideSheet(0); });   // R-1.12 (seit 4.57.0): Rest anteilig in glideSheet (bis 4.56.0 0,18–0,36 s)
}
window.addEventListener('pointerup', e => releaseSheet(e, false), true);
window.addEventListener('pointercancel', e => releaseSheet(e, true), true);

/* ---------- Tastatur und sichtbarer Bereich ---------- */

// Das Fenster steht still, bis der Klick da ist (Fund 0069/F-1, R-4.4): Beim Drücken verliert das Feld den Fokus, und das beim Schreiben gewachsene Fenster rückte sofort in
// die Mitte. Der Klick ging dann neben die Schaltfläche, Häkchen und Kästchen brauchten einen zweiten Tipp (iPad mit angeschlossener Tastatur; ist die Bildschirmtastatur
// offen, blieb es schon stehen). Safari schickt mousedown, mouseup und click am Touchscreen erst nach pointerup, darum endet es mit dem Klick, spätestens 400 ms danach.
let dlgPressed = false, dlgPressTimer = 0;
const endDlgPress = () => { clearTimeout(dlgPressTimer); if (!dlgPressed) return; dlgPressed = false; if (dlg.open) placeDialogs(); };
dlg.addEventListener('pointerdown', () => { clearTimeout(dlgPressTimer); dlgPressed = true; }, true);
for (const t of ['pointerup', 'pointercancel']) addEventListener(t, () => { if (dlgPressed) { clearTimeout(dlgPressTimer); dlgPressTimer = setTimeout(endDlgPress, 400); } }, true);
addEventListener('click', () => { if (dlgPressed) setTimeout(endDlgPress); }, true);

// Bei offener Tastatur verkleinert und verschiebt Safari den sichtbaren Bereich. Kopfzeile, Tabellenkopf
// und alle Fenster richten sich danach: die Kopfzeilen bleiben sichtbar, nur der Inhalt scrollt.
// Seit 4.28.1 (APD-36, Safari-Eigenheit APD-36/S-3): Höhe der Seite ohne Tastatur = innerHeight + scrollY – verschiebt Safari den sichtbaren
// Bereich, wird innerHeight um genau so viel kleiner. Daraus der Abstand der Tastatur vom unteren Rand (Kapsel) und ob sie offen ist.
// Mit Rollbereich rollt die Seite selbst nie – scrollY ist dann nur Safaris Verschiebung (ohne Rollbereich rollt das Fenster).
function seitenHoehe() { return innerHeight + (scrollview.element ? Math.max(0, scrollY) : 0); }
function kbOffen() { return !!window.visualViewport && visualViewport.height < seitenHoehe() - 80; }
// Felder, die eine Tastatur öffnen (Datum, Uhrzeit, Auswahl und Schalter öffnen keine)
const FELD = 'textarea, input:not([type=date],[type=time],[type=datetime-local],[type=month],[type=checkbox],[type=radio],[type=button],[type=submit],[type=reset],[type=range],[type=color],[type=file],[type=hidden]):not([readonly])';
let dlgFest = 0;   // seit 4.28.1: Höhe des Fensters vor dem Antippen (seit 5.0.0 auch am iPhone, APD-151) – der Platz unter dem Inhalt macht es nicht höher
// R-1.7 (seit 4.29.0, APD-63): sichere Ränder in px – aus den Variablen --safe-… (design.css), über ein unsichtbares Element gelesen
let safeEl = null;
function safeRand() {
  if (!safeEl) { safeEl = document.createElement('div'); safeEl.setAttribute('aria-hidden', 'true');
    safeEl.style.cssText = 'position:fixed;left:0;top:0;width:0;height:0;visibility:hidden;pointer-events:none;padding:var(--safe-top) var(--safe-right) var(--safe-bottom) var(--safe-left)';
    document.body.append(safeEl); }
  const c = getComputedStyle(safeEl);
  return { top: parseFloat(c.paddingTop) || 0, bottom: parseFloat(c.paddingBottom) || 0, left: parseFloat(c.paddingLeft) || 0, right: parseFloat(c.paddingRight) || 0 };
}
function drehRestWeg() {
  if (window.visualViewport && scrollY > 0 && (scrollview.element || document.documentElement.scrollHeight <= innerHeight + 1) && !kbOffen() && !document.activeElement?.matches?.(FELD)) scrollTo(0, 0);
}
// Abstand des Fensters über der offenen Tastatur: 10 px; ist der sichtbare Bereich sehr niedrig (iPhone quer, etwa 120 px), 0 – sonst passten ein Feld
// und seine Fokus-Umrandung nicht mehr in den Inhalt (R-4.5; seit 5.0.0, APD-151/M-8, M-20 – bis 4.71.1 reichte das Blatt dort unter die Tastatur)
const kbAbstand = h => h < 200 ? 0 : 10;
// turning (seit 5.12.0, APD-168): aufgerufen vom resize beim Drehen (keepTurning) – das Fenster steht sofort an der neuen Lage, ein Gleiten (.gleitet) endet
function placeDialogs({ turning = false } = {}) {
  const vv = window.visualViewport;
  // APD-129 (seit 4.59.1, Messung 14.11.2026 arbeit/APD-129/messung-2026-11-14-0948.txt, iPhone vom Home-Bildschirm): nach dem Zurückdrehen auf hoch
  // lässt Safari die Seite um die Statusleiste verschoben (scrollY und offsetTop 62) – ohne Tastatur. Mit Rollbereich rollt die Seite nie; ohne
  // Tastatur und ohne Feld mit Fokus zurück auf 0, sonst stünde die App 62 px tiefer, als Safari die Antippflächen rechnet (Designrichtlinie 13).
  // Ohne Rollbereich (iPhone-Startliste) ebenso, wenn die Seite gar nicht rollen kann
  randOben();
  drehRestWeg();
  // APD-115/N-11 (Messung 07.11.2026): beim Schließen der Tastatur setzt Safari scrollY sofort auf 0, meldet offsetTop aber noch bis zu 400 ms
  // alt (iPhone) – mit Rollbereich ist scrollY nur Safaris Verschiebung, darum zählt der kleinere Wert
  const top = vv ? Math.max(0, scrollview.element ? Math.min(vv.offsetTop, scrollY) : vv.offsetTop) : 0;
  const h = vv ? vv.height : innerHeight;
  const root = document.documentElement.style;
  const dTop = top - (placeDialogs.top ?? top); placeDialogs.top = top;
  root.setProperty('--vv-top', top + 'px');
  // APD-28 (B1): der Rahmen ist so hoch wie der sichtbare Bereich und endet über der Tastatur.
  root.setProperty('--vv-h', Math.round(h) + 'px');
  // Abstand der Tastatur vom unteren Rand: die untere Leiste (iPhone) und die Kapsel bleiben darüber sichtbar.
  root.setProperty('--vv-bottom', Math.max(0, Math.round(seitenHoehe() - top - h)) + 'px');
  // Fenster (seit 4.29.0, 3 APD-63/S-6; seit 5.0.0 auch am iPhone, APD-151): oben und unten mindestens 10 px, aber nie unter Statusleiste oder
  // Home-Leiste (bei offener Tastatur liegt die Home-Leiste unter ihr)
  const s = safeRand(), oben = Math.max(10, s.top), unten = kbOffen() ? kbAbstand(h) : Math.max(10, s.bottom);
  const max = h - oben - unten;
  // seit 5.0.0 (APD-151/M-8, M-20): das Fenster steht bei offener Tastatur über ihr, auch am iPhone quer (sichtbar etwa 126 px) – bis 4.71.1 war es
  // mindestens 200 px hoch und reichte dort unter die Tastatur; jetzt mindestens so hoch wie Kopf und eine Zeile (80 px)
  root.setProperty('--dlg-max', Math.max(80, dlgFest ? Math.min(max, dlgFest) : max) + 'px');
  // Die Meldung (#msg, AD-Bean alert) stellt sich seit 4.70.2 (P-124/F-1) selbst (layout(): Breite, Höhe, Lage) – hier nur das Fenster (#dlg)
  [dlg].forEach(d => {
    if (!d.open) return;
    // Fenster im sichtbaren Bereich zentrieren (bei offener Tastatur oberhalb der Tastatur). Seit 4.28.1 (APD-36): steht es dort
    // schon ganz, bleibt es stehen – auch nach dem Schließen der Tastatur, solange ein Feld darin den Fokus hat.
    d.style.margin = '0 auto';
    d.style.bottom = 'auto';
    if (turning && d.classList.contains('gleitet')) { clearTimeout(viewportResized.t); d.classList.remove('gleitet', 'runter'); }   // APD-168: beim Drehen nicht gleiten
    // APD-115/N-11: eine Verschiebung durch Safari (offsetTop ändert sich) gleicht das Fenster im selben Augenblick aus – gleiten (.gleitet) nur
    // für den Rest (Tastatur auf und zu); sonst springt es erst mit Safari weg und gleitet dann zurück
    if (dTop && d.style.top) { const g = d.classList.contains('gleitet'); d.classList.remove('gleitet');
      d.style.top = Math.round(parseFloat(d.style.top) + dTop) + 'px'; void d.offsetHeight; if (g) d.classList.add('gleitet'); }
    const jetzt = parseFloat(d.style.top), ganz = jetzt >= top + oben - 1 && jetzt + d.offsetHeight <= top + h - unten + 1;
    if (ganz && dlgPressed) return;   // solange im Fenster gedrückt wird, bleibt es stehen (Fund 0069/F-1)
    if (ganz && (kbOffen() || d.contains(document.activeElement) && document.activeElement.matches(FELD))) return;
    // Mitte (R-4.6, seit 5.0.0 auch am iPhone hoch und quer, APD-151 – Gegenprobe APD-151/M-18 setzt es hier am iPhone wieder unten an)
    d.style.top = Math.round(top + oben + Math.max(0, (h - oben - unten - d.offsetHeight) / 2)) + 'px';
  });
  alertLayouts.forEach(layout => layout());
}
placeDialogs();   // --vv-h (Höhe des Rahmens, APD-28) gleich beim Start
// Seit 4.9.1 (R-4.5): wächst ein Fenster nach dem Öffnen (Inhalt, Textfelder), wird es neu platziert –
// es ragt nie über den Bildschirm hinaus.
if (window.ResizeObserver) new ResizeObserver(() => { if (dlg.open) placeDialogs(); }).observe(dlg);   // #msg: eigener ResizeObserver der AD-Bean alert (seit 4.70.2)

// R-4.5 Tastatur ohne Springen (seit 4.28.1, APD-36, Testfall-Liste arbeit/APD-36 Testfall-Liste.md Abschnitt 8, Muster 9 am Gerät 10 von 10 still).
// Safari verschiebt den sichtbaren Bereich (und mit ihm alle Leisten), wenn das Feld beim Fokus unter der künftigen Tastatur liegt,
// und liest diese Lage beim Fokus, bevor die App etwas tun kann (Designrichtlinie 13, APD-36/S-1, APD-36/S-7). Deshalb:
// - Die Berührung bleibt bei Safari. Sobald ein Feld den Fokus hat (focusin), rollt sein Bereich (Inhalt bzw. Fenster) es in die obere
//   Hälfte des künftig sichtbaren Bereichs; ist die Tastatur noch zu, bekommt es danach sofort einen neuen Fokus (blur + focus, noch
//   in der Berührung) – Safari liest die Lage dann neu und verschiebt nichts (APD-36/S-8). Bei offener Tastatur (Feld wechseln) kein neuer
//   Fokus: die Tastatur würde flackern. Die Ereignisse des neuen Fokus sieht die App nicht (sonst z. B. ‚Pflichtfeld‘ beim ersten Antippen).
// - Der Klick, den Safari danach an derselben Stelle auslöst, trifft dort jetzt etwas anderes – er wird unterdrückt.
// - Safari stellt den Inhalt beim Erscheinen der Tastatur auf den Stand vor dem Rollen zurück (APD-36/S-9, nur im Inhalt): die App rollt ihn
//   im scroll-Ereignis sofort wieder hin (Rückstellung, solange das Feld den Fokus hat, höchstens 1,5 s; Wischen beendet sie).
// - Platz unter dem Inhalt: beim Antippen so viel wie nötig, bei jeder Meldung von Safari genau so viel, dass der Rollstand bleibt;
//   nach dem Schließen der Tastatur schrumpft er beim Rollen wieder (nur der Platz, nie scrollTop – das bräche das sanfte Rollen ab).
// - Die Tastaturhöhe vor dem ersten Öffnen ist geschätzt (am Gerät gemessen) und wird je Gerät, Lage und Tastaturart gemerkt.
// Nur bei Berührung oder offener Tastatur – am Rechner mit Maus rollt nichts vorab.
const SCHAETZUNG = { 'iPhone hoch text': 403, 'iPhone hoch ziffern': 376, 'iPhone quer text': 276, 'iPhone quer ziffern': 232,
  'iPad quer text': 428, 'iPad quer ziffern': 428, 'iPad hoch text': 340, 'iPad hoch ziffern': 340 };
const KB_SPEICHER = 'appdesign.tastatur';
let kbGemerkt = {}; try { kbGemerkt = JSON.parse(localStorage.getItem(KB_SPEICHER) || '{}') || {}; } catch {}
const kbSchluessel = f => `${Math.min(screen.width, screen.height) < 500 ? 'iPhone' : 'iPad'} ${innerWidth > seitenHoehe() ? 'quer' : 'hoch'} ${
  /^(decimal|numeric)$/.test(f.getAttribute('inputmode') || '') ? 'ziffern' : 'text'}`;
const kbHoehe = f => kbGemerkt[kbSchluessel(f)] ?? SCHAETZUNG[kbSchluessel(f)] ?? Math.round(seitenHoehe() / 2);
function kbMerken(f) {
  const k = kbSchluessel(f), h = Math.round(seitenHoehe() - visualViewport.height);
  if (kbGemerkt[k] === h) return;
  kbGemerkt[k] = h;
  try { localStorage.setItem(KB_SPEICHER, JSON.stringify(kbGemerkt)); } catch {}
}
const behaelter = f => f.closest('.dlg-body, #app > .rolle');
// Platz unter dem Inhalt: --platz verlängert den Platzhalter am Ende (::after, design.css) – ein Innenabstand machte den Bereich selbst
// höher als seinen Platz (APD-33)
const platzVon = c => parseFloat(c?.style.getPropertyValue('--platz')) || 0;
const reserveSpace = (c, px) => { c.style.setProperty('--platz', Math.max(0, Math.ceil(px)) + 'px'); };
// genau so viel Platz, dass der Rollstand bleibt
function knapp(c) {
  const y = c.scrollTop;
  reserveSpace(c, y + c.clientHeight - (c.scrollHeight - platzVon(c)));
  c.scrollTop = y;
}
// rollen, notfalls mit Platz darunter
function scrollBy(c, d) {
  d = Math.round(d);
  if (!d) return;
  const fehlt = c.scrollTop + d - (c.scrollHeight - c.clientHeight);
  if (fehlt > 0) reserveSpace(c, platzVon(c) + fehlt);
  c.scrollTop += d;
}
// seit 4.32.2 (APD-73, P-69/3 quer): wie weit Fokus-Umrandung und Schatten des Felds über seine Oberkante reichen (berechneter Stil) –
// so viel Abstand hält es zum oberen Rand seines Bereichs, sonst schneidet der Rollbereich sie ab (bis 5.20.0 Schatten 25 px, seit 5.21.0 nach oben nur die feine Linie)
function fokusRand(f) {
  const c = getComputedStyle(f);
  let n = c.outlineStyle !== 'none' ? (parseFloat(c.outlineWidth) || 0) + (parseFloat(c.outlineOffset) || 0) : 0;
  for (const s of c.boxShadow === 'none' ? [] : c.boxShadow.replace(/\([^)]*\)/g, '').split(',')) {
    if (/inset/.test(s)) continue;
    const [, y = 0, blur = 0, spread = 0] = (s.match(/-?[\d.]+px/g) || []).map(parseFloat);
    n = Math.max(n, blur + spread - y);
  }
  return Math.ceil(n);
}
// ---------- Seit 4.56.0 (APD-115/V-3, R-4.5): wie Apple nur so weit rollen, dass das Feld über der Tastatur liegt ----------
// - einzeilig bzw. passt das Feld ganz: es endet 16 px über der Tastatur (im Inhalt 28 px – Safari verschiebt sonst, APD-36/S-5 ABSTAND 24);
// - mehrzeilig und zu hoch: die Zeile mit dem Cursor und eine halbe Zeile darunter (beim Aktivieren die letzte, R-5.11 – seit 4.57.0, APD-126/W-6);
// - Feld wechseln bei offener Tastatur genauso (ganz sichtbar: nichts) – den Fokus setzt ui.js dann selbst (APD-115/W-4, unten bei ‚touchend‘);
// - nie höher als Umrandung und Schatten unter dem oberen Rand des Bereichs (fokusRand). ≤ 0: nichts rollen.
const zeilenHoehe = f => { const s = getComputedStyle(f), lh = parseFloat(s.lineHeight); return Number.isFinite(lh) ? lh : parseFloat(s.fontSize) * 1.45; };
// Zeile mit dem Cursor (Bildschirm): Spiegel mit dem Text bis zum Cursor
function cursorZeile(f, y) {
  const r = f.getBoundingClientRect(), s = getComputedStyle(f), lh = zeilenHoehe(f), pt = parseFloat(s.paddingTop) + parseFloat(s.borderTopWidth);
  if (y != null && y >= r.top && y <= r.bottom) {
    const n = Math.max(0, Math.floor((y - r.top - pt) / lh));
    return { top: r.top + pt + n * lh, bottom: r.top + pt + (n + 1) * lh, lh };
  }
  const m = document.createElement('div');
  for (const k of ['boxSizing', 'width', 'fontFamily', 'fontSize', 'fontWeight', 'lineHeight', 'letterSpacing', 'paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft',
    'borderTopWidth', 'borderRightWidth', 'borderBottomWidth', 'borderLeftWidth', 'borderStyle', 'textIndent', 'wordSpacing', 'tabSize']) m.style[k] = s[k];
  Object.assign(m.style, { position: 'absolute', visibility: 'hidden', top: '0', left: '-9999px', whiteSpace: 'pre-wrap', overflowWrap: 'break-word', height: 'auto' });
  m.textContent = f.value.slice(0, f.selectionEnd ?? f.value.length);
  const mark = document.createElement('span'); mark.textContent = '\u200b'; m.appendChild(mark);
  document.body.appendChild(m);
  const top = r.top + parseFloat(s.borderTopWidth) + mark.offsetTop - f.scrollTop;
  m.remove();
  return { top, bottom: top + lh, lh };
}
function noetig(f, c) {
  const offen = kbOffen(), kb = offen ? seitenHoehe() - visualViewport.height : kbHoehe(f), sichtbar = seitenHoehe() - kb;
  const r = f.getBoundingClientRect(), b = c.getBoundingClientRect(), rand = Math.max(4, fokusRand(f)), d = c.closest('dialog');
  const abstand = d ? 16 : 28;
  // Fenster: es gleitet mit der Tastatur in die Mitte darüber (placeDialogs) – zählt dort; Safari liest die Lage aber jetzt (APD-36/S-7)
  let dy = 0, untenNachher = Math.min(sichtbar, b.bottom);
  if (d && !offen) {
    const s = safeRand(), o = Math.max(10, s.top), dr = d.getBoundingClientRect(), u = kbAbstand(sichtbar), dh = Math.min(d.offsetHeight, sichtbar - o - u);   // wie placeDialogs bei offener Tastatur
    const neu = o + Math.max(0, (sichtbar - o - u - dh) / 2);
    dy = neu - dr.top; untenNachher = Math.min(sichtbar, neu + dh - (dr.bottom - b.bottom));
  }
  const oben = b.top + dy + rand, unten = untenNachher - abstand, jetzt = Math.min(sichtbar, b.bottom) - (d ? 0 : abstand);
  let n;
  if (f.tagName === 'TEXTAREA' && r.height > unten - oben) {
    const z = cursorZeile(f);   // seit 4.57.0 (APD-126/W-6): beim Aktivieren die letzte Zeile – der Cursor steht am Ende (R-5.11)
    n = Math.min(z.bottom + z.lh / 2 + dy - unten, z.top + dy - oben);
  } else if (r.height > unten - oben) n = r.top + dy - oben;
  else n = Math.max(r.bottom + dy - unten, r.bottom - jetzt);
  return n;
}
// Feld ganz über der Tastatur (R-4.5, seit 4.28.0): 16 px darüber; reicht der Platz nicht, oben unter Kopf- bzw. Suchzeile mit Platz für
// Umrandung und Schatten (seit 4.32.2, fokusRand).
// Rahmen und Fenster enden über der Tastatur – Feld und Bereich werden gegeneinander gemessen (Safari wie Chromium). Gleitet das
// Fenster noch, zählt seine neue Lage.
function feldZeigen(f) {
  const c = behaelter(f);
  if (!c) return;
  const d = f.closest('dialog'), dy = d ? (parseFloat(d.style.top) || 0) - d.getBoundingClientRect().top : 0;
  const r = f.getBoundingClientRect(), b = c.getBoundingClientRect(), oben = b.top + dy, unten = b.bottom + dy - 16, ro = r.top + dy, ru = r.bottom + dy;
  const rand = fokusRand(f);
  if (f.tagName === 'TEXTAREA' && r.height > unten - oben - rand) {
    // APD-115 V-3: mehrzeilig, passt nicht ganz – die Zeile mit dem Cursor und eine halbe Zeile darunter über der Tastatur
    // Reicht der Platz nicht für beides (am iPhone quer, Inhalt etwa 74 px), bleibt die Zeile mit dem Cursor oben unter Umrandung und Schatten – wie
    // noetig (seit 5.0.0, APD-151); sonst rollte jeder Aufruf wieder anders, ein zweiter Schub bei der nächsten Meldung von Safari
    const z = cursorZeile(f), zo = z.top + dy, zu = z.bottom + z.lh / 2 + dy, u = Math.min(unten, visualViewport.offsetTop + visualViewport.height - 16);
    if (zu > u) scrollBy(c, Math.min(zu - u, zo - oben - rand)); else if (zo < oben + rand) scrollBy(c, zo - oben - rand);
  }
  else if (r.height > unten - oben - rand) { if (Math.abs(ro - oben - rand) > 1) scrollBy(c, ro - oben - rand); }
  else if (ru > unten) scrollBy(c, ru - unten);
  // seit 5.21.0 (APD-186): höchstens so weit, dass das Feld 16 px über dem Ende bleibt – sonst folgte bei wenig Platz ein zweiter Schub (‚ru > unten‘)
  else if (ro < oben + rand) scrollBy(c, ro - oben - Math.min(Math.max(16, rand), unten - oben - r.height));
}
let tap = null, neuFokus = false, touchedAt = -1e9, scrolled = null, fieldHold = null, kbWar = false, nachKb = null;
// die Ereignisse des neuen Fokus nicht an die App weitergeben (Safari-Modell und Safari selbst lesen die Lage vorher, auf window)
['focusout', 'blur', 'focusin', 'focus'].forEach(t => document.addEventListener(t, e => { if (neuFokus) e.stopImmediatePropagation(); }, true));
// jede neue Berührung bzw. jeder Klick mit Maus oder Trackpad beginnt hier (pointerdown kommt vor dem Fokus) – erst der Klick derselben
// Berührung, die das Feld fokussiert hat, wird unterdrückt
addEventListener('touchstart', e => { touchedAt = performance.now(); scrolled = null; fieldHold = null; tap = { y: e.touches?.[0]?.clientY, t: touchedAt }; }, { capture: true, passive: true });
addEventListener('pointerdown', e => { scrolled = null; fieldHold = null; if (e.pointerType !== 'touch') tap = { y: e.clientY, t: performance.now() }; }, { capture: true, passive: true });
// seit 5.24.0 (R-4.7): auch jede Taste – ⌘. gleich nach dem Rollen zum Feld löst das x aus, dieser Klick gehört zu keiner Berührung
addEventListener('keydown', () => { scrolled = null; }, true);
addEventListener('touchend', e => {
  if (!kbOffen() || e.changedTouches?.length !== 1 || !tap || performance.now() - tap.t > 800) return;
  const f = e.target.closest?.(FELD), t = e.changedTouches[0];
  if (!f || f === document.activeElement || Math.abs(t.clientY - tap.y) > 10) return;   // nur Antippen, kein Rollen
  if (!behaelter(f)) return;
  e.preventDefault(); f.focus({ preventScroll: true }); measureLine(`W-4 ${messId(f)} Fokus selbst`);
}, { capture: true, passive: false });
addEventListener('focusout', () => { if (!neuFokus) fieldHold = null; }, true);
document.addEventListener('focusin', e => {
  const f = e.target;
  if (!f.matches?.(FELD) || !kbOffen() && performance.now() - touchedAt > 1500) return;
  const c = behaelter(f);
  if (!c) return;
  const n = noetig(f, c);
  measureLine(`V-3 ${messId(f)} rollt ${Math.round(n)}`);
  // seit 5.0.0 (APD-115/M-7, APD-151): Feld wechseln bei offener Tastatur, das neue Feld reicht mit Umrandung und Schatten über den oberen Rand des
  // Bereichs (am iPhone quer endet das Fenster an der Tastatur, sein Inhalt ist nur etwa 74 px hoch) – gleich hier zurückrollen wie feldZeigen, im
  // selben Schub wie das Rollen des Browsers beim Fokus; sonst rollte erst die nächste Meldung von Safari (viewportResized) es zurück, ein zweiter Schub
  // seit 5.16.0 (APD-161/T-10): vorher den Cursor ans Ende (APD-126/W-2 setzt ihn sonst erst danach) – feldZeigen rollt bei einem zu hohen Textfeld zur
  // Cursorzeile, mit dem Cursor am Anfang folgte ein zweiter Schub; eine Auswahl durch die App (select() vor focus()) setzt Safari danach trotzdem
  if (n <= 0) {
    if (kbOffen() && f.getBoundingClientRect().top < c.getBoundingClientRect().top + fokusRand(f) - 1) { field[FIELD_END](f); feldZeigen(f); }
    return;
  }
  if (c.closest('dialog') === dlg && !dlgFest) { dlgFest = Math.round(dlg.offsetHeight); placeDialogs(); }
  reserveSpace(c, seitenHoehe());   // reichlich – gleich danach wieder knapp
  c.scrollTop += n;
  knapp(c);
  scrolled = { f, t: performance.now() };
  fieldHold = { f, c, y: c.scrollTop, bis: performance.now() + 1500 };
  if (kbOffen()) return;
  neuFokus = true;
  try { f.blur(); f.focus({ preventScroll: true }); } finally { neuFokus = false; }
  measureLine(`neu fokussiert ${messId(f)}${document.activeElement === f ? '' : ' Fokus weg'}`);
}, true);
addEventListener('click', e => {
  const g = scrolled;
  scrolled = null;
  if (!g || performance.now() - g.t > 1000 || g.f.contains(e.target)) return;
  e.preventDefault(); e.stopImmediatePropagation();
  measureLine(`klick unterdrückt ${messId(e.target)} (Feld ${messId(g.f)})`);
}, true);
// Rückstellung (APD-36/S-9) und Platz schrumpft (nach dem Schließen der Tastatur, ohne Feld mit Fokus im Bereich)
addEventListener('scroll', e => {
  const c = e.target, h = fieldHold;
  if (h && c === h.c) {
    if (performance.now() > h.bis || document.activeElement !== h.f) fieldHold = null;
    else if (c.scrollTop < h.y - 20) { const alt = Math.round(c.scrollTop); c.scrollTop = h.y; measureLine(`zurückgestellt ${messId(h.f)} ${alt} → ${Math.round(c.scrollTop)}`); return; }
  }
  if (!c.style?.getPropertyValue('--platz') || !c.matches?.('.dlg-body, #app > .rolle') || kbOffen() || c.contains(document.activeElement)) return;
  const pad = platzVon(c), n = Math.ceil(c.scrollTop + c.clientHeight - (c.scrollHeight - pad));
  if (n <= 0) {
    c.style.removeProperty('--platz');
    measureLine(`platz weg ${messId(c)}`);
    if (dlgFest && c.closest('dialog') === dlg) { dlgFest = 0; placeDialogs(); }
  } else if (n < pad) reserveSpace(c, n);
}, { capture: true, passive: true });
document.addEventListener('input', e => {
  const f = e.target;
  if (f.tagName !== 'TEXTAREA' || !kbOffen() || document.activeElement !== f) return;
  requestAnimationFrame(() => { const c = behaelter(f); if (!c) return;
    const d = f.closest('dialog'), dy = d ? (parseFloat(d.style.top) || 0) - d.getBoundingClientRect().top : 0;
    const b = c.getBoundingClientRect(), unten = Math.min(b.bottom + dy, visualViewport.offsetTop + visualViewport.height) - 16, z = cursorZeile(f), zu = z.bottom + z.lh / 2 + dy;
    if (zu > unten) { scrollBy(c, zu - unten); measureLine(`V-3 Cursor ${messId(f)} ${Math.round(zu - unten)}`); } });
});
// Jede Meldung von Safari (Tastatur auf und zu, sichtbarer Bereich verschoben): Rahmen und Fenster neu stellen, ohne dass ein Inhalt
// rutscht – vor dem Wachsen des Rahmens Platz geben, sonst kürzt der Browser den Rollstand. Das Fenster gleitet mit (R-1.12).
// Schließt die Tastatur (iPad: Tastatur-Taste), gibt das Feld den Fokus ab – erneutes Antippen ist dann ein gewöhnliches.
function viewportResized() {
  const cs = [scrollview.element, dlg.open ? dlg.querySelector('.dlg-body') : null].filter(Boolean), y = cs.map(c => c.scrollTop);
  const offen = kbOffen(), f = document.activeElement, feld = f?.matches?.(FELD) ? f : null;
  // R-1.12 (seit 4.57.0, APD-127/B-2): hoch (Tastatur auf) mit der Feder 0,5 s, runter (.runter, Tastatur zu) ease-in-out 0,25 s (design.css).
  // APD-168 (seit 5.12.0, Möglichkeit 1 in arbeit/APD-167 0041 Ursachen Wackler.md, Testfall-Liste APD-168/T-1 bis T-6): gleiten nur mit der Tastatur – wenn
  // sie auf- oder zugeht oder offen ist (Safari verschiebt dann den sichtbaren Bereich); beim Drehen ändert sich nur die Größe, dann nicht. Bis 5.11.0 glitt
  // das Fenster in der kurzen Zwischenphase des Drehens (iPhone vom Home-Bildschirm quer → hoch) Richtung Zwischenlage und von dort zurück. Ein Gleiten,
  // das schon läuft (Tastatur eben zu, Safari meldet die Verschiebung später), läuft weiter.
  if (dlg.open && (offen || kbWar !== offen)) { dlg.classList.add('gleitet'); dlg.classList.toggle('runter', !offen); clearTimeout(viewportResized.t); viewportResized.t = setTimeout(() => dlg.classList.remove('gleitet', 'runter'), GLEIT_AUF_MS + 50); }
  // APD-115/N-13: wächst der Rahmen (Tastatur geht zu), bekommt jeder Rollbereich vorher Platz – sonst nur, wo schon Platz steht; Platz bei jeder
  // Meldung bräche das sanfte Rollen ab (‚Nach oben‘ bei offener Tastatur, APD-36/B-8)
  const waechst = kbWar && !offen, mit = cs.map(c => waechst || platzVon(c) > 0);
  cs.forEach((c, i) => { if (mit[i]) reserveSpace(c, 2000); });
  placeDialogs();
  cs.forEach((c, i) => { if (mit[i]) { c.scrollTop = y[i]; knapp(c); } });
  if (offen && feld) { kbMerken(feld); feldZeigen(feld); }
  if (kbWar && !offen) {
    if (feld) feld.blur();
    if (nachKb) { const fn = nachKb; nachKb = null; fn(); }
  }
  if (!offen) trimDialogSpace();
  kbWar = offen;
}
// R-4.5 (seit 5.0.0, APD-151/M-19, Aufgefallen Nr. 1 im Muster APD-151): nach dem Schließen der Tastatur ist das Fenster wieder so hoch wie vorher,
// ohne leeren Platz unter dem Inhalt. Der Platz, den viewportResized beim Wachsen des Rahmens gibt (APD-115/N-13), machte es bis 4.71.1 bildschirmhoch
// (Safari-Modell, iPad hoch: 454 → 1160 px) – passt der Inhalt ohne ihn, fällt er sofort weg, und das Fenster gleitet zurück in die Mitte (placeDialogs).
// Langer Inhalt behält ihn, bis er beim Rollen schrumpft (wie bisher); ein Feld mit Fokus behält ihn ebenso.
function trimDialogSpace() {
  const c = dlg.open ? dlg.querySelector('.dlg-body') : null, a = document.activeElement, pl = c ? platzVon(c) : 0;
  if (!pl || kbOffen() || (dlg.contains(a) && a.matches?.(FELD)) || c.scrollHeight - pl > c.clientHeight + 1) return;
  c.style.removeProperty('--platz');
  measureLine(`platz weg ${messId(c)} (Tastatur zu)`);
  dlgFest = 0;
  placeDialogs();
}
if (window.visualViewport) ['resize', 'scroll'].forEach(t => visualViewport.addEventListener(t, viewportResized));
// APD-115/N-11: beim Schließen kommt Safaris ‚scroll‘ der Seite (scrollY 0) bis zu 400 ms vor ‚vv resize‘ – mit Rollbereich sofort neu stellen
addEventListener('scroll', e => { if (scrollview.element && (e.target === document || e.target === window) && Math.max(0, scrollY) !== placeDialogs.top) viewportResized(); }, { passive: true });
// Seit 4.28.1 (APD-36, 6n): ‚Nach oben / Ans Ende‘ bei offener Tastatur – das Antippen schließt die Tastatur; gerollt wird erst danach
// (sonst bricht der Ausgleich beim Schließen das sanfte Rollen ab und es braucht ein zweites Antippen), spätestens nach 600 ms.
function nachTastatur(fn) {
  if (!kbOffen()) return fn();
  nachKb = fn;
  setTimeout(() => { if (nachKb === fn) { nachKb = null; fn(); } }, 600);
}

/* ---------- AD-Bean presentation: Stapel (seit 5.0.0, APD-149, R-1.4, R-1.8, R-3.3, R-4.1, R-4.13, R-8.1, R-1.13) ---------- */

// Alles, was erscheint und wieder geht – Fenster, Hinweisfenster, Menü, Untermenü, Sprechblase, laufende Aktion –, liegt auf einem Stapel
// (arbeit/APD-149 Grobentwurf V-3.md 2.2, Muster im Bean-Katalog bis 5.0.0). Die App sagt nur present(…) und dismiss(); Tönung der Quelle
// (sourcehighlight), aria-expanded, Mehr-Icon, Sperre (R-1.4, mit Durchlass in der Kopfzeile), Escape, Fokus und Lage leitet die Bean nach jeder
// Änderung und jedem Neuaufbau selbst ab (derive). Grundsätze H-1 bis H-9: nur ein Menü bzw. eine Sprechblase (H-1), Untermenü eine Ebene (H-2),
// ein Fenster (H-3), Hinweisfenster in einer Warteschlange (H-4), Menü schließt vor Fenster und Hinweis daraus (H-5), Durchlass (H-6, APD-149/J-3),
// nur eine laufende Aktion (H-8), shouldDismiss vor jedem Schließen durch den Nutzer – Escape, Ziehen nach unten, x (H-9).
// Die Navigation (Ebenen mit ‹, navPush/navPop) ist kein Eintrag im Stapel; vor jedem Ebenenwechsel leert sie ihn (APD-149/J-7, S-17).
// ui.js legt die eine Bean für die Seite an (AD.presentation). Prüfung: tests/presentation.mjs (APD-149/S-1 bis S-19, S-24, L-1 bis L-4).
// Seit 5.18.0 (APD-136 Paket 1) ist present der einzige Weg für Menüs, Fenster, Sprechblasen und Meldungen – die alten Wege (openMenu, openDialog, confirmPop,
// choosePop, inform, dlgDirty) und ihre Sonderfälle sind weg. Getönt und freigegeben (sourcehighlight hold/release) wird nur hier. Seit 5.14.0 (APD-149/J-10) kamen die Teile, die bis 5.13.0 nur openMenu hatte: Versionszeile mit langem Drücken (R-1.6), Kontextmenü
// nach dem Loslassen neu ausrichten (R-4.2), langes Menü rollt mit den Pfeiltasten mit (R-4.7), Schalter auch im Untermenü, neue Suche der Quelle beim Drehen.
// Seit 5.15.0 (APD-149/J-13, Stufe 1, L-7, L-10 bis L-12; Prüfung APD-149/S-31 bis S-34): Griff replace(content, opts) – neuer Inhalt im offenen Fenster ohne
// Gleiten, die Abdunkelung bleibt; die Hörer des alten Inhalts bekommen dismiss mit reason 'replaced' und werden entfernt, der Griff bleibt offen, die Quelle
// folgt opts. Ein Fenster mit dirty ohne shouldDismiss fragt beim Schließen mit Änderungen von selbst (x, Escape, ⌘., Ziehen; Sprechblase am x wie der alte
// Weg). dismiss eines Fensters nennt returnValue (wie HTMLDialogElement.returnValue: 'ok' beim Häkchen, 'cancel' bei x bzw. Escape). Der Griff eines Fensters
// hat el (das Dialog-Element). wide (breites Fenster) gab es schon.
const PRESENTATION_KINDS = ['sheet', 'alert', 'menu', 'submenu', 'popover', 'activity'];
const PRESENTATION_MENUS = new Set(['menu', 'submenu']), PRESENTATION_EXPANDS = new Set(['menu', 'submenu', 'popover']);
const presentationEmit = (set, data) => set.forEach(fn => { try { fn(data); } catch (e) { console.error(e); } });
const presentationListen = set => fn => { if (typeof fn !== 'function') return () => {}; set.add(fn); return () => { set.delete(fn); }; };
function createPresentation(root = document.body) {
  const stack = [], queue = [], listeners = { change: new Set(), reject: new Set() };
  let unlock = null, sheetEntry = null, focusTarget = null, acting = false;

  // Quelle über die Kennung (data-command) bzw. sourceItem – nach jedem Neuaufbau neu gesucht (APD-150)
  const sourceFinder = (command, sourceItem) => () => {
    if (sourceItem instanceof Element) return sourceItem.isConnected ? sourceItem : wiederFinden(sourceItem);
    if (typeof sourceItem === 'string' && sourceItem) return root.querySelector(sourceItem);
    return command ? root.querySelector(`[data-command="${CSS.escape(command)}"]`) : null;
  };
  const isShown = el => !!el?.isConnected && el.getClientRects().length > 0;
  const notifyChange = () => presentationEmit(listeners.change, { stack: stack.map(h => h.kind) });
  const expands = h => PRESENTATION_EXPANDS.has(h.kind);

  // Folgen aus dem Stapel: Tönung, aria-expanded, Mehr-Icon, Sperre und Lage – nach jeder Änderung und jedem Neuaufbau, beim Drehen,
  // bei neuer Größe und Tastatur
  function derive() {
    for (const h of stack) {
      const el = h.find();
      if (el !== h.source) { if (h.source) releaseSource(h); h.source = el; }
      if (!el) continue;
      highlightSource(h, el);
    }
    root.querySelectorAll('[data-ad-presentation-source][aria-expanded="true"]').forEach(x => {
      if (!stack.some(h => h.source === x && expands(h))) { x.setAttribute('aria-expanded', 'false'); toggleMore(x, false); }
    });
    // ein Menü ohne Schaltfläche schließt (R-8.1)
    for (const h of stack.filter(h => PRESENTATION_MENUS.has(h.kind) && !isShown(h.source))) remove(h, 'app');
    lockOthers();
    layout();
  }
  function highlightSource(h, el) {
    sourcehighlight.hold(el);
    el.dataset.adPresentationSource = '';
    if (PRESENTATION_MENUS.has(h.kind)) el.setAttribute('aria-haspopup', 'menu');   // R-1.8: auch eine Kachel mit Kontextmenü sagt ‚öffnet Menü‘
    if (expands(h)) el.setAttribute('aria-expanded', 'true');
    if (h.kind === 'menu') toggleMore(el, true);
  }
  function releaseSource(h) {
    const el = h.source; if (!el) return;
    // seit 5.14.0 (APD-149/J-10): hält ein anderer Eintrag dieselbe Quelle (z. B. die Abfrage beim Backup laden über der laufenden Aktion), bleibt sie getönt
    if (stack.some(o => o !== h && o.source === el)) return;
    sourcehighlight.release(el);
    if (expands(h)) el.setAttribute('aria-expanded', 'false');
    if (h.kind === 'menu') toggleMore(el, false);
  }
  // Mehr-Icon (R-4.1) nur bei Wechsel setzen – sonst meldet der MutationObserver den eigenen Tausch immer wieder
  function toggleMore(el, open) { const s = el.querySelector(':scope > svg[data-mehr]'); if (s && s.dataset.adOpen !== String(open)) { s.dataset.adOpen = String(open); mehrKippen(el, open); } }

  // Sperre bei offenem Menü (R-1.4): alles inert außer Menüs, Ebene und der Kopfzeile der Quelle ([data-ad-toolbar]) – Durchlass (H-6, APD-149/J-3, J-5)
  function lockOthers() {
    unlock?.(); unlock = null;
    if (acting) return;   // seit 5.15.0: während act eines Menüeintrags bleibt die Seite frei (choose)
    const menu = stack.find(h => h.kind === 'menu');
    if (!menu) return;
    const free = [menu.layer, ...stack.filter(h => PRESENTATION_MENUS.has(h.kind)).map(h => h.el)];
    const bar = menu.source?.closest('[data-ad-toolbar]');
    if (bar) free.push(bar);
    const path = new Set(); free.forEach(f => { for (let e = f; e && e !== menu.host.parentNode; e = e.parentElement) path.add(e); });
    const locked = [];
    path.forEach(e => { if (free.includes(e)) return; for (const c of e.children) if (!path.has(c) && !c.inert && !/^(SCRIPT|STYLE)$/.test(c.tagName)) { c.inert = true; locked.push(c); } });
    unlock = () => locked.forEach(c => { c.inert = false; });
  }
  // Lage: eine layout() für alle Arten im Stapel; Fenster und Hinweisfenster legt ui.js selbst (placeDialogs, alert), die Sprechblase legt choosePopInner
  function layout() {
    for (const h of stack) {
      if (h.kind === 'menu' && h.source) { placeAt(h.el, h.source, h.align); measureMenu(h.el, h.source); cutOut(h); }
      if (h.kind === 'submenu' && h.source) placeSubmenu(h);
    }
  }
  // Die Ebene deckt die Kopfzeile der Quelle nicht ab (H-6): ein Loch über ihr (clip-path wirkt auch auf das Antippen). Außerhalb schluckt die
  // Ebene den Klick nach dem Schließen weiter (blockingLayer, klickVerschlucken – Safari gibt ihn sonst an die Seite darunter).
  function cutOut(h) {
    const bar = h.source.closest('[data-ad-toolbar]');
    if (!bar) { h.layer.style.clipPath = ''; return; }
    const r = bar.getBoundingClientRect(), W = innerWidth, H = innerHeight;
    h.layer.style.clipPath = `polygon(evenodd, 0 0, ${W}px 0, ${W}px ${H}px, 0 ${H}px, 0 0, ${r.left}px ${r.top}px, ${r.left}px ${r.bottom}px, ${r.right}px ${r.bottom}px, ${r.right}px ${r.top}px, ${r.left}px ${r.top}px)`;
  }
  // Untermenü neben dem Menü, oben bündig mit seinem Eintrag
  function placeSubmenu(h) {
    const s = h.el, m = h.parent.el, b = h.source;
    s.style.maxHeight = ''; s.style.overflowY = '';
    const { L, R, T, B } = popoverMargins(), room = innerHeight - T - B;
    if (s.scrollHeight > room) { s.style.maxHeight = room + 'px'; s.style.overflowY = 'auto'; }
    const growing = m.getAnimations?.().length, ml = parseFloat(m.style.left), w = s.offsetWidth;
    const mr = growing ? { left: ml, right: ml + m.offsetWidth } : m.getBoundingClientRect();
    const top = growing ? parseFloat(m.style.top) + m.clientTop + b.offsetTop - m.scrollTop : b.getBoundingClientRect().top;
    s.style.left = Math.max(L, mr.left - w - 8 >= L ? mr.left - w - 8 : Math.min(mr.right + 8, innerWidth - w - R)) + 'px';
    s.style.top = Math.max(T, Math.min(top, innerHeight - s.offsetHeight - B)) + 'px';
  }

  // Menü bzw. Untermenü aus Einträgen (Befehle über commands.items bzw. fertige Einträge)
  function renderMenu(h, items) {
    const host = h.host;
    h.items = items;
    const el = h.el || document.createElement('div');
    el.className = h.kind === 'submenu' ? 'menu submenu' : 'menu' + (h.align === 'beside' ? ' kontext' : '');
    el.setAttribute('role', 'menu');
    const name = h.kind === 'submenu' ? h.label : h.source?.getAttribute('aria-label') || h.source?.textContent.trim();
    if (name) el.setAttribute('aria-label', name);
    el.innerHTML = menuHtml(items);
    el.querySelectorAll('[data-i]').forEach(b => b.onclick = () => choose(h, items[b.dataset.i], b));
    // R-1.6 (seit 4.40.0, APD-77; im Stapel seit 5.14.0, APD-149/J-10): langes Drücken auf die graue Zeile mit der Version schaltet den Messmodus
    // bis zum Neustart frei – das Menü bleibt offen und zeigt ‚Messung starten‘ an seinem Platz; kurzes Tippen tut nichts
    if (!measureAllowed) el.querySelectorAll('.note.halten').forEach(n => createLongpress(n).on('longpress', () => {   // AD-Bean longpress (APD-135/B-3.3)
      if (measureAllowed || !h.open) return;
      measureAllowed = true;
      renderMenu(h, h.items.flatMap(it => it?.messPlatz ? measureMenuItems(it.messPlatz) : [it]));
      if (h.source) layout(o => o === h || o.parent === h);
    }));
    if (!h.el) {
      h.el = el;
      if (h.kind === 'menu') { h.layer = blockingLayer(() => requestDismiss(h)); host.append(h.layer); }
      host.append(el);
    }
  }
  // Neu füllen bei offenem Menü (revalidate): ein offenes Untermenü bleibt offen und bekommt seine neuen Einträge, Quelle ist der neue Eintrag
  // gleichen Namens; der Fokus bleibt auf dem Eintrag an derselben Stelle (APD-149/S-16)
  function rerenderMenu(h, items) {
    const a = document.activeElement, at = a?.closest?.('.menu'), place = at ? [...at.querySelectorAll('.mi')].indexOf(a) : -1;
    renderMenu(h, items);
    for (const o of stack.filter(o => o.kind === 'submenu' && o.parent === h)) {
      const i = items.findIndex(it => it && it.submenu && it.label === o.label);
      if (i < 0) { remove(o, 'parent'); continue; }
      o.find = () => h.el?.querySelector(`.mi[data-i="${i}"]`) || null;
      renderMenu(o, items[i].submenu);
    }
    if (at?.isConnected && place >= 0) focus(at.querySelectorAll('.mi')[place]);
    derive();
  }
  function choose(h, it, b) {
    if ('schalter' in it) { it.schalter = !it.schalter; b.setAttribute('aria-checked', String(it.schalter)); it.act(it.schalter); return; }   // Schalter, auch im Untermenü: das Menü bleibt offen
    if (it.submenu) {
      const open = stack.find(o => o.kind === 'submenu' && o.parent === h);
      if (open) remove(open, open.source === b ? 'user' : 'replaced', { restoreFocus: open.source === b });
      if (open?.source !== b) bean.present('submenu', it.submenu, { sourceItem: b, label: it.label });
      return;
    }
    // Auswahl: der Befehl läuft, solange das Menü noch offen ist – ein Fenster, Hinweis oder eine Abfrage daraus schließt es (H-5, reason
    // 'replaced') und übernimmt seine Quelle; zeigt der Befehl nichts, schließt das Menü danach (reason 'user', Fokus zurück).
    // seit 5.15.0 (APD-149/J-13): während act ist die Seite frei, damit der Befehl den Fokus setzen kann (z. B. ‚Suchen‘ ins Suchfeld, fertige Einträge
    // anderer Beans); der Fokus geht danach nur zurück auf die Schaltfläche, wenn act ihn nicht woandershin gesetzt hat
    unlock?.(); unlock = null; acting = true;
    const vorher = document.activeElement;
    try { it.act(); } finally {
      acting = false;
      const m = stack.find(o => o.kind === 'menu'), jetzt = document.activeElement;
      const woanders = jetzt !== vorher && jetzt !== document.body && !stack.some(o => PRESENTATION_MENUS.has(o.kind) && o.el?.contains(jetzt));
      if (m) remove(m, 'user', { restoreFocus: !woanders }); else lockOthers();
    }
  }
  // R-4.7: Tasten für das oberste Menü (über den Tastenstapel von ui.js)
  function keys(e) {
    const h = [...stack].reverse().find(o => PRESENTATION_MENUS.has(o.kind)); if (!h) return;
    if (istAbbruch(e)) { verbrauchen(e); requestDismiss(h); return; }
    const mis = [...h.el.querySelectorAll('.mi:not(:disabled)')]; if (!mis.length) return;
    const i = mis.indexOf(document.activeElement), k = e.key;
    const go = j => {
      verbrauchen(e);
      const m = mis[(j + mis.length) % mis.length], l = h.el;
      focus(m);
      // R-4.7 (seit 5.14.0 auch im Stapel, APD-149/J-10, S-24): ein langes Menü rollt mit – der gewählte Eintrag ist immer ganz sichtbar
      if (m.offsetTop < l.scrollTop) l.scrollTop = m.offsetTop;
      else if (m.offsetTop + m.offsetHeight > l.scrollTop + l.clientHeight) l.scrollTop = m.offsetTop + m.offsetHeight - l.clientHeight;
    };
    if (k === 'ArrowDown' || (k === 'Tab' && !e.shiftKey)) return go(i + 1);
    if (k === 'ArrowUp' || (k === 'Tab' && e.shiftKey)) return go(i < 0 ? -1 : i - 1);
    if (k === 'Home') return go(0);
    if (k === 'End') return go(-1);
    if (k === 'ArrowLeft' && h.kind === 'submenu') { verbrauchen(e); remove(h, 'user', { restoreFocus: true }); return; }
    if (i >= 0 && ((k === 'ArrowRight' && mis[i].getAttribute('aria-haspopup')) || k === 'Enter' || k === ' ')) { verbrauchen(e); mis[i].click(); }
  }

  // Schließen durch den Nutzer (daneben tippen beim Menü, Escape, x, Ziehen nach unten): vorher shouldDismiss (H-9)
  // seit 5.15.0 (APD-149/J-13): ohne Rückfrage (shouldDismiss gibt gleich true, z. B. die Standardfrage ohne Änderungen) schließt es sofort – das Ziehen
  // nach unten (releaseSheet) fährt das Blatt sonst noch einmal hoch, bevor es zugeht (APD-127/B-1)
  async function requestDismiss(h) {
    if (!h.open || h.asking) return false;
    if (h.shouldDismiss) {
      h.asking = true;
      let ok = false;
      try { ok = h.shouldDismiss(); if (ok && typeof ok.then === 'function') ok = await ok; } finally { h.asking = false; }
      if (!ok || !h.open) return false;
    }
    remove(h, 'user', { restoreFocus: true });
    return true;
  }
  function remove(h, reason, { restoreFocus = false } = {}) {
    if (!h.open) { const q = queue.findIndex(x => x[0] === h); if (q >= 0) queue.splice(q, 1); return; }
    for (const o of stack.filter(o => o.parent === h)) remove(o, 'parent');
    h.open = false;
    stack.splice(stack.indexOf(h), 1);
    if (PRESENTATION_MENUS.has(h.kind)) {
      if (h.el.isConnected) schrumpfen(h.el, h.source);
      h.el.remove(); h.layer?.remove();
      tastenStapel.splice(tastenStapel.indexOf(keys) >>> 0, stack.some(o => PRESENTATION_MENUS.has(o.kind)) ? 0 : 1);
      document.querySelectorAll('.side-list[data-padded]').forEach(l => { l.style.paddingBottom = ''; delete l.dataset.padded; });
    }
    if (h.kind === 'popover' && h.pop?.isConnected) h.closePop?.(null);   // seit 5.14.0 schließt choosePopInner sie selbst (bis 5.13.0 über ein nachgebildetes Esc)
    // R-1.8: nach Fenster und Hinweisfenster zurück auf die Quelle – nach dem Fokus von ui.js (dessen close-Hörer läuft zuerst)
    // seit 5.15.0 (APD-149/J-13): die Quelle wird erst beim Zurückgeben gesucht – baut die App in ihrem Hörer dismiss neu auf (z. B. render), bekommt die neue
    // Schaltfläche den Fokus (bis 5.14.0 die beim Schließen gefundene, dann schon ersetzte)
    if ((h.kind === 'sheet' || h.kind === 'alert') && reason !== 'replaced') focusTarget = h;
    // seit 5.15.0 (APD-149/J-13): schließt der Stapel das Fenster selbst (x, Escape, dismiss der App), gibt er die Seite gleich frei – das close-Ereignis kommt
    // erst später, die App baut aber schon in ihrem Hörer dismiss neu auf; wie beim Häkchen (und bis 5.14.0 bei dlg.onclose) zuerst Rollstand und oberste Zeile
    // zurück, dann der Neuaufbau (R-7.3)
    if (h.kind === 'sheet') { sheetEntry = null; if (reason !== 'replaced' && dlg.open && !h.closed) { dlg.close('cancel'); unlockPage(); } }
    if (h.kind === 'alert' && !h.closed) alert.close();
    releaseSource(h);
    lockOthers();
    // seit 5.15.0 (L-11): beim Fenster auch returnValue ('ok' beim Häkchen, 'cancel' bei x, Escape und dismiss der App, '' beim Ersetzen)
    presentationEmit(h.listeners.dismiss, h.kind === 'sheet' ? { reason, kind: h.kind, returnValue: dlg.returnValue } : { reason, kind: h.kind });
    if (restoreFocus && PRESENTATION_MENUS.has(h.kind)) fokusZurueck(h.source, h.host);
    if (h.kind === 'alert' && queue.length) { const [q, content, opts] = queue.shift(); show(q, content, opts); }
    notifyChange();
  }

  // seit 5.15.0 (L-10): die Standardfrage eines Fensters mit dirty ohne shouldDismiss – mit Änderungen als Sprechblase am x
  const askDiscard = h => () => !h.dirty?.() || bean.present('popover', { message: 'Die Änderungen in diesem Fenster gehen verloren.',
    buttons: [{ label: 'Änderungen verwerfen', cls: 'danger', value: true }, { label: 'Weiter bearbeiten', value: false }] }, { sourceItem: dlg.querySelector('.dlg-head .hl button:not([hidden])') || dlg.querySelector('#dlgX') }).result.then(v => v === true);
  // Angaben eines Fensters, die replace neu setzt (seit 5.15.0, L-7): Befehl, Quelle, dirty, shouldDismiss bzw. die Standardfrage
  function takeSheetOptions(h, opts) {
    h.command = opts.command || '';
    h.find = opts.from ? (f => () => f())(opts.from.find) : sourceFinder(opts.command, opts.sourceItem);
    h.dirty = opts.dirty || null;
    h.revealSel = typeof opts.sourceItem === 'string' ? opts.sourceItem : '';   // seit 5.15.0: Zeile zum Hervorheben nach dem Schließen (R-7.3)
    h.shouldDismiss = opts.shouldDismiss || (h.dirty ? askDiscard(h) : null);
  }
  // seit 5.15.0 (L-7): neuer Inhalt im offenen Fenster – ohne Gleiten, die Abdunkelung bleibt, der Inhalt beginnt oben (openDialogInner bei offenem Fenster)
  function replaceSheet(h, content, opts = {}) {
    if (h.kind !== 'sheet' || !h.open || sheetEntry !== h) { console.error('presentation: replace nur für das offene Fenster des Stapels'); return h; }
    const before = h.listeners.dismiss;
    h.listeners.dismiss = new Set();
    presentationEmit(before, { reason: 'replaced', kind: h.kind, returnValue: dlg.returnValue });
    takeSheetOptions(h, opts);
    if ('wide' in opts) h.wide = !!opts.wide;
    openDialogInner(content, h.wide);
    wireSheet(h);
    derive();
    notifyChange();
    return h;
  }
  // x, Escape und ⌘. (ui.js drückt dann x) und Ziehen mit Änderungen fragen über shouldDismiss; sheetDirty für das Häkchen (refreshOk) und das zähe Ziehen
  function wireSheet(h) {
    sheetDirty = h.dirty;
    sheetRevealSel = h.revealSel;
    endReveal();   // APD-23: eine laufende Hervorhebung endet, sobald das nächste Fenster aufgeht
    const x = dlg.querySelector('#dlgX');
    if (x) x.onclick = () => requestDismiss(h);
  }
  function createHandle(kind, opts) {
    const h = { kind, command: opts.command || '', open: false, queued: false, source: null, el: null, layer: null, parent: null,
      align: opts.align || 'right', label: opts.label || '', shouldDismiss: opts.shouldDismiss || null, listeners: { dismiss: new Set() },
      wide: !!opts.wide,
      dismiss: () => remove(h, 'app'), on: (name, fn) => name === 'dismiss' ? presentationListen(h.listeners.dismiss)(fn) : () => {},
      replace: (content, o) => replaceSheet(h, content, o) };   // seit 5.15.0 (L-7)
    h.find = sourceFinder(opts.command, opts.sourceItem);
    if (kind === 'sheet') takeSheetOptions(h, opts);
    return h;
  }
  // Hinweisfenster zeigen (AD-Bean alert der Seite ohne Stapel); erfüllt, wenn es zu ist
  const showAlert = (h, content) => alert[OHNE_STAPEL](content.title, content.message, { wide: !!content.wide, action: content.action || null })
    .then(() => { h.closed = true; if (h.open) remove(h, 'user'); });
  function show(h, content, opts) {
    h.open = true; h.queued = false;
    stack.push(h);
    h.source = h.find();
    if (h.kind === 'menu' || h.kind === 'submenu') {
      const a = h.find();
      h.host = (h.kind === 'submenu' ? h.parent.host : a?.closest('dialog')) || document.body;
      const cmds = opts.commands || null, place = h.align === 'beside' ? 'context' : 'menu';
      if (typeof content === 'string' && !cmds) console.error(`presentation: Menü ‚${content}‘ ohne commands`);
      if (typeof content === 'string' && cmds) { h.commands = cmds; h.rerender = () => rerenderMenu(h, cmds.items(content, { place })); }
      renderMenu(h, typeof content === 'string' ? (cmds ? cmds.items(content, { place }) : []) : content);
      if (a && h.kind === 'menu') { placeAt(h.el, a, h.align); measureMenu(h.el, a); wachsen(h.el, a); }   // R-4.13: wächst aus der Schaltfläche bzw. der Kachel (Kontextmenü)
      if (a && h.kind === 'submenu') { placeSubmenu(h); wachsen(h.el, a); }   // R-4.13: wächst aus seinem Menüpunkt
      if (!tastenStapel.includes(keys)) tastenStapel.push(keys);
      focus(h.el.querySelector('.mi:not(:disabled)'));   // V5: Fokus auf den ersten wählbaren Eintrag
      // R-4.2 (seit 4.11.0, im Stapel seit 5.14.0, APD-149/J-10): Kontextmenü (lange drücken) – nach dem Loslassen noch einmal ausrichten; erst
      // dann lässt iOS die Liste sicher rücken
      if (h.kind === 'menu' && h.align === 'beside') {
        const again = () => { document.removeEventListener('pointerup', again, true); document.removeEventListener('touchend', again, true); replaceSoon(); };
        document.addEventListener('pointerup', again, true);
        document.addEventListener('touchend', again, true);
      }
    } else if (h.kind === 'popover') {
      // ohne Quelle bzw. mit einer, die nicht zu sehen ist, steht sie mittig
      const r = choosePopInner(h.find(), content.message, content.buttons || [{ label: 'Ok', value: true }], { feld: content.feld || null });
      h.closePop = r.zu;
      h.result = r.then(v => { if (h.open) remove(h, 'user'); return v; });
      h.pop = [...document.querySelectorAll('.pop')].at(-1);
    } else if (h.kind === 'sheet') {
      sheetEntry = h;
      // H-3 mit Gleiten: das alte Fenster gleitet als Abbild hinaus, das neue gleitet wie beim Öffnen herein; die Abdunkelung bleibt
      const replaced = dlg.open;
      if (replaced) createSheetGhost();
      openDialogInner(content, !!opts.wide);
      if (replaced && dlg.open) dlg.animate(bewegungRuhig() ? [{ opacity: 0 }, { opacity: 1 }] : [{ translate: `0 ${Math.round(sheetClosedOffset())}px` }, { translate: '0 0' }],
        bewegungRuhig() ? { duration: 200, easing: 'ease-out' } : { duration: GLEIT_AUF_MS, easing: GLEIT_FEDER });
      wireSheet(h);
      h.el = dlg;   // seit 5.15.0 (L-12): der Griff nennt das Dialog-Element
    } else if (h.kind === 'alert') {
      const shown = showAlert(h, content);
      if (h.settle) shown.then(h.settle); else h.result = shown;
    } else if (h.kind === 'activity') {
      h.result = Promise.resolve().then(content).finally(() => { if (h.open) remove(h, 'app'); });
    }
    derive();
    notifyChange();
    return h;
  }

  const bean = {
    get stack() { return [...stack]; },
    get top() { return stack.at(-1) || null; },
    present(kind, content, opts = {}) {
      if (!PRESENTATION_KINDS.includes(kind)) { console.error(`presentation: unbekannte Art ‚${kind}‘`); return null; }
      const top = stack.at(-1);
      if (kind === 'submenu' && top?.kind !== 'menu') { console.error('presentation: ein Untermenü nur aus einem Menü (H-2)'); return null; }
      if (kind === 'activity' && stack.some(h => h.kind === 'activity')) { presentationEmit(listeners.reject, { kind, command: opts.command || '' }); return null; }   // H-8
      const h = createHandle(kind, opts);
      if (kind === 'submenu') { h.parent = top; h.host = top.host; }
      // H-5: aus einem offenen Menü übernimmt alles außer einem Untermenü bzw. Menü die Quelle des Menüs; Menüs schließen (replaced)
      const menu = stack.find(o => o.kind === 'menu');
      if (menu && kind !== 'submenu') {
        if (kind !== 'menu') { const f = menu.find; h.find = () => f(); h.command ||= menu.command; }
        remove(menu, 'replaced');
      }
      if (opts.from) { const f = opts.from.find; h.find = () => f(); }
      if (kind === 'popover') for (const o of stack.filter(o => o.kind === 'popover')) remove(o, 'replaced');   // H-1
      if (kind === 'sheet') { const old = stack.find(o => o.kind === 'sheet'); if (old) remove(old, 'replaced'); }   // H-3
      if (kind === 'alert' && stack.some(o => o.kind === 'alert')) {   // H-4
        h.queued = true; h.result = new Promise(r => { h.settle = r; }); queue.push([h, content, opts]); notifyChange(); return h;
      }
      return show(h, content, opts);
    },
    dismiss(handle = stack.at(-1), { reason = 'app' } = {}) { if (handle) remove(handle, reason, { restoreFocus: reason === 'user' }); },
    refresh() { derive(); },
    on(name, fn) { const s = listeners[name]; return s ? presentationListen(s)(fn) : () => {}; },
  };
  new MutationObserver(() => { if (stack.length) derive(); }).observe(root, { childList: true, subtree: true });
  // seit 5.15.0 (APD-149/J-13, Designrichtlinie 13 ‚Am oberen Rand kein Klick‘, APD-118/X-1, X-2): im Loch der Ebene (Kopfzeile der Quelle, H-6) schließt
  // ein Tipp auf die Schaltfläche des Menüs bzw. auf eine freie Stelle der Kopfzeile wie auf der Ebene schon beim Loslassen – am oberen Rand schickt Safari
  // keinen click; der Klick danach entfällt (klickVerschlucken), sonst öffnete er das Menü wieder. Eine andere Schaltfläche der Kopfzeile öffnet ihr Menü
  // wie bisher über den Klick (Durchlass). Seit 5.16.1 (APD-118/X-8): bleibt dieser Klick aus (oberer Rand) oder lässt er das Menü offen, schließt es nach
  // BAR_CLICK_WAIT_MS; der Fokus geht nur dann auf die Quelle zurück, wenn ihn kein anderes Element bekommen hat (z. B. ein Suchfeld der Kopfzeile)
  const BAR_CLICK_WAIT_MS = 100;
  const closeWithoutClick = h => {
    if (!h.open) return;
    const a = document.activeElement;
    remove(h, 'user', { restoreFocus: !a || a === document.body || a === h.source || h.el.contains(a) });
  };
  let lochTipp = null;
  addEventListener('pointerdown', e => {
    lochTipp = null;
    const h = stack.find(o => o.kind === 'menu' && o.layer);
    const bar = h?.source?.closest('[data-ad-toolbar]');
    if (!bar || !e.isPrimary || e.button > 0 || !bar.contains(e.target)) return;
    const k = e.target.closest('button, a, input');
    lochTipp = { h, id: e.pointerId, x: e.clientX, y: e.clientY, other: !!k && k !== h.source };
  }, true);
  addEventListener('pointercancel', () => { lochTipp = null; }, true);
  addEventListener('pointerup', e => {
    const t = lochTipp; lochTipp = null;
    if (!t || t.id !== e.pointerId || !t.h.open || Math.hypot(e.clientX - t.x, e.clientY - t.y) > SCHICHT_WEG) return;
    if (t.other) { setTimeout(closeWithoutClick, BAR_CLICK_WAIT_MS, t.h); return; }
    klickVerschlucken(e.clientX, e.clientY);
    remove(t.h, 'user', { restoreFocus: true });
  }, true);
  floating.add(() => { if (stack.length) derive(); });   // Drehen, Größe, Tastatur (R-8.1); mit neuer Suche der Quelle
  // Fenster: neben das Fenster tippen schließt nicht (wie am iPad und bei Apple – Schließen über x, Escape und Ziehen nach unten). Schließt ui.js
  // es selbst (Häkchen, Ziehen), ist es zu (reason 'user'). Escape geht an das oberste (Grobentwurf 2.2): beim Fenster über shouldDismiss
  dlg.addEventListener('cancel', e => { if (!sheetEntry) return; e.preventDefault(); if (stack.at(-1) === sheetEntry) requestDismiss(sheetEntry); });
  dlg.addEventListener('close', () => {
    const h = sheetEntry; if (!h?.open) return;
    h.closed = true; remove(h, 'user');
  });
  for (const d of [dlg, msg]) d.addEventListener('close', () => { const z = focusTarget?.find(); focusTarget = null; if (z) focus(z); });
  (root === document.body ? document.documentElement : root).dataset.adBean = 'presentation';
  return bean;
}
const presentation = createPresentation(document.body);
// APD-149/J-7 (S-17): vor jedem Ebenenwechsel der Navigation (navPush, navPop) ist der Stapel leer – von oben nach unten geschlossen (reason 'app').
// Ein Hinweis, der noch wartet, geht nicht verloren: er erscheint, sobald der offene zu ist (H-4, APD-136/Y-14)
function dismissPresented() { for (const h of [...presentation.stack].reverse()) presentation.dismiss(h); }

/* ---------- AD-Bean commands: Befehle (seit 5.0.0, APD-149, R-3.8, R-4.1, R-4.10, R-4.12, R-7.8, R-1.13) ---------- */

// Die App beschreibt Befehle – was es gibt und wann es möglich ist –, nicht die Schaltflächen (Grobentwurf 2.1; Vorbild UIAction/UICommand,
// validate, UIMenu). Derselbe Befehl erscheint je Ort anders (H-7): im Menü gedimmt, im Kontextmenü und beim Wischen fehlt er, zerstörend
// steht er rot zuletzt. Menüs der Kopfzeile erscheinen über die Bean presentation. Prüfung: tests/presentation.mjs (APD-149/S-14, L-1 bis L-3).
// Seit 5.15.0 (APD-149/J-13, Stufe 1, L-1 bis L-6; Prüfung APD-149/S-26 bis S-30): Untertitel (subtitle am Befehl oder aus validate, nur im Menü – Vorbild
// UIMenuElement.subtitle), Einträge anderer Beans in einer Menügruppe ({ items: (ctx, place) => [...] } – fertige Einträge, auch die
// graue Zeile ['line', { note }]), Kopfzeile mit Gruppe in einer Kapsel (.grp, Vorbild UIBarButtonItemGroup), Name als Text (title), blau gefüllt
// (prominent, Vorbild UIBarButtonItem.Style.prominent), Kennung (id) und Ausrichtung des Menüs (align); nach revalidate bleibt der Fokus.
function createCommands({ presentation = null, context = {} } = {}) {
  const commandMap = new Map(), menuMap = new Map(), listeners = { change: new Set(), execute: new Set() }, toolbars = new Set();
  const p = presentation || pagePresentation();
  // Darstellung je Ort (H-7): Menü gedimmt, Kontextmenü und Wischen ohne den Befehl; zerstörend rot und zuletzt
  function itemFor(id, place, ctx) {
    const c = commandMap.get(id); if (!c) { console.error(`commands: unbekannter Befehl ‚${id}‘`); return null; }
    const v = bean.validate(id, ctx);
    if (v.hidden || (!v.enabled && place !== 'menu')) return null;
    const it = { icon: c.icon, label: v.label, act: o => bean.execute(id, o?.sourceView ? { ...ctx, sourceView: o.sourceView } : ctx) };   // Wischen: Kapsel als Quelle
    if (c.role === 'destructive') it.red = true;
    if (!v.enabled) it.disabled = true;
    if (v.state != null) it.tick = v.state === 'on';
    if (place === 'swipe') it.shortTitle = c.shortTitle || c.label;
    if (place === 'menu' && v.subtitle) it.sub = v.subtitle;   // seit 5.15.0 (L-1): grau unter dem Namen, nur im Menü
    return it;
  }
  // seit 5.15.0 (L-2, L-3): ein Lieferant { items } gibt fertige Einträge anderer Beans (backup.menuItems, appearance.menuItem …) bzw. die graue Zeile
  const supplied = (x, place, ctx) => { const r = x.items(ctx, place); return Array.isArray(r) ? r.filter(Boolean) : []; };
  const isSupplier = x => !!x && typeof x === 'object' && typeof x.items === 'function';
  function groupItems(g, place, ctx) {
    if (typeof g === 'string') return [itemFor(g, place, ctx)].filter(Boolean);
    if (isSupplier(g)) return supplied(g, place, ctx);
    if (Array.isArray(g)) return g.flatMap(x => isSupplier(x) ? supplied(x, place, ctx) : [itemFor(x, place, ctx)]).filter(Boolean);
    if (g?.children) {   // Untermenü, eine Ebene (H-2); singleSelection: Häkchen am gewählten, sein Name rechts
      const children = g.children.map(x => itemFor(x, place, ctx)).filter(Boolean);
      if (!children.length) return [];
      const selected = g.singleSelection ? children.find(k => k.tick) : null;
      return place === 'menu' ? [{ icon: g.icon, label: g.title, value: selected?.label || '', submenu: children }] : children;
    }
    return [];
  }
  const bean = {
    context,
    presentation: p,
    get ids() { return [...commandMap.keys()]; },
    add(c) {
      if (!c?.id || commandMap.has(c.id)) { console.error(`commands: Kennung ‚${c?.id}‘ fehlt oder kommt doppelt vor`); return bean; }
      commandMap.set(c.id, c); return bean;
    },
    menu(id, children, { label = '', icon = 'ellipsis' } = {}) { menuMap.set(id, { children, label, icon }); return bean; },
    validate(id, ctx = bean.context) {
      const c = commandMap.get(id);
      if (!c) return { enabled: false, hidden: true, state: null, label: id };
      return { enabled: true, hidden: false, state: null, label: c.label, subtitle: c.subtitle || '', ...(c.validate?.(ctx) || {}) };
    },
    execute(id, ctx = bean.context) {
      const c = commandMap.get(id), v = bean.validate(id, ctx);
      if (!c || !v.enabled || v.hidden) return false;
      presentationEmit(listeners.execute, { id });
      c.execute?.(ctx);
      return true;
    },
    // Neu fragen: Kopfzeilen neu zeichnen, offene Menüs neu füllen (ein offenes Untermenü bleibt offen, APD-149/S-16)
    revalidate(id = null) {
      toolbars.forEach(z => z());
      for (const h of p.stack) if (h.kind === 'menu' && h.commands === bean) h.rerender?.();
      presentationEmit(listeners.change, { id });
    },
    // Einträge eines Menüs; place: menu | context | swipe (H-7); Gruppen durch Abstand getrennt, Zerstörendes zuletzt.
    // Seit 5.15.0 (S-27): nach einer Gruppe, die mit einem Strich bzw. Abstand endet (z. B. ‚Suchen‘ mit Strich), kommt kein zusätzlicher Abstand
    items(menuId, { place = 'menu', ctx = bean.context } = {}) {
      const m = menuMap.get(menuId); if (!m) { console.error(`commands: unbekanntes Menü ‚${menuId}‘`); return []; }
      let groups = m.children.map(g => groupItems(g, place, ctx)).filter(g => g.length);
      if (place !== 'menu') { const red = groups.flat().filter(x => x.red); groups = [...groups.map(g => g.filter(x => !x.red)).filter(g => g.length), ...(red.length ? [red] : [])]; }
      return groups.flatMap((g, i) => i && !['sep', 'line'].includes(groups[i - 1].at(-1)) ? ['sep', ...g] : g);
    },
    // Kopfzeile aus Befehlen und Menüs (Grobentwurf 4): Tippen auf ein Menü öffnet bzw. schließt es, auf einen Befehl führt ihn aus – bei offenem
    // Menü schon beim ersten Tipp, das Menü geht dabei zu (Durchlass H-6, APD-149/J-3, R-1.4).
    // Seit 5.15.0 (APD-149/J-13, L-4 bis L-6): ein Eintrag ist eine Kennung, ein Feld (Gruppe in einer Kapsel <span class="grp">, ihre Schaltflächen ohne .round
    // – ebenso, wenn element selbst die Kapsel ist) oder { command, id, title, prominent, align }: title – Icon und Name als Text (Klasse txt; true: shortTitle
    // bzw. Name), prominent – blau gefüllt (Klasse fill), id – Kennung der Schaltfläche, align – Ausrichtung des Menüs ('left' links bündig, sonst rechts).
    // Nach einem Neuaufbau (revalidate) behält die Schaltfläche mit dem Fokus ihn.
    toolbar(element, entries, { label = 'Kopfzeile' } = {}) {
      const aligns = new Map();
      const button = (e, inCapsule) => {
        const o = typeof e === 'string' ? { command: e } : e && typeof e === 'object' && !Array.isArray(e) ? e : null;
        const id = o?.command; if (!id) return '';
        const m = menuMap.get(id), c = commandMap.get(id), v = m ? { enabled: true } : bean.validate(id);
        if (!m && (!c || v.hidden)) return '';
        const name = m ? m.label : v.label, text = o.title === true ? c?.shortTitle || name : o.title || '';
        if (m && o.align) aligns.set(id, o.align);
        const cls = [inCapsule ? '' : 'round', text ? 'txt' : '', o.prominent ? 'fill' : ''].filter(Boolean).join(' ');
        return `<button type="button"${cls ? ` class="${cls}"` : ''}${o.id ? ` id="${esc(o.id)}"` : ''} data-command="${esc(id)}"${text ? '' : ` aria-label="${esc(name)}"`}${
          m ? ' aria-haspopup="menu" aria-expanded="false"' : ''}${v.enabled ? '' : ' disabled'}>${ic(m ? m.icon : c.icon)}${text ? esc(text) : ''}</button>`;
      };
      const draw = () => {
        if (!element.isConnected) { toolbars.delete(draw); return; }
        const a = document.activeElement, keep = a && element.contains(a) ? (a.id ? '#' + CSS.escape(a.id) : a.dataset?.command ? `[data-command="${CSS.escape(a.dataset.command)}"]` : '') : '';
        const capsule = element.classList.contains('grp');
        element.classList.add('ad-commands-toolbar');
        element.dataset.adToolbar = '';
        element.dataset.adBean = 'commands';
        element.setAttribute('role', 'toolbar');
        element.setAttribute('aria-label', label);
        aligns.clear();
        element.innerHTML = entries.map(e => {
          if (!Array.isArray(e)) return button(e, capsule);
          const inner = e.map(x => button(x, true)).join('');
          return inner ? `<span class="grp">${inner}</span>` : '';
        }).join('');
        element.querySelectorAll('[data-command]').forEach(b => b.onclick = () => {
          const id = b.dataset.command, open = p.stack.find(h => h.kind === 'menu');
          if (menuMap.has(id)) {
            if (open && open.command === id) { p.dismiss(open, { reason: 'user' }); return; }   // eigene Schaltfläche: schließt
            p.present('menu', id, { command: id, commands: bean, align: aligns.get(id) || 'right' });   // H-1: ein anderes Menü ersetzt das offene
            return;
          }
          if (open) p.dismiss(open, { reason: 'replaced' });   // J-3: Menü zu, Befehl wirkt beim ersten Tipp
          bean.execute(id);
        });
        if (keep) { const n = element.querySelector(keep); if (n && !n.disabled) focus(n); }   // seit 5.15.0 (S-28): der Fokus bleibt
        p.refresh();
      };
      toolbars.add(draw);
      draw();
      return () => toolbars.delete(draw);
    },
    on(name, fn) { const s = listeners[name]; return s ? presentationListen(s)(fn) : () => {}; },
  };
  return bean;
}
// der Stapel der Seite, wenn die App keinen eigenen übergibt (der Parameter presentation von createCommands verdeckt den Namen)
function pagePresentation() { return presentation; }

/* ---------- AD-Bean quicklook: Vorschau, Teilen und PDF (seit 5.17.0, APD-149 Stufe 2, APD-142/J-2, R-6.2, R-6.3, R-6.4, R-10.8, R-1.13) ---------- */

// Seit 5.17.0 (APD-149 Stufe 2, zugleich APD-142 Schritt 5; Vorlage arbeit/APD-149 Stufe 2 0057 Entscheidungsvorlage.md, Möglichkeit a, Prüfungen APD-149/S-35
// bis APD-149/S-43, APD-149/T-18 bis APD-149/T-22): der ganze Ablauf einer Ausgabe – bis 5.16.1 dreimal im Code (Reiselogbuch, Abgleichbericht, verkürzt in der Vorlage). Die App gibt
// nur Inhalt und Dateinamen. Vorbild QLPreviewController (Quick Look): die fertige Vorschau bekommt von der App nur Datei und Titel; complete nach
// UIActivityViewController (completionWithItemsHandler), orientation nach UIPrintInfo.
//   - Vorschau: breites Fenster des Stapels (AD-Bean presentation), immer hell, Dateiname unter dem Titel, Kapsel [PDF · Teilen] aus den Befehlen; der Inhalt ist
//     mindestens pageWidth breit und wischt seitlich (R-6.4). Links öffnen in einem neuen Fenster.
//   - Teilen: HTML-Datei über das Teilen-Menü, direkt im Antippen; laufende Aktion des Stapels – die Quelle bleibt getönt, bis die Meldung zu ist. Läuft schon eine
//     Aktion (H-8), geschieht nichts.
//   - PDF: Drucken-Menü, Dateiname als Seitentitel. Das Drucken-Menü meldet kein Ergebnis: complete kommt, sobald es aufgeht (beforeprint); übergeht iOS
//     print() (App vom Home-Bildschirm, RLB-124), kommt keins. Seitentitel zurück bei afterprint, spätestens wenn die Meldung schließt; dann wird auch der
//     Druckbereich (#printout, design.css) geleert – der Abgleichbericht räumte bis 5.16.1 nur bei afterprint auf (D-2).
//   - Seitenlage: @page steht nur im Druckbereich, zwei Exemplare stören sich nicht. Maße statt der Wörter landscape und portrait, die Safari laut MDN nicht kennt.
//   - Meldung im Hinweisfenster (AD-Bean alert, R-10.8); mit backup als Hinweis-Kasten (AD-Bean notice), darunter die Erinnerung, solange heute noch kein Backup
//     erstellt wurde – nie nach Abbruch oder Fehler.
// Schnittstelle (R-1.13, Liste der AD-Beans in Designrichtlinie 15) – die App nutzt nur diese Namen:
//   createQuicklook({ item, commands, prefix, orientation, pageWidth, backup }) – item (Pflicht): Funktion → { title, name, html, css }: Titel der Meldung,
//     Dateiname ohne Endung, Inhalt, CSS des Inhalts (unter seiner eigenen Klasse, Designrichtlinie 10); gefragt bei jedem Öffnen, Teilen und Drucken neu.
//     commands (Pflicht): AD-Bean commands – dort stehen danach <prefix>.preview, .html, .pdf und .share für Menüs und Kopfzeilen
//   q.open (nur lesen) · q.preview(source) · q.share(source) · q.print(source) – source wie bei present ({ command } bzw. { sourceItem }), sonst die Schaltfläche
//     des Befehls; bei offener Vorschau die in der Vorschau
//   q.on('complete', ({ item, activityType, completed }) => …) → abmelden – item: das Ergebnis der Funktion item; activityType 'share' | 'print'
// CSS nur unter .ad-quicklook (Rollbereich der Vorschau) und .ad-quicklook-page (Seite).
const PAGE_SIZE = { portrait: '210mm 297mm', landscape: '297mm 210mm' };
const PREVIEW_TITLE = Symbol('previewTitle');   // nur in ui.js: anderer Titel des Fensters statt ‚Vorschau‘ (Abgleichbericht)
let printCleanup = null;   // räumt den laufenden Druck auf – der Druckbereich gehört allen Exemplaren
function createQuicklook({ item, commands, prefix = 'output', orientation = 'portrait', pageWidth = 760, backup = null } = {}) {
  const listeners = { complete: new Set() };
  let sheet = null;
  const p = () => commands.presentation;
  const isOpen = () => !!sheet?.open;
  const current = () => item() || null;
  const styleOf = it => it.css ? `<style>${it.css}</style>` : '';
  const complete = (it, activityType, completed) => presentationEmit(listeners.complete, { item: it, activityType, completed });
  // Quelle ohne Angabe: die Schaltfläche des Befehls – bei offener Vorschau die im Fenster, nicht eine gleiche in der Kopfzeile dahinter
  const sourceOf = name => isOpen() ? { sourceItem: `#${dlg.id} [data-command="${CSS.escape(`${prefix}.${name}`)}"]` } : { command: `${prefix}.${name}` };
  function showResult(it, fileName, result, source) {
    let message = shareResultText(result, fileName);
    if (backup) {
      // die Kästen sind fertig, bevor das Hinweisfenster aufgeht – alert rechnet Breite und Lage beim Öffnen (P-124/F-1)
      const boxes = document.createDocumentFragment();
      const box = id => { const b = document.createElement('div'); b.className = 'step'; b.id = id; boxes.append(b); return b; };
      createNotice(box('result'), { message });
      if (!backup.today && result !== 'aborted' && result !== 'error') backup.remind(box('reminder'));
      message = boxes;
    }
    return p().present('alert', { title: it.title, message }, source);
  }
  const bean = {
    get item() { return item; }, get commands() { return commands; }, get prefix() { return prefix; },
    get orientation() { return orientation; }, get pageWidth() { return pageWidth; }, get backup() { return backup; },
    get open() { return isOpen(); },
    preview(source) {
      const it = current(); if (!it) return;
      const title = it[PREVIEW_TITLE] || 'Vorschau';
      const h = p().present('sheet', `
    <form method="dialog">
      ${dlgHead(title, { sub: esc(it.name), check: false, right: '<span class="grp"></span>' })}
      <div class="dlg-body ad-quicklook"><div class="ad-quicklook-page">${styleOf(it)}${it.html}</div></div>
    </form>`, { ...(source || { command: `${prefix}.preview` }), wide: true });
      const body = h.el.querySelector('.ad-quicklook'), page = body.firstElementChild;
      body.dataset.adBean = 'quicklook';
      page.style.minWidth = `${pageWidth}px`;
      page.querySelectorAll('a[href]').forEach(a => { a.target = '_blank'; a.rel = 'noopener'; });
      sheet = h;
      const off = commands.toolbar(h.el.querySelector('.dlg-head .grp'), [{ command: `${prefix}.pdf`, title: 'PDF' }, { command: `${prefix}.share`, prominent: true }], { label: title });
      h.on('dismiss', () => { off(); if (sheet === h) sheet = null; });
    },
    share(source = sourceOf('share')) {
      if (p().stack.some(h => h.kind === 'activity')) return;   // H-8: es läuft schon eine Aktion
      const it = current(); if (!it) return;
      const file = { name: `${it.name}.html`, type: 'html', content: `<!doctype html>
<html lang="de"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(it.name)}</title>
<style>body { margin: 24px; background: #fff; color: #000; } @media print { body { margin: 0; } }</style>
${styleOf(it)}</head>
<body>${it.html}</body></html>` };
      const sharing = shareFiles([file]);   // direkt aus dem Antippen heraus, sonst blockiert Safari das Teilen-Menü
      const h = p().present('activity', () => sharing, source);
      h.result.then(result => {
        complete(it, 'share', result === 'shared' || result === 'downloaded');
        showResult(it, file.name, result, { from: h });
      });
    },
    print(source = sourceOf('pdf')) {
      const it = current(); if (!it) return;
      printCleanup?.();
      const h = showResult(it, `${it.name}.pdf`, 'print', source);
      let area = document.getElementById('printout');
      if (!area) { area = document.createElement('div'); area.id = 'printout'; document.body.append(area); }
      area.innerHTML = `<style>@page { size: ${PAGE_SIZE[orientation] || PAGE_SIZE.portrait}; margin: 12mm; }</style>${styleOf(it)}${it.html}`;
      const title = document.title;
      document.title = it.name;
      const restoreTitle = () => { removeEventListener('afterprint', restoreTitle); if (document.title === it.name) document.title = title; };
      const opened = () => { removeEventListener('beforeprint', opened); complete(it, 'print', true); };
      const cleanup = () => {
        if (printCleanup !== cleanup) return;
        printCleanup = null;
        removeEventListener('beforeprint', opened);
        restoreTitle();
        area.innerHTML = '';
      };
      printCleanup = cleanup;
      addEventListener('afterprint', restoreTitle);
      addEventListener('beforeprint', opened);
      h.result.then(cleanup);
      setTimeout(() => { if (printCleanup === cleanup) window.print(); }, 50);
    },
    on(name, fn) { const s = listeners[name]; return s ? presentationListen(s)(fn) : () => {}; },
  };
  if (typeof item !== 'function' || !commands?.add) { console.error('quicklook: item (Funktion) und commands sind Pflicht'); return bean; }
  commands
    .add({ id: `${prefix}.preview`, label: 'Vorschau', icon: 'eye', execute: () => bean.preview() })
    .add({ id: `${prefix}.html`, label: 'HTML', icon: 'file-code', subtitle: 'Im Teilen-Menü ‚In Dateien sichern‘ wählen', execute: () => bean.share({ command: `${prefix}.html` }) })
    // Hinweis seit Reiselogbuch 3.55.1 (RLB-124/W-1): iOS 27 übergeht print() in der App vom Home-Bildschirm; die Funktion bleibt
    .add({ id: `${prefix}.pdf`, label: 'PDF (mit iOS 27 zurzeit nicht möglich)', shortTitle: 'PDF', icon: 'file-text', subtitle: 'Im Drucken-Menü Teilen, dann ‚In Dateien sichern‘',
      execute: () => bean.print() })
    .add({ id: `${prefix}.share`, label: 'Teilen', icon: 'share', execute: () => bean.share() });
  return bean;
}

/* ---------- Messmodus (seit 4.26.0, APD-27, R-1.6) ---------- */

// Zeichnet am Gerät auf, was Safari beim Rollen und Tippen tut, damit Claude misst statt rät: je Bild eine Zeile, nur wenn
// sich ein Wert geändert hat, dazu jedes Ereignis sofort mit den Werten in diesem Augenblick. Aus, solange nicht gestartet
// (kein requestAnimationFrame, keine Hörer); nichts wird gespeichert (neu laden verwirft die Messung); keine Texte – vom
// Eingabefeld nur die Länge, von Schaltflächen und Fokus nur die id. Endet von selbst nach 5 Minuten oder 20 000 Zeilen.
// Die App setzt measureMenuItems({ app, elements, scrollers }) ins Mehr-Menü der Seitenleiste: elements = { Spalte: Selektor } (Oberkante
// des ersten sichtbaren Elements), scrollers = { Spalte: Selektor } (scrollTop eines eigenen Rollbereichs). Seit 5.0.0 englisch (vorher teile, rollen).
const MEASURE_MAX_MS = 5 * 60e3, MESS_MAX_ZEILEN = 20000;
let measurement = null;
const messSicht = sel => [...document.querySelectorAll(sel)].find(e => e.getClientRects().length);
const messId = e => !e || e === document.body ? '-' : e.id || e.tagName.toLowerCase();
// seit 4.30.1 (APD-67): Ziel einer Berührung ohne Texte – id bzw. Tag mit Klassen und Rolle, dazu das antippbare Element darum
// (‚in …‘) und die nächste id (‚@…‘), z. B. ‚span in div.box.day[button] @app‘
const messKurz = e => e.id || e.tagName.toLowerCase() + [...e.classList].slice(0, 3).map(c => '.' + c).join('') + (e.getAttribute('role') ? `[${e.getAttribute('role')}]` : '');
function messZiel(t) {
  if (!(t instanceof Element)) return '-';
  const tipp = t.closest('button, a, input, textarea, select, label, [role=button], [role=menuitem], [tabindex]'), aussen = tipp || t;
  const id = !aussen.id && aussen.parentElement?.closest('[id]');
  return messKurz(t) + (tipp && tipp !== t ? ' in ' + messKurz(tipp) : '') + (id ? ' @' + id.id : '');
}
function messWerte() {
  const vv = window.visualViewport, r = Math.round, w = {
    sy: r(scrollY), inh: scrollview.element ? r(scrollview.element.scrollTop) : '-', sh: document.documentElement.scrollHeight, ih: innerHeight, vh: vv ? r(vv.height) : '-', vt: vv ? r(vv.offsetTop) : '-',
    vvtop: parseInt(document.documentElement.style.getPropertyValue('--vv-top')) || 0 };
  for (const [k, sel] of Object.entries(measurement.elements)) { const e = messSicht(sel); w[k] = e ? r(e.getBoundingClientRect().top) : '-'; }
  for (const [k, sel] of Object.entries(measurement.scrollers)) { const e = messSicht(sel); w[k] = e ? r(e.scrollTop) : '-'; }
  w.fokus = messId(document.activeElement);
  w.lage = innerWidth > innerHeight ? 'quer' : 'hoch';
  return w;
}
function measureLine(ereignis) {
  if (!measurement?.an) return;
  const t = Math.round(performance.now() - measurement.start), w = messWerte(), werte = Object.values(w).join(' ');
  if (!ereignis && werte === measurement.zuletzt) return;
  measurement.zuletzt = werte;
  measurement.zeilen.push([t, ...Object.values(w)].map(v => String(v).padEnd(6)).join(' ').trimEnd() + (ereignis ? '   ! ' + ereignis : ''));
  if (t > MEASURE_MAX_MS || measurement.zeilen.length >= MESS_MAX_ZEILEN) measureOff('Grenze erreicht');
}
const messEreignis = e => measureLine(e);
// Seit 5.21.0 (APD-188): Lage des Menüs, seiner Schaltfläche (in Ruhegröße) und der festen Leiste, je links/oben/rechts/unten in px – aus left/top statt
// gemessen, weil das Menü in diesem Augenblick noch wächst; keine Texte
function measureMenu(el, anchor) {
  if (!measurement?.an) return;
  const f = (l, t, r, b) => [l, t, r, b].map(v => Math.round(v * 10) / 10).join('/'), box = r => r ? f(r.left, r.top, r.right, r.bottom) : '-';
  const x = parseFloat(el.style.left), y = parseFloat(el.style.top);
  messEreignis(`menü ${f(x, y, x + el.offsetWidth, y + el.offsetHeight)} an ${messId(anchor)} ${box(restRect(anchor))} leiste ${box(fixedBar(anchor)?.getBoundingClientRect())}`);
}
function messBild() { if (!measurement?.an) return; measureLine(); measurement.bild = requestAnimationFrame(messBild); }
function measureOff(grund) {
  if (!measurement?.an) return;
  measurement.an = false;
  cancelAnimationFrame(measurement.bild);
  measurement.hoerer.forEach(([z, typ, fn]) => z.removeEventListener(typ, fn, true));
  measurement.zeilen.push(`# Ende nach ${Math.round((performance.now() - measurement.start) / 1000)} s${grund ? ' · ' + grund : ''}`);
}
function measureStart({ app = '', elements = {}, scrollers = {} } = {}) {
  measureOff();
  const st = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  measurement = { an: true, start: performance.now(), beginn: new Date(), elements, scrollers, zeilen: [], zuletzt: '', hoerer: [] };
  measurement.zeilen.push(`# Messung · ${app} · AppDesign ${AD_VERSION} · ${navigator.userAgent} · ${st ? 'Home-Bildschirm' : 'Safari'} · ${screen.width}×${screen.height} @${devicePixelRatio} · ${
    // seit 4.29.0 (3 APD-63/S-8): die sicheren Ränder des Geräts (oben/unten/links/rechts) – so kennen die Prüfungen die echten Werte
    (r => `Ränder ${r.top}/${r.bottom}/${r.left}/${r.right}`)(safeRand())} · ${
    matchMedia('(prefers-color-scheme: dark)').matches ? 'dunkel' : 'hell'} · ${measurement.beginn.toISOString()} · ${
    // seit 4.35.0 (APD-43 H5): die Bedienungshilfen des Geräts
    matchMedia('(prefers-contrast: more)').matches ? 'Kontrast erhöht' : 'Kontrast normal'} · ${bewegungRuhig() ? 'Bewegung reduziert' : 'Bewegung normal'} · ${
    // seit 4.37.0 (APD-43 W4): die Textgröße des Geräts (Stufe und Body in px)
    `Text ${scrollview[SCROLLVIEW_PART].textName} ${scrollview[SCROLLVIEW_PART].textPx}`}`);
  measurement.zeilen.push(['t', ...Object.keys(messWerte())].map(v => v.padEnd(6)).join(' ').trimEnd());
  const hoere = (z, typ, text) => { if (!z) return; const fn = e => { const t = text(e); if (t) messEreignis(t); }; z.addEventListener(typ, fn, true); measurement.hoerer.push([z, typ, fn]); };
  hoere(document, 'focusin', e => 'focus ' + messId(e.target));   // seit 4.28.1: der neue Fokus (R-4.5) steht als ‚neu fokussiert‘ da
  hoere(document, 'focusout', e => 'blur ' + messId(e.target));
  hoere(document, 'input', e => 'eingabe ' + (e.target.value?.length ?? 0));
  hoere(document, 'click', e => 'tippen ' + messId(e.target.closest('button, a, input, [role=menuitem]')));
  hoere(window, 'scroll', e => 'scroll' + (e.target === document ? '' : ' ' + messId(e.target)));
  hoere(window, 'orientationchange', () => 'drehen');
  hoere(window, 'resize', () => 'resize');
  hoere(window.visualViewport, 'resize', () => 'vv resize');
  hoere(window.visualViewport, 'scroll', () => 'vv scroll');
  // seit 4.30.1 (APD-67): Berührungen – Zeiger mit Lage (px), Art und Ziel, Bewegung nur bei gedrücktem Zeiger; touchcancel mit der
  // Zahl der Finger. Die Entscheidungen der Gestenstelle (‚nav …‘) stehen im selben Augenblick davor (sie hört zuerst).
  const zeiger = (art, e) => `zeiger ${art} ${Math.round(e.clientX)} ${Math.round(e.clientY)} ${e.pointerType || '-'}${e.isPrimary ? '' : ' neben'} ${messZiel(e.target)}`;
  hoere(document, 'pointerdown', e => zeiger('down', e));
  hoere(document, 'pointermove', e => e.buttons ? zeiger('move', e) : '');
  hoere(document, 'pointerup', e => zeiger('up', e));
  hoere(document, 'pointercancel', e => zeiger('cancel', e));
  hoere(document, 'touchcancel', e => `touchcancel ${e.changedTouches?.length ?? 0} ${messZiel(e.target)}`);
  // seit 4.30.2 (APD-67): ob Safari das Rollen noch erlaubt – ‚touchmove frei‘, ‚verhindert‘ (die Geste hält den Finger) bzw. ‚fest‘
  // (nicht mehr verhinderbar, Safari rollt); nur beim Wechsel, jede Berührung beginnt neu
  hoere(document, 'pointerdown', () => { measurement.tm = ''; return ''; });
  hoere(document, 'touchmove', e => { const z = e.cancelable ? e.defaultPrevented ? 'verhindert' : 'frei' : 'fest'; if (z === measurement.tm) return ''; measurement.tm = z; return 'touchmove ' + z; });
  measureLine('start');
  measurement.bild = requestAnimationFrame(messBild);
}
const messName = d => `messung-${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}-${
  String(d.getHours()).padStart(2, '0')}${String(d.getMinutes()).padStart(2, '0')}.txt`;
// Beenden und teilen: bricht man das Teilen-Menü ab, bleibt die Messung und kann noch einmal geteilt werden.
async function messTeilen() {
  measureLine('messung beendet');   // seit 4.38.0 (RLB-103): das Ende ist eindeutig – das Nachspielen (abspielen.mjs) spielt das Beenden nicht nach
  measureOff();
  const res = await shareFiles([{ name: messName(measurement.beginn), content: measurement.zeilen.join('\n') + '\n', type: 'txt' }]);
  if (res === 'shared' || res === 'downloaded') measurement = null;
  return res;
}
// R-1.6 (seit 4.40.0, APD-77): ‚Messung starten‘ ist versteckt, bis langes Drücken auf die Versionszeile ihn freischaltet (bis zum
// Neustart, nichts gespeichert); bis dahin nur ein Platzhalter. Eine Messung, die läuft oder noch nicht geteilt ist, steht immer da.
let measureAllowed = false;
function measureMenuItems(opt) {
  if (!measurement && !measureAllowed) return [{ messPlatz: opt }];
  if (!measurement) return [{ icon: 'activity', label: 'Messung starten', sub: 'Für Claude: Bewegungen aufzeichnen', act: () => measureStart(opt) }];
  const s = Math.round((performance.now() - measurement.start) / 1000), n = measurement.zeilen.length - 2;
  // seit 5.15.0 (APD-149/J-13, APD-149/T-7): beenden und teilen ist eine laufende Aktion auf dem Stapel (Art activity) – das Teilen-Menü geht direkt im Antippen auf,
  // die Schaltfläche des Menüs (‚…‘) bleibt blau bis zum Ende; aus einem Menü des Stapels übernimmt sie dessen Quelle (H-5)
  const share = () => { const sharing = messTeilen(); presentation.present('activity', () => sharing); return sharing; };
  return [{ icon: 'circle-stop', label: 'Messung beenden und teilen', act: share,
    sub: `${measurement.an ? 'läuft' : 'beendet'} · ${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')} · ${n.toLocaleString('de-DE')} Zeilen` }];
}
// Bei jedem resize stellt ui.js die Fenster selbst neu (placeDialogs; seit 4.64.0, APD-135/B-4.2 – bis dahin die erste Zeile im resize-Hörer
// der App). Als letzter Hörer von ui.js beim Laden: er läuft wie bisher nach allen anderen von ui.js und direkt vor dem der App.
// Seit 5.12.0 (APD-168): beim Drehen (keepTurning, Erkennung der AD-Bean scrollanchor – ihr resize-Hörer läuft vorher) ohne Gleiten.
window.addEventListener('resize', () => placeDialogs({ turning: keepTurning() }));

/* ---------- Namensraum AD (seit 5.0.0, APD-145, R-1.14) ---------- */
// Global steht nur AD; daran hängen genau die Namen aus schnittstelle.json (Teile app und pruefungen) – nicht mehr und nicht weniger
// (tests/schnittstelle.mjs, checkSchnittstelle). Jeder Name liest die Bindung hier innen; Funktionen und let-Werte lassen sich auch setzen,
// und das gilt dann auch innen: eine Prüfung ersetzt AD.shareFiles oder setzt AD.touchedAt.
// Versiegelt: kein Name kommt dazu, keiner geht weg.
return Object.seal({
  get AD_VERSION() { return AD_VERSION; },
  get appearance() { return appearance; },
  get breakable() { return breakable; }, set breakable(v) { breakable = v; },
  get contentUnavailableHtml() { return contentUnavailableHtml; }, set contentUnavailableHtml(v) { contentUnavailableHtml = v; },
  get createAlert() { return createAlert; }, set createAlert(v) { createAlert = v; },
  get createApplication() { return createApplication; }, set createApplication(v) { createApplication = v; },
  get createAutosave() { return createAutosave; }, set createAutosave(v) { createAutosave = v; },
  get createValidation() { return createValidation; }, set createValidation(v) { createValidation = v; },
  get createBackup() { return createBackup; }, set createBackup(v) { createBackup = v; },
  get createCommands() { return createCommands; }, set createCommands(v) { createCommands = v; },
  get calendar() { return calendar; },
  get emojis() { return emojis; },
  get fieldTileHtml() { return fieldTileHtml; },
  get graphemes() { return graphemes; },
  get dateformatter() { return dateformatter; },
  get createDatepicker() { return createDatepicker; }, set createDatepicker(v) { createDatepicker = v; },
  get createDecimal() { return createDecimal; }, set createDecimal(v) { createDecimal = v; },
  get createEmojibar() { return createEmojibar; }, set createEmojibar(v) { createEmojibar = v; },
  get createGuidedform() { return createGuidedform; }, set createGuidedform(v) { createGuidedform = v; },
  get createField() { return createField; }, set createField(v) { createField = v; },
  get createLongpress() { return createLongpress; }, set createLongpress(v) { createLongpress = v; },
  get createNavigationbar() { return createNavigationbar; }, set createNavigationbar(v) { createNavigationbar = v; },
  get createNotice() { return createNotice; }, set createNotice(v) { createNotice = v; },
  get createPresentation() { return createPresentation; }, set createPresentation(v) { createPresentation = v; },
  get createQuicklook() { return createQuicklook; }, set createQuicklook(v) { createQuicklook = v; },
  get createRecentlydeleted() { return createRecentlydeleted; }, set createRecentlydeleted(v) { createRecentlydeleted = v; },
  get createScrollanchor() { return createScrollanchor; }, set createScrollanchor(v) { createScrollanchor = v; },
  get createSearchfield() { return createSearchfield; }, set createSearchfield(v) { createSearchfield = v; },
  get createSourcehighlight() { return createSourcehighlight; }, set createSourcehighlight(v) { createSourcehighlight = v; },
  get createSidebarlist() { return createSidebarlist; }, set createSidebarlist(v) { createSidebarlist = v; },
  get createSplitview() { return createSplitview; },
  get createStorage() { return createStorage; }, set createStorage(v) { createStorage = v; },
  get createSwipeactions() { return createSwipeactions; }, set createSwipeactions(v) { createSwipeactions = v; },
  get createSync() { return createSync; }, set createSync(v) { createSync = v; },
  get createTextview() { return createTextview; }, set createTextview(v) { createTextview = v; },
  get dlg() { return dlg; },
  get dlgHead() { return dlgHead; }, set dlgHead(v) { dlgHead = v; },
  get esc() { return esc; }, set esc(v) { esc = v; },
  get expansiontooltip() { return expansiontooltip; },
  get field() { return field; },
  get findsAll() { return findsAll; },
  get findsAny() { return findsAny; },
  get focus() { return focus; }, set focus(v) { focus = v; },
  get formatEuro() { return formatEuro; }, set formatEuro(v) { formatEuro = v; },
  get highlight() { return highlight; },
  get ic() { return ic; },
  get iconText() { return iconText; },
  get isPhone() { return isPhone; },
  get largecontentviewer() { return largecontentviewer; },
  get listHtml() { return listHtml; }, set listHtml(v) { listHtml = v; },
  get liveregion() { return liveregion; },
  get markWords() { return markWords; }, set markWords(v) { markWords = v; },
  get measureMenuItems() { return measureMenuItems; }, set measureMenuItems(v) { measureMenuItems = v; },
  get money() { return money; }, set money(v) { money = v; },
  get onDayChange() { return onDayChange; }, set onDayChange(v) { onDayChange = v; },
  get outputCss() { return outputCss; },
  get pathmonitor() { return pathmonitor; },
  get presentation() { return presentation; },
  get scrollBy() { return scrollBy; }, set scrollBy(v) { scrollBy = v; },
  get scrollview() { return scrollview; },
  get searchCancelHtml() { return searchCancelHtml; },
  get searchUnavailableHtml() { return searchUnavailableHtml; },
  get searchWords() { return searchWords; }, set searchWords(v) { searchWords = v; },
  get segmentedcontrol() { return segmentedcontrol; },
  get setHtml() { return setHtml; }, set setHtml(v) { setHtml = v; },
  get shareFiles() { return shareFiles; }, set shareFiles(v) { shareFiles = v; },
  get shareResultText() { return shareResultText; },
  get sourcehighlight() { return sourcehighlight; },
  get splitview() { return splitview; },
  get storage() { return storage; },
  get thousands() { return thousands; }, set thousands(v) { thousands = v; },
  get ICONS() { return ICONS; },
  get MEASURE_MAX_MS() { return MEASURE_MAX_MS; },
  get SHARE_RESULT() { return SHARE_RESULT; },
  get alert() { return alert; },
  get backupFileOf() { return backupFileOf; }, set backupFileOf(v) { backupFileOf = v; },
  get blank() { return blank; },
  get measureAllowed() { return measureAllowed; }, set measureAllowed(v) { measureAllowed = v; },
  get measureLine() { return measureLine; }, set measureLine(v) { measureLine = v; },
  get measureOff() { return measureOff; }, set measureOff(v) { measureOff = v; },
  get measureStart() { return measureStart; }, set measureStart(v) { measureStart = v; },
  get measurement() { return measurement; }, set measurement(v) { measurement = v; },
  get msg() { return msg; },
  get navCandidate() { return navCandidate; }, set navCandidate(v) { navCandidate = v; },
  get popoverMargins() { return popoverMargins; }, set popoverMargins(v) { popoverMargins = v; },
  get readBackup() { return readBackup; }, set readBackup(v) { readBackup = v; },
  get reserveSpace() { return reserveSpace; },
  get restoreTop() { return restoreTop; },
  get scrolled() { return scrolled; }, set scrolled(v) { scrolled = v; },
  get tap() { return tap; }, set tap(v) { tap = v; },
  get touchedAt() { return touchedAt; }, set touchedAt(v) { touchedAt = v; },
  get viewportResized() { return viewportResized; }, set viewportResized(v) { viewportResized = v; },
});
})();
