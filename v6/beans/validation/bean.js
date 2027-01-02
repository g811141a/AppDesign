/* ---------- AD-Bean validation: Pflichtfelder prüfen (seit 5.26.0, APD-200, R-5.3, R-1.8, R-1.9, R-1.13) ---------- */

// Prüft die Angaben eines Fensters. Eine Meldung erscheint rot unter ihrem Feld, aber erst nach einer Eingabe: wenn ein Textfeld leer verlassen oder geleert wurde, sonst mit
// touch(). Das Häkchen zeigt alle fehlenden Angaben und springt zur ersten; ohne Änderung schließt es einfach. Meldung, roter Rand und Ansage kommen aus der AD-Bean field
// (setError). Bis 5.25.0 schrieben Reiselogbuch und Vorlage das je Fenster selbst. Apple: HIG ‚Entering data‘ – Werte früh prüfen; einen Baustein dafür gibt es nicht.
// Schnittstelle (R-1.13, Liste der AD-Beans in Designrichtlinie 15) – die App nutzt nur diese Namen:
//   createValidation(root, { rules, unchanged }) – root: das Fenster (dialog) mit dem Häkchen #dlgOk
//     rules (Pflicht): { Name: { fields, message, text, after } } – fields: Eingabefelder (Liste, darf leer sein) · message: Element oder Selektor der Meldung · text: Funktion →
//     Meldung, '' = in Ordnung · after: Name einer anderen Regel – ihre Eingabe genügt, damit auch diese Meldung erscheint
//     unchanged: Funktion, true = nichts geändert, das Häkchen schließt ohne Prüfung
//   v.isValid (nur lesen: ohne Meldungen zu zeigen) · v.validate() – prüfen und Meldungen zeichnen, true = alles in Ordnung · v.touch(name) – die Angabe wurde geändert
function createValidation(root, { rules, unchanged = null } = {}) {
  const state = new Map(Object.entries(rules || {}).map(([name, r]) => [name, { ...r, fields: [r.fields || []].flat(), box: typeof r.message === 'string' ? root?.querySelector?.(r.message) : r.message, touched: false, filled: false }]));
  const bean = {
    get isValid() { return [...state.values()].every(r => !r.text()); },
    validate() {
      let valid = true;
      for (const r of state.values()) {
        const text = r.text(); if (text) valid = false;
        field.setError(r.fields, r.box, text && (r.touched || state.get(r.after)?.filled) ? text : '');
      }
      return valid;
    },
    touch(name) { const r = state.get(name); if (r) r.touched = true; return bean.validate(); },
  };
  if (!(root instanceof Element) || !state.size || [...state.values()].some(r => !r.box || typeof r.text !== 'function')) { console.error('validation: root, rules, message oder text fehlt'); return bean; }
  for (const [name, r] of state) for (const f of r.fields.filter(x => x.matches('textarea, input[type=text]'))) {
    r.filled ||= Boolean(f.value.trim());
    f.addEventListener('input', () => { if (f.value.trim()) r.filled = true; else if (r.filled) r.touched = true; bean.validate(); });
    f.addEventListener('blur', () => bean.touch(name));
  }
  root.querySelector('#dlgOk')?.addEventListener('click', e => {
    if (unchanged?.()) { e.preventDefault(); root.close('cancel'); return; }
    if (bean.validate()) return;
    e.preventDefault();
    state.forEach(r => { r.touched = true; }); bean.validate();
    // Fokus aufs erste fehlerhafte Feld; fehlt nur eine Auswahl ohne Eingabefeld, auf die erste Schaltfläche ihres Abschnitts
    if (field.focusFirstInvalid(root)) return;
    const step = [...state.values()].find(r => !r.box.hidden)?.box.closest('.step');
    step?.scrollIntoView({ behavior: bewegungRuhig() ? 'instant' : 'smooth', block: 'center' }); focus(step?.querySelector('button'));
  });
  root.dataset.adBean = 'validation';
  bean.validate();
  return bean;
}

