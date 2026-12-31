// Fehlerprotokoll: hält unerwartete Fehler auf dem Gerät fest. Eingaben des Nutzers stehen nie darin
function createJournal({ storage, app, version, limit = 50 }) {
  const key = `${app}.journal`, read = () => JSON.parse(storage.getItem(key) ?? '[]');
  const add = (error, bean = '') => {
    const last = read(), entry = { at: new Date().toISOString(), version, bean, type: error?.name ?? 'Error', where: String(error?.stack ?? '').match(/[\w.-]+\.js:\d+:\d+/g)?.slice(0, 3) ?? [] };
    storage.setItem(key, JSON.stringify([...last, entry].slice(-limit)));       // die ältesten fallen weg
  };
  addEventListener('error', e => add(e.error));
  addEventListener('unhandledrejection', e => add(e.reason));
  return { add, read };
}
