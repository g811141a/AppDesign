// rules.js – Fachregeln der Packliste: reine Funktionen, kein Browser, kein AppDesign
const rules = {
  // Stückzahl: fest oder je Tag, höchstens max
  quantity: (item, days) => item.perDay ? Math.min(item.max ?? Infinity, Math.ceil(item.perDay * days)) : item.count ?? 1,
  // Fortschritt für die Liste: ‚3 von 12 gepackt‘
  progress: items => { const done = items.filter(x => x.packed).length; return { done, all: items.length, complete: items.length > 0 && done === items.length }; },
  // Prüfung über zwei Felder: nennt das Feld und den Schlüssel des Texts
  check: item => item.max != null && item.max < (item.perDay ?? 0) ? [{ field: 'max', text: 'item.max.low' }] : [],
  // Offene zuerst, darin nach Bezeichnung
  sorted: (items, language) => [...items].sort((a, b) => Boolean(a.packed) - Boolean(b.packed) || a.title.localeCompare(b.title, language)),
};
