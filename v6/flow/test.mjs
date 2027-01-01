// Prüfungen des Ablaufs, die ohne Browser gehen (Zentralkern-Architektur 5.2, 5.6, 6.5 und 12.4, APD-149)
//   node v6/flow/test.mjs [--file container.js]     mit --file nur, was diese Datei prüft (so ruft es tools/mutation.mjs auf); prüft sie nichts, ist es rot
// Alles andere prüft tests/flow.mjs an der ganzen Seite. Es ruft auch diese Datei auf
import { readFileSync } from 'node:fs'; import vm from 'node:vm'; import assert from 'node:assert/strict';
const read = f => readFileSync(new URL(f, import.meta.url), 'utf8'), load = (files, n) => vm.runInThisContext(`(() => { ${files.map(read).join('\n')}\nreturn ${n}; })()`), is = (n, a, b) => assert.deepEqual(a, b, `${n}: ${JSON.stringify(a)} statt ${JSON.stringify(b)}`);
const only = process.argv[2] === '--file' ? process.argv[3] : null; let red = 0, count = 0;
function part(name, file, run) {
  if (only && only !== file) return;
  try { run(); count++; console.log(`✓ ${name}`); } catch (e) { red++; console.log(`✗ ${name}: ${e.message.replace(/\s*\n\s*/g, ' ').slice(0, 300)}`); }
}
const fails = (n, run, message) => { let e = null; try { run(); } catch (x) { e = x; } is(n, e?.message, message); };

part('Ähnlichster Name', 'suggest.js', () => {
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

part('Einstellungen', 'settings.js', () => {
  const createSettings = load(['settings.js'], 'createSettings'), levels = { appdesign: { a: 1, b: 1, c: 1, d: false }, app: { b: 2, c: 2 }, user: { c: 3 }, device: { d: true } }, s = createSettings(levels);
  is('Rangfolge', [s.get('a'), s.get('b'), s.get('c'), s.get('d'), s.get('x')], [1, 2, 3, true, undefined]);
  is('Herkunft', [s.origin('a'), s.origin('b'), s.origin('c'), s.origin('d'), s.origin('x')], ['appdesign', 'app', 'user', 'device', undefined]);
  is('Ebene fehlt ganz', createSettings({ appdesign: { a: 1 } }).get('a'), 1);
  levels.user = { a: 5 }; is('eine Ebene füllt sich später', [s.get('a'), s.origin('a'), s.get('c')], [5, 'user', 2]);
  levels.device.a = false; is('auch aus, leer und null sind eine Angabe', [s.get('a'), (levels.device.a = '', s.get('a')), (levels.device.a = null, s.get('a')), s.origin('a')], [false, '', null, 'device']);
  delete levels.device.a; is('wieder weg: Die nächste Ebene gilt', s.get('a'), 5);
});

const createContainer = (...args) => load(['suggest.js', 'container.js'], 'createContainer')(...args);
part('Container', 'container.js', () => {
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

part('Container: unbekannte und fehlende Beans', 'container.js', () => {
  const c = createContainer({ known: ['decimal', 'datepicker'] }); c.define('decimal', { scope: 'use', create: () => ({}) }); c.start(); const w = c.open();
  fails('unbekannte Bean mit Vorschlag', () => w.create('decimall'), '‚decimall‘ gibt es nicht, gemeint ist ‚decimal‘?'); fails('unbekannte Bean ohne Vorschlag', () => w.create('xyz'), '‚xyz‘ gibt es nicht');
  fails('bekannte Bean, die die App nicht nennt', () => w.create('datepicker'), '‚datepicker‘ fehlt in uses'); fails('ebenso get', () => c.get('datepicker'), '‚datepicker‘ fehlt in uses'); fails('get ohne Vorschlag', () => c.get('xyz'), '‚xyz‘ gibt es nicht');
  is('eine Bean je Verwendung hat kein gemeinsames Exemplar', c.get('decimal'), undefined);
  const needs = (...list) => { const x = createContainer({ known: ['datepicker'] }); for (const [id, ...requires] of list) x.define(id, { scope: 'use', requires, create() {} }); return () => x.start(); };
  fails('gebraucht, aber unbekannt', needs(['a', 'xy']), '‚a‘ braucht ‚xy‘: ‚xy‘ gibt es nicht'); fails('gebraucht, mit Vorschlag', needs(['a', 'decimall'], ['decimal']), '‚a‘ braucht ‚decimall‘: ‚decimall‘ gibt es nicht, gemeint ist ‚decimal‘?');
  fails('gebraucht, aber nicht genannt', needs(['a', 'datepicker']), '‚a‘ braucht ‚datepicker‘: ‚datepicker‘ fehlt in uses'); fails('genannt wird, wer sie braucht, nicht die zuletzt besuchte', needs(['a', 'b', 'xy'], ['b']), '‚a‘ braucht ‚xy‘: ‚xy‘ gibt es nicht');
  fails('Ring mit seinem Weg', needs(['a', 'b'], ['b', 'c'], ['c', 'a']), 'Ring: a → b → c → a'); fails('Ring ohne den Weg dorthin', needs(['z', 'a'], ['a', 'b'], ['b', 'a']), 'Ring: a → b → a');
});

part('Container: gleiche Namen', 'container.js', () => {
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

part('Container: Beans der Seite und Fehler', 'container.js', () => {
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
part('Beschreibung prüfen', 'description.js', () => {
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
  wrong('weitere Kennungen und Versionen', d => { d.id = '1pack'; d.version = '1.0.0-b'; d.requires = '10.20.30'; d.model.format = 2; d.model.entry = 'my2Trip'; d.model.items.entry = 'aB9x!'; }, 'id: ‚1pack‘ darf nur Kleinbuchstaben, Ziffern und Bindestriche haben, z. B. ‚packliste‘', 'version: ‚1.0.0-b‘ ist keine Version wie ‚1.0.0‘',
    'model.items.entry: ‚aB9x!‘ muss mit einem Kleinbuchstaben beginnen und darf nur Buchstaben und Ziffern haben');
  wrong('Text braucht die Bean field', d => { d.uses = ['notice']; d.beans = {}; d.model.fields = { title: { type: 'text' } }; }, 'trip.title: Art ‚text‘ braucht die Bean ‚field‘, sie fehlt in uses');
  wrong('alle vergebenen Feldnamen', d => { for (const k of ['id', 'items', 'metaAt', 'changedAt']) d.model.fields[k] = { type: 'text' }; }, ...['id', 'items', 'metaAt', 'changedAt'].map(k => `trip.${k}: diesen Namen vergibt AppDesign selbst`));
  wrong('falsche Arten, dritter Teil', d => { d.requires = 6; d.id = 'pack liste'; d.appearance.color = 'apple'; d.model.entry = 7; d.model.items = []; d.commands = [null, { icon: 'eye', execute() {} }, { icon: 'eye', execute() {} }]; }, 'requires: muss ein Text sein', 'id: ‚pack liste‘ darf nur Kleinbuchstaben, Ziffern und Bindestriche haben, z. B. ‚packliste‘',
    'model.entry: muss ein Text sein', 'model.items: muss ein Objekt sein', 'appearance.color: muss eine Liste sein', 'commands[0]: muss ein Objekt sein', 'commands[1]: ‚id‘ fehlt', 'commands[2]: ‚id‘ fehlt');
  wrong('Tippfehler in einem Feld', d => { d.model.fields.title = { type: 'text', requird: true, valeu: '' }; d.model.fields.days = { type: 'decimal', tipe: 1 }; d.model.items.fields.packed.unit = 1; },
    'trip.title: ‚requird‘ gibt es nicht, gemeint ist ‚required‘?', 'trip.title: ‚valeu‘ gibt es nicht, gemeint ist ‚value‘?', 'trip.days: ‚tipe‘ gibt es nicht, gemeint ist ‚type‘?', 'item.packed: ‚unit‘ gibt es nicht');
  const named = good(); named.id = 'my-pack2'; named.model.format = 12; named.model.fields.x1 = { type: 'text' }; is('erlaubte Kennungen', check(named), []);
  wrong('leere Listen', d => { d.languages = []; d.appearance = { form: [], color: [] }; }, 'languages: ist leer', 'appearance.form: ist leer', 'appearance.color: ist leer');
  const none = good(); none.uses = []; none.model.fields = { done: { type: 'toggle' } }; delete none.model.items; is('ohne Beans ist erlaubt', check(none), []);
  const open = good(); open.list = undefined; open.languages = undefined; is('eine Angabe ohne Wert zählt nicht', check(open), []);
  is('gar keine Beschreibung', [check(null), check([]), check('x')], Array(3).fill(['Beschreibung: muss ein Objekt sein']));
  is('alle Fehler auf einmal', check({ id: 'x', uses: ['xyz'], model: { entry: 'trip', format: 1, fields: { days: { type: 'decimall' } } } }), ['Beschreibung: ‚version‘ fehlt', 'Beschreibung: ‚requires‘ fehlt', 'uses: Bean ‚xyz‘ gibt es nicht', 'trip.days: Art ‚decimall‘ gibt es nicht, gemeint ist ‚decimal‘?']);
});
part('Genannte und gebrauchte Beans', 'description.js', () => {
  const withRequired = load(['suggest.js', 'description.js'], 'withRequired');
  is('mit allem, was sie brauchen, jede einmal', [...withRequired(['decimal', 'field', 'xyz', 'toString'], cards)], ['decimal', 'field', 'highlight']); is('ein Ring hält nicht auf', [...withRequired(['a'], { a: { requires: ['b'] }, b: { requires: ['a'] } })], ['a', 'b']);
});

if (!red && !count) { red++; console.log(`✗ ${only} prüft hier nichts`); }
process.exitCode = red ? 1 : 0;
