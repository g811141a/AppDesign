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
// Schritt 2.2: Die anderen schreiben ins Protokoll der Grundlage (eventLog), hier wird daraus eine Zeile der Messung
eventLog.connect({ get active() { return measurement?.an; }, write: text => measureLine(text) });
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
// Schritt 2.2: presentation kennt den Messmodus nicht, er meldet sich dort an – für die Lage jedes Menüs und für den versteckten Eintrag
extendMenus({
  placed: measureMenu,
  get hidden() { return !measureAllowed; },
  reveal(items) { measureAllowed = true; return items.flatMap(it => it?.messPlatz ? measureMenuItems(it.messPlatz) : [it]); },
});
