/* ---------- AD-Bean sheet: Fenster in der Mitte, nach unten ziehen, auf iPad und iPhone gleich (R-4.4, R-4.6, R-4.8; umgebaut in Schritt 2.5) ---------- */

// Ein Fenster für die ganze Seite: dlg. Der Stapel (presentation, Art sheet) öffnet es, hier steht, wie es aussieht und sich bewegt:
//   openDialogInner(html, wide)     Inhalt zeichnen, vorher meldet viewport ‚content‘. Ist das Fenster offen, bekommt es nur neuen Inhalt: So kommt kein verspätetes Schließ-Ereignis an
//   dlgHead(title, { … })           Kopfzeile
//   refreshOk()                     Häkchen und Höhe der Felder nach einer Änderung
//   sheetDirty, sheetRevealSel      setzt der Stapel: wurde etwas geändert? welche Zeile danach hervorheben?
//   showModalQuiet(dialog)          öffnen ohne Rahmen um das x, auch für alert
//   createSheetGhost(), sheetClosedOffset(), endReveal()   fürs Ersetzen eines Fensters
// x, Escape, ⌘. und Ziehen drücken das x, der Stapel fragt dann, falls etwas geändert wurde.
let sheetDirty = null, sheetRevealSel = '';

// Der Fokus liegt auf dem Fenster selbst, nicht auf dem x
function showModalQuiet(d) {
  d.tabIndex = -1;
  d.showModal();
  d.focus({ preventScroll: true });
  lockPage();
}
const growAll = () => dlg.querySelectorAll('textarea').forEach(ta => field.sizeToFit(ta));
function openDialogInner(html, wide = false) {
  viewport.emit('content');
  dlg.classList.toggle('wide', wide);
  dlg.onclose = null;
  sheetDirty = null;
  dlg.innerHTML = html;
  nameSheet(dlg);
  dlgFest = 0;
  dlg.returnValue = '';
  const opens = !dlg.open;
  if (opens) { dlgVorher = document.activeElement; showModalQuiet(dlg); }   // R-1.8: dorthin geht der Fokus danach zurück, wenn keine Schaltfläche gemerkt ist
  placeDialogs();
  if (opens) showSheet();
  dlg.querySelector('.dlg-body')?.scrollTo(0, 0);
  sourcehighlight.refresh(document);
  segmentedcontrol.refresh(dlg);
  growAll();
  requestAnimationFrame(growAll);
}
// R-1.8: Das Fenster heißt wie sein Titel, die graue Zusatzzeile beschreibt es
function nameSheet(d) {
  const h = d.querySelector('.dlg-head h3'), s = d.querySelector('.dlg-head .sub');
  if (h) { h.id ||= d.id + 'Titel'; d.setAttribute('aria-labelledby', h.id); } else d.removeAttribute('aria-labelledby');
  if (s) { s.id ||= d.id + 'Zusatz'; d.setAttribute('aria-describedby', s.id); } else d.removeAttribute('aria-describedby');
}
// Rundes x links, Titel mit grauer Zusatzzeile in der Mitte, rechts weitere Schaltflächen und das runde Häkchen
function dlgHead(title, { sub = '', right = '', check = true } = {}) {
  return `<div class="dlg-head">
      <div class="hl"><button type="button" class="round" id="dlgX" aria-label="${check ? 'Abbrechen' : 'Schließen'}">${ic('x')}</button></div>
      <div class="mid"><h3>${title}</h3><span class="sub" id="dlgSub">${sub}</span></div>
      <div class="hr">${right}${check ? `<button class="round" value="ok" id="dlgOk" aria-label="Fertig">${ic('check')}</button>` : ''}</div>
    </div>`;
}
// Häkchen blau, sobald etwas geändert wurde, Textfelder wachsen mit. In der geführten Erfassung ist ‚Weiter‘ die eine blaue Hauptaktion (R-3.3)
function refreshOk() {
  dlg.querySelector('#dlgOk')?.classList.toggle('primary', Boolean(sheetDirty?.()) && !dlg.querySelector('.ad-guidedform-on'));
  growAll();
  placeDialogs();
}
dlg.addEventListener('input', refreshOk);
dlg.addEventListener('change', refreshOk);
dlg.addEventListener('click', () => setTimeout(refreshOk));

// Escape wirkt wie das x. Ein cancel ohne Taste kommt vom Gerät, z. B. von VoiceOver
dlg.addEventListener('cancel', e => { e.preventDefault(); dlg.querySelector('#dlgX')?.click(); });
// R-4.7: ⌘. wie Escape, in Fenster und Meldung, auch aus einem Feld. Tab und Umschalt+Tab bleiben im obersten Fenster, mit Umlauf
document.addEventListener('keydown', e => {
  if (e.defaultPrevented || tastenStapel.length) return;
  const d = msg.open ? msg : dlg.open ? dlg : null;
  if (!d) return;
  // Die Taste selbst abfangen: Chromium lässt sein zweites cancel ohne Bedienung dazwischen nicht mehr aufhalten und schloss das Fenster samt Änderungen, ohne zu fragen
  if (d === dlg && e.key === 'Escape' && !e.isComposing) { verbrauchen(e); dlg.dispatchEvent(new Event('cancel', { cancelable: true })); return; }
  if (e.metaKey && e.key === '.') { verbrauchen(e); if (d === msg) msg.querySelector('[data-x]')?.click(); else if (dlg.querySelector('#dlgX')) dlg.querySelector('#dlgX').click(); else dlg.close('cancel'); return; }
  if (e.key !== 'Tab') return;
  const z = [...d.querySelectorAll(FOKUSBAR)].filter(x => x.getClientRects().length && !x.closest('[inert]') && x.tabIndex >= 0);
  if (!z.length) return;
  const i = z.indexOf(document.activeElement), j = i < 0 ? (e.shiftKey ? z.length - 1 : 0) : i + (e.shiftKey ? -1 : 1);
  if (i < 0 || j < 0 || j >= z.length) { e.preventDefault(); focus(z[(j + z.length) % z.length]); }
});

/* Geschlossen: Die Liste steht wie vorher, ihre Zeile leuchtet kurz (R-7.3) */

dlg.addEventListener('close', () => {
  dlgFest = 0;
  unlockPage();
  if (dlg.open) return;
  const sel = sourcehighlight.sourceItem || sheetRevealSel;
  sourcehighlight.sourceItem = ''; sheetRevealSel = '';
  requestAnimationFrame(() => { holdAlign(); if (sel) revealRow(sel); });   // erst nach dem Neuaufbau durch die App
  // R-1.8: Der Fokus liegt danach wieder auf der Schaltfläche bzw. Zeile, die das Fenster öffnete, ohne Rollen (APD-112, APD-30/L-3)
  const before = dlgVorher; dlgVorher = null;
  requestAnimationFrame(() => requestAnimationFrame(() => { if (!dlg.open) fokusNachFenster(sel, before); }));
});
// REVEAL_HOLD voll blau, dann in REVEAL_FADE ausblenden, mit ‚Bewegung reduzieren‘ ohne Ausblenden. Schaltflächen sind keine Zeilen und leuchten nicht
const REVEAL_HOLD = 2000, REVEAL_FADE = 1000;
let revealing = null;
function endReveal() { revealing?.cancel(); revealing = null; }
onNextSource(endReveal);   // sie endet, sobald das nächste Fenster aufgeht (APD-23)
function revealRow(sel) {
  endReveal();
  const el = document.querySelector(sel);
  if (!el || !el.matches(KEEP_SEL) || !el.getClientRects().length || !el.animate) return;
  const from = getComputedStyle(document.documentElement).getPropertyValue('--sel-bg').trim(), to = getComputedStyle(el).backgroundColor;
  revealing = bewegungRuhig()
    ? el.animate([{ backgroundColor: from }, { backgroundColor: from }], { duration: REVEAL_HOLD })
    : el.animate([{ backgroundColor: from }, { backgroundColor: from, offset: REVEAL_HOLD / (REVEAL_HOLD + REVEAL_FADE), easing: 'ease-in' }, { backgroundColor: to }],
      { duration: REVEAL_HOLD + REVEAL_FADE });
}

/* Gleiten und Ziehen (R-4.6, APD-72/D-1 bis APD-72/D-21, auch am iPhone APD-151/M-1 bis APD-151/M-20) */

// Das Fenster steht im sichtbaren Bereich in der Mitte, so hoch wie sein Inhalt (placeDialogs). Es gleitet beim Öffnen und Schließen von unten, beim Ziehen fährt nur
// das Fenster mit, die Abdunkelung wird heller, die Seite bleibt. Nach unten ziehen schließt wie das x: am Kopf immer, im Inhalt, wenn er ganz oben steht, ein schnelles
// Wischen genügt. Mit Änderungen zieht es sich zäh, federt zurück und fragt am x. Bei offener Tastatur schließt der Zug zuerst die Tastatur. Beginnt er auf einem Feld,
// zieht er im selben Zug das Fenster wie am Kopf, denn den Inhalt hat dann R-4.5 gerollt, nicht der Nutzer (APD-71). Antippen der Abdunkelung schließt nicht, wie in iPadOS (APD-151/J-3).
// Entschieden nach 8 px, deutlich senkrecht. Beim Loslassen zählt, wo das Fenster mit seinem Tempo auslaufen würde. Je Bild nur translate und opacity. Ein zweiter Finger bricht ab wie
// pointercancel. dlg.close() und das Häkchen schließen sofort, ein Abbild des Fensters gleitet hinaus.
// Klassen: html.sheet-open, .sheet-gliding, .sheet-dragging, dazu .sheet-scrim (Abdunkelung) und .sheet-ghost (Abbild), APD-136/Y-47
const SHEET_DECISION = 8, SHEET_VERTICAL = 1.2, SHEET_RESISTANCE = 0.3, SHEET_DIMMING = 0.35, SHEET_RUNOUT = 400;
const sheetScrim = document.createElement('div');
sheetScrim.className = 'sheet-scrim';
sheetScrim.setAttribute('aria-hidden', 'true');
document.body.append(sheetScrim);
let sheetOffset = 0, sheetDrag = null, sheetRun = null, sheetGhostElement = null;
gesture.add('window', { get active() { return sheetDrag?.active; } });
const sheetClickLock = highlight.clickLock();
// Versatz, bei dem das Fenster von seinem Platz aus unten ganz hinaus ist
const sheetClosedOffset = () => Math.max(innerHeight, seitenHoehe()) - Math.min(innerHeight - 1, parseFloat(dlg.style.top) || 0);
// Bild zum Versatz o (0 = offen)
const sheetFrame = o => ({ sheet: `0 ${Math.round(o)}px`, scrim: +(SHEET_DIMMING * Math.max(0, Math.min(1, 1 - o / sheetClosedOffset()))).toFixed(3) });
function setSheetOffset(o) {
  sheetOffset = o;
  const f = sheetFrame(o);
  dlg.style.translate = o ? f.sheet : '';
  sheetScrim.style.opacity = f.scrim;
}
// Laufende Bewegung dort anhalten, wo sie gerade ist (Anfassen mitten im Gleiten)
function stopSheet() {
  if (!sheetRun) return;
  const l = sheetRun; sheetRun = null;
  const t = getComputedStyle(dlg).translate, o = t && t !== 'none' ? parseFloat(t.split(' ')[1]) || 0 : 0;
  l.anims.forEach(a => a.cancel());
  document.documentElement.classList.remove('sheet-gliding');
  if (dlg.open) setSheetOffset(o);
}
function animateSheet(parts, duration, easing, done) {
  const H = document.documentElement;
  H.classList.add('sheet-gliding');
  const anims = parts.map(([el, from, to]) => el.animate([from, to], { duration, easing, fill: 'forwards' })), l = { anims };
  sheetRun = l;
  anims[0].onfinish = () => {
    if (sheetRun !== l) return;
    sheetRun = null;
    done?.();
    anims.forEach(a => a.cancel());
    H.classList.remove('sheet-gliding');
  };
}
// Weich zum Versatz nach (R-1.12): hinauf mit der Feder, hinunter ease-in-out, Dauer anteilig nach dem Weg
function glideSheet(nach, fertig) {
  stopSheet();
  const von = sheetOffset;
  if (Math.abs(von - nach) < 1) { setSheetOffset(nach); fertig?.(); return; }
  // R-1.9: mit ‚Bewegung reduzieren‘ steht es sofort am Ziel. fertig erst nach dem Loslassen, das x kommt trotz sheetClickLock an (closeSheetLikeButton)
  if (bewegungRuhig()) { setSheetOffset(nach); setTimeout(() => fertig?.()); return; }
  const zu = nach > von, dauer = Math.max(GLEIT_MIN_MS, (zu ? GLEIT_ZU_MS : GLEIT_AUF_MS) * Math.min(1, Math.abs(nach - von) / Math.max(1, sheetClosedOffset())));
  const a = sheetFrame(von), b = sheetFrame(nach);
  setSheetOffset(Math.min(von, nach));
  animateSheet([[dlg, { translate: a.sheet }, { translate: b.sheet }], [sheetScrim, { opacity: a.scrim }, { opacity: b.scrim }]],
    dauer, zu ? GLEIT_ZU : GLEIT_FEDER, () => { setSheetOffset(nach); fertig?.(); });
}
// Öffnen: von unten herein, mit ‚Bewegung reduzieren‘ überblenden
function showSheet() {
  stopSheet();
  if (!dlg.open) return;
  document.documentElement.classList.add('sheet-open');
  if (bewegungRuhig()) {
    setSheetOffset(0);
    animateSheet([[dlg, { opacity: 0 }, { opacity: 1 }], [sheetScrim, { opacity: 0 }, { opacity: sheetFrame(0).scrim }]], 200, 'ease-out');
    return;
  }
  setSheetOffset(sheetClosedOffset());
  glideSheet(0);
}
function hideSheet() {
  stopSheet();
  sheetOffset = 0;
  dlg.style.translate = '';
  sheetScrim.style.opacity = 0;
  document.documentElement.classList.remove('sheet-open', 'sheet-dragging');
}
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
  const copies = [...g.querySelectorAll('*')];
  [...dlg.querySelectorAll('*')].forEach((e, i) => { if ((e.scrollTop || e.scrollLeft) && copies[i]) { copies[i].scrollTop = e.scrollTop; copies[i].scrollLeft = e.scrollLeft; } });
  sheetGhostElement = g;
  const a = bewegungRuhig() ? g.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, easing: 'ease-out', fill: 'forwards' })
    : g.animate([{ translate: `0 ${Math.round(sheetOffset)}px` }, { translate: `0 ${Math.round(sheetClosedOffset())}px` }], { duration: GLEIT_ZU_MS, easing: GLEIT_ZU, fill: 'forwards' });
  a.onfinish = a.oncancel = () => { g.remove(); if (sheetGhostElement === g) sheetGhostElement = null; };
}
// Geschlossen: Die Abdunkelung geht gleichzeitig mit dem Abbild
function dismissSheet() {
  const H = document.documentElement;
  if (!H.classList.contains('sheet-open')) return;
  sheetDrag = null;
  stopSheet();
  const from = sheetFrame(sheetOffset);
  H.classList.remove('sheet-dragging');
  if (!from.scrim) return hideSheet();
  animateSheet([[sheetScrim, { opacity: from.scrim }, { opacity: 0 }]], bewegungRuhig() ? 200 : GLEIT_ZU_MS, bewegungRuhig() ? 'ease-out' : GLEIT_ZU, hideSheet);
}
const closeNative = dlg.close.bind(dlg);
dlg.close = v => { createSheetGhost(); closeNative(v); };
// Häkchen in <form method="dialog">: Der Browser schließt nach dem submit-Ereignis
dlg.addEventListener('submit', e => { if (!e.defaultPrevented && e.target.getAttribute?.('method') === 'dialog') createSheetGhost(); });
dlg.addEventListener('close', () => { if (!dlg.open) dismissSheet(); });
// Drehen: bleibt offen, placeDialogs stellt es neu (APD-72/D-15, APD-151/M-11)
window.addEventListener('resize', () => {
  if (!dlg.open) return;
  document.documentElement.classList.add('sheet-open');
  if (!sheetRun && !sheetDrag?.active) setSheetOffset(sheetOffset);
});
function closeSheetLikeButton() { const x = dlg.querySelector('#dlgX'); if (x) highlight.click(x); else dlg.close('cancel'); }
const outsideSheet = e => { if (e.target !== dlg) return false; const r = dlg.getBoundingClientRect();
  return e.clientY < r.top || e.clientY > r.bottom || e.clientX < r.left || e.clientX > r.right; };
window.addEventListener('click', e => { if (sheetClickLock.take()) { e.preventDefault(); e.stopPropagation(); } }, true);
window.addEventListener('pointerdown', e => { if (e.isPrimary) sheetClickLock.release(); }, true);
// Steht der Inhalt unter dem Finger schon ganz oben? Auch Bereiche mit eigenem senkrechten Rollen
function sheetScrolledToTop(t) {
  for (let e = t; e && e !== dlg; e = e.parentElement) if (e.scrollTop > 0 && e.scrollHeight > e.clientHeight + 1) return false;
  return true;
}
const sheetFocusedField = () => { const a = document.activeElement; return dlg.contains(a) && a.matches?.(FELD) ? a : null; };
dlg.addEventListener('pointerdown', e => {
  if (sheetDrag) releaseSheet({ pointerId: sheetDrag.id, timeStamp: e.timeStamp }, true);   // zweiter Finger, oder das Ende des ersten kam nie an: wie pointercancel
  if (!dlg.open || !e.isPrimary || e.button > 0 || outsideSheet(e) || document.querySelector('.pop, .menu')) return;
  if (e.target.closest?.('[data-eigene-geste], input[type=range], .pop, .menu')) return;
  sheetDrag = { id: e.pointerId, x0: e.clientX, y0: e.clientY, o: sheetOffset, head: !!e.target.closest('.dlg-head'), t: e.target, active: false,
    field: sheetFocusedField() ? e.target.closest?.(FELD) : null, trace: [[e.timeStamp, e.clientY]] };
});
function sheetDragAllowed(z, dx, dy) {
  if (dy <= 0 || Math.abs(dy) <= Math.abs(dx) * SHEET_VERTICAL) return false;
  if (z.field) return !(z.field.scrollTop > 0 && z.field.scrollHeight > z.field.clientHeight + 1);   // ein Feld, das selbst gerollt ist, rollt weiter
  return z.head || sheetScrolledToTop(z.t);
}
// Ist der Zug entschieden, verhindert touchmove das Rollen. Safari entscheidet sonst selbst (Designmodell 13)
dlg.addEventListener('touchmove', e => {
  const z = sheetDrag, t = e.touches?.[0];
  if (!z || !t || z.keyboardOnly) return;
  if (e.cancelable && (z.active || (Math.abs(t.clientY - z.y0) > 1 && sheetDragAllowed(z, t.clientX - z.x0, t.clientY - z.y0)))) e.preventDefault();
}, { passive: false });
window.addEventListener('pointermove', e => {
  const z = sheetDrag;
  if (!z || e.pointerId !== z.id) return;
  // Ein Zug, der das Fenster nicht zieht, bleibt bei offener Tastatur beobachtet: Geht der Finger danach deutlich senkrecht unter seinen höchsten Punkt, schließt
  // die Tastatur wie in iOS. Der Inhalt rollt dabei weiter (APD-73)
  if (z.keyboardOnly) {
    if (e.clientY < z.topY) { z.topX = e.clientX; z.topY = e.clientY; }
    const down = e.clientY - z.topY;
    if (down >= SHEET_DECISION && down > Math.abs(e.clientX - z.topX) * SHEET_VERTICAL) { sheetFocusedField()?.blur(); sheetDrag = null; }
    return;
  }
  const dx = e.clientX - z.x0, dy = e.clientY - z.y0;
  if (!z.active) {
    if (Math.abs(dx) < SHEET_DECISION && Math.abs(dy) < SHEET_DECISION) return;
    if (dy > Math.abs(dx) * SHEET_VERTICAL) sheetFocusedField()?.blur();   // nach unten schließt zuerst die Tastatur
    if (!sheetDragAllowed(z, dx, dy)) { sheetDrag = sheetFocusedField() ? Object.assign(z, { keyboardOnly: true, topX: e.clientX, topY: Math.min(e.clientY, z.y0) }) : null; return; }
    z.active = true;
    sheetClickLock.begin();
    stopSheet();
    z.o = sheetOffset;
    document.documentElement.classList.add('sheet-dragging');
    try { dlg.setPointerCapture(e.pointerId); } catch {}
  }
  if (e.cancelable) e.preventDefault();
  sheetFocusedField()?.blur();   // während des Ziehens bekommt kein Feld den Fokus (WebKit mit Maus)
  z.trace.push([e.timeStamp, e.clientY]);
  if (z.trace.length > 8) z.trace.shift();
  let o = z.o + dy;
  if (o < 0) o = -Math.pow(-o, 0.7);   // hinauf: Gummiband
  z.raw = o;   // ungebremst, danach wird entschieden
  if (o > 0 && sheetDirty?.()) o *= SHEET_RESISTANCE;
  setSheetOffset(o);
}, { passive: false });
function releaseSheet(e, cancelled) {
  const z = sheetDrag;
  if (!z || e.pointerId !== z.id) return;
  sheetDrag = null;
  if (!z.active) return;
  document.documentElement.classList.remove('sheet-dragging');
  sheetFocusedField()?.blur();
  sheetClickLock.begin(); sheetClickLock.end();   // bis 400 ms nach dem Loslassen genau ein Klick (APD-108)
  const trace = z.trace.filter(([t]) => t >= e.timeStamp - 100), [first, last] = [trace[0], trace.at(-1)];
  const speed = trace.length > 1 && last[0] > first[0] ? (last[1] - first[1]) / (last[0] - first[0]) : 0;   // px/ms nach unten
  const target = (z.raw ?? sheetOffset) + speed * SHEET_RUNOUT, zu = sheetClosedOffset();
  if (cancelled || Math.abs(target) <= Math.abs(zu - target)) { glideSheet(0); return; }
  if (sheetDirty?.()) { glideSheet(0); setTimeout(() => { if (dlg.open) closeSheetLikeButton(); }, 260); return; }
  glideSheet(zu, () => { closeSheetLikeButton(); if (dlg.open) glideSheet(0); });
}
window.addEventListener('pointerup', e => releaseSheet(e, false), true);
window.addEventListener('pointercancel', e => releaseSheet(e, true), true);
