/* ---------- AD-Bean datepicker: Datumsfeld (seit 5.19.0, APD-149 Stufe 4, umgebaut in Schritt 2.5; R-5.1, R-1.13) ---------- */

// Safaris Datumsfeld mit unserem Kalender-Icon, so breit wie das Datum. Schnittstelle, Regeln und Vorbilder stehen im Steckbrief (bean.json). element ist ein leerer Platz.
// Nur lesen: Ein Datumsfeld lässt den Text nicht auswählen, und leer zeigt es sein eigenes Muster. Deshalb ist dasselbe Eingabefeld so lange ein Textfeld und zeigt das Datum als Text.
// emptyValue: was value und change für ‚leer‘ liefern. null wie jedes Eingabefeld (7.9), AD.createDatepicker gibt '' vor (base/namespace.js): Apps von früher vergleichen damit
const datepickers = new WeakMap();   // Platz → seine Bean: Nimmt eine neue denselben Platz, endet die alte
function createDatepicker(element, { value = null, minimumDate = '', maximumDate = '', id = '', label = '', emptyValue = null, required = false, disabled = false, readOnly = false, error = '' } = {}) {
  const listeners = { change: new Set() }, ended = new AbortController(), { signal } = ended;
  const input = document.createElement('input');
  let date = '', states = null, text = 0;   // date: JJJJ-MM-TT, solange das Feld nur zum Lesen ist · text: Breite des Datums
  const isDate = text => { const probe = document.createElement('input'); probe.type = 'date'; probe.value = text || ''; return probe.value; };
  // Das Datum steht in der Sprache des Geräts im Feld; gemessen wird die breiteste Schreibweise, leer ein langes Datum. In em wächst die Breite mit der Textgröße
  const fit = () => {
    if (!input.isConnected) return;
    const cs = getComputedStyle(input), ctx = (createDatepicker.ctx ||= document.createElement('canvas').getContext('2d')), d = new Date((input.value || '2000-12-28') + 'T12:00');
    const two = { day: '2-digit', month: '2-digit', year: 'numeric' };
    ctx.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
    const shown = bean.readOnly ? [input.value || input.placeholder] : [d.toLocaleDateString('de-DE', two), d.toLocaleDateString(), d.toLocaleDateString(undefined, two)];
    text = Math.max(...shown.map(t => ctx.measureText(t).width));
    input.style.setProperty('--ad-datepicker-text', `${(text / parseFloat(cs.fontSize)).toFixed(3)}em`);
    checkRoom();
  };
  // Breiter als der Platz wird das Feld nicht. Passt das Datum dann nicht neben das Icon, weicht das Icon (.narrow): Antippen geht überall im Feld
  const checkRoom = () => { const icon = input.nextElementSibling; input.classList.toggle('narrow', Boolean(icon) && !bean.readOnly && input.offsetWidth < text + 32 + icon.getBoundingClientRect().width); };
  const room = new ResizeObserver(() => { if (input.isConnected) fit(); });
  const turnReadOnly = () => {
    // Safari und Chrome machen ein Datumsfeld nicht genau so hoch wie ein Textfeld: Die Höhe bleibt, damit beim Umschalten nichts springt
    if (bean.readOnly) { date = input.value; input.style.minHeight = `${input.getBoundingClientRect().height / parseFloat(getComputedStyle(input).fontSize)}em`; input.type = 'text'; input.value = dateformatter.string(date); } else { input.style.minHeight = ''; input.type = 'date'; input.value = date; }
    fit();
  };
  const limit = (name, v) => { if (v) input.setAttribute(name, v); else input.removeAttribute(name); };
  const bean = {
    get value() { return (bean.readOnly ? date : input.value) || emptyValue; },
    set value(v) { if (bean.readOnly) { date = isDate(v); input.value = dateformatter.string(date); } else input.value = v || ''; fit(); states.refresh(); },
    get minimumDate() { return input.min; }, set minimumDate(v) { limit('min', v); },
    get maximumDate() { return input.max; }, set maximumDate(v) { limit('max', v); },
    get element() { return input; },
    focus() { input.focus(); },
    // Ende (7.4): alles abgemeldet, Feld und Datum bleiben stehen
    disconnect() { ended.abort(); room.disconnect(); listeners.change.clear(); states.disconnect(); if (datepickers.get(element) === bean) datepickers.delete(element); },
    on(name, fn) { const h = listeners[name]; if (!h || typeof fn !== 'function') return () => {}; h.add(fn); return () => { h.delete(fn); }; },
  };
  input.type = 'date'; input.className = 'ad-datepicker-field';
  states = addFieldStates(bean, { input, place: element, onReadOnly: turnReadOnly });
  if (!(element instanceof Element)) { console.error('datepicker: element fehlt'); return bean; }
  datepickers.get(element)?.disconnect(); datepickers.set(element, bean);
  if (id) input.id = id;
  if (label) input.setAttribute('aria-label', label);
  element.classList.add('ad-datepicker'); element.dataset.adBean = 'datepicker';
  element.replaceChildren(input);
  element.insertAdjacentHTML('beforeend', ic('calendar')); element.lastElementChild.classList.add('ad-datepicker-icon');
  Object.assign(bean, { minimumDate, maximumDate, value, required, disabled, readOnly, error });
  input.addEventListener('input', () => { fit(); listeners.change.forEach(fn => { try { fn({ value: bean.value }); } catch (e) { console.error(e); } }); }, { signal });
  // Neue Schriftgröße oder weniger Platz, ohne dass sich das Datum ändert
  room.observe(element);
  return bean;
}
// AD.createDatepicker: leer ist '' wie bis 5.26.0
const createDatepickerForApps = (element, options) => createDatepicker(element, { emptyValue: '', ...options });

