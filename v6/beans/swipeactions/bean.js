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
  const wm = t => { if (eventLog.active) eventLog.write('wisch ' + t); };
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

