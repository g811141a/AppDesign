// Dieselbe Prüfung für jedes Eingabefeld. enter: Eingabe wie vom Benutzer, sample: gültiger Wert, empty: Wert ohne Inhalt
function checkField(create, { enter, sample, empty = null }) {
  const errors = [], same = (a, b) => JSON.stringify(a) === JSON.stringify(b), events = [];
  const field = create({}), off = field.on('change', e => events.push(e.value));
  const expect = (ok, text) => { if (!ok) errors.push(text); };
  expect(same(field.value, empty), 'neues Feld ist nicht leer');
  field.value = sample; expect(same(field.value, sample), 'gesetzter Wert kommt nicht unverändert zurück');
  expect(events.length === 0, 'change gemeldet, obwohl die App den Wert gesetzt hat');
  field.value = empty; expect(same(field.value, empty), 'Feld lässt sich nicht leeren');
  enter(field, sample); expect(same(events, [sample]), 'Eingabe des Benutzers nicht genau einmal gemeldet');
  for (const state of ['required', 'disabled', 'readOnly']) { field[state] = true; expect(field[state] === true, `${state} fehlt`); field[state] = false; }
  field.error = 'Bitte prüfen.'; expect(field.error === 'Bitte prüfen.', 'error fehlt'); field.error = '';
  for (const state of ['disabled', 'readOnly']) {
    field.value = empty; field[state] = true; enter(field, sample);
    expect(same(field.value, empty) && events.length === 1, `${state}: Eingabe wirkt trotzdem`); field[state] = false;
  }
  off(); enter(field, sample); expect(events.length === 1, 'meldet nach der Abmeldung weiter');
  return errors;
}
