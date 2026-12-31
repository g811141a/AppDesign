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
// Schritt 2.2: Wer etwas beenden will, sobald das nächste Fenster aufgeht, meldet sich mit onNextSource(fn) an. fn läuft sofort, bevor die neue Quelle getönt
// und gemeldet wird, auch wenn dieselbe noch einmal gesetzt wird, nicht beim Freigeben
const nextSourceListeners = new Set();
const onNextSource = fn => { nextSourceListeners.add(fn); };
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
      if (v) nextSourceListeners.forEach(fn => fn());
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

