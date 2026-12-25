// Teil der Bean appearance: tauscht Form und Farben im laufenden Betrieb. choices: { form: ['round', …], color: ['apple', …] }
function createStyles({ app, choices, path, storage }) {
  const links = {}, wanted = {}, value = {};
  for (const l of document.querySelectorAll('link[data-style]')) { links[l.dataset.style] = l; value[l.dataset.style] = l.dataset.name; }
  const select = (kind, name) => new Promise(done => {
    if (!choices[kind]?.includes(name)) throw new Error(`appearance: ${kind} ‚${name}‘ wird nicht angeboten`);
    wanted[kind] = name;
    const link = Object.assign(document.createElement('link'), { rel: 'stylesheet', href: `${path}${kind}/${name}.css` });
    link.onload = () => {
      if (wanted[kind] !== name) { link.remove(); return done(false); }   // inzwischen etwas anderes gewählt
      links[kind]?.remove(); links[kind] = link; value[kind] = name;      // erst jetzt fällt der alte Stil weg
      storage.setItem(`${app}.style.${kind}`, name); done(true);
    };
    link.onerror = () => { link.remove(); done(false); };                 // Datei fehlt: alles bleibt, wie es war
    document.head.append(link);
  });
  return { select, get value() { return { ...value }; } };
}
