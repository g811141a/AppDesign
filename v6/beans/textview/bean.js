/* ---------- AD-Bean textview: Mehrzeiliges Textfeld (seit 5.19.0, APD-149 Stufe 4, umgebaut in Schritt 2.5; R-5.2, R-4.5, R-1.13) ---------- */

// Ein mehrzeiliges Feld, dazu Vorschläge und Smileys zum Einsetzen. Schnittstelle, Regeln und Vorbilder stehen im Steckbrief (bean.json).
// element ist das Textfeld selbst oder ein leerer Platz dafür. Was die Seite am Feld schon angibt (Text, Kennung, Pflicht, gesperrt, nur lesen), gilt, solange die Einstellung fehlt oder null ist.
// ⓧ, Mitwachsen, Cursor am Ende, Großbuchstabe und die Zustände kommen aus der AD-Bean field.
// text ist der alte Name von value: leer ist er '', value ist dann null. Bei change stehen beide
const textviewInputs = new WeakMap();   // Textfeld → seine Bean: Nimmt eine neue dasselbe Feld, endet die alte
function createTextview(element, { value = null, text = null, id = '', label = '', placeholder = '', required = null, disabled = null, readOnly = null, error = '' } = {}) {
  const listeners = { change: new Set() }, ended = new AbortController();
  let f = null, states = null;
  const emit = () => listeners.change.forEach(fn => { try { fn({ value: bean.value, text: f.value }); } catch (e) { console.error(e); } });
  const blocked = () => !f || bean.disabled || bean.readOnly;
  // Die Eingabe meldet sich wie beim Tippen (input): das Feld wächst mit, das ⓧ steht richtig, ein Rückgängig nach dem Leeren verfällt (R-5.6)
  const put = (text, pos, preventScroll) => {
    f.value = text;
    f.focus({ preventScroll });
    f.setSelectionRange(pos, pos);
    f.dispatchEvent(new Event('input', { bubbles: true }));
  };
  // liegt das Ende des Felds unter dem Bereich (bei offener Tastatur endet er über ihr), rollt er so weit, dass es zu sehen ist
  const reveal = () => {
    const c = f.closest('.dlg-body, .rolle'), d = c ? f.getBoundingClientRect().bottom - (c.getBoundingClientRect().bottom - 16) : 0;
    if (d > 0) c.scrollTop += d;
  };
  const bean = {
    get value() { return f?.value || null; },
    set value(v) { if (!f) return; f.value = v ?? ''; field.sizeToFit(f); states.refresh(); },
    get text() { return f ? f.value : ''; },
    set text(v) { bean.value = v; },
    get element() { return f; },
    focus() { f?.focus(); },
    appendLine(text = '') {
      if (blocked()) return;
      const v = f.value, next = v + (v && !v.endsWith('\n') ? '\n' : '') + text;
      put(next, next.length, true);
      reveal();
    },
    insertSymbol(symbol) {
      if (blocked() || !symbol) return;
      const v = f.value, pos = f.selectionStart ?? v.length, start = pos ? v.lastIndexOf('\n', pos - 1) + 1 : 0, head = v.slice(start, pos);
      const alone = graphemes(head).every(g => isEmoji(g) || /^\s+$/.test(g));
      const before = alone ? v.slice(0, start) + head.trimEnd() + symbol + ' ' : v.slice(0, pos) + '\n' + symbol + ' ';
      put(before + v.slice(pos).replace(/^[ \t]+/, ''), before.length, false);   // seit 5.25.0 (APD-149/S-84, R-5.2): stand der Cursor vor einem Leerzeichen, blieben sonst zwei
    },
    // Ende (7.4): alles abgemeldet, Feld und Text bleiben stehen
    disconnect() { ended.abort(); listeners.change.clear(); states?.disconnect(); if (f) textviewInputs.delete(f); f = null; },
    on(name, fn) { const h = listeners[name]; if (!h || typeof fn !== 'function') return () => {}; h.add(fn); return () => { h.delete(fn); }; },
  };
  if (element instanceof HTMLTextAreaElement) f = element;
  else if (element instanceof HTMLElement && !element.matches('input, select, button')) { f = element.querySelector('textarea') || document.createElement('textarea'); if (!f.isConnected || f.parentNode !== element) element.replaceChildren(f); }
  if (!f) { states = addFieldStates(bean); console.error('textview: textarea fehlt'); return bean; }
  textviewInputs.get(f)?.disconnect(); textviewInputs.set(f, bean);
  for (const [k, v] of Object.entries({ id, 'aria-label': label, placeholder })) if (v) f.setAttribute(k, v);
  f.dataset.adBean = 'textview';
  states = addFieldStates(bean, { input: f, place: element, onReadOnly: () => field.sizeToFit(f) });
  for (const [name, v] of Object.entries({ value: value ?? text, required, disabled, readOnly, error: error || null })) if (v !== null) bean[name] = v;
  f.addEventListener('input', emit, { signal: ended.signal });
  return bean;
}

