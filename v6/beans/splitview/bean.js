/* ---------- AD-Bean splitview: Spalten, Navigation und Gesten (seit 5.18.0, APD-149 Stufe 3 Teil 2, R-1.13; Gesten seit 4.30.0, APD-61 Teil 1, R-7.5) ---------- */

// Wie iOS 26 (Variante ‚Überall‘, Nutzer 22.10.2026): Im iPhone-Aufbau schiebt sich der Inhalt beim Öffnen von rechts über die
// Startliste, die Liste weicht ein Drittel nach links und dunkelt leicht ab; zurück umgekehrt – mit der Zurück-Schaltfläche oder durch
// Wischen nach rechts von überall im Inhalt; die Seite folgt dem Finger. Am iPad (quer und hoch) holt Wischen nach rechts von überall
// im Inhalt die ausgeblendete Seitenleiste herein, der Inhalt rückt mit; aus blendet sie nur panel-left (genauso als Bewegung). Fertig nach halber Breite oder schnellem
// Wischen (über 0,3 px/ms in den letzten 100 ms), sonst federt die Seite zurück. ‚Bewegung reduzieren‘: Überblenden statt Schieben.
// Vorrang (APD-38/T-35) an dieser einen Stelle: senkrecht rollt der Browser (touch-action pan-y), Bereiche mit eigenem waagrechtem Rollen,
// Felder, Schaltflächen, Kapseln und alles, was mit gesture.claim angemeldet ist (Kacheln mit Wischaktionen), behalten ihre Geste; entschieden wird nach 10 px –
// deutlich waagrecht (1,2 × so weit wie senkrecht) in der richtigen Richtung, sonst nichts; wer erst hält (langes Drücken), wischt
// nicht. Kein Wischen bei offenem Fenster, Menü oder offener Sprechblase. Ein zweiter Finger und Drehen brechen ein Ziehen ab (Zustand wie vorher, R-8.1),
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
const NAV_SPEED = 0.3, NAV_DIMMING = 0.1, NAV_EDGE = 24;
const NAV_OWN = 'input, textarea, select, [contenteditable], .ad-segmentedcontrol, .ad-searchfield-box, [data-eigene-geste], button:not(.side-row)';
const navVeil = document.createElement('div');
navVeil.className = 'nav-schleier';
document.body.append(navVeil);
let navApp = null, navDrag = null, navRun = null;
gesture.add('column', { get active() { return navDrag?.active; } });
const navLock = highlight.clickLock();   // seit 4.50.0 (APD-108) statt navKlickWeg; seit 5.12.0 Sperre der AD-Bean highlight
// seit 4.30.1 (APD-67): die Entscheidungen der Gestenstelle stehen in der Messung (15.21) – ‚nav kandidat‘, ‚nav verworfen‘, ‚nav aktiv‘,
// ‚nav fertig‘, ‚nav zurück gefedert‘, ‚nav abgebrochen‘ mit Weg (Anteil der Breite) und Tempo (px/ms)
const navLog = t => { if (eventLog.active) eventLog.write('nav ' + t); };
// touch-action: pan-y nur, wo gewischt werden kann (Seite mit AD-Bean splitview) – sonst bleibt alles wie bisher
function navUpdate() {
  document.documentElement.classList.toggle('wischt', !!navApp);
}
onUpdate(navUpdate);   // nach jedem Aufbau: wo gewischt werden kann, hängt auch vom Inhalt ab (z. B. erst ein offener Eintrag)
const navParts = art => art === 'phone'
  ? [document.getElementById('app'), scrollButtons, document.getElementById('side'), navVeil].filter(Boolean)
  : [document.getElementById('side'), document.getElementById('app'), scrollButtons].filter(Boolean);
// Lage aller Ebenen zum Anteil p: iPhone 0 = Startliste, 1 = Inhalt; iPad 0 = Seitenleiste weg, 1 = Seitenleiste da.
// Seit 4.31.0 (APD-68, Variante B ‚Mitschieben‘): am iPad (art ‚fest‘) rückt der Inhalt mit – bei p = 1 steht er dort, wo er neben der
// festen Seitenleiste beginnt (ihr rechter Rand + 4 px = w − 6), und behält bis zum Einrasten seine volle Breite (html.nav-fest).
function navFrame(art, el, p, w) {
  const ruhig = bewegungRuhig();
  if (art === 'phone') {
    if (el.id === 'side') return { transform: ruhig ? 'none' : `translate3d(${Math.round(-0.3 * w * p)}px,0,0)`, opacity: 1 };
    if (el === navVeil) return { transform: 'none', opacity: ruhig ? 0 : NAV_DIMMING * p };
    return ruhig ? { transform: 'none', opacity: p } : { transform: `translate3d(${Math.round((1 - p) * w)}px,0,0)`, opacity: 1 };
  }
  if (el.id === 'side') return ruhig ? { transform: 'none', opacity: p } : { transform: `translate3d(${Math.round((p - 1) * w)}px,0,0)`, opacity: 1 };
  return { transform: ruhig ? 'none' : `translate3d(${Math.round(p * (w - 6))}px,0,0)`, opacity: 1 };
}
const navWidth = art => art === 'phone' ? innerWidth : (document.getElementById('side')?.getBoundingClientRect().right || 360) + 10;
function navPlace(art, p, w) {
  for (const el of navParts(art)) { const b = navFrame(art, el, p, w); el.style.transform = b.transform; el.style.opacity = b.opacity; }
}
function navBegin(art) {
  navSofort();
  const H = document.documentElement;
  H.classList.add(...art === 'phone' ? ['nav-schiebt'] : ['nav-seite', 'nav-fest']);
  return navWidth(art);
}
function navCleanup() {
  for (const el of navParts('phone')) {
    el.getAnimations?.().forEach(a => { if (a.id === 'nav') a.cancel(); });
    el.style.transform = ''; el.style.opacity = '';
  }
  document.documentElement.classList.remove('nav-schiebt', 'nav-seite', 'nav-fest', 'nav-zieht', 'nav-faehrt');
}
// Bewegung von p = von nach p = nach (Web-Animation, damit die Prüfungen auf ihr Ende warten); fertig() danach.
function navAnimate(art, von, nach, w, fertig) {
  const H = document.documentElement;
  H.classList.remove('nav-zieht');
  const ende = () => { navRun = null; fertig?.(); navCleanup(); updateFab(); };
  if (von === nach) return ende();
  H.classList.add('nav-faehrt');
  // R-1.12 (seit 4.57.0, APD-127/B-3, B-4): hinein bzw. ein (nach > von) mit der Feder, zurück bzw. aus ease-in-out; nach einer Geste der Rest
  // anteilig, mindestens 0,15 s (bis 4.56.0 beides 0,35 s mit cubic-bezier(.2,.8,.2,1))
  const auf = nach > von, dauer = bewegungRuhig() ? 200 : Math.max(GLEIT_MIN_MS, (auf ? GLEIT_AUF_MS : GLEIT_ZU_MS) * Math.abs(nach - von));
  const anims = navParts(art).map(el => {
    const a = el.animate([navFrame(art, el, von, w), navFrame(art, el, nach, w)], { duration: dauer, easing: bewegungRuhig() ? 'cubic-bezier(.2,.8,.2,1)' : auf ? GLEIT_FEDER : GLEIT_ZU, fill: 'forwards' });
    a.id = 'nav';
    return a;
  });
  navRun = { ende, anims };
  anims[0].onfinish = () => { if (navRun?.anims === anims) ende(); };
}
// laufende Bewegung sofort an ihr Ziel (neue Bewegung, Drehen)
function navSofort() { if (navRun) navRun.ende(); }
// Öffnen aus der Startliste (iPhone-Aufbau): change() baut den Inhalt auf, er schiebt sich über die Liste
function navPush(change) {
  dismissPresented();   // APD-149/J-7 (S-17): zuerst ist der Stapel leer, dann wechselt die Ebene
  navSofort();
  change();
  if (!navApp || !isPhone() || !navApp.back.shown()) return;
  focus(document.querySelector('#app .ad-navigationbar'));   // R-1.8 (seit 4.35.0, V12): VoiceOver beginnt mit dem Seitentitel, ohne Rollen
  const w = navBegin('phone');
  navApp.back.below(true);
  navPlace('phone', 0, w);
  navAnimate('phone', 0, 1, w, () => navApp.back.below(false));
}
// Zurück-Schaltfläche (iPhone-Aufbau): bei offener Tastatur erst sie schließen (APD-36), dann schiebt sich der Inhalt hinaus
function navPop() {
  dismissPresented();   // APD-149/J-7 (S-17): wie navPush
  const z = navApp?.back;
  if (!z || !isPhone() || !z.shown()) return;
  if (kbOffen()) document.activeElement?.blur?.();
  nachTastatur(() => {
    if (!z.shown()) return;
    const w = navBegin('phone');
    z.below(true);
    navPlace('phone', 1, w);
    navAnimate('phone', 1, 0, w, () => { z.go(); navReturnFocus(); });
  });
}
// R-1.8 (seit 4.35.0, V12): zurück in der Startliste liegt der Fokus auf der blauen Zeile, sonst auf ihrem Titel – ohne Rollen
function navReturnFocus() {
  focus(document.querySelector('#side .current')) || focus(document.querySelector('#side .side-head h2, #side .pnav-head, .pnav-head'));
}
// panel-left am iPad: die Seitenleiste gleitet herein bzw. hinaus; ohne an schaltet sie um
function navSidebar(an) {
  const s = navApp?.sidebar;
  if (!s || isPhone()) return;
  an ??= !s.shown();
  if (an !== s.shown()) navSlide(an);
}
// Seit 4.31.0 (APD-68): am iPad gleitet die feste Seitenleiste herein und der Inhalt rückt mit; am Ende rastet sie ein – der Inhalt wird
// schmaler, der oberste Eintrag bleibt (keepPlace, R-8.1). Hinaus: erst wird der Inhalt wieder ganz breit (unter der Seitenleiste,
// oberster Eintrag bleibt), dann gleiten beide nach links.
function navSettle() { scrollview.keepPlace(() => { navCleanup(); navApp.sidebar.refresh(); }); }
function navSlide(an) {
  const s = navApp.sidebar;
  s.announce(an);
  if (an) { navBegin('fest'); s.show(true); const w = navWidth('fest'); navPlace('fest', 0, w); navAnimate('fest', 0, 1, w, navSettle); return; }
  let w;
  scrollview.keepPlace(() => { w = navBegin('fest'); navPlace('fest', 1, w); });
  navAnimate('fest', 1, 0, w, () => scrollview.keepPlace(() => { navCleanup(); s.show(false); s.refresh(); }));
}
// Hat das Element (oder ein Vorfahr bis zur Seite) einen eigenen waagrechten Rollbereich, gehört ihm das Wischen.
function navScrollsSideways(t, bis) {
  for (let e = t; e && e !== bis && e !== document.body; e = e.parentElement) {
    if (e.scrollWidth > e.clientWidth + 1 && /auto|scroll/.test(getComputedStyle(e).overflowX)) return true;
  }
  return false;
}
// Seit 5.18.0 (APD-155, Nutzer 22.12.2026): beginnt der Finger in den 24 px am linken Rand (NAV_EDGE), gilt das Zurückwischen bzw. am iPad das Hereinholen der
// Seitenleiste auch über seitlich rollendem Inhalt (z. B. der Vorschau eines gelöschten Reiselogbuchs); weiter innen rollt der Inhalt. edge: dieser Fall
function navCandidate(e) {
  if (!navApp || e.button > 0 || !e.isPrimary || navRun) return null;
  const t = e.target;
  if (!(t instanceof Element) || dlg.open || msg.open || document.querySelector('.menu, .pop, .layer') || t.closest(NAV_OWN)) return null;
  if (gesture.claimed(t)) return null;   // z. B. eine wischbare Kachel (R-7.8)
  const app = document.getElementById('app');
  if (!app?.contains(t)) return null;
  const scrolls = navScrollsSideways(t, app), edge = scrolls && e.clientX <= NAV_EDGE;
  if (scrolls && !edge) return null;
  if (isPhone()) return navApp.back.shown() ? { art: 'phone', richtung: 1, von: 1, nach: 0, edge } : null;
  // seit 4.31.0 (APD-68): am iPad nur herein – ausblenden nur mit panel-left (die Kacheln bleiben frei für Wischaktionen, APD-38/T-10)
  return navApp.sidebar.shown() ? null : { art: 'fest', richtung: 1, von: 0, nach: 1, edge };
}
// Wischen tippt nie an: ein Zeiger, der sich zwischen Drücken und Loslassen mehr als 10 px bewegt hat, löst kein Antippen aus (am Gerät
// erkennt iOS so kein Tippen; mit Maus und Zeichenstift schon) – außer in Feldern (Text markieren). Seit 4.50.0 (APD-108/W-B) zählt der größte
// Weg seit dem Aufsetzen (38 px weg und zurück auf 6 px ist ein Wischen), die Sperre gilt bis zum Loslassen plus 400 ms (navLock).
let navStart = null;
window.addEventListener('pointerdown', e => {
  if (!e.isPrimary) return;
  navLock.release();
  navStart = { x: e.clientX, y: e.clientY, id: e.pointerId, feld: !!e.target.closest?.('input, textarea, select, [contenteditable]') };
}, true);
const navMoved = (a, e) => !!a && a.id === e.pointerId && !a.feld && !e.target.closest?.('input, textarea, select, [contenteditable]')
  && Math.hypot(e.clientX - a.x, e.clientY - a.y) > NAV_ENTSCHEID;
window.addEventListener('pointermove', e => { if (navMoved(navStart, e)) navLock.begin(); }, true);
['pointerup', 'pointercancel'].forEach(t => window.addEventListener(t, e => {
  const a = navStart;
  if (!a || a.id !== e.pointerId) return;
  navStart = null;
  if (t === 'pointerup' && navMoved(a, e)) navLock.begin();
  navLock.end();
}, true));
window.addEventListener('pointerdown', e => {
  if (navDrag) navRelease({ pointerId: navDrag.id, timeStamp: e.timeStamp }, true);   // zweiter Finger, oder das Ende des ersten kam nie an: wie pointercancel
  const k = navCandidate(e);
  navDrag = k && { ...k, x0: e.clientX, y0: e.clientY, t0: e.timeStamp, id: e.pointerId, active: false, spur: [[e.timeStamp, e.clientX]],
    breite: innerWidth, hoehe: innerHeight };
  if (navApp) navLog(k ? `kandidat ${k.art}` : `kein kandidat${e.target.closest?.(NAV_OWN) ? ' eigen' : ''}`);
}, true);
function navActivate(z, e) {
  z.active = true;
  navLock.begin();
  navLog(`aktiv ${z.art} ${Math.round(e.clientX - z.x0)} ${Math.round(e.clientY - z.y0)}`);
  if (kbOffen()) document.activeElement?.blur?.();   // APD-68/F-16: die Tastatur schließt, zurück geht es danach
  scrollview.stop();                                         // APD-68/F-10: ein weiches Rollen endet, das Wischen gilt
  try { e.target.setPointerCapture?.(e.pointerId); } catch {}
  z.w = navBegin(z.art);
  if (z.art === 'phone') navApp.back.below(true);
  else { navApp.sidebar.show(true); z.w = navWidth('fest'); }
  document.documentElement.classList.add('nav-zieht');
  navPlace(z.art, z.von, z.w);
}
window.addEventListener('pointermove', e => {
  const z = navDrag;
  if (!z || e.pointerId !== z.id) return;
  const dx = e.clientX - z.x0, dy = e.clientY - z.y0;
  if (!z.active) {
    if (Math.abs(dx) < NAV_ENTSCHEID && Math.abs(dy) < NAV_ENTSCHEID) return;
    const waagrecht = Math.abs(dx) > Math.abs(dy) * NAV_WAAGRECHT && Math.sign(dx) === z.richtung;
    if (!waagrecht || e.timeStamp - z.t0 > NAV_HALTEN || document.querySelector('.menu, .pop, .layer') || dlg.open) {
      navLog(`verworfen ${!waagrecht ? 'richtung' : e.timeStamp - z.t0 > NAV_HALTEN ? 'gehalten' : 'offen'} ${Math.round(dx)} ${Math.round(dy)}`);
      navDrag = null; return;
    }
    navActivate(z, e);
  }
  if (e.cancelable) e.preventDefault();
  z.spur.push([e.timeStamp, e.clientX]); if (z.spur.length > 8) z.spur.shift();
  z.p = Math.max(0, Math.min(1, z.von + (z.nach - z.von) * Math.abs(dx) / z.w));
  navPlace(z.art, z.p, z.w);
}, { capture: true, passive: false });
function navRelease(e, abbruch) {
  const z = navDrag;
  if (!z || e.pointerId !== z.id) return;
  navDrag = null;
  if (!z.active) { if (abbruch) navLog('abgebrochen vor der entscheidung'); return; }
  navLock.end();
  const spur = z.spur.filter(([t]) => t >= e.timeStamp - 100);
  const tempo = spur.length > 1 && spur.at(-1)[0] > spur[0][0] ? (spur.at(-1)[1] - spur[0][1]) / (spur.at(-1)[0] - spur[0][0]) * z.richtung : 0;
  const weg = Math.abs((z.p ?? z.von) - z.von);
  const geschafft = !abbruch && (weg > 0.5 || (tempo > NAV_SPEED && weg > 0.05));
  const p = z.p ?? z.von;
  navLog(`${abbruch ? 'abgebrochen' : geschafft ? 'fertig' : 'zurück gefedert'} weg ${weg.toFixed(2)} tempo ${tempo.toFixed(2)}`);
  if (z.art === 'phone') {
    if (geschafft) navAnimate('phone', p, 0, z.w, () => { navApp.back.go(); navReturnFocus(); });
    else navAnimate('phone', p, 1, z.w, () => navApp.back.below(false));
  } else {
    if (geschafft) navApp.sidebar.announce(true);
    navAnimate('fest', p, geschafft ? 1 : 0, z.w, geschafft ? navSettle : () => navApp.sidebar.show(false));
  }
}
// APD-67 (Messung P-65): wo der Browser senkrecht rollen darf, beginnt Safari ab 10 px senkrechter Abweichung zu rollen und nimmt der
// Seite den Finger (pointercancel) – auch mitten im Zurückwischen. Ist die Geste entschieden, verhindert touchmove das; nur touchmove
// hält Safari auf (nicht pointermove). Vorher bleibt alles frei – senkrecht rollt der Browser wie bisher.
// Am Rand über seitlich rollendem Inhalt (edge, APD-155) reicht das nicht: Der Browser rollt ihn schon vor den 10 px und nimmt den Finger. Dort hält das erste
// touchmove, das nach rechts geht, ihn auf; senkrecht und nach links rollt er wie bisher.
window.addEventListener('touchmove', e => {
  const z = navDrag, f = e.touches?.[0];
  if (z?.edge && !z.active && !z.held && f) z.held = f.clientX - z.x0 > Math.abs(f.clientY - z.y0);
  if ((z?.active || z?.held) && e.cancelable) e.preventDefault();
}, { capture: true, passive: false });
window.addEventListener('pointerup', e => navRelease(e, false), true);
window.addEventListener('pointercancel', e => navRelease(e, true), true);
// Nach einer Wischgeste kein Antippen dessen, worauf sie begann
window.addEventListener('click', e => { if (navLock.take()) { e.preventDefault(); e.stopPropagation(); } }, true);
// APD-67/F-14 (R-8.1): Drehen bricht ein Ziehen ab – Zustand wie vor dem Ziehen; eine laufende Bewegung springt an ihr Ziel
window.addEventListener('resize', () => {
  const z = navDrag;
  if (z?.active && keepTurnedFrom(z.breite, z.hoehe)) {   // seit 5.10.0 (APD-142/W-3): dieselbe Erkennung wie keepTurned
    navDrag = null;
    navLog('abgebrochen drehen');
    // das Loslassen danach tippt nichts an: navLock bleibt bis zum Loslassen (navActivate), dann noch 400 ms (APD-108/W-12)
    if (z.art === 'phone') navApp.back.below(false);
    else navApp.sidebar.show(false);
    navCleanup();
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
  navVeil.dataset.adBean = 'splitview';
  navApp = {
    back: { shown: () => isPhone() && bean.topColumn === 'secondary', go: () => goPrimary(),
      below: an => { if (an) drawPrimary(true); else if (isPhone() && bean.topColumn === 'secondary') { side.hidden = true; side.classList.remove('page'); } } },
    sidebar: { shown: () => open, show: an => { open = an; drawPrimary(); }, refresh: () => bean.render(),
      announce: an => emit(an ? 'willShow' : 'willHide', { column: 'primary' }) },
  };
  navUpdate();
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
  const late = () => { if (keepTurnReported() && !navDrag && !navRun) { check(); restoreTurn(); } };
  if (window.ResizeObserver) new ResizeObserver(() => requestAnimationFrame(late)).observe(app);   // im nächsten Bild: check ändert selbst die Breite
  return bean;
}
let splitview = null;   // das Exemplar der Seite (AD.splitview)
// APD-61/F-20 (VoiceOver): die ‚Zurück‘-Geste (Z) bzw. Escape geht zurück; die Seitenleiste am iPad lässt sie stehen
document.addEventListener('keydown', e => {
  if (e.key !== 'Escape' || e.defaultPrevented || !navApp || dlg.open || msg.open || document.querySelector('.menu, .pop')) return;
  if (e.target.closest?.('input, textarea, select, [contenteditable]')) return;
  if (isPhone() && navApp.back.shown()) { e.preventDefault(); navPop(); }
});
