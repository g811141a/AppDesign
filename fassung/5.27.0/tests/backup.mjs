// AppDesign 4.34.0 · Prüfung von ‚Backup erstellen‘ und ‚Backup laden‘ (Regeln R-9.1, R-9.2; Designrichtlinie allgemein 15.19).
// Bedient die App wie ein Mensch: Mehr-Menü der Seitenleiste → Backup erstellen → Meldung; Backup laden → Abfrage mit Kacheln →
// Abbrechen; unlesbare Datei → Meldung. Seit 4.34.0 (APD-74): die Backup-Kachel steht nur, solange heute kein Backup erstellt wurde –
// nach dem Backup ist sie weg, ‚Letztes Backup …‘ steht mit heutigem Datum im Mehr-Menü. Einbinden im Prüfskript der App:
//   import { checkBackup } from '../../AppDesign/tests/backup.mjs';
//   const fehler = await checkBackup(page, { menu: '#sideMore', list: 'trips', where: 'iPad' });   // [] = alles richtig
import { readFileSync } from 'node:fs';
import { dateinameFehler } from './hig.mjs';
import { checkDateiname } from './ablauf.mjs';
export async function checkBackup(page, { menu = '#sideMore', list, dateiname = true, where = '' }) {
  const errors = [], E = t => errors.push(`${where ? where + ': ' : ''}${t}`);
  const openMenu = async () => { await page.click(menu); await page.waitForTimeout(200); };
  const closeMsg = async () => { if (await page.locator('#msg[open]').count()) { await page.click('#msg [data-x]'); await page.waitForTimeout(200); } };
  // 1. Mehr-Menü: ‚Backup erstellen‘ mit grauer Zeile ‚Letztes Backup …‘, darunter ‚Backup laden‘ (R-9.1)
  await openMenu();
  const items = await page.locator('.menu .mi').evaluateAll(els => els.map(e => ({ text: e.textContent.trim() + (e.nextElementSibling?.classList.contains('sub') ? e.nextElementSibling.textContent.trim() : ''), icon: !!e.querySelector('svg') })));
  const iSave = items.findIndex(i => i.text.startsWith('Backup erstellen')), iLoad = items.findIndex(i => i.text.startsWith('Backup laden'));
  if (iSave < 0 || iLoad !== iSave + 1) E('R-9.1 Mehr-Menü: ‚Backup erstellen‘ und direkt darunter ‚Backup laden‘ fehlen');
  else {
    if (!/Backup erstellen(Letztes Backup erstellt am \d\d\.\d\d\.\d{4} um \d\d:\d\d|Noch kein Backup erstellt\.)/.test(items[iSave].text)) E(`R-9.1 graue Zeile unter ‚Backup erstellen‘ fehlt oder falsch: ‚${items[iSave].text}‘`);
    if (!items[iSave].icon || !items[iLoad].icon) E('R-9.1 Icons vor ‚Backup erstellen‘/‚Backup laden‘ fehlen');
  }
  // 2. Backup erstellen → Datei ‚Ω Backup <App> JJJJ.MM.TT hh.mm.json‘ mit Zeitpunkt und Gerät, Meldung ‚Backup‘, Kachel weg (APD-74)
  // Dateiname direkt beim Weitergeben mitlesen (der Testbrowser meldet ihn bei Downloads aus lokalen Dateien nicht).
  await page.evaluate(() => { window.__shared = []; const orig = AD.shareFiles; AD.shareFiles = files => { window.__shared.push(...files.map(f => f.name)); return orig(files); }; });
  const [download] = await Promise.all([page.waitForEvent('download', { timeout: 5000 }).catch(() => null), page.locator('.menu .mi', { hasText: 'Backup erstellen' }).click()]);
  await page.waitForTimeout(400);
  let content = null;
  if (!download) E('R-9.1 Backup erstellen liefert keine Datei');
  else {
    const name = (await page.evaluate(() => window.__shared))[0] || '';
    if (!/^Ω Backup .+ \d{4}\.\d\d\.\d\d \d\d\.\d\d\.json$/.test(name)) E(`R-9.1 Dateiname ‚${name}‘ nicht ‚Ω Backup <App> JJJJ.MM.TT hh.mm.json‘`);
    dateinameFehler(name).forEach(E);   // seit 4.52.0 (R-10.7, APD-40/B-8)
    content = readFileSync(await download.path(), 'utf8');
    const d = JSON.parse(content);
    if (!d.savedAt || !d.savedOn || !Array.isArray(d[list])) E('R-9.1 Backup ohne Zeitpunkt, Gerät oder Daten');
  }
  const msg = await page.locator('#msg[open]').count() ? await page.locator('#msg').evaluate(m => ({ title: m.querySelector('h3')?.textContent, text: m.querySelector('.ad-alert-message')?.textContent })) : null;
  if (!msg || msg.title !== 'Backup' || !msg.text.startsWith('✅')) E('R-9.1 nach dem Backup fehlt das kleine Fenster ‚Backup‘ mit ✅');
  await closeMsg();
  if (download) {
    if (await page.locator('#side .bhint').count()) E('R-9.1 Backup-Kachel steht nach dem Backup noch da (soll verschwinden, APD-74)');
    await openMenu();
    const heute = await page.evaluate(() => { const d = new Date(), two = n => String(n).padStart(2, '0'); return `${two(d.getDate())}.${two(d.getMonth() + 1)}.${d.getFullYear()}`; });
    const sub = await page.locator('.menu .mi', { hasText: 'Backup erstellen' }).evaluate(e => e.nextElementSibling?.classList.contains('sub') ? e.nextElementSibling.textContent.trim() : '').catch(() => '');
    if (!sub.includes(`Letztes Backup erstellt am ${heute} um`)) E(`R-9.1 Mehr-Menü nach dem Backup: ‚Letztes Backup erstellt am ${heute} um …‘ fehlt (gesehen: ‚${sub}‘)`);
    await page.keyboard.press('Escape'); await page.waitForTimeout(200);
    if (await page.locator('.menu').count()) { await page.mouse.click(5, 5); await page.waitForTimeout(200); }
  }
  // 3. Backup laden → Abfrage: Text ‚Backup vom …‘, je eine Kachel Abgleichen/Ersetzen mit Erklärung in gleicher Schrift, darunter Abbrechen (R-9.2)
  const before = await page.evaluate(() => JSON.stringify(localStorage));
  const load = async (name, buffer) => { await openMenu(); const [ch] = await Promise.all([page.waitForEvent('filechooser'), page.locator('.menu .mi', { hasText: 'Backup laden' }).click()]);
    await ch.setFiles({ name, mimeType: 'application/json', buffer }); await page.waitForTimeout(400); };
  if (content) {
    await load('backup.json', Buffer.from(content));
    const pop = await page.locator('.pop').evaluate(p => {
      const head = p.querySelector(':scope > p'), tiles = [...p.querySelectorAll('.tile')], rest = [...p.querySelectorAll('.btns button')], b = p.getBoundingClientRect();
      const fs = e => getComputedStyle(e).fontSize;
      return { head: head?.innerHTML || '', tiles: tiles.map(t => ({ text: t.querySelector('p')?.textContent || '', fs: t.querySelector('p') ? fs(t.querySelector('p')) : '', btn: t.querySelector('button')?.textContent, cls: t.querySelector('button')?.className, after: !!t.querySelector('p + button') })),
        headFs: head ? fs(head) : '', rest: rest.map(x => x.textContent), inside: b.top >= 0 && b.bottom <= innerHeight && b.left >= 0 && b.right <= innerWidth };
    }).catch(() => null);
    if (!pop) E('R-9.2 nach der Dateiauswahl erscheint keine Abfrage');
    else {
      if (!/Backup vom <b>\d\d\.\d\d\.\d{4} um \d\d:\d\d<\/b>/.test(pop.head)) E('R-9.2 Text ‚Backup vom …‘ oben fehlt');
      if (pop.tiles.length !== 2 || pop.tiles[0].btn !== 'Abgleichen' || pop.tiles[1].btn !== 'Ersetzen') E('R-9.2 nicht je eine Kachel für Abgleichen und Ersetzen');
      else {
        if (!/primary/.test(pop.tiles[0].cls) || !/danger-text/.test(pop.tiles[1].cls)) E('R-9.2 Abgleichen nicht blau gefüllt bzw. Ersetzen nicht in roter Schrift');
        if (pop.tiles.some(t => !t.text || !t.after)) E('R-9.2 Erklärung fehlt oder steht nicht über der Schaltfläche');
        if (pop.tiles.some(t => t.fs !== pop.headFs)) E(`R-9.2 Erklärung nicht in derselben Schrift wie ‚Backup vom …‘ (${pop.tiles.map(t => t.fs).join('/')} statt ${pop.headFs})`);
      }
      if (pop.rest.join('|') !== 'Abbrechen') E('R-9.2 unter den Kacheln nicht nur ‚Abbrechen‘');
      if (!pop.inside) E('R-9.2/R-4.5 Abfrage nicht ganz auf dem Bildschirm');
    }
    await page.locator('.pop button', { hasText: 'Abbrechen' }).click().catch(() => {}); await page.waitForTimeout(250);
    if (await page.evaluate(() => JSON.stringify(localStorage)) !== before) E('R-9.2 ‚Abbrechen‘ hat Daten geändert');
  }
  // 4. Unlesbare Datei → kleines Fenster ‚Backup laden‘ mit ⚠️ und Grund
  await load('kaputt.json', Buffer.from('kein Backup'));
  const bad = await page.locator('#msg[open]').count() ? await page.locator('#msg').evaluate(m => ({ title: m.querySelector('h3')?.textContent, text: m.querySelector('.ad-alert-message')?.textContent })) : null;
  if (!bad || bad.title !== 'Backup laden' || !bad.text.startsWith('⚠️') || !/konnte nicht gelesen werden/.test(bad.text)) E('R-9.2 unlesbare Datei: kein kleines Fenster ‚Backup laden‘ mit ⚠️ und Grund');
  await closeMsg();
  // 5. Backup-Kachel nur, solange heute noch kein Backup erstellt wurde und es Einträge gibt; die Offline-Zeile steht immer im Fuß (APD-74)
  const { jetzt, gestern } = await page.evaluate(() => { const g = new Date(); g.setDate(g.getDate() - 1); return { jetzt: Date.now(), gestern: g.getTime() }; });
  const f = (await kachelHtml(page, [[0], [gestern], [jetzt], [0, true]])).map(h => ({ kachel: h.includes('class="bhint"'), zeile: h.includes('class="ad-pathmonitor-line"') }));
  if (!f[0].kachel || !f[1].kachel) E('R-9.1 Backup-Kachel fehlt, obwohl heute noch kein Backup erstellt wurde');
  if (f[2].kachel) E('R-9.1 Backup-Kachel steht, obwohl heute schon ein Backup erstellt wurde');
  if (f[3].kachel) E('R-9.1 Backup-Kachel steht bei leerer Liste');
  if (f.some(x => !x.zeile)) E('R-1.5 Offline-Zeile fehlt im Fuß (auch ohne Kachel und bei leerer Liste)');
  if (await page.evaluate(() => typeof AD.onDayChange !== 'function')) E('R-9.1 onDayChange fehlt (Kachel kommt um 0:00 nicht wieder)');
  // 6. Seit 4.57.0 (APD-116, R-10.8): Dateiname im Fenster ‚Backup‘ allein in einer Zeile unter dem Satz – geteilt, abgebrochen, Fehler und ohne
  // Teilen-Menü (heruntergeladen), Textgröße l, xxxl, ax3 (checkDateiname)
  if (dateiname) errors.push(...await checkDateiname(page, { where, name: /^Ω Backup .+ \d{4}\.\d\d\.\d\d \d\d\.\d\d\.json$/, ausloesen: async () => {
    if (await page.locator('.menu').count()) { await page.keyboard.press('Escape'); await page.waitForTimeout(200); }
    await openMenu(); await page.locator('.menu .mi', { hasText: 'Backup erstellen' }).click(); } }));
  return errors;
}
// Fuß der Liste (tileHtml) eigener Exemplare der AD-Bean backup mit nachgebildetem storage, je Fall [lastBackup, leer] – seit 5.20.0 (APD-136 Paket 4), bis 5.19.0
// AD.backupTileHtml(ms, leer). Die Exemplare hinterlassen in der Seite nichts: kein Hörer für #hintBackup am Dokument, keine Dateiauswahl.
export const kachelHtml = (p, faelle) => p.evaluate(faelle => {
  const vorher = new Set(document.querySelectorAll('input[data-ad-bean="backup"]'));
  document.addEventListener = () => {};
  try {
    return faelle.map(([lastBackup, leer]) => AD.createBackup({ app: 'Prüfung', storage: { data: { settings: { lastBackup }, items: leer ? [] : [{ id: 'x' }] } }, sync: null, list: 'items' }).tileHtml());
  } finally { delete document.addEventListener; document.querySelectorAll('input[data-ad-bean="backup"]').forEach(i => { if (!vorher.has(i)) i.remove(); }); }
}, faelle);
// APD-145/T-8 (seit 5.0.0, Namensraum AD): ein Backup aus einer älteren App-Version (vorlage.backup, erzeugt mit dieser Version) lädt mit ‚Ersetzen‘ mit
// denselben Daten – die Liste im Speicher der App (schluessel) gleicht danach der Liste der älteren Version (vorlage.speicher).
//   t.liste(await checkBackupAlt(p, { list: 'trips', schluessel: 'reiselogbuch.v1', vorlage: new URL('alt-3.59.3.json', import.meta.url) }));
export async function checkBackupAlt(page, { menu = '#sideMore', list, schluessel, vorlage, where = '' }) {
  const errors = [], E = t => errors.push(`${where ? where + ': ' : ''}R-9.2 APD-145/T-8 ${t}`);
  const v = JSON.parse(readFileSync(vorlage, 'utf8'));
  const kanon = x => JSON.stringify(x, (k, w) => w && typeof w === 'object' && !Array.isArray(w) ? Object.fromEntries(Object.entries(w).sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0)) : w);
  await page.click(menu); await page.waitForTimeout(200);
  const [ch] = await Promise.all([page.waitForEvent('filechooser'), page.locator('.menu .mi', { hasText: 'Backup laden' }).click()]);
  await ch.setFiles({ name: 'Ω Backup alt.json', mimeType: 'application/json', buffer: Buffer.from(v.backup) }); await page.waitForTimeout(400);
  const ersetzen = page.locator('.pop .tile button', { hasText: 'Ersetzen' });
  if (!await ersetzen.count()) { E(`Backup aus ${v.app}: keine Abfrage mit ‚Ersetzen‘`); return errors; }
  await ersetzen.click(); await page.waitForTimeout(600);
  if (await page.locator('#msg[open]').count()) { await page.click('#msg [data-x]').catch(() => {}); await page.waitForTimeout(200); }
  const jetzt = JSON.parse(await page.evaluate(k => localStorage.getItem(k), schluessel) || 'null');
  if (kanon(jetzt?.[list]) !== kanon(v.speicher[list])) E(`Backup aus ${v.app} (AppDesign ${v.appdesign}) lädt mit ‚Ersetzen‘ nicht mit denselben Daten (${list})`);
  return errors;
}
// Seit 5.11.0 (APD-142 Schritt 4, AD-Beans storage und backup; Testfall-Liste arbeit/APD-142 0040 Möglichkeiten backup und storage.md Abschnitt 3):
// backupLaden – lädt content (Text der Datei) über das Mehr-Menü mit ‚Abgleichen‘ bzw. ‚Ersetzen‘ und schließt das Ergebnis; → false, wenn keine Abfrage kam.
export async function backupLaden(page, { menu = '#sideMore', content, wahl = 'Abgleichen', name = 'Ω Backup Probe.json' }) {
  await page.click(menu); await page.waitForTimeout(200);
  const [ch] = await Promise.all([page.waitForEvent('filechooser'), page.locator('.menu .mi', { hasText: 'Backup laden' }).click()]);
  await ch.setFiles({ name, mimeType: 'application/json', buffer: Buffer.from(content) }); await page.waitForTimeout(400);
  const knopf = page.locator('.pop .tile button', { hasText: wahl });
  if (!await knopf.count()) return false;
  await knopf.click(); await page.waitForTimeout(600);
  for (let i = 0; i < 3 && await page.locator('#msg[open]').count(); i++) { await page.click('#msg [data-x]').catch(() => {}); await page.waitForTimeout(250); }
  return true;
}
// APD-142/T-27 (seit 5.11.0, R-9.2, 15.19 ‚Werte je Gerät‘): ‚Letztes Backup‘ gilt je Gerät – ein Backup mit einem anderen lastBackup ändert ihn weder mit
// ‚Abgleichen‘ noch mit ‚Ersetzen‘ (der Speicher der App, schluessel). Gegenprobe pruefseite:geraet (die AD-Bean backup setzt die Werte je Gerät nicht zurück).
//   t.liste(await checkBackupGeraet(p, { list: 'trips', schluessel: 'reiselogbuch.v1', where: t.ort }));
export async function checkBackupGeraet(page, { menu = '#sideMore', list, schluessel, where = '' }) {
  const errors = [], E = t => errors.push(`${where ? where + ': ' : ''}R-9.2 APD-142/T-27 ${t}`);
  const hier = new Date('2026-03-01T09:15:00').getTime(), dort = new Date('2026-02-01T18:40:00').getTime();
  // dieses Gerät: lastBackup = hier (über den Speicher, dann neu laden)
  await page.evaluate(([k, at]) => { const d = JSON.parse(localStorage.getItem(k) || '{}'); d.settings = { ...(d.settings || {}), lastBackup: at }; localStorage.setItem(k, JSON.stringify(d)); }, [schluessel, hier]);
  await page.reload(); await page.waitForTimeout(500);
  const datei = await page.evaluate(([k, at]) => { const d = JSON.parse(localStorage.getItem(k)); d.settings = { ...d.settings, lastBackup: at }; return JSON.stringify({ ...d, savedAt: at, savedOn: 'iPhone' }); }, [schluessel, dort]);
  if (!(JSON.parse(datei)[list] || []).length) E(`die App hat keine Einträge in ${list} – nichts zu laden`);
  for (const wahl of ['Abgleichen', 'Ersetzen']) {
    if (!await backupLaden(page, { menu, content: datei, wahl })) { E(`Backup laden: keine Abfrage mit ‚${wahl}‘`); continue; }
    const jetzt = await page.evaluate(k => JSON.parse(localStorage.getItem(k) || '{}').settings?.lastBackup ?? null, schluessel);
    if (jetzt !== hier) E(`nach ‚${wahl}‘ ist ‚Letztes Backup‘ ${jetzt ? new Date(jetzt).toISOString() : 'leer'} statt ${new Date(hier).toISOString()} dieses Geräts (aus der Datei: ${new Date(dort).toISOString()})`);
  }
  return errors;
}
// APD-142/T-32 (seit 5.11.0, R-9.1, AD-Bean storage): Speicher voll – setItem wirft QuotaExceededError. AD.storage.save() gibt false zurück und zeigt das
// Fenster ‚Speichern fehlgeschlagen‘ mit dem Text; ebenso eine Änderung über die Oberfläche (Mehr-Menü → Darstellung → Dunkel); der Speicher (schluessel)
// bleibt unverändert. Danach gilt wieder die Darstellung ‚Automatisch‘. Gegenprobe pruefseite:speicher (Meldung in storage.save entfernt).
//   t.liste(await checkSpeicherVoll(p, { schluessel: 'reiselogbuch.v1', where: t.ort }));
export const SPEICHER_VOLL = { title: 'Speichern fehlgeschlagen', text: 'Der Speicher ist voll oder nicht verfügbar. Bitte ein Backup erstellen.' };
export async function checkSpeicherVoll(page, { menu = '#sideMore', schluessel, where = '' }) {
  const errors = [], E = t => errors.push(`${where ? where + ': ' : ''}R-9.1 APD-142/T-32 ${t}`);
  const meldung = async was => {
    await page.waitForSelector('#msg[open]', { timeout: 3000 }).catch(() => {});
    const m = await page.locator('#msg[open]').count() ? await page.locator('#msg').evaluate(d => ({ title: d.querySelector('h3')?.textContent || '', text: d.querySelector('.ad-alert-message')?.textContent || '' })) : null;
    if (!m || m.title !== SPEICHER_VOLL.title || m.text.trim() !== SPEICHER_VOLL.text) E(`${was}: kein Fenster ‚${SPEICHER_VOLL.title}‘ mit ‚${SPEICHER_VOLL.text}‘ (gesehen: ${m ? `‚${m.title}‘ – ‚${m.text.trim()}‘` : 'keins'})`);
    for (let i = 0; i < 3 && await page.locator('#msg[open]').count(); i++) { await page.click('#msg [data-x]').catch(() => {}); await page.waitForTimeout(250); }
  };
  const vorher = await page.evaluate(k => localStorage.getItem(k), schluessel);
  await page.evaluate(() => { window.__setItem = Storage.prototype.setItem; Storage.prototype.setItem = function () { throw new DOMException('Speicher voll', 'QuotaExceededError'); }; });
  try {
    const r = await page.evaluate(() => AD.storage ? AD.storage.save() : 'AD.storage fehlt');
    if (r !== false) E(`AD.storage.save() ergibt ${JSON.stringify(r)} statt false`);
    if (r !== 'AD.storage fehlt') await meldung('AD.storage.save()');
    await page.click(menu); await page.waitForTimeout(200);
    await page.locator('.menu .mi', { hasText: 'Darstellung' }).click(); await page.waitForTimeout(250);
    await page.locator('.menu .mi', { hasText: 'Dunkel' }).last().click(); await page.waitForTimeout(250);
    await meldung('Darstellung → Dunkel');
    if (await page.locator('.menu').count()) { await page.keyboard.press('Escape'); await page.waitForTimeout(200); }
    if (await page.locator('.menu').count()) { await page.keyboard.press('Escape'); await page.waitForTimeout(200); }
    if (await page.evaluate(k => localStorage.getItem(k), schluessel) !== vorher) E('der Speicher hat sich geändert, obwohl Speichern fehlschlug');
  } finally {
    await page.evaluate(() => { if (window.__setItem) Storage.prototype.setItem = window.__setItem; });
  }
  // aufräumen: wieder ‚Automatisch‘ (jetzt gespeichert)
  await page.click(menu); await page.waitForTimeout(200);
  await page.locator('.menu .mi', { hasText: 'Darstellung' }).click(); await page.waitForTimeout(250);
  await page.locator('.menu .mi', { hasText: 'Automatisch' }).last().click(); await page.waitForTimeout(250);
  for (let i = 0; i < 2 && await page.locator('.menu').count(); i++) { await page.keyboard.press('Escape'); await page.waitForTimeout(200); }
  return errors;
}

// Seit 5.24.0 (0072, Datensicherheit): ein unlesbarer Speicher wird nie still überschrieben – nach dem ersten Speichern liegt der alte Text wörtlich unter
// `<schluessel>.unreadable`, eine frühere Kopie bleibt; passt die Kopie nicht in den Speicher, meldet save() false und der alte Text bleibt stehen.
//   t.liste(await checkSpeicherUnlesbar(p, { list: 'trips', schluessel: 'reiselogbuch.v1', where: t.ort }));
export async function checkSpeicherUnlesbar(page, { list, schluessel, where = '' }) {
  const errors = [], E = t => errors.push(`${where ? where + ': ' : ''}R-9.1 0072 ${t}`);
  const vorher = await page.evaluate(k => localStorage.getItem(k), schluessel);
  const setze = raw => page.evaluate(([k, raw]) => { for (const x of Object.keys(localStorage)) if (x.startsWith(k)) localStorage.removeItem(x); if (raw !== null) localStorage.setItem(k, raw); }, [schluessel, raw]);
  const start = async (raw, leeren = true) => { if (leeren) await setze(raw); else await page.evaluate(([k, raw]) => localStorage.setItem(k, raw), [schluessel, raw]); await page.reload(); await page.waitForTimeout(300); };
  const kopien = () => page.evaluate(k => Object.keys(localStorage).filter(x => x.startsWith(`${k}.unreadable`)).sort().map(x => localStorage.getItem(x)), schluessel);
  const gut = JSON.stringify({ settings: {}, [list]: [{ id: 'q', title: 'Eintrag', start: '2026-08-24', end: '2026-08-28' }] }), kaputt = gut.slice(0, -9);
  try {
    await start(kaputt);
    if (await page.evaluate(k => localStorage.getItem(k), schluessel) !== kaputt) E('der unlesbare Text ist schon beim Start überschrieben');
    // seit 5.25.0 (APD-198/T-1): die App sagt es
    const hinweis = () => page.evaluate(() => [...document.querySelectorAll('dialog[open]')].map(d => d.innerText.replace(/\s+/g, ' ').trim()).join(' | '));
    if (!/Daten nicht lesbar.*Kopie bleibt auf diesem Gerät erhalten.*letztes Backup laden/.test(await hinweis())) E(`APD-198/T-1 kein Hinweis ‚Daten nicht lesbar‘ (offen: ‚${(await hinweis()).slice(0, 60)}‘)`);
    await page.keyboard.press('Escape'); await page.waitForTimeout(300);
    // voller Speicher: die Kopie passt nicht
    const voll = await page.evaluate(k => { const alt = Storage.prototype.setItem; Storage.prototype.setItem = function () { throw new DOMException('Speicher voll', 'QuotaExceededError'); };
      try { return [AD.storage.save(), localStorage.getItem(k)]; } finally { Storage.prototype.setItem = alt; } }, schluessel);
    if (voll[0] !== false || voll[1] !== kaputt) E(`Speicher unlesbar und voll: save() ergibt ${voll[0]}, der alte Text ist ${voll[1] === kaputt ? 'noch da' : 'weg'}`);
    await page.evaluate(() => { AD.storage.save(); AD.storage.save(); });
    let k = await kopien(); if (k.length !== 1 || k[0] !== kaputt) E(`nach dem Speichern liegt der alte Text nicht genau einmal beiseite (${k.length} Kopien)`);
    if (!await page.evaluate(k => { try { return !!JSON.parse(localStorage.getItem(k)); } catch (e) { return false; } }, schluessel)) E('nach dem Speichern ist der Speicher weiter unlesbar');
    // ein zweites Mal unlesbar: die erste Kopie bleibt
    await start(`${kaputt}#2`, false); await page.evaluate(() => AD.storage.save());
    k = await kopien(); if (k.length !== 2 || !k.includes(kaputt) || !k.includes(`${kaputt}#2`)) E(`zum zweiten Mal unlesbar: ${k.length} Kopien statt beider`);
    // ein kaputter Eintrag (leer): die übrigen bleiben sichtbar, der ganze Text liegt beiseite – wenn normalize der App ihn nicht selbst verträgt
    const mitKaputtem = JSON.stringify({ ...JSON.parse(gut), [list]: [null, ...JSON.parse(gut)[list]] });
    await start(mitKaputtem);
    const vertraegt = await page.evaluate(t => { try { AD.storage.normalize(JSON.parse(t)); return true; } catch (e) { return false; } }, mitKaputtem);
    const ids = await page.evaluate(list => AD.storage.data[list].map(x => x?.id).join(), list); await page.evaluate(() => AD.storage.save()); k = await kopien();
    if (ids !== 'q') E(`ein kaputter Eintrag: sichtbar ‚${ids}‘ statt ‚q‘`);
    if (!vertraegt && k[0] !== mitKaputtem) E('ein kaputter Eintrag: der alte Text liegt nicht beiseite');
    // lesbar: keine Kopie
    await start(gut); if (/Daten nicht lesbar/.test(await hinweis())) E('APD-198/T-1 Hinweis, obwohl der Speicher lesbar ist');
    await page.evaluate(() => AD.storage.save());
    if ((await kopien()).length) E('Kopie, obwohl der Speicher lesbar war');
  } finally { await setze(vorher); await page.reload(); await page.waitForTimeout(300); }
  return errors;
}

// Seit 5.25.0 (APD-196/T-1): zwei offene Fenster derselben App überschreiben sich nicht – beide Änderungen bleiben, auch wenn eines etwas leert oder löscht.
// Danach steht die Uhr der Seite wenige Sekunden weiter (page.clock).
//   t.liste(await checkZweiFenster(p, { list: 'trips', sub: 'days', schluessel: 'reiselogbuch.v1', where: t.ort }));
export async function checkZweiFenster(page, { list, sub, schluessel, where = '' }) {
  const errors = [], E = t => errors.push(`${where ? where + ': ' : ''}R-9.1 APD-196/T-1 ${t}`);
  const vorher = await page.evaluate(k => localStorage.getItem(k), schluessel), url = page.url();
  const setze = raw => page.evaluate(([k, raw]) => { for (const x of Object.keys(localStorage)) if (x.startsWith(k)) localStorage.removeItem(x); if (raw !== null) localStorage.setItem(k, raw); }, [schluessel, raw]);
  const start = JSON.stringify({ settings: {}, [list]: [{ id: 'q', title: 'Fenster', start: '2026-08-24', end: '2026-08-28', [sub]: {} }, { id: 'r', title: 'Zweite', start: '2026-09-01', end: '2026-09-02', [sub]: {} }] });
  // Seit 5.26.0: WebKit reicht localStorage unter Last bis zu 7 ms verzögert an das andere Fenster weiter (gemessen, 9 von 400) – nach jedem Schreiben erst weiter, wenn beide
  // Fenster denselben Text lesen; nach 2 s ist das ein Fehler
  const roh = p => p.evaluate(k => localStorage.getItem(k), schluessel);
  const gleich = async p => { const soll = await roh(p), q = p === page ? zweite : page; for (let i = 0; i < 40; i++) { if (await roh(q) === soll) return; await new Promise(r => setTimeout(r, 50)); } E('das andere Fenster sieht den gespeicherten Stand nach 2 s nicht'); };
  const schreib = async (p, key, text) => { await p.evaluate(([list, sub, key, text]) => { const e = AD.storage.data[list].find(x => x.id === 'q'); if (text === null) delete e[sub][key]; else e[sub][key] = { program: text }; return AD.storage.save(); }, [list, sub, key, text]); await gleich(p); };
  const lies = async () => { const d = JSON.parse(await page.evaluate(k => localStorage.getItem(k), schluessel)); return { ids: d[list].map(x => x.id).sort().join(), tage: Object.entries(d[list].find(x => x.id === 'q')?.[sub] || {}).map(([k, v]) => `${k.slice(8)}=${v.program || ''}`).sort().join() }; };
  let zweite = null, uhr = await page.evaluate(() => Date.now());
  const weiter = () => page.clock.setFixedTime(uhr += 1000);   // jede Änderung bekommt einen eigenen Zeitpunkt, auch wenn die Prüfung die Uhr angehalten hat
  try {
    await setze(start); await page.reload(); await page.waitForTimeout(300);
    zweite = await page.context().newPage(); await zweite.goto(url); await zweite.waitForTimeout(300);
    await schreib(page, '2026-08-24', 'eins'); await weiter();
    await schreib(zweite, '2026-08-25', 'zwei'); await weiter();
    let d = await lies(); if (d.tage !== '24=eins,25=zwei') E(`zwei Fenster: gespeichert ‚${d.tage}‘ statt beider Änderungen`);
    await schreib(page, '2026-08-26', 'drei'); await weiter();
    await zweite.evaluate(list => { const s = AD.storage; s.data[list] = s.data[list].filter(x => x.id !== 'r'); s.save(); }, list); await gleich(zweite); await weiter();
    await schreib(page, '2026-08-24', null); await weiter(); await schreib(zweite, '2026-08-27', 'vier');
    d = await lies(); if (d.tage !== '25=zwei,26=drei,27=vier' || d.ids !== 'q') E(`zwei Fenster, geleert und gelöscht: gespeichert ‚${d.tage}‘, Einträge ‚${d.ids}‘ statt ‚25=zwei,26=drei,27=vier‘ und ‚q‘`);
    await zweite.close(); zweite = null;
  } finally { await zweite?.close(); await setze(vorher); await page.reload(); await page.waitForTimeout(300); }
  return errors;
}
