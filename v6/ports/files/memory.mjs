// Anschluss files ohne Browser, nur für Prüfungen. failure: Fehler, den das Gerät beim Lesen meldet
export function create() {
  const port = {
    failure: null,
    async read(file) { if (!port.failure) return file.text(); throw port.failure.name === 'Error' ? port.failure : new DOMException('', 'NotReadableError'); },
  };
  return port;
}
