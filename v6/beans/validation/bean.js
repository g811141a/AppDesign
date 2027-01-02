/* ---------- AD-Bean validation: Pflichtfelder prüfen (seit 5.26.0, APD-200, umgebaut in Schritt 2.5; R-5.3, R-1.8, R-1.9, R-1.13) ---------- */

// Prüft die Angaben eines Fensters. Eine Meldung erscheint rot unter ihrem Feld, aber erst nach einer Eingabe: wenn ein Textfeld leer verlassen oder geleert wurde, sonst mit
// touch(). Das Häkchen zeigt alle fehlenden Angaben und springt zur ersten; ohne Änderung schließt es einfach. Meldung, roter Rand und Ansage kommen aus der AD-Bean field
// (setError). Schnittstelle, Regeln und Vorbilder stehen im Steckbrief (bean.json). root ist das Fenster (dialog) mit dem Häkchen #dlgOk.
// fields nennt Eingabefelder der Seite oder Beans. Eine Bean hat value, error und change wie jedes Eingabefeld (Zentralkern-Architektur 7.9), mehr weiß validation nicht von ihr:
// Ohne message zeigt sie die Meldung selbst, geleert oder geändert gilt als Eingabe.
function createValidation(root, { rules, unchanged = null } = {}) {
  const ended = new AbortController(), signal = ended.signal, offs = [];
  const isBean = f => typeof f?.on === 'function' && 'error' in f;
  const state = new Map(Object.entries(rules || {}).map(([name, r]) => { const all = [r.fields || []].flat(); return [name, { ...r, beans: all.filter(isBean), fields: all.filter(f => f && !isBean(f)), box: typeof r.message === 'string' ? root?.querySelector?.(r.message) : r.message, touched: false, filled: false }]; }));
  // Meldung in ihre Zeile, mit allen Feldern der Regel verbunden. Ohne Zeile zeigt sie die erste Bean, der Fokus springt dann zu ihr
  const show = (r, text) => { if (r.box) field.setError([...r.fields, ...r.beans.map(b => b.element)], r.box, text); else if (r.beans[0].error !== text) r.beans[0].error = text; };
  const bean = {
    get isValid() { return [...state.values()].every(r => !r.text()); },
    validate() {
      let valid = true;
      for (const r of state.values()) {
        const text = r.text(); if (text) valid = false;
        show(r, text && (r.touched || state.get(r.after)?.filled) ? text : '');
      }
      return valid;
    },
    touch(name) { const r = state.get(name); if (r) r.touched = true; return bean.validate(); },
    // Ende (7.4): alles abgemeldet, Meldungen weg
    disconnect() { if (ended.signal.aborted) return; ended.abort(); offs.forEach(off => off()); if (valid) state.forEach(r => show(r, '')); },
  };
  const valid = root instanceof Element && state.size > 0 && [...state.values()].every(r => (r.box || !r.message && r.beans.length) && typeof r.text === 'function');
  if (!valid) { console.error('validation: root, rules, message oder text fehlt'); return bean; }
  for (const [name, r] of state) for (const f of r.fields.filter(x => x.matches('textarea, input[type=text]'))) {
    r.filled ||= Boolean(f.value.trim());
    f.addEventListener('input', () => { if (f.value.trim()) r.filled = true; else if (r.filled) r.touched = true; bean.validate(); }, { signal });
    f.addEventListener('blur', () => bean.touch(name), { signal });
  }
  for (const [name, r] of state) for (const b of r.beans) {
    r.filled ||= b.value !== null;
    offs.push(b.on('change', () => { const empty = b.value === null; r.touched ||= empty && r.filled; r.filled ||= !empty; bean.validate(); }));
    b.element?.addEventListener('blur', () => bean.touch(name), { signal });
  }
  root.querySelector('#dlgOk')?.addEventListener('click', e => {
    if (unchanged?.()) { e.preventDefault(); root.close('cancel'); return; }
    if (bean.validate()) return;
    e.preventDefault();
    state.forEach(r => { r.touched = true; }); bean.validate();
    // Fokus aufs erste fehlerhafte Feld; fehlt nur eine Auswahl ohne Eingabefeld, auf die erste Schaltfläche ihres Abschnitts
    if (field.focusFirstInvalid(root)) return;
    const step = [...state.values()].find(r => r.box && !r.box.hidden)?.box.closest('.step');
    step?.scrollIntoView({ behavior: bewegungRuhig() ? 'instant' : 'smooth', block: 'center' }); focus(step?.querySelector('button'));
  }, { signal });
  root.dataset.adBean = 'validation';
  bean.validate();
  return bean;
}

