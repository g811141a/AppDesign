// APD-142 Abschnitt 4 (Betragsfeld verliert Ziffern) – Nachweis der Sitzung AppDesign 0060: Reiselogbuch 3.73.0 heute und mit der vorgeschlagenen
// Behebung (nur zur Laufzeit eingesetzt, die App bleibt unverändert). Gesamtausgaben und Preis, iPad und iPhone, Chromium und WebKit. Aufruf: node '<diese Datei>'
import { createRequire } from 'module';
const pw = createRequire('/home/user/ReiseLogBuch/tests/')('playwright');
const trip = { id: 'a', title: 'Australien', participants: 'G', start: '2026-08-24', end: '2026-08-26', transport: ['flug'], foodColumn: true, moodColumn: true, quarterColumn: true, priceOn: true, kosten: 234,
  days: { '2026-08-24': { program: 'x', quarter: 'Hotel A', place: 'Cairns', price: 234 } } };
const FIX = `window.bindMoney = function (inp, get, set) {
  inp.oninput = () => {
    const digits = inp.value.slice(0, inp.selectionStart ?? inp.value.length).replace(/[^\\d,]/g, '').length;
    const raw = inp.value.replace(/[^\\d,]/g, '');
    const [i, ...rest] = raw.split(',');
    const zeros = i.length - i.replace(/^0+(?=\\d)/, '').length;
    const int = i.replace(/^0+(?=\\d)/, '').slice(0, 9);
    const dec = rest.join('').slice(0, 2);
    const hasComma = raw.includes(',');
    set(int || dec ? Number(\`\${int || 0}.\${dec || 0}\`) : null);
    inp.value = int || hasComma ? \`\${int ? AD.thousands(int) : '0'}\${hasComma ? ',' + dec : ''}\` : '';
    let left = Math.max(0, digits - zeros), pos = 0;
    while (left > 0 && pos < inp.value.length) if (/[\\d,]/.test(inp.value[pos++])) left--;
    if (document.activeElement === inp) inp.setSelectionRange(pos, pos);
    fitMoney(inp);
  };
  inp.onblur = () => { inp.value = get() == null ? '' : AD.money(get()); fitMoney(inp); };
  fitMoney(inp);
}; render();`;
for (const [name, fix] of [['heute 3.73.0', false], ['mit Behebung', true]]) for (const br of ['chromium', 'webkit']) for (const phone of [false, true]) {
  const b = await pw[br].launch(); const p = await b.newPage({ viewport: phone ? { width: 402, height: 874 } : { width: 1366, height: 1024 } });
  const url = 'file:///home/user/ReiseLogBuch/index.html';
  await p.goto(url); await p.evaluate(x => localStorage.setItem('reiselogbuch.v1', JSON.stringify({ settings: { lastBackup: Date.now(), lastTrip: 'a' }, trips: [x] })), trip);
  await p.reload(); await p.waitForTimeout(500); if (fix) await p.evaluate(FIX);
  if (phone) { await p.locator('#side .side-row').first().click(); await p.waitForTimeout(700); }
  const run = async (sel, get, start, pos, keys) => {
    await p.locator(sel).scrollIntoViewIfNeeded(); await p.focus(sel);
    await p.evaluate(([s, v, n]) => { const f = document.querySelector(s); f.value = v; f.setSelectionRange(n, n); }, [sel, start, pos]);
    for (const k of keys) await p.keyboard.press(k);
    const typed = await p.inputValue(sel); const val = await p.evaluate(get); await p.evaluate(s => document.querySelector(s).blur(), sel);
    return `${typed} → ${val}`; };
  const K = 'db.trips[0].kosten', out = [];
  out.push('Ausgaben 234,00 + 15 vorn: ' + await run('#kosten', K, '234,00', 0, ['1', '5']));
  out.push('Ausgaben 1.234,00 2→9: ' + await run('#kosten', K, '1.234,00', 3, ['Backspace', '9']));
  out.push('leer 1500,5: ' + await run('#kosten', K, '', 0, [...'1500,5']));
  await p.evaluate(() => openDayDialog(db.trips[0], '2026-08-24')); await p.waitForTimeout(700);
  const ps = await p.evaluate(() => { const f = [...document.querySelectorAll('#dlg input')].find(i => i.value === '234,00'); return f ? '#' + f.id : ''; });
  if (ps) { const r = await run(ps, '0', '234,00', 0, ['1', '5']); out.push(`Preis ${ps} 234,00 + 15 vorn: ` + r.split(' →')[0] + ' (Feld)'); 
    await p.click('#dlgOk'); await p.waitForTimeout(500); out.push('Preis gespeichert: ' + await p.evaluate(() => db.trips[0].days['2026-08-24'].price)); } else out.push('Preisfeld nicht gefunden');
  console.log(`${name} · ${br} · ${phone ? 'iPhone' : 'iPad'}\n   ` + out.join('\n   ')); await b.close();
}
