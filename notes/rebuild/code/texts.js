// Texte in der gewählten Sprache. chosen: 'auto' folgt dem Gerät; ist dort keine der angebotenen Sprachen eingestellt, gilt Deutsch
function createTexts({ tables, chosen = 'auto', device = navigator.languages ?? [] }) {
  const offered = l => Object.hasOwn(tables, l);
  const language = offered(chosen) ? chosen : device.map(l => l.slice(0, 2)).find(offered) ?? 'de';
  const plural = new Intl.PluralRules(language), number = new Intl.NumberFormat(language);
  const text = (key, values = {}) => {
    const entry = tables[language][key] ?? key;                                  // fehlende Texte findet die Prüfung vorher
    const pattern = typeof entry === 'string' ? entry : entry[plural.select(values.n)] ?? entry.other;
    return pattern.replace(/\{(\w+)\}/g, (_, name) => typeof values[name] === 'number' ? number.format(values[name]) : values[name] ?? '');
  };
  return { language, text };
}
