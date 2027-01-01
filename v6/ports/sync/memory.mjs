// Anschluss sync ohne Browser, nur für Prüfungen. Er rechnet nur, deshalb ist es derselbe Code wie im Browser. Nachgestellt ist allein der Name des Geräts (base/layout.js braucht die Seite)
import { readFileSync } from 'node:fs';

const read = name => readFileSync(new URL(name, import.meta.url), 'utf8');

export function create(device = 'iPad') {
  // Die Frist von ‚Zuletzt gelöscht‘ steht in base/shared.js zwischen Teilen, die die Seite brauchen
  const days = read('../../base/shared.js').match(/const recentlyDeletedDays = [^]*?\n}\n/)[0];
  return new Function('deviceName', `${read('../../base/days.js')}\n${days}\n${read('port.js')}\nreturn syncPort;`)(() => device);
}
