// Jeder Text in jeder Sprache vorhanden, mit denselben Platzhaltern?
function checkTexts(tables) {
  const errors = [], keys = [...new Set(Object.values(tables).flatMap(Object.keys))];
  const slots = entry => [...new Set(JSON.stringify(entry).match(/\{\w+\}/g))].sort().join();
  for (const key of keys) {
    const missing = Object.keys(tables).filter(l => tables[l][key] === undefined);
    if (missing.length) errors.push(`‚${key}‘ fehlt in ${missing.join(', ')}`);
    else if (new Set(Object.values(tables).map(t => slots(t[key]))).size > 1) errors.push(`‚${key}‘ hat verschiedene Platzhalter`);
  }
  return errors;
}
