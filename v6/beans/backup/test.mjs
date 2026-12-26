// Prüfungen der Bean backup (Zentralkern-Architektur 7.2 und 15, APD-149). Aufruf: node tests/bean.mjs backup. T-22, T-27 (APD-142) und APD-74 stammen aus tests/katalog.mjs und tests/backup.mjs.
// Nach jedem Schritt vergleicht tests/bean.mjs den ganzen localStorage wörtlich, alt gegen neu. Die Backup-Datei steht hier Zeichen für Zeichen.
// Anderswo geprüft: welche Änderung beim Abgleichen gilt, alle Texte und die Maße des Abgleichberichts (R-9.3, R-9.4) in tests/abgleich.mjs; Dateiname in der Meldung (R-10.8) in alert; Vorschau, PDF und Teilen des Berichts in quicklook; Offline-Zeile in pathmonitor; die Erinnerung nach einer echten Ausgabe in quicklook; ein Backup aus einer alten App-Version in tests/backup.mjs; R-1.13 in tests/beans.mjs. Nur am Gerät: iCloud Drive, das echte Teilen-Menü.
import { readFileSync } from 'node:fs';
import { backupHandle, inBackup } from './handle.mjs';

const behaviour = { dark: false }, YELLOW = { light: 'rgb(255, 241, 194)', dark: 'rgb(69, 57, 26)' };
const NOW = Date.UTC(2026, 10, 19, 13, 7, 30), NAME = 'Ω Backup Bean-Katalog 2026.11.19 14.07.json', LAST = 'Letztes Backup erstellt am 19.11.2026 um 14:07', NONE = 'Noch kein Backup erstellt.';
const HINT = 'Wenn du ‚In Dateien sichern‘ gewählt hast, liegt die Datei im gewählten Ordner.', PLACES = [['b1', 'Sydney'], ['b2', 'Uluru'], ['b3', 'Cairns']];
const FILE = (settings, on, at = NOW) => `{\n  "deleted": [],\n  "items": [\n${PLACES.map(([id, title]) => `    {\n      "id": "${id}",\n      "title": "${title}",\n      "sub": {}\n    }`).join(',\n')}\n  ],\n  "settings": ${settings},\n  "savedAt": ${at},\n  "savedOn": "${on}"\n}`;
const STORED = settings => `{"deleted":[],"items":[${PLACES.map(([id, title]) => `{"id":"${id}","title":"${title}","sub":{}}`).join()}],"settings":${settings}}`;
const other = (items, more = {}) => JSON.stringify({ items, settings: {}, savedAt: NOW - 3600e3, savedOn: 'iPhone', ...more });
const table = async (t, what, work, expected, arg) => { const got = await inBackup(t.page, work, arg); for (const k of new Set([...Object.keys(expected), ...Object.keys(got)])) t.is(`${what}: ${k}`, got[k], expected[k]); };
const load = async (t, text) => { const h = backupHandle(t.page, t.settle); await h.menu(); await t.settle(); await h.choose(text); await t.settle(); return h; };
const EDITED = [{ id: 'b1', title: 'Sydney und Umgebung', sub: { '2026-08-24': { program: 'Oper' } }, metaAt: { title: NOW - 7200e3 }, subAt: { '2026-08-24': { program: NOW - 7200e3 } }, changedAt: NOW - 7200e3, changedOn: 'iPhone' }, { id: 'b2', title: 'Uluru', sub: {} }, { id: 'b4', title: 'Perth', sub: {}, changedAt: NOW - 7200e3, changedOn: 'iPhone' }];

export default {
  objects: () => ({ backup: katalogBackup.backup }),
  steps: [
    ['Kachel', async t => {
      const h = backupHandle(t.page, t.settle); t.is('APD-142/T-22 R-9.1 noch keins', [await h.tile(), await h.state()], [[NONE, 'Backup erstellen'], { held: [], focus: (await h.state()).focus, last: 0, today: false }]);
      t.is('R-3.10 mittig, die Offline-Zeile gehört dazu', await t.page.evaluate(() => { const b = document.querySelector('#bkBuFuss .bhint'), r = e => e.getBoundingClientRect(), m = r(b).left + r(b).right, k = b.querySelector('button'); return [getComputedStyle(b).textAlign, Math.abs(r(k).left + r(k).right - m) <= 1, r(k).width < r(b).width * .9 || innerWidth < 500, document.querySelectorAll('#bkBuFuss .side-foot > .ad-pathmonitor-line[hidden]').length]; }), ['center', true, true, 1]);
    }],
    ['Kachel in der Liste', async t => {
      await t.page.evaluate(() => { if (document.documentElement.classList.contains('phone')) AD.splitview.show('primary'); }); await t.settle(); await t.page.evaluate(() => { const f = document.querySelector('#side .side-foot'); window.__foot = f.outerHTML; f.outerHTML = katalogBackup.backup.tileHtml(); }); await t.settle();
      t.is('R-9.1 gelb, Radius 22, unten in der Liste', await t.page.evaluate(() => { const b = document.querySelector('#side .bhint'), c = getComputedStyle(b), r = b.getBoundingClientRect(), s = document.querySelector('#side').getBoundingClientRect(); return [c.backgroundColor, c.borderRadius, s.bottom - r.bottom < 60, r.left >= s.left && r.right <= s.right]; }), [YELLOW[t.theme], '22px', true, true]);
    }],
    ['Liste wieder ohne Kachel', async t => { await t.page.evaluate(() => { document.querySelector('#side .side-foot').outerHTML = window.__foot; if (document.documentElement.classList.contains('phone')) AD.splitview.show('secondary', () => window.__katalog.showBean('backup')); }); await t.settle(); await t.events(); }],
    ['Mehr-Menü', async t => { const h = backupHandle(t.page, t.settle); await h.menu(); await t.settle(); t.is('APD-142/T-22 R-9.1 ‚Backup laden‘ direkt darunter', await h.items(), [{ text: 'Backup erstellen', sub: NONE, icon: true, disabled: false }, { text: 'Backup laden', sub: '', icon: true, disabled: false }]); }],
    ['Menü zu', async t => { await t.page.keyboard.press('Escape'); }],
    ['Teilen-Menü offen', async t => { const h = backupHandle(t.page, t.settle); await h.share('wait'); await h.createFromTile(); await t.settle(); t.is('Die Schaltfläche bleibt blau, noch zählt nichts', [(await h.state()).held, (await h.state()).last, await h.message(), await h.tile()], [['hintBackup'], 0, null, [NONE, 'Backup erstellen']]); }],
    ['Backup erstellt', async t => {
      const h = backupHandle(t.page, t.settle); await t.events(); await h.finish(); await t.settle(); t.is('R-9.1 Datei Zeichen für Zeichen', await h.files(), [[NAME, 'application/json', FILE('{}', t.view)]]);
      t.is('Fenster ‚Backup‘ mit ✅, Ort und Dateiname (R-10.8)', await h.message(), { title: 'Backup', text: `✅ Teilen-Menü abgeschlossen für ${NAME} ${HINT}`, name: NAME, action: null });
      t.is('gemerkt, change, Kachel weg', [await h.stored(), (await h.state()).last, (await h.state()).today, await h.tile(), await t.events()], [STORED(`{"lastBackup":${NOW}}`), NOW, true, null, ['change · last 14:07:30']]);
    }],
    ['Fenster zu', async t => { const h = backupHandle(t.page, t.settle); await h.close(); await t.settle(); t.is('APD-142/T-22 die Kachel ist weg, der Fokus geht auf ‚Mehr‘', [await h.message(), (await h.state()).focus, (await h.state()).held], [null, 'bkBuMehr', []]); }],
    ['Mehr-Menü danach', async t => { const h = backupHandle(t.page, t.settle); await h.menu(); await t.settle(); t.is('APD-74', (await h.items()).map(x => x.sub), [LAST, '']); }],
    ['Aus dem Menü, abgebrochen', async t => {
      const h = backupHandle(t.page, t.settle), before = await h.stored(); await h.share('abort'); await h.item('Backup erstellen'); await t.settle(); t.is('R-9.1 ⚠️, nichts gemerkt', [await h.message(), await h.stored(), await t.events()], [{ title: 'Backup', text: `⚠️ Teilen-Menü abgebrochen – nicht gespeichert: ${NAME}`, name: NAME, action: null }, before, []]); t.is('‚Mehr‘ bleibt blau, bis das Fenster zu ist', (await h.state()).held, ['bkBuMehr']);
    }],
    ['Abgebrochen, zu', async t => { const h = backupHandle(t.page, t.settle); await h.close(); await t.settle(); await h.forget(); await t.settle(); t.is('Kachel zurück, nichts blau', [await h.tile(), (await h.state()).held], [[NONE, 'Backup erstellen'], []]); await t.events(); }],
    ['Fehler beim Teilen', async t => { const h = backupHandle(t.page, t.settle); await h.share('error'); await h.createFromTile(); await t.settle(); t.is('zählt nicht, die Kachel bleibt', [(await h.message()).text, (await h.state()).last, await h.tile(), await h.stored()], [`⚠️ Konnte nicht übergeben werden: ${NAME}`, 0, [NONE, 'Backup erstellen'], STORED('{}')]); await h.close(); await t.settle(); await t.events(); }, behaviour],
    ['Ohne Teilen-Menü', async t => {
      const h = backupHandle(t.page, t.settle); await h.share('none'); const download = t.page.waitForEvent('download'); await h.createFromTile(); const file = readFileSync(await (await download).path(), 'utf8'); await t.settle(); t.is('R-9.1 die geladene Datei Zeichen für Zeichen', file, FILE('{}', t.view));
      t.is('zählt', [(await h.message()).text, (await h.state()).last], [`✅ Wird geladen: ${NAME} Du findest die Datei in der Dateien-App unter ‚Downloads‘.`, NOW]); await h.close(); await t.settle(); await h.forget(); await t.settle(); await t.events();
    }, behaviour],
    ['Erinnerung', async t => { const h = backupHandle(t.page, t.settle); await h.share('shared'); await h.reminder(); await t.settle(); t.is('R-9.1 im Ergebnis einer Ausgabe', await t.page.locator('#msg #reminder').innerText().then(x => x.split(/\n+/).map(y => y.trim()).filter(Boolean)), ['💾 Denk daran, auch ein Backup zu erstellen.', NONE, 'Backup erstellen']); }],
    ['Aus der Erinnerung', async t => { const h = backupHandle(t.page, t.settle); await t.events(); await t.page.locator('#msg #backupNow').evaluate(b => b.click()); await t.settle(); t.is('das Ergebnis steht statt der Erinnerung, kein zweites Fenster', [(await t.page.locator('#msg #reminder').innerText()).replace(/\s+/g, ' ').trim(), (await h.state()).last, await t.events(), await t.page.locator('#msg #reminder button').count()], [`✅ Teilen-Menü abgeschlossen für ${NAME} ${HINT}`, NOW, ['change · last 14:07:30'], 0]); }],
    ['Erinnerung zu', async t => { const h = backupHandle(t.page, t.settle); await h.close(); await t.settle(); t.is('zu', await h.message(), null); }],
    ['Abfrage', async t => {
      const h = await load(t, other(EDITED)), q = await h.question(); t.is('R-9.2 Zeitpunkt, Gerät, Anzahl; hier noch nichts geändert', q.head, 'Backup vom 19.11.2026 um 13:07 (iPhone) mit 3 Einträgen.');
      t.is('R-9.2 je Weg eine Kachel, Erklärung über der Schaltfläche in derselben Schrift', q.tiles, [['Je Eintrag und Tag gilt die neuere Fassung; gelöschte Einträge werden auch hier gelöscht.', 'Abgleichen', 'primary'], [`Alle Daten auf diesem ${t.view} werden durch das Backup ersetzt.`, 'Ersetzen', 'danger-text']]);
      t.is(`Abbrechen darunter, 400 px, ganz zu sehen (${JSON.stringify(q)})`, [q.rest, q.sameFont, q.above, q.inside, q.beside, q.radius, t.phone || q.width === 400], [['Abbrechen'], true, true, true, false, '14px', true]); t.is('‚Mehr‘ bleibt blau', (await h.state()).held, ['bkBuMehr']);
    }],
    ['Abbrechen', async t => { const h = backupHandle(t.page, t.settle), before = await h.stored(); await h.answer('Abbrechen'); await t.settle(); t.is('R-9.2 ändert nichts', [await h.stored(), await h.message(), (await h.state()).held, await t.events()], [before, null, [], []]); }],
    ['iPhone quer', async t => { if (!t.phone) return; await t.resize(812, 402); const h = await load(t, other(EDITED)), q = await h.question(); t.is(`R-4.5 Kacheln nebeneinander (${JSON.stringify(q)})`, [q.beside, q.inside], [true, true]); await h.answer('Abbrechen'); await t.settle(); }],
    ['Zurück ins Hochformat', async t => { if (t.phone) await t.resize(402, 812); }],
    ['Abgleichen', async t => {
      const h = await load(t, other(EDITED)); await h.answer('Abgleichen'); await t.settle(); t.is('R-9.4 kleines Fenster ohne Einzelheiten', await h.message(), { title: 'Abgleichen', text: `✅ Abgeglichen mit dem Backup vom iPhone (19.11.2026 um 13:07). Auf diesem ${t.view} hat sich etwas geändert – Einzelheiten im Abgleichbericht.`, name: null, action: 'Abgleichbericht anzeigen' });
      const s = JSON.parse(await h.stored()); t.is('gespeichert, der eigene Zeitpunkt des Backups bleibt', [s.items.map(x => x.title), s.items[0].sub, s.items[0].changedOn, s.settings], [['Sydney und Umgebung', 'Uluru', 'Cairns', 'Perth'], { '2026-08-24': { program: 'Oper' } }, 'iPhone', { lastBackup: NOW }]); t.is('load', await t.events(), ['load – merge · 4 Einträge']); t.is('‚Mehr‘ bleibt blau bis zum Ende', (await h.state()).held, ['bkBuMehr']);
    }],
    ['Abgleichbericht', async t => { await t.page.locator('#msg .ad-alert-button').evaluate(b => b.click()); await t.settle(); t.is('R-9.4 Vorschau mit Tabelle', await t.page.evaluate(() => { const d = document.querySelector('#dlg[open]'); return [d.querySelector('h3, h2').textContent, [...d.querySelectorAll('.sync-report tbody[data-kind]')].map(b => `${b.dataset.kind} ${b.dataset.title}`), d.querySelector('.meta tr:last-child td:last-child').textContent, getComputedStyle(d.querySelector('.ad-quicklook')).backgroundColor, [...d.querySelectorAll('.grp button')].map(b => b.textContent.trim() || b.getAttribute('aria-label'))]; }), ['Abgleichbericht', ['updated Sydney und Umgebung', 'added Perth', 'newer Cairns'], '1 aktualisiert · 1 neu · 2 unverändert (Einträge)', 'rgb(255, 255, 255)', ['PDF', 'Teilen']]); }],
    ['Bericht zu', async t => { const h = backupHandle(t.page, t.settle); await t.page.locator('#dlgX').click(); await t.settle(); if (await h.message()) { await h.close(); await t.settle(); } t.is('nichts mehr blau', [(await h.state()).held, await h.message()], [[], null]); }],
    ['Ersetzen', async t => {
      const h = await load(t, FILE('{"glas":false,"lastBackup":5}', 'iPhone', NOW - 60e3)); t.is('R-9.2 älter als die Daten hier', (await h.question()).head, `Backup vom 19.11.2026 um 14:06 (iPhone) mit 3 Einträgen. Es ist neuer als die Daten auf diesem ${t.view} (zuletzt geändert am 19.11.2026 um 12:07).`);
      await h.answer('Ersetzen'); await t.settle(); t.is('R-9.2 ganz ersetzt, das letzte Backup bleibt das dieses Geräts, Glas aus der Datei', [await h.stored(), await t.events(), await h.message()], [STORED(`{"glas":false,"lastBackup":${NOW}}`), ['load – replace · 3 Einträge'], null]);
    }],
    ['Unlesbare Datei', async t => { const h = await load(t, 'kein Backup'), before = await h.stored(); t.is('R-9.2 ⚠️ mit Grund, nichts geändert', [await h.message(), await h.stored(), await t.events()], [{ title: 'Backup laden', text: '⚠️ Die Datei konnte nicht gelesen werden. Die Datei ist kein Backup (kein lesbarer Inhalt).', name: null, action: null }, before, []]); }],
    ['Meldung zu', async t => { const h = backupHandle(t.page, t.settle); await h.close(); await t.settle(); t.is('‚Mehr‘ frei', (await h.state()).held, []); }],
    ['Kaputte Dateien', async t => {
      const NO_BACKUP = 'Backup laden: ⚠️ Die Datei konnte nicht gelesen werden. Die Datei ist kein Backup (kein lesbarer Inhalt).', OTHER = 'Backup laden: ⚠️ Die Datei konnte nicht gelesen werden. Die Datei ist kein Backup dieser App.';
      await table(t, 'R-9.2 Datei', async cases => { const text = '{"items":[{"id":"a"}],"settings":{}}', x = make(text), out = {}; for (const [name, file] of cases) { await x.choose(file); out[name] = message(); await close(); } out['nichts geändert, nichts gemeldet, nichts blau'] = [stored() === text, x.seen, held()]; return out; }, {
        leer: NO_BACKUP, abgeschnitten: NO_BACKUP, null: OTHER, Zahl: OTHER, 'ohne Liste': OTHER, 'Liste kein Array': OTHER, 'leerer Eintrag': OTHER, 'Eintrag ist Text': OTHER, 'nichts geändert, nichts gemeldet, nichts blau': [true, [], 0],
      }, [['leer', ''], ['abgeschnitten', '{"items":[{"id":"a"'], ['null', 'null'], ['Zahl', '5'], ['ohne Liste', '{"trips":[]}'], ['Liste kein Array', '{"items":{}}'], ['leerer Eintrag', '{"items":[null]}'], ['Eintrag ist Text', '{"items":["a"]}']]);
    }, behaviour],
    ['Hin und zurück', async t => {
      await table(t, 'Backup und zurück', async () => {
        const text = JSON.stringify(JSON.parse('{"deleted":[{"id":"weg","at":7,"on":"iPad"}],"items":[{"id":"a","title":"ä„“ 🇦🇺 \\\\ \\"x\\" <b>\\n\\u2028Zeile","days":{"2026-08-24":{"program":""}},"unbekannt":{"tief":[1,null,true]},"daysAt":{},"metaAt":{}}],"settings":{"theme":"dark"},"neu":1}')), x = make(text), out = {};
        out.Text = [await x.b.create(null, { inBox: true })].map(h => h.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ')); const [name, type, content] = files[0]; out.Datei = [name, type, JSON.stringify({ ...JSON.parse(content), savedAt: 0, savedOn: '' }) === JSON.stringify({ ...JSON.parse(text), savedAt: 0, savedOn: '' }), content.includes('\n  "items"')]; out['ohne Fenster (inBox)'] = message(); out['danach nur lastBackup dazu'] = stored() === text.replace('"dark"', '"dark","lastBackup":' + Date.now());
        const y = make(null); out['neues Gerät'] = JSON.stringify(y.s.data); await y.choose(content); await answer('Ersetzen'); out['geladen wie gesichert'] = stored() === text; out.gemeldet = [x.seen, y.seen]; return out;
      }, { Text: ['✅ Teilen-Menü abgeschlossen für Ω Backup Probe 2026.11.19 14.07.json Wenn du ‚In Dateien sichern‘ gewählt hast, liegt die Datei im gewählten Ordner. '], Datei: ['Ω Backup Probe 2026.11.19 14.07.json', 'application/json', true, true], 'ohne Fenster (inBox)': null, 'danach nur lastBackup dazu': true, 'neues Gerät': '{"deleted":[],"items":[],"settings":{}}', 'geladen wie gesichert': true, gemeldet: [['change'], ['load {"choice":"replace"}']] });
    }, behaviour],
    // Glas kommt beim ‚Abgleichen‘ nie aus der Datei, auch wenn es hier noch nicht gewählt ist (Fund 6 in der Stand-Datei Gruppe E)
    ['Werte je Gerät', async t => {
      await table(t, 'APD-142/T-27', async () => {
        const out = {}, file = (settings, more = {}) => JSON.stringify({ items: [{ id: 'a', title: 'x', changedAt: 5 }], settings, savedAt: 9, savedOn: 'iPhone', ...more }), here = settings => ({ items: [{ id: 'a', title: 'x', changedAt: 5 }], settings });
        for (const choice of ['Abgleichen', 'Ersetzen']) for (const [name, mine, theirs] of [['hier gewählt', { lastBackup: 1, glas: true, lastTrip: 'a' }, { lastBackup: 2, glas: false, lastTrip: 'b', theme: 'dark' }], ['hier noch nichts', {}, { lastBackup: 2, glas: false, lastTrip: 'b' }], ['Glas unbrauchbar', {}, { glas: 'ja' }]]) { const x = make(here(mine), { perDevice: ['lastTrip'] }); await x.choose(file(theirs)); await answer(choice); await close(); out[`${choice}, ${name}`] = JSON.parse(stored()).settings; }
        return out;
      }, { 'Abgleichen, hier gewählt': { lastBackup: 1, glas: true, lastTrip: 'a' }, 'Abgleichen, hier noch nichts': {}, 'Abgleichen, Glas unbrauchbar': {}, 'Ersetzen, hier gewählt': { lastBackup: 1, glas: true, lastTrip: 'a', theme: 'dark' }, 'Ersetzen, hier noch nichts': { glas: false }, 'Ersetzen, Glas unbrauchbar': {} });
    }, behaviour],
    ['Laden, was noch gilt', async t => {
      await table(t, 'Laden', async () => {
        const out = {}, same = JSON.stringify({ items: [{ id: 'a', title: 'x', changedAt: 5, changedOn: 'iPad' }], settings: {} }), head = () => document.querySelector('.pop > p').innerText.replace(/\s+/g, ' ').trim();
        let x = make(same); await x.choose(same); out['ohne Zeitpunkt und Gerät: die Datei selbst'] = head(); await answer('Abgleichen'); out['alles gleich: kein Bericht'] = [message(), document.querySelector('#msg .ad-alert-button')?.textContent ?? null]; await close();
        x = make({ items: [{ id: 'a', title: 'neu', changedAt: 50 }] }); await x.choose(JSON.stringify({ items: [{ id: 'a', title: 'x', changedAt: 5 }], savedAt: 10, savedOn: '<b>x</b>' })); out['älter als hier, Gerät ohne HTML'] = head(); await answer('Abbrechen');
        AD.presentation.present('sheet', `<form method="dialog">${AD.dlgHead('Offen')}<div class="dlg-body"><p>Inhalt</p></div></form>`, {}); await wait(); x = make({ items: [] }); await x.choose(same); await answer('Ersetzen'); await wait(); out['offenes Fenster schließt'] = Boolean(document.querySelector('#dlg[open]'));
        const bad = x.b.on('load', () => { throw new Error('Fehler der App'); }), error = console.error, said = []; console.error = e => said.push(e.message); await x.choose(same); await answer('Ersetzen'); console.error = error; bad(); out['Fehler der App hält nichts auf'] = [said, held()]; return out;
      }, { 'ohne Zeitpunkt und Gerät: die Datei selbst': 'Backup vom 01.01.1970 um 01:00 mit 1 Eintrag. Es ist gleich alt wie die Daten auf diesem GERÄT (zuletzt geändert am 01.01.1970 um 01:00).'.replace('GERÄT', t.view), 'alles gleich: kein Bericht': ['Abgleichen: ✅ Abgeglichen mit dem Backup (01.01.1970 um 01:00). Alles war schon auf dem gleichen Stand.', null],
        'älter als hier, Gerät ohne HTML': `Backup vom 01.01.1970 um 01:00 (<b>x</b>) mit 1 Eintrag. Es ist älter als die Daten auf diesem ${t.view} (zuletzt geändert am 01.01.1970 um 01:00).`, 'offenes Fenster schließt': false, 'Fehler der App hält nichts auf': [['Fehler der App'], 0] });
    }, behaviour],
    // Alter Fehler: Bei vollem Speicher zeigt die App nach ‚Ersetzen‘ den neuen Stand, gespeichert ist der alte (‚gemeldet wird trotzdem‘, Fund 4 in der Stand-Datei Gruppe E)
    ['Speicher voll oder beschädigt', async t => {
      await table(t, 'Speicher', async () => {
        const out = {}, real = Storage.prototype.setItem, full = () => { Storage.prototype.setItem = function () { throw new DOMException('voll', 'QuotaExceededError'); }; }, text = '{"items":[{"id":"a","title":"hier"}],"settings":{}}', file = JSON.stringify({ items: [{ id: 'b', title: 'drüben' }], savedAt: 9, savedOn: 'iPhone' });
        let x = make(text); full(); try { const done = x.b.create(null, { inBox: true }); await done; } finally { Storage.prototype.setItem = real; } out['voll, Backup erstellen: die Datei ist da, der Speicher bleibt'] = [files.length, JSON.parse(files.at(-1)[2]).items, stored() === text, message()]; await close();
        x = make(text); await x.choose(file); full(); try { await answer('Ersetzen'); } finally { Storage.prototype.setItem = real; } out['voll, Ersetzen: der Speicher bleibt'] = [stored() === text, message()]; await close(); out['gemeldet wird trotzdem'] = [x.seen, x.s.data.items.map(i => i.id)];
        // beschädigt: laden bringt die Daten zurück, der kaputte Text bleibt als Kopie
        x = make('{"items":[{"id":"a"'); await close(); out['beschädigt: leer, keine Kachel'] = [x.s.data.items.length, x.b.tileHtml().includes('bhint')]; await x.choose(file); await answer('Ersetzen'); out['Backup geladen'] = [JSON.parse(stored()).items, localStorage.getItem('probe.v9.unreadable')]; return out;
      }, { 'voll, Backup erstellen: die Datei ist da, der Speicher bleibt': [1, [{ id: 'a', title: 'hier' }], true, 'Speichern fehlgeschlagen: Der Speicher ist voll oder nicht verfügbar. Bitte ein Backup erstellen.'], 'voll, Ersetzen: der Speicher bleibt': [true, 'Speichern fehlgeschlagen: Der Speicher ist voll oder nicht verfügbar. Bitte ein Backup erstellen.'],
        'gemeldet wird trotzdem': [['load {"choice":"replace"}'], ['b']], 'beschädigt: leer, keine Kachel': [0, false], 'Backup geladen': [[{ id: 'b', title: 'drüben' }], '{"items":[{"id":"a"'] });
    }, behaviour],
    ['Wann die Kachel steht', async t => {
      await table(t, 'APD-74 Kachel', async () => {
        const out = {}, now = Date.now(), day = 864e5, shown = (last, items = [{ id: 'a' }]) => { const x = make({ items, settings: last ? { lastBackup: last } : {} }), box = document.createElement('div'); box.innerHTML = x.b.tileHtml(); return [box.querySelector('.bhint > div')?.textContent ?? null, x.b.today, x.b.last === (last || 0), box.querySelectorAll('.side-foot > .ad-pathmonitor-line').length, x.b.menuItems().map(i => `${i.label}|${i.sub ?? ''}|${Boolean(i.disabled)}|${i.icon}`)[0]]; };
        out.nie = shown(0); out.gestern = shown(now - day); out.heute = shown(now); out['heute 0:00'] = shown(new Date().setHours(0, 0, 0, 0)); out['gestern 23:59:59'] = shown(new Date().setHours(0, 0, 0, 0) - 1000); out['leere Liste'] = shown(0, []); return out;
      }, { nie: [NONE, false, true, 1, `Backup erstellen|${NONE}|false|save`], gestern: ['Letztes Backup erstellt am 18.11.2026 um 14:07', false, true, 1, 'Backup erstellen|Letztes Backup erstellt am 18.11.2026 um 14:07|false|save'], heute: [null, true, true, 1, `Backup erstellen|${LAST}|false|save`], 'heute 0:00': [null, true, true, 1, 'Backup erstellen|Letztes Backup erstellt am 19.11.2026 um 00:00|false|save'],
        'gestern 23:59:59': ['Letztes Backup erstellt am 18.11.2026 um 23:59', false, true, 1, 'Backup erstellen|Letztes Backup erstellt am 18.11.2026 um 23:59|false|save'], 'leere Liste': [null, false, true, 1, `Backup erstellen|${NONE}|true|save`] });
    }, behaviour],
    // Alter Fehler: Folgt open() auf ein open(), das nicht gemeldet hat, dass es zu Ende ist, bleibt die zweite Schaltfläche ohne Blau (Stand-Datei Gruppe E)
    ['Schaltfläche blau, bis es zu Ende ist', async t => {
      await table(t, 'Ablauf', async () => {
        const out = {}, x = make({ items: [{ id: 'a' }] }), click = x.input.click; let asked = 0; x.input.click = () => { asked++; }; x.b.open('#bkBuMehr'); await wait(); out['Dateiauswahl offen'] = [asked, held()]; x.input.dispatchEvent(new Event('cancel')); await wait(); out.abgebrochen = held();
        x.b.open('#bkBuMehr'); x.b.open('#bkBuErinnerung'); await wait(); out['zweimal geöffnet, nichts bleibt hängen'] = AD.sourcehighlight.heldItems.map(e => e.id); x.input.dispatchEvent(new Event('change')); await wait(); out['ohne Datei zurück'] = held(); x.input.click = click;
        out.Dateiauswahl = [x.input.type, x.input.accept, x.input.hidden]; let end; AD.presentation.present('activity', () => new Promise(r => { end = r; }), { sourceItem: '#bkBuErinnerung' }); const text = await x.b.create('#bkBuMehr', { inBox: true }); out['läuft schon etwas, sichert sie ohne Blau'] = [text.startsWith('✅'), AD.sourcehighlight.heldItems.map(e => e.id)]; end(); await wait(); out.danach = held(); return out;
      }, { 'Dateiauswahl offen': [1, 1], abgebrochen: 0, 'zweimal geöffnet, nichts bleibt hängen': [], 'ohne Datei zurück': 0, Dateiauswahl: ['file', 'application/json,.json', true], 'läuft schon etwas, sichert sie ohne Blau': [true, ['bkBuErinnerung']], danach: 0 });
    }, behaviour],
    ['Um 0:00', async t => {
      t.is('APD-74 onDayChange: um 0:00 einmal, bei der Rückkehr nur am neuen Tag', await t.page.evaluate(() => { const out = []; let n = 0; AD.onDayChange(() => n++); document.dispatchEvent(new Event('visibilitychange')); out.push(n); const left = new Date().setHours(24, 0, 0, 0) - Date.now(); window.__timers.elapse(left - 1000); out.push(n); window.__timers.elapse(3000); out.push(n); document.dispatchEvent(new Event('visibilitychange')); out.push(n); window.__timers.elapse(864e5); out.push(n); return out; }), [0, 0, 1, 1, 2]);
      const h = backupHandle(t.page, t.settle); await h.forget(); await t.settle(); await t.events();
    }, behaviour],
    ['Schnittstelle', async t => { await table(t, 'on', async () => { const x = make({ items: [{ id: 'a' }] }), seen = [], off = x.b.on('change', () => seen.push('change')); x.b.on('gibtesnicht', () => {})(); x.b.on('change', 'keine Funktion')(); await x.b.create(null, { inBox: true }); off(); await x.b.create(null, { inBox: true }); return { abgemeldet: seen, 'ohne Einträge und storage': AD.createBackup && [x.b.last > 0, x.b.today] }; }, { abgemeldet: ['change'], 'ohne Einträge und storage': [true, true] }); }, behaviour],
  ],
  counterchecks: {
    rule: { red: ['test'], both: true, file: 'beans/backup/bean.js', from: "if (result === 'shared' || result === 'downloaded') {", to: "if (result !== 'error') {", steps: ['Teilen-Menü offen', 'Backup erstellt', 'Fenster zu', 'Mehr-Menü danach', 'Aus dem Menü, abgebrochen'] },
    behaviour: { red: ['test', 'compare', 'picture'], file: 'beans/backup/bean.js', from: "empty() || today() ? ''", to: "empty() ? ''", steps: ['Teilen-Menü offen', 'Backup erstellt'] },
    structure: { red: ['compare'], file: 'beans/backup/bean.js', from: "hidden: true });", to: "hidden: true, multiple: true });", steps: ['Kachel'] },
    appearance: { red: ['picture'], file: 'beans/backup/bean.css', from: '.bhint button { color: var(--ink);', to: '.bhint button { color: var(--muted);', steps: ['Kachel in der Liste'] },
  },
};
