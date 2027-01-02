/* ---------- AD-Bean longpress: Langes Drücken (seit 5.12.0, APD-135/B-3.3 Schritt 3, umgebaut in Schritt 2.5; R-3.5, R-1.15, R-3.6, R-1.13) ---------- */

// Langes Drücken auf element: ab liftDelay hebt es sich an, nach minimumPressDuration kommt ‚longpress‘, kurz angetippt ‚tap‘. Schnittstelle, Regeln und Vorbilder stehen im Steckbrief (bean.json).
// Es gilt nur, solange genau ein Finger still liegt. Weiter als allowableMovement gewandert, ein zweiter Finger oder die Fläche um ihn herum rollt: abgebrochen. Safari meldet beim Ziehen
// der Smiley-Leiste kein pointercancel, deshalb hört die Bean selbst auf das Rollen (APD-76). Löst es aus, senkt sich das Element, und die Rückmeldung beim Berühren endet (AD-Bean highlight).
// Angehoben trägt es die Klasse .lifted. In einer Leiste, die seitlich rollt, schneidet der Rand es ab: Dort hebt sich stattdessen sein Zeichen auf einem hellen Kreis mit Schatten als eigene
// Ebene darüber (.lift-layer, sichtbar mit .up, beim Senken .gone), und das Element trägt dazu .lift-origin (APD-106, Variante C). Die Ebene hängt im offenen Fenster, an body läge sie dahinter (APD-107/S-7, P-88/4).
const LIFT_DELAY = 150, PRESS_DURATION = 600;
function createLongpress(element, { minimumPressDuration = PRESS_DURATION, allowableMovement = LANG_WEG, liftDelay = LIFT_DELAY } = {}) {
  const listeners = { longpress: new Set(), tap: new Set() }, ended = new AbortController();
  const emit = name => listeners[name].forEach(fn => { try { fn({ element }); } catch (e) { console.error(e); } });
  const on = (name, fn) => { const set = listeners[name]; if (!set || typeof fn !== 'function') return () => {}; set.add(fn); return () => { set.delete(fn); }; };
  if (!(element instanceof Element)) { console.error('longpress: element fehlt'); return { on, disconnect() {} }; }
  let timer = null, lifting = null, layer = null, press = null;   // press: Hörer am Fenster, solange der Finger liegt
  let fired = false, forget = null, x0 = 0, y0 = 0;   // fired: Der Klick beim Loslassen ist kein Antippen
  const inStrip = () => { for (let e = element.parentElement; e; e = e.parentElement) { const s = getComputedStyle(e); if (/auto|scroll/.test(s.overflowX) && s.overflowY === 'hidden') return true; } return false; };
  const lift = () => {
    element.classList.add('lifted');
    if (!inStrip()) return;
    element.classList.add('lift-origin');
    const r = element.getBoundingClientRect(), d = Math.max(44, Math.min(r.width, r.height)), left = r.left + r.width / 2 - d / 2, top = r.top + r.height / 2 - d / 2;
    layer = document.createElement('div');
    layer.className = 'lift-layer'; layer.setAttribute('aria-hidden', 'true');
    layer.style.cssText = `left:${left}px;top:${top}px;width:${d}px;height:${d}px;font-size:${getComputedStyle(element).fontSize}`;
    layer.textContent = element.textContent;
    (element.closest('dialog') || document.body).append(layer);
    // Ist das Fenster selbst verschoben, misst es von seiner eigenen Ecke: nachrücken
    const at = layer.getBoundingClientRect();
    if (Math.abs(at.left - left) > 0.5 || Math.abs(at.top - top) > 0.5) { layer.style.left = `${2 * left - at.left}px`; layer.style.top = `${2 * top - at.top}px`; }
    requestAnimationFrame(() => requestAnimationFrame(() => layer?.classList.add('up')));
  };
  const lower = () => {
    element.classList.remove('lifted', 'lift-origin');
    if (layer) { const l = layer; layer = null; l.classList.add('gone'); setTimeout(() => l.remove(), 200); }
  };
  const stop = () => { clearTimeout(timer); clearTimeout(lifting); timer = lifting = null; lower(); press?.abort(); press = null; };
  const listen = (type, fn) => element.addEventListener(type, fn, { signal: ended.signal });
  listen('pointerdown', e => {
    if (!e.isPrimary) return;   // ein zweiter Finger drückt nicht lange (er bricht ab, siehe unten)
    stop();
    fired = false; clearTimeout(forget); x0 = e.clientX; y0 = e.clientY;
    press = new AbortController(); const during = { capture: true, passive: true, signal: press.signal };
    addEventListener('scroll', e => { if (e.target.contains?.(element)) stop(); }, during);
    addEventListener('pointerdown', e => { if (!e.isPrimary) stop(); }, during);
    lifting = setTimeout(() => { lifting = null; if (!gesture.active('column', 'row')) lift(); }, liftDelay);
    timer = setTimeout(() => {
      stop(); if (gesture.active('column', 'row')) return;   // nicht während einer Wischgeste (APD-61/F-11)
      fired = true; highlight.clear();
      // Der Klick nach dem Loslassen kommt nicht immer hier an, er kann auf die Ebene eines Menüs fallen. Danach zählt der nächste Klick wieder, auch von VoiceOver
      const released = () => { clearTimeout(forget); forget = setTimeout(() => { fired = false; }, SCHICHT_KLICK_MS); };
      for (const type of ['pointerup', 'pointercancel']) addEventListener(type, released, { capture: true, once: true, signal: ended.signal });
      emit('longpress');
    }, minimumPressDuration);
  });
  listen('pointermove', e => { if (timer && Math.hypot(e.clientX - x0, e.clientY - y0) > allowableMovement) stop(); });
  for (const type of ['pointerup', 'pointerleave', 'pointercancel']) listen(type, stop);
  listen('keydown', () => { fired = false; });   // die Eingabetaste meint das Element, nicht das Loslassen
  listen('contextmenu', e => e.preventDefault());
  listen('click', e => {
    e.preventDefault();
    if (fired) { fired = false; return; }
    emit('tap');
  });
  element.dataset.adBean = 'longpress';
  return { on, disconnect() { if (ended.signal.aborted) return; stop(); ended.abort(); delete element.dataset.adBean; } };
}

