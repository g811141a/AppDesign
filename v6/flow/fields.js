/* ---------- Felder aus der Feldliste: zeigen, lesen, schreiben (Zentralkern-Architektur 5.2, 6.4 und 7.9) ---------- */

// openFields({ fields, prefix, text }) für die Felder eines Eintrags, in der Reihenfolge der Beschreibung. Welche Bean ein Feld zeigt, sagt FIELD_TYPES (description.js)
//   html                         je Feld ein Abschnitt mit Beschriftung und Platz für die Meldung
//   connect({ root, create, values, onChange })   nach dem Öffnen: legt die Beans an und füllt sie. create wie bei container.open()
//   read() → Werte               leer ist undefined. Was vorn und hinten an Leerraum steht, gehört nicht zum Text
//   rules(errorOf) → rules       für die Bean validation: errorOf(feld) → Meldung, '' = in Ordnung
// Beschriftung ist der Text ‚<prefix>.<feld>‘, der graue Hinweis im leeren Feld ‚<prefix>.<feld>.placeholder‘, wenn es ihn gibt
// diffFields(ziel, vorher, jetzt) schreibt nur, was sich unterscheidet: Was ein anderes Fenster inzwischen an anderen Feldern geändert hat, bleibt stehen
const isSameValue = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const diffFields = (target, before, now) => { for (const name of new Set([...Object.keys(before), ...Object.keys(now)])) if (!isSameValue(before[name], now[name])) { if (now[name] === undefined) delete target[name]; else target[name] = now[name]; } };
function openFields({ fields, prefix, text }) {
  const WRITING = 'autocapitalize="sentences" autocorrect="on" spellcheck="true"', names = Object.keys(fields), parts = new Map(), idOf = name => `f-${name}`;
  const hint = name => { const key = `${prefix}.${name}.placeholder`, found = text(key); return found === key ? '' : found; };
  const control = (name, label) => {
    const id = idOf(name), place = esc(hint(name)), title = `<label for="${id}">${label}</label>`;
    return { text: `${title}<input type="text" id="${id}" ${WRITING} placeholder="${place}">`, textview: `${title}<textarea id="${id}" ${WRITING} placeholder="${place}"></textarea>`,
      toggle: `<label class="check sw"><input type="checkbox" role="switch" id="${id}">${label}</label>` }[fields[name].type] ?? `${title}<div data-field="${name}"></div>`;
  };
  // Je Art: wie sie entsteht → { input, get, set }
  const MAKE = {
    text: ({ input }) => ({ input, get: () => input.value.trim() || undefined, set: v => { input.value = v ?? ''; } }),
    textview: ({ input, create }) => { const t = create('textview', { element: input }); return { input, get: () => t.text.trim() || undefined, set: v => { t.text = v ?? ''; } }; },
    toggle: ({ input }) => ({ input, get: () => input.checked, set: v => { input.checked = Boolean(v); } }),
    decimal: ({ place, create, name, more, onChange }) => { const d = create('decimal', { element: place, id: idOf(name), placeholder: hint(name), ...more }); d.on('change', onChange); return { input: place.querySelector('input'), get: () => d.value ?? undefined, set: v => { d.value = v ?? null; } }; },
    datepicker: ({ place, create, name, more, onChange }) => { const p = create('datepicker', { element: place, id: idOf(name), ...more }); p.on('change', onChange); return { input: p.element, get: () => p.value || undefined, set: v => { p.value = v ?? ''; } }; },
  };
  return {
    html: names.map(name => `<div class="step">${control(name, esc(text(`${prefix}.${name}`)))}<div class="warn" id="${idOf(name)}-error" hidden></div></div>`).join(''),
    connect({ root, create, values, onChange }) {
      for (const name of names) {
        const { type, required, value, ...more } = fields[name], changed = () => onChange(name);
        const part = MAKE[type]({ name, create, more, onChange: changed, input: root.querySelector(`#${idOf(name)}`), place: root.querySelector(`[data-field="${name}"]`) });
        part.set(values[name]); parts.set(name, part); if (type === 'toggle') part.input.addEventListener('change', changed);
      }
    },
    read: () => Object.fromEntries(names.map(name => [name, parts.get(name).get()])),
    rules: errorOf => Object.fromEntries(names.map(name => [name, { fields: parts.get(name).input, message: `#${idOf(name)}-error`, text: () => errorOf(name) }])),
  };
}
