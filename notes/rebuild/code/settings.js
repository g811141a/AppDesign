// Einstellungen: Es gilt die letzte Ebene, die etwas sagt. AppDesign gibt vor, das Gerät hat das letzte Wort
const LEVELS = ['appdesign', 'app', 'user', 'device'];
function createSettings(values) {
  const origin = key => LEVELS.findLast(level => values[level]?.[key] !== undefined);
  return { get: key => values[origin(key)]?.[key], origin };
}
