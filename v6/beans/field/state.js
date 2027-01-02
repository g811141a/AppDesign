/* ---------- Zustände jedes Eingabefelds (Zentralkern-Architektur 7.9) ---------- */

// Gibt einer Feldart required, disabled, readOnly und error, überall gleich. Benutzt von decimal, textview und datepicker.
//   addFieldStates(bean, { input, place, onReadOnly }) → { refresh(), disconnect() }
//     input: das Eingabefeld, ohne es lassen sich die Zustände nur lesen und setzen · place: dahinter steht die Fehlermeldung · onReadOnly: nach jedem Umschalten von readOnly
//     refresh(): nach jedem Wert, den die App setzt · disconnect(): Meldung weg, Feld wieder wie vorher
// Nur lesen: nur der Text, ohne Rahmen, Fläche und Schatten (.ad-field-readonly). Leer steht ein Strich da, und VoiceOver sagt ‚nicht eingetragen‘ (Designmodell 8)
const EMPTY_TEXT = '–', EMPTY_SPOKEN = 'nicht eingetragen';
const emptyPlaceholders = new WeakMap();   // Eingabefeld → sein graues Muster, solange stattdessen der Strich da steht. Hier und nicht in der Bean, damit eine neue am selben Feld es zurückholt
function showReadOnly(input, on) {
  input.classList.toggle('ad-field-readonly', on); input.readOnly = on;
  if (on) { emptyPlaceholders.set(input, input.getAttribute('placeholder')); input.placeholder = EMPTY_TEXT; return; }
  const before = emptyPlaceholders.get(input); if (before === null || before === undefined) input.removeAttribute('placeholder'); else input.placeholder = before;
}
function addFieldStates(bean, { input = null, place = input, onReadOnly = () => {} } = {}) {
  if (input?.classList.contains('ad-field-readonly')) showReadOnly(input, false);   // von einer beendeten Bean: die neue fängt frisch an
  const state = { required: input?.getAttribute('aria-required') === 'true', disabled: Boolean(input?.disabled), readOnly: false, error: '' };
  let message = null;   // Zeile der Fehlermeldung, erst beim ersten Fehler
  const refresh = () => {
    if (!input) return;
    const empty = state.readOnly && !input.value, id = 'adFieldEmpty', others = (input.getAttribute('aria-describedby') || '').split(/\s+/).filter(x => x && x !== id);
    if (empty && !document.getElementById(id)) { const spoken = document.createElement('span'); spoken.id = id; spoken.hidden = true; spoken.textContent = EMPTY_SPOKEN; document.body.append(spoken); }
    if (empty) others.unshift(id);
    if (others.length) input.setAttribute('aria-describedby', others.join(' ')); else input.removeAttribute('aria-describedby');
  };
  // Gesperrt oder nur lesen: ein Feld mit Cursor vorher verlassen. So ist die Eingabe fertig, und das ⓧ ist weg
  const leave = () => { if (input && document.activeElement === input) input.blur(); };
  const setDisabled = on => { state.disabled = Boolean(on); if (on) leave(); if (input) input.disabled = state.disabled; };
  const setReadOnly = on => {
    const changed = state.readOnly !== Boolean(on); if (on && changed) leave();
    state.readOnly = Boolean(on); if (!input || !changed) return;
    showReadOnly(input, state.readOnly); onReadOnly(); refresh();
  };
  // Meldung, roter Rand, Verbindung und Ansage für VoiceOver wie bei jedem Feld (setError)
  const setErrorText = text => {
    state.error = String(text || ''); if (!input || !message && !state.error) return;
    if (!message) { message = document.createElement('div'); message.className = 'warn'; message.hidden = true; }
    if (!message.isConnected || message.parentNode !== place.parentNode) place.after(message);
    field.setError(input, message, state.error);
  };
  const names = {
    required: on => { state.required = Boolean(on); if (state.required) input?.setAttribute('aria-required', 'true'); else input?.removeAttribute('aria-required'); },
    disabled: setDisabled, readOnly: setReadOnly, error: setErrorText,
  };
  for (const [name, set] of Object.entries(names)) Object.defineProperty(bean, name, { get: () => state[name], set, enumerable: true, configurable: true });
  if (input?.readOnly) bean.readOnly = true;   // steht schon in der Seite
  return { refresh, disconnect() { bean.error = ''; message?.remove(); input = null; } };
}
