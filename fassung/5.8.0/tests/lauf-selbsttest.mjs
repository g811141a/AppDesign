// AppDesign 4.13.0 · Selbsttest des Lauf-Werkzeugs (lauf.mjs, Testfall-Liste APD-5/B-1 bis APD-5/B-4, APD-5/B-8, APD-5/A-5; seit 4.42.0 APD-85/W-1 bis
// APD-85/W-10: rote Läufe einmal allein wiederholen, ‚wackelt‘, Abbruch ab dem dritten roten Lauf; seit 4.49.0 APD-85/Z-1, Z-2, Z-6: warteBis) mit Schein-Tests
// (schnell, langsam, rot, hängt) in einem Ordner auf Zeit. Aufruf: node tests/lauf-selbsttest.mjs (braucht kein Playwright).
// Seit 4.63.0 (APD-135 Paket 5): APD-135/Z-1 bis Z-7 – Vorlauf mit sofortigem Abbruch, die längsten zuerst, doku-regeln einmal,
// Ausgabe eines Wacklers in tests/out/wackelt-…txt, Abdeckung je Teil. Seit 4.64.0 APD-135/S-6: schnittstelle-regeln im Vorlauf; APD-135/E-15:
// --gegenprobe pruefseite. Seit 5.7.0 APD-157/T-10: ohne --jobs höchstens Kerne − 1 gleichzeitig (APD-147/W-2). Seit 5.8.0 APD-147/T-1 bis T-9: ein roter
// Lauf läuft sofort allein (Schein-Tests mit Start/Ende-Protokoll), Abbruch ab dem dritten bestätigt roten; ersetzt APD-85/W-3, W-4, W-5, W-8, W-9.
import { mkdtempSync, mkdirSync, writeFileSync, rmSync, readFileSync, readdirSync } from 'node:fs';
import { tmpdir, cpus } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { lauf } from './lauf.mjs';

const fehler = [], pruefe = (ok, text) => { if (!ok) fehler.push(text); };
const dir = mkdtempSync(join(tmpdir(), 'lauf-')); mkdirSync(join(dir, 'tests'));
const schein = (name, ms, rc) => writeFileSync(join(dir, 'tests', `${name}.mjs`),
  `setTimeout(() => { console.log('${name} ' + process.env.PRUEF_BROWSER${rc ? ` + ' ✗ Schein-Fehler'` : ''}); process.exit(${rc}); }, ${ms});`);
schein('schnell', 100, 0); schein('mittel', 600, 0); schein('langsam', 2500, 0); schein('rot', 300, 1); schein('haengt', 60000, 0);
// APD-85: ‚wackel‘ (seit 5.8.0 auch ‚wackel2‘, ‚wackel3‘) ist beim ersten Lauf rot, danach grün (Merkdatei); ‚rot2‘, ‚rot3‘ immer rot; ‚zeitweise‘ hängt beim ersten Lauf
const wackler = (name, ms) => writeFileSync(join(dir, 'tests', `${name}.mjs`), `import { existsSync, writeFileSync } from 'node:fs';
const f = ${JSON.stringify(join(dir, 'merk-'))} + '${name}-' + process.env.PRUEF_BROWSER; const erst = !existsSync(f); writeFileSync(f, '1');
setTimeout(() => { console.log('${name} ' + (erst ? '✗ Schein-Wackler' : 'grün')); process.exit(erst ? 1 : 0); }, erst ? ${ms} : 50);`);
const zeitweise = name => writeFileSync(join(dir, 'tests', `${name}.mjs`), `import { existsSync, writeFileSync } from 'node:fs';
const f = ${JSON.stringify(join(dir, 'merk-'))} + '${name}'; const erst = !existsSync(f); writeFileSync(f, '1');
setTimeout(() => process.exit(0), erst ? 60000 : 50);`);
const merkWeg = () => { for (const f of readdirSync(dir).filter(f => f.startsWith('merk-'))) rmSync(join(dir, f), { force: true }); };
wackler('wackel', 200); wackler('wackel2', 200); wackler('wackel3', 200); zeitweise('zeitweise'); schein('rot2', 300, 1); schein('rot3', 300, 1);
const pw = { chromium: { executablePath: () => process.execPath }, webkit: { executablePath: () => join(dir, 'gibt-es-nicht') } };
const url = pathToFileURL(dir + '/');
const mitschreiben = async fn => { const log = console.log, out = []; console.log = (...a) => out.push(a.join(' ')); try { return [await fn(), out.join('\n')]; } finally { console.log = log; } };

// APD-5/B-3 alles grün, Rückgabewert 0, Zeile ‚Alle N Läufe grün‘
let [rc, out] = await mitschreiben(() => lauf({ dir: url, pw, tests: ['langsam', 'schnell', 'mittel'], argv: ['--browser', 'chromium'] }));
pruefe(rc === 0 && /Alle 3 Läufe grün/.test(out), `APD-5/B-3 alles grün: Rückgabewert ${rc}\n${out}`);
// APD-135/Z-5 (C-43, ersetzt APD-5/B-1 ‚schnellste zuerst‘): die längsten zuerst (nach der gemessenen Dauer des ersten Laufs) – mit einem Job nacheinander
[rc, out] = await mitschreiben(() => lauf({ dir: url, pw, tests: ['schnell', 'langsam', 'mittel'], argv: ['--browser', 'chromium', '--jobs', '1'] }));
const reihe = [...out.matchAll(/✓ (\w+)/g)].map(m => m[1]).join(',');
pruefe(reihe === 'langsam,mittel,schnell', `APD-135/Z-5 Reihenfolge (die längsten zuerst): ${reihe}`);
// APD-135/Z-5: nie gemessene ganz vorne (vor dem längsten gemessenen)
schein('neu', 50, 0);
[rc, out] = await mitschreiben(() => lauf({ dir: url, pw, tests: ['schnell', 'langsam', 'neu'], argv: ['--browser', 'chromium', '--jobs', '1'] }));
const reihe2 = [...out.matchAll(/✓ (\w+)/g)].map(m => m[1]).join(',');
pruefe(reihe2 === 'neu,langsam,schnell', `APD-135/Z-5 nie gemessene vorne: ${reihe2}`);
pruefe(Object.keys(JSON.parse(readFileSync(join(dir, 'tests/out/dauer.json'), 'utf8'))).length === 4, 'APD-5/B-1 Dauer nicht gespeichert (schnell, mittel, langsam, neu)');
// APD-147/T-2 (seit 5.8.0, ersetzt APD-5/B-2 bzw. APD-85/W-3): rot unter Last, allein wieder rot → ‚allein wieder rot (bestätigt‘, der Lauf geht weiter
// (die übrigen starten danach), am Ende Rückgabewert 1 mit den Fehlerzeilen
[rc, out] = await mitschreiben(() => lauf({ dir: url, pw, tests: ['rot', 'langsam', 'schnell'], argv: ['--browser', 'chromium', '--jobs', '2'] }));
{ const z = out.split('\n'), bst = z.findIndex(l => /^✗ rot · chromium .*allein wieder rot \(bestätigt, Rückgabewert 1\)$/.test(l));
  pruefe(rc === 1 && bst > 0 && z.findIndex(l => l.startsWith('✓ schnell ')) > bst && /── rot · chromium ──\nrot chromium ✗ Schein-Fehler/.test(out) && /1 Test\(s\) rot nach /.test(out) && !/wackelt|Abbruch ab dem 3\./.test(out),
    `APD-147/T-2 allein wieder rot (bestätigt), der Lauf geht weiter: Rückgabewert ${rc}\n${out}`); }
// APD-85/W-1 alles grün: keine Wiederholung
[rc, out] = await mitschreiben(() => lauf({ dir: url, pw, tests: ['schnell', 'mittel'], argv: ['--browser', 'chromium'] }));
pruefe(rc === 0 && !/wiederholen|wackelt|↻/.test(out), `APD-85/W-1 alles grün ohne Wiederholung: Rückgabewert ${rc}\n${out}`);
// APD-85/W-2 rot unter Last, allein grün → ‚⚠ wackelt‘, Schlusszeile ‚davon 1 wackelt‘, Rückgabewert 0
merkWeg();
[rc, out] = await mitschreiben(() => lauf({ dir: url, pw, tests: ['wackel', 'schnell'], argv: ['--browser', 'chromium'] }));
pruefe(rc === 0 && /⚠ wackelt: wackel · chromium \(rot unter Last, allein grün\)/.test(out) && /Alle 2 Läufe grün in .* – davon 1 wackelt/.test(out), `APD-85/W-2 wackelt: Rückgabewert ${rc}\n${out}`);
// APD-135/Z-6 (C-68): die Ausgabe des roten Laufs bleibt in tests/out/wackelt-<Name>-<Browser>.txt, die Schlusszeile nennt die Datei
let wDatei = ''; try { wDatei = readFileSync(join(dir, 'tests/out/wackelt-wackel-chromium.txt'), 'utf8'); } catch {}
pruefe(/✗ Schein-Wackler/.test(wDatei) && /rot unter Last/.test(wDatei) && /davon 1 wackelt: wackel · chromium \(Ausgabe: tests\/out\/wackelt-wackel-chromium\.txt\)/.test(out),
  `APD-135/Z-6 Ausgabe des Wacklers: Datei ${wDatei ? 'ohne die Meldung' : 'fehlt'}\n${out}`);
// APD-135/Z-6 mit Teil: der Teil steht im Dateinamen (Leerzeichen → _)
merkWeg();
[rc, out] = await mitschreiben(() => lauf({ dir: url, pw, tests: [{ name: 'wackel', teile: { 'Text 53': {} } }], argv: ['--browser', 'chromium'] }));
let wDatei2 = ''; try { wDatei2 = readFileSync(join(dir, 'tests/out/wackelt-wackel-Text_53-chromium.txt'), 'utf8'); } catch {}
pruefe(rc === 0 && /✗ Schein-Wackler/.test(wDatei2) && /Ausgabe: tests\/out\/wackelt-wackel-Text_53-chromium\.txt/.test(out), `APD-135/Z-6 Wackler mit Teil: Rückgabewert ${rc}\n${out}`);
// APD-147/T-1 (seit 5.8.0, ersetzt APD-85/W-9 ‚am Ende‘): rot unter Last, allein grün – ‚⚠ wackelt‘ steht vor dem Ende der übrigen Läufe (mittel und schnell
// starten erst nach der Wiederholung), Rückgabewert 0, Schlusszeile ‚davon 1 wackelt‘
merkWeg();
[rc, out] = await mitschreiben(() => lauf({ dir: url, pw, tests: ['wackel', 'langsam', 'mittel', 'schnell'], argv: ['--browser', 'chromium', '--jobs', '2'] }));
{ const z = out.split('\n'), w = z.findIndex(l => l.startsWith('⚠ wackelt: wackel · chromium')), ende = ['mittel', 'schnell'].map(n => z.findIndex(l => l.startsWith(`✓ ${n} `)));
  pruefe(rc === 0 && w > 0 && ende.every(i => i > w) && /Alle 4 Läufe grün in .* – davon 1 wackelt: wackel · chromium/.test(out), `APD-147/T-1 ‚⚠ wackelt‘ vor dem Ende der übrigen: Rückgabewert ${rc}\n${out}`); }
// APD-147/T-3: drei Wackler und weitere Läufe – kein Abbruch, alle grün, ‚davon 3 wackelt‘, Rückgabewert 0 (Gegenprobe mit der alten Grenze, Abbruch ab dem
// dritten roten unter Last: rot – Ergebnis in arbeit/APD-147 0034 Stand Hilfsagenten.md)
merkWeg();
[rc, out] = await mitschreiben(() => lauf({ dir: url, pw, tests: ['wackel', 'wackel2', 'wackel3', 'langsam', 'schnell'], argv: ['--browser', 'chromium', '--jobs', '4'] }));
pruefe(rc === 0 && !/Abbruch ab dem 3|nicht mehr gestartet/.test(out) && /✓ langsam/.test(out) && /✓ schnell/.test(out) && (out.match(/^⚠ wackelt: /gm) || []).length === 3 &&
  /Alle 5 Läufe grün in .* – davon 3 wackelt/.test(out), `APD-147/T-3 drei Wackler: kein Abbruch: Rückgabewert ${rc}\n${out}`);
// APD-147/T-4 (ändert APD-85/W-4): drei bestätigt rote – Abbruch ab dem dritten bestätigt roten, die übrigen (mittel, schnell) nicht mehr gestartet, Rückgabewert 1
[rc, out] = await mitschreiben(() => lauf({ dir: url, pw, tests: ['rot', 'rot2', 'rot3', 'langsam', 'mittel', 'schnell'], argv: ['--browser', 'chromium', '--jobs', '4'] }));
pruefe(rc === 1 && (out.match(/allein wieder rot \(bestätigt/g) || []).length === 3 && !/✓ mittel|✓ schnell/.test(out) &&
  /3 Test\(s\) rot nach .* – 2 nicht mehr gestartet \(Abbruch ab dem 3\. bestätigt roten Lauf; alle sehen: --alle\)/.test(out), `APD-147/T-4 Abbruch ab dem dritten bestätigt roten: Rückgabewert ${rc}\n${out}`);
// APD-147/T-7 (ändert APD-85/W-5): --alle – kein Abbruch, rote sofort allein wiederholt (vor den übrigen Läufen), Schluss nennt Fehler und Wackler getrennt
merkWeg();
[rc, out] = await mitschreiben(() => lauf({ dir: url, pw, tests: ['rot', 'rot2', 'rot3', 'wackel', 'langsam', 'mittel', 'schnell'], argv: ['--browser', 'chromium', '--alle', '--jobs', '4'] }));
{ const z = out.split('\n'), wdh = z.map((l, i) => /allein wieder rot \(bestätigt|^⚠ wackelt: wackel/.test(l) ? i : -1).filter(i => i >= 0), lang = z.findIndex(l => l.startsWith('✓ langsam '));
  pruefe(rc === 1 && wdh.length === 4 && lang > Math.max(...wdh) && /✓ schnell/.test(out) && !/nicht mehr gestartet/.test(out) && /3 Test\(s\) rot nach .* · 1 wackelt: wackel · chromium/.test(out),
    `APD-147/T-7 --alle: Rückgabewert ${rc}\n${out}`); }
// APD-147/T-8 (ändert APD-85/W-8): Zeitgrenze überschritten zählt wie rot und wird sofort allein wiederholt (vor den übrigen), die Ausgabe nennt die Zeitgrenze
merkWeg();
[rc, out] = await mitschreiben(() => lauf({ dir: url, pw, tests: ['zeitweise', 'mittel', 'schnell'], argv: ['--browser', 'chromium', '--zeit', '1', '--jobs', '1'] }));
{ const z = out.split('\n'), w = z.findIndex(l => l.startsWith('⚠ wackelt: zeitweise · chromium')); let d = ''; try { d = readFileSync(join(dir, 'tests/out/wackelt-zeitweise-chromium.txt'), 'utf8'); } catch {}
  pruefe(rc === 0 && w > 0 && z.findIndex(l => l.startsWith('✓ mittel ')) > w && z.findIndex(l => l.startsWith('✓ schnell ')) > w && /Zeitgrenze 1 s überschritten/.test(d),
    `APD-147/T-8 Zeitgrenze sofort allein wiederholt: Rückgabewert ${rc}\n${out}`); }
// APD-147/T-5, T-6, T-9: Schein-Tests mit Protokoll – je Lauf eine Zeile Start (S) und Ende (E) mit Name|Browser und Zeit; erstRot: beim ersten Lauf je Browser rot
const PROTO = join(dir, 'protokoll.txt');
const proto = (name, ms, erstRot = false) => writeFileSync(join(dir, 'tests', `${name}.mjs`), `import { existsSync, writeFileSync, appendFileSync } from 'node:fs';
const p = ${JSON.stringify(PROTO)}, wer = '${name}|' + process.env.PRUEF_BROWSER, jetzt = () => performance.timeOrigin + performance.now();
const f = ${JSON.stringify(join(dir, 'merk-'))} + '${name}-' + process.env.PRUEF_BROWSER, erst = ${erstRot} && !existsSync(f); if (${erstRot}) writeFileSync(f, '1');
appendFileSync(p, 'S ' + wer + ' ' + jetzt() + '\\n');
setTimeout(() => { appendFileSync(p, 'E ' + wer + ' ' + jetzt() + '\\n'); console.log(wer + (erst ? ' ✗ Schein-Wackler' : ' grün')); process.exit(erst ? 1 : 0); }, ${erstRot} && !erst ? 50 : ${ms});`);
proto('p-lang', 1500); proto('p-mittel', 800); proto('p-kurz1', 100); proto('p-kurz2', 100); proto('p-wackel', 200, true); proto('p-w1', 200, true); proto('p-w2', 200, true);
const intervalle = () => { const iv = []; let t = ''; try { t = readFileSync(PROTO, 'utf8'); } catch {}
  for (const [art, wer, ms] of t.trim().split('\n').filter(Boolean).map(z => z.split(' '))) art === 'S' ? iv.push({ wer, s: +ms }) : (iv.find(x => x.wer === wer && x.e === undefined) || {}).e = +ms;
  return iv; };
const neuesProtokoll = () => { rmSync(PROTO, { force: true }); merkWeg(); };
// wirklich allein: die Wiederholung (zweiter Lauf von wer) – jeder vorher gestartete Lauf ist vorher fertig, keiner startet währenddessen; gewartet: beim Rot
// lief noch ein anderer; weiter: danach startet noch einer
const alleinGeprueft = (iv, wer) => { const w = iv.filter(x => x.wer === wer); if (w.length !== 2 || w.some(x => x.e === undefined)) return { ok: false, grund: `${w.length} Läufe von ${wer}` };
  const [rot, wdh] = w, stoert = iv.filter(x => x !== wdh && (x.s < wdh.s ? !(x.e <= wdh.s) : x.s < wdh.e));
  return { ok: !stoert.length, gewartet: iv.some(x => x !== rot && x.s < rot.e && x.e > rot.e), weiter: iv.some(x => x.s >= wdh.e), wdh, grund: stoert.map(x => x.wer).join(', ') }; };
// APD-147/T-5: wirklich allein (Gegenprobe ohne Anhalten – neue Läufe starten trotz Rot: rot, Ergebnis in arbeit/APD-147 0034 Stand Hilfsagenten.md)
neuesProtokoll();
[rc, out] = await mitschreiben(() => lauf({ dir: url, pw, tests: ['p-lang', 'p-wackel', 'p-mittel', 'p-kurz1', 'p-kurz2'], argv: ['--browser', 'chromium', '--jobs', '3'] }));
{ const iv = intervalle(), a = alleinGeprueft(iv, 'p-wackel|chromium');
  pruefe(rc === 0 && a.ok && a.gewartet && a.weiter && iv.length === 6 && /⚠ wackelt: p-wackel · chromium/.test(out),
    `APD-147/T-5 Wiederholung wirklich allein (vorher gestartete fertig, währenddessen keiner gestartet): ${a.ok ? '' : 'gestört von ' + a.grund}${a.gewartet ? '' : ' – nicht gewartet'}${a.weiter ? '' : ' – danach keiner'}, Rückgabewert ${rc}\n${JSON.stringify(iv)}\n${out}`); }
// APD-147/T-6: zwei Läufe gleichzeitig rot – beide nacheinander allein wiederholt, keiner doppelt
neuesProtokoll();
[rc, out] = await mitschreiben(() => lauf({ dir: url, pw, tests: ['p-w1', 'p-w2', 'p-lang', 'p-kurz1'], argv: ['--browser', 'chromium', '--jobs', '3'] }));
{ const iv = intervalle(), a1 = alleinGeprueft(iv, 'p-w1|chromium'), a2 = alleinGeprueft(iv, 'p-w2|chromium');
  pruefe(rc === 0 && a1.ok && a2.ok && a1.gewartet && a2.gewartet && iv.length === 6 && (out.match(/^↻ /gm) || []).length === 2 && /Alle 4 Läufe grün in .* – davon 2 wackelt/.test(out),
    `APD-147/T-6 zwei gleichzeitig rot, nacheinander allein, keiner doppelt: ${a1.grund} ${a2.grund}, Rückgabewert ${rc}\n${JSON.stringify(iv)}\n${out}`); }
// APD-147/T-9: Gegenprobe ohne Wiederholung (APD-85/W-6) …
merkWeg();
[rc, out] = await mitschreiben(() => lauf({ dir: url, pw, tests: ['wackel'], argv: ['--browser', 'chromium', '--gegenprobe'] }));
pruefe(!/wiederholen|wackelt|allein|↻/.test(out), `APD-147/T-9 (APD-85/W-6) Gegenprobe ohne Wiederholung\n${out}`);
// … die Dauer der Wiederholung ersetzt nicht die unter Last (APD-85/W-10; gesetzte Dauer bleibt, die Wiederholung dauert 50 ms) …
{ const dauerDatei = join(dir, 'tests/out/dauer.json'), d = JSON.parse(readFileSync(dauerDatei, 'utf8'));
  d['wackel|chromium'] = 12345; writeFileSync(dauerDatei, JSON.stringify(d)); merkWeg();
  [rc, out] = await mitschreiben(() => lauf({ dir: url, pw, tests: ['wackel', 'schnell'], argv: ['--browser', 'chromium'] }));
  const nach = JSON.parse(readFileSync(dauerDatei, 'utf8'))['wackel|chromium'];
  pruefe(rc === 0 && /⚠ wackelt: wackel · chromium/.test(out) && nach === 12345, `APD-147/T-9 (APD-85/W-10) Dauer der Wiederholung gespeichert: ${nach} statt 12345\n${out}`); }
// … die Wiederholung eines Chromium-Laufs ist fertig, bevor WebKit beginnt (APD-11; WebKit hier als vorhanden nachgebildet)
neuesProtokoll();
[rc, out] = await mitschreiben(() => lauf({ dir: url, pw: { ...pw, webkit: pw.chromium }, tests: ['p-wackel', 'p-lang'], argv: ['--jobs', '4'] }));
{ const iv = intervalle(), a = alleinGeprueft(iv, 'p-wackel|chromium'), ab = Math.min(...iv.filter(x => x.wer.endsWith('|webkit')).map(x => x.s));
  pruefe(rc === 0 && a.ok && a.wdh && a.wdh.e <= ab && alleinGeprueft(iv, 'p-wackel|webkit').ok && iv.length === 6 && (out.match(/^⚠ wackelt: /gm) || []).length === 2,
    `APD-147/T-9 (APD-11) Wiederholung in Chromium fertig, bevor WebKit beginnt: Rückgabewert ${rc}\n${JSON.stringify(iv)}\n${out}`); }
// APD-157/T-10 (seit 5.7.0, APD-147/W-2): ohne --jobs höchstens Kerne − 1 Läufe gleichzeitig (mindestens 1) – Kopfzeile und gemessene Überlappung;
// je Schein-Lauf Start und Ende in eine Datei, Kerne + 1 Läufe à 400 ms
{ const cores = cpus().length, expected = Math.max(1, cores - 1), times = join(dir, 'zeiten');
  mkdirSync(times, { recursive: true });
  writeFileSync(join(dir, 'tests', 'parallel.mjs'), `import { writeFileSync } from 'node:fs'; const t0 = Date.now();
setTimeout(() => { writeFileSync(${JSON.stringify(times)} + '/' + process.env.PRUEF_TEIL, JSON.stringify([t0, Date.now()])); process.exit(0); }, 400);`);
  const parts = Object.fromEntries(Array.from({ length: cores + 1 }, (_, i) => [`p${i}`, {}]));
  [rc, out] = await mitschreiben(() => lauf({ dir: url, pw, tests: [{ name: 'parallel', teile: parts }], argv: ['--browser', 'chromium'] }));
  const spans = readdirSync(times).map(f => JSON.parse(readFileSync(join(times, f), 'utf8')));
  const maxParallel = Math.max(...spans.map(([a]) => spans.filter(([b, e]) => b <= a && a < e).length));
  pruefe(rc === 0 && new RegExp(`bis zu ${expected} gleichzeitig`).test(out) && spans.length === cores + 1 && maxParallel <= expected && (cores < 3 || maxParallel >= 2),
    `APD-157/T-10 ohne --jobs höchstens Kerne − 1 gleichzeitig (${cores} Kerne, soll ${expected}): gemessen ${maxParallel} gleichzeitig, ${spans.length} Läufe, Rückgabewert ${rc}\n${out}`); }
// APD-5/B-4 --alle läuft weiter und zeigt am Ende alle roten
[rc, out] = await mitschreiben(() => lauf({ dir: url, pw, tests: ['rot', 'langsam'], argv: ['--browser', 'chromium', '--alle'] }));
pruefe(rc === 1 && /✓ langsam/.test(out) && /1 Test\(s\) rot/.test(out), `APD-5/B-4 --alle: Rückgabewert ${rc}\n${out}`);
// APD-5/A-5 Zeitgrenze: hängender Test wird abgebrochen und ist rot
[rc, out] = await mitschreiben(() => lauf({ dir: url, pw, tests: ['haengt'], argv: ['--browser', 'chromium', '--zeit', '1'] }));
pruefe(rc === 1 && /Zeitgrenze 1 s überschritten/.test(out), `APD-5/A-5 Zeitgrenze: Rückgabewert ${rc}\n${out}`);
// APD-5/B-8 WebKit fehlt: Abbruch mit Hinweis, Rückgabewert 2, kein Test gestartet
[rc, out] = await mitschreiben(() => lauf({ dir: url, pw, tests: ['schnell'] }));
pruefe(rc === 2 && /webkit fehlt/.test(out) && !/✓/.test(out), `APD-5/B-8 WebKit fehlt: Rückgabewert ${rc}\n${out}`);
// APD-11 (seit 4.16.1): Browser nacheinander – WebKit beginnt erst, wenn alle Chromium-Läufe fertig sind, auch bei freien Plätzen
[rc, out] = await mitschreiben(() => lauf({ dir: url, pw: { ...pw, webkit: pw.chromium }, tests: ['langsam', 'schnell'], argv: ['--jobs', '4'] }));
const folge = [...out.matchAll(/✓ (\w+) · (\w+)/g)].map(m => m[2]).join(',');
pruefe(rc === 0 && folge === 'chromium,chromium,webkit,webkit' && /Browser nacheinander/.test(out), `APD-11 Browser nacheinander: ${folge}\n${out}`);
// Zwei Browser: jeder Test je Browser (WebKit hier als vorhanden nachgebildet)
[rc, out] = await mitschreiben(() => lauf({ dir: url, pw: { ...pw, webkit: pw.chromium }, tests: ['schnell'] }));
pruefe(rc === 0 && /schnell · chromium/.test(out) && /schnell · webkit/.test(out), `APD-5/B-7 beide Browser\n${out}`);

// APD-135/Z-1 (C-44): Vorlauf doku-regeln rot → sofortiger Abbruch, kein weiterer Lauf, Ausgabe da, Rückgabewert 1
schein('doku-regeln', 50, 1); schein('version-regeln', 50, 0);
let t0 = Date.now();
[rc, out] = await mitschreiben(() => lauf({ dir: url, pw, tests: ['langsam', 'doku-regeln', 'version-regeln'], argv: ['--browser', 'chromium', '--jobs', '4'] }));
pruefe(rc === 1 && /Vorlauf rot: doku-regeln · chromium – Abbruch/.test(out) && /✗ Schein-Fehler/.test(out) && !/✓ langsam|version-regeln · chromium  /.test(out) && Date.now() - t0 < 2000,
  `APD-135/Z-1 Vorlauf doku-regeln rot: Rückgabewert ${rc}, ${Date.now() - t0} ms\n${out}`);
// APD-135/Z-1 auch mit --alle: der Vorlauf bricht ab
[rc, out] = await mitschreiben(() => lauf({ dir: url, pw, tests: ['schnell', 'doku-regeln'], argv: ['--browser', 'chromium', '--alle'] }));
pruefe(rc === 1 && /Vorlauf rot/.test(out) && !/✓ schnell/.test(out), `APD-135/Z-1 Vorlauf mit --alle: Rückgabewert ${rc}\n${out}`);
// APD-135/Z-2: Vorlauf version-regeln rot (im zweiten Browser) → Abbruch vor den übrigen
schein('doku-regeln', 50, 0);
writeFileSync(join(dir, 'tests', 'version-regeln.mjs'), `console.log('version ' + process.env.PRUEF_BROWSER + (process.env.PRUEF_BROWSER === 'webkit' ? ' ✗ Schein-Fehler' : '')); process.exit(process.env.PRUEF_BROWSER === 'webkit' ? 1 : 0);`);
[rc, out] = await mitschreiben(() => lauf({ dir: url, pw: { ...pw, webkit: pw.chromium }, tests: ['schnell', 'doku-regeln', 'version-regeln'], argv: ['--jobs', '4'] }));
pruefe(rc === 1 && /Vorlauf rot: version-regeln · webkit/.test(out) && !/✓ schnell/.test(out), `APD-135/Z-2 Vorlauf version-regeln rot: Rückgabewert ${rc}\n${out}`);
// APD-135/Z-3 (C-44, C-37): Vorlauf grün → erst doku-regeln (nur im ersten Browser) und version-regeln (je Browser), dann die übrigen
schein('version-regeln', 50, 0);
[rc, out] = await mitschreiben(() => lauf({ dir: url, pw: { ...pw, webkit: pw.chromium }, tests: ['langsam', 'schnell', 'doku-regeln', 'version-regeln'], argv: ['--jobs', '4'] }));
const folge3 = [...out.matchAll(/✓ ([\w-]+) · (\w+)/g)].map(m => m[1] + ':' + m[2]);
pruefe(rc === 0 && folge3.slice(0, 3).join(',') === 'doku-regeln:chromium,version-regeln:chromium,version-regeln:webkit' && folge3.length === 7
  && folge3.filter(f => f.startsWith('doku-regeln')).length === 1 && /Alle 7 Läufe grün/.test(out), `APD-135/Z-3 Vorlauf zuerst, doku-regeln einmal: ${folge3.join(',')}\n${out}`);
// APD-135/Z-4: in der Gegenprobe kein Abbruch durch den Vorlauf – alle laufen
schein('doku-regeln', 50, 1);
[rc, out] = await mitschreiben(() => lauf({ dir: url, pw, tests: ['rot', 'doku-regeln'], argv: ['--browser', 'chromium', '--gegenprobe'] }));
pruefe(!/Vorlauf/.test(out) && /✗ rot · chromium/.test(out) && /✗ doku-regeln · chromium/.test(out), `APD-135/Z-4 Gegenprobe ohne Vorlauf-Abbruch\n${out}`);
// APD-135/S-6 (B-4.1, seit 4.64.0): schnittstelle-regeln (R-1.14, ohne Browser) im Vorlauf – rot bricht sofort ab; grün läuft es nur im ersten Browser
schein('doku-regeln', 50, 0); schein('version-regeln', 50, 0); schein('schnittstelle-regeln', 50, 1);
[rc, out] = await mitschreiben(() => lauf({ dir: url, pw: { ...pw, webkit: pw.chromium }, tests: ['schnell', 'doku-regeln', 'version-regeln', 'schnittstelle-regeln'], argv: ['--jobs', '4'] }));
pruefe(rc === 1 && /Vorlauf rot: schnittstelle-regeln · chromium – Abbruch/.test(out) && /✗ Schein-Fehler/.test(out) && !/✓ schnell/.test(out),
  `APD-135/S-6 Vorlauf schnittstelle-regeln rot: Rückgabewert ${rc}\n${out}`);
schein('schnittstelle-regeln', 50, 0);
[rc, out] = await mitschreiben(() => lauf({ dir: url, pw: { ...pw, webkit: pw.chromium }, tests: ['schnell', 'doku-regeln', 'version-regeln', 'schnittstelle-regeln'], argv: ['--jobs', '4'] }));
const folge6 = [...out.matchAll(/✓ ([\w-]+) · (\w+)/g)].map(m => m[1] + ':' + m[2]);
pruefe(rc === 0 && folge6.filter(f => f.startsWith('schnittstelle-regeln')).join(',') === 'schnittstelle-regeln:chromium'
  && folge6.indexOf('schnittstelle-regeln:chromium') < folge6.indexOf('schnell:chromium') && /Vorlauf: .*schnittstelle-regeln · chromium/.test(out),
  `APD-135/S-6 Vorlauf schnittstelle-regeln grün, einmal: ${folge6.join(',')}\n${out}`);
// APD-135/E-15 (APD-135/B-3.1, seit 4.64.0): --gegenprobe pruefseite – je Teil der Prüfseite und je Fehler seiner Bausteine ein Lauf mit PRUEF_TEIL und
// PRUEF_GEGENPROBE=pruefseite:<fall>; rot zählt nur mit der Meldung des Bausteins. Schein-Prüfung meldet den Baustein des Falls (außer ‚abgleich‘ in
// der falschen Fassung); ein Teil ohne eingeschleusten Fehler bricht ab.
const { GEGENPROBEN_PRUEFSEITE } = await import('./pruefseite.mjs');
const bausteine = Object.fromEntries(Object.entries(GEGENPROBEN_PRUEFSEITE.werte).map(([f, g]) => [f, g.baustein]));
const scheinSeite = falsch => writeFileSync(join(dir, 'tests', 'bausteine-pruefseite.mjs'), `const b = ${JSON.stringify(bausteine)}, f = (process.env.PRUEF_GEGENPROBE || '').split(':')[1];
if (process.env.PRUEF_TEIL !== 'werte' || !b[f]) { console.log('✗ falscher Aufruf ' + process.env.PRUEF_TEIL + ' ' + process.env.PRUEF_GEGENPROBE); process.exit(1); }
console.log(${falsch ? `f === 'abgleich' ? '✗ R-1.1 Anderes: x' : ` : ''}'✗ R-9.3 ' + b[f] + ': eingeschleust'); process.exit(1);`);
scheinSeite(false);
const nFaelle = Object.keys(bausteine).length;
[rc, out] = await mitschreiben(() => lauf({ dir: url, pw, tests: ['schnell', { name: 'bausteine-pruefseite', teile: { werte: {} } }], argv: ['--browser', 'chromium', '--gegenprobe', 'pruefseite'] }));
pruefe(rc === 0 && nFaelle === 10 && (out.match(/✗ bausteine-pruefseite \(werte: /g) || []).length === 10 && !/schnell/.test(out) && new RegExp(`Gegenprobe der Prüfseite: alle ${nFaelle} Läufe wurden rot`).test(out),
  `APD-135/E-15 Gegenprobe der Prüfseite (10 Fälle – seit 4.66.0 mit subat und iconname, APD-136/V-3, V-5): Rückgabewert ${rc}\n${out}`);
scheinSeite(true);
[rc, out] = await mitschreiben(() => lauf({ dir: url, pw, tests: [{ name: 'bausteine-pruefseite', teile: { werte: {} } }], argv: ['--browser', 'chromium', '--gegenprobe', 'pruefseite'] }));
pruefe(rc === 1 && /meldeten die Gegenprobe nicht.*bausteine-pruefseite \(werte: Abgleich/.test(out), `APD-135/E-15 falsche Meldung zählt nicht als rot: Rückgabewert ${rc}\n${out}`);
[rc, out] = await mitschreiben(() => lauf({ dir: url, pw, tests: [{ name: 'bausteine-pruefseite', teile: { werte: {}, neu: {} } }], argv: ['--browser', 'chromium', '--gegenprobe', 'pruefseite'] }));
pruefe(rc === 1 && /Teil ohne eingeschleusten Fehler: neu/.test(out) && !/✗ bausteine-pruefseite/.test(out), `APD-135/E-15 Teil ohne Fehler: Rückgabewert ${rc}\n${out}`);
// APD-135/Z-7 (C-29): --abdeckung je Teil eine eigene Zeile (Schein-Prüfung mit pruefung().abdeckung(), PRUEF_TEIL von lauf.mjs)
writeFileSync(join(dir, 'tests', 'deckt.mjs'), `import { pruefung } from ${JSON.stringify(new URL('./pruefe.mjs', import.meta.url).href)};
const t = pruefung('deckt', {}, { out: new URL('out/', import.meta.url) }); t.ort = 'Ansicht ' + (process.env.PRUEF_TEIL || 'ohne'); t.abdeckung(); process.exit(0);`);
[rc, out] = await mitschreiben(() => lauf({ dir: url, pw, tests: [{ name: 'deckt', teile: { '': {}, Bedienungshilfen: {}, 'Text 53': {} } }], argv: ['--browser', 'chromium', '--abdeckung'] }));
pruefe(rc === 0 && /deckt · chromium +Ansicht ohne/.test(out) && /deckt \(Bedienungshilfen\) · chromium +Ansicht Bedienungshilfen/.test(out) && /deckt \(Text 53\) · chromium +Ansicht Text 53/.test(out),
  `APD-135/Z-7 Abdeckung je Teil: Rückgabewert ${rc}\n${out}`);

// APD-85 Teil 3 (seit 4.49.0, APD-85/Z-1, Z-2, Z-6): warteBis aus pruefe.mjs mit einer nachgebildeten Seite (evaluate läuft in Node,
// ein Bild = 16 ms). Z-1: Bedingung nach 50 ms wahr → zurück nach höchstens einem Bild danach (Spielraum für Node 40 ms), Rückgabe null;
// Z-2: nie wahr → nach max die Meldung mit ‚was‘, kein Hängen. Gegenprobe (Z-6): ein warteBis, das nicht wartet, muss Z-1 verletzen.
globalThis.requestAnimationFrame ??= cb => setTimeout(cb, 16);
const seite = { evaluate: (fn, a) => fn(a) };
const z1 = async (warte) => { globalThis.__z1 = false; setTimeout(() => { globalThis.__z1 = true; }, 50);
  const t0 = performance.now(), m = await warte(seite, () => globalThis.__z1, { was: 'Z-1', max: 2000 }); const ms = performance.now() - t0;
  return { ok: m === null && ms >= 48 && ms <= 50 + 16 + 40, ms: Math.round(ms), m }; };
const { warteBis } = await import('./pruefe.mjs');
let z = await z1(warteBis);
pruefe(z.ok, `APD-85/Z-1 warteBis kehrt ${z.ms} ms nach dem Start zurück (soll 50 bis 106 ms), Rückgabe ${z.m}`);
const z2 = performance.now(), m2 = await warteBis(seite, () => false, { was: 'Z-2 Menü offen', max: 300 }), ms2 = performance.now() - z2;
pruefe(/Z-2 Menü offen – nach 300 ms nicht erreicht/.test(m2 || '') && ms2 >= 290 && ms2 < 1000, `APD-85/Z-2 nie wahr: ${Math.round(ms2)} ms, Rückgabe ${m2}`);
z = await z1(async () => null);
pruefe(!z.ok, `APD-85/Z-6 Gegenprobe: ein warteBis, das nicht wartet, fällt in Z-1 nicht auf (${z.ms} ms)`);

// APD-85 Teil 6 (seit 4.59.3, APD-85/F-5): ruhe() meldet, wenn die Seite nicht zur Ruhe kommt – nachgebildete Seite, deren Bewegung nie
// endet; Gegenprobe: eine ruhige Seite gibt null zurück.
const { ruhe } = await import('./pruefe.mjs');
const unruhigeSeite = { evaluate: async () => 'läuft', waitForTimeout: () => new Promise(r => setTimeout(r, 1)) };
const f5 = await ruhe(unruhigeSeite);
pruefe(/^Seite nicht zur Ruhe gekommen \(zuletzt: läuft\)$/.test(f5 || ''), `APD-85/F-5 Bewegung endet nie: Rückgabe ${f5}`);
const ruhigeSeite = { evaluate: async () => '[0,0]', waitForTimeout: () => new Promise(r => setTimeout(r, 1)) };
const f5g = await ruhe(ruhigeSeite);
pruefe(f5g === null, `APD-85/F-5 Gegenprobe: ruhige Seite, Rückgabe ${f5g}`);

rmSync(dir, { recursive: true, force: true });
for (const f of fehler) console.log('✗ ' + f);
console.log(fehler.length ? `lauf-selbsttest: ${fehler.length} Fehler` : 'lauf-selbsttest: alles in Ordnung');
process.exit(fehler.length ? 1 : 0);
