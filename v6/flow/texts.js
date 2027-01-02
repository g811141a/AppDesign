/* ---------- Texte in der gewählten Sprache (Zentralkern-Architektur 9.2 und 9.3) ---------- */

// chooseLanguage(angeboten, gewählt, Sprachen des Geräts): ‚auto‘ folgt dem Gerät. Ist dort keine der angebotenen Sprachen eingestellt, gilt Deutsch, gibt es das nicht, die erste angebotene
const chooseLanguage = (offered, chosen = 'auto', device = navigator.languages ?? []) => offered.includes(chosen) ? chosen : device.map(l => l.slice(0, 2)).find(l => offered.includes(l)) ?? (offered.includes('de') ? 'de' : offered[0]);

// createTexts({ tables, chosen, device }) → { language, text(Schlüssel, Werte) }. tables: je Sprache ihre Texte
//   { n: 3 } wählt Einzahl oder Mehrzahl und füllt {n}, ohne n gilt die Einzahl
//   { form } nennt eine Form des Worts selbst: one, other, dative (‚von 5 Einträgen‘, ohne eigene Angabe wie other). Dazu Formen, die sich nicht errechnen lassen, weil das Geschlecht
//     des Worts zählt: new ‚Neuer Eintrag‘, this ‚Dieser Eintrag‘, none ‚Noch kein Eintrag‘, add ‚Einen neuen‘ (… mit ‚plus‘ anlegen), all unter demselben Schlüssel wie Ein- und Mehrzahl
//   Fehlt ein Text, erscheint der Schlüssel, fehlt eine Form, ‚entry.new‘
const COUNT_FORMS = ['one', 'other', 'dative'];
const formOf = (entry, key, form) => COUNT_FORMS.includes(form) ? typeof entry === 'string' ? entry : entry[form] ?? entry.other : entry[form] ?? `${key}.${form}`;
function createTexts({ tables, chosen, device }) {
  const language = chooseLanguage(Object.keys(tables), chosen, device), plural = new Intl.PluralRules(language), number = new Intl.NumberFormat(language);
  const text = (key, values = {}) => {
    const entry = Object.hasOwn(tables[language], key) ? tables[language][key] : key, { form, n = 1 } = values;   // fehlende Texte findet die Prüfung vorher
    const pattern = form ? formOf(entry, key, form) : typeof entry === 'string' ? entry : entry[plural.select(n)] ?? entry.other;
    return pattern.replace(/\{(\w+)\}/g, (_, name) => typeof values[name] === 'number' ? number.format(values[name]) : values[name] ?? '');
  };
  return { language, text };
}
