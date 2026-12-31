// Prüfungen des Anschlusses print (Zentralkern-Architektur 10, Umsetzungsplan Schritt 2.3, APD-149). Aufruf: node tests/ports.mjs print
// Inhalt, Seitentitel und Meldung gehören der Bean quicklook, dort geprüft. Nur am Gerät: das echte Drucken-Menü von iOS
const file = 'ports/print/port.js';

export const port = 'printPort';
export const contract = async (port, t, device) => {
  const wait = ms => new Promise(r => setTimeout(r, ms)), seen = [], take = () => seen.splice(0), report = name => ({ opened: () => seen.push(`${name} offen`), closed: () => seen.push(`${name} zu`), finished: () => seen.push(`${name} fertig`) });
  await device('Drucken-Menü geht auf');
  let end = port.print(report('A')); t.same('erst die Seite, dann das Menü', [take(), await device('gedruckt')], [[], 0]);
  await wait(120); t.same('das Menü geht auf und zu', [take(), await device('gedruckt')], [['A offen', 'A zu'], 1]);
  end(); t.same('beendet', take(), ['A fertig']); end(); port.finish(); t.same('nur einmal beendet', take(), []);
  port.print(); await wait(120); port.finish(); t.same('auch ohne Meldungen', await device('gedruckt'), 1);
  await device('Drucken-Menü bleibt offen'); end = port.print(report('F')); await wait(120); t.same('offen, aber noch nicht zu', [take(), await device('gedruckt')], [['F offen'], 1]); await device('Benutzer schließt es'); t.same('erst jetzt zu', take(), ['F zu']); end(); t.same('danach beendet', take(), ['F fertig']);
  await device('Drucken-Menü geht auf'); const first = port.print(report('B')), second = port.print(report('C')); t.same('ein neuer Druck beendet den vorigen', take(), ['B fertig']);
  first(); t.same('der vorige beendet den neuen nicht', take(), []); await wait(120); t.same('gedruckt wird nur der neue', [take(), await device('gedruckt')], [['C offen', 'C zu'], 1]); second(); t.same('der neue endet für sich', take(), ['C fertig']);
  port.print(report('D')); port.finish(); await wait(120); t.same('vor dem Drucken beendet: Es wird nicht gedruckt', [take(), await device('gedruckt')], [['D fertig'], 0]);
  await device('Drucken-Menü bleibt aus'); end = port.print(report('E')); await wait(120); t.same('das Gerät übergeht das Drucken: nichts gemeldet', [take(), await device('gedruckt')], [[], 1]);
  end(); t.same('beenden räumt trotzdem auf', take(), ['E fertig']); port.finish(); t.same('nichts mehr offen', take(), []);
};
export const devices = {
  browser: {
    'Drucken-Menü geht auf': () => { window.prints = 0; window.print = () => { prints++; dispatchEvent(new Event('beforeprint')); dispatchEvent(new Event('afterprint')); }; },
    'Drucken-Menü bleibt offen': () => { window.print = () => { prints++; dispatchEvent(new Event('beforeprint')); }; },
    'Benutzer schließt es': () => { dispatchEvent(new Event('afterprint')); },
    'Drucken-Menü bleibt aus': () => { window.print = () => { prints++; }; },
    'gedruckt': () => { const n = prints; prints = 0; return n; },
  },
  memory: {
    'Drucken-Menü geht auf': port => { port.menu = 'auf und zu'; },
    'Drucken-Menü bleibt offen': port => { port.menu = 'auf'; },
    'Benutzer schließt es': port => { port.close(); },
    'Drucken-Menü bleibt aus': port => { port.menu = null; },
    'gedruckt': port => port.log.splice(0).length,
  },
};
export const browser = {
  // Die Seite kann auch anders gedruckt werden (Teilen-Menü von Safari). Das gehört zu keinem Druck der App
  'Fremdes Drucken': async ({ page, t }) => {
    t.same('meldet nichts', await page.evaluate(async () => {
      const wait = ms => new Promise(r => setTimeout(r, ms)), seen = [], out = [], say = () => { dispatchEvent(new Event('beforeprint')); dispatchEvent(new Event('afterprint')); return seen.splice(0); }; window.print = () => {};
      out.push(say()); const end = __ports.port.print({ opened: () => seen.push('offen'), closed: () => seen.push('zu') }); await wait(120); end(); out.push(say());
      __ports.port.print({ opened: () => seen.push('offen'), closed: () => seen.push('zu') }); await wait(120); out.push(say(), say()); __ports.port.finish(); return out;
    }), [[], [], ['offen', 'zu'], []]);
  },
  'Wann gedruckt wird': async ({ page, t }) => {
    const ms = await page.evaluate(() => new Promise(r => { const at = performance.now(); window.print = () => r(performance.now() - at); __ports.port.print(); setTimeout(r, 2000, null); })); t.same(`nach 50 ms (${ms && Math.round(ms)} ms)`, ms >= 49, true);
  },
};
export const faults = {
  'sofort gedruckt': { file, find: '}, 50);', replace: '}, 0);', expect: 'Wann gedruckt wird' },
  'gar nicht gedruckt': { file, find: 'window.print(); }', replace: '; }', expect: 'das Menü geht auf und zu' },
  'Öffnen nicht gemeldet': { file, find: "addEventListener('beforeprint', () => opened?.(), once);", replace: '', expect: 'das Menü geht auf und zu' },
  'Schließen nicht gemeldet': { file, find: "addEventListener('afterprint', () => closed?.(), once);", replace: '', expect: 'das Menü geht auf und zu' },
  'Meldungen vertauscht': { file, find: "addEventListener('beforeprint'", replace: "addEventListener('afterprint'", expect: 'offen, aber noch nicht zu' },
  'Ende nicht gemeldet': { file, find: 'finished?.();', replace: '', expect: 'beendet' },
  'zweimal beendet': { file, find: 'if (current !== end) return;', replace: '', expect: 'nur einmal beendet' },
  'der vorige läuft weiter': { file, find: 'port.finish();', replace: '', expect: 'ein neuer Druck beendet den vorigen' },
  'der alte Zeitgeber druckt doch': { file, find: 'if (current === end) window.print();', replace: 'window.print();', expect: 'gedruckt wird nur der neue' },
  'druckt nach dem Beenden': { file, find: 'if (current === end) window.print();', replace: 'if (current === end || !current) window.print();', expect: 'vor dem Drucken beendet' },
  'hört nach dem Ende weiter zu': { file, find: 'events.abort();', replace: '', expect: 'Fremdes Drucken' },
  'meldet jedes Drucken': { file, find: 'once: true, ', replace: '', expect: 'Fremdes Drucken' },
};
