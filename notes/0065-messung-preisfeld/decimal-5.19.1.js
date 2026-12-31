// createDecimal aus AppDesign 5.19.1 (Commit 91d92b4), wörtlich, für die Messseite
const createDecimal5191 = (() => {
const decimalInputs = new WeakMap();   // Eingabefeld → Hörer der Bean abnehmen (nimmt eine neue Bean dasselbe Feld)
function createDecimal(element, { maximumFractionDigits = 2, maximumIntegerDigits = 9, usesGroupingSeparator = true, allowsZero = true, unit = '', placeholder = '', minimumWidth = '',
  id = '', label = '', value = null } = {}) {
  const hoerer = { change: new Set() };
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
  let input = null, last = '', number = null;   // last: der Text, wie ihn die Bean zuletzt gesetzt hat
  const show = text => { last = input.value = text;
    // Breite in Ziffern (Punkt und Komma zählen halb): der breitere aus Text und Mindestbreite, design.css rechnet den Platz für das ⓧ dazu
    input.style.setProperty('--ad-decimal-digits', Math.max(...[text, minimumWidth, input.placeholder].map(t => t.replace(/[.,]/g, '').length + (t.match(/[.,]/g) || []).length / 2))); };
  const bean = {
    get value() { return number; },
    set value(v) { const text = string(v); number = text ? Number(strip(text).replace(',', '.')) : null; if (input) show(text); },
    get element() { return input; },
    string,
    on(name, fn) { const h = hoerer[name]; if (!h || typeof fn !== 'function') return () => {}; h.add(fn); return () => { h.delete(fn); }; },
  };
  if (element === null) { bean.value = value; return bean; }
  if (!(element instanceof Element)) { console.error('decimal: element fehlt'); return bean; }
  input = element.querySelector('input') || document.createElement('input');
  decimalInputs.get(input)?.();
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
    // was wurde eingefügt? Auswahl vor der Eingabe (beforeinput) bzw. eingefügter Text (data) sagen es genau. Raten allein genügt nicht: ersetzt ‚12.50‘ den Betrag
    // ‚12.000,00‘, ist ‚12.‘ gleich, aber neu (seit 5.19.1, P-148/1). Fehlt beides (Löschen, Undo-Taste): davor und hinter dem Cursor steht der alte Text
    const now = input.value, caret = input.selectionStart ?? now.length, s = selected;
    selected = null;
    let after = now.slice(caret), inserted, from = 0;
    if (s && s.text === last && now.length >= s.start + last.length - s.end && now.startsWith(last.slice(0, s.start)) && now.endsWith(last.slice(s.end))) {
      from = s.start; after = last.slice(s.end);
    } else {
      if (!last.endsWith(after)) after = '';
      const to = now.length - after.length, start = data ? to - data.length : -1;
      if (start >= 0 && now.slice(start, to) === data && last.startsWith(now.slice(0, start)) && start <= last.length - after.length) from = start;
      else { const room = Math.min(last.length - after.length, to); while (from < room && last[from] === now[from]) from++; }
    }
    inserted = now.slice(from, now.length - after.length);
    let before = strip(last.slice(0, from)), rest = strip(after);
    const end = last.length - after.length;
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
      const read = normalize(inserted);   // für sich gelesen, nicht mit dem Text daneben: sonst würde ‚1.25‘ vor einer ‚0‘ zu 1.250 (seit 5.19.1)
      if (read === null) return reject();
      parts = /[.,]/.test(inserted) && /,/.test(before + rest) ? null : split(before + read + rest, max);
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
    if (changed) hoerer.change.forEach(fn => { try { fn({ value: number }); } catch (e) { console.error(e); } });
  };
  const leave = () => show(string(number));
  input.addEventListener('beforeinput', select); input.addEventListener('input', typed); input.addEventListener('blur', leave);
  decimalInputs.set(input, () => { input.removeEventListener('beforeinput', select); input.removeEventListener('input', typed); input.removeEventListener('blur', leave); });
  bean.value = value;
  return bean;
}


return createDecimal;
})();
