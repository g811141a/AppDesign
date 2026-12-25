/* ---------- AD-Bean datepicker: Datumsfeld (seit 5.19.0, APD-149 Stufe 4, R-5.1, R-1.13) ---------- */

// Safaris Datumsfeld mit unserem Kalender-Icon, so breit wie das Datum. Bis 5.18.0 dateBox und fitDate im Reiselogbuch und die Klasse .datebox.
// Namen nach Vorbild (Zusammenarbeit 1): UIKit UIDatePicker, Form compact.
// Schnittstelle (R-1.13, Liste der AD-Beans in Designrichtlinie 15) – die App nutzt nur diese Namen:
//   createDatepicker(element, { value '', minimumDate '', maximumDate '', id '', label '' }) – element: ein leerer Platz; Datum als JJJJ-MM-TT (AD.createDatepicker)
//   p.value, p.minimumDate, p.maximumDate – lesen und setzen; setzen meldet nichts · p.element – das Eingabefeld (nur lesen)
//   p.on('change', ({ value }) => …) – das Datum hat sich geändert, auch geleert (''); on gibt eine Abmelde-Funktion zurück
function createDatepicker(element, { value = '', minimumDate = '', maximumDate = '', id = '', label = '' } = {}) {
  const hoerer = { change: new Set() }, input = document.createElement('input');
  // Das Datum steht in der Sprache des Geräts im Feld; gemessen wird die breiteste Schreibweise, leer ein langes Datum. In em wächst die Breite mit der Textgröße.
  const fit = () => {
    if (!input.isConnected) return;
    const cs = getComputedStyle(input), ctx = (createDatepicker.ctx ||= document.createElement('canvas').getContext('2d')), d = new Date((input.value || '2000-12-28') + 'T12:00');
    const two = { day: '2-digit', month: '2-digit', year: 'numeric' };
    ctx.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
    const w = Math.max(...[d.toLocaleDateString('de-DE', two), d.toLocaleDateString(), d.toLocaleDateString(undefined, two)].map(t => ctx.measureText(t).width));
    input.style.setProperty('--ad-datepicker-text', `${(w / parseFloat(cs.fontSize)).toFixed(3)}em`);
  };
  const limit = (name, v) => { if (v) input.setAttribute(name, v); else input.removeAttribute(name); };
  const bean = {
    get value() { return input.value; }, set value(v) { input.value = v || ''; fit(); },
    get minimumDate() { return input.min; }, set minimumDate(v) { limit('min', v); },
    get maximumDate() { return input.max; }, set maximumDate(v) { limit('max', v); },
    get element() { return input; },
    on(name, fn) { const h = hoerer[name]; if (!h || typeof fn !== 'function') return () => {}; h.add(fn); return () => { h.delete(fn); }; },
  };
  if (!(element instanceof Element)) { console.error('datepicker: element fehlt'); return bean; }
  input.type = 'date'; input.className = 'ad-datepicker-field';
  if (id) input.id = id;
  if (label) input.setAttribute('aria-label', label);
  element.classList.add('ad-datepicker'); element.dataset.adBean = 'datepicker';
  element.replaceChildren(input);
  element.insertAdjacentHTML('beforeend', ic('calendar')); element.lastElementChild.classList.add('ad-datepicker-icon');
  Object.assign(bean, { minimumDate, maximumDate, value });
  input.addEventListener('input', () => { fit(); hoerer.change.forEach(fn => { try { fn({ value: input.value }); } catch (e) { console.error(e); } }); });
  return bean;
}

