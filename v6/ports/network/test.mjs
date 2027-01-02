// Prüfungen des Anschlusses network (Zentralkern-Architektur 10, R-1.5, Umsetzungsplan Schritt 2.3, APD-149). Aufruf: node tests/ports.mjs network
// Meldung, Zeile und die Frage alle 10 s gehören der Bean pathmonitor, dort geprüft. Nur am Gerät: Flugmodus
import { withWorker } from '../../../tests/portworker.mjs';

const file = 'ports/network/port.js';

export const port = 'networkPort';
export const contract = async (port, t, device) => {
  const seen = [], take = () => seen.splice(0), off = port.onStatus(s => seen.push(s));
  await device('ohne Service Worker'); await device('Netz weg'); t.same('das Gerät meldet kein Netz', take(), ['offline']); await device('Netz weg'); t.same('jede Meldung kommt an', take(), ['offline']);
  await device('Netz da'); t.same('ohne Service Worker gilt die Meldung des Geräts', take(), ['online']); port.recall(); port.check(); t.same('ohne Service Worker keine Frage, kein Fehler', [take(), await device('Fragen')], [[], []]);
  await device('mit Service Worker'); port.recall(); port.check(); t.same('zwei Arten zu fragen, noch keine Antwort', [await device('Fragen'), take()], [['recall', 'check'], []]);
  await device('letzte Antwort: aus'); t.same('Netz hängt', take(), ['offline']); await device('letzte Antwort: an'); t.same('Netz antwortet', take(), ['online']);
  await device('Netz weg'); await device('erste Antwort: an'); t.same('Antwort auf eine Frage von vor ‚kein Netz‘ gilt nicht', take(), ['offline']); await device('letzte Antwort: an'); t.same('auch nicht auf die letzte davor', take(), []);
  await device('Netz da'); t.same('mit Service Worker wird erst gefragt', [take(), await device('Fragen')], [[], ['check']]); await device('erste Antwort: an'); t.same('die alte Antwort gilt weiter nicht', take(), []); await device('letzte Antwort: an'); t.same('die neue gilt', take(), ['online']);
  await device('von selbst: aus'); t.same('der Service Worker meldet sich von selbst', take(), ['offline']); await device('Fremdes'); t.same('fremde Nachrichten zählen nicht', take(), []);
  const more = [], stop = port.onStatus(s => more.push(s)); off(); await device('von selbst: an'); t.same('abgemeldet ist nur, wer sich abmeldet', [take(), more.splice(0)], [[], ['online']]);
  stop(); await device('Netz weg'); await device('Netz da'); await device('von selbst: an'); await device('ohne Service Worker'); await device('Netz da'); t.same('ganz abgemeldet', [take(), more], [[], []]);
  await device('Gerät kennt kein Netz'); t.same('sofort: kein Netz', port.offlineNow(), true); await device('Gerät kennt Netz'); t.same('sofort: nichts bekannt', port.offlineNow(), false);
  await device('Dateien der App'); t.same('Datei gelesen', await port.readJson('da.json'), { a: [1] }); await t.fails('nicht da', () => port.readJson('weg.json'), 'NetworkError'); await t.fails('kein lesbarer Inhalt', () => port.readJson('kaputt.json'), 'NotReadableError');
  await device('ohne Netz'); await t.fails('nicht erreichbar', () => port.readJson('da.json'), 'NetworkError');
};
const say = (which, netz) => `() => { const id = asked.${which === 'erste' ? '[0]' : 'at(-1)'}.id; navigator.serviceWorker.dispatchEvent(new MessageEvent('message', { data: { netz: '${netz}', id } })); }`;
const alone = data => `() => { for (const data of ${JSON.stringify(data)}) navigator.serviceWorker.dispatchEvent(new MessageEvent('message', { data })); }`;
export const devices = {
  browser: {
    'Dateien der App': () => { window.fetch = async a => a === 'da.json' ? new Response('{"a":[1]}') : a === 'kaputt.json' ? new Response('<html>') : new Response('', { status: 404 }); },
    'ohne Netz': () => { window.fetch = () => Promise.reject(new TypeError('Failed to fetch')); },
    'ohne Service Worker': () => { window.asked ??= []; window.taken ??= 0; Object.defineProperty(navigator.serviceWorker, 'controller', { configurable: true, get: () => null }); },
    'mit Service Worker': () => { Object.defineProperty(navigator.serviceWorker, 'controller', { configurable: true, get: () => ({ postMessage: m => { asked.push(m); } }) }); },
    'Netz weg': () => { dispatchEvent(new Event('offline')); },
    'Netz da': () => { dispatchEvent(new Event('online')); },
    'Fragen': () => { const l = asked.slice(taken).map(m => ({ '?': 'recall', pruefe: 'check' })[m.netz]); taken = asked.length; return l; },
    'erste Antwort: an': say('erste', 'an').replace('asked.[0]', 'asked[0]'),
    'letzte Antwort: an': say('letzte', 'an'),
    'letzte Antwort: aus': say('letzte', 'aus'),
    'von selbst: an': alone([{ netz: 'an' }]),
    'von selbst: aus': alone([{ netz: 'aus' }]),
    'Fremdes': alone([null, { version: '1.2.3' }, { netz: 'vielleicht' }]),
    'Gerät kennt kein Netz': () => { Object.defineProperty(navigator, 'onLine', { configurable: true, get: () => false }); },
    'Gerät kennt Netz': () => { Object.defineProperty(navigator, 'onLine', { configurable: true, get: () => true }); },
  },
  memory: {
    'Dateien der App': port => { port.files = { 'da.json': '{"a":[1]}', 'kaputt.json': '<html>' }; },
    'ohne Netz': port => { port.onLine = false; },
    'ohne Service Worker': port => { port.worker = false; port.taken ??= 0; },
    'mit Service Worker': port => { port.worker = true; },
    'Netz weg': port => { port.lose(); },
    'Netz da': port => { port.gain(); },
    'Fragen': port => { const l = port.asked.slice(port.taken).map(q => q.what); port.taken = port.asked.length; return l; },
    'erste Antwort: an': port => { port.say('online', port.asked[0].id); },
    'letzte Antwort: an': port => { port.say('online', port.asked.at(-1).id); },
    'letzte Antwort: aus': port => { port.say('offline', port.asked.at(-1).id); },
    'von selbst: an': port => { port.say('online'); },
    'von selbst: aus': port => { port.say('offline'); },
    'Fremdes': () => {},
    'Gerät kennt kein Netz': port => { port.onLine = false; },
    'Gerät kennt Netz': port => { port.onLine = true; },
  },
};
export const browser = {
  // Ohne Nachbau: die Bean serviceworker, ein Server, der ausfällt, hängt und wiederkommt
  'Echter Service Worker': async ({ context, url, t }) => withWorker({ context, url }, async ({ page, server }) => {
    await page.evaluate(() => { window.seen = []; __ports.port.onStatus(s => seen.push(s)); });
    const ask = what => page.evaluate(async what => { seen.length = 0; __ports.port[what](); for (const end = Date.now() + 8000; !seen.length && Date.now() < end;) await new Promise(r => setTimeout(r, 20)); return seen.at(-1) ?? 'keine Antwort'; }, what);
    t.same('Netz da', [await ask('recall'), await ask('check')], ['online', 'online']); await server.stop(); t.same('Server weg', [await ask('check'), await ask('recall')], ['offline', 'offline']);
    await server.start(); t.same('wieder da', await ask('check'), 'online'); server.hang = true; const at = Date.now(); t.same('er hängt', await ask('check'), 'offline'); t.same(`nach 3 s (${Date.now() - at} ms)`, Date.now() - at >= 2900, true);
  }),
};
export const faults = {
  'Antwort 404 ist ein Inhalt': { file, find: 'if (!answer.ok) throw', replace: 'if (false) throw', expect: 'nicht da' },
  'Fehler ohne festen Namen': { file, find: "throw portError('NetworkError', `${address}: ${e.message}`);", replace: 'throw e;', expect: 'nicht erreichbar' },
  'kaputter Inhalt ohne festen Namen': { file, find: "catch { throw portError('NotReadableError', address); }", replace: 'catch (e) { throw e; }', expect: 'kein lesbarer Inhalt' },
  'Gerät ohne Netz überhört': { file, find: "blockedSeq = seq; tell('offline');", replace: 'blockedSeq = seq;', expect: 'das Gerät meldet kein Netz' },
  'nur die erste Meldung': { file, find: "tell('offline'); });", replace: "tell('offline'); }, { once: true });", expect: 'jede Meldung kommt an' },
  'ohne Service Worker nie wieder online': { file, find: "else tell('online'); });", replace: '});', expect: 'ohne Service Worker gilt die Meldung des Geräts' },
  'Fragen verwechselt': { file, find: "recall() { ask('?'); }", replace: "recall() { ask('pruefe'); }", expect: 'zwei Arten zu fragen' },
  'Antworten vertauscht': { file, find: "data.netz === 'aus'", replace: "data.netz !== 'aus'", expect: 'Netz hängt' },
  'Antwort ‚an‘ überhört': { file, find: "else if (data.netz === 'an') tell('online');", replace: '', expect: 'Netz antwortet' },
  'keine Sperre alter Antworten': { file, find: 'blockedSeq = seq; ', replace: '', expect: 'von vor ‚kein Netz‘ gilt nicht' },
  'letzte Frage davor nicht gesperrt': { file, find: 'blockedSeq = seq;', replace: 'blockedSeq = seq - 1;', expect: 'auch nicht auf die letzte davor' },
  'Sperre zu weit': { file, find: 'data.id <= blockedSeq', replace: 'data.id <= blockedSeq + 1', expect: 'die neue gilt' },
  'dieselbe Nummer für alle Fragen': { file, find: 'id: ++seq', replace: 'id: seq || ++seq', expect: 'die neue gilt' },
  'online ohne zu fragen': { file, find: "if (worker()) ask('pruefe'); else tell('online');", replace: "tell('online');", expect: 'mit Service Worker wird erst gefragt' },
  'Meldung ohne Nummer gilt nicht': { file, find: '(data.id && data.id <= blockedSeq)', replace: '!(data.id > blockedSeq)', expect: 'meldet sich von selbst' },
  'jede Nachricht zählt': { file, find: "else if (data.netz === 'an') tell('online');", replace: "else tell('online');", expect: 'fremde Nachrichten zählen nicht' },
  'Abmelden wirkt nicht': { file, find: 'listeners.delete(fn);', replace: '', expect: 'abgemeldet ist nur, wer sich abmeldet' },
  'Abmelden trifft alle': { file, find: 'listeners.delete(fn);', replace: 'listeners.clear();', expect: 'abgemeldet ist nur, wer sich abmeldet' },
  'eine Frage je Zuhörer': { file, find: "ask('pruefe'); else", replace: "listeners.forEach(() => ask('pruefe')); else", expect: 'mit Service Worker wird erst gefragt' },
  'sofort immer online': { file, find: 'return navigator.onLine === false;', replace: 'return false;', expect: 'sofort: kein Netz' },
  'fragt den Service Worker nie': { file, find: 'worker()?.postMessage({ netz: what, id: ++seq });', replace: '', expect: 'Echter Service Worker, Netz da' },
};
