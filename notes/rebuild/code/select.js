// Welche Prüfungen laufen? cards: { id: { requires: [...] } }, changed: Kennungen geänderter Teile
function selectTests(cards, changed, { sharedChanged = false, browserChanged = false, sinceFull = 0 } = {}) {
  const all = Object.keys(cards);
  if (sharedChanged) return { run: all, reason: 'Grundlage, Ablauf oder gemeinsames Aussehen geändert' };
  if (browserChanged) return { run: all, reason: 'neuer Prüf-Browser' };
  if (sinceFull >= 5) return { run: all, reason: 'fünf Versionen ohne vollen Lauf' };
  if (changed.some(id => !cards[id])) return { run: all, reason: 'Änderung nicht zuzuordnen' };
  const run = new Set(changed);
  for (let grown = true; grown;) {                       // alle, die davon abhängen, auch über Umwege
    grown = false;
    for (const id of all) if (!run.has(id) && cards[id].requires.some(r => run.has(r))) { run.add(id); grown = true; }
  }
  return { run: [...run], reason: 'geändert oder abhängig' };
}
