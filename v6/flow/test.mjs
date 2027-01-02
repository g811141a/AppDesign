// Prüfungen des Ablaufs, die ohne Browser gehen (Zentralkern-Architektur 5.2, 5.6, 6.5 und 12.4, APD-149)
//   node v6/flow/test.mjs [--file container.js]     mit --file nur, was diese Datei prüft (so ruft es tools/mutation.mjs auf); prüft sie nichts, ist es rot
// Alles andere prüft tests/flow.mjs an der ganzen Seite. Es ruft auch diese Datei auf
import { readFileSync } from 'node:fs'; import { fileURLToPath, pathToFileURL } from 'node:url'; import vm from 'node:vm'; import assert from 'node:assert/strict';
const read = f => readFileSync(new URL(f, import.meta.url), 'utf8'), load = (files, n) => vm.runInThisContext(`(() => { ${files.map(read).join('\n')}\nreturn ${n}; })()`), is = (n, a, b) => assert.deepEqual(a, b, `${n}: ${JSON.stringify(a)} statt ${JSON.stringify(b)}`);
const only = process.argv[2] === '--file' ? process.argv[3] : null; let red = 0, count = 0;
async function part(name, file, run) {
  if (only && only !== file) return;
  try { await run(); count++; console.log(`✓ ${name}`); } catch (e) { red++; console.log(`✗ ${name}: ${e.message.replace(/\s*\n\s*/g, ' ').slice(0, 300)}`); }
}
const fails = (n, run, message) => { let e = null; try { run(); } catch (x) { e = x; } is(n, e?.message, message); };

await part('Ähnlichster Name', 'suggest.js', () => {
  const { nearest, notThere } = load(['suggest.js'], '{ nearest, notThere }'), names = ['datepicker', 'decimal', 'text', 'textview', 'toggle', 'id'];
  for (const [name, want] of [['decimall', 'decimal'], ['decmal', 'decimal'], ['dezimal', 'decimal'], ['dceimal', 'decimal'], ['Decimal', 'decimal'], ['TEXT', 'text'], ['textveiw', 'textview'], ['tetx', 'text'], ['di', 'id'], ['ix', 'id'],
    ['date', 'datepicker'], ['Dat', 'datepicker'], ['da', null], ['tog', 'toggle'], ['xyz', null], ['', null], ['dxxxmal', null], ['slider', null], [7, null]]) is(`nearest(${name})`, nearest(name, names), want);
  is('zwei Zeichen von sieben dürfen falsch sein, drei nicht', [nearest('dexxmal', names), nearest('dexxxal', names)], ['decimal', null]);
  is('vertauscht zählt einmal, auch in der Mitte und am Ende', [nearest('abdc', ['abxy', 'abcd']), nearest('bacd', ['abcd']), nearest('abdcx', ['abcd'])], ['abcd', 'abcd', null]);
  is('nur Nachbarn gelten als vertauscht', [nearest('cba', ['abc']), nearest('xba', ['abc'])], [null, null]);
  is('der ähnlichste gewinnt, nicht der erste', nearest('texts', ['tests', 'text', 'texts2']), 'tests');
  is('weniger falsche Zeichen gehen vor', nearest('decimall', ['dexxmall', 'decimal']), 'decimal');
  is('ohne Namen', nearest('a', []), null);
  is('Meldung', [notThere('decimall', names), notThere('xyz', names)], ['‚decimall‘ gibt es nicht, gemeint ist ‚decimal‘?', '‚xyz‘ gibt es nicht']);
});

await part('Einstellungen', 'settings.js', () => {
  const createSettings = load(['settings.js'], 'createSettings'), levels = { appdesign: { a: 1, b: 1, c: 1, d: false }, app: { b: 2, c: 2 }, user: { c: 3 }, device: { d: true } }, s = createSettings(levels);
  is('Rangfolge', [s.get('a'), s.get('b'), s.get('c'), s.get('d'), s.get('x')], [1, 2, 3, true, undefined]);
  is('Herkunft', [s.origin('a'), s.origin('b'), s.origin('c'), s.origin('d'), s.origin('x')], ['appdesign', 'app', 'user', 'device', undefined]);
  is('Ebene fehlt ganz', createSettings({ appdesign: { a: 1 } }).get('a'), 1);
  levels.user = { a: 5 }; is('eine Ebene füllt sich später', [s.get('a'), s.origin('a'), s.get('c')], [5, 'user', 2]);
  levels.device.a = false; is('auch aus, leer und null sind eine Angabe', [s.get('a'), (levels.device.a = '', s.get('a')), (levels.device.a = null, s.get('a')), s.origin('a')], [false, '', null, 'device']);
  delete levels.device.a; is('wieder weg: Die nächste Ebene gilt', s.get('a'), 5);
});

const createContainer = (...args) => load(['suggest.js', 'container.js'], 'createContainer')(...args);
await part('Container', 'container.js', () => {
  const log = [], b = (n, extra = {}) => ({ create: (use, o) => ({ n, use, o, value: o.value ?? null, disconnect: () => log.push(n), ...extra }) });
  const c = createContainer();
  c.define('storage', { scope: 'app', ...b('storage') });
  c.define('presentation', { scope: 'app', requires: ['storage'], ...b('presentation') });
  c.define('clear', { scope: 'use', ...b('clear') });
  c.define('decimal', { scope: 'use', requires: ['clear', 'presentation'], defaults: { digits: 2, unit: '' }, create: (use, o) => { const k = use.clear({}); return { k, use, o, value: null, string: n => String(n), disconnect: () => log.push('decimal') }; } });
  c.define('decimal', { extends: true, create: ({ original }) => ({ string: n => n === 0 ? 'kostenlos' : original.string(n) }) }, 'app');
  const values = { decimal: { unit: '€' } }; c.start(values);
  const w = c.open(), x = w.create('decimal'), y = w.create('decimal', { digits: 0 }); x.value = 7;
  is('jede Verwendung für sich', [x.value, y.value, x === y], [7, null, false]); is('Vorgabe, App, Aufruf', [x.o, y.o], [{ digits: 2, unit: '€' }, { digits: 0, unit: '€' }]);
  values.decimal = { unit: '$' }; is('Einstellungen werden beim Anlegen gelesen', c.open().create('decimal').o.unit, '$'); log.length = 0;
  is('einmalige Beans sind für alle dieselben', [x.use.presentation === y.use.presentation, c.get('presentation').use.storage === c.get('storage'), c.get('storage').n], [true, true, 'storage']);
  w.close(); is('zuletzt angelegt, zuerst beendet', log, ['decimal', 'clear', 'decimal', 'clear']); w.close(); is('nur einmal beendet', log.length, 4);
  fails('einmalige Bean in einer Ansicht', () => w.create('storage'), '‚storage‘ gibt es nur einmal'); fails('scope fehlt', () => c.define('x', { create() {} }), '‚x‘: scope fehlt, ‚app‘ oder ‚use‘');
  log.length = 0; c.stop(); is('beendet wird rückwärts', log, ['presentation', 'storage']); c.stop(); is('auch das nur einmal', log.length, 2); is('danach gibt es sie nicht mehr', c.get('storage'), undefined);
  const o = createContainer(), v = createContainer(); for (const k of [o, v]) k.define('textview', { scope: 'use', optional: ['emojibar'], create: use => ({ bar: use.emojibar?.() ?? null }) }); v.define('emojibar', { scope: 'use', create: () => 'leiste' });
  o.start(); v.start(); is('Mitbenutztes mit und ohne', [o.open().create('textview').bar, v.open().create('textview').bar], [null, 'leiste']);
  const e = createContainer(); e.define('a', { scope: 'use', create: () => ({}) }); e.define('b', { scope: 'use', create: () => null }); e.start(); const view = e.open(); view.create('a'); view.create('b'); view.close();   // ohne disconnect und ohne Objekt
});

await part('Container: unbekannte und fehlende Beans', 'container.js', () => {
  const c = createContainer({ known: ['decimal', 'datepicker'] }); c.define('decimal', { scope: 'use', create: () => ({}) }); c.start(); const w = c.open();
  fails('unbekannte Bean mit Vorschlag', () => w.create('decimall'), '‚decimall‘ gibt es nicht, gemeint ist ‚decimal‘?'); fails('unbekannte Bean ohne Vorschlag', () => w.create('xyz'), '‚xyz‘ gibt es nicht');
  fails('bekannte Bean, die die App nicht nennt', () => w.create('datepicker'), '‚datepicker‘ fehlt in uses'); fails('ebenso get', () => c.get('datepicker'), '‚datepicker‘ fehlt in uses'); fails('get ohne Vorschlag', () => c.get('xyz'), '‚xyz‘ gibt es nicht');
  is('eine Bean je Verwendung hat kein gemeinsames Exemplar', c.get('decimal'), undefined);
  const needs = (...list) => { const x = createContainer({ known: ['datepicker'] }); for (const [id, ...requires] of list) x.define(id, { scope: 'use', requires, create() {} }); return () => x.start(); };
  fails('gebraucht, aber unbekannt', needs(['a', 'xy']), '‚a‘ braucht ‚xy‘: ‚xy‘ gibt es nicht'); fails('gebraucht, mit Vorschlag', needs(['a', 'decimall'], ['decimal']), '‚a‘ braucht ‚decimall‘: ‚decimall‘ gibt es nicht, gemeint ist ‚decimal‘?');
  fails('gebraucht, aber nicht genannt', needs(['a', 'datepicker']), '‚a‘ braucht ‚datepicker‘: ‚datepicker‘ fehlt in uses'); fails('genannt wird, wer sie braucht, nicht die zuletzt besuchte', needs(['a', 'b', 'xy'], ['b']), '‚a‘ braucht ‚xy‘: ‚xy‘ gibt es nicht');
  fails('Ring mit seinem Weg', needs(['a', 'b'], ['b', 'c'], ['c', 'a']), 'Ring: a → b → c → a'); fails('Ring ohne den Weg dorthin', needs(['z', 'a'], ['a', 'b'], ['b', 'a']), 'Ring: a → b → a');
});

await part('Container: gleiche Namen', 'container.js', () => {
  const c = createContainer();
  c.define('storage', { scope: 'app', create: () => ({ name: 'web' }) });
  c.define('decimal', { scope: 'use', requires: ['field'], defaults: { unit: '' }, create: (use, o) => { let value = null; return { get value() { return value; }, set value(v) { value = v; }, type: v => { value = v; }, store: use.field().store, string: n => `${n} ${o.unit}` }; } });
  c.define('field', { scope: 'use', requires: ['storage'], create: use => ({ store: use.storage.name }) });
  c.define('storage', { scope: 'app', create: () => ({ name: 'eigener' }) }, 'app');
  c.define('decimal', { extends: true, create: ({ original, field }, options) => ({ string: n => n === 0 ? 'kostenlos' : original.string(n), get double() { return original.value * 2; }, options, field }) }, 'app');
  c.start({ decimal: { unit: '€' } }); const d = c.open().create('decimal');
  is('ersetzt und erweitert', [d.store, d.string(0), d.string(5)], ['eigener', 'kostenlos', '5 €']); is('die Reihenfolge folgt den Abhängigkeiten', c.order(), ['storage', 'field', 'decimal']);
  d.type(4); is('was sich später ändert, kommt vom Original', [d.value, d.double], [4, 8]); d.value = 6; is('auch setzen wirkt dort', [d.value, d.double], [6, 12]);
  is('die eigene Bean bekommt nur, was sie selbst nennt, dazu die Einstellungen', [d.field, d.options], [undefined, { unit: '€' }]);
  const draft = createContainer(); for (const [source, text] of [['draft', 'Entwurf'], ['appdesign', 'AppDesign'], ['app', 'App']]) draft.define('a', { scope: 'use', create: () => text }, source); draft.start(); is('Entwurf vor App vor AppDesign', draft.open().create('a'), 'Entwurf');
  fails('zweimal aus derselben Herkunft', () => c.define('field', { scope: 'use' }), '‚field‘ gibt es in ‚appdesign‘ schon'); fails('unbekannte Herkunft', () => c.define('x', { scope: 'use' }, 'draff'), '‚x‘: Herkunft ‚draff‘ gibt es nicht, gemeint ist ‚draft‘?');
  const alone = createContainer(); alone.define('a', { extends: true, create() {} }, 'app'); fails('erweitert nichts', () => alone.start(), '‚a‘ erweitert eine Bean, die es nicht gibt');
  const replaced = createContainer(); replaced.define('a', { scope: 'use', requires: ['x'] }); replaced.define('a', { scope: 'use', create: () => ({}) }, 'app'); is('ersetzt: Was nur die alte brauchte, zählt nicht mehr', replaced.order(), ['a']);
  const twice = createContainer(); twice.define('n', { scope: 'use', create: () => ({ text: 'a' }) }); for (const s of ['app', 'draft']) twice.define('n', { extends: true, create: ({ original }) => ({ text: `${original.text}${s}` }) }, s); twice.start(); is('zweimal erweitert', twice.open().create('n').text, 'aappdraft');
  const ended = [], both = createContainer(); both.define('n', { scope: 'use', create: () => ({ disconnect: () => ended.push('Original') }) }); both.define('n', { extends: true, create: () => ({ more: 1 }) }, 'app'); both.start(); const w = both.open(); w.create('n'); w.close(); is('beendet wird auch das Original', ended, ['Original']);
});

await part('Container: Beans der Seite und Fehler', 'container.js', () => {
  const log = [], c = createContainer(), bean = n => ({ disconnect: () => { log.push(n); if (n === 'b') throw new Error('b klemmt'); } });
  c.define('p', { scope: 'app', page: true, create: () => bean('p') }); for (const n of ['a', 'b', 'd']) c.define(n, { scope: 'app', create: () => bean(n) }); c.start();
  is('die Seite gibt ihre Bean her', typeof c.get('p').disconnect, 'function');
  fails('ein Fehler beim Beenden wird gemeldet', () => c.stop(), 'b klemmt'); is('die übrigen sind trotzdem beendet, die der Seite nicht', log, ['d', 'b', 'a']);
  const half = createContainer(), ended = []; half.define('a', { scope: 'app', create: () => ({ disconnect: () => ended.push('a') }) }); half.define('b', { scope: 'app', create: () => { throw new Error('geht nicht'); } });
  fails('eine Bean entsteht nicht', () => half.start(), 'geht nicht'); half.stop(); is('was schon da war, lässt sich beenden', ended, ['a']);
});

const cards = { decimal: { requires: ['field'], settings: { unit: {}, maximumFractionDigits: {} }, fixed: [] }, field: { requires: ['highlight'], settings: { clearButtonMode: { values: ['whileEditing', 'never'] } }, fixed: [] }, highlight: { requires: [], settings: { delay: {} }, fixed: ['delay'] },
  textview: { requires: ['field'], settings: { text: {} }, fixed: [] }, notice: { requires: [], settings: { style: { values: ['box', 'bar'] }, message: {} }, fixed: [] } };
const good = () => ({ id: 'packliste', version: '1.0.0', requires: '6.0.0', uses: ['decimal', 'notice'], model: { entry: 'trip', format: 1, fields: { title: { type: 'text', required: true }, days: { type: 'decimal', unit: '€', value: 7 } }, items: { entry: 'item', check: () => [], fields: { packed: { type: 'toggle' } } } } });
const full = () => ({ ...good(), languages: ['de', 'en'], appearance: { form: ['round'], color: ['apple', 'slate'] }, list: { detail: () => '' }, detail: { sections: () => [] }, output: () => '', commands: [{ id: 'trip.unpack', icon: 'trash', available: () => null, execute() {} }, { id: 'trip.delete', role: 'delete', execute() {} }], beans: { notice: { style: 'bar' }, field: { clearButtonMode: 'never' } } });
await part('Beschreibung prüfen', 'description.js', () => {
  const checkDescription = load(['suggest.js', 'description.js'], 'checkDescription'), check = d => checkDescription(d, { cards, icons: ['trash', 'eye'] });
  is('richtig, klein und groß', [check(good()), check(full())], [[], []]);
  // je Fehler eine Änderung an der vollen Beschreibung und genau die Meldungen dazu
  const wrong = (name, change, ...want) => { const d = full(); change(d); is(name, check(d), want); };
  wrong('unbekannte Art', d => { d.model.fields.days = { type: 'decimall' }; }, 'trip.days: Art ‚decimall‘ gibt es nicht, gemeint ist ‚decimal‘?');
  wrong('unbekannte Art ohne Vorschlag', d => { d.model.items.fields.packed.type = 'xyz'; }, 'item.packed: Art ‚xyz‘ gibt es nicht');
  wrong('unbekannte Bean', d => { d.uses.push('noticee'); }, 'uses: Bean ‚noticee‘ gibt es nicht, gemeint ist ‚notice‘?');
  wrong('geerbte Namen sind keine Beans, Arten und Einstellungen', d => { d.uses.push('toString'); d.model.fields.days = { type: 'constructor' }; d.beans.valueOf = {}; d.beans.notice.toString = 1; d.hasOwnProperty = 1; },
    'Beschreibung: ‚hasOwnProperty‘ gibt es nicht', 'uses: Bean ‚toString‘ gibt es nicht', 'trip.days: Art ‚constructor‘ gibt es nicht', 'beans.notice: Einstellung ‚toString‘ gibt es nicht', 'beans: Bean ‚valueOf‘ gibt es nicht');
  wrong('unbekannte Einstellung eines Felds', d => { d.model.fields.days.units = 'x'; }, 'trip.days: ‚units‘ gibt es nicht, gemeint ist ‚unit‘?');
  wrong('Einstellungen der Seite gehören nicht zu einem Feld', d => { d.model.fields.title.clearButtonMode = 'never'; }, 'trip.title: ‚clearButtonMode‘ gibt es nicht');
  wrong('unbekannte Einstellung einer Bean', d => { d.beans.notice = { stile: 'bar' }; }, 'beans.notice: Einstellung ‚stile‘ gibt es nicht, gemeint ist ‚style‘?');
  wrong('falscher Wert mit Vorschlag', d => { d.beans.notice.style = 'bat'; }, 'beans.notice.style: ‚bat‘ gibt es nicht, gemeint ist ‚bar‘?');
  wrong('falscher Wert ohne Vorschlag', d => { d.beans.notice.style = 'rund'; }, 'beans.notice.style: ‚rund‘ gibt es nicht, möglich: ‚box‘, ‚bar‘');
  wrong('Bean, die es gibt, die aber nicht in uses steht', d => { d.beans.textview = { text: '' }; }, 'beans.textview: die Bean fehlt in uses');
  wrong('unbekannte Bean unter beans', d => { d.beans.notise = {}; }, 'beans: Bean ‚notise‘ gibt es nicht, gemeint ist ‚notice‘?');
  wrong('Einstellung, die beim Laden feststeht', d => { d.beans.highlight = { delay: 5 }; }, 'beans.highlight.delay: lässt sich nicht einstellen, die Bean entsteht schon beim Laden');
  wrong('Einstellungen sind kein Objekt', d => { d.beans.notice = 'bar'; }, 'beans.notice: muss ein Objekt sein');
  wrong('Pflichtangaben fehlen', d => { for (const k of ['id', 'version', 'requires', 'uses', 'model']) delete d[k]; }, 'Beschreibung: ‚id‘ fehlt', 'Beschreibung: ‚version‘ fehlt', 'Beschreibung: ‚requires‘ fehlt', 'Beschreibung: ‚uses‘ fehlt', 'Beschreibung: ‚model‘ fehlt');
  wrong('Pflichtangaben im Datenmodell', d => { d.model = { items: {} }; }, 'model: ‚entry‘ fehlt', 'model: ‚fields‘ fehlt', 'model: ‚format‘ fehlt', 'model.items: ‚entry‘ fehlt', 'model.items: ‚fields‘ fehlt');
  wrong('Feld ohne Art', d => { d.model.fields.days = {}; }, 'trip.days: ‚type‘ fehlt');
  wrong('Befehl ohne Kennung und ohne Aufgabe', d => { d.commands = [{ icon: 'eye' }, 7]; }, 'commands[0]: ‚id‘ fehlt', 'commands[0]: ‚execute‘ fehlt', 'commands[1]: muss ein Objekt sein');
  wrong('doppelte Kennungen', d => { d.uses.push('decimal', 'decimal'); d.languages.push('de'); d.appearance.color.push('apple'); d.commands.push({ id: 'trip.unpack', execute() {} }); d.model.items.entry = 'trip'; },
    'uses: ‚decimal‘ steht doppelt', 'model.items.entry: ‚trip‘ heißt schon der Eintrag selbst', 'languages: ‚de‘ steht doppelt', 'appearance.color: ‚apple‘ steht doppelt', 'commands: ‚trip.unpack‘ steht doppelt');
  wrong('Befehl heißt wie ein Feld', d => { d.commands[0].id = 'trip.days'; d.commands[1].id = 'item.packed'; }, 'trip.days: so heißt schon ein Feld, beide hätten denselben Text', 'item.packed: so heißt schon ein Feld, beide hätten denselben Text');
  wrong('vergebene und unbrauchbare Feldnamen', d => { Object.assign(d.model.fields, { id: { type: 'text' }, 'a.b': { type: 'text' }, '1a': { type: 'text' } }); d.model.items.fields.changedAt = { type: 'text' }; },
    'trip.id: diesen Namen vergibt AppDesign selbst', 'trip.a.b: ein Feldname besteht aus Buchstaben und Ziffern', 'trip.1a: ein Feldname besteht aus Buchstaben und Ziffern', 'item.changedAt: diesen Namen vergibt AppDesign selbst');
  wrong('Art, deren Bean fehlt', d => { d.model.fields.note = { type: 'textview', text: '' }; d.model.fields.day = { type: 'datepicker' }; }, 'trip.note: Art ‚textview‘ braucht die Bean ‚textview‘, sie fehlt in uses', 'trip.day: Art ‚datepicker‘ braucht die Bean ‚datepicker‘, sie fehlt in uses');
  wrong('ohne uses nur diese Meldung', d => { delete d.uses; }, 'Beschreibung: ‚uses‘ fehlt');
  wrong('Tippfehler bei den Namen', d => { d.modle = {}; d.list.detial = 1; d.detail.section = 1; d.appearance.colour = []; d.model.itms = {}; d.model.items.field = {}; d.commands[0].excute = 1; },
    'Beschreibung: ‚modle‘ gibt es nicht, gemeint ist ‚model‘?', 'model: ‚itms‘ gibt es nicht, gemeint ist ‚items‘?', 'model.items: ‚field‘ gibt es nicht, gemeint ist ‚fields‘?', 'appearance: ‚colour‘ gibt es nicht, gemeint ist ‚color‘?', 'list: ‚detial‘ gibt es nicht, gemeint ist ‚detail‘?', 'detail: ‚section‘ gibt es nicht, gemeint ist ‚sections‘?', 'trip.unpack: ‚excute‘ gibt es nicht, gemeint ist ‚execute‘?');
  wrong('unbekanntes Symbol', d => { d.commands[0].icon = 'trahs'; }, 'trip.unpack: Symbol ‚trahs‘ gibt es nicht, gemeint ist ‚trash‘?');
  wrong('falsche Arten', d => { d.id = 7; d.version = ''; d.uses = {}; d.languages = 'de'; d.appearance.form = 'round'; d.list.detail = 'x'; d.detail.sections = []; d.beans = []; d.commands = {}; d.model.format = '1'; d.model.fields = []; d.model.items.check = true; d.model.items.fields.packed = 'toggle'; },
    'id: muss ein Text sein', 'version: muss ein Text sein', 'uses: muss eine Liste sein', 'languages: muss eine Liste sein', 'commands: muss eine Liste sein', 'beans: muss ein Objekt sein', 'model.format: muss eine ganze Zahl ab 1 sein', 'model.fields: muss ein Objekt sein',
    'model.items.check: muss eine Funktion sein', 'item.packed: muss ein Objekt sein', 'appearance.form: muss eine Liste sein', 'list.detail: muss eine Funktion sein', 'detail.sections: muss eine Funktion sein');
  wrong('falsche Arten, zweiter Teil', d => { d.model = null; d.list = []; d.detail = 1; d.appearance = null; d.uses = ['decimal', 7, 'notice']; d.languages = [null]; d.commands[0].id = 1; d.commands[0].role = 1; d.commands[0].icon = 1; d.commands[0].available = 1; d.commands[0].execute = 1; },
    'model: muss ein Objekt sein', 'appearance: muss ein Objekt sein', 'list: muss ein Objekt sein', 'detail: muss ein Objekt sein', 'uses[1]: muss ein Text sein', 'languages[0]: muss ein Text sein', 'commands[0].id: muss ein Text sein', 'commands[0].icon: muss ein Text sein', 'commands[0].available: muss eine Funktion sein', 'commands[0].execute: muss eine Funktion sein', 'commands[0].role: muss ein Text sein');
  wrong('Format und Kennungen', d => { d.id = 'Pack Liste'; d.version = '1.0'; d.requires = 'v6.0.0'; d.model.format = 0; d.model.entry = 'Trip'; d.model.items.entry = 'my-item'; }, 'id: ‚Pack Liste‘ darf nur Kleinbuchstaben, Ziffern und Bindestriche haben, z. B. ‚packliste‘', 'version: ‚1.0‘ ist keine Version wie ‚1.0.0‘',
    'requires: ‚v6.0.0‘ ist keine Version wie ‚1.0.0‘', 'model.format: muss eine ganze Zahl ab 1 sein', 'model.entry: ‚Trip‘ muss mit einem Kleinbuchstaben beginnen und darf nur Buchstaben und Ziffern haben', 'model.items.entry: ‚my-item‘ muss mit einem Kleinbuchstaben beginnen und darf nur Buchstaben und Ziffern haben');
  wrong('weitere Kennungen und Versionen', d => { d.id = '1pack'; d.version = '1.0.0-b'; d.requires = '10.20.30'; d.model.format = 2; d.model.migrations = { 2: () => {} }; d.model.entry = 'my2Trip'; d.model.items.entry = 'aB9x!'; }, 'id: ‚1pack‘ darf nur Kleinbuchstaben, Ziffern und Bindestriche haben, z. B. ‚packliste‘', 'version: ‚1.0.0-b‘ ist keine Version wie ‚1.0.0‘',
    'model.items.entry: ‚aB9x!‘ muss mit einem Kleinbuchstaben beginnen und darf nur Buchstaben und Ziffern haben');
  wrong('zu jedem Format gehört ein Schritt', d => { d.model.format = 4; d.model.migrations = { 1: () => {}, 3: 'nein', 4: () => {}, 5: () => {} }; }, 'model.migrations: der Schritt auf Format 2 fehlt', 'model.migrations.3: muss eine Funktion sein', 'model.migrations: ‚1‘ passt nicht zu Format 4', 'model.migrations: ‚5‘ passt nicht zu Format 4');
  wrong('keine Schritte, sondern etwas anderes', d => { d.model.migrations = 5; }, 'model.migrations: muss ein Objekt sein'); wrong('halbes Format', d => { d.model.format = 2.5; }, 'model.format: muss eine ganze Zahl ab 1 sein');
  wrong('gar kein Schritt', d => { d.model.format = 2; }, 'model.migrations: der Schritt auf Format 2 fehlt'); wrong('ein Schritt zu viel', d => { d.model.format = 1; d.model.migrations = { 2: () => {} }; }, 'model.migrations: ‚2‘ passt nicht zu Format 1');
  wrong('Text braucht die Bean field', d => { d.uses = ['notice']; d.beans = {}; d.model.fields = { title: { type: 'text' } }; }, 'trip.title: Art ‚text‘ braucht die Bean ‚field‘, sie fehlt in uses');
  wrong('alle vergebenen Feldnamen', d => { for (const k of ['id', 'items', 'metaAt', 'changedAt', 'changedOn']) d.model.fields[k] = { type: 'text' }; }, ...['id', 'items', 'metaAt', 'changedAt', 'changedOn'].map(k => `trip.${k}: diesen Namen vergibt AppDesign selbst`));
  wrong('falsche Arten, dritter Teil', d => { d.requires = 6; d.id = 'pack liste'; d.appearance.color = 'apple'; d.model.entry = 7; d.model.items = []; d.commands = [null, { icon: 'eye', execute() {} }, { icon: 'eye', execute() {} }]; }, 'requires: muss ein Text sein', 'id: ‚pack liste‘ darf nur Kleinbuchstaben, Ziffern und Bindestriche haben, z. B. ‚packliste‘',
    'model.entry: muss ein Text sein', 'model.items: muss ein Objekt sein', 'appearance.color: muss eine Liste sein', 'commands[0]: muss ein Objekt sein', 'commands[1]: ‚id‘ fehlt', 'commands[2]: ‚id‘ fehlt');
  wrong('Tippfehler in einem Feld', d => { d.model.fields.title = { type: 'text', requird: true, valeu: '' }; d.model.fields.days = { type: 'decimal', tipe: 1 }; d.model.items.fields.packed.unit = 1; },
    'trip.title: ‚requird‘ gibt es nicht, gemeint ist ‚required‘?', 'trip.title: ‚valeu‘ gibt es nicht, gemeint ist ‚value‘?', 'trip.days: ‚tipe‘ gibt es nicht, gemeint ist ‚type‘?', 'item.packed: ‚unit‘ gibt es nicht');
  const named = good(); named.id = 'my-pack2'; named.model.format = 12; named.model.migrations = Object.fromEntries(Array.from({ length: 11 }, (_, i) => [i + 2, () => {}])); named.model.fields.x1 = { type: 'text' }; is('erlaubte Kennungen', check(named), []);
  wrong('leere Listen', d => { d.languages = []; d.appearance = { form: [], color: [] }; }, 'languages: ist leer', 'appearance.form: ist leer', 'appearance.color: ist leer');
  const none = good(); none.uses = []; none.model.fields = { done: { type: 'toggle' } }; delete none.model.items; is('ohne Beans ist erlaubt', check(none), []);
  const open = good(); open.list = undefined; open.languages = undefined; is('eine Angabe ohne Wert zählt nicht', check(open), []);
  is('gar keine Beschreibung', [check(null), check([]), check('x')], Array(3).fill(['Beschreibung: muss ein Objekt sein']));
  is('alle Fehler auf einmal', check({ id: 'x', uses: ['xyz'], model: { entry: 'trip', format: 1, fields: { days: { type: 'decimall' } } } }), ['Beschreibung: ‚version‘ fehlt', 'Beschreibung: ‚requires‘ fehlt', 'uses: Bean ‚xyz‘ gibt es nicht', 'trip.days: Art ‚decimall‘ gibt es nicht, gemeint ist ‚decimal‘?']);
});
await part('Genannte und gebrauchte Beans', 'description.js', () => {
  const withRequired = load(['suggest.js', 'description.js'], 'withRequired');
  is('mit allem, was sie brauchen, jede einmal', [...withRequired(['decimal', 'field', 'xyz', 'toString'], cards)], ['decimal', 'field', 'highlight']); is('ein Ring hält nicht auf', [...withRequired(['a'], { a: { requires: ['b'] }, b: { requires: ['a'] } })], ['a', 'b']);
});

// Dateien neben diesem Ordner. tools/mutation.mjs arbeitet in einer Kopie und nennt den echten Ort
const beside = f => readFileSync(new URL(f, process.env.MUTATION_HOME ? pathToFileURL(`${process.env.MUTATION_HOME}/`) : import.meta.url), 'utf8');
const loadData = n => vm.runInThisContext(`(() => { ${[beside('../base/days.js'), beside('../base/merge.js'), read('entry.js'), read('data.js')].join('\n')}\nreturn ${n}; })()`);
const throws = (n, run, text) => { let e = null; try { run(); } catch (x) { e = x; } assert.ok(e?.message.includes(text), `${n}: ${e?.message ?? 'kein Fehler'} statt ${text}`); };

await part('Eintrag: was die App sieht', 'entry.js', () => {
  const toEntry = loadData('toEntry'), at = { title: 5, 'items/b/': 9 };
  const values = { '': true, title: 'Rom', days: 3, 'items/b/': true, 'items/b/#': 1, 'items/b/title': 'Hemd', 'items/a/': true, 'items/a/#': 2, 'items/a/title': 'Hut', 'items/weg/title': 'gelöscht', 'items/weg/#': 0 };
  const e = toEntry('x', { values, at }, true); is('Felder, Untereinträge nach ihrem Platz, Gelöschte fehlen', e, { title: 'Rom', days: 3, id: 'x', changedAt: 9, items: [{ title: 'Hemd', id: 'b' }, { title: 'Hut', id: 'a' }] });
  is('items nur, wenn es Untereinträge gibt oder geben kann', [toEntry('x', { values: {}, at: {} }, true), toEntry('x', { values: {}, at: {} }), toEntry('x', { values: { 'items/a/': true }, at: {} })], [{ id: 'x', changedAt: 0, items: [] }, { id: 'x', changedAt: 0 }, { id: 'x', changedAt: 0, items: [{ id: 'a' }] }]);
  is('gleicher Platz: nach Kennung', toEntry('x', { values: { 'items/b/': true, 'items/b/#': 1, 'items/a/': true, 'items/a/#': 1, 'items/c/': true, 'items/c/#': 1 }, at: {} }).items.map(i => i.id), ['a', 'b', 'c']);
  is('Schrägstrich und Zeilenumbruch in einer Kennung', toEntry('x', { values: { 'items/a/b\n/': true, 'items/a/b\n/title': 'T' }, at: {} }).items, [{ title: 'T', id: 'a/b\n' }]);
  is('was nur eine neuere App kennt, ist nicht zu sehen', toEntry('x', { values: { items: 1, 'my/items/a/': 2, 'a#b': 3, 'items/i/': true, 'items/i/#': 1, 'items/i/#neu': 4, 'items/i/n': 5 }, at: {} }), { id: 'x', changedAt: 0, items: [{ n: 5, id: 'i' }] });
  is('ganz eingefroren', [e, e.items, e.items[0], toEntry('x', { values: { a: { b: [1, null] } }, at: {} }).a.b].map(Object.isFrozen), [true, true, true, true]);
});
await part('Eintrag: in ‚Zuletzt gelöscht‘', 'entry.js', () => {
  const binOf = loadData('binOf'), B = (bin, at, more = {}) => binOf({ values: { title: 'A', ...bin === undefined ? {} : { '#deleted': bin }, ...more }, at }), bin = { at: 7, on: 'iPad' };
  is('gelöscht, im selben Augenblick geändert, ohne jeden Zeitpunkt', [B(bin, { title: 1, '#deleted': 9 }), B(bin, { title: 9, '#deleted': 9 }), B(bin, {})], [bin, bin, bin]);
  is('danach geändert, nur das Löschen ohne Zeitpunkt', [B(bin, { title: 10, '#deleted': 9 }), B(bin, { title: 1 })], [null, null]);
  is('wiederhergestellt, nie gelöscht, unlesbar', [B(undefined, { title: 1, '#deleted': 9 }), B(undefined, {}), B('x', { '#deleted': 9 }), B({ at: 'x' }, { '#deleted': 9 }), B(null, { '#deleted': 9 })], [null, null, null, null, null]);
});
await part('Eintrag: zwei Stände sind gleich', 'entry.js', () => {
  const isSame = loadData('isSameRecord'), a = { values: { t: [1], u: 2 }, at: { t: 1, u: 2, x: 3 } }, but = (side, change) => ({ ...a, [side]: { ...a[side], ...change } }); is('gleich, die Reihenfolge ist egal', isSame(a, { values: { u: 2, t: [1] }, at: { x: 3, u: 2, t: 1, y: 0 } }), true);
  is('anders', [but('values', { t: [2] }), but('at', { t: 2 }), but('values', { v: 1 }), but('at', { y: 1 })].flatMap(b => [isSame(a, b), isSame(b, a)]), Array(8).fill(false));
});
await part('Eintrag: Kennung und Vorgaben', 'entry.js', () => {
  const { newId, defaultsOf } = loadData('{ newId, defaultsOf }'), ids = [newId(1000), newId(1000), newId(500), newId(2 ** 41)];
  is('UUID Version 7, aufsteigend', [ids.every(i => /^[0-9a-f]{8}-[0-9a-f]{4}-7[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(i)), [...ids].sort(), ids[0].slice(0, 14), ids[1].slice(0, 14), ids[2].slice(0, 14)], [true, ids, '00000000-03e8-', '00000000-03e9-', '00000000-03ea-']);
  const now = Date.now(); is('ohne Angabe gilt die Uhr', parseInt(newId().replace('-', '').slice(0, 12), 16) >= now, true);
  is('Vorgaben', [defaultsOf({ a: { value: 0 }, b: {}, c: { value: '' } }), defaultsOf()], [{ a: 0, c: '' }, {}]);
});
await part('Eintrag: was sich geändert hat', 'entry.js', () => {
  const { changeRecord, toEntry } = loadData('{ changeRecord, toEntry }'), rec = { values: { title: 'Rom', days: 3, 'items/a/': true, 'items/a/#': 1, 'items/a/title': 'Hemd', 'items/a/n': 1, 'items/b/': true, 'items/b/#': 2, 'items/b/title': 'Hut' }, at: { title: 5, days: 50, 'items/a/': 5, 'items/a/title': 5, 'items/b/': 5 } };
  const change = (run, options = { now: 10 }, r = rec) => { const e = structuredClone(toEntry('x', r, true)); run(e); return changeRecord('x', r, e, options); };
  const diff = r => r && { values: Object.fromEntries(Object.keys({ ...rec.values, ...r.values }).filter(k => JSON.stringify(rec.values[k]) !== JSON.stringify(r.values[k])).map(k => [k, r.values[k] ?? null])), at: Object.fromEntries(Object.entries(r.at).filter(([k, t]) => rec.at[k] !== t)) };
  const shown = r => toEntry('x', r, true).items.map(i => i.id).join('');
  is('nichts geändert', change(() => {}), null); is('dieselben Werte neu gesetzt', change(e => { e.title = 'Rom'; e.items = e.items.map(i => ({ ...i })); }), null);
  is('nur das geänderte Feld bekommt einen Zeitpunkt', diff(change(e => { e.title = 'Wien'; })), { values: { title: 'Wien' }, at: { title: 10 } });
  is('die Uhr geht nach: nie älter als der Stand davor', change(e => { e.days = 4; }).at.days, 51); is('nach dem Löschen geändert', change(e => { e.title = 'W'; }, { now: 10, gone: 80 }).at.title, 81);
  is('ohne Angabe gilt die Uhr', change(e => { e.title = 'W'; }, {}).at.title > 1e12, true); is('ganz ohne Angaben', changeRecord('x', { values: {}, at: {} }, { id: 'x', a: 1 }).at.a > 1e12, true);
  is('geleert: das Feld fehlt, der Zeitpunkt ist da', [change(e => { delete e.title; }), change(e => { e.title = undefined; })].map(r => ['title' in r.values, r.at.title]), [[false, 10], [false, 10]]);
  is('neues und unbekanntes Feld', diff(change(e => { e.extra = { a: [1, { b: null }], c: undefined }; })), { values: { extra: { a: [1, { b: null }] } }, at: { extra: 10 } });
  is('der alte Stand bleibt, wie er war', [rec.values.title, rec.at.title], ['Rom', 5]);
  const mine = { a: 1 }, r = change(e => { e.extra = mine; }); mine.a = 2; is('eigene Kopie der Werte', r.values.extra, { a: 1 });
  // Untereinträge
  is('geändert: das Feld und dass es ihn gibt', diff(change(e => { e.items[0].title = 'Hose'; })), { values: { 'items/a/title': 'Hose' }, at: { 'items/a/title': 10, 'items/a/': 10 } });
  is('ein Feld geleert', diff(change(e => { delete e.items[0].n; })), { values: { 'items/a/n': null }, at: { 'items/a/n': 10, 'items/a/': 10 } });
  is('gelöscht: nur das Zeichen fehlt, die Felder bleiben liegen', diff(change(e => { e.items.shift(); })), { values: { 'items/a/': null }, at: { 'items/a/': 10 } });
  is('alle gelöscht', [change(e => { e.items = []; }), change(e => { delete e.items; })].map(shown), ['', '']);
  const gone = change(e => { e.items.shift(); }); is('gelöscht bleibt gelöscht', change(() => {}, { now: 20 }, gone), null);
  is('mit derselben Kennung zurück', diff(change(e => { e.items.unshift({ id: 'a', title: 'Hemd' }); }, { now: 20 }, gone)), { values: { 'items/a/n': null }, at: { 'items/a/': 20, 'items/a/n': 20 } });
  const added = change(e => { e.items.push({ title: 'Neu' }, { title: 'Neu 2', perDay: 7 }); }, { now: 10, itemFields: { perDay: { value: 1 } } }), list = toEntry('x', added).items;
  is('neue bekommen Kennung, Vorgaben und einen Platz am Ende', list.slice(2).map(({ id, ...i }) => [id.length, i, added.values[`items/${id}/#`], added.values[`items/${id}/`], added.at[`items/${id}/`]]), [[36, { title: 'Neu', perDay: 1 }, 3, true, 10], [36, { title: 'Neu 2', perDay: 7 }, 4, true, 10]]);
  is('mit eigener Kennung keine Vorgaben', toEntry('x', change(e => { e.items.push({ id: 'c' }); }, { now: 10, itemFields: { perDay: { value: 1 } } })).items[2], { id: 'c' });
  is('ein leerer Untereintrag ist auch einer', shown(change(e => { e.items.push({ id: 'c' }); })), 'abc');
  // Reihenfolge
  const order = run => { const r = change(run); return [shown(r), Object.entries(r.values).filter(([k, v]) => k.endsWith('/#') && rec.values[k] !== v).map(([k, v]) => `${k.slice(6, -2)}${v}`).join()]; };
  is('vorn, dazwischen, hinten, mehrere', [order(e => e.items.unshift({ id: 'n' })), order(e => e.items.splice(1, 0, { id: 'n' })), order(e => e.items.push({ id: 'n' })), order(e => e.items.unshift({ id: 'n' }, { id: 'm' }))], [['nab', 'n0'], ['anb', 'n1.5'], ['abn', 'n3'], ['nmab', 'n0,m0.5']]);
  is('umgedreht: nur, was nicht mehr passt', order(e => e.items.reverse()), ['ba', 'a3']); is('der Platz allein macht nichts neu', Object.keys(diff(change(e => e.items.reverse())).at), ['items/a/#']);
  const many = { values: { 'items/a/': true, 'items/a/#': 1, 'items/b/': true, 'items/b/#': 1, 'items/c/': true, 'items/c/#': 1 + Number.EPSILON }, at: {} };
  is('gleicher Platz aus zwei Fenstern bleibt', change(() => {}, { now: 1 }, many), null); is('kein Platz mehr dazwischen', [shown(change(e => e.items.splice(1, 0, { id: 'n' }), { now: 1 }, many)), shown(change(e => e.items.splice(2, 0, { id: 'n' }), { now: 1 }, many)), shown(change(e => e.items.reverse(), { now: 1 }, many))], ['anbc', 'abnc', 'cba']);
  const same = { values: { 'items/a/': true, 'items/a/#': 1, 'items/b/': true, 'items/b/#': 1, 'items/c/': true, 'items/c/#': 2 }, at: {} }, moved = run => { const r = change(run, { now: 1 }, same); return [shown(r), Object.keys(r.at).filter(k => k.endsWith('#')).map(k => k[6]).join('')]; };
  is('gleicher Platz: umgestellt und dazwischen', [moved(e => e.items.splice(0, 2, e.items[1], e.items[0])), moved(e => e.items.splice(1, 0, { id: 'n' }))], [['bac', 'a'], ['anbc', 'nb']]);
  is('nach dem Löschen geändert gilt auch für das Zeichen', change(e => { e.items[0].title = 'Hose'; }, { now: 10, gone: 80 }).at['items/a/'], 81);
  const nested = { values: { 'items/a/': true, 'items/a/#': 1, 'items/a/b/': true, 'items/a/b/#': 2, 'items/a/b/title': 'T' }, at: {} };
  is('Kennung mit Schrägstrich gehört nicht zum anderen', Object.keys(change(e => { e.items[0].title = 'neu'; }, { now: 1 }, nested).at), ['items/a/title', 'items/a/']);
  // Was nicht geht, ändert nichts
  for (const [what, v] of [['Funktion', () => {}], ['Datum', new Date()], ['NaN', NaN], ['unendlich', [1, -Infinity]], ['Map', new Map()], ['Lücke', [undefined]], ['Lücke in der Liste', new Array(1)], ['tief', { a: { b: [Symbol('x')] } }]]) throws(what, () => change(e => { e.extra = v; }), 'Eintrag ‚x‘: ‚extra‘ lässt sich nicht speichern');
  is('was geht', [true, false, 0, -1.5, '', null, [], {}, [[1]]].map(v => change(e => { e.extra = v; }).values.extra), [true, false, 0, -1.5, '', null, [], {}, [[1]]]);
  throws('im Untereintrag', () => change(e => { e.items[0].n = NaN; }), '‚items.n‘ lässt sich nicht speichern'); throws('andere Kennung', () => change(e => { e.id = 'y'; }), 'Kennung bleibt immer gleich');
  for (const v of [null, [], 5]) throws('kein Eintrag', () => changeRecord('x', rec, v), 'muss ein Objekt sein');
  throws('keine Liste', () => change(e => { e.items = {}; }), '‚items‘ muss eine Liste sein'); throws('kein Untereintrag', () => change(e => { e.items.push('Hut'); }), 'Untereintrag muss ein Objekt');
  throws('doppelt, z. B. eine Kopie', () => change(e => { e.items.push({ ...e.items[0] }); }), 'Untereintrag ‚a‘ steht doppelt'); for (const id of [5, '', null]) throws('Kennung kein Text', () => change(e => { e.items.push({ id }); }), 'ist ein Text');
  for (const name of ['a/b', '#', '', 'a#']) { throws('Name', () => change(e => { e[name] = 1; }), `‚${name}‘ geht nicht als Name`); throws('Name im Untereintrag', () => change(e => { e.items[0][name] = 1; }), `‚${name}‘ geht nicht als Name`); }
});
await part('Eintrag: Unbekanntes bleibt', 'entry.js', () => {
  const { changeRecord, toEntry } = loadData('{ changeRecord, toEntry }'), record = { values: { title: 'Rom', neu: 1, 'stops/s/ort': 'Bern', 'a#': 2, 'items/i/': true, 'items/i/#': 1, 'items/i/title': 'Hut', 'items/i/neu': 3, 'items/i/#x': 4 }, at: { title: 1, 'stops/s/ort': 1 } }, entry = structuredClone(toEntry('a', record));
  entry.title = 'Bonn'; entry.items[0].title = 'Mütze'; const next = changeRecord('a', record, entry, { now: 9 }); is('eine ältere App ändert, was sie kennt, alles andere bleibt Zeichen für Zeichen', next.values, { ...record.values, title: 'Bonn', 'items/i/title': 'Mütze' }); is('auch der Zeitpunkt', next.at['stops/s/ort'], 1);
});
await part('Zwei Fenster ändern denselben Eintrag', 'entry.js', () => {
  const { changeRecord, toEntry, mergeEntry } = loadData('{ changeRecord, toEntry, mergeEntry }'), start = { values: { title: 'Rom', 'items/a/': true, 'items/a/#': 1, 'items/a/title': 'Hemd', 'items/b/': true, 'items/b/#': 2, 'items/b/title': 'Hut' }, at: {} };
  const change = (now, run) => { const e = structuredClone(toEntry('x', start)); run(e); return changeRecord('x', start, e, { now }); };
  const both = (a, b) => { const x = mergeEntry(a, 0, b).entry, y = mergeEntry(b, 0, a).entry; is('in beiden Reihenfolgen gleich', toEntry('x', x), toEntry('x', y)); return toEntry('x', x).items; };
  is('verschiedene Felder desselben Untereintrags', both(change(5, e => { e.items[0].packed = true; }), change(6, e => { e.items[0].title = 'Bluse'; }))[0], { title: 'Bluse', packed: true, id: 'a' });
  is('hier gelöscht, dort danach geändert: ganz wieder da', both(change(5, e => { e.items.shift(); }), change(6, e => { e.items[0].packed = true; })), [{ title: 'Hemd', packed: true, id: 'a' }, { title: 'Hut', id: 'b' }]);
  is('dort davor geändert: bleibt gelöscht', both(change(6, e => { e.items.shift(); }), change(5, e => { e.items[0].packed = true; })).map(i => i.id), ['b']);
  is('beide hängen etwas an', both(change(5, e => { e.items.push({ id: 'n' }); }), change(6, e => { e.items.push({ id: 'm' }); })).map(i => i.id), ['a', 'b', 'm', 'n']);
  is('hier umgestellt, dort geändert', both(change(5, e => { e.items.reverse(); }), change(6, e => { e.items[0].packed = true; })).map(i => i.id), ['b', 'a']);
});

// Daten mit dem Speicher aus memory.mjs. fail: nächste Schreibversuche scheitern, hold: sie warten bis go()
const { create: memoryPort } = await import(new URL(pathToFileURL(`${process.env.MUTATION_HOME ?? fileURLToPath(new URL('.', import.meta.url))}/../ports/storage/memory.mjs`)));
const TRIP = { entry: 'trip', fields: { title: {}, days: { value: 7 } }, items: { entry: 'item', fields: { title: {}, packed: { value: false } } } };
async function setup({ entries = {}, deleted = {}, model = TRIP, port = memoryPort(), wrap = {}, ...more } = {}) {
  const store = port.openStore('probe'); await store.write({ ...entries, ...Object.fromEntries(Object.entries(deleted).map(([id, t]) => [id, { deleted: t }])) });
  const box = { port, store, log: [], writes: [], reports: [], time: 100, fail: () => false, ...wrap }; let wait = null, go = null;
  box.hold = () => { wait = new Promise(ok => { go = ok; }); }; box.go = () => { wait = null; go(); }; box.recovered = 0;
  const around = { ...store, async load(...a) { box.loads = (box.loads ?? 0) + 1; await box.beforeLoad?.(); await store.load(...a); await box.afterLoad?.(); }, async write(c) { box.writes.push(Object.keys(c).sort().join()); const copy = structuredClone(c), bad = box.fail(c); await wait; if (bad) throw Object.assign(new Error('voll'), box.kept ? { kept: box.kept(c) } : {}); return store.write(copy); }, async recover() { box.recovered++; return box.recover?.(); }, async readAll() { box.reads = (box.reads ?? 0) + 1; if (box.unread) throw new Error('weg'); return { ...await store.readAll(), ...box.all }; } };
  box.data = await loadData('openData')({ store: around, model, now: () => box.time, report: e => box.reports.push(e.message), ...more });
  for (const n of ['change', 'save', 'error']) box.data.on(n, i => box.log.push(`${n} ${(i.ids ?? []).join()}${i.error ? ` ${i.error.message}` : ''}`.trim()));
  box.saved = async id => (await store.read(id))?.values ?? null; return box;
}
const E = (values, t = 1) => ({ values, at: Object.fromEntries(Object.keys(values).map(k => [k, t])) }), soon = () => new Promise(ok => setTimeout(ok, 0));
const two = () => ({ a: E({ title: 'A' }), b: E({ title: 'B' }) });

await part('Eintrag: Gerät der letzten Änderung', 'entry.js', () => {
  const seen = (values, at) => loadData('toEntry')('x', { values, at }).changedOn ?? null, isSame = loadData('isSameRecord'), signed = loadData('signed');
  is('steht dabei, solange es die letzte Änderung nennt', [seen({ '#on': 'iPhone' }, { title: 5, '#on': 5 }), seen({ '#on': 'iPhone' }, { title: 4, '#on': 5 }), seen({ '#on': 'iPhone' }, { title: 6, '#on': 5 }), seen({ '#on': 'iPhone' }, { title: 5 }), seen({}, { '#on': 5 }), seen({ '#on': { a: 1 } }, { '#on': 5 })], ['iPhone', 'iPhone', null, null, null, null]);
  is('ältere Daten: kein leeres changedOn', Object.keys(loadData('toEntry')('x', E({ title: 'A' }))), ['title', 'id', 'changedAt']);
  is('sein Zeitpunkt ist der der letzten Änderung und zählt selbst nicht', [signed(E({ title: 'A' }, 7), 'iPad'), signed({ values: { '#on': 'alt' }, at: { title: 7, '#on': 99 } }, 'iPad'), loadData('lastChange')({ a: 3, '#on': 9 }), loadData('lastChange')({ '#on': 9 })], [{ values: { title: 'A', '#on': 'iPad' }, at: { title: 7, '#on': 7 } }, { values: { '#on': 'iPad' }, at: { title: 7, '#on': 7 } }, 3, 0]);
  const old = E({ title: 'A' }); is('ohne Namen bleibt alles', signed(old, ''), old);
  const on = (v, t) => ({ values: { title: 'A', '#on': v }, at: { title: 5, '#on': t } }); is('kein Unterschied', [isSame(on('iPad', 5), on('iPhone', 3)), isSame(E({ title: 'A' }, 5), on('iPad', 5)), isSame(on('iPad', 5), E({ title: 'B' }, 5))], [true, true, false]);
});
await part('Daten: Gerät der letzten Änderung', 'data.js', async () => {
  const s = await setup({ entries: two(), useBin: true, device: () => s?.name ?? 'iPad' }), { data } = s, on = id => data.get(id)?.changedOn ?? null;
  is('alte Einträge haben keines, und niemand schreibt deshalb', [on('a'), s.writes], [null, []]); data.update('a', e => { e.title = 'A'; }); data.update('a', e => { e.changedOn = 'x'; }); await data.save(); is('ohne Änderung bleibt es dabei', [on('a'), s.writes], [null, []]);
  s.name = 'iPhone'; data.update('a', e => { e.title = 'A2'; }); await data.save(); is('geändert, in einem Zug mit der Änderung', [on('a'), on('b'), s.writes, await s.store.read('a')], ['iPhone', null, ['a'], { values: { title: 'A2', '#on': 'iPhone' }, at: { title: 100, '#on': 100 } }]);
  is('neu, auch ganz ohne Inhalt', [data.add({ id: 'n', title: 'N' }).changedOn, data.add({ id: 'leer' }).changedOn], ['iPhone', 'iPhone']);
  data.remove('a'); is('beim Gelöschten nennt ‚Zuletzt gelöscht‘ das Gerät', [data.recentlyDeleted[0].on, 'changedOn' in data.recentlyDeleted[0].item], ['iPhone', false]); s.name = 'Mac'; data.restore('a'); is('zurückgeholt', on('a'), 'Mac');
  data.receive({ b: { values: { title: 'B2', '#on': 'iPad' }, at: { title: 300, '#on': 300 } } }); is('aus einem anderen Fenster kommt es mit', on('b'), 'iPad');
  const before = data.get('b'); data.receive({ b: { values: { title: 'B2', '#on': 'Mac' }, at: { title: 300, '#on': 400 } } }); is('nur das Gerät anders: kein neuer Eintrag', data.get('b') === before, true);
  data.set('x', 1); is('Einstellungen haben keines', [data.settings, data.state().entries['#settings'].values], [{ x: 1 }, { x: 1 }]);
});
await part('Daten: lesen', 'data.js', async () => {
  const { data } = await setup({ entries: { b: E({ title: 'B' }), c: E({ title: 'C' }), a: E({ title: 'A' }) } });
  is('alle Einträge, nach Kennung', data.entries.map(e => e.title), ['A', 'B', 'C']); is('einer, und einer, den es nicht gibt', [data.get('a'), data.get('x')], [{ title: 'A', id: 'a', changedAt: 1, items: [] }, null]);
  is('dieselbe Liste und derselbe Eintrag für alle, eingefroren', [data.entries === data.entries, data.entries[0] === data.get('a'), Object.isFrozen(data.entries), Object.isFrozen(data.get('a'))], [true, true, true, true]);
  is('nichts offen', [data.unsaved, data.error, data.unreadable, await data.save()], [[], null, [], true]);
  const empty = await setup(); is('leere Datenbank', [empty.data.entries, await empty.data.save(), empty.writes], [[], true, []]);
  const port = memoryPort(); port.spoil('probe', 'kaputt', { alt: 'Rom' }); const broken = await setup({ port, entries: two() });
  is('unlesbarer Eintrag: die anderen sind da, er wird genannt und bleibt', [broken.data.entries.length, broken.data.unreadable, (await broken.store.readAll()).unreadable], [2, ['kaputt'], ['kaputt']]); broken.data.unreadable.push('x'); is('unveränderliche Auskunft', broken.data.unreadable, ['kaputt']);
  // Was danach unter derselben Kennung steht, ist wieder lesbar
  const bad = async () => { const port = memoryPort(); port.spoil('probe', 'x', 5); port.spoil('probe', 'y', 5); return setup({ port, entries: two() }); }, all = async run => { const s = await bad(); await run(s); return s.data.unreadable; };
  is('bleibt so lange genannt, bis dort etwas Neues steht', [await all(({ data }) => data.update('a', e => { e.title = 'A2'; })), await all(({ data }) => data.add({ id: 'x', title: 'X' })), await all(({ data }) => data.receive({ x: E({ title: 'X' }), y: { deleted: 9 } })), await all(({ data }) => data.load({ y: E({ title: 'Y' }) })), await all(({ data }) => data.refresh())], [['x', 'y'], ['y'], [], ['x'], ['x', 'y']]);
  const now = []; is('ein Backup ersetzt alles: nichts mehr unlesbar, schon bevor noch einmal gelesen ist', [await all(({ data }) => { data.on('write', () => now.push(data.unreadable)); return data.load({ a: E({ title: 'A' }) }, { replace: true }); }), now], [[], [[]]]);
  const later = await bad(); later.port.spoil('probe', 'a', 5); await later.data.refresh(); is('erst jetzt unlesbar geworden, aber hier noch ganz: fehlt nicht', [later.data.unreadable, later.data.get('a').title], [['x', 'y'], 'A']);
  is('ohne Untereinträge im Modell', Object.keys((await setup({ entries: two(), model: { fields: {} } })).data.get('a')), ['title', 'id', 'changedAt']);
});
await part('Daten: ändern', 'data.js', async () => {
  const s = await setup({ entries: two() }), { data } = s, old = data.get('a'), list = data.entries, now = data.update(data.get('a'), e => { e.title = 'Neu'; });
  is('gilt sofort, der alte Eintrag bleibt, wie er war', [now.title, data.get('a') === now, data.entries[0] === now, old.title, list[0] === old], ['Neu', true, true, 'A', true]);
  is('gespeichert und gemeldet', [s.writes, await data.save(), await s.saved('a'), s.log], [['a'], true, { title: 'Neu' }, ['change a', 'save']]);
  is('mit der Kennung, Zeitpunkt des Felds', [data.update('b', e => { e.days = 3; }).days, (await data.save(), (await s.store.read('b')).at)], [3, { title: 1, days: 100 }]);
  s.writes.length = s.log.length = 0; is('ohne Unterschied geschieht nichts', [data.update('b', e => { e.days = 3; }) === data.get('b'), s.writes, s.log], [true, [], []]);
  const added = data.add({ title: 'C', items: [{ title: 'Hut' }] }); is('neu, mit Vorgaben', [added.title, added.days, added.items[0].packed, data.entries.includes(added), added.id.length], ['C', 7, false, true, 36]);
  const first = data.add(), second = data.add(); is('ganz leer, in der Reihenfolge des Anlegens', [first.days, data.entries.filter(e => e.id.length === 36).map(e => e.id)], [7, [added.id, first.id, second.id]]);
  is('mit Kennung ohne Vorgaben', data.add({ id: 'z', title: 'Z' }), { title: 'Z', id: 'z', changedAt: 100, items: [] });
  data.remove(added); data.remove('z'); await data.save(); is('gelöscht, auch gespeichert', [data.get(added.id), data.entries.some(e => e.id === 'z'), await s.saved('z'), (await s.store.readAll()).deleted.z], [null, false, null, 101]);
  s.writes.length = 0; data.remove('z'); data.remove('nie'); data.remove(undefined); is('noch einmal löschen ist nichts', s.writes, []);
  throws('doppelt', () => data.add({ id: 'a' }), 'Eintrag ‚a‘ gibt es schon'); for (const id of [5, '']) throws('Kennung', () => data.add({ id }), 'die Kennung ist ein Text');
  throws('unbekannt', () => data.update('nie', () => {}), 'Eintrag ‚nie‘ gibt es nicht'); throws('nichts genannt', () => data.update(undefined, () => {}), 'gibt es nicht'); throws('asynchron', () => data.update('a', async e => { e.title = 'X'; }), 'nicht asynchron');
  throws('Fehler in der Änderung', () => data.update('a', e => { e.title = 'X'; throw new Error('mittendrin'); }), 'mittendrin'); throws('nicht speicherbar', () => data.update('a', e => { e.title = 'X'; e.when = new Date(); }), 'lässt sich nicht speichern');
  is('danach ist nichts geändert', [data.get('a').title, s.writes, await data.save(), (await s.saved('a')).title], ['Neu', [], true, 'Neu']);
});
await part('Daten: gelöscht und zurück', 'data.js', async () => {
  const s = await setup({ entries: { a: E({ title: 'A', 'items/i/': true, 'items/i/#': 1, 'items/i/title': 'Hut' }, 500) }, deleted: { alt: 900 } }), { data } = s, a = data.get('a');
  data.remove(a); await data.save(); is('die Uhr geht nach, trotzdem gelöscht', await s.saved('a'), null); const back = data.add(a); await data.save();
  is('kommt genau so zurück, auch in der Datenbank', [back.title, back.items, (await s.saved('a')).title], ['A', [{ title: 'Hut', id: 'i' }], 'A']);
  data.remove('a'); const again = data.update(back, e => { e.days = 2; }); await data.save(); is('ändern, was inzwischen gelöscht ist: ganz wieder da', [again.title, again.days, again.items.length, await s.saved('a')].slice(0, 3).concat((await s.saved('a')).title), ['A', 2, 1, 'A']);
  data.add({ id: 'alt' }); await data.save(); is('ohne Inhalt, lange vorher gelöscht', [data.get('alt').id, await s.saved('alt')], ['alt', { '': true }]);
  data.remove('a'); is('ohne Unterschied bleibt gelöscht', [data.update(again, () => {}) === again, data.get('a')], [true, null]);
});
await part('Daten: mehrere Änderungen zusammen', 'data.js', async () => {
  const s = await setup({ entries: two() }), { data } = s, before = data.entries; let t = data.transaction(); t.update('a', e => { e.title = 'A2'; }); t.update('a', e => { e.days = 1; }); const c = t.add({ title: 'C' }); t.remove('b'); t.add({ id: 'weg' }); t.remove('weg');
  is('darin gilt es schon, außen noch nicht', [t.entries.map(e => e.title), t.get('a').days, t.get('b'), data.entries === before, data.get(c.id), s.writes], [['A2', 'C'].sort((x, y) => (x === 'A2' ? 'a' : c.id) < (y === 'A2' ? 'a' : c.id) ? -1 : 1), 1, null, true, null, []]);
  s.time = 200; data.update('a', e => { e.extra = 'dazwischen'; }); t.commit(); is('mit dem, was inzwischen dazukam, in einem Vorgang', [data.get('a'), data.get('b'), data.get(c.id).title, s.writes, s.log], [{ title: 'A2', extra: 'dazwischen', days: 1, id: 'a', changedAt: 200, items: [] }, null, 'C', ['a', ['a', 'b', 'weg', c.id].sort().join()], ['change a', `change a,${c.id},b,weg`]]);
  for (const late of [() => t.update('a', () => {}), () => t.add(), () => t.remove('a'), () => t.commit()]) throws('beendet: eine späte Änderung ginge sonst still verloren', late, 'schon beendet'); is('nichts davon ist gespeichert, zu lesen ist der Stand aller', [s.writes.length, t.ids, t.get('a') === data.get('a')], [2, [], true]);
  t = data.transaction(); t.remove('a'); is('zurück im selben Vorgang, ids nennt ihn einmal', [t.get('a'), t.add(data.get('a')).title, t.ids], [null, 'A2', ['a']]); t.abort(); throws('verworfen ist auch beendet', () => t.update('a', () => {}), 'schon beendet'); is('verworfen', [s.writes.length, data.get('a').title, t.get('a').title, t.ids], [2, 'A2', 'A2', []]);
  const none = data.transaction(); none.commit(); is('ohne Änderung wird nichts geschrieben', s.writes.length, 2);
  t = data.transaction(); t.remove('a'); t.update(data.get('a'), e => { e.days = 9; }); t.commit(); await data.save(); is('löschen und dann ändern', [data.get('a').title, data.get('a').days, (await s.saved('a')).days], ['A2', 9, 9]);
});
await part('Daten: speichern scheitert', 'data.js', async () => {
  const s = await setup({ entries: two() }), { data } = s; s.fail = () => true; data.update('a', e => { e.title = 'A2'; });
  is('die Änderung bleibt sichtbar', [await data.save(), data.get('a').title, data.unsaved, data.error.message, s.log, s.writes, s.recovered], [false, 'A2', ['a'], 'voll', ['change a', 'error a voll'], ['a'], 1]);
  is('noch einmal, wieder nicht', [await data.save(), data.unsaved, s.writes], [false, ['a'], ['a', 'a']]); s.writes.length = 0; data.update('a', e => { e.days = 0; }); await data.save(); is('die nächste Änderung am selben Eintrag ist ein Versuch, nicht zwei', s.writes, ['a']); s.fail = () => false; is('dann doch', [await data.save(), data.unsaved, data.error, (await s.saved('a')).title, s.log.at(-1), s.recovered], [true, [], null, 'A2', 'save', 2]);
  await data.save(); data.update('a', e => { e.days = 1; }); await data.save(); is('danach wird nicht mehr aufgeräumt und nichts doppelt geschrieben', [s.recovered, s.writes.length], [2, 3]);
  // Die nächste Änderung nimmt mit, was offen ist
  s.writes.length = 0; s.fail = () => true; data.remove('b'); await data.save(); s.fail = () => false; data.update('a', e => { e.days = 2; }); is('die nächste Änderung nimmt das Löschen mit', [await data.save(), s.writes, await s.saved('b')], [true, ['b', 'a,b'], null]);
  // Nur ein Eintrag passt nicht
  data.add({ id: 'big', title: 'zu groß' }); await data.save(); s.log.length = s.writes.length = 0; s.fail = c => 'big' in c; data.update('big', e => { e.title = 'noch größer'; }); await data.save(); data.update('a', e => { e.days = 3; });
  is('ein Eintrag, der nicht passt, hält die anderen nicht auf', [await data.save(), data.unsaved, (await s.saved('a')).days, s.writes], [false, ['big'], 3, ['big', 'a,big', 'a']]); s.fail = () => false; data.update('big', e => { e.title = 'x'; }); is('bis er passt', [await data.save(), (await s.saved('big')).title], [true, 'x']);
});
await part('Daten: übersteht es einen Neustart?', 'data.js', async () => {
  const s = await setup({ entries: two() }), { data } = s, set = async (id, title) => { data.update(id, e => { e.title = title; }); await data.save(); return [data.kept, data.unsaved.length]; };
  is('alles gespeichert', data.kept, true); s.fail = () => true; is('ohne Angabe gibt es eine Notiz', await set('a', '1'), [true, 1]);
  s.kept = c => !('a' in c && 'b' in c); is('die Notiz für beides passt nicht, aber jede für sich', await set('b', '1'), [true, 2]);
  s.kept = c => !('a' in c); is('die neue Änderung an A steht nirgends', await set('a', '2'), [false, 2]); is('auch nicht, wenn danach eine andere in eine Notiz passt', await set('b', '2'), [false, 2]);
  s.kept = () => true; await data.save(); is('der nächste Versuch passt hinein', data.kept, true);
  s.kept = () => false; is('wieder nirgends', await set('a', '3'), [false, 2]); s.fail = () => false; await data.save(); is('gespeichert', [data.kept, data.unsaved], [true, []]);
  s.fail = () => true; await set('a', '4'); await data.load({ a: E({ title: 'B' }, 9) }, { replace: true }); is('durch ein Backup ersetzt', data.kept, true);
});
await part('Daten: Zuletzt gelöscht', 'data.js', async () => {
  const hut = { title: 'A', 'items/i/': true, 'items/i/#': 1, 'items/i/title': 'Hut', 'items/weg/title': 'früher gelöscht' }, s = await setup({ entries: { a: E(hut, 5), b: E({ title: 'B' }, 500), c: E({ title: 'C' }) }, useBin: true, device: () => 'iPad' }), { data } = s, drawn = []; data.view(() => drawn.push(`${data.entries.map(e => e.title)}|${data.recentlyDeleted.map(x => x.item.title)}`)); drawn.length = 0;
  const a = data.get('a'); data.remove(a); s.time = 200; data.remove('b'); await data.save(); is('weg aus der Liste, zuletzt Gelöschtes zuerst, mit ganzem Inhalt', [data.get('a'), data.entries.length, data.recentlyDeleted.map(({ id, at, on }) => [id, at, on]), data.recentlyDeleted[1].item.items, drawn], [null, 1, [['b', 200, 'iPad'], ['a', 100, 'iPad']], [{ title: 'Hut', id: 'i' }], ['C|B,A']]);
  is('in der Datenbank bleibt alles mit seinen Zeitpunkten, die Uhr geht bei B nach', [await s.store.read('a'), (await s.store.read('b')).at], [{ values: { ...hut, '#deleted': { at: 100, on: 'iPad' } }, at: { ...E(hut, 5).at, '#deleted': 100 } }, { title: 500, '#deleted': 501 }]);
  s.log.length = 0; data.remove('a'); is('noch einmal löschen ist nichts', s.log, []); is('zum Lesen eingefroren', [Object.isFrozen(data.recentlyDeleted), Object.isFrozen(data.recentlyDeleted[0])], [true, true]);
  const back = data.restore('a'); await data.save(); is('wiederhergestellt: wie vorher, nur geändert ist er jetzt', [back === data.get('a'), { ...back, changedAt: 0 }, back.changedAt, (await s.store.read('a')).at['items/i/title'], data.recentlyDeleted.length], [true, { ...a, changedAt: 0, changedOn: 'iPad' }, 200, 5, 1]);
  is('liegt dort nicht mehr', [data.restore('a'), data.restore('nie'), data.restore('c')], [null, null, null]);
  data.restore(data.recentlyDeleted[0].item); is('die Uhr geht nach, trotzdem wieder da', [data.get('b').title, data.get('b').changedAt], ['B', 502]);
  data.remove('b'); data.update('b' && data.recentlyDeleted[0].item, e => { e.days = 3; }); await data.save(); is('geändert, was dort liegt: wieder da, mit der Änderung', [data.get('b').title, data.get('b').days, data.recentlyDeleted.length], ['B', 3, 0]);
  data.remove('b'); is('dann noch einmal gelöscht', [data.get('b'), data.recentlyDeleted.length], [null, 1]);
  data.remove('a'); data.add({ id: 'a', title: 'Neu' }); await data.save(); is('neu angelegt unter derselben Kennung: nur, was genannt ist', [{ ...data.get('a'), changedAt: 0 }, data.recentlyDeleted.length], [{ id: 'a', title: 'Neu', items: [], changedAt: 0, changedOn: 'iPad' }, 1]);
  data.purge('b'); data.purge('c'); data.purge('nie'); data.purge('#settings'); await data.save(); is('endgültig gelöscht, auch direkt aus der Liste', [data.recentlyDeleted, data.entries.map(e => e.id), await s.saved('b'), Object.keys((await s.store.readAll()).deleted)], [[], ['a'], null, ['b', 'c']]);
  const t = data.transaction(); t.remove('a'); is('zusammen mit anderem: vorher gilt nichts', [t.get('a'), t.entries, data.get('a').title], [null, [], 'Neu']); is('und zurück im selben Vorgang', t.restore('a').title, 'Neu'); t.remove('a'); t.abort(); is('verworfen', data.get('a').title, 'Neu'); for (const late of [() => t.restore('a'), () => t.purge('a')]) throws('beendet', late, 'schon beendet');
});
await part('Daten: Zuletzt gelöscht, die Frist ist um', 'data.js', async () => {
  const s = await setup({ entries: two(), useBin: true }), { data } = s; data.remove('a'); s.time = 200; data.remove('b'); await data.save(); s.log.length = s.writes.length = 0; const others = []; data.on('change', c => others.push(c.other)); data.expire(() => false); is('noch nicht', [s.log, s.writes, data.recentlyDeleted[0].on], [[], [], '']);
  data.expire(at => at < 200); await data.save(); is('weg, mit dem Zeitpunkt des Löschens und einem Vermerk, dass es nur die Frist war', [data.recentlyDeleted.map(x => x.id), (await s.store.readAll()).deleted, await s.store.read('#expired'), s.log, data.entries, others], [['b'], { a: 100 }, { values: { a: true }, at: { a: 100 } }, ['change a,#expired', 'save'], [], [false]]);
  data.expire(() => true); await data.save(); is('der nächste kommt dazu', [(await s.store.read('#expired')).at, data.state()], [{ a: 100, b: 200 }, { entries: { '#expired': { values: { a: true, b: true }, at: { a: 100, b: 200 } } }, deleted: { a: 100, b: 200 } }]);
  const other = await setup({ entries: { x: { values: { title: 'X', '#deleted': 'unlesbar' }, at: { title: 1, '#deleted': 9 } }, y: { values: { title: 'Y', '#deleted': { at: 3 } }, at: {} } } }); is('unlesbare Angabe: nicht gelöscht, und ohne jeden Zeitpunkt gilt sie', [other.data.entries.map(e => e.id), other.data.recentlyDeleted.map(x => x.id)], [['x'], ['y']]);
});
await part('Daten: ein Backup laden', 'data.js', async () => {
  let s = await setup({ entries: two(), deleted: { z: 3 } }), { data } = s; const drawn = [], wrote = []; data.view(() => drawn.push(data.entries.map(e => e.title).join())); data.on('write', w => wrote.push(w)); const others = []; data.on('change', c => others.push(c.other)); drawn.length = 0;
  await data.load({ a: E({ title: 'A2' }, 9), c: E({ title: 'C' }), b: { deleted: 5 } }); is('dazu: gleich zu sehen und gespeichert', [data.entries.map(e => e.title), await s.saved('a'), await s.saved('b'), s.log, wrote, others, data.unsaved, data.format], [['A2', 'C'], { title: 'A2' }, null, ['change a,c,b', 'save'], [{ changes: { a: E({ title: 'A2' }, 9), c: E({ title: 'C' }), b: { deleted: 5 } } }], [false], [], 1]); is('einmal gezeichnet', drawn.splice(0), ['A2,C']);
  await data.load({ a: E({ title: 'A2' }, 9) }); await soon(); is('zweimal geladen ändert nichts', [drawn, s.log.splice(0).slice(2)], [[], ['save']]);
  is('und liest dafür nicht alles neu', s.reads, 1); s.port.device.databaseFull = true; const before = [data.state(), data.entries]; for (const replace of [false, true]) { let name = null; await data.load({ a: E({ title: 'X' }, 99), n: E({ title: 'N' }) }, { replace }).catch(e => { name = e.name; }); is('voll: nichts ist anders', [name, data.state(), data.entries === before[1], s.log, data.unsaved], ['QuotaExceededError', before[0], true, [], []]); } s.port.device.databaseFull = false;
  wrote.length = 0; await data.load({ a: E({ title: 'alt' }), y: { deleted: 2 } }, { replace: true }); is('ersetzt: nur noch, was geladen ist, auch Älteres', [data.state(), (await s.store.readAll()).entries, s.log.splice(0), wrote], [{ entries: { a: E({ title: 'alt' }) }, deleted: { y: 2 } }, { a: E({ title: 'alt' }) }, ['change a,c', 'save'], [{ replaced: true }]]); await soon(); is('und gezeichnet', drawn.splice(0), ['alt']);
  data.update('a', e => { e.title = 'danach'; }); await data.save(); is('danach geht es normal weiter', await s.saved('a'), { title: 'danach' });
  s.unread = true; await data.load({ a: E({ title: 'B' }), y: { deleted: 2 } }, { replace: true }); s.unread = false; is('ersetzt, und danach nicht lesbar: Es gilt trotzdem', data.state(), { entries: { a: E({ title: 'B' }) }, deleted: { y: 2 } });
  // was beim Laden noch offen war
  s.fail = () => true; data.update('a', e => { e.title = 'offen'; }); data.add({ id: 'o', title: 'O' }); await data.save(); s.fail = () => false; s.recovered = 0; await data.load({ a: E({ title: 'neuer' }, 999) }); is('was noch nicht gespeichert war, geht dabei nicht verloren, und nur das wird noch einmal versucht', [(await soon(), await soon(), s.writes.at(-1)), data.unsaved, data.get('a').title, (await s.saved('o')).title, s.recovered > 0], ['o', [], 'neuer', 'O', true]);
  s.fail = () => true; data.update('a', e => { e.title = 'offen'; }); await data.save(); s.fail = () => false; await data.load({ a: E({ title: 'B' }) }, { replace: true }); is('beim Ersetzen gilt es nicht mehr', [data.unsaved, data.error, data.get('a').title, await data.save(), (await s.saved('a')).title], [[], null, 'B', true, 'B']);
  // Änderungen, während geladen wird
  s = await setup({ entries: two() }); ({ data } = s); s.hold(); data.update('a', e => { e.title = 'unterwegs'; }); const run = data.load({ c: E({ title: 'C' }) }, { replace: true }); await soon(); is('wartet, bis Früheres gespeichert ist', s.loads, undefined); s.go(); await run; is('dann gilt das Backup', [data.entries.map(e => e.title), await s.saved('a')], [['C'], null]);
  s.afterLoad = () => { data.update('c', e => { e.title = 'gleich danach'; }); }; await data.load({ c: E({ title: 'C' }), d: E({ title: 'D' }) }, { replace: true }); s.afterLoad = null; is('eine Änderung mittendrin bleibt', [data.entries.map(e => e.title), await data.save(), (await s.saved('c')).title], [['gleich danach', 'D'], true, 'gleich danach']);
});
await part('Daten: ein anderes Fenster hat alles ersetzt', 'data.js', async () => {
  let open = false; const s = await setup({ entries: two(), waiting: () => open }), { data } = s, drawn = [], other = await setup({ port: s.port }); data.view(() => drawn.push(data.entries.map(e => e.title).join())); drawn.length = s.log.length = 0; data.update('a', e => { e.title = 'A neuer'; }); await data.save(); s.log.length = drawn.length = 0;
  open = true; await other.data.load({ a: E({ title: 'Backup' }), c: E({ title: 'C' }) }, { replace: true }); await data.refresh(); is('ein Fenster ist offen: noch nichts', [drawn, data.get('a').title], [[], 'A neuer']);
  data.update('b', e => { e.title = 'B hier'; }); await data.save(); s.log.length = 0; open = false; data.draw(); await soon(); await soon(); is('danach gilt das Backup, und dazu nur, was hier danach noch geändert wurde', [data.entries.map(e => e.title), drawn.at(-1), s.log], [['Backup', 'B hier', 'C'], 'Backup,B hier,C', ['change a,c']]);
  s.log.length = drawn.length = 0; await data.refresh(); await soon(); is('beim nächsten Lesen nichts Neues', [s.log, drawn], [[], []]);
  s.fail = () => true; data.update('c', e => { e.title = 'offen'; }); data.remove('b'); await data.save(); await other.data.load({ x: E({ title: 'X' }), b: E({ title: 'B' }) }, { replace: true }); await data.refresh(); await soon(); is('was hier noch nicht gespeichert ist, bleibt', [data.entries.map(e => e.title), data.unsaved.sort()], [['offen', 'X'], ['b', 'c']]); s.fail = () => false; await data.save(); is('und wird gespeichert', [(await s.saved('c')).title, await s.saved('b')], ['offen', null]);
  // Nachricht und Lesen überholen einander
  const w = await setup({ entries: two() }); const read = w.data.refresh(); w.data.receive({ a: E({ title: 'Nachricht' }, 9) }); await w.store.write({ a: E({ title: 'Nachricht' }, 9) }); await read; await soon(); await soon(); is('eine Nachricht während des Lesens geht nicht verloren', w.data.get('a').title, 'Nachricht');
  s.port.spoil('probe', 'x', { alt: 1 }); s.port.spoil('probe', 'nie', { alt: 1 }); await s.store.write({ c: E({ title: 'C neu' }, 9999) }); await data.refresh(); await soon(); is('erst jetzt unlesbar geworden: Hier bleibt er, und alles andere kommt an', [data.get('x').title, data.get('c').title], ['X', 'C neu']);
});
await part('Daten: schnell hintereinander', 'data.js', async () => {
  const s = await setup({ entries: two() }), { data } = s; s.hold(); data.update('a', e => { e.title = '1'; }); data.update('a', e => { e.title = '2'; }); data.update('b', e => { e.title = '3'; }); is('jede sofort auf dem Weg, keine wartet auf die vorige', s.writes, ['a', 'a', 'b']);
  let done = false; const saving = data.save().then(r => { done = true; return r; }); await soon(); is('save wartet auf alle', done, false); s.go(); is('beide da, in der richtigen Reihenfolge', [await saving, (await s.saved('a')).title, (await s.store.read('a')).at.title, (await s.saved('b')).title], [true, '2', 101, '3']);
  // Die erste scheitert, die zweite enthält alles
  let n = 0; s.fail = () => ++n === 1; data.update('a', e => { e.days = 5; }); data.update('a', e => { e.title = '4'; }); is('scheitert die erste, steht alles in der zweiten', [await data.save(), data.unsaved, await s.saved('a')], [true, [], { title: '4', days: 5 }]);
  n = 0; s.fail = () => ++n === 2; data.update('a', e => { e.days = 6; }); data.update('a', e => { e.title = '5'; }); is('scheitert die zweite, ist sie offen', [await data.save(), data.unsaved, (await s.saved('a')).title], [false, ['a'], '4']);
  is('eine Änderung während des Speicherns kommt auch mit', [await (async () => { s.fail = () => false; s.hold(); const r = data.save(); data.update('b', e => { e.days = 8; }); s.go(); return r; })(), (await s.saved('a')).title, (await s.saved('b')).days], [true, '5', 8]);
});
await part('Daten: liegen geblieben beim letzten Mal', 'data.js', async () => {
  const s = await setup({ entries: two(), wrap: { recover() { if (!this.ok) throw new Error('voll'); }, all: { pending: ['a', 'weg'], deleted: { weg: 9 } } } }), { data } = s;
  is('sichtbar und als offen genannt', [data.entries.length, data.unsaved, data.error.message, s.recovered], [2, ['a', 'weg'], 'voll', 1]); s.ok = true; is('beim nächsten Speichern dabei, dann ist die Notiz weg', [await data.save(), s.writes, (await s.store.readAll()).deleted, s.recovered, data.error], [true, ['a,weg'], { weg: 9 }, 2, null]);
  const other = await setup({ entries: two(), wrap: { all: { pending: ['a'] } } }); is('schreibt gerade ein anderes Fenster, ist hier nichts offen', [other.data.unsaved, other.data.error], [[], null]);
  const rest = await setup({ entries: two(), wrap: { recover() { throw new Error('gesperrt'); } } }); is('scheitert nur das Aufräumen, startet die App trotzdem', [rest.data.entries.length, rest.data.unsaved, rest.data.error.message], [2, [], 'gesperrt']);
  rest.data.update('a', e => { e.days = 1; }); await rest.data.save(); is('und räumt nicht dauernd auf', rest.recovered, 1); let e = null; try { await setup({ wrap: { all: null, get all() { throw new Error('weg'); } } }); } catch (x) { e = x; } is('ohne Lesen kein Start', e?.message, 'weg');
  const late = await setup({ entries: two() }); late.fail = () => true; late.data.update('a', e => { e.days = 1; }); await late.data.save(); late.fail = () => false; late.recover = () => { throw new Error('nein'); }; is('scheitert das Aufräumen, ist trotzdem gespeichert', [await late.data.save(), late.log.at(-1)], [true, 'save']);
});
await part('Daten: neu zeichnen', 'data.js', async () => {
  const s = await setup({ entries: two() }), { data } = s, drawn = [], list = data.view(() => { drawn.push(`Liste ${data.entries.map(e => e.title)}`); }), a = data.view(() => { drawn.push(`a ${data.get('a')?.title}`); }), still = data.view(() => { drawn.push('fest'); });
  is('zuerst sofort', drawn.splice(0), ['Liste A,B', 'a A', 'fest']); data.update('b', e => { e.title = 'B2'; }); is('nicht mitten in der Änderung', drawn, []); await soon(); is('nur, wer b gelesen hat', drawn.splice(0), ['Liste A,B2']);
  data.update('a', e => { e.title = '1'; }); data.update('a', e => { e.title = '2'; }); data.update('b', e => { e.title = '3'; }); await soon(); is('drei Änderungen, einmal gezeichnet', drawn.splice(0), ['Liste 2,3', 'a 2']);
  data.update('a', e => { e.title = 'jetzt'; }); data.draw(); is('draw zeichnet sofort', drawn.splice(0), ['Liste jetzt,3', 'a jetzt']); await soon(); is('und danach nicht noch einmal', drawn, []); data.update('a', e => { e.title = 'jetzt'; }); await soon(); is('ohne Unterschied nichts', drawn, []);
  data.remove('a'); await soon(); is('gelöscht', drawn.splice(0), ['Liste 3', 'a undefined']); data.add({ id: 'a', title: 'zurück' }); await soon(); is('wieder da, auch wer nur nach ihm fragt', drawn.splice(0), ['Liste zurück,3', 'a zurück']);
  list.close(); data.update('a', e => { e.title = 'x'; }); await soon(); is('geschlossen zeichnet nicht mehr', drawn.splice(0), ['a x']); still.draw(); is('von Hand', drawn.splice(0), ['fest']);
  const t = data.transaction(); t.update('a', e => { e.title = 'y'; }); t.update('b', e => { e.title = 'y'; }); await soon(); is('vor commit nichts', drawn, []); t.commit(); await soon(); is('danach einmal', drawn.splice(0), ['a y']); a.close();
  // Was eine Ansicht zuletzt gelesen hat, zählt
  let which = 'a'; const v = data.view(() => { drawn.push(data.get(which).title); }); which = 'b'; v.draw(); drawn.length = 0; data.update('a', e => { e.title = 'z'; }); await soon(); is('zeigt jetzt einen anderen Eintrag', drawn, []); v.close();
  let inner = null; const outer = data.view(() => { inner?.close(); inner = data.view(() => { drawn.push('innen'); data.get('a'); }); drawn.push(`außen ${data.get('b').title}`); }); drawn.length = 0; data.update('a', e => { e.title = 'q'; }); await soon(); is('eine Ansicht in einer anderen', drawn.splice(0), ['innen']); data.update('b', e => { e.title = 'r'; }); await soon(); is('und die äußere', drawn.splice(0), ['innen', 'außen r']); outer.close(); inner.close();
  // Eine Ansicht, die beim Zeichnen eine andere schließt
  let second = null; const one = data.view(() => { data.get('a'); if (second) second.close(); drawn.push('eins'); }); second = data.view(() => { data.get('a'); drawn.push('zwei'); }); drawn.length = 0; data.update('a', e => { e.title = 's'; }); await soon(); is('geschlossen, bevor sie dran ist', drawn.splice(0), ['eins']); one.close();
});
await part('Daten: Fehler beim Zeichnen und Hörer', 'data.js', async () => {
  const s = await setup({ entries: two() }), { data } = s, drawn = []; let broken = false; data.view(() => { if (broken) throw new Error('kaputt'); data.get('a'); drawn.push('erste'); }); data.view(() => { data.entries; drawn.push('zweite'); }); drawn.length = 0; broken = true;
  data.update('a', e => { e.title = 'x'; }); await soon(); is('die anderen zeichnen weiter, gespeichert ist auch', [drawn.splice(0), s.reports.splice(0), await data.save(), (await s.saved('a')).title], [['zweite'], ['kaputt'], true, 'x']); broken = false; data.update('a', e => { e.title = 'y'; }); await soon(); is('sie versucht es wieder', drawn.splice(0), ['erste', 'zweite']);
  const v = data.view(() => { data.update('a', e => { e.title = 'endlos'; }); }); is('beim Zeichnen nichts ändern', [s.reports.splice(0), data.get('a').title], [['Eine Ansicht darf beim Zeichnen nichts ändern'], 'y']); v.close(); data.update('a', e => { e.title = 'z'; }); is('danach geht es wieder', data.get('a').title, 'z');
  const off = data.on('change', () => { throw new Error('Hörer'); }); let heard = 0; data.on('change', () => { heard++; }); data.update('a', e => { e.title = 'h'; }); is('ein Hörer stört die anderen nicht', [heard, s.reports.splice(0)], [1, ['Hörer']]); off(); data.update('a', e => { e.title = 'i'; }); is('abgemeldet', s.reports, []); data.on('gibt es nicht', () => {})();
});
await part('Daten: ein Fenster ist offen', 'data.js', async () => {
  let open = false; const s = await setup({ entries: two(), waiting: () => open }), { data } = s, drawn = []; data.view(() => { drawn.push(data.get('a').title); }); drawn.length = 0; open = true;
  data.update('a', e => { e.title = '1'; }); data.update('a', e => { e.title = '2'; }); await soon(); data.draw(); is('dahinter bewegt sich nichts, gespeichert wird', [drawn, await data.save(), (await s.saved('a')).title], [[], true, '2']); open = false; data.draw(); is('danach einmal', drawn.splice(0), ['2']); data.draw(); is('und nicht noch einmal', drawn, []);
});
await part('Daten: ohne Angaben', 'data.js', async () => {
  const store = memoryPort().openStore('probe'), openData = loadData('openData'), error = console.error, said = []; console.error = e => said.push(e.message);
  try { const data = await openData({ store, model: { fields: {} } }); data.view(() => { throw new Error('Konsole'); }); const e = data.add({ a: 1 }); is('Uhr des Geräts, Fehler in die Konsole, nichts wartet', [e.changedAt > 1e12, said, await data.save()], [true, ['Konsole'], true]); let n = 0; data.view(() => { data.entries; n++; }); data.update(e, x => { x.a = 2; }); await soon(); is('zeichnet', n, 2); } finally { console.error = error; }
});

await part('Daten: aus einem anderen Fenster', 'data.js', async () => {
  let open = false, field = false; const s = await setup({ entries: two(), waiting: () => open, typing: () => field }), { data } = s, drawn = [], changes = []; data.view(() => drawn.push(data.entries.map(e => e.title).join())); data.on('change', c => changes.push(c)); drawn.length = 0; s.log.length = 0;
  data.receive({ a: E({ title: 'A2' }, 5), b: { deleted: 5 }, c: E({ title: 'C' }, 5), nie: { deleted: 5 } }); is('gilt sofort, geschrieben wird nichts', [data.entries.map(e => e.title), s.writes], [['A2', 'C'], []]); await soon(); is('gezeichnet und gemeldet einmal, mit dem, was sich wirklich geändert hat', [drawn.splice(0), changes.splice(0)], [['A2,C'], [{ ids: ['a', 'b', 'c'], other: true }]]);
  const before = data.entries; data.receive({ a: E({ title: 'A2' }, 5), c: E({ title: 'alt' }, 4), b: { deleted: 5 } }); await soon(); is('nichts Neues: nichts bewegt sich', [data.entries === before, drawn, changes], [true, [], []]);
  data.receive({ a: { values: { title: 'A2', neu: 1 }, at: { title: 5, neu: 6 } } }); await soon(); is('ein Feld mehr', [data.get('a').neu, drawn.splice(0).length], [1, 1]); data.receive({ a: { values: { title: 'A2' }, at: { title: 5, neu: 7 } } }); await soon(); is('ein Feld geleert', ['neu' in data.get('a'), drawn.splice(0).length], [false, 1]); data.receive({ a: E({ title: 'A3' }, 5) }); await soon(); is('gleicher Zeitpunkt, feste Regel', [data.get('a').title, drawn.splice(0).length], ['A3', 1]); changes.length = 0;
  data.receive({ c: E({ tags: ['a', { b: 1 }] }, 8) }); await soon(); drawn.length = changes.length = 0; data.receive({ c: E({ tags: ['a', { b: 1 }] }, 8) }); await soon(); is('dieselbe Liste noch einmal ist nichts Neues', [drawn, changes], [[], []]);
  open = true; data.receive({ a: E({ title: 'hinter dem Fenster' }, 50) }); data.receive({ c: { deleted: 50 } }); await soon(); is('ein Fenster ist offen: auch lesen zeigt noch den alten Stand', [data.get('a').title, data.get('c').title, drawn, changes], ['A3', 'C', [], []]); open = false; data.draw(); is('danach alles auf einmal', [drawn.splice(0), changes.splice(0)], [['hinter dem Fenster'], [{ ids: ['a', 'c'], other: true }]]);
  field = true; data.receive({ a: E({ title: 'beim Tippen' }, 60) }); data.update('a', e => { e.days = 3; }); await soon(); is('ein Feld ist offen: die eigene Änderung ist zu sehen, die fremde noch nicht', [drawn.splice(0), data.get('a').days, changes.splice(0)], [['hinter dem Fenster'], 3, [{ ids: ['a'], other: false }]]); field = false; data.draw(); is('danach beide', [drawn.splice(0), data.get('a').title, data.get('a').days], [['beim Tippen'], 'beim Tippen', 3]);
  await data.save(); s.log.length = 0; const wrote = []; data.on('write', c => wrote.push(c)); data.update('a', e => { e.days = 4; }); is('noch nicht gespeichert: noch nichts gesagt', wrote, []); await data.save(); const again = await setup({ entries: {} }); again.data.receive(wrote[0].changes); is('danach in der Form für receive, ganz', [wrote.length, again.data.get('a').title, again.data.get('a').days], [1, 'beim Tippen', 4]);
  data.remove('a'); await data.save(); again.data.receive(wrote[1].changes); is('auch gelöscht', again.data.get('a'), null); s.fail = () => true; data.add({ id: 'x' }); await data.save(); is('gescheitert wird nicht gesagt', wrote.length, 2); s.fail = c => 'x' in c; data.add({ id: 'y' }); await data.save(); is('nur was wirklich gespeichert ist', wrote.slice(2).map(w => Object.keys(w.changes)), [['y']]);
  s.fail = () => false; await data.save(); is('auch beim nächsten Versuch', wrote.slice(3).map(w => Object.keys(w.changes)), [['x']]);
});
await part('Daten: Einstellungen des Benutzers', 'data.js', async () => {
  const s = await setup({ entries: { ...two(), '#settings': E({ 'bar.days': 90, 'neu.x': 1 }, 5) }, checkSetting: key => { if (key === 'falsch') throw new Error('gibt es nicht'); } }), { data } = s, drawn = []; data.view(() => drawn.push(data.settings['bar.days'])); data.view(() => drawn.push(data.entries.length)); drawn.length = 0;
  is('gelesen, eingefroren und nicht unter den Einträgen', [data.settings, Object.isFrozen(data.settings), data.entries.map(e => e.id), data.get('#settings'), data.transaction().entries.length, data.transaction().get('#settings')], [{ 'bar.days': 90, 'neu.x': 1 }, true, ['a', 'b'], null, 2, null]);
  data.set('bar.days', 30); await soon(); is('gilt sofort, gezeichnet wird nur, wer danach fragt', [data.settings['bar.days'], drawn.splice(0)], [30, [30]]); is('gespeichert, Unbekanntes bleibt', [await data.save(), await s.saved('#settings')], [true, { 'bar.days': 30, 'neu.x': 1 }]);
  s.writes.length = 0; data.set('bar.days', 30); is('dasselbe noch einmal ist nichts', s.writes, []); data.set('bar.days', undefined); is('ohne Wert gilt wieder die Vorgabe', data.settings, { 'neu.x': 1 }); data.receive({ '#settings': E({ 'bar.days': 7 }, 50) }); is('ein älterer Stand bringt den Wert nicht zurück', data.settings, { 'neu.x': 1 });
  data.receive({ '#settings': E({ 'bar.days': 8 }, 500) }); is('ein neuerer gilt', data.settings['bar.days'], 8); throws('unbekannt', () => data.set('falsch', 1), 'gibt es nicht'); data.set('falsch', undefined); throws('nicht speicherbar', () => data.set('bar.days', () => {}), 'lässt sich nicht speichern');
  const t = data.transaction(); t.set('bar.days', 1); t.remove('a'); is('zusammen mit Einträgen, vorher gilt nichts', [t.settings['bar.days'], data.settings['bar.days']], [1, 8]); t.abort(); throws('danach ist es beendet', () => t.set('bar.days', 2), 'schon beendet'); is('verworfen', [data.settings['bar.days'], data.entries.length], [8, 2]);
  throws('als Eintrag nicht anzulegen', () => data.add({ id: '#settings' }), 'AppDesign vorbehalten'); throws('nicht zu ändern', () => data.update('#settings', () => {}), 'gibt es nicht'); data.remove('#settings'); is('und nicht zu löschen', data.settings['bar.days'], 8);
  await soon(); drawn.length = 0; data.receive({ '#settings': E({ 'bar.days': 3 }, 900), a: E({ title: 'X' }, 900) }); await soon(); is('zusammen mit einem Eintrag: beide Ansichten', drawn.splice(0), [3, 2]);
  const empty = await setup(); is('noch nie etwas eingestellt', empty.data.settings, {}); empty.data.set('x.y', [1]); is('auch ohne Angabe, was es gibt', empty.data.settings, { 'x.y': [1] });
});
await part('Daten: neu lesen', 'data.js', async () => {
  const s = await setup({ entries: two() }), { data } = s, drawn = []; data.view(() => drawn.push(data.entries.map(e => e.title).join())); drawn.length = 0; await data.refresh(); await soon(); is('nichts Neues: nichts bewegt sich', drawn, []);
  await s.store.write({ a: E({ title: 'A2' }, 9), b: { deleted: 9 } }); await s.store.write({ c: { deleted: 3 } }); await s.store.write({ c: E({ title: 'C' }, 9) }); await data.refresh(); await soon(); is('nimmt auf, was fehlte, auch gelöscht und danach geändert', drawn.splice(0), ['A2,C']);
  s.fail = () => true; data.update('a', e => { e.title = 'offen'; }); await data.save(); await data.refresh(); is('eine offene Änderung bleibt', [data.get('a').title, data.unsaved], ['offen', ['a']]);
  let reads = 0, bad = true; const store = { ...memoryPort().openStore('probe') }, readAll = store.readAll; store.readAll = async () => { reads++; if (reads > 1 && bad) throw new Error('weg'); return readAll(); }; const other = await loadData('openData')({ store, model: TRIP }); await store.write(two());
  await Promise.all([other.refresh(), other.refresh()]); is('nicht lesbar: es bleibt, wie es ist, und zwei Anlässe zugleich lesen einmal', [other.entries, reads], [[], 2]); bad = false; await other.refresh(); is('beim nächsten Mal', [other.entries.length, reads], [2, 3]);
});
await part('Mehrere Fenster', 'windows.js', async () => {
  const connect = vm.runInThisContext(`(() => { ${read('windows.js')}\nreturn connectWindows; })()`), all = [], log = [], page = () => Object.assign(new EventTarget(), { hidden: false, defaultView: new EventTarget() });
  class Channel { constructor(name) { if (Channel.missing) throw new Error('fehlt'); this.name = name; all.push(this); } postMessage(m) { if (Channel.broken) throw new Error('zu'); for (const c of all) if (c !== this && c.name === this.name) c.onmessage?.({ data: structuredClone(m) }); } close() { all.splice(all.indexOf(this), 1); } }
  const open = (app, name, format = 1, doc = page()) => { const on = new Set(), w = { doc, store: { format }, say: (changes, replaced) => on.forEach(fn => fn({ changes, replaced })) }; const data = { on: (n, fn) => { is('hört auf das, was gespeichert ist', n, 'write'); on.add(fn); return () => on.delete(fn); }, receive: c => log.push(`${name} ${Object.keys(c ?? { nichts: 1 })}`), refresh: () => log.push(`${name} neu`) }; w.end = connect({ app, store: w.store, data, Channel, page: doc }); return w; };
  const one = open('probe', 'eins'), two = open('probe', 'zwei'), other = open('andere', 'andere'), raised = open('probe', 'neuer', 2); is('ein neueres stellt sich vor: Die alten lesen neu und merken es', log.splice(0), ['eins neu', 'zwei neu']); open('probe', 'alt', 1).end(); is('ein gleiches oder älteres stört niemanden', log, []); one.say({ a: 1 }); is('nur dieselbe App im selben Format, nicht sich selbst', log.splice(0), ['zwei a']); raised.say({ a: 1 }); is('aus einem neueren Format gilt es nicht', log.splice(0), ['eins neu', 'zwei neu']); two.store.format = 2; raised.say({ b: 1 }); is('es gilt das Format von jetzt', log.splice(0), ['eins neu', 'zwei b']);
  one.say(undefined, true); is('alles ersetzt: neu lesen, im anderen Format nicht', log.splice(0), []); two.store.format = 1; one.say(undefined, true); is('im selben schon', log.splice(0), ['zwei neu']); two.store.format = 2;
  for (const [target, name] of [[one.doc, 'visibilitychange'], [one.doc.defaultView, 'focus'], [one.doc.defaultView, 'pageshow']]) { target.dispatchEvent(new Event(name)); is(`zurück: ${name}`, log.splice(0), ['eins neu']); } one.doc.hidden = true; one.doc.dispatchEvent(new Event('visibilitychange')); is('beim Verlassen nicht', log, []);
  Channel.broken = true; one.say({ a: 1 }); Channel.broken = false; is('der Kanal scheitert: kein Fehler', log, []); one.end(); one.doc.hidden = false; two.store.format = 1; two.say({ a: 1 }); one.say({ a: 1 }); for (const [target, name] of [[one.doc, 'visibilitychange'], [one.doc.defaultView, 'focus'], [one.doc.defaultView, 'pageshow']]) target.dispatchEvent(new Event(name)); is('beendet hört und sagt es nichts mehr', [log, all.length], [[], 3]);
  Channel.missing = true; const alone = open('probe', 'allein'); alone.say({ a: 1 }); alone.doc.dispatchEvent(new Event('visibilitychange')); is('ohne Kanal: neu lesen beim Zurückkehren', log.splice(0), ['allein neu']); alone.end();
});
await part('Eintrag: was nicht stimmt', 'entry.js', () => {
  const entryErrors = loadData('entryErrors'), model = { entry: 'trip', check: e => e.days > 9 ? [{ field: 'days', text: 'trip.days.many' }] : undefined, fields: { title: { required: true }, days: {} }, items: { entry: 'item', fields: { title: { required: true }, n: { required: true } }, check: i => i.n < 0 ? [{ field: 'n', text: 'item.n.low' }] : [] } };
  is('richtig, 0 und false sind ausgefüllt', entryErrors({ id: 'a', title: 'Rom', days: 9, items: [{ id: 'i', title: false, n: 0 }] }, model), []);
  is('leere Pflichtfelder und Fachregeln, auch im Untereintrag', entryErrors({ id: 'a', title: ' ', days: 10, items: [{ id: 'i', n: -1 }, { id: 'j', title: null, n: 1 }] }, model), [{ field: 'title', text: 'trip.title.required' }, { field: 'days', text: 'trip.days.many' }, { item: 'i', field: 'title', text: 'item.title.required' }, { item: 'i', field: 'n', text: 'item.n.low' }, { item: 'j', field: 'title', text: 'item.title.required' }]);
  is('kein Eintrag, keine Untereinträge, keine Fachregel', [entryErrors(null, model), entryErrors({ title: 'A' }, model), entryErrors({}, { entry: 'x', fields: { a: { required: true }, b: {} } })], [[], [], [{ field: 'a', text: 'x.a.required' }]]);
});

await part('Datenformat anheben', 'format.js', () => {
  const raiseRecord = vm.runInThisContext(`((loaded) => { const { toEntry, changeRecord } = loaded; ${read('format.js')}\nreturn raiseRecord; })`)({ toEntry: loadData('toEntry'), changeRecord: loadData('changeRecord') }), merge = loadData('merge');
  const to = (steps, items = {}) => ({ format: Object.keys(steps).length + 1, migrations: steps, items }), old = { values: { title: 'Rom', length: '7', 'items/i/': true, 'items/i/#': 1, 'items/i/n': '2', 'stops/x': 1 }, at: { title: 5, length: 8, 'items/i/': 3, 'items/i/#': 2, 'items/i/n': 4 } }, text = JSON.stringify(old);
  const rename = (e, { rename: r }) => { r(e, 'length', 'days'); e.items.forEach(i => r(i, 'n', 'count')); }, convert = e => { e.days = Number(e.days); e.items.forEach(i => { i.count = Number(i.count); }); };
  is('Schritt für Schritt, jeder Zeitpunkt bleibt', raiseRecord('a', old, 1, to({ 2: rename, 3: convert })), { values: { title: 'Rom', days: 7, 'items/i/': true, 'items/i/#': 1, 'items/i/count': 2, 'stops/x': 1 }, at: { title: 5, days: 8, 'items/i/': 3, 'items/i/#': 2, 'items/i/count': 4 } });
  is('nur die fehlenden Schritte, der alte Stand bleibt unverändert', [raiseRecord('a', { values: { days: '5' }, at: { days: 1 } }, 2, to({ 2: () => { throw new Error('zu viel'); }, 3: e => { e.days = Number(e.days); } })), raiseRecord('a', old, 3, to({ 2: 0, 3: 0 })), JSON.stringify(old) === text], [{ values: { days: 5 }, at: { days: 1 } }, old, true]);
  const both = (a, b, steps) => { const [x, y] = [a, b].map(r => raiseRecord('a', r, 1, to(steps))); return [merge(x, y).values, merge(y, x).values]; }, E2 = (values, at) => ({ values, at });
  is('zwei Geräte heben getrennt an, danach gilt weiter die neuere Änderung, je Feld', both(E2({ length: 3, size: 'alt' }, { length: 100, size: 50 }), E2({ length: 5, size: 'neu' }, { length: 50, size: 100 }), { 2: (e, { rename: r }) => { r(e, 'length', 'days'); r(e, 'size', 'weight'); } }), Array(2).fill({ days: 3, weight: 'neu' }));
  is('hier geleert bleibt leer', both(E2({}, { length: 100 }), E2({ length: 5 }, { length: 50 }), { 2: (e, { rename: r }) => r(e, 'length', 'days') }), [{}, {}]);
  is('das neue Feld gibt es schon: die neuere Änderung gilt', [[1, 2], [2, 1], [2, 2]].map(([a, b]) => raiseRecord('a', E2({ length: 'alt', days: 'neu' }, { length: a, days: b }), 1, to({ 2: (e, { rename: r }) => { r(e, 'length', 'days'); e.seen = e.days; } })).values), [{ days: 'neu', seen: 'neu' }, { days: 'alt', seen: 'alt' }, { days: 'alt', seen: 'alt' }]);
  is('geleert vor dem neuen, ohne Zeitpunkte, und was es nicht gibt', [raiseRecord('a', E2({ days: 1 }, { length: 9, days: 5 }), 1, to({ 2: (e, { rename: r }) => { r(e, 'length', 'days'); e.there = 'days' in e; } })), raiseRecord('a', E2({ length: 1 }, {}), 1, to({ 2: (e, { rename: r }) => { r(e, 'length', 'days'); r(e, 'nie', 'weg'); } }))], [E2({ there: false }, { days: 9, there: 0 }), E2({ days: 1 }, {})]);
  is('aus zwei Feldern eines: der jüngste Zeitpunkt der weggefallenen, im selben Untereintrag', raiseRecord('a', E2({ from: 1, to: 2, title: 'T', 'items/i/': true, 'items/i/#': 1, 'items/i/a': 1 }, { from: 5, to: 9, title: 99, 'items/i/': 1, 'items/i/#': 1, 'items/i/a': 7 }), 1, to({ 2: e => { e.span = `${e.from}–${e.to}`; delete e.from; delete e.to; e.extra = 1; e.items[0].b = 2; delete e.items[0].a; } })).at, { title: 99, 'items/i/': 1, 'items/i/#': 1, 'items/i/b': 7, span: 9, extra: 9 });
  is('neu aus dem Nichts und weggefallen ohne Zeitpunkt: 0', [raiseRecord('a', E2({}, {}), 1, to({ 2: e => { e.days = 7; } })).at, raiseRecord('a', E2({ x: 1 }, {}), 1, to({ 2: e => { delete e.x; e.y = 1; } }))], [{ days: 0 }, E2({ y: 1 }, { y: 0 })]);
  is('neuer Untereintrag mit fester Kennung, ein anderer fällt weg', raiseRecord('a', E2({ 'items/i/': true, 'items/i/#': 1 }, { 'items/i/': 5, 'items/i/#': 5 }), 1, to({ 2: e => { e.items = [{ id: 'first', n: 1 }]; } })), E2({ 'items/i/#': 1, 'items/first/': true, 'items/first/#': 1, 'items/first/n': 1 }, { 'items/i/#': 5, 'items/first/': 0, 'items/first/#': 0, 'items/first/n': 0 }));
  is('das alte Feld gibt es hier nicht, das neue schon', raiseRecord('a', E2({ days: 1 }, {}), 1, to({ 2: (e, { rename: r }) => r(e, 'length', 'days') })), E2({ days: 1 }, {}));
  is('ohne Untereinträge', raiseRecord('a', E2({ a: 1 }, { a: 1 }), 1, { format: 2, migrations: { 2: e => { e.a = e.items === undefined ? 2 : 3; } } }), E2({ a: 2 }, { a: 1 })); is('ohne Änderung', raiseRecord('a', old, 1, to({ 2: () => {} })), old); is('die Einstellungen sind kein Eintrag der App', raiseRecord('#settings', old, 1, to({ 2: () => { throw new Error('kein Eintrag'); } })), old);
  throws('zufällige Kennung', () => raiseRecord('a', old, 1, to({ 2: e => { e.items.push({ n: 1 }); } })), 'Anheben auf Format 2, Eintrag ‚a‘: ein neuer Untereintrag braucht eine feste Kennung'); throws('asynchron', () => raiseRecord('a', old, 1, to({ 2: async () => {} })), 'nicht asynchron'); throws('nicht speicherbar', () => raiseRecord('a', old, 1, to({ 2: e => { e.when = new Date(); } })), 'lässt sich nicht speichern');
});

const CHECKED = { entry: 'trip', fields: { title: { required: true }, days: { value: 7 } }, items: { entry: 'item', fields: { title: {} } }, check: e => e.days > 9 ? [{ field: 'days', text: 'trip.days.many' }] : [] };
const command = vm.runInThisContext(`((loaded) => { const { entryErrors } = loaded; ${read('command.js')}\nreturn runCommand; })`)({ entryErrors: loadData('entryErrors') });
// Ein Befehl mit eigenen Daten: run(Befehl, Ziel) → Ergebnis, asked: wonach gefragt wurde, all(): was zu sehen ist
async function commands(more = {}, over = {}) {
  const s = await setup({ model: CHECKED, entries: two(), ...more }), asked = []; s.writes.length = 0;
  const run = (c, target) => command({ id: 'trip.x', ...c }, target, { data: s.data, model: CHECKED, app: { extra: 5 }, confirm: async (c, e) => { asked.push(`${c.id} ${e?.title}`); return true; }, ...over });
  return Object.assign(s, { asked, run, all: () => s.data.entries.map(e => `${e.title}${e.days ?? ''}`).sort() });
}
// Backup: feste Fälle, ausgedachte stehen in tests/generated.mjs
const file = beside('../ports/sync/port.js') && vm.runInThisContext(`(() => { ${[beside('../base/days.js'), beside('../base/merge.js'), beside('../base/errors.js'), beside('../ports/sync/port.js'), beside('suggest.js'), beside('entry.js'), beside('format.js'), beside('data.js'), read('backupfile.js')].join('\n')}\nreturn { toBackup, fromBackup, moreChecks, raiseBackup, mergeBackup, allChanges }; })()`);
const S = (entries = {}, deleted = {}) => ({ entries, deleted }), R = (values, at) => ({ values, at }), BOX = { app: 'probe', format: 1, list: 'entries' }, B = (t, at = t, on = 'iPad') => [{ '#deleted': { at, on } }, { '#deleted': t }];
const binned = (values, t, { time = 1, at = t, on = 'iPad' } = {}) => R({ ...values, ...B(t, at, on)[0] }, { ...E(values, time).at, '#deleted': t }), json = v => JSON.parse(JSON.stringify(v));
await part('Backup: die Datei', 'backupfile.js', () => {
  const a = R({ title: 'A', '': true, 'items/i/': true, 'items/i/#': 2, 'items/i/title': 'Hut', 'my/new/x': 1, changedOn: 'ein Feld', '/x': 1 }, { title: 5, '': 1, 'items/i/': 6, 'items/i/#': 1, 'items/i/title': 6, 'items/i/packed': 4, days: 3, 'my/new/x': 2, changedOn: 1 });
  const state = S({ a, b: binned({ title: 'B' }, 9, { at: 8 }), '#settings': R({ 'x.days': 3 }, { 'x.days': 4, 'y.z': 2 }), '#expired': R({ alt: true }, { alt: 7 }), '#neu': E({ t: 1 }) }, { alt: 7, weg: 6 }), data = file.toBackup(state, BOX);
  is('genau diese Form', data, { app: 'probe', format: 1, entries: [{ id: 'a', title: 'A', '': true, 'my/new/x': 1, '/changedOn': 'ein Feld', '//x': 1, metaAt: { title: 5, '': 1, days: 3, 'my/new/x': 2, '/changedOn': 1 }, changedAt: 6, items: { i: { '': true, '#': 2, title: 'Hut' } }, itemsAt: { i: { '': 6, '#': 1, title: 6, packed: 4 } } }],
    recentlyDeleted: [{ id: 'b', item: { id: 'b', title: 'B', metaAt: { title: 1 }, changedAt: 1, items: {}, itemsAt: {} }, at: 8, on: 'iPad' }], deleted: [{ id: 'b', at: 9, on: 'iPad' }, { id: 'alt', at: 7 }, { id: 'weg', at: 6, purged: true }], settings: { 'x.days': 3 }, settingsAt: { 'x.days': 4, 'y.z': 2 }, reserved: [{ id: '#neu', t: 1, metaAt: { t: 1 }, changedAt: 1, items: {}, itemsAt: {} }] });
  is('und genau so zurück', file.fromBackup(json(data), BOX), state); is('leer', [file.toBackup(S(), BOX), file.fromBackup({ entries: [] }, BOX)], [{ app: 'probe', format: 1, entries: [], recentlyDeleted: [], deleted: [] }, S()]); is('andere Liste', file.fromBackup(file.toBackup(state, { ...BOX, list: 'trips' }), { list: 'trips' }), state);
  const flat = (id, r) => ({ id, ...r.values, metaAt: r.at }), kept = structuredClone(state.entries); for (const k of ['changedOn', '/x']) { delete kept.a.values[k]; delete kept.a.at[k]; }
  is('so einfach darf die Notansicht schreiben: alles eines Eintrags nebeneinander, auch Untereinträge und ‚Zuletzt gelöscht‘', file.fromBackup(json({ app: 'probe', format: 1, entries: ['a', 'b'].map(id => flat(id, kept[id])), deleted: [{ id: 'alt', at: 7 }, { id: 'weg', at: 6, purged: true }], settings: { 'x.days': 3 }, settingsAt: { 'x.days': 4, 'y.z': 2 }, reserved: [flat('#neu', kept['#neu'])] }), BOX), { ...state, entries: kept });
  is('Unlesbares steht darin wie bei der Notansicht, geladen wird daraus nichts', [file.toBackup(S({ a }), { ...BOX, unreadable: ['x'] }).unreadable, JSON.stringify(file.toBackup(state, { ...BOX, unreadable: [] })) === JSON.stringify(data), file.fromBackup(file.toBackup(S({ a }), { ...BOX, unreadable: ['x'] }), BOX)], [[{ id: 'x' }], true, S({ a })]);
  is('nur Gelöschtes', file.toBackup(S({}, { a: 5 }), BOX).deleted, [{ id: 'a', at: 5, purged: true }]); is('überholte Vermerke fehlen', file.toBackup(S({ a: E({ t: 1 }, 9), b: binned({}, 9) }, { a: 5, b: 5 }), BOX).deleted, [{ id: 'b', at: 9, on: 'iPad' }]); is('danach geändert: steht in der Liste', file.toBackup(S({ b: R({ t: 1, ...B(5)[0] }, { t: 9, '#deleted': 5 }) }), BOX).entries[0], { id: 'b', t: 1, '#deleted': { at: 5, on: 'iPad' }, metaAt: { t: 9, '#deleted': 5 }, changedAt: 9, items: {}, itemsAt: {} });
  const from = more => file.fromBackup({ entries: [], ...more }, BOX);
  is('ein Zeitpunkt für alles, fehlende und unlesbare', from({ entries: [{ id: 1, t: 1, metaAt: 4, items: { k: { x: 1 }, m: { x: 2 } }, itemsAt: { k: 3, m: { x: null, y: -1, z: 'x' }, n: 5 } }, { id: 'b', t: 2, items: null, itemsAt: { n: 5 } }] }).entries, { 1: R({ t: 1, 'items/k/x': 1, 'items/m/x': 2 }, { t: 4, 'items/k/x': 3 }), b: R({ t: 2 }, {}) });
  is('gelöscht, mit mehreren Vermerken, und ohne', from({ recentlyDeleted: [{ id: 'a', item: { id: 'a', t: 1, metaAt: { t: 9 } }, at: 5 }, { id: 'b', item: { id: 'b' }, at: 5 }, { id: 'c', item: { id: 'c' }, at: 0 }], deleted: [{ id: 'b', at: 7 }, { id: 'b', at: 8 }, { id: 'b', at: 6 }] }).entries, { a: R({ t: 1, '#deleted': { at: 5 } }, { t: 9, '#deleted': 9 }), b: R({ '#deleted': { at: 5 } }, { '#deleted': 8 }), c: R({ '#deleted': { at: 0 } }, {}) });
  is('steht auch in der Liste: Sie gilt, außer der Vermerk ist neuer', from({ entries: [{ id: 'a', t: 1, metaAt: { t: 9 } }, { id: 'b', t: 1, metaAt: { t: 4 } }, { id: 'e', t: 1, metaAt: { t: 0 } }], recentlyDeleted: [{ id: 'a', item: { id: 'a' }, at: 5 }], deleted: [{ id: 'a', at: 5 }, { id: 'b', at: 5 }, { id: 'c', at: 0 }, { id: 'e', at: 0 }, { id: 'd', at: 3 }, { id: 'd', at: 3, purged: true }, { id: 'd', at: 3 }, { id: 'f', at: 5 }, { id: 'f', at: 4, purged: true }] }), S({ a: E({ t: 1 }, 9), e: E({ t: 1 }, 0), '#expired': R({ b: true, f: true }, { b: 5, f: 5 }) }, { b: 5, d: 3, f: 5 }));
  is('Einstellungen ohne Zeitpunkte, nur Zeitpunkte', [from({ settings: { x: 1 }, settingsAt: { x: 'a', y: 2 } }).entries, from({ settingsAt: { x: 1 } }).entries], [{ '#settings': R({ x: 1 }, { y: 2 }) }, {}]);
});
await part('Backup: Gerät der letzten Änderung', 'backupfile.js', () => {
  const state = S({ a: R({ title: 'A', '#on': 'iPhone' }, { title: 5, '#on': 5 }), b: R({ title: 'B' }, { title: 5 }) }), data = file.toBackup(state, BOX);
  is('steht wie ein Feld in der Datei', data.entries[0], { id: 'a', title: 'A', '#on': 'iPhone', metaAt: { title: 5, '#on': 5 }, changedAt: 5, items: {}, itemsAt: {} }); is('und genau so zurück', file.fromBackup(json(data), BOX), state);
  const model = { format: 2, fields: {}, migrations: { 2: (e, { rename }) => rename(e, 'title', 'name') } }; is('übersteht das Anheben', file.raiseBackup(state, 1, 2, model).entries.a, R({ name: 'A', '#on': 'iPhone' }, { name: 5, '#on': 5 }));
});
await part('Backup: Prüfung der Datei', 'backupfile.js', () => {
  const model = { entry: 'trip', format: 1, fields: { title: { type: 'text' }, note: { type: 'textview' }, days: { type: 'decimal' }, start: { type: 'datepicker' }, done: { type: 'toggle' } }, items: { entry: 'item', fields: { title: { type: 'text' } } } };
  const run = more => { const data = { app: 'probe', format: 1, entries: [], ...more }, found = []; return [file.moreChecks('probe', model, 'entries')(data, (...a) => found.push(a), 10), found, data.reserved]; }, ok = [null, [], undefined], wrong = [null, [[['settings'], 'type', null]], undefined];
  is('richtig', [run({}), run({ format: 3, settings: { x: 1 }, settingsAt: { x: 10 } }), run({ settings: {} }), run({ settings: {}, settingsAt: { x: 10 + 300_000 } })], [ok, ok, ok, ok]);
  is('andere App, kein oder falsches Format', [{ app: 'andere' }, { app: undefined }, { format: undefined }, { format: 0 }, { format: 1.5 }, { format: '1' }].map(m => run(m)[0]), Array(6).fill('app'));
  is('Zeitpunkte der Einstellungen', [3, null, [], { x: 'a' }, { x: -1 }, { x: 1, y: 300_011 }].map(settingsAt => run({ settings: {}, settingsAt })), Array(6).fill(wrong)); is('ohne Einstellungen ist es gleich, und ganz Falsches meldet schon checkData', [run({ settingsAt: 3 }), run({ settings: 'x', settingsAt: 3 })], [ok, ok]);
  const good = { id: '#neu', metaAt: {}, items: { a: {} } }; is('andere Einträge mit #: was nicht passt, bleibt weg', [run({ reserved: 5 })[2], run({ reserved: [good, { id: '#x' }, null, 3, { id: 'x' }, { id: 'x#y' }, { id: '#' }, { id: 5 }, { id: '#settings' }, { id: '#expired' }, { id: '#y', metaAt: 3 }, { id: '#y', items: 3 }, { id: '#y', items: { a: 1 } }, { id: '#y', itemsAt: { a: 1 } }, { id: '#y', itemsAt: [] }] })[2]], [[], [good, { id: '#x' }]]);
  const values = (...list) => run(...list).at(1).map(([path, reason, title]) => `${path.join('.')} ${reason} ${title}`), entry = more => ({ entries: [{ id: 'a', ...more }] });
  is('jede Art, richtig und leer', [values(entry({ title: 'A', note: '', days: 2.5, start: '2027-01-01', done: false, unbekannt: [] })), values(entry({ title: null, days: null })), values(entry({}))], [[], [], []]);
  is('jede Art, falsch', values(entry({ title: 5, note: {}, days: '3', start: '1.1.2027', done: 'ja' })), ['title', 'note', 'days', 'start', 'done'].map(f => `entries.0.${f} type null`)); is('Zahl ohne Ende, Datum mit Uhrzeit oder Text', [values(entry({ title: 'A', days: Infinity, start: '2027-01-01T10:00' })), values(entry({ title: 'A', start: 'am 2027-01-01' }))], [['entries.0.days type A', 'entries.0.start type A'], ['entries.0.start type A']]);
  is('Untereinträge und ‚Zuletzt gelöscht‘', values({ entries: [{ id: 'z', title: 'Z' }, { id: 'a', title: 'A', items: { i: { title: 1 }, j: { title: 'gut' }, k: 5, l: null } }], recentlyDeleted: [{ id: 'b', item: { title: ['B'] } }, null, { id: 'c' }] }), ['entries.1.items.i.title type A', 'recentlyDeleted.0.item.title type null']);
  is('was selbst unlesbar ist, meldet schon checkData', values({ entries: [null, 5, { id: 'a', items: 5 }], recentlyDeleted: 5 }), []); is('nur im Format dieser App', values({ format: 2, ...entry({ title: 5 }) }), []);
  const { items, ...flat } = model, alone = { app: 'probe', format: 1, entries: [{ id: 'a', items: { i: { title: 5 } } }] }, found = []; file.moreChecks('probe', flat, 'entries')(alone, (...x) => found.push(x), 10); is('App ohne Untereinträge', found, []);
  const old = { entries: { a: R({ title: 'A', days: 'viele', note: 'n', 'items/i/': true, 'items/i/title': 7, 'items/j/title': 'gut', 'items/i/neu': 7 }, { title: 1, days: 2, note: 3, 'items/i/': 4, 'items/i/title': 5 }), b: R({ title: 'B' }, { title: 1 }), '#settings': R({ title: 5 }, { title: 1 }) }, deleted: {} }, up = { ...model, format: 2, migrations: { 2: () => {} } }, raised = file.raiseBackup(old, 1, 2, up).entries;
  is('älteres Format: nach dem Anheben bleibt Falsches weg, mit seinem Zeitpunkt', [raised.a.values, raised.a.at], [{ title: 'A', note: 'n', 'items/i/': true, 'items/j/title': 'gut', 'items/i/neu': 7, 'items/i/#': 1 }, { title: 1, note: 3, 'items/i/': 4, 'items/i/#': 0 }]); is('Richtiges und Einstellungen bleiben', [raised.b, raised['#settings']], [old.entries.b, old.entries['#settings']]);
  is('auch ohne Untereinträge', file.raiseBackup({ entries: { a: R({ title: 5, 'items/i/title': 5 }, { title: 1 }) }, deleted: {} }, 1, 2, { ...flat, format: 2, migrations: { 2: () => {} } }).entries.a.values['items/i/title'], 5);
});
await part('Backup: anderes Format', 'backupfile.js', () => {
  const model = { format: 3, fields: {}, migrations: { 2: (e, { rename }) => rename(e, 'length', 'days'), 3: e => { e.days = Number(e.days); } } }, state = S({ a: E({ length: '4' }, 5), b: binned({ length: '2' }, 9), '#settings': E({ length: 1 }) }, { c: 3 });
  is('älter: angehoben, auch in ‚Zuletzt gelöscht‘, Zeitpunkte bleiben', file.raiseBackup(state, 1, 3, model), S({ a: E({ days: 4 }, 5), b: binned({ days: 2 }, 9), '#settings': E({ length: 1 }) }, { c: 3 })); is('gleich und neuer bleiben, wie sie sind', [file.raiseBackup(state, 3, 3, model) === state, file.raiseBackup(state, 4, 3, model) === state, file.raiseBackup(state, 4, 4, model) === state], [true, true, true]);
  let name = null; try { file.raiseBackup(state, 3, 4, model); } catch (e) { name = e.name; } is('mit festem Namen', name, 'VersionError');
  fails('die Datenbank ist neuer als die App', () => file.raiseBackup(state, 3, 4, model), 'Format 3, die Daten sind schon in Format 4');
});
await part('Backup: Schritt für Schritt', 'backupfile.js', () => {
  // Was ein Schritt ist: ein Eintrag, den man auch sieht. Alles andere hängt an einem davon
  const model = { format: 2, fields: {}, migrations: { 2: e => { e.n = e.n * 2; } } }, many = S({ x: binned({ n: 1 }, 9), a: E({ n: 1 }), '#settings': E({ k: 1 }), b: E({ n: 2 }), d: E({ n: 4 }), y: binned({ n: 3 }, 9) }, { c: 3 }), names = state => Object.keys(state.entries).sort();
  const steps = [], raised = file.raiseBackup(many, 1, 2, model, { steps }); is('vorher leer, drei Schritte', [names(raised), raised.deleted, steps.length], [[], { c: 3 }, 3]); steps[0](); is('der erste mit dem, was vor ihm kommt', names(raised), ['a', 'x']); steps[1](); is('was nach dem letzten kommt, hängt an ihm', names(raised), ['#settings', 'a', 'b', 'x']); steps[2](); is('am Ende dasselbe wie in einem Zug', raised, file.raiseBackup(many, 1, 2, model));
  const options = { left: () => 1, now: () => 50, hasItems: false }, mine = S({ m: E({ n: 9 }, 2), a: E({ n: 7 }, 2) }, { z: 4 }), one = [], merged = file.mergeBackup(mine, many, { ...options, steps: one }); is('auch beim Abgleichen', [merged.changes, one.length], [{}, 3]); one.forEach(run => run()); is('dasselbe Ergebnis', merged, file.mergeBackup(mine, many, options));
  const none = []; file.mergeBackup(mine, S({ x: binned({ n: 1 }, 9) }, { c: 3 }), { ...options, steps: none }); is('ohne sichtbaren Eintrag ein einziger', none.length, 1); const empty = []; file.mergeBackup(S({}), S({}), { ...options, steps: empty }); is('ohne alles keiner', empty.length, 0);
});
await part('Backup: abgleichen', 'backupfile.js', () => {
  const options = { left: at => at - 2, now: () => 50, hasItems: false }, merge = (a, b, more) => file.mergeBackup(a, b, { ...options, ...more }), stats = (a, b, more) => Object.fromEntries(Object.entries(merge(a, b, more).stats).filter(([, v]) => Array.isArray(v) ? v.length : v)), f = (k, v, old, at, cleared = false) => ({ k, v, old, at, cleared }), row = (key, ...fields) => ({ key, fields, at: Math.max(...fields.map(x => x.at)), on: null });
  is('nichts Neues', merge(S({ a: E({ t: 1 }) }, { b: 3 }), S({ a: E({ t: 1 }) }, { b: 3 })), { changes: {}, stats: { updated: [], added: [], removed: [], keptDeleted: [], keptChanged: [], newer: [], same: 1, restored: [], keptProtected: [] } });
  const mine = S({ a: R({ title: 'A', x: 1, y: 1, z: false, note: '' }, { title: 1, x: 5, y: 9, c: 3, note: 1 }) }), theirs = S({ a: R({ title: 'A', x: 2, y: 2, c: 'alt' }, { title: 1, x: 6, y: 8, c: 2, z: 2, note: 1 }) });
  is('geändert hier, dort und geleert', merge(mine, theirs).stats, { updated: [{ title: 'A', subs: 0, rows: [row(null, f('x', 2, 1, 6))] }], added: [], removed: [], keptDeleted: [], keptChanged: [], newer: [{ title: 'A', rows: [row(null, f('y', 1, 2, 9), f('c', undefined, 'alt', 3, true))] }], same: 0, restored: [], keptProtected: [] });
  is('nur die Änderung geht hinüber', merge(mine, theirs).changes, theirs.entries); is('gleicher Zeitpunkt: auf jedem Gerät steht, was wirklich geschieht', [stats(S({ a: E({ t: 'A' }) }), S({ a: E({ t: 'B' }) })), stats(S({ a: E({ t: 'B' }) }), S({ a: E({ t: 'A' }) }))], [{ updated: [{ title: 'a', subs: 0, rows: [row(null, f('t', 'B', 'A', 1))] }] }, { newer: [{ title: 'a', rows: [row(null, f('t', 'B', 'A', 1))] }], same: 1 }]);
  // Untereinträge
  const I = (items, t) => R(Object.fromEntries(items.flatMap(([id, title], i) => [[`items/${id}/`, true], [`items/${id}/#`, i], [`items/${id}/title`, title]])), Object.fromEntries(items.flatMap(([id]) => ['', '#', 'title'].map(n => [`items/${id}/${n}`, t])))), two = [['i', 'Hut'], ['k', 'Schal']], gone = I(two, 1); delete gone.values['items/k/']; gone.at['items/k/'] = 7;
  is('Untereintrag neu, geändert und gelöscht', [stats(S({ a: I([two[0]], 1) }), S({ a: I(two, 1) })), stats(S({ a: I(two, 1) }), S({ a: I([['i', 'Helm'], two[1]], 2) })), stats(S({ a: I(two, 1) }), S({ a: gone }))], [[row('k', f('items.title', 'Schal', undefined, 1))], [row('i', f('items.title', 'Helm', 'Hut', 2))], [row('k', f('items.title', undefined, 'Schal', 7, true))]].map(rows => ({ updated: [{ title: 'a', subs: 1, rows }] })));
  is('vorher ohne Untereinträge', stats(S({ a: E({ title: 'A' }) }), S({ a: R({ ...I([two[0]], 1).values, title: 'A' }, { ...I([two[0]], 1).at, title: 1 }) })), { updated: [{ title: 'A', subs: 1, rows: [row('i', f('items.title', 'Hut', undefined, 1))] }] });
  const swapped = I(two, 1); swapped.values['items/k/#'] = -1; swapped.at['items/k/#'] = 3; is('nur umgestellt gilt als geändert', stats(S({ a: I(two, 1) }), S({ a: swapped }), { hasItems: true }), { updated: [{ title: 'a', subs: 0, rows: [row(null, f('#', 'geändert', undefined, 3))] }] });
  const turned = (ids, t) => { const r = I(two, 1); ids.forEach((id, i) => { r.values[`items/${id}/#`] = i; r.at[`items/${id}/#`] = t; }); return r; };
  is('hier umgestellt: steht unter ‚hier neuer‘', stats(S({ a: turned(['k', 'i'], 4) }), S({ a: I(two, 1) }), { hasItems: true }), { newer: [{ title: 'a', rows: [row(null, f('#', 'geändert', undefined, 4))] }], same: 1 });
  const three = I([...two, ['m', 'Gurt']], 1); is('dazugekommen oder weggefallen ist nicht umgestellt', stats(S({ a: I(two, 1) }), S({ a: three })).updated[0].rows, [row('m', f('items.title', 'Gurt', undefined, 1))]);
  const blank = I(two, 1); Object.assign(blank.values, { 'items/0/': true, 'items/0/#': -1 }); Object.assign(blank.at, { 'items/0/': 8, 'items/0/#': 2 }); is('ein leerer Untereintrag kam dazu oder fiel weg: nie eine Zeile ohne Inhalt', [stats(S({ a: I(two, 1) }), S({ a: blank })).updated[0].rows, stats(S({ a: blank }), S({ a: { values: I(two, 1).values, at: { ...blank.at, 'items/0/': 9 } } })).updated[0].rows], [[row(null, f('#', 'geändert', undefined, 8))], [row(null, f('#', 'geändert', undefined, 9))]]);
  // Gerät der letzten Änderung
  const on = (r, name, t) => R({ ...r.values, '#on': name }, { ...r.at, '#on': t }), dev = (x, d) => { const { updated = [], added = [], newer = [] } = stats(x, d); return [...updated, ...added, ...newer].flatMap(u => u.rows?.length ? u.rows.map(r => [r.key, r.on]) : [u.on]); };
  is('nur bei dem, was zuletzt geändert wurde', [dev(S({ a: E({ t: 1 }) }), S({ a: on(R({ t: 2, 'items/i/': true, 'items/i/title': 'Hut' }, { t: 7, 'items/i/': 5, 'items/i/title': 5 }), 'iPhone', 7) })), dev(S({ a: on(E({ t: 2 }, 7), 'Mac', 7) }), S({ a: E({ t: 1 }) })), dev(S(), S({ a: on(E({ t: 2 }, 7), 'iPhone', 7) })), dev(S({ a: on(E({ t: 2 }, 7), 'Mac', 7) }), S())], [[[null, 'iPhone'], ['i', null]], [[null, 'Mac']], ['iPhone'], ['Mac']]);
  is('allein ist es keine Änderung', merge(S({ a: E({ t: 1 }, 7) }), S({ a: on(E({ t: 1 }, 7), 'iPhone', 7) })), { changes: {}, stats: { ...merge(S(), S()).stats, same: 1 } });
  // Einträge
  const at9 = { title: 'a', subs: 0, at: 9, on: null }; is('nur dort, nur hier', [merge(S(), S({ a: I(two, 9) })), stats(S({ a: I(two, 9) }), S())], [{ changes: { a: I(two, 9) }, stats: { ...merge(S(), S()).stats, added: [{ ...at9, subs: 2 }] } }, { newer: [{ ...at9, subs: 2, rows: [], only: true }], same: 1 }]);
  const A = t => S({ a: E({ title: 'A' }, t) }), D = (t, more) => S({ a: binned({ title: 'A' }, t, more) }), X = t => S({ '#expired': R({ a: true }, { a: t }) }, { a: t }), P = t => S({}, { a: t });
  is('dort gelöscht', [merge(A(5), D(9)).changes, stats(A(5), D(9)), stats(A(5), P(9)), merge(A(5), P(9)).changes], [D(9).entries, { removed: [{ title: 'A', at: 9, on: 'iPad' }] }, { removed: [{ title: 'A', at: 9, on: null }] }, { a: { deleted: 9 } }]);
  is('dort gelöscht, hier danach geändert', [stats(A(10), D(9)), merge(A(10), P(9)), stats(A(10), P(9))], [{ keptChanged: [{ title: 'A', on: 'iPad' }], same: 1 }, { changes: {}, stats: { ...merge(S(), S()).stats, keptChanged: [{ title: 'A', on: null }], same: 1 } }, { keptChanged: [{ title: 'A', on: null }], same: 1 }]);
  is('hier gelöscht, dort noch da', [merge(D(9, { at: 7, time: 5 }), A(5)).changes, stats(D(9, { at: 7 }), A(5)), stats(P(9), A(5)), merge(P(9), A(5)).changes], [{}, { keptDeleted: [{ id: 'a', title: 'A', at: 9, on: 'iPad', left: 5 }] }, { keptDeleted: [{ id: 'a', title: 'A', at: 9, on: null }] }, {}]);
  is('hier gelöscht, dort danach geändert: wieder da', [stats(D(9), A(10)), stats(P(9), A(10))], Array(2).fill({ added: [{ title: 'A', subs: 0, at: 10, on: null }] }));
  is('auf beiden gelöscht, dort später', [merge(D(9), D(11)).changes, stats(D(9), D(11)), merge(D(9), P(11)).changes, merge(P(9), P(11)).changes, merge(P(11), P(9)).changes], [D(11).entries, {}, { a: { deleted: 11 } }, { a: { deleted: 11 } }, {}]);
  // Dort war nur die Frist um
  const moved = (t, at) => ({ a: { values: { '#deleted': { at } }, at: { '#deleted': t } }, '#expired': X(t - 1).entries['#expired'] }); is('hier wusste man vom Löschen nichts: nach ‚Zuletzt gelöscht‘', [merge(A(5), X(9)).changes, stats(A(5), X(9)), merge(A(5), X(2)).changes, merge(A(9), X(9)).changes], [moved(10, 9), { removed: [{ title: 'A', at: 10, on: null }] }, X(2).entries && { '#expired': X(2).entries['#expired'] }, moved(10, 9)]);
  is('die Frist ist auch hier um: Sie beginnt neu', merge(A(1), X(2)).changes, moved(3, 50)); is('liegt hier schon dort: die Frist hier gilt', [merge(D(9), X(9)).changes.a, merge(D(10), X(9)).changes.a], [undefined, undefined]); is('danach geändert bleibt', stats(A(10), X(9)), { keptChanged: [{ title: 'A', on: null }], same: 1 });
  const plain = R({ t: 1 }, {}); is('ohne Zeitpunkte, hier wie dort und nur hier', [stats(S({ a: plain }), S({ a: plain })), stats(S({ a: plain }), S())], [{ same: 1 }, { newer: [{ title: 'a', rows: [], only: true, subs: 0, at: 0, on: null }], same: 1 }]);
  is('das endgültige Löschen nach dem Ablauf gilt', merge(A(5), S(X(9).entries, { a: 12 })).changes.a, { deleted: 12 }); is('Einstellungen stehen nicht im Bericht', merge(S(), S({ '#settings': E({ x: 1 }) })), { changes: { '#settings': E({ x: 1 }) }, stats: merge(S(), S()).stats });
  is('alles für ‚Ersetzen‘', file.allChanges(S({ a: E({ t: 1 }) }, { b: 3 })), { a: E({ t: 1 }), b: { deleted: 3 } });
});
await part('Befehl: der ganze Weg', 'command.js', async () => {
  const s = await commands(), { data } = s; let got = null;
  is('ausgeführt und gespeichert', [await s.run({ execute: (e, app) => { got = [e, app.extra, app.data.get('b').title, app.data.entries.length]; app.data.update(e, x => { x.title = 'A2'; }); } }, 'a'), got.slice(1), got[0].title, (await s.saved('a')).title, s.writes, s.asked], [{ outcome: 'done' }, [5, 'B', 2], 'A', 'A2', ['a'], []]);
  const [x, c] = [data.get('a'), null]; is('mit dem Eintrag statt der Kennung, mehrere Einträge in einem Vorgang', [await s.run({ execute: async (e, { data: d }) => { await soon(); d.remove('b'); d.add({ title: 'C' }); d.update(e, y => { y.days = 3; }); } }, x), s.all(), s.writes.length], [{ outcome: 'done' }, ['A23', 'C7'], 2]);
  is('ohne Eintrag', [await s.run({ available: e => e === null ? null : 'x', execute: (e, { data: d }) => { d.add({ title: `D${e}` }); } }), s.all().length], [{ outcome: 'done' }, 3]);
  is('ohne Änderung wird nichts geschrieben', [await s.run({ execute() {} }, 'a'), s.writes.length], [{ outcome: 'done' }, 3]);
  let now = false; const wait = s.run({ execute: () => { now = true; } }, 'a'); is('läuft noch im selben Tippen: Teilen geht am iPhone nur sofort', now, true); await wait;
  s.hold(); let done = null; const slow = s.run({ execute: (e, { data: d }) => { d.remove(e); } }, 'a').then(r => { done = r; }); await soon(); is('zu sehen, aber noch nicht fertig, solange nicht gespeichert ist', [data.get('a'), done], [null, null]); s.go(); await slow; is('danach', done, { outcome: 'done' });
});
await part('Befehl: geht gerade nicht', 'command.js', async () => {
  const s = await commands(); let ran = 0; const execute = () => { ran++; };
  is('mit dem Grund der App, gefragt wird nicht', [await s.run({ available: e => `${e.title}.nothing`, final: true, execute }, 'a'), ran, s.asked], [{ outcome: 'refused', reason: 'A.nothing' }, 0, []]);
  is('den Eintrag gibt es nicht mehr', [await s.run({ available: () => 'x', execute }, 'weg'), await s.run({ execute }, { id: 'weg', title: 'alt' }), ran], [{ outcome: 'gone' }, { outcome: 'gone' }, 0]);
  const locked = await commands({}, { allowed: c => c.id !== 'trip.x' }); is('ohne Erlaubnis, vor allem anderen', [await locked.run({ available: () => 'x', execute }, 'a'), ran], [{ outcome: 'refused', reason: 'right' }, 0]);
  const broken = await s.run({ available: () => { throw new Error('kaputt'); }, execute }, 'a'); is('die Frage selbst scheitert', [broken.outcome, broken.error.message, ran], ['failed', 'kaputt', 0]);
});
await part('Befehl: nachfragen', 'command.js', async () => {
  const s = await commands(), erase = { final: true, execute: (e, { data: d }) => { d.remove(e); } };
  is('erst nach dem Ja', [await s.run(erase, 'a'), s.asked, s.all()], [{ outcome: 'done' }, ['trip.x A'], ['B']]);
  const no = await commands({}, { confirm: async () => false }); is('Nein ändert nichts', [await no.run(erase, 'a'), no.all(), no.writes], [{ outcome: 'cancelled' }, ['A', 'B'], []]);
  const other = await commands({}, { confirm: async () => { other.data.remove('a'); return true; } }); is('während der Frage woanders gelöscht', [await other.run(erase, 'a'), other.all()], [{ outcome: 'gone' }, ['B']]);
  const late = await commands({}, { confirm: async () => { late.data.update('a', e => { e.days = 1; }); return true; } }); let seen = null; is('es gilt der Stand nach der Frage', [await late.run({ ...erase, available: e => e.days ? 'busy' : null }, 'a'), await late.run({ ...erase, execute: e => { seen = e.days; } }, 'a'), seen], [{ outcome: 'refused', reason: 'busy' }, { outcome: 'done' }, 1]);
  let open = false; const held = await commands({ waiting: () => open }, { confirm: async () => { open = true; held.data.receive({ a: { deleted: 1e6 } }); open = false; return true; } }); is('was ein anderes Fenster währenddessen gelöscht hat, ist zuerst dran', [await held.run(erase, 'a'), held.all()], [{ outcome: 'gone' }, ['B']]);
  const without = await commands({}, { confirm: undefined }), r = await without.run(erase, 'a'); is('niemand kann fragen: dann geschieht nichts', [r.outcome, without.all()], ['failed', ['A', 'B']]);
});
await part('Befehl: ein Untereintrag', 'command.js', async () => {
  const two = () => ({ entries: { a: E({ title: 'A', 'items/i/': true, 'items/i/title': 'Hut', 'items/j/': true, 'items/j/title': 'Schal' }), b: E({ title: 'B' }) } }), list = s => s.data.get('a').items.map(i => i.title).join(), seen = [];
  const erase = { final: true, available: (e, i) => { seen.push(`${e.title} ${i.title}`); return i.title === 'Schal' ? 'fest' : null; }, execute: (e, app, i) => { app.data.update(e, x => { x.items = x.items.filter(y => y.id !== i.id); }); } };
  const s = await commands(two(), { confirm: async (c, e, i) => { seen.push(`? ${i.title}`); return true; } });
  is('verfügbar, Frage und Ausführen kennen ihn, und nur er ist weg', [await s.run(erase, { entry: 'a', item: 'i' }), seen, list(s), (await s.saved('a'))['items/j/']], [{ outcome: 'done' }, ['A Hut', '? Hut', 'A Hut'], 'Schal', true]);
  is('mit dem Untereintrag selbst, der Grund gilt für ihn', await s.run(erase, { entry: s.data.get('a'), item: s.data.get('a').items[0] }), { outcome: 'refused', reason: 'fest' });
  is('es gibt ihn oder seinen Eintrag nicht mehr', [await s.run(erase, { entry: 'a', item: 'i' }), await s.run(erase, { entry: 'weg', item: 'i' }), await s.run(erase, { entry: 'b', item: 'i' }), s.writes.length], [{ outcome: 'gone' }, { outcome: 'gone' }, { outcome: 'gone' }, 1]);
  const late = await commands(two(), { confirm: async () => { late.data.update('a', e => { e.items = e.items.filter(i => i.id !== 'i'); }); return true; } }); is('während der Frage woanders gelöscht', [await late.run(erase, { entry: 'a', item: 'i' }), list(late)], [{ outcome: 'gone' }, 'Schal']);
  const own = await commands({ entries: { a: E({ title: 'A', item: 'x', entry: 'y' }) } }); let got; is('ein Eintrag mit Feldern dieses Namens ist ein Eintrag', [await own.run({ execute: (e, _, i) => { got = [e.id, i]; } }, own.data.get('a')), got], [{ outcome: 'done' }, ['a', undefined]]);
  const flat = await commands({ model: { entry: 'trip', fields: { title: {} } } }); is('eine App ohne Untereinträge', [await flat.run({ execute() {} }, 'a'), await flat.run({ execute() {} }, { entry: 'a', item: 'i' })], [{ outcome: 'done' }, { outcome: 'gone' }]);
});
await part('Befehl: scheitert und geht ganz zurück', 'command.js', async () => {
  const s = await commands(), before = [s.all(), await s.store.readAll()]; const many = d => { d.add({ title: 'Neu' }); d.remove('b'); d.update('a', e => { e.title = 'A2'; e.items.push({ title: 'Hut' }); }); };
  const same = async () => [s.all(), await s.store.readAll()];
  const broken = await s.run({ execute: (e, { data: d }) => { many(d); throw new Error('mittendrin'); } }, 'a'); is('angelegt, gelöscht, geändert: nichts davon bleibt', [broken.outcome, broken.error.message, await same(), s.writes, s.log], ['failed', 'mittendrin', before, [], []]);
  const later = await s.run({ execute: async (e, { data: d }) => { many(d); await soon(); throw new Error('später'); } }, 'a'); is('auch nach dem Warten', [later.error.message, await same()], ['später', before]);
  let left = null; await s.run({ execute: (e, { data: d }) => { left = d; throw new Error('weg'); } }, 'a'); throws('auch nach dem Scheitern ändert er nichts mehr', () => left.add({}), 'schon beendet');
  const wrong = await s.run({ execute: (e, { data: d }) => { many(d); d.update('a', x => { x.days = 10; }); d.add({ title: ' ' }); } }, 'a'); is('stimmt danach etwas nicht, ebenso, und es wird genannt', [wrong.outcome, wrong.error.message, wrong.error.errors.map(({ id, ...e }) => [id === 'a', e]), await same()],
    ['failed', 'Danach stimmt etwas nicht: trip.days.many, trip.title.required', [[true, { field: 'days', text: 'trip.days.many' }], [false, { field: 'title', text: 'trip.title.required' }]], before]);
  let held = null; await s.run({ execute: (e, { data: d }) => { held = d; } }, 'a'); throws('was ein Befehl danach noch ändert, ist ein Fehler und geht nicht still verloren', () => held.add({}), 'schon beendet'); is('speichern und beenden kann nur der Weg selbst', Object.keys(held).sort(), ['add', 'entries', 'get', 'purge', 'remove', 'restore', 'update']);
  const old = await commands({ entries: { a: E({ title: '', days: 10 }), b: E({ title: 'B' }) } }); is('was schon vorher nicht stimmte, hält nichts auf', [await old.run({ execute: (e, { data: d }) => { d.update(e, x => { x.extra = 1; }); } }, 'a'), old.data.get('a').extra], [{ outcome: 'done' }, 1]);
});
await part('Befehl: speichern scheitert', 'command.js', async () => {
  const s = await commands(), two = { execute: (e, { data: d }) => { d.update('a', x => { x.title = 'A2'; }); d.remove('b'); } }; s.fail = () => true;
  s.data.add({ id: 'z', title: 'Z' }); await s.data.save(); is('die Änderung bleibt sichtbar, gemeldet wird nicht ‚fertig‘', [await s.run(two, 'a'), s.all(), (await s.saved('a')).title, s.data.unsaved.sort()], [{ outcome: 'unsaved' }, ['A2', 'Z'], 'A', ['a', 'b', 'z']]);
  s.fail = () => false; is('danach geht es wieder', [await s.data.save(), (await s.saved('a')).title, await s.saved('b')], [true, 'A2', null]);
  s.fail = c => 'z' in c; s.data.update('z', e => { e.days = 1; }); await s.data.save(); is('nur ein anderer Eintrag ist offen: dieser Befehl ist fertig', [await s.run({ execute: (e, { data: d }) => { d.update(e, x => { x.days = 2; }); } }, 'a'), s.data.unsaved], [{ outcome: 'done' }, ['z']]);
});

await part('Eintrag: Felder gelöschter Untereinträge', 'entry.js', () => {
  const { withoutGoneItems, toEntry, mergeEntry } = loadData('{ withoutGoneItems, toEntry, mergeEntry }');
  const record = { values: { title: 'A', 'items/i/': true, 'items/i/#': 1, 'items/i/title': 'Hut', 'items/w/#': 2, 'items/w/title': 'Weg' }, at: { title: 1, 'items/i/': 1, 'items/i/#': 1, 'items/i/title': 1, 'items/w/': 5, 'items/w/#': 1, 'items/w/title': 2, 'items/w/note': 5 } };
  const less = withoutGoneItems(record, at => at <= 5); is('weg sind Werte und Zeitpunkte, auch von Geleertem. Dass er gelöscht ist, bleibt', less, { values: { title: 'A', 'items/i/': true, 'items/i/#': 1, 'items/i/title': 'Hut' }, at: { title: 1, 'items/i/': 1, 'items/i/#': 1, 'items/i/title': 1, 'items/w/': 5 } });
  is('zu sehen ist dasselbe', toEntry('a', less, true), toEntry('a', record, true)); is('noch nicht so lange', withoutGoneItems(record, at => at < 5), null); is('nichts mehr wegzuräumen', withoutGoneItems(less, () => true), null);
  is('was nie als gelöscht vermerkt ist, und was jünger ist als das Löschen, bleibt', [withoutGoneItems({ values: { 'items/x/title': 'X' }, at: { 'items/x/title': 1 } }, () => true), withoutGoneItems({ values: { 'items/x/#': 3 }, at: { 'items/x/#': 9, 'items/x/': 5 } }, () => true)], [null, null]);
  is('ohne eigenen Zeitpunkt zählt es als alt, und eine Kennung mit / geht auch', withoutGoneItems({ values: { 'items/a/b/title': 'X' }, at: { 'items/a/b/': 5 } }, () => true), { values: {}, at: { 'items/a/b/': 5 } });
  // ein altes Backup oder ein Gerät, das sie noch hat: gelöscht bleibt gelöscht. Dort nach dem Löschen geändert: ganz wieder da, mit allen Feldern
  const old = { values: { ...record.values, 'items/w/': true }, at: { ...record.at, 'items/w/': 2 } }, later = { values: { ...old.values, 'items/w/note': 'neu' }, at: { ...old.at, 'items/w/': 9, 'items/w/note': 9 } }, seen = mine => toEntry('a', mergeEntry(less, 0, mine).entry, true).items.map(({ id, ...i }) => i);
  is('ein altes Backup holt ihn nicht zurück', [seen(old), seen(record)], [[{ title: 'Hut' }], [{ title: 'Hut' }]]); is('danach noch geändert: ganz wieder da', seen(later), [{ title: 'Hut' }, { title: 'Weg', note: 'neu' }]);
});
await part('Daten: Felder gelöschter Untereinträge', 'data.js', async () => {
  const weg = (more = {}) => ({ values: { title: 'A', 'items/w/title': 'Weg', ...more }, at: { title: 1, 'items/w/': 5, 'items/w/title': 1 } }), s = await setup({ entries: { a: weg(), b: E({ title: 'B' }) } }), { data } = s, drawn = [], says = []; data.view(() => drawn.push(data.entries.length)); data.on('write', w => says.push(w)); drawn.length = 0;
  const before = data.get('a'); await data.expireItems(at => at > 5); is('noch nicht', [says, await s.saved('a')], [[], { title: 'A', 'items/w/title': 'Weg' }]);
  await data.expireItems(at => at === 5); await soon(); is('weg, hier und in der Datenbank. Der Eintrag ist derselbe, gezeichnet wird nichts, andere Fenster lesen neu', [data.state().entries.a, await s.store.read('a'), data.get('a') === before, drawn, says, s.log], [{ values: { title: 'A' }, at: { title: 1, 'items/w/': 5 } }, { values: { title: 'A' }, at: { title: 1, 'items/w/': 5 } }, true, [], [{ replaced: true }], []]);
  data.update(before, e => { e.title = 'A2'; }); await data.save(); is('auch die nächste Änderung bringt sie nicht zurück', await s.saved('a'), { title: 'A2' });
  const g = await setup({ entries: { a: weg() } }), held = g.data.get('a'); await g.data.expireItems(() => true); g.data.remove('a'); g.data.update(held, e => { e.title = 'zurück'; }); is('auch nicht, wenn er gelöscht war und aus der Hand zurückkommt', g.data.state().entries.a.values, { title: 'zurück' }); await s.store.write({ b: { deleted: 9 } }); data.update(data.get('b'), e => { e.title = 'B2'; }); await data.save();
  const o = await setup({ entries: { a: weg() } }); o.fail = () => true; o.data.update('a', e => { e.title = 'offen'; }); await o.data.save(); await o.data.expireItems(() => true); is('solange etwas offen ist, bleibt alles', [Object.keys(o.data.state().entries.a.values), (await o.saved('a'))['items/w/title']], [['title', 'items/w/title'], 'Weg']);
  const h = await setup({ entries: { a: weg() } }); h.hold(); h.data.update('a', e => { e.title = 'A2'; }); const run = h.data.expireItems(() => true); await soon(); is('wartet, bis gespeichert ist', Object.keys(h.data.state().entries.a.values), ['title', 'items/w/title']); h.go(); await run; is('dann', await h.saved('a'), { title: 'A2' });
});
await part('Daten: alles neu zeichnen', 'data.js', async () => {
  let open = false; const s = await setup({ entries: two(), waiting: () => open }), drawn = []; s.data.view(() => drawn.push('eins')); s.data.view(() => { s.data.get('a'); drawn.push('zwei'); }); drawn.length = 0; s.data.redraw(); is('jede Ansicht einmal, sofort', drawn.splice(0), ['eins', 'zwei']); await soon(); is('und nicht noch einmal', drawn, []);
  open = true; s.data.redraw(); is('hinter einem offenen Fenster nicht', drawn, []); open = false; s.data.draw(); is('sondern danach', drawn, ['eins', 'zwei']);
});

const withCalendar = (file, n) => vm.runInThisContext(`(() => { ${beside('../base/calendar.js')}\n${read(file)}\nreturn ${n}; })()`);
// Tage der Benutzung. use(n, abstand): an n Tagen offen. go(tage): die Uhr springt
const useDaysWorld = async ({ start = '2027-01-01', newest = () => 0, store = memoryPort().openStore('probe'), around = {} } = {}) => {
  const openUseDays = withCalendar('usedays.js', 'openUseDays'), w = { day: start, store }, at = n => new Date(Date.parse(`${w.day}T12:00:00`) + n * 864e5), iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  w.open = async () => { await store.readAll(); w.days = openUseDays({ store: { ...store, ...around }, newest, today: () => w.day }); await soon(); return w; }; w.go = async n => { w.day = iso(at(n)); await w.days.note(); }; w.use = async (n, step = 1) => { for (let i = 0; i < n; i++) await w.go(step); }; w.ago = n => +at(-n);
  w.list = async () => { let days; await store.useDays(d => days = d); return days; }; return w.open();
};
await part('Der Uhr trauen', 'usedays.js', async () => {
  const w = await useDaysWorld(), over = limit => [29, 30, 31].map(n => w.days.isOver(limit)(w.ago(n))); is('der erste Tag', [await w.list(), w.days.trusted(30), over(30), over(31)], [['2027-01-01'], '2027-01-01', [false, true, true], [false, false, true]]);
  await w.days.note(); await w.go(3); await w.go(6); is('jeden Tag einmal notiert. Sechs Tage Abstand sind noch kein Sprung', [await w.list(), w.days.trusted(30)], [['2027-01-01', '2027-01-04', '2027-01-10'], '2027-01-10']);
  const week = await useDaysWorld(); await week.go(7); is('sieben schon, auch bei einer langen Frist', [7, 30, 365].map(week.days.trusted), ['2027-01-01', '2027-01-01', '2027-01-01']);
  const short = await useDaysWorld(); await short.go(4); is('bei einer kürzeren Frist zählt, was länger ist als sie', [3, 4, 6].map(short.days.trusted), ['2027-01-01', '2027-01-05', '2027-01-05']);
  const before = w.day, [x, y] = [w.ago(29), w.ago(30)]; w.day = '2031-05-01'; is('die Uhr springt, noch bevor es jemand notiert: Es gilt der Tag davor', [w.days.trusted(30), [x, y].map(w.days.isOver(30))], [before, [false, true]]); await w.days.note(); is('auch danach', [w.days.trusted(30), [x, y].map(w.days.isOver(30)), w.days.isOver(5000)(x)], [before, [false, true], false]);
  await w.open(); is('und nach einem Neustart', w.days.trusted(30), before); await w.use(5); is('an sechs Tagen offen: noch nicht', w.days.trusted(30), before); await w.go(1); is('am siebten gilt wieder heute', [w.days.trusted(30), w.days.isOver(30)(x)], ['2031-05-07', true]);
  const back = await useDaysWorld(); await back.use(3); await back.go(900); const deleted = back.ago(0); await back.go(-899); is('zurückgestellt: der Sprung ist vergessen, es gilt sofort wieder heute', [await back.list(), back.days.trusted(30), back.days.isOver(30)(deleted)], [['2027-01-01', '2027-01-02', '2027-01-03', '2027-01-04', '2027-01-05'], '2027-01-05', false]);
  const far = await useDaysWorld(); await far.use(3); await far.go(-4000); is('weit zurück: nichts ist abgelaufen', [await far.list(), far.days.isOver(30)(Date.parse('2026-01-01'))], [['2016-01-22'], false]); await far.go(4001); is('und wieder vor: wie ein Sprung', far.days.trusted(30), '2016-01-22');
  const rare = await useDaysWorld(); await rare.use(5, 40); is('immer nur alle 40 Tage offen', rare.days.trusted(30), '2027-01-01'); await rare.use(2, 40); is('räumt später auf, aber doch', rare.days.trusted(30), '2027-02-10');
  for (const limit of [0, -5, NaN, undefined, 'x']) is(`Frist ${limit}: nichts ist abgelaufen`, w.days.isOver(limit)(0), false); is('ein unbrauchbarer Zeitpunkt auch nicht', [NaN, 9e15, Infinity].map(w.days.isOver(30)), [false, false, false]);
});
await part('Der Uhr trauen: was vorher bekannt ist', 'usedays.js', async () => {
  const noon = day => Date.parse(`${day}T12:00:00`), a = await useDaysWorld({ newest: () => noon('2026-12-27') }); is('ohne notierten Tag zählt die jüngste Änderung', [await a.list(), a.days.trusted(30)], [['2026-12-27', '2027-01-01'], '2027-01-01']);
  const b = await useDaysWorld({ newest: () => noon('2026-01-05') }); is('liegt sie weit zurück, ist das ein Sprung', b.days.trusted(30), '2026-01-05'); await b.open(); is('später fragt niemand mehr danach', (await b.list()).length, 2);
  const c = memoryPort().openStore('probe'); await c.useDays(() => ['kaputt', 7, null, '2026-13-01', '2026-12-31', '1']); is('Unlesbares fällt weg', await (await useDaysWorld({ store: c })).list(), ['2026-12-31', '2027-01-01']); const d = memoryPort().openStore('probe'); await d.useDays(() => 'kaputt'); is('auch ganz', await (await useDaysWorld({ store: d })).list(), ['2027-01-01']);
  const old = memoryPort().openStore('probe'); await old.useDays(() => ['2026-05-01']); const bad = await useDaysWorld({ store: old, around: { useDays: async () => { throw new Error('weg'); } } }); is('das Notieren scheitert: Es gilt, was vorher bekannt war, und der Sprung zählt', [bad.days.trusted(30), bad.days.isOver(30)(noon('2026-04-02')), bad.days.isOver(30)(noon('2026-04-01'))], ['2026-05-01', false, true]);
  const full = memoryPort(), f = await useDaysWorld({ store: full.openStore('probe') }); full.device.databaseFull = true; await f.go(5); is('voll: Hier gilt er trotzdem', f.days.trusted(30), '2027-01-06');
});
await part('Die Kopie vor dem Anheben', 'usedays.js', async () => {
  const port = memoryPort(), v1 = port.openStore('probe'); await v1.write({ a: E({ t: 'A' }) }); const store = port.openStore('probe', { format: 2 }); await store.upgrade(); const raised = (await store.previous()).at, iso = ms => { const d = new Date(ms); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  let reads = 0; const w = await useDaysWorld({ start: iso(raised - 20 * 864e5), store, around: { forgetPrevious: run => { reads++; return store.forgetPrevious(run); } } }), there = async () => { await w.days.forgetPrevious(); return Boolean(await store.previous()); };
  await w.use(19); is('vorher offene Tage zählen nicht, gelesen wird sie dafür nicht', [await there(), reads], [true, 0]); await w.use(29); is('seit dem Anheben 29 Tage', [await there(), reads], [true, 1]); const day = w.day; await w.go(200); is('am dreißigsten springt die Uhr: sie bleibt', await there(), true); await w.go(-199); is('zurückgestellt, 30 Tage damit gearbeitet: weg', [await there(), w.day > day], [false, true]); is('danach nichts mehr', await there(), false);
});

// Eine Uhr in der Hand der Prüfung. pass(ms): die Zeit vergeht, Zeitgeber laufen. set(ms): Jemand verstellt die Uhr, oder das Gerät schläft, während die Zeit seit dem Laden steht. leave() und back(): Hintergrund
const clockWorld = (begin = '2027-01-05T09:00:00') => {
  const w = { mono: 5000, wall: +new Date(begin), zone: 'Europe/Berlin', errors: [], log: [], timers: new Map(), most: 0, count: 0, page: Object.assign(new EventTarget(), { hidden: false, defaultView: new EventTarget() }) };
  w.heard = 0; for (const target of [w.page, w.page.defaultView]) { const { addEventListener: add, removeEventListener: remove } = target; target.addEventListener = (...a) => { w.heard++; add.apply(target, a); }; target.removeEventListener = (...a) => { if (['visibilitychange', 'pageshow'].includes(a[0])) w.heard--; remove.apply(target, a); }; }
  w.clock = withCalendar('clock.js', 'createClock')({ page: w.page, elapsed: () => w.mono, time: () => w.wall, today: () => new Date(w.wall).toDateString(), zone: () => w.zone, setTimer: (go, ms) => { if (!(ms >= 0)) throw new Error(`Zeitgeber ${ms}`); w.timers.set(++w.count, { go, at: w.mono + ms }); w.most = Math.max(w.most, w.timers.size); return w.count; }, clearTimer: id => { w.timers.delete(id); }, report: e => w.errors.push(e.message) });
  w.pass = ms => { const end = w.mono + ms, move = to => { w.wall += to - w.mono; w.mono = to; }; for (let n = 0, next; (next = [...w.timers].sort((a, b) => a[1].at - b[1].at)[0]) && next[1].at <= end;) { if (++n > 20000) throw new Error('die Uhr läuft heiß'); move(next[1].at); w.timers.delete(next[0]); next[1].go(); } move(end); return w.log.splice(0); };
  w.set = ms => { w.wall += ms; }; w.turn = hidden => { w.page.hidden = hidden; w.page.dispatchEvent(new Event('visibilitychange')); }; w.leave = () => w.turn(true); w.back = () => { w.turn(false); w.page.defaultView.dispatchEvent(new Event('pageshow')); return w.pass(0); }; w.job = (name, every) => w.clock.repeat(() => { w.log.push(name); }, every); return w;
};
const SECOND = 1000, MINUTE = 60 * SECOND, HOUR = 60 * MINUTE, DAY = 24 * HOUR;
await part('Uhr: jede Aufgabe in ihrem Abstand', 'clock.js', async () => {
  const w = clockWorld(); w.job('a', 10 * SECOND); is('vor start() steht sie', [w.pass(MINUTE), w.timers.size], [[], 0]); w.clock.start(); w.job('b', 25 * SECOND); is('jede für sich', w.pass(50 * SECOND), ['a', 'a', 'b', 'a', 'a', 'a', 'b']); is('und dafür nur ein Zeitgeber', w.most, 1);
  const c = w.job('c', 10 * SECOND); w.pass(5 * SECOND); c.run(); is('jetzt gleich', w.log.splice(0).slice(-1), ['c']); w.pass(9 * SECOND); is('danach beginnt der Abstand neu', w.pass(1 * SECOND).includes('c'), true); c.stop(); is('abgemeldet', w.pass(MINUTE).includes('c'), false);
  const first = clockWorld(); first.job('a', 10 * SECOND); first.clock.start(); is('schon vorher angemeldet', first.pass(10 * SECOND), ['a']);
  const o = clockWorld(); o.clock.start(); const wrong = [0, -5, NaN, undefined].map((every, i) => o.job(`x${i}`, every)); is('ohne brauchbaren Abstand läuft sie nicht heiß', o.pass(10).length, 40); wrong.forEach(x => x.stop()); o.job('nie', Infinity); is('nie', o.pass(DAY), []);
  const early = clockWorld(); early.clock.start(); early.job('a', 10 * SECOND); early.mono += 9999.6; early.wall += 9999; [...early.timers.values()][0].go(); is('ein Zeitgeber kommt etwas zu früh: noch nicht, aber gleich danach', [early.log.splice(0), early.pass(1)], [[], ['a']]);
});
await part('Uhr: höchstens einmal zugleich', 'clock.js', async () => {
  const w = clockWorld(); let done = null, n = 0; w.clock.start(); w.job('kurz', 10 * SECOND); const long = w.clock.repeat(() => { n++; return new Promise(ok => { done = ok; }); }, 10 * SECOND); is('die andere läuft weiter', w.pass(35 * SECOND), ['kurz', 'kurz', 'kurz']); long.run(); is('solange sie läuft, kein zweites Mal', n, 1);
  done(); await soon(); w.pass(9 * SECOND); is('der Abstand zählt ab dem Ende', n, 1); w.pass(SECOND); is('dann wieder', n, 2); long.stop(); done(); await soon(); w.pass(MINUTE); is('abgemeldet, während sie lief', n, 2);
  const alone = clockWorld(); let ready = null, runs = 0; alone.clock.start(); alone.clock.repeat(() => { runs++; return new Promise(ok => { ready = ok; }); }, 10 * SECOND); alone.pass(12 * SECOND); ready(); await soon(); alone.pass(10 * SECOND); is('auch wenn sonst nichts ansteht', runs, 2);
  const self = w.clock.repeat(() => { n++; self.run(); }, 10 * SECOND); n = 0; w.pass(10 * SECOND); is('ruft sie sich selbst, bleibt es bei einmal', n, 1);
  const order = clockWorld(); order.clock.start(); let second = null; order.clock.repeat(() => { order.log.push('erste'); second.stop(); }, SECOND); second = order.job('zweite', SECOND); is('meldet eine die andere ab, kommt die nicht mehr dran', order.pass(SECOND), ['erste']);
});
await part('Uhr: Fehler', 'clock.js', async () => {
  const w = clockWorld(); w.clock.start(); w.clock.repeat(() => { throw new Error('sofort'); }, 10 * SECOND); w.clock.repeat(async () => { throw new Error('später'); }, 10 * SECOND); w.job('gut', 10 * SECOND); is('die anderen laufen', w.pass(10 * SECOND), ['gut']); await soon(); is('gemeldet', w.errors.splice(0), ['sofort', 'später']); w.pass(10 * SECOND); await soon(); is('und jede versucht es wieder', w.errors, ['sofort', 'später']);
});
await part('Uhr: Hintergrund', 'clock.js', async () => {
  const w = clockWorld(); w.clock.start(); w.job('a', 10 * SECOND); w.job('b', 10 * MINUTE); w.pass(5 * SECOND); w.leave(); is('sie steht', [w.timers.size, w.pass(HOUR)], [0, []]); is('zurück: jede einmal, auch bei zwei Ereignissen', w.back(), ['a', 'b']); is('danach wie immer', w.pass(20 * SECOND), ['a', 'a']);
  w.leave(); w.pass(3 * SECOND); is('kurz weg: nichts versäumt', w.back(), []); is('der Abstand bleibt', w.pass(7 * SECOND), ['a']);
  w.leave(); w.set(HOUR); is('das Gerät schlief, die Zeit seit dem Laden stand: trotzdem nachgeholt', w.back(), ['a', 'b']);
  const own = w.job('c', 10 * SECOND); w.page.addEventListener('visibilitychange', () => { if (!w.page.hidden) own.run(); }); w.leave(); w.pass(HOUR); is('sieht eine Bean bei der Rückkehr selbst nach, bleibt es bei einmal', w.back().filter(x => x === 'c'), ['c']);
  const held = clockWorld(); held.clock.start(); held.job('a', 10 * SECOND); held.leave(); held.pass(HOUR); held.page.hidden = false; held.page.defaultView.dispatchEvent(new Event('pageshow')); is('aus dem Zwischenspeicher des Browsers kommt nur pageshow', held.pass(0), ['a']);
  const away = clockWorld(); away.page.hidden = true; away.clock.start(); away.job('a', 10 * SECOND); is('im Hintergrund gestartet', [away.pass(MINUTE), away.back()], [[], ['a']]);
});
await part('Uhr: verstellt', 'clock.js', async () => {
  const w = clockWorld(); w.clock.start(); w.job('a', 10 * SECOND); w.pass(5 * SECOND); w.set(-400 * DAY); is('zurück: nichts steht still', w.pass(25 * SECOND), ['a', 'a', 'a']); w.set(400 * DAY); is('vor: höchstens einmal zu früh', w.pass(20 * SECOND), ['a', 'a']);
});
await part('Uhr: Tageswechsel', 'clock.js', async () => {
  const day = (begin, more) => { const w = clockWorld(begin); w.clock.start(); w.day = w.clock.onDayChange(() => { w.log.push(`neu ${new Date(w.wall).toTimeString().slice(0, 8)}`); }); return w; };
  const w = day('2027-01-05T23:59:30'); is('genau um Mitternacht', [w.pass(29 * SECOND), w.pass(SECOND), w.pass(23 * HOUR)], [[], ['neu 00:00:00'], []]); is('jeden Tag einmal', w.pass(3 * DAY).length, 3); w.leave(); w.pass(5 * DAY); is('fünf Tage im Hintergrund: einmal', w.back().length, 1);
  w.zone = 'Asia/Tokyo'; is('andere Zeitzone, spätestens nach einer Minute', w.pass(MINUTE).length, 1); w.set(-3 * DAY); is('Uhr zurückgestellt', w.pass(MINUTE).length, 1); w.set(3 * HOUR - 3 * HOUR); is('sonst nichts', w.pass(MINUTE), []); w.day.stop(); is('abgemeldet', w.pass(3 * DAY), []);
  for (const begin of ['2027-03-28T00:30:00', '2027-10-31T00:30:00']) { const s = day(begin); is(`Zeitumstellung am ${begin.slice(0, 10)}: um Mitternacht, nicht eine Stunde daneben`, s.pass(26 * HOUR), ['neu 00:00:00']); }
  let done = null, n = 0; const long = clockWorld('2027-01-05T23:00:00'); long.clock.start(); long.clock.onDayChange(() => { n++; return new Promise(ok => { done = ok; }); }); long.pass(HOUR); long.pass(2 * DAY); is('läuft es noch, kommt es nicht zweimal zugleich', n, 1); done(); await soon(); is('sondern danach einmal', n, 2); done(); await soon(); is('und nicht öfter', n, 2);
  const late = long.clock.onDayChange(() => { n++; return new Promise(ok => { done = ok; }); }); n = 0; late.run(); late.run(); late.stop(); done(); await soon(); is('abgemeldet, während es lief', n, 1);
  const order = clockWorld('2027-01-05T23:59:59'); order.clock.start(); let second = null; order.clock.onDayChange(() => { order.log.push('erste'); second.stop(); }); second = order.clock.onDayChange(() => { order.log.push('zweite'); }); order.job('Abstand', SECOND); is('der neue Tag gilt, bevor eine Aufgabe läuft. Abgemeldet ist abgemeldet', order.pass(SECOND), ['erste', 'Abstand']);
});
await part('Uhr: beendet', 'clock.js', async () => {
  const w = clockWorld('2027-01-05T23:59:00'); w.clock.start(); w.job('a', 10 * SECOND); let n = 0, done = null; w.clock.onDayChange(() => { n++; return new Promise(ok => { done = ok; }); }); w.pass(MINUTE); w.pass(DAY); w.log.length = 0; const own = w.job('selbst', SECOND); w.clock.stop(); is('kein Zeitgeber mehr', [w.timers.size, w.pass(3 * DAY), w.back()], [0, [], []]); done(); await soon(); is('auch nicht, wenn danach etwas fertig wird', [w.timers.size, n], [0, 1]);
  own.run(); is('selbst nachsehen geht noch', [w.log.splice(0), w.timers.size], [['selbst'], 0]); w.clock.start(); is('neu gestartet, ohne die alten Aufgaben', [w.pass(DAY), n], [[], 1]); w.clock.stop(); is('und kein Hörer bleibt', w.heard, 0);
});
await part('Uhr: ohne Angaben', 'clock.js', async () => {
  const createClock = withCalendar('clock.js', 'createClock'), page = Object.assign(new EventTarget(), { hidden: false, defaultView: new EventTarget() }), clock = createClock({ page }); let n = 0; clock.start(); await new Promise(ok => clock.repeat(() => { if (++n === 3) ok(); }, 5)); clock.stop(); const was = n; await new Promise(ok => setTimeout(ok, 30)); is('mit den echten Zeitgebern', [n, was], [3, 3]);
  const before = process.env.TZ, moved = createClock({ page, today: () => 'immer derselbe' }); let days = 0; process.env.TZ = 'Europe/Berlin'; moved.start(); moved.onDayChange(() => days++); moved.repeat(() => {}, 5); await new Promise(ok => setTimeout(ok, 30)); const still = days; process.env.TZ = 'Asia/Tokyo'; await new Promise(ok => setTimeout(ok, 30)); moved.stop(); if (before === undefined) delete process.env.TZ; else process.env.TZ = before; is('und mit der echten Zeitzone', [still, days], [0, 1]);
});

await part('Längere Vorgänge', 'task.js', async () => {
  const waits = [], real = setTimeout, runTask = load(['task.js'], 'runTask'), now = { pause: async () => {} }, name = run => run.then(() => 'fertig', e => e.name === 'Error' ? e.message : e.name);
  const log = []; let n = 0; is('ohne Ergebnis', await runTask([async () => { log.push('a'); }, () => { if (n++ < 2) throw Error('Netz'); log.push('b'); }], { ...now, onProgress: p => log.push(`${p.done}/${p.all}`) }), undefined); is('Wiederholen', log, ['a', '1/2', 'b', '2/2']);
  const turns = []; let m = 0; is('gibt nach 2 Wiederholungen auf', [await name(runTask([async () => { m++; throw Error('x'); }], { pause: async t => { turns.push(t); } })), m, turns], ['x', 3, [0, 1]]); is('ohne Schritte', await name(runTask([])), 'fertig');
  try { globalThis.setTimeout = (go, ms) => { waits.push(ms); go(); }; is('wartet jedes Mal länger', [await name(runTask([async () => { throw Error('x'); }], { retries: 3 })), waits], ['x', [1000, 2000, 4000]]); } finally { globalThis.setTimeout = real; }
  const errors = []; is('ein Fehler in der Anzeige hält nichts auf', [await name(runTask([async () => {}, async () => { errors.push('zweiter'); }], { onProgress: () => { throw new Error('Anzeige'); }, report: e => errors.push(e.message) })), errors], ['fertig', ['Anzeige', 'zweiter', 'Anzeige']]);
});
await part('Längere Vorgänge: abbrechen', 'task.js', async () => {
  const runTask = load(['task.js'], 'runTask'), name = run => run.then(() => 'fertig', e => e.name === 'Error' ? e.message : e.name), now = { pause: async () => {} };
  const stop = new AbortController(), seen = []; is('nach dem laufenden Schritt ist Schluss, er zählt noch', [await name(runTask([async s => { stop.abort(); seen.push(s === stop.signal); }, async () => seen.push(2)], { signal: stop.signal, onProgress: p => seen.push(p.done) })), seen], ['AbortError', [true, 1]]);
  is('schon vorher', [await name(runTask([async () => seen.push('nie')], { signal: stop.signal })), seen.length], ['AbortError', 2]); const own = new AbortController(); own.abort(new Error('eigener Grund')); is('mit eigenem Grund', await name(runTask([() => {}], { signal: own.signal })), 'eigener Grund');
  const last = new AbortController(); is('beim letzten Schritt: alles erledigt', await name(runTask([async () => last.abort()], { signal: last.signal })), 'fertig');
  const both = new AbortController(); let n = 0; is('scheitert der Schritt dabei, ist es trotzdem ein Abbruch und kein Fehler', [await name(runTask([async () => { n++; both.abort(); throw Error('Netz'); }], { ...now, signal: both.signal })), await name(runTask([async () => { throw Error('Netz'); }], { ...now, retries: 0, signal: new AbortController().signal })), n], ['AbortError', 'Netz', 1]);
  const wait = new AbortController(), listeners = new Set(), { signal } = wait, add = signal.addEventListener, remove = signal.removeEventListener; signal.addEventListener = function (t, f) { listeners.add(f); add.call(this, t, f); }; signal.removeEventListener = function (t, f) { if (t === 'abort') listeners.delete(f); remove.call(this, t, f); }; n = 0;
  let waits = 0; const run = name(runTask([async () => { n++; throw Error('Netz'); }], { signal, pause: t => { waits++; return t ? new Promise(() => {}) : Promise.resolve(); } })); await soon(); is('nach der ersten Pause hängt nichts mehr am Signal', [waits, listeners.size], [2, 1]); wait.abort(); is('auch das Warten endet sofort', [await run, n], ['AbortError', 2]);
  is('scheitert das Warten selbst, kommt das an', await name(runTask([async () => { throw Error('Netz'); }], { signal: new AbortController().signal, pause: async () => { throw Error('Pause'); } })), 'Pause');
});

// ---- Fehlerprotokoll, letzte Schritte, Backup der Notansicht (16.2 und 16.7). GEHEIM steht überall dort, wo ein Inhalt hineingeraten könnte
const mix = (files, n) => vm.runInThisContext(`(() => { ${files.map(f => f.startsWith('../') ? beside(f) : read(f)).join('\n')}\nreturn ${n}; })()`);   // aus der Grundlage kommt das Original, auch bei tools/mutation.mjs
const info = load(['errorinfo.js'], '{ errorType, errorPlaces, isHarmless, journalKey, journalEntry, fileName }'), SCRIPTS = ['https://x.at/app/?suche=GEHEIM#GEHEIM', 'https://x.at/app/ui.js?v=1', '', 'https://x.at/app/app.js'];
const fake = (name, message, stack) => ({ name, message, stack }), placesOf = (stack, message = '', event) => info.errorPlaces(fake('Error', message, stack), { event, scripts: SCRIPTS });
await part('Fehler: Art', 'errorinfo.js', () => {
  is('bekannte Arten', ['TypeError', 'DescriptionError', 'QuotaExceededError', 'VersionError'].map(name => info.errorType({ name })), ['TypeError', 'DescriptionError', 'QuotaExceededError', 'VersionError']);
  is('alles andere ist ein Error', [{ name: 'GEHEIM' }, { name: 7 }, {}, null, undefined, 'GEHEIM', { get name() { throw Error('GEHEIM'); } }].map(info.errorType), Array(7).fill('Error'));
  is('jede Art aus den Anschlüssen ist bekannt', mix(['../base/errors.js'], 'ERROR_NAMES').map(name => info.errorType({ name })), mix(['../base/errors.js'], 'ERROR_NAMES'));
  for (const name of ['Error', 'RangeError', 'ReferenceError', 'SyntaxError', 'URIError', 'EvalError', 'AggregateError', 'UnknownError', 'InvalidStateError', 'DataError', 'DataCloneError', 'ConstraintError', 'TransactionInactiveError', 'ReadOnlyError', 'NotFoundError', 'NotSupportedError', 'SecurityError', 'OperationError', 'InvalidAccessError']) is('Art bleibt', info.errorType({ name }), name);
  is('harmlos', [{ type: 'error', lineno: 0 }, { type: 'error', error: null, lineno: 0 }, { type: 'error', error: null, lineno: 3 }, { type: 'error', error: Error(), lineno: 0 }, { type: 'error', error: 0, lineno: 0 }, { type: 'unhandledrejection' }].map(info.isHarmless), [true, true, false, false, false, false]);
});
await part('Fehler: Stelle', 'errorinfo.js', () => {
  is('Chrome', placesOf('TypeError: GEHEIM\n    at run (https://x.at/app/app.js:12:3)\n    at async https://x.at/app/ui.js?v=1:400:77\n    at new A (https://x.at/app/?suche=GEHEIM:9:1)\n    at b (https://x.at/app/app.js:1:1)', 'GEHEIM'), ['app.js:12:3', 'ui.js:400:77', 'index.html:9:1']);
  is('Safari', placesOf('run@https://x.at/app/app.js:12:3\nglobal code@https://x.at/app/app.js:40:5'), ['app.js:12:3', 'app.js:40:5']);
  is('ohne Namen der Funktion, gleich am Anfang der Zeile', placesOf('https://x.at/app/app.js:12:34'), ['app.js:12:34']);
  is('fremde Datei, eval, Blob und Adresse mit Inhalt kommen nicht vor', placesOf('a@https://x.at/app/GEHEIM.js:1:1\nb@blob:https://x.at/GEHEIM:1:1\n    at eval (eval at c (https://x.at/app/app.js:1:1), <anonymous>:1:1)\nd@https://x.at/app/ui.js/GEHEIM:3:4'), []);
  is('eine Meldung, die wie eine Stelle aussieht', placesOf('Error: https://x.at/app/app.js:1:1\n  (https://x.at/app/ui.js:664:1)\n    at https://x.at/app/app.js:2:2', 'https://x.at/app/app.js:1:1\n  (https://x.at/app/ui.js:664:1)'), ['app.js:2:2']);
  is('eine lange Zahl ist keine Zeile', placesOf('a@https://x.at/app/app.js:66412345678:1\nb@https://x.at/app/app.js:1:66412345678\nc@https://x.at/app/app.js:1:1 GEHEIM'), []);
  const event = { filename: 'https://x.at/app/ui.js?v=1', lineno: 7, colno: 2 };
  is('kennt der Fehler keine, nennt sie das Ereignis', [placesOf('SyntaxError: GEHEIM', 'GEHEIM', event), placesOf('a@https://x.at/app/app.js:1:1', '', event), placesOf('', '', { ...event, filename: 'https://x.at/GEHEIM.js' }), placesOf('', '', { filename: '' })], [['ui.js:7:2'], ['app.js:1:1'], [], []]);
  is('kein Fehler, sondern etwas anderes', [null, undefined, 'GEHEIM', 7, {}, { get stack() { throw Error(); } }].map(e => info.errorPlaces(e, { scripts: SCRIPTS })), Array(6).fill([]));
  is('Dateiname', ['https://x.at/a/b.js?c/d#e', 'https://x.at/a/#x/y', 'https://x.at/a/'].map(info.fileName), ['b.js', 'index.html', 'index.html']);
  is('ohne Angaben gelten die Skripte der Seite', vm.runInNewContext(`${read('errorinfo.js')}; JSON.stringify(errorPlaces({ stack: 'a@https://x.at/l.html:1:2\\nb@https://x.at/s.js:3:4\\nc@https://x.at/t.js:3:4' }))`, { location: { href: 'https://x.at/l.html?q' }, document: { scripts: [{ src: '' }, { src: 'https://x.at/s.js' }] } }), '["l.html:1:2","s.js:3:4"]');
});
await part('Fehler: gespeicherter Eintrag', 'errorinfo.js', () => {
  const entry = { n: 3, at: '2027-01-01T10:00:00.000Z', version: '1.2.3', bean: 'trip.unpack', type: 'TypeError', where: ['app.js:1:2'], count: 2, steps: ['1.0 s open trip', '12.5 s ready'] }, of = more => info.journalEntry(JSON.stringify({ ...entry, ...more }));
  is('bleibt', of({}), entry); is('Schlüssel', info.journalKey('packliste'), 'packliste.journal.');
  is('unlesbar', ['', '{', 'null', '7', '[]', '{}', null, JSON.stringify({ ...entry, n: 'x' }), JSON.stringify({ ...entry, n: 1.5 }), JSON.stringify({ ...entry, at: 'GEHEIM' }), JSON.stringify({ ...entry, at: undefined })].map(info.journalEntry), Array(11).fill(null));
  is('was nicht passt, bleibt weg', of({ version: 'GEHEIM 1.2.3', bean: 'GE HEIM', type: 'GEHEIM', where: ['GEHEIM', 'x app.js:1:2', 'app.js:1:2 GEHEIM', 'app.js:12345678:1', 'app.js:1:12345678', 7, ['app.js:1:2']], count: -1, steps: ['GEHEIM', '1.0 s open trip GEHEIM', ' 1.0 s open', '1.0 s open trip '], title: 'GEHEIM' }), { ...entry, version: '', bean: '', type: 'Error', where: [], count: 1, steps: [] });
  is('andere Arten von Angaben', of({ version: null, bean: null, where: 'GEHEIM', count: 1.5, steps: { a: 1 } }), { ...entry, version: '', bean: '', where: [], count: 1, steps: [] }); is('Versionen', ['10.20.30', '1.2.3-GEHEIM', 'GEHEIM1.2.3', '1.2'].map(version => of({ version }).version), ['10.20.30', '', '', '']); is('mehrstellige Stellen', of({ where: ['ui.js:4711:128'] }).where, ['ui.js:4711:128']); is('noch nie gezählt', of({ count: 0 }).count, 1); is('ohne Zahl', of({ count: undefined }).count, 1);
  is('zu lang', [of({ bean: 'a'.repeat(80) }).bean.length, of({ bean: 'a'.repeat(81) }).bean], [80, '']); is('höchstens drei Stellen und 20 Schritte, die letzten', [of({ where: [1, 2, 3, 4].map(n => `a.js:${n}:1`) }).where, of({ steps: Array.from({ length: 25 }, (_, i) => `${i}.0 s run`) }).steps.length, of({ steps: Array.from({ length: 25 }, (_, i) => `${i}.0 s run`) }).steps[0]], [['a.js:2:1', 'a.js:3:1', 'a.js:4:1'], 20, '5.0 s run']);
  is('der Zeitpunkt wird neu geschrieben', of({ at: 'Fri, 01 Jan 2027 10:00:00 GMT (GEHEIM)' }).at, '2027-01-01T10:00:00.000Z');
});

await part('Letzte Schritte', 'trail.js', () => {
  let t = 0; const createTrail = load(['trail.js'], 'createTrail'), trail = createTrail({ names: new Set(['open', 'trip', 'close', '']), elapsed: () => t, limit: 3 });
  trail.add('open', 'trip'); t = 12345; trail.add('close'); is('Zeit, was und woran', trail.read(), ['0.0 s open trip', '12.3 s close']);
  const no = 'trail: Schritt mit unbekanntem Namen'; fails('ein Inhalt wird abgelehnt und auch nicht genannt', () => trail.add('open', 'GEHEIM'), no); fails('auch als Schritt', () => trail.add('GEHEIM'), no); fails('und was kein Text ist', () => trail.add('open', null), no); is('nichts davon steht da', trail.read().length, 2);
  trail.add('open'); trail.add('close', 'trip'); is('die ältesten fallen weg', trail.read(), ['12.3 s close', '12.3 s open', '12.3 s close trip']); trail.read().push('x'); is('read gibt eine Kopie', trail.read().length, 3);
  const many = createTrail({ names: new Set(['run']) }); for (let i = 0; i < 30; i++) many.add('run'); is('ohne Angaben 20, Zeit seit dem Laden', [many.read().length, /^\d+\.\d s run$/.test(many.read()[0])], [20, true]);
});

const NOON = new Date(2027, 0, 5, 12).getTime();
function journalOf({ storage = memoryPort(), ...more } = {}) {
  const clock = { now: NOON }, createJournal = load(['errorinfo.js', 'journal.js'], 'createJournal');
  const open = extra => createJournal({ storage, app: 'packliste', version: '1.0.0', names: new Set(['data', 'trip.unpack']), steps: () => ['1.0 s open trip'], now: () => clock.now, places: e => [`app.js:${e?.line ?? 1}:1`], ...more, ...extra });
  return { storage, clock, open, journal: open(), keys: () => storage.keysNow('packliste.journal.') };
}
const oops = (line, name = 'TypeError') => Object.assign(new Error('GEHEIM'), { name, line, stack: 'GEHEIM' });
await part('Fehlerprotokoll: Eintrag', 'journal.js', () => {
  const { journal, storage, keys } = journalOf(); journal.add(oops(1), { bean: 'data' }); journal.add(oops(2, 'GEHEIM'), { bean: 'GEHEIM' }); journal.add(oops(3));
  const entry = (line, more) => ({ at: new Date(NOON).toISOString(), version: '1.0.0', bean: '', type: 'TypeError', where: [`app.js:${line}:1`], count: 1, steps: ['1.0 s open trip'], ...more });
  is('was darin steht, der älteste zuerst', journal.read(), [entry(1, { bean: 'data' }), entry(2, { type: 'Error' }), entry(3)]); is('kein Inhalt', keys().map(k => storage.readNow(k)).join().includes('GEHEIM'), false); is('Zahl der Fehler', journal.count, 3);
  for (const odd of [null, undefined, 'GEHEIM', 7]) journal.add(odd); is('auch was kein Fehler ist', [journal.read().length, journal.count], [6, 7]);
  const bare = memoryPort(), plain = mix(['errorinfo.js', 'journal.js'], 'createJournal')({ storage: bare, app: 'packliste', places: (e, { event }) => [event.place] }); plain.add(oops(1), { bean: 'data', event: { place: 'a.js:1:1' } }); is('ohne Angaben bleiben Version, Bean und Schritte leer, die Stelle darf das Ereignis nennen', plain.read().map(({ version, bean, steps, where }) => [version, bean, steps, where]), [['', '', [], ['a.js:1:1']]]);
  const same = oops(9), before = journal.count; journal.add(same, { bean: 'data' }); journal.add(same); is('derselbe Fehler zählt einmal', journal.count - before, 1);
});
await part('Fehlerprotokoll: stört nie', 'journal.js', () => {
  const { journal, storage, keys } = journalOf(), { device } = storage; journal.add(oops(1)); journal.add(oops(2));
  device.full = true; journal.add(oops(3)); is('voll: nichts wirft, und der Fehler ist hier bekannt', journal.read().map(e => e.where[0]), ['app.js:2:1', 'app.js:3:1'].slice(0)); device.full = false;
  device.locked = true; journal.add(oops(4)); is('gesperrt', [journal.read().at(-1).where, typeof journal.count], [['app.js:4:1'], 'number']); device.locked = false;
  storage.writeNow('packliste.journal.x', '{kaputt'); storage.writeNow('packliste.journal.y', '{"title":"GEHEIM"}'); is('unlesbar: der Rest bleibt', journal.read().length, 3); journal.add(oops(5)); is('und das nächste Eintragen räumt es weg', [journal.read().length, keys().filter(k => /[xy]$/.test(k))], [4, []]);
  for (const bad of [{ steps: () => { throw oops(1); } }, { places: () => { throw oops(1); } }, { now: () => NaN }, { storage: {} }, { names: null }]) { const { journal } = journalOf(bad); journal.add(oops(6), { bean: 'data' }); is(`scheitert ${Object.keys(bad)}`, [Array.isArray(journal.read()), journal.count >= 0], [true, true]); }
  const { journal: other } = journalOf({ steps: () => { throw oops(1); } }); other.add(oops(1)); is('ohne Schritte steht der Fehler trotzdem da', other.read().map(e => [e.where, e.steps]), [[['app.js:1:1'], []]]); const { journal: placeless } = journalOf({ places: () => { throw oops(1); } }); placeless.add(oops(1)); is('ohne Stelle auch', placeless.read().map(e => e.where), [[]]);
});
await part('Fehlerprotokoll: voller Speicher', 'journal.js', () => {
  const inner = memoryPort(), texts = () => inner.keysNow('').length, storage = { ...inner, writeNow: (k, t) => { if (texts() >= 3 && inner.readNow(k) === null) throw new DOMException('', 'QuotaExceededError'); inner.writeNow(k, t); } }; inner.writeNow('packliste.daten', 'bleibt');
  const { journal, open } = journalOf({ storage }); for (const n of [1, 2, 3]) journal.add(oops(n)); is('der älteste Eintrag macht Platz, sonst nichts', [open().read().map(e => e.where[0]), inner.readNow('packliste.daten')], [['app.js:2:1', 'app.js:3:1'], 'bleibt']);
});
await part('Fehlerprotokoll: höchstens 50, zwei Fenster, falsche Uhr', 'journal.js', () => {
  const { journal, open, keys, clock, storage } = journalOf(); for (let i = 1; i <= 60; i++) journal.add(oops(i)); is('die ältesten fallen weg', [journal.read().length, keys().length, journal.read()[0].where, journal.read().at(-1).where], [50, 50, ['app.js:11:1'], ['app.js:60:1']]);
  is('mehr da, als gezeigt wird', open({ limit: 2 }).read().map(e => e.where[0]), ['app.js:59:1', 'app.js:60:1']);
  { const { storage, journal } = journalOf(); for (const [key, n] of [['c', 3], ['b', 1], ['a', 1], ['d', 2], ['x', 5], ['y', 5]]) storage.writeNow(`packliste.journal.${key}`, JSON.stringify({ n, at: '2027-01-01T10:00:00.000Z', bean: key })); is('sortiert nach Nummer, bei gleicher nach Schlüssel', journal.read().map(e => e.bean).join(''), 'abdcxy'); }
  clock.now -= 400 * DAY; journal.add(oops(61)); is('geht die Uhr zurück, bleibt der neue trotzdem', journal.read().at(-1).where, ['app.js:61:1']);
  storage.writeNow('packliste-test.journal.a', 'fremd'); storage.writeNow('packliste.journalx', 'auch'); const [a, b] = [open({ limit: 4 }), open({ limit: 4 })]; a.add(oops(71)); b.add(oops(72)); a.add(oops(73)); b.add(oops(74)); a.add(oops(75));
  is('zwei Fenster abwechselnd: nichts geht verloren', [a, b, open({ limit: 4 })].map(j => j.read().map(e => e.where[0]).join()), Array(3).fill('app.js:72:1,app.js:73:1,app.js:74:1,app.js:75:1')); is('andere Apps bleiben unberührt', [storage.readNow('packliste-test.journal.a'), storage.readNow('packliste.journalx')], ['fremd', 'auch']);
  // Beide lesen, bevor eines schreibt
  const race = journalOf(); let once = true; const first = race.open({ steps: () => { if (once) { once = false; race.open().add(oops(2)); } return []; } }); first.add(oops(1)); is('genau zugleich: beide stehen da', race.journal.read().map(e => e.where[0]).sort(), ['app.js:1:1', 'app.js:2:1']);
});
await part('Fehlerprotokoll: gleiche Fehler', 'journal.js', () => {
  const { journal, open, clock, keys, storage } = journalOf(); let told = 0; journal.on('repeat', () => { told++; }); const writes = []; const write = storage.writeNow; storage.writeNow = (k, t) => { writes.push(k); write(k, t); };
  journal.add(oops(1)); journal.add(oops(1)); is('zweimal: noch kein Hinweis', told, 0); journal.add(oops(2)); journal.add(oops(1), { bean: 'data' }); journal.add(oops(1, 'RangeError')); is('andere Stelle, Bean oder Art zählt nicht dazu', told, 0);
  journal.add(oops(1)); is('der dritte', told, 1); is('jeder mit seinen Schritten', journal.read().filter(e => e.where[0] === 'app.js:1:1' && !e.bean && e.type === 'TypeError').map(e => e.steps.length), [1, 1, 1]);
  writes.length = 0; for (let i = 0; i < 1000; i++) journal.add(oops(1)); is('danach zählt nur noch der letzte, geschrieben wird selten', [told, journal.read().length, journal.read().at(-1).count, journal.count, writes.length, new Set(writes).size], [1, 6, 1001, 1006, 9, 1]); is('das steht auch im Speicher', open().read().at(-1).count, 512);
  const other = open(); other.on('repeat', () => { told += 10; }); other.add(oops(1)); is('ein anderes Fenster schreibt einen eigenen und weist nicht noch einmal darauf hin', [told, keys().length], [1, 7]); other.add(oops(1)); is('danach zählt es dort weiter', [keys().length, other.read().at(-1).count], [7, 2]);
  clock.now = new Date(2027, 0, 6, 0, 1).getTime(); for (const n of [1, 2, 3]) journal.add(oops(1)); is('an einem neuen Tag wieder einmal', [told, journal.read().length], [2, 10]);
  const off = journal.on('repeat', () => { told = 99; }); journal.on('repeat', () => { throw oops(1); }); off(); for (let i = 0; i < 3; i++) journal.add(oops(8)); is('abgemeldet, und wer hier scheitert, stört nicht', told, 3); is('unbekanntes Ereignis', typeof journal.on('x', () => { told = 99; }), 'function'); for (let i = 0; i < 3; i++) journal.add(oops(7)); is('es geschieht nichts', told, 4);
  const next = journalOf(); next.journal.add(oops(1)); next.journal.add(oops(1)); let later = 0; const fresh = next.open({ version: '1.0.1' }); fresh.on('repeat', () => later++); fresh.add(oops(1)); is('eine neue Version beginnt von vorn', later, 0); const again = next.open(); again.on('repeat', () => later++); again.add(oops(1)); is('nach einem Neustart zählt es weiter', later, 1);
});

// Die Datei der Notansicht, und ob die Bean backup sie so versteht, wie es gespeichert war
const rescueParts = ['../base/merge.js', 'errorinfo.js', 'rescuefile.js'], rescueFile = a => mix(rescueParts, 'rescueFile')({ app: 'packliste', now: 1000, device: 'iPhone', ...a }), rec = (values, t = 1) => ({ values, at: Object.fromEntries(Object.keys(values).map(k => [k, t])) });
const fromFile = (file, list = 'entries') => mix(['../base/merge.js', 'suggest.js', 'entry.js', 'data.js', 'backupfile.js'], 'fromBackup')(JSON.parse(JSON.stringify(file)), { list });
await part('Notansicht: Datenbank', 'rescuefile.js', () => {
  const entries = { a: rec({ title: 'A', 'items/i/': true, 'items/i/#': 1, 'items/i/title': 'Hut', '#on': 'iPhone' }), b: { values: { title: 'B' }, at: { title: 1, note: 7 } }, c: { values: { title: 'C', '#deleted': { at: 5, on: 'iPad' } }, at: { title: 1, '#deleted': 5 } }, d: rec({ id: 'x', metaAt: 1, changedAt: 2, changedOn: 3, items: 4, itemsAt: 5, '/a': 6 }),
    '#settings': rec({ 'recentlydeleted.days': 20 }, 4), '#expired': rec({ g: true }, 9), '#neu': rec({ x: 1 }) }, deleted = { f: 8, g: 9, a: 0.5 };
  const { file, any, partial } = rescueFile({ database: { entries, deleted, info: { format: 3 } } });
  is('Kopf', [file.app, file.format, file.savedAt, file.savedOn, any, partial, 'unreadable' in file], ['packliste', 3, 1000, 'iPhone', true, false, false]); is('endgültig gelöscht und abgelaufen', file.deleted, [{ id: 'f', at: 8, purged: true }, { id: 'g', at: 9 }]);
  const read = fromFile(file); is('die Bean versteht alles so, wie es war', read.entries, { ...entries, '#expired': { values: { g: true }, at: { g: 9 } } }); is('auch Gelöschtes', read.deleted, { f: 8, g: 9 });
  is('ohne Einstellungen und Unbekanntes fehlen die Teile ganz', Object.keys(rescueFile({ database: { entries: { a: entries.a }, deleted: {}, info: {} } }).file), ['app', 'format', 'entries', 'recentlyDeleted', 'deleted', 'savedAt', 'savedOn']);
  is('ohne Angabe ist es Format 1', rescueFile({ database: { entries: { a: entries.a }, deleted: {}, info: {} } }).file.format, 1); is('leer, aber Format bekannt', rescueFile({ database: { entries: {}, deleted: {}, info: { format: 4 } } }).file.format, 4);
  const none = { entries: {}, deleted: {}, info: {} }; is('wann etwas zu sichern ist', [{}, { entries: { a: entries.a } }, { entries: { c: entries.c } }, { entries: { '#settings': entries['#settings'] } }, { entries: { '#settings': { values: {}, at: { x: 1 } } } }, { entries: { '#expired': entries['#expired'] } }, { entries: { '#neu': entries['#neu'] } }, { deleted: { f: 1 } }].map(d => rescueFile({ database: { ...none, ...d } }).any), [false, true, true, true, false, false, true, false]);
  const odd = rescueFile({ database: { entries: { a: entries.a, k: { alt: 'Rom' }, l: null, m: { values: {}, at: { x: 'y' } } }, deleted: { n: 'x', o: 0 }, info: {} } }); is('Unlesbares hält den Rest nicht auf, steht daneben und wird gesagt', [odd.file.entries.length, odd.file.unreadable.map(u => u.id), odd.file.unreadable[0].value, odd.partial, odd.file.deleted], [1, ['n', 'o', 'k', 'l', 'm'], undefined, true, []].map((x, i) => i === 2 ? 'x' : x));
  const ring = {}; ring.me = ring; const big = rescueFile({ database: { ...none, entries: { a: entries.a, x: { values: { n: 1n }, at: { n: 1 } }, y: ring, z: undefined } } }); is('was in keine Datei passt, wird nur genannt', [big.file.entries.length, big.file.unreadable, big.partial], [1, [{ id: 'x' }, { id: 'y' }, { id: 'z' }], true]);
  is('ein Teil fehlte schon beim Lesen: Das sagt auch die Datei', [rescueFile({ database: { ...none, entries: { a: entries.a } }, missing: true })].map(r => [r.partial, r.file.unreadable]), [[true, []]]); is('andere Liste', [rescueFile({ list: 'trips', database: { ...none, entries: { a: entries.a } } }).file].map(f => ['entries' in f, f.trips.length]), [[false, 1]]); is('unbrauchbares Format', ['x', 0, -1, 1.5, null].map(format => rescueFile({ database: { ...none, info: { format } } }).file.format), [1, 1, 1, 1, 1]); is('ein Zeitpunkt ist keiner', rescueFile({ database: { ...none, entries: { a: { values: {}, at: { x: 1, y: 'z' } } } } }).file.entries, []); is('# nur vorn', rescueFile({ database: { ...none, entries: { 'a#': rec({ t: 1 }) } } }).file.entries.length, 1);
});
await part('Notansicht: Notizen', 'rescuefile.js', () => {
  const pending = (n, changes, f = 2) => ({ [`packliste.pending.${f}.${n}`]: JSON.stringify(changes) }), database = { entries: { a: { values: { title: 'alt', note: 'neuer' }, at: { title: 1, note: 9 } }, b: rec({ title: 'B' }) }, deleted: { z: 3 }, info: { format: 2, outdated: ['packliste.pending.2.weg'] } }, of = (texts, more) => rescueFile({ database, texts, ...more });
  const r = of({ ...pending(1, { a: { values: { title: 'Notiz', note: 'älter' }, at: { title: 5, note: 2 } }, n: rec({ title: 'Neu' }, 5) }), ...pending(2, { b: { deleted: 6 } }), ...pending(3, { z: rec({ title: 'Z' }, 4) }), ...pending('weg', { a: rec({ title: 'überholt' }, 99) }) });
  is('Feld für Feld das Neuere, jede Kennung einmal', r.file.entries.map(e => [e.id, e.title, e.note]), [['z', 'Z', undefined], ['a', 'Notiz', 'neuer'], ['n', 'Neu', undefined]]); is('in der Notiz gelöscht', [r.file.deleted, r.partial, r.file.format], [[{ id: 'b', at: 6, purged: true }], false, 2]);
  const both = { ...pending(1, { a: rec({ title: '1' }, 11) }), ...pending(2, { a: rec({ title: '2' }, 12) }), ...pending(3, { a: rec({ title: '3' }, 10) }) }; is('mehrere zu einem Eintrag, in jeder Reihenfolge', [both, Object.fromEntries(Object.entries(both).reverse())].map(t => of(t).file.entries[0].title), ['2', '2']);
  is('das ältere Format gilt', [of(pending(1, { a: rec({ title: 'x' }, 9) }, 1)).file.format, of(pending(1, { a: rec({ title: 'x' }, 9) }, 3)).file.format, of({ 'packliste.pending.alt': JSON.stringify({ a: rec({ title: 'x' }, 9) }) }).file.format, of(pending(1, { a: { deleted: 9 } }, 1)).file.format], [1, 2, 1, 2]);
  is('eine leere Datenbank ohne Format bestimmt nichts', rescueFile({ database: { entries: {}, deleted: {}, info: {} }, texts: pending(1, { a: rec({ t: 1 }) }, 12) }).file.format, 12); is('nur eine Zahl am Anfang ist ein Format', of({ 'packliste.pending.x3.y': JSON.stringify({ a: rec({ t: 1 }, 9) }) }).file.format, 1); is('gelöscht und geändert in einer Notiz', of(pending(1, { a: { deleted: 20 }, b: rec({ title: 'x' }, 9) }, 1)).file.format, 1);
  const mixed = JSON.stringify({ a: null, b: rec({ title: 'x' }, 9) }), half = of({ 'packliste.pending.2.m': mixed }); is('eine halb richtige Notiz gilt nicht', [half.file.entries.map(e => e.title), half.file.unreadable], [['alt', 'B'], [{ id: 'packliste.pending.2.m', value: mixed }]]);
  is('nur Notizen, keine Datenbank', [rescueFile({ database: null, texts: pending(1, { a: rec({ title: 'x' }) }, 3) })].map(r => [r.any, r.partial, r.file.format, r.file.entries[0].title]), [[true, false, 3, 'x']]);
  const broken = of({ 'packliste.pending.2.a': '{"a":', 'packliste.pending.2.b': '{"a":{"title":"x"}}', 'packliste.pending.2.c': 'x{}', 'packliste.pending.2.d': 'null', 'packliste.pending.2.e': '{"a":{"deleted":"x"}}', ...pending(1, { a: rec({ title: 'gut' }, 9) }) }); is('eine unlesbare hält die anderen nicht auf', [broken.file.entries[0].title, broken.file.unreadable.length, broken.file.unreadable[0], broken.partial], ['gut', 5, { id: 'packliste.pending.2.a', value: '{"a":' }, true]);
});
await part('Notansicht: Daten in localStorage', 'rescuefile.js', () => {
  const E1 = { id: 'a', title: 'A', metaAt: { title: 3 }, changedAt: 3 }, old = { trips: [E1, { id: 'b', title: 'B' }, { id: 'c', title: 'C' }, { id: 7, title: '7' }], recentlyDeleted: [{ id: 'd', item: { id: 'd', title: 'D' }, at: 2, on: 'iPad' }], deleted: [{ id: 'd', at: 2 }, { id: 'e', at: 1 }], settings: { smileys: ['🎒'] }, savedAt: 1, savedOn: 'x', extra: 1 }, texts = { 'packliste.data': JSON.stringify(old) };
  const r = rescueFile({ list: 'trips', database: null, texts }); is('nur dort: alles kommt mit, in der Form der Bean storage', [r.file, r.any, r.partial], [{ trips: old.trips, recentlyDeleted: old.recentlyDeleted, deleted: old.deleted, settings: old.settings, extra: 1, app: 'packliste', format: 1, savedAt: 1000, savedOn: 'iPhone' }, true, false]);
  const both = rescueFile({ list: 'trips', database: { entries: { a: rec({ title: 'neu' }, 9), '#settings': rec({ x: 1 }) }, deleted: { b: 5, 7: 5 }, info: {} }, texts }); is('mit Datenbank: nur was sie nicht kennt, und nichts Gelöschtes kommt zurück', [both.file.trips.map(e => [e.id, e.title]), both.file.deleted.map(d => d.id), both.file.settings], [[['a', 'neu'], ['c', 'C']], ['7', 'b', 'd', 'e'], { x: 1 }]);
  is('leere Zeilen stören nicht', rescueFile({ list: 'trips', database: null, texts: { 'packliste.data': JSON.stringify({ trips: [E1, null, E1, {}] }) } }).file.trips, [E1, null]);
  is('zweimal abgelegt: einmal in der Datei', rescueFile({ list: 'trips', database: null, texts: { ...texts, 'packliste.alt': texts['packliste.data'] } }).file.trips.length, 4);
  const quiet = rescueFile({ database: null, texts: { 'packliste.device': '{kaputt', 'packliste.journal.1': '{kaputt', 'packliste.journal': '[kaputt', 'packliste.style': 'soft', 'packliste.text': 'a[b', 'packliste.zahl': '7', 'packliste.leer': 'null', 'packliste.andere': '{"trips":[1]}' } }); is('Darstellung, Protokoll und einzelne Werte sind keine Daten', [quiet.any, quiet.partial, quiet.file.entries], [false, false, []]);
  is('nur ein Gerätewert', rescueFile({ database: null, texts: { 'packliste.daten': '{"entries":[],"settings":{"glas":true}}' } }).any, false); const broken = rescueFile({ database: null, texts: { 'packliste.data': '{"trips":[{"id":', 'packliste.liste': '[1,' } }); is('beschädigt: der Text bleibt erhalten', [broken.partial, broken.any, broken.file.unreadable], [true, false, [{ id: 'packliste.data', value: '{"trips":[{"id":' }, { id: 'packliste.liste', value: '[1,' }]]);
  is('nur in ‚Zuletzt gelöscht‘', rescueFile({ database: null, texts: { 'packliste.data': JSON.stringify({ entries: [], recentlyDeleted: old.recentlyDeleted, deleted: 'x' }) } }).any, true);
});

// Navigation: Adressen, Verlauf und Merken. Auch mit Kennungen, die jemand von außen mitgibt
const MODEL = { entry: 'trip', items: { entry: 'item' } }, nav = () => load(['address.js', 'history.js', 'place.js'], '{ viewOf, LIST_VIEW, isView, isSameView, parentView, addressOf, viewAt, levelsOf, createHistory, createPlace }'), V = (entry = null, item = null, deleted = false) => ({ entry, item, deleted });
await part('Adressen', 'address.js', () => {
  const { viewOf, addressOf, viewAt, isView, isSameView, parentView, LIST_VIEW } = nav(), at = a => { const v = viewAt(a, MODEL); return v && { ...v }; };
  const pairs = [['#/', V()], ['#/trip/k3f9', V('k3f9')], ['#/trip/k3f9/item/2', V('k3f9', '2')], ['#/deleted', V(null, null, true)], ['#/trip/a%2Fb%3Fc%23/item/%C3%A4%20%25', V('a/b?c#', 'ä %')], ['#/trip/__proto__/item/constructor', V('__proto__', 'constructor')]];
  is('hin und zurück', pairs.map(([a, v]) => [addressOf(v, MODEL), at(a)]), pairs); is('leer ist die Liste', ['', '#'].map(at), [V(), V()]);
  is('unbekannt oder kaputt', ['#/trip', '#/trip/', '#/trip//', '#/trip/a/', '#/trip/a/item', '#/trip/a/item/', '#/trip/a/item/b/', '#/trip/a/item/b/c', '#/trip/a/trip/b', '#/reise/a', '#/trip/%', '#/trip/%E0%A4%A', '#/trip/a/item/%', '#a', '#/deleted/', '#/deleted/a', 'x/trip/a', '#//trip/a', '/trip/a', '#/Trip/a', '#/ '].map(at).filter(Boolean), []);
  is('ohne Untereinträge', [viewAt('#/trip/a/item/b', { entry: 'trip' }), viewAt('#/trip/a/undefined/b', { entry: 'trip' }), { ...viewAt('#/trip/a', { entry: 'trip' }) }], [null, null, V('a')]); is('heißt der Eintrag deleted, bleibt beides getrennt', [viewAt('#/deleted/a', { entry: 'deleted' }), viewAt('#/deleted', { entry: 'deleted' })].map(v => ({ ...v })), [V('a'), V(null, null, true)]);
  is('Vorschau aus ‚Zuletzt gelöscht‘', addressOf(V('a', null, true), MODEL), '#/deleted'); is('halbe Zeichen haben keine Adresse', addressOf(V('\ud800'), MODEL), '#/'); is('sehr lang', at(`#/trip/${'x'.repeat(1e5)}`).entry.length, 1e5);
  is('Vorgaben, eingefroren', [{ ...viewOf() }, { ...viewOf({ entry: 'a' }) }, Object.isFrozen(viewOf()), LIST_VIEW.entry], [V(), V('a'), true, null]);
  is('dieselbe Ansicht', [[V('a'), V('a')], [V('a'), V('b')], [V('a', 'i'), V('a')], [V('a', null, true), V('a')]].map(([a, b]) => isSameView(a, b)), [true, false, false, false]);
  is('was eine Ansicht ist', [V(), V('a'), V('a', 'i'), V('a', null, true), V(null, null, true)].every(isView), true); is('was keine ist', [null, undefined, 7, {}, V(''), V('a', ''), V(7), V(undefined, 'x'), V(null, 'i'), V('a', 'i', true), { ...V('a'), deleted: 1 }, { entry: 'a', deleted: false }].filter(isView), []);
  is('eine Ebene hinauf', [V('a', 'i'), V('a'), V('a', null, true), V(null, null, true), V()].map(v => { const up = parentView(v); return up && { ...up }; }), [V('a'), V(), V(null, null, true), V(), null]);
});
await part('Verlauf: was worunter liegt', 'address.js', () => {
  const { levelsOf } = nav(), of = (view, narrow, current = 'a') => levelsOf(view, { narrow, current }).map(v => ({ ...v })), BIN = V(null, null, true);
  is('schmal', [of(V(), true), of(V('a'), true), of(V('a', 'i'), true), of(BIN, true), of(V('x', null, true), true)], [[V()], [V(), V('a')], [V(), V('a'), V('a', 'i')], [V(), BIN], [V(), BIN, V('x', null, true)]]);
  is('breit', [of(V(), false, null), of(V('a'), false), of(V('a', 'i'), false), of(BIN, false), of(V('x', null, true), false), of(BIN, false, null)], [[V()], [V('a')], [V('a'), V('a', 'i')], [V('a'), BIN], [V('a'), V('x', null, true)], [V(), BIN]]);
});
// Ein Browserverlauf zum Nachspielen. press(by) ist die Zurück- oder Vor-Taste, link(hash) ein Link in der Seite. places: [Adresse, Angaben], at: wo man steht, log: was die App getan hat
const browser = (places = [['#davor', { fremd: 1 }], ['', null]]) => {
  const w = { places: places.map(p => [...p]), at: places.length - 1, log: [], limit: false, stuck: false, listeners: new Set() }, tell = () => { for (const fn of [...w.listeners]) fn(); };
  const travel = by => setTimeout(() => { const to = w.at + by; if (w.stuck || to < 0 || to >= w.places.length) return; w.at = to; tell(); });
  const write = (name, run) => (state, title, hash) => { if (w.limit) throw new DOMException('zu oft', 'SecurityError'); w.log.push(`${name} ${hash}${title}`); run([hash, structuredClone(state)]); };
  w.page = { location: { get hash() { return w.places[w.at][0]; } }, addEventListener: (name, fn) => { if (name === 'popstate') w.listeners.add(fn); }, removeEventListener: (name, fn) => { if (name === 'popstate') w.listeners.delete(fn); },
    history: { get state() { return w.places[w.at][1]; }, go: by => { w.log.push(`go ${by}`); travel(by); }, pushState: write('push', p => { w.places.splice(++w.at, Infinity, p); }), replaceState: write('replace', p => { w.places[w.at] = p; }) } };
  w.press = by => { travel(by); return new Promise(ok => setTimeout(ok, 5)); }; w.link = hash => { w.places.splice(++w.at, Infinity, [hash, null]); tell(); }; w.now = () => [w.places.map(p => p[0]).join(' '), w.at]; return w;
};
const LIST = V(), A = V('a'), AI = V('a', 'i'), BB = V('b'), historyOf = (w, more) => { const moves = [], h = nav().createHistory({ app: 'packliste', model: MODEL, page: w.page, wait: 30, onMove: v => moves.push(v && { ...v }), ...more }); return { h, moves }; };
await part('Verlauf angleichen', 'history.js', async () => {
  const w = browser(), { h, moves } = historyOf(w); is('ein Link', h.isOwn, false);
  await h.write([LIST]); is('der Platz vom Laden wird ersetzt', [w.now(), w.log], [['#davor #/', 1], ['replace #/']]); await h.write([LIST, A, AI]); is('hinein', w.now(), ['#davor #/ #/trip/a #/trip/a/item/i', 3]); w.log.length = 0; await h.write([LIST, A, AI]); is('dasselbe noch einmal: nichts', w.log, []);
  await h.write([LIST, A]); await new Promise(ok => setTimeout(ok, 40)); is('hinauf geht er zurück', [w.log, w.now()], [['go -1'], ['#davor #/ #/trip/a #/trip/a/item/i', 2]]); w.log.length = 0; await h.write([LIST, BB]); is('daneben: ersetzt', [w.log, w.now()], [['replace #/trip/b'], ['#davor #/ #/trip/b #/trip/a/item/i', 2]]);
  await h.write([LIST, A, AI]); w.log.length = 0; await h.write([A]); is('breit: der Eintrag ist die unterste Ebene', [w.log, w.now()[1]], [['go -2', 'replace #/trip/a'], 1]); w.log.length = 0; await h.write([LIST, A]); is('und schmal kommt die Liste darunter', w.log, ['replace #/', 'push #/trip/a']);
  await h.write([LIST, A, AI]); w.log.length = 0; await h.write([LIST, BB, V('b', 'i')]); is('anderer Eintrag mit Fenster', [w.log, w.now()], [['go -1', 'replace #/trip/b', 'push #/trip/b/item/i'], ['#davor #/ #/trip/b #/trip/b/item/i', 3]]); w.log.length = 0; await h.write([LIST]); is('ganz zurück, aber nie weiter als bis zum eigenen ersten Platz', [w.log, w.now()[1]], [['go -2'], 1]); is('das alles war nicht der Benutzer', moves, []);
  await h.write([LIST, A, AI]); await h.write([LIST, V(null, null, true)]); is('von einem Fenster zu einem Nachbarn darunter', w.now()[0], '#davor #/ #/deleted #/trip/a/item/i');
});
await part('Verlauf: der Benutzer geht selbst', 'history.js', async () => {
  const w = browser(), { h, moves } = historyOf(w); await h.write([LIST, A, AI]); await w.press(-1); is('Zurück', moves.splice(0), [A]); await h.write([LIST, A]); is('zugestimmt: nichts mehr zu tun', w.now()[1], 2); await w.press(1); is('Vor', moves.splice(0), [AI]); await h.write([LIST, A, AI]);
  await w.press(-2); is('zwei auf einmal', moves.splice(0), [LIST]); await h.write([LIST, A, AI]); is('abgelehnt: alles wieder da', w.now(), ['#davor #/ #/trip/a #/trip/a/item/i', 3]);
  w.link('#/trip/b'); is('ein Link in der Seite', moves.splice(0), [BB]); w.log.length = 0; await h.write([LIST, BB]); is('er bleibt nicht als eigene Ebene', [w.log, w.now()], [['go -2', 'replace #/trip/b'], ['#davor #/ #/trip/b #/trip/a/item/i #/trip/b', 2]]); w.link('#/quatsch'); is('ein kaputter', moves.splice(0), [null]); await h.write([LIST, BB]); is('abgelehnt', w.now()[1], 2);
  w.places.splice(w.at + 1, Infinity, ['#/trip/c', { appdesign: { app: 'packliste-test', levels: [V('c')] } }]); await w.press(1); is('der Platz einer anderen App ist nur eine Adresse', moves.splice(0), [V('c')]); h.stop(); await w.press(-1); is('beendet hört er nichts mehr', [moves, w.listeners.size], [[], 0]);
});
await part('Verlauf: was beim Laden da ist', 'history.js', async () => {
  const mine = (levels, app = 'packliste') => [['#davor', null], ['#/', { appdesign: { app, levels: levels.slice(0, 1) } }], ['#/trip/a', { appdesign: { app, levels } }]], w = browser(mine([LIST, A])), { h } = historyOf(w); is('stehengeblieben', h.isOwn, true); await h.write([LIST]); is('kein zweiter Platz für die Liste', [w.log, w.now()[1]], [['go -1'], 1]);
  is('Angaben, die nicht stimmen, gelten nicht', [mine([LIST, A], 'packliste-test'), mine([LIST, { entry: 7, item: null, deleted: false }]), mine([]), mine([LIST, null]), [['#/', { appdesign: null }]], [['#/', { appdesign: { app: 'packliste', levels: 'x' } }]], [['#/', { appdesign: { app: 'packliste' } }]], [['#/', null]]].map(p => historyOf(browser(p)).h.isOwn), Array(8).fill(false));
  const s = browser(), one = historyOf(s, { single: true }); await one.h.write([LIST, A, AI]); await one.h.write([LIST]); is('ein einziger Platz', [s.log, s.now()], [['replace #/trip/a/item/i', 'replace #/'], ['#davor #/', 1]]);
});
await part('Verlauf: schnell und gestört', 'history.js', async () => {
  const w = browser(), { h, moves } = historyOf(w); h.write([LIST, A, AI]); is('hinein geht sofort', w.now()[1], 3); h.write([LIST]); const end = h.write([LIST, BB]); h.write([LIST, A]); await end; is('es gilt das Letzte', [w.now()[0], w.places[2][1].appdesign.levels.map(v => v.entry), w.at], ['#davor #/ #/trip/a', [null, 'a'], 2]); is('nichts davon hält er für den Benutzer', moves, []);
  h.write([LIST]); h.write([LIST, BB]); await new Promise(ok => setTimeout(ok, 20)); is('hinauf und gleich wieder hinein', w.now(), ['#davor #/ #/trip/b', 2]);
  w.stuck = true; const began = Date.now(); await h.write([LIST]); is('geht der Browser nicht zurück, gilt dieser Platz', [w.log.at(-1), Date.now() - began >= 25], ['replace #/', true]); w.stuck = false; await h.write([LIST, A]); is('danach geht es weiter', w.now()[0].endsWith('#/ #/trip/a'), true); await new Promise(ok => setTimeout(ok, 40)); is('und der Zeitgeber ist weg', w.log.at(-1), 'push #/trip/a');
  w.limit = true; await h.write([LIST, A, AI]); await h.write([LIST, BB]); is('lässt er es nicht zu, bleibt die Adresse stehen', w.now()[0].endsWith('#/ #/trip/a'), true); w.limit = false; await h.write([LIST, BB, V('b', 'i')]); is('der nächste Wechsel holt es nach', w.now()[0].endsWith('#/ #/trip/b #/trip/b/item/i'), true);
});
await part('Ansicht und Stelle merken', 'place.js', () => {
  const { createPlace } = nav(), port = memoryPort(), clock = { now: 1e12 }, of = app => createPlace({ app, storage: port, now: () => clock.now }), p = of('packliste'), other = of('packliste-test');
  is('nichts gemerkt', p.take(), null); p.note({ view: A, current: 'a', side: { y: 7 } }); is('eine andere App findet es nicht', other.take(), null); is('dieselben Angaben, genau einmal', [p.take(), p.take()], [{ view: A, current: 'a', side: { y: 7 }, at: 1e12 }, null]);
  is('nur eine Minute, und nie aus der Zukunft', [60000, 60001, -1, 0].map(ms => { p.note({ view: A }); clock.now += ms; const r = p.take(); clock.now -= ms; return Boolean(r); }), [true, false, false, true]); p.note({ view: A }); clock.now += 60001; p.take(); clock.now -= 60001; is('auch Abgelaufenes ist danach weg', p.take(), null);
  for (const text of ['{', 'null', '7', '{"at":1000000000000}', '{"at":1000000000000,"view":{"entry":7,"item":null,"deleted":false}}', '{"view":{"entry":"a","item":null,"deleted":false}}']) { port.sessionWriteNow('packliste.place', text); is(`unbrauchbar: ${text}`, p.take(), null); }
  const locked = createPlace({ app: 'x', storage: { sessionReadNow: () => { throw new Error('gesperrt'); }, sessionWriteNow: () => { throw new Error('gesperrt'); } } }); locked.note({ view: A }); is('gesperrt stört nicht', locked.take(), null); const real = createPlace({ app: 'y', storage: port }); real.note({ view: A }); is('ohne Angabe gilt die Uhr des Geräts', real.take()?.view, A);
});
await part('Daten: das Format ist anderswo schon neuer', 'data.js', async () => {
  const s = await setup({ entries: two() }); let told = 0; s.data.on('outdated', () => { told++; }); is('zuerst nicht', s.data.outdated, false); await s.port.openStore('probe', { format: 2, raise: (id, e) => e }).upgrade(); await s.data.refresh(); is('beim Lesen bemerkt', [s.data.outdated, told], [true, 1]); await s.data.refresh(); s.data.update('a', e => { e.title = 'x'; }); await s.data.save(); is('nur einmal gesagt', told, 1);
  const w = await setup({ entries: two() }); w.data.on('outdated', () => { told += 10; }); await w.port.openStore('probe', { format: 2, raise: (id, e) => e }).upgrade(); w.data.update('a', e => { e.title = 'x'; }); await w.data.save(); is('beim Schreiben bemerkt', [w.data.outdated, told], [true, 11]);
  const q = await setup({ entries: two() }); q.port.device.databaseFull = true; q.data.update('a', e => { e.title = 'x'; }); await q.data.save(); is('ein voller Speicher heißt nicht veraltet', q.data.outdated, false);
});

await part('Texte: Sprache, Mehrzahl und Formen', 'texts.js', () => {
  const { createTexts, chooseLanguage, formOf } = load(['texts.js'], '{ createTexts, chooseLanguage, formOf }');
  const T = { de: { item: { one: 'Ding', other: 'Dinge', dative: 'Dingen', new: 'Neues Ding' }, 'item.count': { one: '{n} Stück', other: '{n} Stücke' }, hi: 'Hallo {name}, {n}!' }, en: { item: { one: 'Thing', other: 'Things' }, 'item.count': { one: '{n} piece', other: '{n} pieces' }, hi: 'Hi {name}, {n}!' } };
  const t = (chosen, device) => createTexts({ tables: T, chosen, device }), de = t('de', []), en = t('en', []);
  is('Sprache', [t('auto', ['de-AT', 'en']).language, t('auto', ['fr-FR', 'en-US']).language, t('auto', ['fr-FR']).language, t('auto', []).language, t('en', ['de-DE']).language, t('auto', ['fr', 'de']).language, t('fr', ['en']).language], ['de', 'en', 'de', 'de', 'en', 'de', 'en']);
  is('ohne Deutsch gilt die erste angebotene', [chooseLanguage(['en', 'fr'], 'auto', ['it']), chooseLanguage(['en', 'de'], 'auto', ['it'])], ['en', 'de']);
  const own = Object.getOwnPropertyDescriptor(globalThis, 'navigator'); Object.defineProperty(globalThis, 'navigator', { configurable: true, value: { languages: ['en-US'] } });
  is('ohne Angabe gilt die Sprache des Geräts', createTexts({ tables: T }).language, 'en'); Object.defineProperty(globalThis, 'navigator', { configurable: true, value: {} }); is('nennt es keine, gilt Deutsch', createTexts({ tables: T }).language, 'de');
  if (own) Object.defineProperty(globalThis, 'navigator', own); else delete globalThis.navigator;
  is('Einzahl, Mehrzahl, Zahlen in der Schreibweise der Sprache', [en.text('item.count', { n: 1 }), en.text('item.count', { n: 1200 }), de.text('item.count', { n: 1200 }), de.text('item.count', { n: 0 }), de.text('item')], ['1 piece', '1,200 pieces', '1.200 Stücke', '0 Stücke', 'Ding']);
  is('Text als Wert, fehlender Wert bleibt leer', [de.text('hi', { name: 'Anna', n: 1200 }), de.text('hi', { n: 0 })], ['Hallo Anna, 1.200!', 'Hallo , 0!']);
  is('Formen', ['one', 'other', 'dative', 'new'].map(form => de.text('item', { form })), ['Ding', 'Dinge', 'Dingen', 'Neues Ding']); is('dativ ohne eigene Angabe', en.text('item', { form: 'dative' }), 'Things');
  is('was fehlt, ist am Schlüssel zu erkennen', [de.text('weg'), de.text('constructor'), en.text('item', { form: 'new' }), de.text('weg', { form: 'this' }), de.text('weg', { form: 'dative' }), de.text('hi', { form: 'other', name: 'A', n: 2 })], ['weg', 'constructor', 'item.new', 'weg.this', 'weg', 'Hallo A, 2!']);
  is('ohne Textdatei', [formOf('trip', 'trip', 'one'), formOf('trip', 'trip', 'new')], ['trip', 'trip.new']);
});

if (!red && !count) { red++; console.log(`✗ ${only} prüft hier nichts`); }
process.exitCode = red ? 1 : 0;
