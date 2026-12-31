// Prüfungen des Anschlusses update (Zentralkern-Architektur 10, R-1.5, R-10.10, Umsetzungsplan Schritt 2.3, APD-149). Aufruf: node tests/ports.mjs update
// Welche Version zählt, die Karte ‚Neue Version‘ und wann gefragt wird, gehört der Bean application, dort geprüft. Nur am Gerät: der Wechsel auf GitHub Pages
import { withWorker } from '../../../tests/portworker.mjs';

const file = 'ports/update/port.js';

export const port = 'updatePort';
export const contract = async (port, t, device) => {
  const seen = [], take = () => seen.splice(0);
  t.same('ohne https nicht angemeldet, kein Fehler', await port.register('sw.js'), 'unavailable');
  await device('Service Worker läuft'); const off = port.onVersion(v => seen.push(v)); t.same('fragt gleich', [await device('Fragen'), take()], [['Version?'], []]);
  await device('nennt 1.2.3'); t.same('die Version kommt an', take(), ['1.2.3']); await device('Fremdes'); t.same('fremde Nachrichten zählen nicht', take(), []);
  await device('ein neuer übernimmt'); t.same('fragt den neuen', await device('Fragen'), ['Version?']); await port.check(); t.same('noch einmal fragen und nachsehen', await device('Fragen'), ['Version?', 'nachsehen']);
  await device('nicht erreichbar'); await t.fails('kein Netz beim Nachsehen', () => port.check(), 'NetworkError'); t.same('gefragt wird trotzdem', await device('Fragen'), ['Version?']);
  await device('gesperrt'); await t.fails('Nachsehen gesperrt', () => port.check(), 'NotAllowedError');
  await device('kaputt'); let error = null; try { await port.check(); } catch (e) { error = [e.name, e.message]; } t.same('ein unbekannter Fehler geht unverändert weiter', error, ['Error', 'kaputt']);
  await device('Fragen'); off(); await device('nennt 1.2.3'); await device('ein neuer übernimmt'); t.same('abgemeldet', [take(), await device('Fragen')], [[], []]);
  await device('kein Service Worker'); await port.check(); const none = port.onVersion(v => seen.push(v)); none(); t.same('ohne Service Worker keine Frage, kein Fehler', [take(), await device('Fragen')], [[], []]);
};
const fails = make => `() => { navigator.serviceWorker.getRegistration = async () => ({ update: async () => { throw ${make}; } }); }`;
export const devices = {
  browser: {
    'Service Worker läuft': () => { window.asked = []; Object.defineProperty(navigator.serviceWorker, 'controller', { configurable: true, get: () => ({ postMessage: m => { if (m.version === '?') asked.push('Version?'); } }) }); navigator.serviceWorker.getRegistration = async () => ({ update: async () => { asked.push('nachsehen'); } }); },
    'Fragen': () => asked.splice(0),
    'nennt 1.2.3': () => { navigator.serviceWorker.dispatchEvent(new MessageEvent('message', { data: { version: '1.2.3' } })); },
    'Fremdes': () => { for (const data of [null, { netz: 'an' }, { version: 5 }]) navigator.serviceWorker.dispatchEvent(new MessageEvent('message', { data })); },
    'ein neuer übernimmt': () => { navigator.serviceWorker.dispatchEvent(new Event('controllerchange')); },
    'nicht erreichbar': fails("new TypeError('Failed to fetch')"),
    'gesperrt': fails("new DOMException('', 'SecurityError')"),
    'kaputt': fails("new Error('kaputt')"),
    'kein Service Worker': () => { Object.defineProperty(navigator.serviceWorker, 'controller', { configurable: true, get: () => null }); navigator.serviceWorker.getRegistration = async () => undefined; },
  },
  memory: {
    'Service Worker läuft': port => { port.worker = true; },
    'Fragen': port => port.asked.splice(0),
    'nennt 1.2.3': port => { port.say('1.2.3'); },
    'Fremdes': () => {},
    'ein neuer übernimmt': port => { port.takeOver(); },
    'nicht erreichbar': port => { port.failure = new DOMException('', 'NetworkError'); },
    'gesperrt': port => { port.failure = new DOMException('', 'NotAllowedError'); },
    'kaputt': port => { port.failure = new Error('kaputt'); },
    'kein Service Worker': port => { port.worker = false; port.failure = null; },
  },
};
export const browser = {
  // Seite unter https, das Anmelden selbst ist nachgebildet: Für ein Zertifikat der Prüfung meldet kein Browser einen Service Worker an
  'Anmelden unter https': async ({ context, url, t }) => {
    const files = { '/': 'text/html', '/ui.js': 'text/javascript', '/design.css': 'text/css' };
    await context.route('https://ports.test/**', async r => { const path = new URL(r.request().url()).pathname; if (!files[path]) return r.fulfill({ status: 404, body: '' }); await r.fulfill({ contentType: `${files[path]}; charset=utf-8`, body: await (await fetch(url + path.slice(1))).text() }); });
    const page = await context.newPage(); await page.goto('https://ports.test/');
    t.same('angemeldet, die sw.js nie aus dem Zwischenspeicher, Fehler mit Namen', await page.evaluate(async () => {
      const calls = [], out = {}, run = () => __ports.port.register('sw.js').catch(e => e.name), set = f => { navigator.serviceWorker.register = async (...a) => { calls.push(a); return f(); }; };
      set(() => ({})); out.fertig = await run(); set(() => { throw new TypeError('404'); }); out['nicht erreichbar'] = await run(); set(() => { throw new DOMException('', 'SecurityError'); }); out.gesperrt = await run(); set(() => { throw new RangeError('x'); }); out.unbekannt = await run();
      return { ...out, calls: calls.length, first: calls[0] };
    }), { fertig: 'registered', 'nicht erreichbar': 'NetworkError', gesperrt: 'NotAllowedError', unbekannt: 'RangeError', calls: 4, first: ['sw.js', { updateViaCache: 'none' }] });
  },
  // Ohne Nachbau: die Bean serviceworker, erst Version 1.0.0, dann liegt 1.1.0 auf dem Server
  'Echter Service Worker': async ({ context, url, t }) => withWorker({ context, url }, async ({ page, server }) => {
    const seen = version => page.evaluate(async version => { for (const end = Date.now() + 8000; !window.seen.includes(version) && Date.now() < end;) await new Promise(r => setTimeout(r, 20)); return [...new Set(window.seen)]; }, version);
    await page.evaluate(() => { window.seen = []; __ports.port.onVersion(v => seen.push(v)); }); t.same('die Version des laufenden', await seen('1.0.0'), ['1.0.0']);
    server.version = server.page = '1.1.0'; await page.evaluate(() => __ports.port.check()); t.same('die neue, sobald sie übernommen hat', await seen('1.1.0'), ['1.0.0', '1.1.0']);
    await server.stop(); t.same('ohne Netz', await page.evaluate(() => __ports.port.check().then(() => 'kein Fehler', e => e.name)), 'NetworkError');
  }),
  'Neu laden': async ({ page, t }) => {
    const loaded = page.waitForEvent('load', { timeout: 5000 }).then(() => true, () => false); await page.evaluate(() => { window.before = true; __ports.port.reload(); }).catch(() => {}); t.same('die Seite ist neu', [await loaded, await page.evaluate(() => window.before ?? null)], [true, null]);
  },
};
export const faults = {
  'meldet auch ohne https an': { file, find: " || location.protocol !== 'https:'", replace: '', expect: 'ohne https nicht angemeldet' },
  'meldet nie an': { file, find: "location.protocol !== 'https:'", replace: 'true', expect: 'Anmelden unter https' },
  'sw.js aus dem Zwischenspeicher': { file, find: ", { updateViaCache: 'none' }", replace: '', expect: 'Anmelden unter https' },
  'Anmelden scheitert still': { file, find: "return 'registered'; } catch (e) { throw named(e); }", replace: "return 'registered'; } catch { return 'registered'; }", expect: 'Anmelden unter https' },
  'fragt nicht gleich': { file, find: 'startMessages?.();\n      ask();', replace: 'startMessages?.();', expect: 'fragt gleich' },
  'Antwort überhört': { file, find: 'fn(data.version);', replace: ';', expect: 'die Version kommt an' },
  'jede Nachricht zählt': { file, find: "typeof data?.version === 'string'", replace: 'data', expect: 'fremde Nachrichten zählen nicht' },
  'fragt den neuen nicht': { file, find: "addEventListener('controllerchange', () => ask(), { signal })", replace: "addEventListener('controllerchange', () => {}, { signal })", expect: 'fragt den neuen' },
  'sieht nicht nach': { file, find: 'await registration?.update();', replace: '', expect: 'noch einmal fragen und nachsehen' },
  'fragt nur, wenn Nachsehen geht': { file, find: '      ask();\n      if (!supported) return;', replace: '      if (!supported) return;', expect: 'gefragt wird trotzdem' },
  'nicht erreichbar ohne eigenen Namen': { file, find: "TypeError: 'NetworkError', ", replace: '', expect: 'kein Netz beim Nachsehen' },
  'gesperrt ohne eigenen Namen': { file, find: ", SecurityError: 'NotAllowedError'", replace: '', expect: 'Nachsehen gesperrt' },
  'jeder Fehler heißt nicht erreichbar': { file, find: ': e;', replace: ": portError('NetworkError', e.message);", expect: 'ein unbekannter Fehler geht unverändert weiter' },
  'Fehler beim Nachsehen verschluckt': { file, find: 'await registration?.update(); } catch (e) { throw named(e); }', replace: 'await registration?.update(); } catch {}', expect: 'kein Netz beim Nachsehen: kein Fehler' },
  'Abmelden wirkt nicht': { file, find: 'return () => events.abort();', replace: 'return () => {};', expect: 'abgemeldet' },
  'neue Version kommt nie an': { file, find: 'await registration?.update();', replace: '', expect: 'Echter Service Worker, die neue' },
  'lädt nicht neu': { file, find: 'location.reload();', replace: '', expect: 'Neu laden' },
};
