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

/* ===== part ===== */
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

/* ===== part ===== */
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

