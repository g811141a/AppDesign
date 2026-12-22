// AppDesign 4.13.0 · Selbsttest des Lauf-Werkzeugs (lauf.mjs, Testfall-Liste APD-5/B-1 bis APD-5/B-4, APD-5/B-8, APD-5/A-5; seit 4.42.0 APD-85/W-1 bis
// APD-85/W-10: rote Läufe einmal allein wiederholen, ‚wackelt‘, Abbruch ab dem dritten roten Lauf; seit 4.49.0 APD-85/Z-1, Z-2, Z-6: warteBis) mit Schein-Tests
// (schnell, langsam, rot, hängt) in einem Ordner auf Zeit. Aufruf: node tests/lauf-selbsttest.mjs (braucht kein Playwright).
// Seit 4.63.0 (APD-135 Paket 5): APD-135/Z-1 bis Z-7 – Vorlauf mit sofortigem Abbruch, die längsten zuerst, doku-regeln einmal,
// Ausgabe eines Wacklers in tests/out/wackelt-…txt, Abdeckung je Teil. Seit 4.64.0 APD-135/S-6: schnittstelle-regeln im Vorlauf; APD-135/E-15:
// --gegenprobe pruefseite. Seit 5.7.0 APD-157/T-10: ohne --jobs höchstens Kerne − 1 gleichzeitig (APD-147/W-2). Seit 5.8.0 APD-147/T-1 bis T-9: ein roter
// Lauf läuft sofort allein (Schein-Tests mit Start/Ende-Protokoll), Abbruch ab dem dritten bestätigt roten; ersetzt APD-85/W-3, W-4, W-5, W-8, W-9.
// Seit 5.9.0 (APD-147/T-13 bis T-27): grüne Ergebnisse wiederverwenden (tests/out/gruen.json, --gruen-uebernehmen) mit einer Schein-App und AppDesign daneben;
// dazu die Gegenprobe: ohne Lesespur (PRUEF_LESESPUR_AUS=1) müssen APD-147/T-15 und T-16 rot werden – der Selbsttest führt sie selbst aus.
// Seit 5.16.0: APD-173/T-1 bis T-3 – die Ausgabe eines roten Laufs liegt sofort in tests/out/rot-…txt; APD-181/T-1 bis T-3 – offline.mjs prüft eine Ansicht nach
// verlorenem Speicher bis zu dreimal (retryLostStorage, ohne Browser); Gegenprobe zu APD-181/T-1 mit zwei Versuchen im selben Lauf.
import { mkdtempSync, mkdirSync, writeFileSync, rmSync, readFileSync, readdirSync, existsSync } from 'node:fs';
import { tmpdir, cpus } from 'node:os';
import { join, dirname } from 'node:path';
import { spawnSync } from 'node:child_process';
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
// APD-173 (seit 5.16.0): ‚spaeher‘ ist beim ersten Lauf rot; die Wiederholung kopiert, was sie in tests/out/rot-…txt findet, nach spaeher-sah.txt
const ausgabe = n => { try { return readFileSync(join(dir, n), 'utf8'); } catch { return ''; } };
writeFileSync(join(dir, 'tests', 'spaeher.mjs'), `import { existsSync, readFileSync, writeFileSync } from 'node:fs';
const d = ${JSON.stringify(dir + '/')}, f = d + 'merk-spaeher', r = d + 'tests/out/rot-spaeher-chromium.txt', erst = !existsSync(f);
if (erst) writeFileSync(f, '1'); else writeFileSync(d + 'spaeher-sah.txt', existsSync(r) ? readFileSync(r, 'utf8') : '');
console.log(erst ? '✗ Schein-Späher' : 'grün'); process.exit(erst ? 1 : 0);`);
merkWeg();
[rc, out] = await mitschreiben(() => lauf({ dir: url, pw, tests: ['spaeher', 'rot'], argv: ['--browser', 'chromium'] }));
pruefe(/✗ Schein-Späher/.test(ausgabe('spaeher-sah.txt')), `APD-173/T-1 Ausgabe des roten Laufs vor der Wiederholung gesichert: ${ausgabe('spaeher-sah.txt') || 'fehlt'}\n${out}`);
pruefe(/✗ Schein-Späher/.test(ausgabe('tests/out/wackelt-spaeher-chromium.txt')) && !existsSync(join(dir, 'tests/out/rot-spaeher-chromium.txt')),
  `APD-173/T-2 allein grün: wackelt-… mit der Ausgabe, rot-… ist weg\n${out}`);
pruefe(rc === 1 && /rot chromium ✗ Schein-Fehler/.test(ausgabe('tests/out/rot-rot-chromium.txt')), `APD-173/T-3 bestätigt rot: rot-… bleibt (Rückgabewert ${rc})\n${out}`);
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
// seit 5.12.0: Fälle mit eigenem Zeichen (seit 5.10.0 drehen, seit 5.11.0 speicher, geraet) melden ein Beispiel, das ihr Zeichen trifft; jedes Beispiel
// muss sein Zeichen treffen, ein neuer Fall mit eigenem Zeichen ohne Beispiel macht diesen Selbsttest rot
const BEISPIEL = { drehen: 'R-8.1 Drehen: APD-142/T-10 Vorlage, Liste gerollt – eingeschleust', speicher: 'APD-142/T-32 Speicher: Speichern fehlgeschlagen fehlt – eingeschleust',
  geraet: 'APD-142/T-27 nach dem Laden – eingeschleust',
  // seit 5.12.1 (APD-147/T-29, T-30)
  ruheOhneMindestzeit: 'R-4.5 Ruhe: APD-147/T-29 vor dem Sprung – eingeschleust', ruheOhneAnimation: 'R-4.5 Ruhe: APD-147/T-30 Animation lief – eingeschleust' };
const bausteine = Object.fromEntries(Object.entries(GEGENPROBEN_PRUEFSEITE.werte).map(([f, g]) => [f, BEISPIEL[f] ?? `R-9.3 ${g.baustein}: eingeschleust`]));
pruefe(Object.entries(GEGENPROBEN_PRUEFSEITE.werte).every(([f, g]) => g.zeichen.test(bausteine[f])),
  `APD-135/E-15 Beispielmeldung trifft das Zeichen nicht: ${Object.entries(GEGENPROBEN_PRUEFSEITE.werte).filter(([f, g]) => !g.zeichen.test(bausteine[f])).map(([f]) => f).join(', ')}`);
const scheinSeite = falsch => writeFileSync(join(dir, 'tests', 'bausteine-pruefseite.mjs'), `const b = ${JSON.stringify(bausteine)}, f = (process.env.PRUEF_GEGENPROBE || '').split(':')[1];
if (process.env.PRUEF_TEIL !== 'werte' || !b[f]) { console.log('✗ falscher Aufruf ' + process.env.PRUEF_TEIL + ' ' + process.env.PRUEF_GEGENPROBE); process.exit(1); }
console.log(${falsch ? `f === 'abgleich' ? '✗ R-1.1 Anderes: x' : ` : ''}'✗ ' + b[f]); process.exit(1);`);
scheinSeite(false);
const nFaelle = Object.keys(bausteine).length;
[rc, out] = await mitschreiben(() => lauf({ dir: url, pw, tests: ['schnell', { name: 'bausteine-pruefseite', teile: { werte: {} } }], argv: ['--browser', 'chromium', '--gegenprobe', 'pruefseite'] }));
pruefe(rc === 0 && nFaelle >= 10 && (out.match(/✗ bausteine-pruefseite \(werte: /g) || []).length === nFaelle && !/schnell/.test(out) && new RegExp(`Gegenprobe der Prüfseite: alle ${nFaelle} Läufe wurden rot`).test(out),
  `APD-135/E-15 Gegenprobe der Prüfseite (je Fall ein roter Lauf, mindestens 10 – seit 4.66.0 mit subat und iconname, APD-136/V-3, V-5; seit 5.12.0 Zahl aus GEGENPROBEN_PRUEFSEITE statt fest 10): Rückgabewert ${rc}\n${out}`);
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

// ——— APD-147 B (seit 5.9.0, Testfall-Liste APD-147/T-13 bis T-27): grüne Ergebnisse innerhalb einer Version wiederverwenden. Ordner auf Zeit mit einer
// Schein-App (index.html mit APP_VERSION und AD_NEEDED, sw.js, manifest.json, Doku) und AppDesign daneben (fassung/9.9.9/, katalog/, Arbeitsstand v9/);
// Schein-Prüfungen schreiben beim Start ‚Name|Teil|Browser‘ in ein Protokoll (gestartet = läuft neu), rot mit PRUEF_ROT im Teil. Erster Lauf ohne Schalter
// (schreibt tests/out/gruen.json), dann die Änderung, dann der zweite Lauf mit --gruen-uebernehmen.
{
  const gw = mkdtempSync(join(tmpdir(), 'gruen-')), app = join(gw, 'App'), adw = join(gw, 'AppDesign'), START = join(gw, 'start.txt');
  const put = (f, t) => { mkdirSync(dirname(f), { recursive: true }); writeFileSync(f, t); };
  const add = (f, t) => writeFileSync(f, readFileSync(f, 'utf8') + t);
  put(join(app, 'index.html'), "<script>const APP_VERSION = '1.0.0';\nconst AD_NEEDED = '9.9.9';</script>\n"); put(join(app, 'sw.js'), '// sw\n');
  put(join(app, 'manifest.json'), '{}\n'); put(join(app, 'README.md'), 'Doku\n');
  put(join(adw, 'fassung/9.9.9/ui.js'), "const AD_VERSION = '9.9.9';\n"); put(join(adw, 'katalog/index.html'), 'Katalog\n'); put(join(adw, 'v9/ui.js'), "const AD_VERSION = '9.9.9';\n");
  put(join(app, 'tests/hilfe.mjs'), 'export const wert = 1;\n'); put(join(app, 'tests/daten.txt'), 'eins\n');
  const gTest = (name, body = '') => put(join(app, 'tests', `${name}.mjs`), `import { appendFileSync } from 'node:fs';
appendFileSync(${JSON.stringify(START)}, '${name}|' + (process.env.PRUEF_TEIL || '') + '|' + process.env.PRUEF_BROWSER + '\\n');
${body}
if (process.env.PRUEF_ROT) { console.log('✗ Schein-Fehler'); process.exit(1); }\n`);
  gTest('g-einfach'); gTest('doku-regeln');
  gTest('g-import', "import { wert } from './hilfe.mjs'; if (wert !== 1) process.exit(1);");
  gTest('g-liest', "import { readFileSync } from 'node:fs'; readFileSync(new URL('daten.txt', import.meta.url), 'utf8');");
  gTest('g-wackel', `import { existsSync, writeFileSync } from 'node:fs'; const f = ${JSON.stringify(join(gw, 'merk-wackel'))}; if (!existsSync(f)) { writeFileSync(f, '1'); console.log('✗ Schein-Wackler'); process.exit(1); }`);
  gTest('g-abbruch', `import { existsSync, writeFileSync } from 'node:fs'; const f = ${JSON.stringify(join(gw, 'merk-abbruch'))}; if (!existsSync(f)) { writeFileSync(f, '1'); process.kill(process.ppid, 'SIGKILL'); await new Promise(r => setTimeout(r, 500)); }`);
  const ROT = { name: 'g-rot', teile: { '': { PRUEF_ROT: '1' } } }, TEILE = { name: 'g-teile', teile: { A: {}, B: { PRUEF_ROT: '1' } } };
  gTest('g-rot'); gTest('g-teile');
  const appUrl = pathToFileURL(app + '/'), GRUEN = join(app, 'tests/out/gruen.json'), UE = ['--gruen-uebernehmen'];
  const gLauf = (tests, extra = [], p = pw) => mitschreiben(() => lauf({ dir: appUrl, pw: p, tests, argv: ['--browser', 'chromium', ...extra] }));
  const gestartet = () => { try { return readFileSync(START, 'utf8').trim().split('\n').filter(Boolean); } catch { return []; } };
  const reEsc = t => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const ueb = (out, label) => new RegExp(`^= übernommen: ${reEsc(label)} \\(grün am \\d\\d\\.\\d\\d\\.\\d{4} \\d\\d:\\d\\d\\)$`, 'm').test(out);
  const lief = (name, teil = '') => gestartet().includes(`${name}|${teil}|chromium`);
  const gruen = () => { try { return JSON.parse(readFileSync(GRUEN, 'utf8')); } catch { return null; } };
  // erster Lauf ohne Schalter (gruen.json neu), Änderung, zweiter Lauf mit Schalter; Rückgabe: zweiter Lauf
  const zweimal = async (tests, aendere = () => {}, p1 = pw, p2 = p1) => {
    rmSync(GRUEN, { force: true }); const [rc1, out1] = await gLauf(tests, [], p1);
    aendere(); rmSync(START, { force: true });
    const [rc, out] = await gLauf(tests, UE, p2);
    return { rc1, out1, rc, out };
  };
  const E = 'g-einfach · chromium';
  // APD-147/T-13: nichts geändert → startet nicht, ‚= übernommen‘, Schlusszeile ‚davon 1 übernommen‘; gruen.json mit Prüfsumme, Version, Zeit und Dateien
  let g = await zweimal(['g-einfach']);
  { const e = (gruen() || {})['g-einfach|chromium'] || {};
    pruefe(g.rc === 0 && !lief('g-einfach') && ueb(g.out, E) && /Alle 1 Läufe grün in .* – davon 1 übernommen/.test(g.out) && /^[0-9a-f]{64}$/.test(e.sum || '') &&
      e.version === 'App 1.0.0 · Fassung 9.9.9 · AppDesign 9.9.9' && !isNaN(Date.parse(e.time)) && (e.files || []).includes('tests/g-einfach.mjs'),
      `APD-147/T-13 nichts geändert: übernommen, nicht gestartet, ‚davon 1 übernommen‘, gruen.json vollständig: Rückgabewert ${g.rc}, gestartet ${gestartet()}, Eintrag ${JSON.stringify(e)}\n${g.out}`); }
  // APD-147/T-14: Prüfdatei geändert → läuft neu
  g = await zweimal(['g-einfach'], () => add(join(app, 'tests/g-einfach.mjs'), '// geändert\n'));
  pruefe(g.rc === 0 && lief('g-einfach') && !ueb(g.out, E) && /^✓ g-einfach · chromium /m.test(g.out), `APD-147/T-14 Prüfdatei geändert: läuft neu\n${g.out}`);
  // APD-147/T-15, T-16 (auch für die Gegenprobe ohne Lesespur): importiertes Hilfsmodul bzw. nur gelesene Datei geändert → läuft neu
  const t15 = async () => { const r = await zweimal(['g-import'], () => add(join(app, 'tests/hilfe.mjs'), '// geändert\n'));
    return { ok: r.rc === 0 && lief('g-import') && !ueb(r.out, 'g-import · chromium'), r }; };
  const t16 = async () => { const r = await zweimal(['g-liest'], () => add(join(app, 'tests/daten.txt'), 'zwei\n'));
    return { ok: r.rc === 0 && lief('g-liest') && !ueb(r.out, 'g-liest · chromium'), r }; };
  let t = await t15();
  pruefe(t.ok && (gruen()['g-import|chromium']?.files || []).includes('tests/hilfe.mjs'), `APD-147/T-15 importiertes Hilfsmodul geändert: läuft neu (Lesespur nennt tests/hilfe.mjs)\n${t.r.out}\n${JSON.stringify(gruen())}`);
  t = await t16();
  pruefe(t.ok && (gruen()['g-liest|chromium']?.files || []).includes('tests/daten.txt'), `APD-147/T-16 nur gelesene Datei (readFileSync) geändert: läuft neu (Lesespur nennt tests/daten.txt)\n${t.r.out}\n${JSON.stringify(gruen())}`);
  // Gegenprobe (Zusammenarbeit 0 Nr. 2, APD-147/W-7): ohne Lesespur (PRUEF_LESESPUR_AUS=1) werden APD-147/T-15 und T-16 rot – sie werden fälschlich übernommen
  process.env.PRUEF_LESESPUR_AUS = '1';
  try {
    const a = await t15(), b = await t16();
    pruefe(!a.ok && !b.ok && ueb(a.r.out, 'g-import · chromium') && ueb(b.r.out, 'g-liest · chromium'),
      `APD-147 Gegenprobe ohne Lesespur: APD-147/T-15 ${a.ok ? 'grün' : 'rot'}, T-16 ${b.ok ? 'grün' : 'rot'} (beide müssen rot sein)\n${a.r.out}\n${b.r.out}`);
  } finally { delete process.env.PRUEF_LESESPUR_AUS; }
  // APD-147/T-17: ausgelieferte Datei der App (index.html) geändert → alle laufen neu; Doku (README.md) gehört nicht dazu → übernommen
  g = await zweimal(['g-einfach', 'g-liest'], () => add(join(app, 'index.html'), '<!-- geändert -->\n'));
  pruefe(g.rc === 0 && lief('g-einfach') && lief('g-liest') && !/übernommen/.test(g.out), `APD-147/T-17 index.html geändert: alle laufen neu\n${g.out}`);
  g = await zweimal(['g-einfach'], () => add(join(app, 'README.md'), 'mehr Doku\n'));
  pruefe(g.rc === 0 && !lief('g-einfach') && ueb(g.out, E), `APD-147/T-17 Gegenstück: README.md (Doku, nicht ausgeliefert) geändert → übernommen\n${g.out}`);
  // APD-147/T-18: Datei in fassung/9.9.9/ bzw. katalog/ geändert → läuft neu
  g = await zweimal(['g-einfach'], () => add(join(adw, 'fassung/9.9.9/ui.js'), '// geändert\n'));
  const t18a = g.rc === 0 && lief('g-einfach') && !ueb(g.out, E);
  g = await zweimal(['g-einfach'], () => put(join(adw, 'katalog/neu.js'), '// neu\n'));
  pruefe(t18a && g.rc === 0 && lief('g-einfach') && !ueb(g.out, E), `APD-147/T-18 Datei in fassung/9.9.9/ bzw. neue Datei in katalog/: läuft neu\n${g.out}`);
  // APD-147/T-19: Playwright-Version (tests/node_modules/playwright/package.json) bzw. Browser-Revision (Pfad des Browsers) anders → läuft neu
  put(join(app, 'tests/node_modules/playwright/package.json'), '{"version":"1.0.0"}');
  g = await zweimal(['g-einfach'], () => put(join(app, 'tests/node_modules/playwright/package.json'), '{"version":"1.0.1"}'));
  const t19a = g.rc === 0 && lief('g-einfach') && !ueb(g.out, E);
  put(join(gw, 'chromium-1/chrome'), ''); put(join(gw, 'chromium-2/chrome'), '');
  const pwRev = n => ({ chromium: { executablePath: () => join(gw, `chromium-${n}/chrome`) } });
  g = await zweimal(['g-einfach'], () => {}, pwRev(1), pwRev(2));
  const t19b = g.rc === 0 && lief('g-einfach') && !ueb(g.out, E);
  g = await zweimal(['g-einfach'], () => {}, pwRev(1), pwRev(1));
  pruefe(t19a && t19b && g.rc === 0 && !lief('g-einfach') && ueb(g.out, E), `APD-147/T-19 Playwright-Version ${t19a ? 'ok' : 'übernommen'}, Browser-Revision ${t19b ? 'ok' : 'übernommen'} (gleiche Revision: übernommen)\n${g.out}`);
  // APD-147/T-20: andere Version (Eintrag in gruen.json mit anderer Version, Prüfsumme gleich) → läuft neu
  g = await zweimal(['g-einfach'], () => { const j = gruen(); j['g-einfach|chromium'].version = 'App 0.9.0 · Fassung 9.9.9 · AppDesign 9.9.9'; writeFileSync(GRUEN, JSON.stringify(j)); });
  const t20a = g.rc === 0 && lief('g-einfach') && !ueb(g.out, E);
  g = await zweimal(['g-einfach'], () => { const j = gruen(); j['g-einfach|chromium'].version = 'App 1.0.0 · Fassung 9.9.8 · AppDesign 9.9.9'; writeFileSync(GRUEN, JSON.stringify(j)); });
  pruefe(t20a && g.rc === 0 && lief('g-einfach') && !ueb(g.out, E), `APD-147/T-20 andere Version (App bzw. Fassung), Prüfsumme gleich: läuft neu\n${g.out}`);
  // APD-147/T-21: Wackler im ersten Lauf (rot unter Last, allein grün) → läuft im zweiten Lauf neu; der grüne daneben wird übernommen
  rmSync(join(gw, 'merk-wackel'), { force: true });
  g = await zweimal(['g-wackel', 'g-einfach'], () => {});
  pruefe(/⚠ wackelt: g-wackel · chromium/.test(g.out1) && g.rc === 0 && lief('g-wackel') && !ueb(g.out, 'g-wackel · chromium') && ueb(g.out, E) && !!gruen()['g-wackel|chromium'],
    `APD-147/T-21 Wackler läuft im zweiten Lauf neu\n${g.out1}\n${g.out}`);
  // APD-147/T-22: rote Prüfung im ersten Lauf → läuft neu (wieder rot), die grüne daneben wird übernommen; Schlusszeile nennt ‚davon 1 übernommen‘
  g = await zweimal([ROT, 'g-einfach']);
  pruefe(g.rc1 === 1 && g.rc === 1 && lief('g-rot') && ueb(g.out, E) && /1 Test\(s\) rot nach .* · davon 1 übernommen/.test(g.out), `APD-147/T-22 rote Prüfung läuft neu\n${g.out}`);
  // APD-147/T-23: Vorlauf (doku-regeln) läuft immer
  g = await zweimal(['doku-regeln', 'g-einfach']);
  pruefe(g.rc === 0 && lief('doku-regeln') && !ueb(g.out, 'doku-regeln · chromium') && /^✓ doku-regeln · chromium /m.test(g.out) && ueb(g.out, E) && !gruen()['doku-regeln|chromium'],
    `APD-147/T-23 Vorlauf läuft immer (kein Eintrag in gruen.json)\n${g.out}`);
  // APD-147/T-24: ohne Schalter nichts übernommen, gruen.json trotzdem geschrieben
  rmSync(GRUEN, { force: true }); await gLauf(['g-einfach']); rmSync(START, { force: true });
  [rc, out] = await gLauf(['g-einfach']);
  pruefe(rc === 0 && lief('g-einfach') && !/übernommen/.test(out) && !!gruen()?.['g-einfach|chromium'], `APD-147/T-24 ohne Schalter: nichts übernommen, gruen.json geschrieben\n${out}`);
  // APD-147/T-25: --gegenprobe (mit Schalter) → nie übernommen, gruen.json unverändert
  { const vorher = readFileSync(GRUEN, 'utf8'); rmSync(START, { force: true });
    [rc, out] = await gLauf(['g-einfach'], ['--gegenprobe', ...UE]);
    pruefe(lief('g-einfach') && !/übernommen/.test(out) && readFileSync(GRUEN, 'utf8') === vorher, `APD-147/T-25 Gegenprobe: nie übernommen, gruen.json unverändert\n${out}`); }
  // APD-147/T-26: zwei Teile – A grün, B rot → nur B läuft neu
  g = await zweimal([TEILE]);
  pruefe(g.rc === 1 && !lief('g-teile', 'A') && lief('g-teile', 'B') && ueb(g.out, 'g-teile (A) · chromium'), `APD-147/T-26 Teil A grün, Teil B rot: nur B läuft neu\n${g.out}`);
  // APD-147/T-27: Abbruch mitten im Lauf (der Prozess von lauf wird beendet), Neustart mit Schalter → was vorher grün war, wird übernommen. lauf in einem eigenen
  // Prozess, --jobs 1, Reihenfolge über dauer.json: g-einfach, g-liest, dann g-abbruch (beendet beim ersten Mal den Prozess von lauf)
  { rmSync(GRUEN, { force: true }); rmSync(join(gw, 'merk-abbruch'), { force: true }); rmSync(START, { force: true });
    const dauerDatei = join(app, 'tests/out/dauer.json'), d = JSON.parse(readFileSync(dauerDatei, 'utf8'));
    Object.assign(d, { 'g-einfach|chromium': 900000, 'g-liest|chromium': 800000, 'g-abbruch|chromium': 1 }); writeFileSync(dauerDatei, JSON.stringify(d));
    const skript = join(gw, 'abbruch.mjs');
    writeFileSync(skript, `import { lauf } from ${JSON.stringify(new URL('./lauf.mjs', import.meta.url).href)};
process.exit(await lauf({ dir: new URL(${JSON.stringify(appUrl.href)}), pw: { chromium: { executablePath: () => process.execPath } }, tests: ['g-einfach', 'g-liest', 'g-abbruch'],
  argv: ['--browser', 'chromium', '--jobs', '1', ...process.argv.slice(2)] }));\n`);
    const r1 = spawnSync(process.execPath, [skript], { encoding: 'utf8' }), nach1 = Object.keys(gruen() || {}).sort().join();
    rmSync(START, { force: true });
    const r2 = spawnSync(process.execPath, [skript, ...UE], { encoding: 'utf8' });
    pruefe(r1.signal === 'SIGKILL' && nach1 === 'g-einfach|chromium,g-liest|chromium' && r2.status === 0 && ueb(r2.stdout, E) && ueb(r2.stdout, 'g-liest · chromium') &&
      lief('g-abbruch') && !lief('g-einfach') && /Alle 3 Läufe grün in .* – davon 2 übernommen/.test(r2.stdout),
      `APD-147/T-27 Abbruch, Neustart: vorher grüne übernommen (nach dem Abbruch in gruen.json: ${nach1}, Signal ${r1.signal})\n${r1.stdout}\n${r2.stdout}${r2.stderr}`); }
  rmSync(gw, { recursive: true, force: true });
}

// APD-181 (seit 5.16.0): Speicher des Service Workers in der Prüfumgebung verloren – bis zu drei Versuche je Ansicht (offline.mjs, ohne Browser)
{ const { retryLostStorage } = await import('./offline.mjs');
  // lost = so viele Versuche verlieren den Speicher; jeder Versuch hinterlässt eine Meldung, die bei Verlust verfallen muss
  const versuche = async (lost, opts, weiss = false) => { const errors = ['vorher'], info = [], ce = console.error; let n = 0; console.error = t => info.push(t);
    try { await retryLostStorage?.('iPad quer', async () => { n++; if (n <= lost || weiss) errors.push(`weiße Seite ${n}`); return n <= lost; }, errors, { pause: 0, ...opts }); } finally { console.error = ce; }
    return { n, errors: errors.slice(1), info }; };
  const t1 = await versuche(2), t2 = await versuche(3), t3 = await versuche(0, {}, true), gp = await versuche(2, { attempts: 2 });
  pruefe(t1.n === 3 && !t1.errors.length && t1.info.length === 2 && /Versuch 2\/3/.test(t1.info[0]) && /Versuch 3\/3/.test(t1.info[1]), `APD-181/T-1 zweimal verloren: grün mit zwei Hinweisen: ${JSON.stringify(t1)}`);
  pruefe(t2.n === 3 && t2.errors.length === 1 && /iPad quer: .*dreimal verloren.*nicht prüfbar/.test(t2.errors[0]), `APD-181/T-2 dreimal verloren: rot: ${JSON.stringify(t2)}`);
  pruefe(t3.n === 1 && t3.errors.join() === 'weiße Seite 1' && !t3.info.length, `APD-181/T-3 weiße Seite bei gefülltem Speicher: sofort rot: ${JSON.stringify(t3)}`);
  pruefe(gp.n === 2 && gp.errors.length === 1 && /zweimal verloren/.test(gp.errors[0]), `APD-181/T-1 Gegenprobe: mit zwei Versuchen rot: ${JSON.stringify(gp)}`);
}

rmSync(dir, { recursive: true, force: true });
for (const f of fehler) console.log('✗ ' + f);
console.log(fehler.length ? `lauf-selbsttest: ${fehler.length} Fehler` : 'lauf-selbsttest: alles in Ordnung');
process.exit(fehler.length ? 1 : 0);
