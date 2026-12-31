// Anschluss share ohne Browser, nur für Prüfungen. menu: was das Teilen-Menü tut, null = es gibt keins. arrived: was beim Gerät ankam
const TYPES = { json: 'application/json', html: 'text/html', txt: 'text/plain' };
export function create() {
  const port = {
    menu: async () => {}, arrived: [],
    async share(files) {
      const arrive = way => port.arrived.push(...files.map(f => [way, f.name, TYPES[f.type] ?? '', f.content]));
      if (!port.menu) { arrive('geladen'); return 'downloaded'; }
      await port.menu(); arrive('geteilt'); return 'shared';
    },
  };
  return port;
}
