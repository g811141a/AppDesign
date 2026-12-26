// Prüft den Code aus der Zentralkern-Architektur ohne Browser (läuft in werkzeug/concept-code.mjs --check). Mit Browser: browser.mjs
//   node arbeit/umbau/code/check.mjs [--file merge.js]     mit --file nur, was diese Datei prüft (so ruft es werkzeug/mutation.mjs auf); prüft sie nichts, ist es rot
// Ist ein Teil gebaut, zieht seine Prüfung zur Bean oder zum Werkzeug um und wird hier gelöscht. Teile, deren Datei weg ist, werden übersprungen.
import { readFileSync, existsSync } from 'node:fs'; import vm from 'node:vm'; import assert from 'node:assert/strict'; import { spawnSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
const at = f => new URL(f, import.meta.url), read = f => readFileSync(at(f), 'utf8'), json = f => JSON.parse(read(f));
const load = (f, n) => vm.runInThisContext(`(() => { ${read(f)}\nreturn ${n}; })()`);
const only = process.argv[2] === '--file' ? process.argv[3] : null; let red = 0, count = 0;
async function part(name, files, run) {
  if (only && !files.includes(only)) return;
  if (files.some(f => !existsSync(at(f)))) return console.log(`– ${name}: übersprungen, umgezogen`);
  try { await run(); count++; console.log(`✓ ${name}`); } catch (e) { red++; console.log(`✗ ${name}: ${e.message.replace(/\s*\n\s*/g, ' ').slice(0, 300)}`); }
}
const is = (n, a, b) => assert.equal(JSON.stringify(a), JSON.stringify(b), n);

await part('Container', ["container.js"], async () => {
  const a = assert, mk = () => load('container.js', 'createContainer');
  const log=[], b=(n,extra={})=>({create:(use,o)=>{const x={n,use,o,value:o.value??null,disconnect:()=>log.push(n),...extra};return x}});
  const c=mk()();
  c.define('storage',{scope:'app',...b('storage')});
  c.define('presentation',{scope:'app',requires:['storage'],...b('presentation')});
  c.define('clear',{scope:'use',...b('clear')});
  c.define('decimal',{scope:'use',requires:['clear','presentation'],defaults:{digits:2},create:(use,o)=>{const k=use.clear({}); return {k,use,o,value:null,string:n=>String(n),disconnect:()=>log.push('decimal')}}});
  c.define('decimal',{extends:true,create:({original})=>({...original,string:n=>n===0?'kostenlos':original.string(n)})},'app');
  c.start({decimal:{unit:'€'}});
  const w=c.open(), x=w.create('decimal'), y=w.create('decimal',{digits:0}); x.value=7;
  a.equal(y.value,null); a.notEqual(x,y); a.deepEqual(y.o,{digits:0,unit:'€'}); a.equal(x.use.presentation,y.use.presentation); a.equal(x.string(0),'kostenlos'); a.equal(c.get('presentation').use.storage,c.get('storage'));
  w.close(); a.deepEqual(log,['decimal','clear','decimal','clear']); w.close(); a.equal(log.length,4);
  a.throws(()=>w.create('storage'),/nur einmal/); a.throws(()=>c.define('x',{create(){}}),/scope fehlt/);
  log.length=0; c.stop(); a.deepEqual(log,['presentation','storage']);
  const r=mk()(); r.define('a',{scope:'use',requires:['b'],create(){}}); r.define('b',{scope:'use',requires:['a'],create(){}}); a.throws(()=>r.start(),/Ring: a → b → a/);
  const o=mk()(),v=mk()(); for(const k of [o,v]) k.define('textview',{scope:'use',optional:['emojibar'],create:use=>({bar:use.emojibar?.()??null})}); v.define('emojibar',{scope:'use',create:()=>'leiste'}); o.start(); v.start(); a.equal(o.open().create('textview').bar,null); a.equal(v.open().create('textview').bar,'leiste');
});

await part('Gleiche Namen', ["container.js", "override.js"], async () => {
  const createContainer = load('container.js', 'createContainer');
  const c = createContainer();
  c.define('storage', { scope: 'app', create: () => ({ name: 'web' }) });
  c.define('decimal', { scope: 'use', requires: ['field'], defaults: { unit: '', maximumFractionDigits: 2 }, create: (use, o) => ({ ...o, store: use.field().store, string: n => `${n} ${o.unit}` }) });
  c.define('field', { scope: 'use', requires: ['storage'], create: use => ({ store: use.storage.name }) });
  c.define('storage', { scope: 'app', create: () => ({ name: 'eigener' }) }, 'app');                         // gleicher Name, ersetzt
  globalThis.AD = c; vm.runInThisContext(read('override.js'));                 // gleicher Name, erweitert
  c.start({ decimal: { unit: '€' } });
  assert.equal(c.open().create('decimal').store, 'eigener'); assert.equal(c.open().create('decimal').string(0), 'kostenlos'); assert.equal(c.open().create('decimal').string(5), '5 €');
  assert.deepEqual(c.order(), ['storage', 'field', 'decimal']);
  c.define('decimal', { scope: 'use', create: () => ({ string: () => 'Entwurf' }) }, 'draft'); c.start(); assert.equal(c.open().create('decimal').string(1), 'Entwurf');
  assert.throws(() => c.define('field', { scope: 'use' }), /gibt es in ‚appdesign‘ schon/);
  const r = createContainer(); r.define('a', { scope: 'use', requires: ['b'] }); r.define('b', { scope: 'use', requires: ['c'] }); r.define('c', { scope: 'use', requires: ['a'] }); assert.throws(() => r.order(), /Ring: a → b → c → a/);
  const m = createContainer(); m.define('a', { scope: 'use', requires: ['x'] }); assert.throws(() => m.order(), /‚a‘ braucht ‚x‘/);
  const e = createContainer(); e.define('a', { scope: 'use', requires: ['b', 'x'] }); e.define('b', { scope: 'use' }); assert.throws(() => e.order(), /‚a‘ braucht ‚x‘/);   // nennt die Bean, die es braucht, nicht die zuletzt besuchte
  const w = createContainer(); w.define('z', { scope: 'use', requires: ['a'] }); w.define('a', { scope: 'use', requires: ['b'] }); w.define('b', { scope: 'use', requires: ['a'] }); assert.throws(() => w.order(), { message: 'Ring: a → b → a' });   // ohne den Weg dorthin
  const v = createContainer(); v.define('a', { scope: 'use', requires: ['x'] }); v.define('a', { scope: 'use', create: () => ({}) }, 'app'); assert.deepEqual(v.order(), ['a']);   // ersetzt: was nur die alte brauchte, zählt nicht mehr
  v.start(); const view = v.open(); view.create('a'); view.close();                                             // eine Bean ohne disconnect
});

await part('Paket einer App', ["needed.js", "cards.json", "app.js"], async () => {
  const neededBeans = load('needed.js', 'neededBeans');
  const cards = json('cards.json'), pack = eval('(' + /uses: (\[[^\]]*\])/.exec(read('app.js'))[1] + ')');
  const n = neededBeans(cards, pack); for (const id of n) for (const q of cards[id].requires) assert.ok(n.indexOf(q) < n.indexOf(id));
  assert.deepEqual(neededBeans({ form: { requires: ['decimal', 'field'] }, decimal: { requires: ['field'] }, field: { requires: [] }, backup: { requires: [] } }, ['form', 'decimal']), ['field', 'decimal', 'form']);   // jede einmal, sonst nichts
  assert.throws(() => neededBeans(cards, ['decimall']), /app.js nennt ‚decimall‘/);
});

await part('Prüfauswahl', ["select.js"], async () => {
  const selectTests = load('select.js', 'selectTests');
  const s = { field: { requires: [] }, decimal: { requires: ['field'] }, form: { requires: ['decimal'] }, backup: { requires: [] } };
  assert.deepEqual(selectTests(s, ['decimal']).run, ['decimal', 'form']); assert.equal(selectTests(s, ['fremd']).run.length, 4);
  for (const [why, reason] of [[{ sharedChanged: true }, /Grundlage/], [{ browserChanged: true }, /Prüf-Browser/], [{ sinceFull: 5 }, /fünf Versionen/]]) { const r = selectTests(s, ['decimal'], why); assert.equal(r.run.length, 4); assert.match(r.reason, reason); }
  assert.equal(selectTests(s, ['decimal'], { sinceFull: 4 }).run.length, 2);
  assert.equal(selectTests(s, ['decimal']).reason, 'geändert oder abhängig'); assert.equal(selectTests(s, ['fremd']).reason, 'Änderung nicht zuzuordnen');
  assert.equal(selectTests(s, ['decimal', 'fremd']).run.length, 4);                                            // eine unbekannte genügt
  assert.deepEqual(selectTests({ c: { requires: ['b'] }, b: { requires: ['a'] }, a: { requires: [] } }, ['a']).run, ['a', 'b', 'c']);   // über Umwege, egal in welcher Reihenfolge
});

await part('Farbpaare', ["pairs.js"], async () => {
  const checkPairs = load('pairs.js', 'checkPairs');
  const hell = { bg: '#f2f2f7', card: '#ffffff', ink: '#1c1c1e', muted: '#6e6e73', 'accent-fill': '#007aff', 'accent-ink': '#ffffff', 'danger-fill': '#d70015', 'danger-ink': '#ffffff', done: '#e1f4e6', 'done-ink': '#1b6e30', warning: '#fdecd8', 'warning-ink': '#8f4500', error: '#fde6e4', 'error-ink': '#a8221b', info: '#e8e8ed', 'info-ink': '#4c4c52' };
  const dunkel = { bg: '#000000', card: '#242426', ink: '#ffffff', muted: '#aeaeb2', 'accent-fill': '#0a84ff', 'accent-ink': '#ffffff', 'danger-fill': '#d70015', 'danger-ink': '#ffffff', done: '#17361f', 'done-ink': '#6fdc88', warning: '#3f2b0e', 'warning-ink': '#ffb957', error: '#47211f', 'error-ink': '#ff958e', info: '#3e3e42', 'info-ink': '#d0d0d5' };
  assert.deepEqual(checkPairs(hell), []); assert.deepEqual(checkPairs(dunkel), []);
  assert.equal(checkPairs(hell, true).length, 1); assert.deepEqual(checkPairs({ ...hell, 'accent-fill': '#0040dd' }, true), []);
  assert.match(checkPairs({ ...hell, 'done-ink': '#6fdc88' }).join(), /done-ink auf done: 1\.\d : 1, nötig 4.5 : 1/);
  const { info, ...ohne } = hell; assert.deepEqual(checkPairs(ohne), ['info fehlt']);
  const { 'info-ink': ink, ...ganz } = ohne; assert.deepEqual(checkPairs(ganz), ['info und info-ink fehlt']);
  const { contrast, PAIRS, checkPairs: same } = load('pairs.js', '{ contrast, PAIRS, checkPairs }'), k = (x, y) => Number(contrast(x, y).toFixed(3));   // nach der Formel der WCAG gerechnet
  assert.deepEqual([k('#000000', '#ffffff'), k('#ffffff', '#777777'), k('#0000ff', '#ff0000'), k('#00ff00', '#00ff00')], [21, 4.478, 2.149, 1]);
  PAIRS.push(['card', 'ink', contrast(hell.card, hell.ink)]); assert.deepEqual(same(hell), []);                       // genau der Mindestwert genügt
});

await part('Weg eines Befehls', ["command.js"], async () => {
  const a = assert, run = load('command.js', 'runCommand');
  let result; const lauf=async(cmd,over={})=>{const log=[],e={n:1,items:[1]};const l=x=>(...p)=>{log.push(x);return x};
   const flow={allowed:()=>true,tell:(c,r)=>{log.push('tell:'+r);return 'tell'},confirm:async()=>{log.push('confirm');return true},check:()=>[],draw:l('draw'),save:async()=>{log.push('save');return true},unsaved:l('unsaved'),report:l('report'),fail:l('fail'),...over};
   result=await run({execute:x=>{log.push('execute');x.n=2;x.items.push(2);x.neu=1},...cmd},e,flow);return[log.join(' '),e]};
  const neu={n:2,items:[1,2],neu:1}, alt={n:1,items:[1]};
  a.deepEqual(await lauf({}),['execute draw save report',neu]);
  a.deepEqual(await lauf({final:true}),['confirm execute draw save report',neu]);
  a.deepEqual((await lauf({final:true},{confirm:async()=>false}))[1],alt); a.equal(result,'cancelled');
  a.deepEqual(await lauf({},{allowed:()=>false}),['tell:right',alt]);
  a.deepEqual(await lauf({available:()=>'x.nothing'}),['tell:x.nothing',alt]);
  a.deepEqual(await lauf({},{check:()=>['zu viel']}),['execute draw fail',alt]);
  let failure; await lauf({},{check:()=>['zu viel'],fail:(c,error)=>{failure=error}}); a.equal(failure.message,'check'); a.deepEqual(failure.errors,['zu viel']);   // die Meldung nennt, was nicht stimmt
  a.deepEqual(await lauf({execute:x=>{x.n=9;throw new Error('kaputt')}}),['draw fail',alt]);
  a.deepEqual(await lauf({},{save:async()=>false}),['execute draw unsaved',neu]);
});

await part('Eingabefelder', ["field.js"], async () => {
  const a = assert;
  const checkField = load('field.js', 'checkField');
  const mk=(bug={})=>()=>{const l=new Set();let v=null;const f={required:false,disabled:false,readOnly:false,error:'',get value(){return v},set value(x){v=x;if(bug.laut)l.forEach(g=>g({value:v}))},on:(type,g)=>{if(type!=='change')return()=>{};l.add(g);return()=>bug.taub||l.delete(g)},type(x){if(f.disabled||(f.readOnly&&!bug.offen))return;v=x;l.forEach(g=>g({value:v}))}};return f};
  const o={enter:(f,x)=>f.type(x),sample:4850};
  a.deepEqual(checkField(mk(),o),[]);
  // je ein Fehler im Feld, dazu genau die Meldungen, die er auslösen muss
  const field=(over={})=>()=>{let v=null,off=false;const l=[],base={required:false,disabled:false,readOnly:false,error:'',get value(){return v},set value(x){v=x},on:(_,g)=>{l.push(g);return()=>{off=true}},type(x){if(!base.disabled&&!base.readOnly)base.put(x)},put(x){v=x;base.tell()},tell(){if(!off)l.forEach(g=>g({value:v}))}};
   Object.defineProperties(base,Object.getOwnPropertyDescriptors(over(base,x=>{v=x},()=>v)));return base};
  const fixed=(name,value)=>()=>({get [name](){return value},set [name](x){}}), blocked=(name,act)=>b=>({type(x){if(b[name])act(b,x);else if(!b.disabled&&!b.readOnly)b.put(x)}});
  for(const [over,want] of [
   [()=>({}),[]],
   [(b,set,get)=>({get value(){return get()??0},set value(x){set(x)}}),['neues Feld ist nicht leer','Feld lässt sich nicht leeren','disabled: Eingabe wirkt trotzdem','readOnly: Eingabe wirkt trotzdem']],
   [(b,set,get)=>({get value(){return get()},set value(x){set(x&&x+1)}}),['gesetzter Wert kommt nicht unverändert zurück']],
   [(b,set,get)=>({get value(){return get()},set value(x){if(x!==null)set(x)}}),['Feld lässt sich nicht leeren','disabled: Eingabe wirkt trotzdem','readOnly: Eingabe wirkt trotzdem']],
   [(b,set)=>({put(x){set(x);b.tell();b.tell()}}),['Eingabe des Benutzers nicht genau einmal gemeldet','disabled: Eingabe wirkt trotzdem','readOnly: Eingabe wirkt trotzdem','meldet nach der Abmeldung weiter']],
   [fixed('required',false),['required fehlt']], [fixed('error',''),['error fehlt']],
   [fixed('disabled',false),['disabled fehlt','disabled: Eingabe wirkt trotzdem','readOnly: Eingabe wirkt trotzdem','meldet nach der Abmeldung weiter']], [fixed('readOnly',false),['readOnly fehlt','readOnly: Eingabe wirkt trotzdem','meldet nach der Abmeldung weiter']],
   [(b,set)=>blocked('disabled',(f,x)=>set(x))(b),['disabled: Eingabe wirkt trotzdem']], [blocked('readOnly',f=>f.tell()),['readOnly: Eingabe wirkt trotzdem','meldet nach der Abmeldung weiter']],
  ]) a.deepEqual(checkField(field(over),o),want);
  let last; checkField(()=>last=field(()=>({}))(),o); a.deepEqual([last.error,last.required,last.disabled,last.readOnly],['',false,false,false]);   // das Feld ist danach wieder frei
  for(const [k,re] of [['laut',/gesetzt hat/],['offen',/readOnly/],['taub',/Abmeldung/]]) a.match(checkField(mk({[k]:1}),o).join(),re);
});

await part('Letzte Schritte', ["trail.js"], async () => {
  const a = assert;
  const mk = load('trail.js', 'createTrail');
  let t=0; const x=mk({names:new Set(['open','trip','search','trip.unpack']),limit:3,now:()=>t}); a.deepEqual(x.read(),[]);
  x.add('open','trip'); t=1500; x.add('search'); t=2000; x.add('trip.unpack'); a.deepEqual(x.read(),['0.0 s open trip','1.5 s search','2.0 s trip.unpack']);
  x.add('open','trip'); a.equal(x.read().length,3); a.equal(x.read()[0],'1.5 s search');
  a.throws(()=>x.add('search','Hotel Müller'),{message:'trail: Schritt mit unbekanntem Namen'}); a.equal(x.read().length,3);
  t=5000; const y=mk({names:new Set(['open']),now:()=>t}); t=6500; y.add('open'); a.deepEqual(y.read(),['1.5 s open']);   // gezählt ab dem Anlegen
});

await part('Einstellungen', ["settings.js"], async () => {
  const c = vm.createContext({ Intl, console, setTimeout, structuredClone, DOMException, AbortController }), T = { de: json('texts/de.json'), en: json('texts/en.json') };
  for (const f of ["settings.js"]) vm.runInContext(read(f).replace(/^const /gm, 'var '), c);
  const s = c.createSettings({ appdesign: { a: 1, b: 1, c: 1, d: false }, app: { b: 2, c: 2 }, user: { c: 3 }, device: { d: true } });
  is('Rangfolge', [s.get('a'), s.get('b'), s.get('c'), s.get('d'), s.get('x'), s.origin('c')], [1, 2, 3, true, undefined, 'user']);
  is('Ebene fehlt ganz', c.createSettings({ appdesign: { a: 1 } }).get('a'), 1);
});

await part('Sprache und Mehrzahl', ["texts.js"], async () => {
  const c = vm.createContext({ Intl, console, setTimeout, structuredClone, DOMException, AbortController }), T = { de: json('texts/de.json'), en: json('texts/en.json') };
  for (const f of ["texts.js"]) vm.runInContext(read(f).replace(/^const /gm, 'var '), c);
  const t = (chosen, device) => c.createTexts({ tables: T, chosen, device });
  is('Sprache', [t('auto', ['de-AT', 'en']).language, t('auto', ['fr-FR', 'en-US']).language, t('auto', ['fr-FR']).language, t('auto', []).language, t('en', ['de-DE']).language, t('auto', ['fr', 'de']).language], ['de', 'en', 'de', 'de', 'en', 'de']);
  is('Mehrzahl', [t('en', []).text('item.count', { n: 1 }), t('en', []).text('item.count', { n: 1200 }), t('de', []).text('item.count', { n: 1200 }), t('de', []).text('trip.progress', { done: 3, n: 12 })], ['1 piece', '1,200 pieces', '1.200 Stück', '3 von 12 gepackt']);
  const own = { de: { hi: 'Hallo {name}, {n}!' }, en: { hi: 'Hi {name}, {n}!' } };
  is('Text als Wert, fehlender Wert bleibt leer', [c.createTexts({ tables: own, device: [] }).text('hi', { name: 'Anna', n: 1200 }), c.createTexts({ tables: own, device: [] }).text('hi', { n: 0 })], ['Hallo Anna, 1.200!', 'Hallo , 0!']);
  c.navigator = { languages: ['en-US'] }; is('ohne Angabe gilt die Sprache des Geräts', c.createTexts({ tables: own }).language, 'en');
});

await part('Texte vollständig', ["check-texts.js"], async () => {
  const c = vm.createContext({ Intl, console, setTimeout, structuredClone, DOMException, AbortController }), T = { de: json('texts/de.json'), en: json('texts/en.json') };
  for (const f of ["check-texts.js"]) vm.runInContext(read(f).replace(/^const /gm, 'var '), c);
  is('Texte vollständig', c.checkTexts(T), []);
  const k = structuredClone(T); delete k.en['trip.title']; k.en['trip.progress'] = '{done} packed'; is('Gegenprobe Texte', c.checkTexts(k), ['‚trip.title‘ fehlt in en', '‚trip.progress‘ hat verschiedene Platzhalter']);
  is('andere Reihenfolge der Platzhalter ist erlaubt', c.checkTexts({ de: { a: '{done} von {all}' }, en: { a: 'of {all}, {done}' } }), []);
  is('gleich viele, aber andere Platzhalter', c.checkTexts({ de: { a: '{done}' }, en: { a: '{all}' } }), ['‚a‘ hat verschiedene Platzhalter']);
  is('fehlt in zwei Sprachen', c.checkTexts({ de: { a: 'x' }, en: {}, fr: {} }), ['‚a‘ fehlt in en, fr']);
});

await part('Zusammenführen', ["merge.js"], async () => {
  const c = vm.createContext({ Intl, console, setTimeout, structuredClone, DOMException, AbortController }), T = { de: json('texts/de.json'), en: json('texts/en.json') };
  for (const f of ["merge.js"]) vm.runInContext(read(f).replace(/^const /gm, 'var '), c);
  const st = (values, at) => ({ values, at });
  is('Zusammenführen ohne Server: neueres Feld gilt', c.merge(st({ a: 1, b: 1, c: 'x' }, { a: 5, b: 1, c: 1 }), st({ a: 2, b: 3, c: '', d: 4 }, { a: 2, b: 4, c: 0, d: 1 })), { values: { a: 1, b: 3, c: 'x', d: 4 }, at: { a: 5, b: 4, c: 1, d: 1 }, conflicts: [] });
  is('absichtlich geleert gilt', c.merge(st({ a: 'x' }, { a: 1 }), st({ a: '' }, { a: 2 })).values, { a: '' });
  is('ohne Zeitpunkte bleibt Vorhandenes, Fehlendes kommt dazu', c.merge(st({ a: 1 }, {}), st({ a: 2, b: 3 }, {})).values, { a: 1, b: 3 });
  is('mit Server: Konflikt nur beim selben Feld', c.merge(st({ a: 2, b: 1, c: 2 }, { a: 5, c: 9 }), st({ a: 1, b: 3, c: 4 }, { b: 6, c: 8 }), st({ a: 1, b: 1, c: 1 }, {})), { values: { a: 2, b: 3, c: 2 }, at: { a: 5, b: 6, c: 9 }, conflicts: ['c'] });
  is('mit Server: ältere Änderung geht nicht verloren', c.merge(st({ a: 1 }, { a: 9 }), st({ a: 2 }, { a: 3 }), st({ a: 1 }, {})).values, { a: 2 });
  for (const [x, y, wins] of [['A', 'B', 'B'], ['', 'A', 'A'], [null, 'A', 'A'], [[], ['A'], ['A']], [9, 10, 9]])
    is('gleicher Zeitpunkt: beide Geräte wählen dasselbe', [c.merge(st({ a: x }, { a: 5 }), st({ a: y }, { a: 5 })).values.a, c.merge(st({ a: y }, { a: 5 }), st({ a: x }, { a: 5 })).values.a], [wins, wins]);
  is('Zeitpunkt ohne Wert gilt als leer', [c.merge(st({}, { a: 5 }), st({ a: 'A' }, { a: 5 })).values, c.merge(st({ a: 'A' }, { a: 5 }), st({}, { a: 5 })).values], [{ a: 'A' }, { a: 'A' }]);
  const order = (a, b, base) => c.merge(st({ o: a }, { o: 5 }), st({ o: b }, { o: 6 }), st({ o: base }, {})).conflicts;
  is('gleiche Werte in anderer Reihenfolge sind kein Konflikt', order({ a: 1, b: { c: 2, d: 3 } }, { b: { d: 3, c: 2 }, a: 1 }, { a: 0 }), []);
  is('andere Werte und anders geordnete Listen sind einer', [order({ a: 1, b: 2 }, { b: 1, a: 2 }, {}), order([1, 2], [2, 1], [])], [['o'], ['o']]);
});

await part('Längere Vorgänge', ["task.js"], async () => {
  const c = vm.createContext({ Intl, console, setTimeout, structuredClone, DOMException, AbortController }), T = { de: json('texts/de.json'), en: json('texts/en.json') };
  for (const f of ["task.js"]) vm.runInContext(read(f).replace(/^const /gm, 'var '), c);
  const log = []; let n = 0; await c.runTask([async () => log.push('a'), async () => { if (n++ < 2) throw Error('Netz'); log.push('b'); }], { pause: async () => {}, onProgress: p => log.push(`${p.done}/${p.all}`) }); is('Wiederholen', log, ['a', '1/2', 'b', '2/2']);
  const ac = new AbortController(), l2 = []; await c.runTask([async () => { l2.push(1); ac.abort(); }, async () => l2.push(2)], { signal: ac.signal, pause: async () => {} }).catch(e => l2.push(e.name)); is('Abbrechen', l2, [1, 'AbortError']);
  let m = 0; await c.runTask([async () => { m++; throw Error('x'); }], { pause: async () => {} }).catch(() => {}); is('gibt nach 2 Wiederholungen auf', m, 3);
  const waits = []; c.setTimeout = (go, ms) => { waits.push(ms); go(); }; await c.runTask([async () => { throw Error('x'); }], { retries: 3 }).catch(() => {}); is('wartet jedes Mal länger', waits, [1000, 2000, 4000]);
});

await part('Offline-Dateien', ["own-cache.js"], async () => {
  const c = vm.createContext({ Intl, console, setTimeout, structuredClone, DOMException, AbortController }), T = { de: json('texts/de.json'), en: json('texts/en.json') };
  for (const f of ["own-cache.js"]) vm.runInContext(read(f).replace(/^const /gm, 'var '), c);
  is('Offline-Dateien', c.oldCaches(['reiselogbuch@3.83.0', 'packliste@1.0.0', 'packliste@1.1.0', 'packliste-pro@1.0.0'], 'packliste', '1.1.0'), ['packliste@1.0.0']);
});

await part('Beispiel Packliste', ["app.js", "rules.js", "texts.js"], async () => {
  const c = vm.createContext({ Intl, console, setTimeout, structuredClone, DOMException, AbortController }), T = { de: json('texts/de.json'), en: json('texts/en.json') };
  for (const f of ["texts.js"]) vm.runInContext(read(f).replace(/^const /gm, 'var '), c);
  const t = (chosen, device) => c.createTexts({ tables: T, chosen, device });
  // Beispiel-App: Beschreibung läuft, jeder Schlüssel hat einen Text in beiden Sprachen
  let D; vm.runInContext(read('rules.js').replace('const rules', 'var rules'), c); c.AD = { createApplication: d => { D = d; return { launch() {} }; } }; vm.runInContext(read('app.js').replace('const app', 'var app'), c);
  const keys = []; for (const m of [D.model, D.model.items]) { keys.push(m.entry); for (const [f, o] of Object.entries(m.fields)) { keys.push(`${m.entry}.${f}`); if (o.required) keys.push(`${m.entry}.${f}.required`); } } keys.push(...D.commands.map(x => x.id));
  is('App: alle Texte da', keys.filter(k => !T.de[k] || !T.en[k]), []);
  const en = t('en', []), trip = { days: 10, items: [{ title: 'Socks', perDay: 1, max: 7, packed: true }, { title: 'Pass' }] };
  is('App: Zeile und Inhalt', [D.list.detail(trip, en), D.detail.sections(trip, en)[0].items.map(D.detail.sections(trip, en)[0].row)], ['1 of 2 packed', [{ title: 'Pass', value: '1 piece' }, { title: 'Socks', value: '7 pieces', checked: true }]]);
  D.commands[0].execute(trip, { data: { update: (x, f) => f(x) } }); is('App: Befehl', trip.items.map(x => x.packed), [false, false]);
});

await part('Gemeinsame Wörter', ["words.js", "check-words.js"], async () => {
  const c = vm.createContext({}); vm.runInContext((read('words.js') + read('check-words.js')).replace(/^const /gm, 'var '), c);
  const texts = { de: { 'trip.unpack': 'Alles auspacken' }, en: { 'trip.unpack': 'Unpack all' } };
  const L = (co, l, e) => c.commandLabel(co, l, texts, e);
  is('gleiches Wort in jeder App', [L({ id: 'trip.delete', role: 'delete' }, 'de'), L({ id: 'trip.delete', role: 'delete' }, 'de', 'Reiselogbuch'), L({ id: 'x', role: 'delete' }, 'de', 'Packliste'), L({ id: 'x', role: 'delete' }, 'en', 'packing list')], ['Löschen', 'Reiselogbuch löschen', 'Packliste löschen', 'Delete packing list']);
  is('eigenes Wort der App', [L({ id: 'trip.unpack' }, 'de'), L({ id: 'trip.unpack' }, 'en')], ['Alles auspacken', 'Unpack all']);
  is('richtig', c.checkWords({ app: 'packliste', commands: [{ id: 'trip.unpack', icon: 'rotate-ccw' }, { id: 'trip.delete', role: 'delete' }], texts }), []);
  // Jede gemeinsame Aktion ist vollständig: Icon, Wort in beiden Sprachen, und mit Eintrag steht dasselbe Wort dabei
  const actions = Object.entries(vm.runInContext('ACTIONS', c)); is('Aktionen', actions.map(([n]) => n), ['delete', 'remove', 'discard', 'reset']);
  for (const [n, x] of actions) { assert.match(x.icon, /^[a-z-]+$/, `Icon von ${n}`); for (const l of ['de', 'en']) { assert.match(x[l], /^\p{Lu}\p{L}+$/u, `Wort von ${n}, ${l}`); const long = L({ id: 'x', role: n }, l, 'Reise 7'); assert.ok(long.includes('Reise 7') && long.toLowerCase().includes(x[l].toLowerCase()), `${n}, ${l}: ${long}`); } }
  is('Rolle und Papierkorb', c.checkWords({ app: 'packliste', commands: [{ id: 'trip.delete', role: 'delete', icon: 'trash' }], texts }), []);
  const p = (n, cmd, t, e) => is(n, c.checkWords({ app: 'packliste', commands: [cmd], texts: t }), e);
  p('Gegenprobe: ‚Liste löschen‘ ohne Rolle', { id: 'a' }, { de: { a: 'Liste löschen' }, en: { a: 'Clear' } }, ['packliste: ‚Liste löschen‘ ist die Aktion ‚delete‘, Rolle angeben oder anderes Wort wählen']);
  p('Gegenprobe: nur im Englischen falsch', { id: 'a' }, { de: { a: 'Leeren' }, en: { a: 'Remove all' } }, ['packliste: ‚Remove all‘ ist die Aktion ‚remove‘, Rolle angeben oder anderes Wort wählen']);
  p('Gegenprobe: Papierkorb ohne Rolle', { id: 'a', icon: 'trash' }, { de: { a: 'Weg damit' }, en: { a: 'Away' } }, ['packliste: ‚a‘ zeigt den Papierkorb ohne Rolle']);
  p('Gegenprobe: eigenes Wort trotz Rolle', { id: 'a', role: 'delete' }, { de: { a: 'Tilgen' }, en: {} }, ['packliste: ‚a‘ hat eine Rolle, das Wort kommt aus AppDesign']);
  p('Gegenprobe: unbekannte Rolle', { id: 'a', role: 'erase' }, { de: {}, en: {} }, ['packliste: Rolle ‚erase‘ gibt es nicht']);
  p('kein Fehlalarm bei ‚Löschwasser‘', { id: 'a' }, { de: { a: 'Löschwasser prüfen' }, en: { a: 'Check water' } }, []);
});

await part('Speicher-Vertrag', ["storage.js"], async () => {
  const { checkStorage, memoryStorage } = load('storage.js', '{ checkStorage, memoryStorage }');
  is('Arbeitsspeicher', await checkStorage(memoryStorage()), []);
  is('Gegenprobe', await checkStorage({ read: async () => undefined, write: async () => {} }), ['unbekannter Schlüssel: null erwartet', 'Text kommt nicht unverändert zurück', 'leerer Text geht verloren']);
  const m = new Map(), area = { getItem: k => m.get(k) ?? null, setItem: (k, t) => { m.set(k, t); } }, port = load('storage.js', 'webStorage')(area);
  is('Speicher des Browsers', await checkStorage(port), []);
  port.write('b', 'x'); is('schreibt sofort, nicht erst nach dem Promise', m.get('b'), 'x');
});

await part('Fachregeln', ["run-rules.mjs", "rules.js", "rules.cases.json"], async () => {
  const run = spawnSync(process.execPath, [fileURLToPath(at('run-rules.mjs'))], { cwd: fileURLToPath(at('.')), encoding: 'utf8' });
  assert.equal(run.status, 0, run.stdout + run.stderr);
  // Grenzfälle, die in den Beispielen nicht stehen
  const rules = load('rules.js', 'rules'), low = [{ field: 'max', text: 'item.max.low' }];
  is('Fortschritt', [[], [{ packed: true }], [{ packed: true }, {}]].map(x => rules.progress(x).complete), [false, true, false]);
  is('Stückzahl', [rules.quantity({ count: 4 }, 5), rules.quantity({ perDay: 1, max: 0 }, 5)], [4, 0]);
  is('Höchstzahl', [{ max: 1 }, { perDay: 2 }, { perDay: 2, max: null }, { perDay: 2, max: 2 }, { perDay: 2, max: 0 }, { max: -1 }].map(rules.check), [[], [], [], [], low, low]);
  const list = [{ title: 'Zelt' }, { title: 'Ärmel', packed: true }, { title: 'Öl' }, { title: 'Anorak', packed: true }];
  is('Offene zuerst, dann nach Bezeichnung', rules.sorted(list, 'de').map(x => x.title), ['Öl', 'Zelt', 'Anorak', 'Ärmel']); is('die Liste selbst bleibt, wie sie ist', list[0].title, 'Zelt');
});

await part('Tag und Zeitpunkt', ['days.js'], async () => {
  const code = `${read('days.js')}
    const at = (...a) => new Date(...a);
    console.log(JSON.stringify([today(at(2026, 2, 29, 0, 5)), today(at(2026, 11, 31, 23, 55)), addDays('2026-03-28', 1), addDays('2026-10-24', 2), addDays('2028-02-28', 1), addDays('2027-01-01', -1), changedAt(500, 100), changedAt(500, 900), clockIsOff(400000, 0), clockIsOff(200000, 0), clockIsOff(300000, 0), clockIsOff(1000000, 900000), clockIsOff(1000000, 600000)]))`;
  for (const TZ of ['Europe/Vienna', 'America/Los_Angeles', 'Asia/Tokyo', 'Pacific/Kiritimati']) {
    const run = spawnSync(process.execPath, ['-e', code], { env: { ...process.env, TZ }, encoding: 'utf8' });
    is(TZ, JSON.parse(run.stdout), ['2026-03-29', '2026-12-31', '2026-03-29', '2026-10-26', '2028-02-29', '2026-12-31', 501, 900, true, false, false, false, true]);
  }
});

if (only && !count && !red) { red++; console.log(`✗ ${only}: dafür gibt es keine Prüfung`); }
console.log(red ? `${red} rot` : `Code des Konzepts: ${count} Teile in Ordnung`); process.exitCode = red ? 1 : 0;
