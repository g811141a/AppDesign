// Fläche und Schrift gehören zusammen. Zahl: Mindestkontrast, bei ‚Kontrast erhöhen‘ gilt überall 4,5 (Auszug)
const PAIRS = [['bg', 'ink', 4.5], ['card', 'ink', 4.5], ['card', 'muted', 4.5], ['accent-fill', 'accent-ink', 3], ['danger-fill', 'danger-ink', 3],
  ['done', 'done-ink', 4.5], ['warning', 'warning-ink', 4.5], ['error', 'error-ink', 4.5], ['info', 'info-ink', 4.5]];
const light = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255).map(v => v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)
  .reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0);
const contrast = (a, b) => (Math.max(light(a), light(b)) + 0.05) / (Math.min(light(a), light(b)) + 0.05);
// values: die Farbwerte eines Stils, je einmal für hell, dunkel und ‚Kontrast erhöhen‘
function checkPairs(values, more = false) {
  return PAIRS.flatMap(([surface, text, minimum]) => {
    const missing = [surface, text].filter(name => !values[name]);
    if (missing.length) return [`${missing.join(' und ')} fehlt`];
    const is = contrast(values[surface], values[text]), min = more ? 4.5 : minimum;
    return is < min ? [`${text} auf ${surface}: ${is.toFixed(1)} : 1, nötig ${min} : 1`] : [];
  });
}
