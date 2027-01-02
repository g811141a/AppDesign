/* ---------- Einstellungen (Zentralkern-Architektur 5.6) ---------- */

// Es gilt die letzte Ebene, die etwas sagt. AppDesign gibt vor, das Gerät hat das letzte Wort
// values: je Ebene ein Objekt, der Schlüssel nennt Bean und Einstellung, z. B. { appdesign: { 'recentlydeleted.days': 30 }, app: { 'recentlydeleted.days': 90 } }.
// Gelesen wird bei jeder Frage neu: Eine Ebene darf sich später füllen, z. B. wenn die Daten geladen sind
const LEVELS = ['appdesign', 'app', 'user', 'device'];
function createSettings(values) {
  const origin = key => LEVELS.findLast(level => values[level]?.[key] !== undefined);
  return { get: key => values[origin(key)]?.[key], origin };
}
