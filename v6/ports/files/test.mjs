// Prüfungen des Anschlusses files (Zentralkern-Architektur 10, Umsetzungsplan Schritt 2.3, APD-149). Aufruf: node tests/ports.mjs files
// Nur am Gerät: eine Datei aus iCloud, die erst geladen werden muss
const file = 'ports/files/port.js';

export const port = 'filesPort';
export const contract = async (port, t, device) => {
  const make = text => new File([text], 'Probe.json');
  t.same('Text kommt unverändert zurück', await port.read(make('Grüße 👋\n{"a":1}')), 'Grüße 👋\n{"a":1}'); t.same('leere Datei', await port.read(make('')), '');
  await device('Datei weg'); await t.fails('Datei weg', () => port.read(make('x')), 'NotReadableError');
  await device('Datei gesperrt'); await t.fails('Datei gesperrt', () => port.read(make('x')), 'NotReadableError');
  await device('nicht lesbar'); await t.fails('nicht lesbar', () => port.read(make('x')), 'NotReadableError');
  await device('kaputt'); let seen = null; try { await port.read(make('x')); } catch (e) { seen = [e.name, e.message]; } t.same('ein unbekannter Fehler geht unverändert weiter', seen, ['Error', 'kaputt']);
};
export const devices = {
  browser: {
    'Datei weg': () => { File.prototype.text = async () => { throw new DOMException('', 'NotFoundError'); }; },
    'Datei gesperrt': () => { File.prototype.text = async () => { throw new DOMException('', 'SecurityError'); }; },
    'nicht lesbar': () => { File.prototype.text = async () => { throw new DOMException('', 'NotReadableError'); }; },
    'kaputt': () => { File.prototype.text = async () => { throw new Error('kaputt'); }; },
  },
  memory: {
    'Datei weg': port => { port.failure = new DOMException('', 'NotFoundError'); },
    'Datei gesperrt': port => { port.failure = new DOMException('', 'SecurityError'); },
    'nicht lesbar': port => { port.failure = new DOMException('', 'NotReadableError'); },
    'kaputt': port => { port.failure = new Error('kaputt'); },
  },
};
export const browser = {
  // Ohne Nachbau: Datei wählen, danach löschen oder ändern. Chromium und WebKit melden das verschieden, der Anschluss gleich
  'Echte Datei': async ({ page, t }) => {
    const { appendFileSync, mkdtempSync, rmSync, writeFileSync } = await import('node:fs'), { tmpdir } = await import('node:os'), { join } = await import('node:path'), dir = mkdtempSync(join(tmpdir(), 'files-')), path = join(dir, 'Probe.json');
    try {
      await page.evaluate(() => { const i = document.createElement('input'); i.type = 'file'; i.id = 'pick'; document.body.append(i); }); const read = () => page.evaluate(() => __ports.port.read(document.querySelector('#pick').files[0]).then(text => ['Text', text], e => ['Fehler', e.name]));
      writeFileSync(path, 'Grüße 👋'); await page.setInputFiles('#pick', path); t.same('gelesen', await read(), ['Text', 'Grüße 👋']);
      await page.waitForTimeout(1100); appendFileSync(path, ' mehr'); t.same('nach dem Wählen geändert', await read(), ['Fehler', 'NotReadableError']);
      await page.setInputFiles('#pick', path); rmSync(path); t.same('nach dem Wählen gelöscht', await read(), ['Fehler', 'NotReadableError']);
    } finally { rmSync(dir, { recursive: true, force: true }); }
  },
};
export const faults = {
  'Text verändert': { file, find: 'return await file.text();', replace: 'return (await file.text()).trim() || null;', expect: 'leere Datei' },
  'falsche Zeichen': { file, find: 'return await file.text();', replace: "return new TextDecoder('latin1').decode(await file.arrayBuffer());", expect: 'Text kommt unverändert zurück' },
  'Datei weg ohne eigenen Namen': { file, find: "e.name === 'NotFoundError' || ", replace: '', expect: 'Datei weg: NotFoundError' },
  'gelöscht ohne eigenen Namen': { file, find: "e.name === 'NotFoundError' || ", replace: '', expect: 'nach dem Wählen gelöscht' },
  'gesperrt ohne eigenen Namen': { file, find: " || e.name === 'SecurityError'", replace: '', expect: 'Datei gesperrt' },
  'Fehler verschluckt': { file, find: 'catch (e) {', replace: "catch (e) { return ''; ", expect: 'nicht lesbar: kein Fehler' },
  'jeder Fehler heißt nicht lesbar': { file, find: "e.name === 'NotFoundError'", replace: 'true', expect: 'ein unbekannter Fehler geht unverändert weiter' },
};
