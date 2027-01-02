// Heißt Gleiches überall gleich? commands und texts einer App gegen die gemeinsamen Aktionen
function checkWords({ app, commands, texts }) {
  const errors = [];
  for (const { id, icon, role } of commands) {
    if (role && !ACTIONS[role]) errors.push(`${app}: Rolle ‚${role}‘ gibt es nicht`);
    if (role && Object.values(texts).some(t => t[id])) errors.push(`${app}: ‚${id}‘ hat eine Rolle, das Wort kommt aus AppDesign`);
    if (role) continue;
    for (const [language, t] of Object.entries(texts)) for (const [name, action] of Object.entries(ACTIONS)) {
      if (new RegExp(`(?<!\\p{L})${action[language]}(?!\\p{L})`, 'iu').test(t[id] ?? '')) errors.push(`${app}: ‚${t[id]}‘ ist die Aktion ‚${name}‘, Rolle angeben oder anderes Wort wählen`);
    }
    if (icon === 'trash') errors.push(`${app}: ‚${id}‘ zeigt den Papierkorb ohne Rolle`);
  }
  return errors;
}
