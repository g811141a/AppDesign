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
  // Innen rollen alle hiermit, das Festhalten bleibt davon unberührt
  const rollTo = (y, smooth = false) => { (bean.element || window).scrollTo({ top: Math.max(0, Math.round(y)), behavior: smooth ? 'smooth' : 'instant' }); }, rollBy = d => { if (Math.round(d)) rollTo(bean.y + d); };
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
    rollBy(d);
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
    if (Math.round(bean.y) !== Math.round(y)) rollTo(y);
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
      if (gesture.active('column', 'window') || /(^|\s)(nav-|sheet-gliding|sheet-dragging)/.test(document.documentElement.className)) return;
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
      rollTo(bean.y + scrollRest() - keepTop.rest);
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
    rollBy(r.top - keepKante(e) - (keepTop.app && keepTop.erstes && keepTop.part > 0 ? keepTop.ab : keepTop.part * r.height));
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
    if (bean.y) rollTo(0);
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
    if (eventLog.active) eventLog.write(`text ${alt} → ${name}`);   // W4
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
  // Wer nach jedem Aufbau der Seite etwas neu bestimmt, meldet sich mit onUpdate an. Es läuft sofort, am Ende von updateFab (Umsetzungsplan Schritt 2.2)
  const updated = new Set(), onUpdate = fn => { updated.add(fn); };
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
    updated.forEach(fn => fn());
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
    // Rollt die App selbst, endet das Festhalten nach einem Fenster (R-7.3), wie bei einem Wischen. Bis 5.26.0 sprang die Seite sofort zurück
    to(y, smooth = false) { holdTop = null; rollTo(y, smooth); },
    by(d) { holdTop = null; rollBy(d); },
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
      scrollButtons: capsule, onUpdate, leisteHoehe, listenHold, listenTitle, listenButtons, listenTurn, updateFab, lockPage, unlockPage, holdAlign, restoreTop, restoreTurn, KEEP_SEL, keepTurnedFrom, keepTurning, keepTurnReported,
      get textName() { return textName; }, get textPx() { return textPx(); },
    },
  };
  return bean;
}
const scrollview = createScrollview(document.body);
// Teile, die andere Bausteine von ui.js brauchen (Fenster, Kopfzeile, splitview, scrollanchor, Hervorheben); die Apps kennen sie nicht.
// scrollButtons: die Kapsel, splitview bewegt sie beim Seitenwechsel mit
const { scrollButtons, onUpdate, lockPage, unlockPage, holdAlign, updateFab, restoreTop, restoreTurn, KEEP_SEL, keepTurnedFrom, keepTurning, keepTurnReported } = scrollview[SCROLLVIEW_PART];
// Rollbereich, Lage und Drehen erfragen Grundlage und Tastatur in viewport. Nach jedem Einstellen der Kopfzeile folgt die Kapsel (Umsetzungsplan Schritt 2.2)
viewport.connect({ get element() { return scrollview.element; }, get y() { return scrollview.y; }, get turning() { return keepTurning(); } });
viewport.on('bar', updateFab);

/* ===== part ===== */
scrollview[SCROLLVIEW_PART].listenHold();   // Seite still: Hörer an dieser Stelle der Reihe

/* ===== part ===== */
scrollview[SCROLLVIEW_PART].listenTitle();   // Titel antippen: Hörer an dieser Stelle der Reihe

/* ===== part ===== */
scrollview[SCROLLVIEW_PART].listenButtons();   // Kapsel und Schnellroll-Griff: Hörer an dieser Stelle der Reihe

/* ===== part ===== */
scrollview[SCROLLVIEW_PART].listenTurn();   // oberster Eintrag und Textgröße: Hörer nach denen der Kopfzeile

