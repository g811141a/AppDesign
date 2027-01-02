// rules.js – Fachregeln: reine Funktionen, kein Browser, kein AppDesign (Zentralkern-Architektur 5.3)
const rules = {
  // Unterpunkte heißen nach ihrer Stelle: ‚Unterpunkt 1‘
  number: (entry, item) => entry.items.indexOf(item) + 1,
};
