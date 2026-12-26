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

/* ===== part ===== */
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
/* ===== part ===== */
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

