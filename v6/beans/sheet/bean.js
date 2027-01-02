let sheetDirty = null;       // Prüft, ob im offenen Fenster etwas geändert wurde

/* ===== part ===== */
const growAll = () => dlg.querySelectorAll('textarea').forEach(ta => field.sizeToFit(ta));   // AD-Bean field

/* ===== part ===== */
// Fenster ohne Fokus-Rahmen öffnen: der Fokus liegt auf dem Fenster selbst, nicht auf dem x.
function showModalQuiet(d) {
  d.tabIndex = -1;
  d.showModal();
  d.focus({ preventScroll: true });
  lockPage();
}

/* ===== part ===== */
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
/* ===== part ===== */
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
/* ===== part ===== */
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
/* ===== part ===== */
// R-7.3 (seit 4.18.0, APD-13): Zeile bzw. Kasten, aus dem ein Fenster kam, nach dem Schließen kurz hervorheben.
// Seit 4.23.2 rollt dafür nichts mehr (vorher: nach ‹ › bis die zuletzt gezeigte Zeile sichtbar war) – die Liste steht wie beim Öffnen.
// Seit 4.24.0 (APD-23): REVEAL_HOLD voll blau, dann in REVEAL_FADE ausblenden (vorher 1 s ausblenden);
// ‚Bewegung reduzieren‘: REVEAL_HOLD voll blau, dann ohne Ausblenden weg.
// Schaltflächen sind keine Zeilen und werden nicht hervorgehoben.
const REVEAL_HOLD = 2000, REVEAL_FADE = 1000;
let revealing = null;
function endReveal() { revealing?.cancel(); revealing = null; }
onNextSource(endReveal);   // APD-23: eine laufende Hervorhebung endet, sobald das nächste Fenster aufgeht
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

/* ===== part ===== */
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
gesture.add('window', { get active() { return sheetDrag?.aktiv; } });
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

