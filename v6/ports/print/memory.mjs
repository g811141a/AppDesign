// Anschluss print ohne Browser, nur für Prüfungen. log: ein Eintrag je Druck, close(): der Benutzer schließt das Menü
// menu: 'auf und zu', 'auf' (bleibt offen bis close()) oder null (das Gerät übergeht das Drucken wie iOS 27 in der App vom Home-Bildschirm)
export function create() {
  let current = null, shut = null;
  const port = {
    menu: 'auf und zu', log: [], close() { shut?.(); shut = null; },
    print({ opened, closed, finished } = {}) {
      port.finish();
      const end = () => { if (current !== end) return; current = shut = null; finished?.(); };
      current = end;
      setTimeout(() => { if (current !== end) return; port.log.push('gedruckt'); if (!port.menu) return; opened?.(); shut = closed; if (port.menu === 'auf und zu') port.close(); }, 50);
      return end;
    },
    finish() { current?.(); },
  };
  return port;
}
