// Teil der Bean appearance: wechselt Form und Farben im laufenden Betrieb. choices: { form: ['round', …], color: ['apple', …] }
// Alle angebotenen Stile sind schon geladen, ein Merkmal an <html> wählt aus. Deshalb kann beim Wechsel keine Datei fehlen
function createStyles({ app, choices, storage, root = document.documentElement }) {
  const select = (kind, name) => {
    if (!choices[kind]?.includes(name)) throw new Error(`appearance: ${kind} ‚${name}‘ wird nicht angeboten`);
    root.dataset[kind] = name;
    storage.setItem(`${app}.style.${kind}`, name);
  };
  return { select, get value() { return Object.fromEntries(Object.keys(choices).map(kind => [kind, root.dataset[kind]])); } };
}
