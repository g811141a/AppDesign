// AppDesign · tests/fields.mjs – eine Prüfung für alle Eingabefelder (Zentralkern-Architektur 7.9, APD-149). Wer sie besteht, arbeitet mit validation, autosave und guidedform
// zusammen, ohne dass diese ihn kennen. tests/bean.mjs führt sie bei jeder Bean aus, deren test.mjs einen Eintrag field hat, in der Seite des Bean-Katalogs mit v6/:
//   field: { value: 4850.5, typed: '4850,5', shown: '4.850,50' }   ein gültiger Wert, was der Nutzer dafür eingibt und was danach im Feld steht
//     dazu auf Wunsch enter: async (page, selector) => { … }        Eingabe wie vom Nutzer, wenn sie kein Text ist; sonst ersetzt typed in einem Zug, was im Feld steht
//     options: Einstellungen, die das Feld immer bekommt
//     readOnlyShown: was bei ‚nur lesen‘ im Feld steht, wenn es etwas anderes ist als shown
// Gegenproben: FAULTS legt um das echte Feld je einen Fehler und nennt genau die Zusicherungen, die davon rot werden müssen. Jede Zusicherung braucht mindestens eine.
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b), INPUT = '#fieldPlace :is(input, textarea, select)', MESSAGE = 'Bitte prüfen.';

// Jede Zusicherung mit ihrer Meldung, wenn sie nicht stimmt
export const TEXTS = {
  empty: 'neues Feld ist nicht leer (value null)', plain: 'neues Feld ist nicht frei (required, disabled, readOnly false, error leer)', value: 'gesetzter Wert kommt nicht unverändert zurück', shown: 'gesetzter Wert steht nicht im Feld',
  quiet: 'change gemeldet, obwohl die App den Wert gesetzt hat', clear: 'Feld lässt sich nicht leeren', focus: 'focus() setzt den Cursor nicht ins Feld', change: 'Eingabe nicht genau einmal mit { value } gemeldet', entered: 'value ist nach der Eingabe nicht der eingegebene Wert',
  off: 'meldet nach der Abmeldung weiter', options: 'Zustand beim Anlegen wirkt nicht', name: 'label ist nicht der Name für VoiceOver',
  required: 'required lässt sich nicht lesen und setzen', requiredShown: 'required: VoiceOver erfährt es nicht oder auch danach noch',
  disabled: 'disabled lässt sich nicht lesen und setzen', disabledFocus: 'disabled: Feld ist erreichbar', disabledEnter: 'disabled: Eingabe wirkt trotzdem', disabledValue: 'disabled: die App kann keinen Wert setzen', disabledActive: 'disabled: Feld mit Cursor bleibt aktiv oder behält das ⓧ', disabledEnd: 'disabled: Feld ist danach nicht wieder frei',
  readOnly: 'readOnly lässt sich nicht lesen und setzen', readOnlyFocus: 'readOnly: Text lässt sich nicht auswählen', readOnlyEnter: 'readOnly: Eingabe wirkt trotzdem', readOnlyActive: 'readOnly: Feld mit Cursor bleibt aktiv oder behält das ⓧ', readOnlyEnd: 'readOnly: Feld ist danach nicht wieder frei',
  readOnlyLook: 'readOnly: sieht aus wie ein Feld zum Eingeben', readOnlyEmpty: 'readOnly: leer steht kein Strich da, oder VoiceOver sagt nicht ‚nicht eingetragen‘', readOnlyEmptyEnd: 'readOnly: Strich oder ‚nicht eingetragen‘ steht noch da, obwohl es nicht mehr stimmt',
  error: 'error lässt sich nicht lesen und setzen', errorShown: 'error: Meldung ist nicht zu sehen oder nicht mit dem Feld verbunden', errorEnd: 'error: Meldung bleibt stehen, obwohl kein Fehler mehr da ist',
  listeners: 'disconnect() lässt Ereignisse angemeldet', disconnect: 'nach disconnect() meldet das Feld weiter oder zeigt noch einen Fehler', again: 'eine neue Bean am selben Platz arbeitet nicht wie die erste',
};

// In der Seite: ein Feld an einem eigenen Platz, seine Ereignisse und alles, was es beim Anlegen anmeldet
function setUp({ factory, fault, INPUT }) {
  const add = EventTarget.prototype.addEventListener, remove = EventTarget.prototype.removeEventListener, listeners = []; let watching = false;
  const capture = o => typeof o === 'object' ? Boolean(o?.capture) : Boolean(o);
  EventTarget.prototype.addEventListener = function (type, fn, o) { if (watching) listeners.push({ target: this, type, fn, capture: capture(o), signal: o?.signal }); return add.call(this, type, fn, o); };
  EventTarget.prototype.removeEventListener = function (type, fn, o) { const i = listeners.findIndex(l => l.target === this && l.type === type && l.fn === fn && l.capture === capture(o)); if (i >= 0) listeners.splice(i, 1); return remove.call(this, type, fn, o); };
  const wrap = fault ? (0, eval)(`(${fault})`) : f => f, test = window.__test = {
    events: [], input: () => document.querySelector(INPUT),
    open(options = {}, keep = false) {
      if (!keep) document.querySelector('#bkProbe').innerHTML = '<button type="button" id="fieldBefore">davor</button><div id="fieldPlace"></div><button type="button" id="fieldAfter">danach</button>';
      listeners.length = 0; watching = true; try { test.field = wrap(AD[factory](document.querySelector('#fieldPlace'), options), test, options); } finally { watching = false; }
      test.events = []; test.off = test.field.on('change', e => test.events.push({ value: e.value }));   // ein alter Name darf daneben stehen, z. B. text bei textview return window.__idle();
    },
    active: () => test.input() === document.activeElement, clearButton: () => !!document.querySelector('#bkProbe .ad-field-clear'),
    listening: () => listeners.filter(l => !l.signal?.aborted).length,
    shownText: () => test.input().value,
    description: () => (test.input().getAttribute('aria-describedby') ?? '').split(/\s+/).filter(Boolean).map(id => document.getElementById(id)).filter(e => e?.checkVisibility()).map(e => e.textContent).join(' '),
    dash: () => test.input().matches(':placeholder-shown') && test.input().placeholder === '–',
    spoken: () => (test.input().getAttribute('aria-describedby') ?? '').split(/\s+/).filter(Boolean).map(id => document.getElementById(id)?.textContent).includes('nicht eingetragen'),
    framed: () => { const c = getComputedStyle(test.input()); return !/, 0\)$/.test(c.borderTopColor) || !/, 0\)$/.test(c.backgroundColor) || c.boxShadow !== 'none'; },
    invalid: () => test.input().getAttribute('aria-invalid') === 'true', required: () => test.input().required || test.input().getAttribute('aria-required') === 'true',
  };
}

// Ein Feld prüfen: Liste der Zusicherungen, die nicht stimmen. page: Seite aus tests/bean.mjs, create: Name der Fabrik-Funktion, fault: eingebauter Fehler
export async function checkField(page, { create, value, typed, shown, readOnlyShown = shown, options: always = {}, enter = async page => { await page.evaluate(() => document.activeElement.select?.()); await page.keyboard.insertText(typed); } }, fault) {
  const red = new Set(), expect = (name, ok) => { if (!ok) red.add(name); }, run = (fn, arg) => page.evaluate(fn, arg), idle = () => run(() => window.__idle());
  await run(setUp, { factory: create, fault: fault ? String(fault) : null, INPUT });
  const open = (options, keep) => run(([o, k]) => window.__test.open(o, k), [{ ...always, ...options }, keep]), set = (name, v) => run(([n, v]) => { window.__test.field[n] = v; return window.__idle(); }, [name, v]), get = name => run(n => window.__test.field[n], name);
  const focus = () => run(() => { document.activeElement?.blur(); window.__test.field.focus(); return window.__idle(); }), events = () => run(() => window.__test.events.splice(0)), read = name => run(n => window.__test[n](), name);
  const input = async () => { await enter(page, INPUT); await idle(); };

  // Wert: leer ist null, die App setzt still, der Nutzer meldet
  await open();
  expect('empty', await get('value') === null); expect('plain', same([await get('required'), await get('disabled'), await get('readOnly'), await get('error')], [false, false, false, '']));
  await set('value', value); expect('value', same(await get('value'), value)); expect('shown', await read('shownText') === shown); expect('quiet', !(await events()).length);
  await set('value', null); expect('clear', await get('value') === null && !await read('shownText'));
  await focus(); expect('focus', await read('active')); await run(INPUT => document.querySelector(INPUT).focus(), INPUT); await events();
  await input(); expect('change', same(await events(), [{ value }])); expect('entered', same(await get('value'), value));
  await set('value', null); await run(() => window.__test.off()); await input(); expect('off', !(await events()).length);

  // Zustände: lesen, setzen, zurücknehmen, beim Anlegen angeben
  for (const [name, on, off] of [['required', true, false], ['disabled', true, false], ['readOnly', true, false], ['error', MESSAGE, '']]) {
    await open(); await set(name, on); const first = await get(name); await set(name, off); expect(name, first === on && await get(name) === off);
    await open({ [name]: on }); expect('options', await get(name) === on && await run(n => { const t = window.__test, f = t.input(); return n === 'required' ? t.required() : n === 'error' ? t.invalid() : f[n]; }, name));
  }
  await open({ label: 'Name des Felds' }); expect('name', /"Name des Felds"/.test(await page.locator(INPUT).ariaSnapshot()));
  await open(); await set('required', true); const told = await read('required'); await set('required', false); expect('requiredShown', told && !await read('required'));

  await open(); await set('value', value); await set('disabled', true); await focus(); const reached = await read('active');
  await run(() => document.querySelector('#fieldBefore').focus()); await page.keyboard.press('Tab'); await idle(); expect('disabledFocus', !reached && !await read('active'));
  await set('value', null); await run(() => window.__test.input().focus()); await input(); expect('disabledEnter', await get('value') === null && !(await events()).length);
  await set('value', value); expect('disabledValue', same(await get('value'), value) && await read('shownText') === shown);
  await set('disabled', false); await run(() => window.__test.input().focus()); expect('disabledEnd', await read('active'));
  await idle(); await set('disabled', true); expect('disabledActive', !await read('active') && !await read('clearButton'));

  await open(); await set('value', value); await set('readOnly', true); await run(() => window.__test.input().focus());
  expect('readOnlyFocus', await run(() => { const f = window.__test.input(); f.select?.(); return f.readOnly && document.activeElement === f && (f.selectionStart === undefined || f.value.slice(f.selectionStart, f.selectionEnd) === f.value); }));
  await input(); await run(typed => { const data = new DataTransfer(); data.setData('text/plain', `  ${typed}  `); window.__test.input().dispatchEvent(new ClipboardEvent('paste', { clipboardData: data, bubbles: true, cancelable: true })); }, typed ?? shown);   // field räumt eingefügte Leerzeichen auf
  expect('readOnlyEnter', same(await get('value'), value) && await read('shownText') === readOnlyShown && !(await events()).length);
  await set('readOnly', false); await run(() => { document.activeElement.blur(); window.__test.input().focus(); return window.__idle(); }); await set('value', null); await events(); await input(); expect('readOnlyEnd', (await events()).length > 0);
  await set('readOnly', true); expect('readOnlyActive', !await read('active') && !await read('clearButton'));
  await open(); const pattern = await run(() => window.__test.input().getAttribute('placeholder')), framed = await read('framed'); await set('readOnly', true); expect('readOnlyLook', framed && !await read('framed')); expect('readOnlyEmpty', await read('dash') && await read('spoken'));
  await set('value', value); const filled = !await read('dash') && !await read('spoken'); await set('readOnly', false); expect('readOnlyEmptyEnd', filled && !await read('spoken') && await run(() => window.__test.input().getAttribute('placeholder')) === pattern);

  await open(); await set('error', MESSAGE); const linked = await read('invalid') && (await read('description')).includes(MESSAGE); await set('error', 'Zweite Meldung'); expect('errorShown', linked && await read('description') === 'Zweite Meldung');
  await set('error', ''); expect('errorEnd', !await read('invalid') && !await read('description') && !await run(() => document.querySelector('#bkProbe').innerText.includes('Zweite Meldung')));

  // Lebenslauf (7.4): beendet heißt abgemeldet, und der Platz ist frei für die nächste
  await open(); await set('error', MESSAGE); await run(() => window.__test.field.disconnect()); await idle(); expect('listeners', !await read('listening'));
  await run(() => window.__test.input().focus()); await idle(); await events(); await input(); expect('disconnect', !(await events()).length && !await read('invalid') && !await read('description'));
  await open({}, true); await run(() => { document.activeElement.blur(); window.__test.input().focus(); return window.__idle(); }); await set('value', null); await input(); expect('again', same(await events(), [{ value }]));
  return [...red];
}

// Je ein Fehler um das echte Feld herum: (Feld, Hilfen der Seite, Einstellungen beim Anlegen) → Feld mit Fehler. red: genau diese Zusicherungen werden rot
export const FAULTS = {
  zero: { red: ['empty', 'clear', 'disabledEnter'], fault: f => Object.create(f, { value: { get: () => f.value ?? 0, set: v => { f.value = v; } } }) },
  born: { red: ['plain'], fault: f => { f.required = true; return f; } },
  other: { red: ['value', 'entered', 'disabledValue', 'readOnlyEnter'], fault: f => Object.create(f, { value: { get: () => f.value === null ? null : [f.value], set: v => { f.value = v; } } }) },
  hidden: { red: ['shown', 'disabledValue', 'readOnlyEnter'], fault: (f, test) => { let own = null, seen; return Object.create(f, { value: { get: () => own !== null && test.input().value === seen ? own : f.value, set: v => { f.value = own = v; if (v !== null) test.input().value = '?'; seen = test.input().value; } } }); } },
  loud: { red: ['quiet', 'off', 'disabledEnter', 'readOnlyEnter', 'again'], fault: f => { const all = new Set(); return Object.create(f, { on: { value: (name, fn) => { const off = f.on(name, fn); all.add(fn); return () => { all.delete(fn); off(); }; } }, value: { get: () => f.value, set: v => { f.value = v; all.forEach(fn => fn({ value: v })); } } }); } },
  full: { red: ['clear', 'disabledEnter'], fault: f => Object.create(f, { value: { get: () => f.value, set: v => { if (v !== null) f.value = v; } } }) },
  lost: { red: ['focus'], fault: f => Object.create(f, { focus: { value: () => {} } }) },
  twice: { red: ['change', 'again'], fault: f => Object.create(f, { on: { value: (name, fn) => { const a = f.on(name, x => fn(x)), b = f.on(name, x => fn(x)); return () => { a(); b(); }; } } }) },
  deaf: { red: ['off'], fault: f => Object.create(f, { on: { value: (name, fn) => { f.on(name, fn); return () => {}; } } }) },
  stale: { red: ['entered'], fault: (f, test) => { let shown = f.value; return Object.create(f, { value: { get: () => test.input() === document.activeElement ? shown : f.value, set: v => { f.value = shown = v; } } }); } },
  options: { red: ['options'], fault: (f, test, options) => { for (const n of ['required', 'disabled', 'readOnly']) if (options[n]) f[n] = false; if (options.error) f.error = ''; return f; } },
  nameless: { red: ['name'], fault: (f, test) => { test.input().removeAttribute('aria-label'); return f; } },
  // Zustand fehlt ganz
  ...Object.fromEntries(Object.entries({ required: ['requiredShown'], disabled: ['disabledFocus', 'disabledEnter', 'disabledActive'], readOnly: ['readOnlyFocus', 'readOnlyEnter', 'readOnlyActive', 'readOnlyLook', 'readOnlyEmpty'], error: ['errorShown'] })
    .map(([name, red]) => [`${name}Missing`, { red: ['plain', name, 'options', ...red], fault: `f => Object.create(f, { ${name}: { get: () => undefined, set: () => {} } })` }])),
  // Zustand lässt sich setzen, aber nicht zurücknehmen; der Name sagt etwas anderes
  ...Object.fromEntries(Object.entries({ required: ['requiredShown'], disabled: ['disabledEnd'], readOnly: ['readOnlyEnd', 'readOnlyEmptyEnd'], error: ['errorEnd'] })
    .map(([name, red]) => [`${name}Stuck`, { red, fault: `f => { let v = f.${name}; return Object.create(f, { ${name}: { get: () => v, set: x => { v = x; if (x) f.${name} = x; } } }); }` }])),
  silent: { red: ['requiredShown'], fault: (f, test) => { let v = f.required; return Object.create(f, { required: { get: () => v, set: x => { v = x; } } }); } },
  dead: { red: ['readOnlyFocus'], fault: f => Object.create(f, { readOnly: { get: () => f.readOnly, set: x => { f.readOnly = x; f.disabled = x; } } }) },
  grey: { red: ['readOnlyEmpty'], fault: (f, test) => Object.create(f, { readOnly: { get: () => f.readOnly, set: x => { const before = test.input().placeholder; f.readOnly = x; if (x) test.input().placeholder = before || '0,00'; } } }) },
  boxed: { red: ['readOnlyLook'], fault: (f, test) => Object.create(f, { readOnly: { get: () => f.readOnly, set: x => { f.readOnly = x; test.input().style.boxShadow = x ? '0 0 2px #000' : ''; } } }) },
  loose: { red: ['errorShown'], fault: (f, test) => Object.create(f, { error: { get: () => f.error, set: x => { f.error = x; test.input().removeAttribute('aria-describedby'); } } }) },
  endless: { red: ['listeners', 'disconnect'], fault: f => Object.create(f, { disconnect: { value: () => {} } }) },
  half: { red: ['disconnect'], fault: (f, test) => Object.create(f, { disconnect: { value: () => { const i = test.input(); f.disconnect(); i.setAttribute('aria-invalid', 'true'); } } }) },
};
