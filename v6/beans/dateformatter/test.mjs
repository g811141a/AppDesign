// Prüfungen der Bean dateformatter (Zentralkern-Architektur 7.2 und 15, APD-149). Aufruf: node tests/bean.mjs dateformatter. Der Fall S-80 stammt aus tests/katalog.mjs.
// Nicht hier: die fertigen Dateinamen, Backup in tests/backup.mjs, Abgleichbericht in tests/abgleich.mjs, angezeigte in tests/hig.mjs (texteMenues), hier nur ihre Formen file und fileTime · R-1.13 in tests/beans.mjs und tests/doku.mjs
import { dateformatterHandle } from './handle.mjs';

const behaviour = { dark: false }, DAY = '2026-03-05', AT = [2026, 2, 5, 14, 7];   // Donnerstag, 5. März 2026, 14:07 am Gerät
const TEXTS = { date: '05.03.2026', dayMonth: '05.03.', weekday: 'Do, 05.03.', full: 'Donnerstag, 05.03.2026', time: '14:07', dateTime: '05.03.2026 um 14:07', file: '2026.03.05', fileTime: '2026.03.05 14.07' };
const DAYS = ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'];   // 1. bis 7. November 2026
// [Datum, Form, Text]
const CASES = [
  ['2026-01-01', 'date', '01.01.2026'], ['2027-01-01T00:05', 'fileTime', '2027.01.01 00.05'], ['2026-12-31', 'file', '2026.12.31'], ['2028-02-29', 'full', 'Dienstag, 29.02.2028'], [DAY, 'time', '00:00'], [DAY, 'dateTime', '05.03.2026 um 00:00'], ['2026-03-05T09:05', 'dateTime', '05.03.2026 um 09:05'],
  ['2026-03-05T23:30:00Z', 'dateTime', '06.03.2026 um 00:30'], ['2026-07-05T23:30:00Z', 'dateTime', '06.07.2026 um 01:30'],   // Zeitzone des Geräts, Winter und Sommer
  ['', 'date', ''], [null, 'full', ''], ['quatsch', 'date', ''], [NaN, 'date', ''], [0, 'date', '01.01.1970'],
];

export default {
  invisible: 'Die Bean liefert nur Text, sie zeichnet nichts.',
  objects: () => ({ dateformatter: AD.dateformatter }),
  steps: [
    ['Ansehen (S-80)', async t => { t.is('APD-149/S-80, R-10.7 alle acht Formen', await dateformatterHandle(t.page).texts(), TEXTS); }],
    ['Anderes Datum', async t => { const h = dateformatterHandle(t.page); await t.events(); await h.choose('2028-12-28'); await t.settle(); t.is('R-10.7', [await h.texts(), await t.events()], [{ date: '28.12.2028', dayMonth: '28.12.', weekday: 'Do, 28.12.', full: 'Donnerstag, 28.12.2028', time: '14:07', dateTime: '28.12.2028 um 14:07', file: '2028.12.28', fileTime: '2028.12.28 14.07' }, ['string · Donnerstag, 28.12.2028']]); }],
    ['Kein Datum', async t => { const h = dateformatterHandle(t.page); await h.choose(''); await t.settle(); t.is('ohne Datum leer, der Katalog zeigt –', [[...new Set(Object.values(await h.texts()))], await t.events()], [['–'], ['string · leer']]); }],
    ['Jede Form, jede Art von Datum', async t => {
      const h = dateformatterHandle(t.page), styles = Object.keys(TEXTS);
      t.is('Zeitpunkt in ms, Date und Text ergeben dasselbe', await t.page.evaluate(([at, styles]) => [new Date(...at), new Date(...at).getTime(), '2026-03-05T14:07'].map(d => Object.fromEntries(styles.map(s => [s, AD.dateformatter.string(d, s)]))), [AT, styles]), [TEXTS, TEXTS, TEXTS]);
      const list = CASES.map(([d, s]) => [d, s]); (await h.strings(list)).forEach((x, i) => t.is(`R-10.7 ${CASES[i][0]} als ${CASES[i][1]}`, x, CASES[i][2]));
      t.is('jeder Wochentag, kurz und lang', await h.strings(DAYS.flatMap((_, i) => [[`2026-11-0${i + 1}`, 'weekday'], [`2026-11-0${i + 1}`, 'full']])), DAYS.flatMap((d, i) => [`${d.slice(0, 2)}, 0${i + 1}.11.`, `${d}, 0${i + 1}.11.2026`]));
      t.is('ohne Form date, separator nur bei dateTime', await h.strings([[DAY], [DAY, undefined], ['2026-03-05T14:07', 'dateTime', { separator: ', ' }], ['2026-03-05T14:07', 'fileTime', { separator: ', ' }]]), [TEXTS.date, TEXTS.date, '05.03.2026, 14:07', TEXTS.fileTime]);
      t.ok('R-10.7 nie zwei Leerzeichen', !Object.values(TEXTS).some(x => /\s\s/.test(x)));
      t.is('unbekannte Form: eine Meldung in der Konsole, leerer Text', await t.page.evaluate(() => { const real = console.error, said = []; console.error = x => said.push(x); try { return [AD.dateformatter.string('2026-03-05', 'lang'), AD.dateformatter.string('2026-03-05', 'toString'), said]; } finally { console.error = real; } }), ['', '', ['dateformatter: style ‚lang‘ gibt es nicht', 'dateformatter: style ‚toString‘ gibt es nicht']]);
    }, behaviour],
    ['Gerät in New York (S-80)', async t => {   // JJJJ-MM-TT ist dort derselbe Tag, nicht der Vortag, ein Zeitpunkt steht in Ortszeit
      t.is('APD-149/S-80', await t.onDevice({ timezoneId: 'America/New_York' }, page => dateformatterHandle(page).strings([[DAY, 'full'], [DAY, 'dateTime'], ['2028-02-29', 'date'], ['2026-03-05T23:30:00Z', 'dateTime'], ['2026-07-05T03:30:00Z', 'fileTime']])), ['Donnerstag, 05.03.2026', '05.03.2026 um 00:00', '29.02.2028', '05.03.2026 um 18:30', '2026.07.04 23.30']);
    }, behaviour],
  ],
  counterchecks: {
    rule: { red: ['test'], both: true, file: 'beans/dateformatter/bean.js', from: "const day = typeof date === 'string' &&", to: "const day = false &&", steps: ['New York'] },
    behaviour: { red: ['test', 'compare', 'picture'], file: 'beans/dateformatter/bean.js', from: "time: d => `${two(d.getHours())}:", to: "time: d => `${d.getHours() + 1}:", steps: ['Ansehen'] },
    structure: { red: ['compare'], file: 'beans/dateformatter/bean.js', from: 'return {\n    string(', to: 'return {\n    neu() {},\n    string(', steps: ['Ansehen'] },
  },
};
