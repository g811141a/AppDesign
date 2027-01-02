/* ---------- AD-Bean decimal: Zahlenfeld (seit 5.19.0, APD-149 Stufe 4, umgebaut in Schritt 2.1; R-5.1, R-5.6, R-5.8, R-1.13) ---------- */

// Ein Feld für Zahlen mit Komma: Betrag (‚4.850,00 €‘) oder Kilometer (‚12,5 km‘). Schnittstelle, Regeln und Vorbilder stehen im Steckbrief (bean.json).
// element ist ein leerer Platz. Steht schon ein Eingabefeld darin, nimmt die Bean dieses (setHtml behält so beim Neuaufbau das Feld mit dem Fokus, R-2.3).
// null: ohne Feld, nur für string(). ⓧ, Rückgängig, ‚Fertig‘ und die Fehlermeldung kommen aus der AD-Bean field.
// Regeln des Tippens: Ziffern und ein Komma, ein getippter Punkt gilt als Komma · ‚,5‘ wird ‚0,5‘, führende Nullen vor dem Cursor fallen weg, wenn eine Ziffer folgt · was über die Höchstzahl der Stellen
// ginge, nimmt das Feld nicht an, es bleibt wie vorher · der Cursor bleibt an seiner Ziffer · eingefügter Text ohne Leerzeichen, ‚€‘ und ‚km‘ (normalize) ·
// beim Verlassen kommen fehlende Nachkommastellen dazu.
const decimalInputs = new WeakMap();   // Eingabefeld → seine Bean: Nimmt eine neue dasselbe Feld, endet die alte
function createDecimal(element, { maximumFractionDigits = 2, maximumIntegerDigits = 9, usesGroupingSeparator = true, allowsZero = true, unit = '', placeholder = '', minimumWidth = '',
  id = '', label = '', value = null, required = false, disabled = false, readOnly = false, error = '' } = {}) {
  const listeners = { change: new Set() }, ended = new AbortController(), state = { required: false, disabled: false, readOnly: false, error: '' };
  const group = int => usesGroupingSeparator ? int.replace(/\B(?=(\d{3})+$)/g, '.') : int;
  const strip = text => text.replace(/\./g, '');   // unsere Tausenderpunkte
  const string = n => {
    if (n == null || n === '' || !Number.isFinite(Number(n)) || !allowsZero && !Number(n)) return '';
    const f = 10 ** maximumFractionDigits, [i, d] = Math.abs(Math.round(Number(n) * f) / f).toFixed(maximumFractionDigits).split('.');
    return (Number(n) < 0 && Number(i + '.' + (d || 0)) ? '-' : '') + group(i) + (d ? ',' + d : '');
  };
  // Eingefügter Text → Ziffern mit höchstens einem Komma, sonst null. Punkt und Komma da: das letzte Zeichen trennt die Nachkommastellen. Ein einzelner Punkt mit
  // genau drei Ziffern dahinter (‚1.250‘) ist ein Tausenderpunkt, sonst ein Komma; dasselbe Zeichen mehrmals trennt Tausender, aber nur vor lauter Dreiergruppen.
  // Anführungszeichen am Rand und Satzzeichen dahinter gehören nicht zum Betrag (seit 5.19.1, P-148/1: aus ‚12.50.‘ wurde 1.250,00)
  const normalize = text => {
    const s = text.replace(/\s|€|km/gi, '').replace(/^[‚‘’'"„“”«»‹›(]+|[‚‘’'"„“”«»‹›).,;:!?]+$/g, ''), count = c => s.split(c).length - 1, comma = s.lastIndexOf(','), dot = s.lastIndexOf('.');
    if (!/^[\d.,]+$/.test(s) || !/\d/.test(s)) return null;
    let at = -1;
    if (comma >= 0 && dot >= 0) at = Math.max(comma, dot);
    else if (count(',') === 1) at = comma;
    else if (count('.') === 1 && !/^[1-9]\d{0,2}\.\d{3}$/.test(s)) at = dot;
    const int = at < 0 ? s : s.slice(0, at);
    if (/[.,]/.test(int) && !/^\d+([.,])\d{3}(\1\d{3})*$/.test(int)) return null;
    return int.replace(/[.,]/g, '') + (at < 0 ? '' : ',' + s.slice(at + 1));
  };
  let input = null, last = '', number = null, message = null;   // last: der Text, wie ihn die Bean zuletzt gesetzt hat · message: Zeile der Fehlermeldung, erst beim ersten Fehler
  // Breite in Ziffern (Punkt und Komma zählen halb): der breitere aus Text und Mindestbreite, bean.css rechnet den Platz für das ⓧ dazu. Nur lesen: genau so breit wie der Text
  const fit = () => input.style.setProperty('--ad-decimal-digits', Math.max(...(state.readOnly ? [last || input.placeholder] : [last, minimumWidth, input.placeholder]).map(t => t.replace(/[.,]/g, '').length + (t.match(/[.,]/g) || []).length / 2)));
  const show = text => { last = input.value = text; fit(); };
  // Gesperrt oder nur lesen: ein Feld mit Cursor vorher verlassen. So ist die Zahl fertig, und das ⓧ ist weg
  const block = (name, on) => { state[name] = Boolean(on); if (state[name] && input && document.activeElement === input) input.blur(); if (input) input[name] = state[name]; };
  const bean = {
    get value() { return number; },
    set value(v) { const text = string(v); number = text ? Number(strip(text).replace(',', '.')) : null; if (input) show(text); },
    // Zustände, bei jedem Eingabefeld gleich (Zentralkern-Architektur 7.9)
    get required() { return state.required; },
    set required(on) { state.required = Boolean(on); if (state.required) input?.setAttribute('aria-required', 'true'); else input?.removeAttribute('aria-required'); },
    get disabled() { return state.disabled; },
    set disabled(on) { block('disabled', on); },
    get readOnly() { return state.readOnly; },
    set readOnly(on) { block('readOnly', on); if (input) fit(); },
    get error() { return state.error; },
    // Meldung unter dem Platz, roter Rand, Verbindung und Ansage für VoiceOver wie bei jedem Feld (setError)
    set error(text) {
      state.error = String(text || ''); if (!input || !message && !state.error) return;
      if (!message) { message = document.createElement('div'); message.className = 'warn'; message.hidden = true; }
      if (element.nextSibling !== message) element.after(message);
      field.setError(input, message, state.error);
    },
    get element() { return input; },
    focus() { input?.focus(); },
    string,
    // Ende (7.4): alles abgemeldet. Feld und Text bleiben stehen, das Feld ist frei für eine neue Bean
    disconnect() { ended.abort(); listeners.change.clear(); if (!input) return; bean.error = ''; message?.remove(); decimalInputs.delete(input); input = null; },
    on(name, fn) { const h = listeners[name]; if (!h || typeof fn !== 'function') return () => {}; h.add(fn); return () => { h.delete(fn); }; },
  };
  const start = () => Object.assign(bean, { value, required, disabled, readOnly, error });
  if (element === null) return start();
  if (!(element instanceof Element)) { console.error('decimal: element fehlt'); return bean; }
  input = element.querySelector('input') || document.createElement('input');
  decimalInputs.get(input)?.disconnect(); decimalInputs.set(input, bean);
  for (const [k, v] of Object.entries({ type: 'text', inputmode: 'decimal', autocomplete: 'off', placeholder: placeholder || (maximumFractionDigits ? '0,' + '0'.repeat(maximumFractionDigits) : '0'), id, 'aria-label': label }))
    if (v) input.setAttribute(k, v); else input.removeAttribute(k);
  input.classList.add('ad-decimal-field');
  element.classList.add('ad-decimal'); element.dataset.adBean = 'decimal';
  [...element.childNodes].forEach(n => { if (n !== input) n.remove(); });
  if (input.parentNode !== element) element.append(input);   // ein Feld mit Fokus nicht umhängen
  if (unit) { const u = document.createElement('span'); u.className = 'ad-decimal-unit'; u.textContent = unit; element.append(u); }
  let selected = null;   // Text und Auswahl vor der Eingabe
  const select = () => { selected = { text: input.value, start: input.selectionStart ?? 0, end: input.selectionEnd ?? 0 }; };
  const typed = ({ data, inputType } = {}) => {
    if (state.readOnly) { show(last); return; }   // eingefügter Text mit Leerzeichen: field schreibt ihn selbst ins Feld, auch wenn es nur zum Lesen ist
    // was wurde eingefügt? Auswahl vor der Eingabe (beforeinput) bzw. eingefügter Text (data) sagen es genau. Raten allein genügt nicht: ersetzt ‚12.50‘ den Betrag
    // ‚12.000,00‘, ist ‚12.‘ gleich, aber neu (seit 5.19.1, P-148/1). Fehlt beides (Löschen, Undo-Taste): davor und hinter dem Cursor steht der alte Text
    const now = input.value, caret = input.selectionStart ?? now.length, s = selected;
    selected = null;
    let after = now.slice(caret), inserted, from = 0, known = true;
    if (s && s.text === last && now.length >= s.start + last.length - s.end && now.startsWith(last.slice(0, s.start)) && now.endsWith(last.slice(s.end))) {
      from = s.start; after = last.slice(s.end);
    } else {
      if (!last.endsWith(after)) after = '';
      const to = now.length - after.length, start = data ? to - data.length : -1;
      if (start >= 0 && now.slice(start, to) === data && last.startsWith(now.slice(0, start)) && start <= last.length - after.length) from = start;
      else { known = false; const room = Math.min(last.length - after.length, to); while (from < room && last[from] === now[from]) from++; }
    }
    inserted = now.slice(from, now.length - after.length);
    let before = strip(last.slice(0, from)), rest = strip(after);
    const end = last.length - after.length;
    // Cursor gleich hinter bzw. vor unserem Tausenderpunkt: gelöscht wird die Ziffer daneben, der Punkt kommt von uns (Fund 0069/F-10, vorher blieb die Rücktaste ohne Wirkung)
    if (!inserted && last.slice(from, end) === '.') { if (inputType === 'deleteContentBackward') before = before.slice(0, -1); else if (inputType === 'deleteContentForward') rest = rest.slice(1); }
    const reject = () => { show(last); if (document.activeElement === input) input.setSelectionRange(from, inserted ? end : from); };
    // Ziffern vor dem Komma ohne führende Nullen, Nachkommastellen; null: mehr, als das Feld annimmt
    const digits = t => strip(t).split(',')[0].replace(/^0+/, '').length;
    const split = (raw, max) => {
      const [int0, dec] = raw.split(','), zeros = Math.min(raw.length - rest.length, int0.length - int0.replace(/^0+(?=\d)/, '').length), int = int0.slice(zeros);
      return digits(int) > max || dec !== undefined && (!maximumFractionDigits || dec.length > maximumFractionDigits) ? null : { int, dec };
    };
    const max = Math.max(maximumIntegerDigits, inserted ? digits(last) : 0);
    let parts;
    if (inserted.length > 1 || inserted && inputType === 'insertFromPaste') {
      // für sich gelesen, nicht mit dem Text daneben: sonst würde ‚1.25‘ vor einer ‚0‘ zu 1.250 (seit 5.19.1); ist die Stelle nur geraten (die Seite setzt value und
      // meldet input), zusammen mit dem Text daneben: aus ‚15.234,00‘ wird ‚1.234,00‘, geraten neu ist nur ‚.234,00‘
      const conflict = /[.,]/.test(inserted) && /,/.test(before + rest), read = normalize(known ? inserted : before + inserted + rest);
      if (read === null || conflict && !known) return reject();
      parts = conflict ? null : split(known ? before + read + rest : read, max);
      if (!parts && !known) return reject();
      // passt der Betrag nicht zu dem, was dasteht, ersetzt er ihn ganz (seit 5.19.1, Nutzer 23.12.2026, P-148/1)
      if (!parts) { before = rest = ''; parts = split(read, maximumIntegerDigits); }
    } else {
      if (inserted === '.') inserted = ',';   // ein getippter Punkt gilt als Komma
      if (inserted && !/[\d,]/.test(inserted)) return reject();
      const raw = before + inserted + rest;
      if (raw.split(',').length > 2) return reject();
      parts = split(raw, max);
    }
    if (!parts) return reject();
    const { int, dec } = parts;
    const text = int || dec !== undefined ? group(int || '0') + (dec === undefined ? '' : ',' + dec) : '', changed = text !== last;
    show(text);
    number = text ? Number(strip(text).replace(',', '.')) : null;
    if (number === 0 && !allowsZero) number = null;
    // Cursor: rechts von ihm stehen gleich viele Ziffern wie vorher; an einem Tausenderpunkt davor (die Rücktaste löscht dann die Ziffer)
    let pos = text.length;
    for (let n = rest.length; n > 0 && pos > 0; pos--) if (text[pos - 1] !== '.') n--;
    if (text[pos - 1] === '.') pos--;
    if (document.activeElement === input) input.setSelectionRange(pos, pos);
    if (changed) listeners.change.forEach(fn => { try { fn({ value: number }); } catch (e) { console.error(e); } });
  };
  const leave = () => show(string(number));
  for (const [type, fn] of [['beforeinput', select], ['input', typed], ['blur', leave]]) input.addEventListener(type, fn, { signal: ended.signal });
  return start();
}

