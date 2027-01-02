/* ---------- AD-Bean menu: Menüs und Sprechblasen (R-4.1, R-4.2, R-4.5, R-4.9, R-4.13) ---------- */

// Hier steht, wie Menü, Untermenü und Sprechblase aussehen, wo sie stehen und wie sie wachsen. Wann sie auf- und zugehen, regelt presentation:
//   fillMenu(el, items, { submenu, beside, name, choose })   Einträge zeichnen; choose(Eintrag, Schaltfläche) beim Antippen
//   placeAt(el, anchor, align)       Menü bzw. Sprechblase an ihrer Schaltfläche, immer ganz im Bild
//   placeSubmenu(el, menu, item)     Untermenü neben seinem Menü
//   placeCentered(el, top)           Sprechblase ohne sichtbare Schaltfläche, ohne top in der Mitte
//   grow(el, anchor), shrink(el, anchor)   aus der Schaltfläche und zurück
//   blockingLayer(close)             Ebene dahinter
//   createBubble(host, anchor, hole) Sprechblase mit ihrer Ebene, ohne Inhalt
//   floating, liveAnchor(anchor)     Drehen und neue Größe: wer hier steht, stellt sich neu, an der Schaltfläche, wie sie jetzt auf der Seite steht

// Ebene hinter Menü und Sprechblase: daneben tippen schließt (seit 4.60.0 nur das Menü – die Sprechblase ruft sie ohne schliessen auf und graut
// alles daneben ein, APD-30/V-7), Wischen bewegt die Seite dahinter nicht.
// Seit 4.54.0 (APD-118, Designrichtlinie 13 ‚Am oberen Rand kein Klick‘, Testfall-Liste APD-118/X-1 bis X-9): sie schließt schon beim Loslassen
// (pointerup), wenn der Finger bzw. die Maus auf ihr aufsetzte und höchstens SCHICHT_WEG px wanderte – am oberen Rand (iPhone quer, Home-Bildschirm)
// schickt Safari keinen click. Den Klick danach verschluckt sie (sonst träfe er, was unter der Schicht lag, z. B. die Mehr-Schaltfläche: wieder offen);
// ein Klick ohne pointerdown (el.click() aus dem Skript, Tastatur) schließt wie bisher.
function blockingLayer(close = () => {}) {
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
    close();
  });
  layer.addEventListener('click', () => { start = null; close(); });
  return layer;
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
// Ganze Höhe mit Rahmen, auch Bruchteile eines Bildpunkts, mitten im Wachsen dieselbe. scrollHeight zählt den Rahmen nicht mit: Bis 5.26.0 ragte
// eine Blase, die genau in den Platz passte, 1 bis 2 px über den Rand.
// Der Browser rechnet in 1/64 Bildpunkt, nennt hier aber nur drei Stellen: ohne das Runden stünde die Blase manchmal 1/64 zu hoch.
const fullHeight = el => Math.round(parseFloat(getComputedStyle(el).height) * 64) / 64 || el.offsetHeight;
// Reicht der Platz nicht, rollt der Inhalt darin (R-4.5)
function fit(el, room) {
  if (fullHeight(el) <= room) return;
  el.style.maxHeight = room + 'px'; el.style.overflowY = 'auto'; el.style.overscrollBehavior = 'contain';
  el.scrollTop = menuScroll.get(el) || 0;
}
// Vor jedem Stellen wird neu gemessen, ohne Begrenzung. Dabei fällt ein gerolltes Menü an den Anfang, fit stellt es zurück: Bis 5.26.0 sprang es, sobald
// ein Untermenü aufging, und der angetippte Punkt war weg
const menuScroll = new WeakMap();
const unfit = el => { menuScroll.set(el, el.style.maxHeight ? el.scrollTop : 0); el.style.maxHeight = ''; el.style.overflowY = ''; };
// Unter MENU_BELOW px Platz darunter öffnet es nach oben, unter MENU_LEAST px (und weniger als seine Höhe) rückt es über die Schaltfläche bzw. Kachel
const MENU_BELOW = 200, MENU_LEAST = 120;
function placeAt(el, anchor, align) {
  // R-4.5/R-8.1: Menü und Sprechblase stehen unter ihrer Schaltfläche und passen immer ganz auf den Bildschirm, auch wenn die Schaltfläche nach dem
  // Drehen nicht mehr darauf liegt (APD-207). 'beside': rechts neben dem Eintrag (Kontextmenü in der Seitenleiste), oben bündig; ohne Platz daneben
  // darunter bzw. darüber (APD-143).
  unfit(el);
  const { L, R, T, B } = popoverMargins(), bottom = innerHeight - B, w = el.offsetWidth;
  const r = align === 'beside' ? anchor.getBoundingClientRect() : restRect(anchor);
  const across = x => Math.max(L, Math.min(x, innerWidth - w - R));
  const set = (left, top, end = bottom) => {
    el.style.left = across(left) + 'px'; el.style.top = Math.max(T, Math.min(top, end - fullHeight(el))) + 'px';
  };
  if (align === 'beside' && innerWidth - (r.right - 40) - R < w) return placeAtRow(el, anchor, r, T, bottom, set);
  if (align === 'beside') {
    // Neben der Kachel (iPad): nie über bzw. hinter die Backup-Kachel – unten endet das Menü über ihr (R-4.2).
    const foot = sideFootRect(anchor.closest('#side')), end = foot?.height && across(r.right - 40) < foot.right ? foot.top - 12 : bottom;
    fit(el, end - T);
    return set(r.right - 40, Math.min(r.top, end - el.offsetHeight), end);
  }
  // Seit 5.21.0 (APD-187): steht die Schaltfläche in einer festen Leiste, beginnt das Menü genau am Ende der Leiste (dazwischen blitzte die Seite durch),
  // sonst 8 px unter der Schaltfläche; die Sprechblase steht immer 8 px darunter
  const bar = el.classList.contains('menu') ? fixedBar(anchor) : null, start = Math.max(T, bar ? Math.max(r.bottom, bar.getBoundingClientRect().bottom) : r.bottom + 8);
  const end = Math.min(r.top - 8, bottom), below = bottom - start, above = end - T, height = fullHeight(el), left = align === 'right' ? r.right - w : r.left;
  if (Math.max(below, above) < Math.min(MENU_LEAST, height)) { fit(el, bottom - T); set(left, bottom); }   // weder darunter noch darüber
  else if (height <= below || below >= MENU_BELOW || below >= above) { fit(el, below); set(left, start); }
  else { fit(el, above); set(left, end - el.offsetHeight); }
}
// Kontextmenü an einer Kachel, neben der kein Platz ist (iPhone: so breit wie der Bildschirm), linksbündig und ganz sichtbar über der Backup-Kachel
// (R-4.2), ohne sie über der Offline-Zeile bzw. dem unteren Rand (APD-74).
function placeAtRow(el, anchor, rect, T, bottom, set) {
  const list = anchor.closest('.side-list'), foot = sideFootRect(anchor.closest('#side')), limit = foot?.height ? Math.min(bottom, foot.top - 12) : bottom, h = el.offsetHeight;
  // APD-143, wie Apple (HIG Context menus ‚above or below‘): darunter, sonst darüber; die Liste bleibt dabei stehen, auch beim Schließen. Nur an einer
  // sichtbaren Kachel – beim erneuten Stellen (Drehen, Größe) kann sie schon nach oben hinausgerückt sein (große Schrift)
  const under = rect.bottom + 8, over = Math.min(rect.top - 8, limit) - h;
  if ((!list || rect.bottom > list.getBoundingClientRect().top) && (under + h <= limit || over >= T)) return set(rect.left, under + h <= limit ? under : over, limit);
  // RLB-125, iPhone quer: weder darunter noch darüber, aber die Kachel ist mindestens doppelt so breit wie das Menü – rechtsbündig auf der Kachel,
  // oben bündig mit ihr bzw. ganz über der Backup-Kachel, die Liste bleibt stehen (wie neben der Kachel am iPad)
  if (rect.width >= 2 * el.offsetWidth && h <= limit - T) return set(rect.right - el.offsetWidth, Math.min(rect.top, limit - h), limit);
  // Sonst (z. B. große Schrift) rückt die Liste dafür. Reicht ihr Weg nicht (wenige Einträge), bekommt sie unten eine Bildschirmhöhe Platz,
  // presentation nimmt ihn beim Schließen wieder weg (data-padded)
  const need = under + h - limit; let r = rect;
  if (need > 0 && list) {
    const from = list.scrollTop;
    list.scrollTop = from + need;
    if (list.scrollTop - from < need - 1) {
      list.style.paddingBottom = (parseFloat(getComputedStyle(list).paddingBottom) + list.clientHeight) + 'px';
      list.dataset.padded = '1';
      list.scrollTop = from + need;
    }
    r = anchor.getBoundingClientRect();
  }
  let top = r.bottom + 8;
  // Seit 4.11.0: rückt die Liste trotzdem nicht weit genug (z. B. iOS hält die Liste fest, solange der Finger noch liegt), steht das Menü über der
  // Kachel statt hinter der Backup-Kachel (wie Apple).
  if (top + h > limit + 2 && Math.min(r.top - 8, limit) - h >= T) top = Math.min(r.top - 8, limit) - h;
  // nie über den oberen Rand und nie über die Backup-Kachel – ist es höher als der Platz, rollt sein Inhalt (R-4.5). RLB-126, größte Schrift: Bleibt
  // darunter fast nichts (Kachel höher als der Bildschirm, z. B. nach dem Drehen), steht es unten bündig über der Backup-Kachel, notfalls über der Kachel
  top = Math.max(T, top);
  const height = fullHeight(el);
  if (limit - top < Math.min(MENU_LEAST, height)) top = Math.max(T, limit - height);
  fit(el, limit - top);
  set(r.left, top, limit);
}
// Untermenü neben dem Menü, oben bündig mit seinem Eintrag. Wächst das Menü gerade, zählt seine Lage in Ruhe
function placeSubmenu(el, menu, item) {
  unfit(el);
  const { L, R, T, B } = popoverMargins(), growing = menu.getAnimations?.().length, x = parseFloat(menu.style.left), w = el.offsetWidth;
  const m = growing ? { left: x, right: x + menu.offsetWidth } : menu.getBoundingClientRect();
  const top = growing ? parseFloat(menu.style.top) + menu.clientTop + item.offsetTop - menu.scrollTop : item.getBoundingClientRect().top;
  fit(el, innerHeight - T - B);
  el.style.left = Math.max(L, m.left - w - 8 >= L ? m.left - w - 8 : Math.min(m.right + 8, innerWidth - w - R)) + 'px';
  el.style.top = Math.max(T, Math.min(top, innerHeight - el.offsetHeight - B)) + 'px';
}
// Sprechblase ohne sichtbare Schaltfläche: waagrecht in der Mitte, auch senkrecht, wenn top fehlt
function placeCentered(el, top = null) {
  unfit(el);
  const { T, B } = popoverMargins();
  fit(el, innerHeight - T - B);
  el.style.left = (innerWidth - el.offsetWidth) / 2 + 'px';
  el.style.top = Math.max(T, Math.min(top ?? (innerHeight - el.offsetHeight) / 2, innerHeight - B - fullHeight(el))) + 'px';
}

// Einträge: { icon, label, sub, red, tick, disabled, act } (tick und icon zusammen: Häkchen vorne, dann Icon und Text) · { …, value, submenu: [Einträge] } (Untermenü ›, eine Ebene)
// · { label, schalter: true|false, act(an) } (Schalter, seit 4.54.0) · 'sep' (Abstand) · 'line' (Strich) · { note } (graue Zeile) · { note, longPress: true } (graue Zeile, langes Drücken schaltet den Messmodus frei,
// seit 4.40.0, APD-77) · { messPlatz } (Platz des versteckten Messmodus, zeigt nichts). Ein Abstand ohne Eintrag danach entfällt.
// Seit 4.35.0 (R-1.8, V3, V4): Einträge mit Häkchen-Spalte sind menuitemcheckbox mit aria-checked (‚Hell, ausgewählt‘), Einträge mit
// Untermenü haben aria-haspopup und aria-expanded, die graue Zeile darunter ist ihre Beschreibung.
let menuNr = 0;
const nextItem = (items, i) => items.slice(i + 1).find(x => !x?.messPlatz);
const menuHtml = items => { const nr = ++menuNr; return items.map((it, i) => it?.messPlatz ? ''
  : it === 'sep' ? (n => !n || n === 'sep' || n === 'line' ? '' : '<div class="sep" role="separator"></div>')(nextItem(items, i))
  : it === 'line' ? '<div class="line" role="separator"></div>'
  : it.note ? `<div class="note${it.longPress ? ' halten' : ''}" role="presentation">${esc(it.note)}</div>`
  // seit 4.54.0 (APD-120): Schalter im Menü – Rolle ‚Schalter‘ mit Zustand, rechts der Schalter wie in den Einstellungen (15.15)
  : 'schalter' in it ? `<button type="button" class="mi sw" data-i="${i}" role="switch" aria-checked="${it.schalter ? 'true' : 'false'}">${esc(it.label)}<span class="schalter" aria-hidden="true"></span></button>`
  : `<button type="button" class="mi ${it.red ? 'red' : ''} ${it.sub ? 'has-sub' : ''}" data-i="${i}" ${it.disabled ? 'disabled' : ''} role="${'tick' in it ? 'menuitemcheckbox' : 'menuitem'}"${
      'tick' in it ? ` aria-checked="${it.tick ? 'true' : 'false'}"` : ''}${it.submenu ? ' aria-haspopup="menu" aria-expanded="false"' : ''}${it.sub ? ` aria-describedby="mi${nr}-${i}"` : ''}>${
      'tick' in it ? `<span class="tick">${it.tick ? ic('check') : ''}</span>` : ''}${it.icon ? ic(it.icon) : ''}${esc(it.label)}${
      it.value ? `<span class="val">${esc(it.value)}</span>` : ''}${it.submenu ? ic('chevron-right', 'chev') : ''}</button>${
      it.sub ? `<div class="sub" id="mi${nr}-${i}">${esc(it.sub)}</div>` : ''}`).join(''); };
// Ein Menü bzw. Untermenü zeichnen, auch ein offenes neu. name: für VoiceOver
function fillMenu(el, items, { submenu = false, beside = false, name = '', choose }) {
  el.className = submenu ? 'menu submenu' : 'menu' + (beside ? ' kontext' : '');
  el.setAttribute('role', 'menu');
  if (name) el.setAttribute('aria-label', name);
  el.innerHTML = menuHtml(items);
  el.querySelectorAll('[data-i]').forEach(b => { b.onclick = () => choose(items[b.dataset.i], b); });
}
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
function mehrKippen(button, open) {
  const s = button?.querySelector?.(':scope > svg[data-mehr]');
  if (s) s.innerHTML = ICONS[open ? 'ellipsis-vertical' : 'ellipsis'];
}
// R-4.13 (seit 4.53.0, APD-38/T-16, Testfall-Liste APD-62/M-1 bis M-11): Menü, Untermenü, Kontextmenü und Sprechblase wachsen in 0,35 s aus
// ihrer Schaltfläche (20 % → volle Größe, Kurve wie das Blatt) und schrumpfen beim Schließen in 0,25 s dorthin zurück (wie Muster Variante A:
// auf 60 % und ausgeblendet). Die Lage setzt placeAt wie ohne Bewegung – die Bewegung ist nur eine Animation ohne fill, die Endlage ist dieselbe.
// Beim Schließen ist der Baustein sofort weg (Zustand, Fokus, Sperre wie bisher); ein Abbild (.zu-geist, mit den berechneten Stilen, nicht
// bedienbar, für VoiceOver verborgen) schrumpft ab der aktuellen Stelle – auch mitten im Öffnen (M-3). ‚Bewegung reduzieren‘: nur Überblenden 0,2 s.
const WACHS_KURVE = 'cubic-bezier(.32,.72,0,1)', WACHS_MS = 350, SCHRUMPF_MS = 250, RUHIG_MS = 200;
function growOrigin(el, anchor) {
  // Lage aus left/top (setzt placeAt) – getBoundingClientRect wäre mitten in der Bewegung verkleinert
  const b = el.getBoundingClientRect(), x = parseFloat(el.style.left), y = parseFloat(el.style.top);
  const r = { left: Number.isFinite(x) ? x : b.left, top: Number.isFinite(y) ? y : b.top };
  const a = anchor?.isConnected && anchor.getClientRects().length ? anchor.getBoundingClientRect() : null;
  return a ? `${Math.round(a.left + a.width / 2 - r.left)}px ${Math.round(a.top + a.height / 2 - r.top)}px` : '50% 50%';
}
function grow(el, anchor) {
  if (!el.animate) return;
  if (bewegungRuhig()) { el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: RUHIG_MS, easing: 'ease-out' }); return; }
  el.style.transformOrigin = growOrigin(el, anchor);
  el.animate([{ opacity: 0, transform: 'scale(.2)' }, { opacity: 1, transform: 'none' }], { duration: WACHS_MS, easing: WACHS_KURVE });
}
function shrink(el, anchor) {
  if (!el.animate || !el.isConnected || !el.getClientRects().length) return;
  const calm = bewegungRuhig(), cs = getComputedStyle(el), from = { opacity: cs.opacity, transform: cs.transform === 'none' ? 'none' : cs.transform };
  const g = el.cloneNode(true), sources = [el, ...el.querySelectorAll('*')], copies = [g, ...g.querySelectorAll('*')];
  sources.forEach((e, i) => { const s = getComputedStyle(e), c = copies[i]; for (const p of s) c.style.setProperty(p, s.getPropertyValue(p)); c.removeAttribute('id'); });
  g.className = 'zu-geist'; g.dataset.von = el.className;   // data-von: woraus das Abbild stammt (für die Prüfung)
  g.removeAttribute('role'); g.removeAttribute('aria-label'); g.removeAttribute('aria-labelledby'); g.removeAttribute('aria-modal');
  g.setAttribute('aria-hidden', 'true'); g.inert = true;
  g.style.pointerEvents = 'none'; g.style.transition = 'none';
  if (!calm) g.style.transformOrigin = growOrigin(el, anchor);
  el.parentNode.append(g);
  const a = g.animate(calm ? [{ opacity: from.opacity }, { opacity: 0 }] : [from, { opacity: 0, transform: 'scale(.6)' }],
    { duration: calm ? RUHIG_MS : SCHRUMPF_MS, easing: calm ? 'ease-out' : 'ease-in', fill: 'forwards' });
  const gone = () => g.remove();
  a.onfinish = gone; a.oncancel = gone;
  setTimeout(gone, SCHRUMPF_MS + 500);   // falls der Bildwechsel ausbleibt (Seite im Hintergrund)
}
// Sprechblase an ihrer Schaltfläche, ohne sichtbare in der Mitte. Dahinter graut die Ebene alles ein, daneben tippen ändert nichts (APD-30/V-7).
// Was darin steht, zeichnet, wer sie öffnet. hole() → Rechteck, das vom Grau frei bleibt (offene Kachel samt Kapseln, APD-30/W-22), oder null
function createBubble(host, source, hole = null) {
  const el = document.createElement('div'), layer = blockingLayer(), visible = source?.isConnected && source.getClientRects().length;
  let anchor = visible ? source : null;
  el.className = 'pop';
  layer.classList.add('schleier');
  if (hole) { layer.classList.add('mit-loch'); layer.append(Object.assign(document.createElement('div'), { className: 'schleier-loch' })); }
  // das Loch folgt der offenen Kachel samt Kapseln (nach dem Drehen neu gemessen)
  const placeHole = () => {
    const gap = layer.querySelector('.schleier-loch'); if (!gap) return;
    const r = hole();
    if (!r) { layer.classList.remove('mit-loch'); gap.remove(); return; }
    Object.assign(gap.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' });
  };
  const place = () => {
    placeHole();
    const now = anchor && liveAnchor(anchor);
    // Schaltfläche nicht mehr zu sehen: die Sprechblase bleibt offen und steht mittig (eine Entscheidung geht nicht verloren).
    if (!now) return placeCentered(el, anchor ? null : 120);
    anchor = now;
    placeAt(el, anchor, anchor.classList.contains('side-row') ? 'beside' : anchor.getBoundingClientRect().left > innerWidth / 2 ? 'right' : 'left');
  };
  return {
    el, layer,
    get anchor() { return anchor && liveAnchor(anchor); },   // die Schaltfläche, wie sie jetzt auf der Seite steht
    open() { host.append(layer, el); floating.add(place); place(); grow(el, anchor); },   // R-4.13: wächst aus ihrer Schaltfläche
    close() { floating.delete(place); shrink(el, anchor); layer.remove(); el.remove(); },
  };
}
