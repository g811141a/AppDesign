// Vertrag des Anschlusses ‚storage‘: read und write geben immer ein Promise zurück.
// Im Browser schreibt write sofort – beim Verlassen der App geht nichts verloren.
const webStorage = area => ({ read: async key => area.getItem(key), write: async (key, text) => { area.setItem(key, text); } });
// Für Prüfungen ohne Browser. Eine native Fassung (Datei, Datenbank) hält denselben Vertrag ein.
const memoryStorage = () => { const m = new Map(); return { read: async key => m.get(key) ?? null, write: async (key, text) => { m.set(key, text); } }; };
// Dieselbe Prüfung für jede Fassung des Anschlusses
async function checkStorage(port) {
  const errors = [];
  if (await port.read('fehlt') !== null) errors.push('unbekannter Schlüssel: null erwartet');
  await port.write('a', 'Grüße 👋'); if (await port.read('a') !== 'Grüße 👋') errors.push('Text kommt nicht unverändert zurück');
  await port.write('a', ''); if (await port.read('a') !== '') errors.push('leerer Text geht verloren');
  return errors;
}
