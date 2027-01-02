// Seit 5.26.0 (APD-201): Rechnen mit Kalendertagen im Format JJJJ-MM-TT, unabhängig von Zeitzone und Zeitumstellung (Namen nach Foundation Calendar)
//   calendar.today() · calendar.adding(iso, days) · calendar.days(from, to) – Zahl der Tage dazwischen · calendar.isDate(text)
const calendar = (() => {
  const utc = iso => { const [y, m, d] = iso.split('-').map(Number); return Date.UTC(y, m - 1, d); }, iso = ms => new Date(ms).toISOString().slice(0, 10);
  return {
    today() { const n = new Date(); return iso(Date.UTC(n.getFullYear(), n.getMonth(), n.getDate())); },
    adding(day, days) { return iso(utc(day) + days * 864e5); },
    days(from, to) { return Math.round((utc(to) - utc(from)) / 864e5); },
    isDate(text) { return typeof text === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(text) && !Number.isNaN(Date.parse(text)); },
  };
})();
