// Prüfungen der Bean storage (Zentralkern-Architektur 7.2 und 15, APD-149). Aufruf: node tests/bean.mjs storage. APD-142/T-21, T-32, 0072, APD-196/T-1 und APD-198/T-1 stammen aus tests/katalog.mjs und tests/backup.mjs.
// Nach jedem Schritt vergleicht tests/bean.mjs den ganzen localStorage wörtlich, alt gegen neu. Hier stehen dazu die erwarteten Texte.
// Anderswo geprüft: welches Feld beim Zusammenführen gilt (R-9.3) in tests/abgleich.mjs; dass außer dieser Bean niemand den Speicher anfasst in tools/layers.mjs; Darstellung und Glas aus dem Speicher in appearance; R-1.13 Steckbrief gegen Code in tests/beans.mjs; dieselben Fälle an einer ganzen App in tests/backup.mjs.
import { inStorage, storageHandle } from './handle.mjs';

const behaviour = { dark: false };
const THREE = '{"items":[{"id":"p1","title":"Sydney"},{"id":"p2","title":"Uluru"},{"id":"p3","title":"Cairns"}],"settings":{}}', KEY = 'adkatalog.probe.v1';
const NOTE = { no: 'Safari kann die Daten bei Speichermangel löschen – bitte regelmäßig ein Backup erstellen.', yes: name => `Die Daten bleiben in Safari gespeichert, solange ${name} auf dem Home-Bildschirm nicht entfernt wird.` };
// seit Schritt 2.3 (Nutzer 01.01.2027) ein kürzerer Titel, der am iPhone ganz zu lesen ist
const FULL = ({ side }) => [side === 'alt' ? 'Speichern fehlgeschlagen' : 'Nicht gespeichert', 'Der Speicher ist voll oder nicht verfügbar. Bitte ein Backup erstellen.'];
const TITLE = 'Schritt 2.3, Nutzer 01.01.2027: ‚Nicht gespeichert‘ statt ‚Speichern fehlgeschlagen‘, das war am iPhone abgeschnitten';
const LATE = ['Daten nicht lesbar', 'Der gespeicherte Text konnte nicht gelesen werden. Dein Stand in diesem Fenster ist gespeichert, eine Kopie des alten Texts bleibt auf diesem Gerät.'];
const UNREADABLE = ['Daten nicht lesbar', 'Ein Teil der gespeicherten Daten konnte nicht gelesen werden. Eine Kopie bleibt auf diesem Gerät erhalten. Bitte dein letztes Backup laden.'];
const table = async (t, what, work, expected) => { const got = await inStorage(t.page, work); for (const k of new Set([...Object.keys(expected), ...Object.keys(got)])) t.is(`${what}: ${k}`, got[k], expected[k]); };

export default {
  invisible: 'die Bean zeichnet nichts, ihre zwei Hinweise zeigt alert',
  objects: () => ({ storage: AD.storage }),
  steps: [
    ['Drei Einträge (replace)', async t => { const h = storageHandle(t.page); await h.tap('Drei Einträge'); await t.settle(); t.is('APD-142/T-21 wörtlich gespeichert', [await h.stored(), await t.events()], [{ [KEY]: THREE }, ['replace – 3 Einträge · gespeichert']]); t.is('zu sehen', await h.shown(), ['Sydney · Uluru · Cairns', 'nicht gewährt', NOTE.no]); }],
    ['Eintrag dazu (save)', async t => { const h = storageHandle(t.page); await h.tap('Eintrag dazu'); await t.settle(); const s = JSON.parse((await h.stored())[KEY]); t.is('APD-142/T-21', [s.items.map(x => x.title), await t.events()], [['Sydney', 'Uluru', 'Cairns', 'Eintrag 4'], ['save – gespeichert · 4 Einträge']]); }],
    ['Neu anlegen', async t => {
      const h = storageHandle(t.page), before = await h.stored(); await h.tap('Neu anlegen'); await t.settle(); t.is('APD-142/T-21 liest wie beim Start, schreibt nichts', [await t.events(), await h.stored()], [['neu angelegt – 4 Einträge'], before]);
      t.is('AD.storage bleibt das erste Exemplar der Seite', await t.page.evaluate(() => [AD.storage.key, AD.storage.title, document.documentElement.dataset.adBean]), ['adkatalog.v1', 'der Bean-Katalog', 'storage']);
    }],
    ['Laden', async t => {
      await table(t, 'Beim Laden', async () => {
        const out = {}, load = (put, options = {}) => { clean(); for (const [k, v] of Object.entries(put)) real.call(localStorage, k, v); watch(); const s = AD.createStorage({ key: K, ...options }), r = [JSON.stringify(s.data), writes.length, keys().length]; normal(); return [s, ...r]; };
        const show = l => l.slice(1), items = d => ({ items: [], ...d });
        out.leer = show(load({}, { normalize: items })); out['leerer Text'] = show(load({ [K]: '' }, { normalize: items }));
        out['unter key'] = show(load({ [K]: '{"items":[1]}', frueher1: '{"items":[2]}' }, { formerKeys: ['frueher1'] }));
        const [s, ...former] = load({ frueher2: '{"items":[2]}', frueher3: '{"items":[3]}' }, { formerKeys: ['frueher1', 'frueher2', 'frueher3'] }); out['früherer Schlüssel'] = former; s.save(); out['danach gespeichert'] = [stored(), stored('frueher2')];
        for (const [name, text] of [['Liste', '[1,2]'], ['Zahl', '5'], ['null', 'null'], ['Text', '"x"'], ['settings kaputt', '{"a":1,"settings":7}'], ['fremde Felder', '{"neu":{"tief":[1,{"x":"ä„“\\n"}]},"settings":{"theme":"dark"}}']]) out[name] = show(load({ [K]: text }));
        out['normalize ohne Rückgabe'] = show(load({ [K]: '{"a":1}' }, { normalize: d => { d.b = 2; } })); out.Meldung = await message(); return out;
      }, {
        leer: ['{"items":[],"settings":{}}', 0, 0], 'leerer Text': ['{"items":[],"settings":{}}', 0, 1], 'unter key': ['{"items":[1],"settings":{}}', 0, 1], 'früherer Schlüssel': ['{"items":[2],"settings":{}}', 0, 0], 'danach gespeichert': ['{"items":[2],"settings":{}}', '{"items":[2]}'],
        Liste: ['{"settings":{}}', 0, 1], Zahl: ['{"settings":{}}', 0, 1], null: ['{"settings":{}}', 0, 1], Text: ['{"settings":{}}', 0, 1], 'settings kaputt': ['{"a":1,"settings":{}}', 0, 1], 'fremde Felder': ['{"neu":{"tief":[1,{"x":"ä„“\\n"}]},"settings":{"theme":"dark"}}', 0, 1],
        'normalize ohne Rückgabe': ['{"a":1,"b":2,"settings":{}}', 0, 1], Meldung: null,
      });
    }, behaviour],
    ['Speichern und Ersetzen', async t => {
      await table(t, 'Speichern', async () => {
        const out = {}, s = AD.createStorage({ key: K, normalize: d => ({ items: [], ...d }) }), data = s.data; watch();
        s.data.items.push({ id: 'a', title: 'ä„“ 🇦🇺\n"\\' }); out.save = [s.save(), stored(), writes.length]; out.replace = [s.replace({ items: [{ id: 'b' }], neu: 1 }), stored(), s.data === data];
        out['replace mit den eigenen Daten'] = [s.replace(s.data), stored(), s.data === data]; out['replace mit Unbrauchbarem'] = [s.replace(null), stored(), s.data === data]; normal();
        // Ohne sync führt nichts zusammen, das zuletzt Gespeicherte gilt
        const other = AD.createStorage({ key: K }); other.data.von = 'drüben'; other.save(); s.data.von = 'hier'; s.save(); out['zwei Fenster ohne sync'] = stored(); return out;
      }, {
        save: [true, '{"items":[{"id":"a","title":"ä„“ 🇦🇺\\n\\"\\\\"}],"settings":{}}', 1], replace: [true, '{"items":[{"id":"b"}],"neu":1,"settings":{}}', true], 'replace mit den eigenen Daten': [true, '{"items":[{"id":"b"}],"neu":1,"settings":{}}', true], 'replace mit Unbrauchbarem': [true, '{"items":[],"settings":{}}', true],
        'zwei Fenster ohne sync': '{"items":[],"settings":{},"von":"hier"}',
      });
    }, behaviour],
    ['Zeitstempel (sync)', async t => {
      await table(t, 'mit sync', async () => {
        const out = {}, sync = AD.createSync({ list: 'items', sub: 'days' }), now = Date.now(), text = () => stored().replaceAll(String(now), 'JETZT').replaceAll(String(now + 5000), 'SPÄTER').replaceAll(String(now + 5001), 'DANACH').replaceAll(document.documentElement.classList.contains('phone') ? '"iPhone"' : '"iPad"', 'GERÄT');
        const s = AD.createStorage({ key: K, sync, normalize: d => ({ items: [], ...d }) }); s.data.items.push({ id: 'a', title: 'Rom', days: { '2026-08-24': { program: 'Forum' } } }); s.save(); out['neu angelegt'] = text();
        s.save(); out['ohne Änderung'] = text() === out['neu angelegt']; __timers.elapse(5000); s.data.items[0].days['2026-08-24'].program = 'Kolosseum'; s.save(); out['ein Feld geändert'] = text();
        s.data.items.length = 0; s.save(); out['gelöscht'] = text(); s.replace({ items: [{ id: 'b', title: 'Siena', changedAt: 5, changedOn: 'drüben' }] }); out['replace ohne neue Zeitstempel'] = text(); return out;
      }, {
        'neu angelegt': '{"items":[{"id":"a","title":"Rom","days":{"2026-08-24":{"program":"Forum"}},"daysAt":{"2026-08-24":{"program":JETZT}},"metaAt":{"id":JETZT,"title":JETZT},"changedAt":JETZT,"changedOn":GERÄT}],"settings":{},"deleted":[]}', 'ohne Änderung': true,
        'ein Feld geändert': '{"items":[{"id":"a","title":"Rom","days":{"2026-08-24":{"program":"Kolosseum"}},"daysAt":{"2026-08-24":{"program":SPÄTER}},"metaAt":{"id":JETZT,"title":JETZT},"changedAt":SPÄTER,"changedOn":GERÄT}],"settings":{},"deleted":[]}',
        // im selben Augenblick geändert und gelöscht: seit Schritt 2.3 ist das Löschen neuer als die Änderung (11.7), alt vergibt denselben Zeitpunkt
        gelöscht: `{"items":[],"settings":{},"deleted":[{"id":"a","at":${t.side === 'alt' ? 'SPÄTER' : 'DANACH'},"on":GERÄT}]}`, 'replace ohne neue Zeitstempel': '{"items":[{"id":"b","title":"Siena","changedAt":5,"changedOn":"drüben","daysAt":{},"metaAt":{}}],"settings":{},"deleted":[]}',
      });
    }, behaviour],
    // Alter Fehler: Was erst nach dem Start unlesbar wird, überschreibt save() ohne Kopie (‚drüben unlesbar‘, Fund 3 in der Stand-Datei Gruppe E)
    ['Zwei Fenster (sync)', async t => {
      await table(t, 'zwei Fenster', async () => {
        const out = {}, sync = AD.createSync({ list: 'items', sub: 'days' }), open = () => AD.createStorage({ key: K, sync, normalize: d => ({ items: [], ...d }) }), days = () => { const d = JSON.parse(stored()); return `${d.items.map(x => x.id)}: ${Object.entries(d.items.find(x => x.id === 'q').days).map(([k, v]) => `${k}=${v.program}`).sort()}`; };
        const write = (s, day, text) => { __timers.elapse(1000); const e = s.data.items.find(x => x.id === 'q'); if (text) e.days[day] = { program: text }; else delete e.days[day]; return s.save(); };
        real.call(localStorage, K, JSON.stringify({ items: [{ id: 'q', title: 'Fenster', days: {} }, { id: 'r', title: 'Zweite', days: {} }] })); const a = open(), b = open(), kept = a.data.items[0];
        write(a, '24', 'eins'); write(b, '25', 'zwei'); out['beide Änderungen bleiben'] = days(); write(a, '26', 'drei'); __timers.elapse(1000); b.data.items = b.data.items.filter(x => x.id !== 'r'); b.save(); write(a, '24'); write(b, '27', 'vier'); out['geleert und gelöscht'] = days();
        out['im Fenster bleibt der eigene Stand, dieselben Objekte'] = [Object.keys(a.data.items[0].days).join(), a.data.items.length, a.data.items[0] === kept]; out['beim nächsten Start der gemeinsame'] = Object.keys(open().data.items[0].days).join();
        __timers.elapse(1000); real.call(localStorage, K, '{kaputt'); out['drüben unlesbar: der Stand hier gilt'] = [write(a, '28', 'fünf'), days()]; await close();
        const c = open(); __timers.elapse(1000); write(c, '29', 'sechs'); a.replace({ items: [{ id: 'q', title: 'Neu', days: {} }] }); out['replace gilt allein'] = days();
        const d = open(); write(d, '30', 'sieben'); a.replace({ items: [{ id: 'q', title: 'Neu', days: {} }] }, { overwrite: false }); out['replace nach dem Abgleichen führt zusammen'] = days(); return out;
      }, {
        'beide Änderungen bleiben': 'q,r: 24=eins,25=zwei', 'geleert und gelöscht': 'q: 25=zwei,26=drei,27=vier', 'im Fenster bleibt der eigene Stand, dieselben Objekte': ['26', 2, true], 'beim nächsten Start der gemeinsame': '25,26,27',
        'drüben unlesbar: der Stand hier gilt': [true, 'q: 25=zwei,26=drei,28=fünf'], 'replace gilt allein': 'q: ', 'replace nach dem Abgleichen führt zusammen': 'q: 30=sieben',
      });
    }, behaviour],
    ['Unlesbarer Speicher', async t => {
      await table(t, 'unlesbar', async () => {
        const out = {}, BAD = '{"items":[{"id":"q","title":"Eintrag"}],"settings":{}', normalize = d => ({ items: [], ...d }), strict = d => ({ ...d, items: (d.items || []).map(x => ({ ...x, id: x.id })) }), sync = AD.createSync({ list: 'items', sub: 'days' });
        real.call(localStorage, K, BAD); let s = AD.createStorage({ key: K, normalize }); out['beim Start nicht überschrieben'] = [stored() === BAD, JSON.stringify(s.data), keys()]; out.Hinweis = await message(); await close();
        full(); out['Speicher voll: es bleibt beim Alten'] = [s.save(), stored() === BAD, keys()]; out['mit Hinweis'] = await message(); await close(); watch(); out['erst die Kopie, dann der neue Stand'] = [s.save(), writes.map(([k, v]) => [k, v === BAD ? 'der alte Text' : v])]; s.save(); normal(); out['nur eine Kopie'] = [keys(), stored(`${K}.unreadable`) === BAD];
        real.call(localStorage, K, `${BAD}#2`); s = AD.createStorage({ key: K, normalize }); await close(); s.save(); out['die frühere Kopie bleibt'] = [keys().map(k => k.replace(String(Date.now()), 'ZEIT')), stored(`${K}.unreadable`) === BAD, stored(`${K}.unreadable.${Date.now()}`) === `${BAD}#2`];
        // ein Eintrag, den normalize nicht verträgt: Die übrigen und alle anderen Felder bleiben
        clean(); const mixed = '{"items":[null,{"id":"q"},{"id":"r"}],"settings":{"theme":"dark"},"neu":1}'; real.call(localStorage, K, mixed); s = AD.createStorage({ key: K, normalize: strict, sync }); out['Lesbares bleibt sichtbar'] = JSON.stringify(s.data); out['auch dann der Hinweis'] = await message(); await close(); s.save(); out['der ganze Text liegt beiseite'] = [stored(`${K}.unreadable`) === mixed, JSON.parse(stored()).items.map(x => x.id)];
        clean(); real.call(localStorage, K, mixed); s = AD.createStorage({ key: K, normalize: strict }); out['ohne sync kennt sie die Liste nicht'] = JSON.stringify(s.data); await close();
        clean(); real.call(localStorage, 'frueher1', BAD); s = AD.createStorage({ key: K, formerKeys: ['frueher1'], normalize }); await close(); s.save(); out['früherer Schlüssel unlesbar'] = [stored('frueher1') === BAD, stored(`${K}.unreadable`) === BAD, stored()];
        clean(); real.call(localStorage, K, '{"items":[]}'); s = AD.createStorage({ key: K, normalize }); s.save(); out['lesbar: keine Kopie, kein Hinweis'] = [keys(), await message()]; return out;
      }, {
        'beim Start nicht überschrieben': [true, '{"items":[],"settings":{}}', ['probe.v9']], Hinweis: UNREADABLE[0], 'Speicher voll: es bleibt beim Alten': [false, true, ['probe.v9']], 'mit Hinweis': FULL(t)[0], 'erst die Kopie, dann der neue Stand': [true, [['probe.v9.unreadable', 'der alte Text'], ['probe.v9', '{"items":[],"settings":{}}']]], 'nur eine Kopie': [['probe.v9', 'probe.v9.unreadable'], true],
        'die frühere Kopie bleibt': [['probe.v9', 'probe.v9.unreadable', 'probe.v9.unreadable.ZEIT'], true, true], 'Lesbares bleibt sichtbar': '{"items":[{"id":"q"},{"id":"r"}],"settings":{"theme":"dark"},"neu":1}', 'auch dann der Hinweis': UNREADABLE[0], 'der ganze Text liegt beiseite': [true, ['q', 'r']],
        'ohne sync kennt sie die Liste nicht': '{"items":[],"settings":{}}', 'früherer Schlüssel unlesbar': [true, true, '{"items":[],"settings":{}}'], 'lesbar: keine Kopie, kein Hinweis': [['probe.v9'], null],
      });
    }, behaviour],
    // Fall A (notes/APD-149 0079 Stand 1.3b Gruppe E.md): Der Text wird erst unlesbar, während die App offen ist. alt überschreibt ihn ohne Kopie, behoben in Schritt 2.3
    ['Nach dem Start unlesbar', async t => {
      await table(t, 'Fall A', async () => {
        const out = {}, BAD = '{"items":[{"id":"q","days":{"25":{"program":"zwei"', sync = AD.createSync({ list: 'items', sub: 'days' }), normalize = d => ({ items: [], ...d }), strict = d => ({ ...d, items: (d.items || []).map(x => ({ ...x, id: x.id })) });
        const open = (options = {}) => AD.createStorage({ key: K, sync, normalize, ...options }), put = text => real.call(localStorage, K, text), start = options => { clean(); put('{"items":[{"id":"q","title":"Fenster","days":{}}]}'); const s = open(options); s.save(); return s; };
        const copies = () => keys().filter(k => k !== K).map(k => [k.slice(K.length).replace(String(Date.now()), 'ZEIT'), stored(k) === BAD ? 'der unlesbare Text' : stored(k)]), day = s => { s.data.items[0].days['26'] = { program: 'drei' }; }, saved = () => { try { return JSON.parse(stored()).items.map(x => `${x.id}: ${Object.keys(x.days || {})}`).join(); } catch { return 'unlesbar'; } };
        let s = start(); put(BAD); day(s); out['mit sync'] = [s.save(), copies(), saved()]; s.save(); out['nur eine Kopie'] = copies(); put(`${BAD}#2`); s.save(); out['zum zweiten Mal unlesbar'] = copies(); out['Hinweis je Text einmal'] = await messages(); s.save(); out['danach keiner mehr'] = await messages();
        s = start({ sync: null }); put(BAD); day(s); out['ohne sync'] = [s.save(), copies(), saved(), await messages()]; s = start(); put(BAD); out['beim Ersetzen'] = [s.replace({ items: [{ id: 'neu' }] }), copies(), saved(), await messages()];
        const mixed = '{"items":[null,{"id":"q"}]}'; s = start({ normalize: strict }); put(mixed); day(s); s.save(); out['JSON, das normalize nicht verträgt'] = [copies(), saved(), await messages()];
        s = start(); put(BAD); day(s); full(); out['kein Platz für die Kopie'] = [s.save(), copies(), saved()]; normal(); out['mit Hinweis'] = await messages();
        Storage.prototype.setItem = function (k, v) { if (k === K) throw new DOMException('voll', 'QuotaExceededError'); return real.call(this, k, v); }; out['Platz nur für die Kopie'] = [s.save(), copies(), saved(), await messages()]; __timers.elapse(1000); s.save(); normal(); await close(); s.save(); out['danach ohne zweite Kopie'] = [copies(), saved(), await messages()]; s.save(); out['und nur einmal gesagt'] = await messages();
        s = start(); put(BAD); s.save(); put(`${BAD}#2`); Storage.prototype.setItem = function (k, v) { if (k === K) throw new DOMException('voll', 'QuotaExceededError'); return real.call(this, k, v); }; s.save(); __timers.elapse(1000); s.save(); normal(); await close(); s.save(); out['zweiter Text, mehrmals gescheitert'] = keys().length; await messages();
        s = start(); put('{"items":[{"id":"q","title":"Fenster","days":{"25":{"program":"zwei"}},"daysAt":{"25":{"program":9}}}]}'); day(s); s.save(); out['lesbar: keine Kopie'] = [copies(), saved(), await messages()]; return out;
      }, {
        'mit sync': [true, [['.unreadable', 'der unlesbare Text']], 'q: 26'], 'nur eine Kopie': [['.unreadable', 'der unlesbare Text']], 'zum zweiten Mal unlesbar': [['.unreadable', 'der unlesbare Text'], ['.unreadable.ZEIT', '{"items":[{"id":"q","days":{"25":{"program":"zwei"#2']], 'Hinweis je Text einmal': [LATE.join(': '), LATE.join(': ')], 'danach keiner mehr': [],
        'ohne sync': [true, [['.unreadable', 'der unlesbare Text']], 'q: 26', [LATE.join(': ')]], 'beim Ersetzen': [true, [['.unreadable', 'der unlesbare Text']], 'neu: ', [LATE.join(': ')]], 'JSON, das normalize nicht verträgt': [[['.unreadable', '{"items":[null,{"id":"q"}]}']], 'q: 26', [LATE.join(': ')]],
        // ‚gespeichert‘ sagt er erst, wenn es stimmt: Liegt nur die Kopie, heißt es ‚Nicht gespeichert‘, und der Hinweis kommt mit dem Speichern, das gelingt
        'kein Platz für die Kopie': [false, [], 'unlesbar'], 'mit Hinweis': [FULL(t).join(': ')], 'Platz nur für die Kopie': [false, [['.unreadable', 'der unlesbare Text']], 'unlesbar', [FULL(t).join(': ')]], 'danach ohne zweite Kopie': [[['.unreadable', 'der unlesbare Text']], 'q: 26', [LATE.join(': ')]], 'und nur einmal gesagt': [], 'zweiter Text, mehrmals gescheitert': 3, 'lesbar: keine Kopie': [[], 'q: 25,26', []],
        ...t.side === 'alt' && { 'mit sync': [true, [], 'q: 26'], 'nur eine Kopie': [], 'zum zweiten Mal unlesbar': [], 'Hinweis je Text einmal': [], 'ohne sync': [true, [], 'q: 26', []], 'beim Ersetzen': [true, [], 'neu: ', []], 'JSON, das normalize nicht verträgt': [[], 'q: 26', []], 'Platz nur für die Kopie': [false, [], 'unlesbar', [FULL(t).join(': ')]], 'danach ohne zweite Kopie': [[], 'q: 26', []], 'zweiter Text, mehrmals gescheitert': 1 },
      });
    }, behaviour],
    // Beide Fenster starten mit demselben unlesbaren Text, B speichert zuerst: A muss dazuführen, nicht überschreiben. alt verliert den Eintrag aus B, behoben in Schritt 2.3
    ['Zwei Fenster, beim Start unlesbar', async t => {
      await table(t, 'beide unlesbar', async () => {
        const out = {}, BAD = '{"items":[{"id":"q","title":"Alt"}],', sync = AD.createSync({ list: 'items', sub: 'days' }), open = () => AD.createStorage({ key: K, sync, normalize: d => ({ items: [], ...d }) }); real.call(localStorage, K, BAD);
        const a = open(), b = open(); await close(); await close(); b.data.items.push({ id: 'b', title: 'aus B', days: {} }); b.save(); __timers.elapse(1000); a.data.items.push({ id: 'a', title: 'aus A', days: {} }); a.save();
        out['beide Einträge bleiben'] = JSON.parse(stored()).items.map(x => x.id).sort(); out['dieselbe Kopie nur einmal'] = keys().length; out['der alte Text'] = stored(`${K}.unreadable`) === BAD; return out;
      }, { 'beide Einträge bleiben': ['a', 'b'], 'dieselbe Kopie nur einmal': 2, 'der alte Text': true, ...t.side === 'alt' && { 'beide Einträge bleiben': ['a'], 'dieselbe Kopie nur einmal': 3 } });
    }, behaviour],
    ['Speicher voll', async t => {
      const h = storageHandle(t.page), before = await h.stored(); await t.events(); await t.page.evaluate(() => { window.__set = Storage.prototype.setItem; Storage.prototype.setItem = function () { throw new DOMException('voll', 'QuotaExceededError'); }; });
      await h.tap('Eintrag dazu'); await t.settle(); t.is('APD-142/T-32 save() → false, Hinweis, der Speicher bleibt', [await t.events(), await h.message(), await h.stored()], [['save – nicht gespeichert · 5 Einträge'], FULL(t), before]);
    }],
    ['Speicher voll, noch einmal', async t => {
      const h = storageHandle(t.page); t.is('APD-136/Y-12 der Hinweis kommt nur einmal', await inStorage(t.page, async () => { const s = AD.createStorage({ key: K }); full(); const r = [s.save(), s.save()]; await __idle(); await close(); const second = await message(); await close(); return [...r, second, await message()]; }), [false, false, FULL(t)[0], null]);
      await t.page.evaluate(() => { Storage.prototype.setItem = window.__set; }); await t.settle(); t.is('zu', await h.message(), null);
    }, { dark: true }],
    // Zwei verschiedene Anlässe: erst passt ein Backup nicht, dann scheitert das Speichern von selbst. Beide Hinweise kommen, jeder einmal
    ['Speicher voll, zwei Anlässe', async t => {
      t.is('11.5 der zweite Hinweis geht nicht verloren', await inStorage(t.page, async () => { const s = AD.createStorage({ key: K }); full(); const r = [s.replace({ items: [] }, { amend: () => {} }), s.save(), s.save()]; return [...r, ...await messages()]; }),
        [false, false, false, ...t.side === 'neu' ? ['Nicht gespeichert: Das Backup passt nicht in den Speicher. Deine bisherigen Daten sind unverändert.'] : [], FULL(t).join(': ')]);
    }, behaviour],
    ['Speicher gesperrt', async t => {
      t.is('startet leer, save() → false mit Hinweis, danach geht es weiter und der alte Stand bleibt dabei', await inStorage(t.page, async () => {
        const text = '{"items":[{"id":"q","title":"Alt","days":{}}]}', own = Object.getOwnPropertyDescriptor(window, 'localStorage'), options = { key: K, sync: AD.createSync({ list: 'items', sub: 'days' }), normalize: d => ({ items: [], ...d }) }; real.call(localStorage, K, text);
        Object.defineProperty(window, 'localStorage', { configurable: true, get() { throw new DOMException('gesperrt', 'SecurityError'); } }); let s, r; try { s = AD.createStorage(options); r = [JSON.stringify(s.data), s.save()]; } finally { Object.defineProperty(window, 'localStorage', own); }
        r.push(await message(), stored() === text); await close(); s.data.items.push({ id: 'neu', title: 'Neu', days: {} }); return [...r, s.save(), JSON.parse(stored()).items.map(x => x.id).sort(), keys().length];
      }), ['{"items":[],"settings":{}}', false, FULL(t)[0], true, true, ['neu', 'q'], 1]);
    }, behaviour],
    ['Wirklich voller Speicher', async t => {
      t.is('nicht nachgestellt: der Browser lehnt ab, der alte Stand bleibt', await inStorage(t.page, async () => {
        const s = AD.createStorage({ key: K }); s.data.a = 'alt'; const first = s.save(), old = stored(); let size = 1 << 21; for (let i = 0; size > 512; i++) try { real.call(localStorage, `${K}.fill${i}`, 'x'.repeat(size)); } catch { size >>= 1; }
        s.data.a = 'neu'.repeat(1000); const second = s.save(), same = stored() === old; await message(); await close(); keys().filter(k => k.includes('fill')).forEach(k => localStorage.removeItem(k)); return [first, second, same, s.save(), stored() === JSON.stringify(s.data)];
      }), [true, false, true, true, true]);
    }, behaviour],
    // Die Titel aller Meldungen zum Speicher ganz zu lesen, auch am schmalsten iPhone. Der alte Titel war schon bei 402 px zu lang
    ['Titel ganz zu lesen', async t => {
      if (t.side === 'alt' || !t.phone) return;
      for (const width of [320, 375, 402]) await t.onDevice({ viewport: { width, height: 568 }, screen: { width, height: 568 } }, async page => t.is(`${width} px: Titel, abgeschnitten, Zeilen`, await inStorage(page, async () => {
        const out = [], see = async () => { const title = await message(), h = document.querySelector('#msg[open] h3'); out.push([title, h.scrollWidth > h.clientWidth, Math.round(h.getBoundingClientRect().height / parseFloat(getComputedStyle(h).lineHeight))]); await close(); };
        const sync = AD.createSync({ list: 'items', sub: 'days' }), s = AD.createStorage({ key: K, sync, normalize: d => ({ items: [], ...d }) }); full(); s.save(); normal(); await see(); s.save(); real.call(localStorage, K, '{'); s.save(); await see(); return out;
      }), [['Nicht gespeichert', false, 1], ['Daten nicht lesbar', false, 1]]));
    }, behaviour],
    ['Daten nicht lesbar', async t => { const h = storageHandle(t.page); await t.page.evaluate(k => localStorage.setItem(k, '{"items":['), KEY); await t.events(); await h.tap('Neu anlegen'); await t.settle(); t.is('APD-198/T-1 der Hinweis sagt es, der Text bleibt stehen', [await h.message(), await h.stored(), await t.events()], [UNREADABLE, { [KEY]: '{"items":[' }, ['neu angelegt – 0 Einträge']]); }],
    ['Danach gespeichert', async t => { const h = storageHandle(t.page); await h.close(); await t.settle(); await h.tap('Drei Einträge'); await t.settle(); t.is('0072 die Kopie liegt daneben', await h.stored(), { [KEY]: THREE, [`${KEY}.unreadable`]: '{"items":[' }); }],
    ['Später unlesbar, gespeichert', async t => {
      const h = storageHandle(t.page); await t.page.evaluate(k => { localStorage.removeItem(`${k}.unreadable`); localStorage.setItem(k, '{"items":[{"id":"p9"'); }, KEY); await t.events(); await h.tap('Eintrag dazu'); await t.settle();
      const { [KEY]: text, ...copies } = await h.stored(); t.is('Fall A die Kopie liegt daneben, und der Hinweis sagt es', [JSON.parse(text).items.length, copies, await h.message()], [4, t.side === 'alt' ? {} : { [`${KEY}.unreadable`]: '{"items":[{"id":"p9"' }, t.side === 'alt' ? null : LATE]); if (t.side === 'neu') { await h.close(); await t.settle(); } await inStorage(t.page, () => {});
      await t.page.evaluate(k => { localStorage.setItem(k, '{}'); }, KEY);   // kurz, damit der gewollte Unterschied in changes ganz zu lesen ist
    }],
    ['Wieder ohne Kopie', async t => { await t.page.evaluate(k => localStorage.removeItem(`${k}.unreadable`), KEY); t.is('nur noch der Text', await storageHandle(t.page).stored(), { [KEY]: '{}' }); }],
    ['Beim Start der Seite unlesbar', async t => {
      await t.onDevice({}, async p => { await p.addInitScript(() => { if (!localStorage.getItem('adkatalog.v1.unreadable')) localStorage.setItem('adkatalog.v1', '{"settings":'); }); await p.reload(); await p.waitForFunction(() => window.__katalog); await p.waitForFunction(() => document.querySelector('#msg[open]')); await p.evaluate(() => window.__idle()); const h = storageHandle(p, 'adkatalog.v1');
        t.is('APD-198/T-1 nach dem Aufbau der Seite', [await h.message(), (await h.stored())['adkatalog.v1']], [UNREADABLE, '{"settings":']); await h.close(); await p.evaluate(() => { AD.storage.save(); }); t.is('beiseitegelegt', (await h.stored())['adkatalog.v1.unreadable'], '{"settings":'); });
    }, behaviour],
    ['Dauerhafter Speicher', async t => {
      await table(t, 'persist', async () => {
        const out = {}, run = async (storage, title) => { const asked = []; Object.defineProperty(navigator, 'storage', { configurable: true, get: () => storage && { persisted: async () => storage.had, persist: async () => { asked.push('persist'); if (storage.error) throw new Error('nein'); return storage.gives; } } }); try { const s = AD.createStorage({ key: K, ...(title ? { title } : {}) }), first = s.persisted; await __idle(); return [first, s.persisted, asked.length, s.noteItem().note]; } finally { delete navigator.storage; } };
        out['gewährt'] = await run({ had: false, gives: true }, 'das Reiselogbuch'); out['schon gewährt'] = await run({ had: true }); out['nicht gewährt'] = await run({ had: false, gives: false }); out['Fehler'] = await run({ had: false, error: true }); out['ohne navigator.storage'] = await run(undefined); return out;
      }, { gewährt: [false, true, 1, NOTE.yes('das Reiselogbuch')], 'schon gewährt': [false, true, 0, NOTE.yes('die App')], 'nicht gewährt': [false, false, 1, NOTE.no], Fehler: [false, false, 1, NOTE.no], 'ohne navigator.storage': [false, false, 0, NOTE.no] });
    }, behaviour],
    ['Einstellungen', async t => {
      await table(t, 'Einstellungen', async () => {
        const normalize = d => ({ items: [], ...d }), sync = AD.createSync({ list: 'items', sub: 'days' }), former = ['frueher1'], s = AD.createStorage({ key: K, formerKeys: former, normalize, sync, title: 'die Probe' }), error = console.error, said = []; s.formerKeys.push('weg'); console.error = x => said.push(x); const none = AD.createStorage(); console.error = error;
        return { lesbar: [s.key, s.formerKeys, s.normalize === normalize, s.sync === sync, s.title], Standard: [none.formerKeys, none.normalize({ a: 1 }), none.sync, none.title, JSON.stringify(none.data)], 'ohne key': said };
      }, { lesbar: ['probe.v9', ['frueher1'], true, true, 'die Probe'], Standard: [[], { a: 1 }, null, 'die App', '{"settings":{}}'], 'ohne key': ['storage: key fehlt'] });
    }, behaviour],
  ],
  // Der neue Titel, zu sehen in ‚Speicher voll‘. Er ist kürzer, deshalb rücken die Spalten daneben
  changes: [
    ...['form > div > div > h3#msgTitel: Text ‚Nicht gespeichert‘ statt ‚Speichern fehlgeschlagen‘', 'VoiceOver: - dialog "Speichern fehlgeschlagen": fehlt', 'VoiceOver: - dialog "Nicht gespeichert": ist neu', 'VoiceOver: - heading "Speichern fehlgeschlagen" [level=3] fehlt', 'VoiceOver: - heading "Nicht gespeichert" [level=3] ist neu',
      'form > div > div > h3#msgTitel: Lage und Größe [0,0,165.91,28] statt [0,0,196.8,28]'].map(text => ({ text, why: TITLE, steps: ['Speicher voll'] })),
    ...[['chromium', 53.59, 290.39], ['webkit', 53.61, 290.41]].flatMap(([browser, x, right]) => [`[16,12,69.05,44] statt [16,12,${x},44]`, `[97.05,20,165.91,28] statt [${x + 28},20,196.8,28]`, `[274.95,34,69.05,0] statt [${right},34,53.61,0]`].map(text => ({ text: `dialog#msg > form > div > div: Lage und Größe ${text}`, why: TITLE, steps: ['Speicher voll'], browser }))),
    { picture: '#msgTitel', why: TITLE, steps: ['Speicher voll'] },
    { text: 'Speicher: {"adkatalog.probe.v1":"{}","adkatalog.probe.v1.unreadable":"{\\"items\\":[{\\"id\\":\\"p9\\""} statt {"adkatalog.probe.v1":"{}"}', why: 'Schritt 2.3, Fall A: Wird der Text erst unlesbar, während die App offen ist, liegt er jetzt als Kopie daneben (R-9.1), alt überschreibt ihn', steps: ['Später unlesbar, gespeichert'] },
  ],
  counterchecks: {
    // Meldungen (Schritt 2.3): keine · bei jedem Speichern wieder · ein anderer Anlass verschwindet · Titel am schmalsten iPhone abgeschnitten
    lateSilent: { red: ['test'], file: 'beans/storage/bean.js', from: 'written = now; late = !deviceOnly;', to: 'written = now;', steps: ['Nach dem Start unlesbar'] },
    lateAgain: { red: ['test'], file: 'beans/storage/bean.js', from: 'if (late) { late = false;', to: 'if (late) {', steps: ['Nach dem Start unlesbar'] },
    title: { red: ['test'], file: 'beans/alert/bean.css', from: '.ad-alert-head .mid { max-width: none; flex: 0 1 auto; }', to: '.ad-alert-head .mid { }', view: 'iPhone', steps: ['Titel ganz zu lesen'] },
    otherNotice: { red: ['test'], file: 'beans/storage/bean.js', from: 'if (said !== message) { failed = null; said = message; }', to: '', steps: ['Speicher voll, zwei Anlässe'] },
    lateCopy: { red: ['test', 'compare'], file: 'beans/storage/bean.js', from: 'catch (e) { setAside(now); written = now; late = !deviceOnly; }', to: 'catch (e) { written = now; }', steps: ['Nach dem Start unlesbar', 'Drei Einträge', 'Später unlesbar, gespeichert'] },
    lateWithoutSync: { red: ['test'], file: 'beans/storage/bean.js', from: 'if (now && now !== written) {', to: 'if (sync && now && now !== written) {', steps: ['Nach dem Start unlesbar'] },
    lateReplace: { red: ['test'], file: 'beans/storage/bean.js', from: 'if (now && now !== written) {', to: 'if (!overwrite && now && now !== written) {', steps: ['Nach dem Start unlesbar'] },
    lateTwice: { red: ['test'], file: 'beans/storage/bean.js', from: 'setAside(now); written = now;', to: 'setAside(now);', steps: ['Nach dem Start unlesbar'] },
    bothUnreadable: { red: ['test'], file: 'beans/storage/bean.js', from: 'setAside(unreadable); unreadable = null;', to: 'setAside(unreadable); unreadable = null; written = storagePort.readNow(key);', steps: ['Zwei Fenster, beim Start unlesbar'] },
    sameCopy: { red: ['test'], file: 'beans/storage/bean.js', from: 'if (earlier !== text) ', to: '', steps: ['Zwei Fenster, beim Start unlesbar'] },
    copyLost: { red: ['test'], file: 'beans/storage/bean.js', from: 'setAside(unreadable); unreadable = null;', to: 'unreadable = null;', steps: ['Unlesbarer Speicher'] },
    rule: { red: ['test'], both: true, file: 'beans/storage/bean.js', from: 'if (!failed?.open && !failed?.queued) failed', to: 'failed', steps: ['Drei Einträge', 'Eintrag dazu', 'Speicher voll'] },
    behaviour: { red: ['test', 'compare'], file: 'beans/storage/bean.js', from: 'for (const k of Object.keys(data)) delete data[k]; Object.assign(data, d);', to: 'Object.assign(data, d); data.alt = 1;', steps: ['Drei Einträge'] },
    structure: { red: ['compare'], file: 'beans/storage/bean.js', from: 'if (now && now !== written) {', to: "localStorage.setItem('zuviel', '1'); if (now && now !== written) {", steps: ['Drei Einträge', 'Eintrag dazu'] },
  },
};
