/* ---------- AD-Bean dateformatter: Datum und Uhrzeit als Text (seit 5.19.0, APD-149 Stufe 4, R-10.7, R-1.13) ---------- */

// Alle Datumstexte von App und AppDesign, in der Zeitzone des Geräts. Bis 5.18.0 an fünf Stellen in ui.js und in fünf Funktionen im Reiselogbuch.
// Mit Tagen rechnen (nächster Tag, Zahl der Tage) bleibt Sache der App. Namen nach Vorbild (Zusammenarbeit 1): Foundation DateFormatter.
// Schnittstelle (R-1.13, Liste der AD-Beans in Designrichtlinie 15) – die App nutzt nur diese Namen:
//   AD.dateformatter.string(date, style, { separator ' um ' }) – date: JJJJ-MM-TT, Zeitpunkt in ms oder Date; ohne gültiges Datum ''. separator: zwischen Datum und
//     Uhrzeit bei dateTime
//   style: date 05.03.2026 · dayMonth 05.03. · weekday Do, 05.03. · full Donnerstag, 05.03.2026 · time 14:07 · dateTime 05.03.2026 um 14:07 ·
//     file 2026.03.05 · fileTime 2026.03.05 14.07 (Dateinamen, R-1.6)
function createDateformatter() {
  const WEEKDAYS = ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'];
  const two = n => String(n).padStart(2, '0');
  const STYLES = {
    date: d => `${STYLES.dayMonth(d)}${d.getFullYear()}`,
    dayMonth: d => `${two(d.getDate())}.${two(d.getMonth() + 1)}.`,
    weekday: d => `${WEEKDAYS[d.getDay()].slice(0, 2)}, ${STYLES.dayMonth(d)}`,
    full: d => `${WEEKDAYS[d.getDay()]}, ${STYLES.date(d)}`,
    time: d => `${two(d.getHours())}:${two(d.getMinutes())}`,
    dateTime: (d, separator) => `${STYLES.date(d)}${separator}${STYLES.time(d)}`,
    file: d => `${d.getFullYear()}.${two(d.getMonth() + 1)}.${two(d.getDate())}`,
    fileTime: d => `${STYLES.file(d)} ${two(d.getHours())}.${two(d.getMinutes())}`,
  };
  document.documentElement.dataset.adBean = 'dateformatter';
  return {
    string(date, style = 'date', { separator = ' um ' } = {}) {
      if (!Object.hasOwn(STYLES, style)) { console.error(`dateformatter: style ‚${style}‘ gibt es nicht`); return ''; }
      if (date == null || date === '') return '';
      // JJJJ-MM-TT ist ein Tag am Gerät: new Date('2026-03-05') wäre Mitternacht in UTC, westlich davon also der Vortag
      const day = typeof date === 'string' && date.match(/^(\d{4})-(\d{2})-(\d{2})$/);
      const d = day ? new Date(day[1], day[2] - 1, day[3]) : new Date(date);
      return Number.isNaN(d.getTime()) ? '' : STYLES[style](d, separator);
    },
  };
}
const dateformatter = createDateformatter();

