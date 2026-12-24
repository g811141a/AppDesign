// AppDesign 4.22.0 · Prüfung des Werkzeugs werkzeug/messung.mjs (APD-12, Testfall-Liste arbeit/APD-12 Testfall-Liste.md APD-12/M-1 bis APD-12/M-14;
// APD-20, arbeit/APD-20 Testfall-Liste.md APD-20/H-1 bis APD-20/H-12; seit 4.59.2 APD-130/W-5 eingestelltes Modell)
// mit künstlichen Sitzungsdaten in einem Ordner auf Zeit. Aufruf: node tests/messung.mjs (braucht kein Playwright).
// Gegenprobe: node tests/messung.mjs --gegenprobe – zählt jede Zeile einzeln (Fund 2) und muss rot werden.
// Seit 5.15.0 (APD-179, APD-149/T-17): Arbeitsgrenze = 90 % der Autocompact-Schwelle (Fenster × CLAUDE_AUTOCOMPACT_PCT_OVERRIDE / 100), höchstens 500.000;
// ohne Angaben 500.000. Gegenprobe: node tests/messung.mjs --gegenprobe arbeitsgrenze – das Werkzeug bekommt die Umgebung nicht (fest 500.000) und APD-149/T-17
// muss rot werden.
// Seit 5.16.0 (APD-174/T-1 bis T-3, arbeit/APD-174 0054 Entscheidungsvorlage.md): Kennung ohne Ordner projects ‚in dieser Umgebung nicht messbar‘, Dateien nur
// anderer Kennung mit ℹ. Gegenprobe: node tests/messung.mjs --gegenprobe umgebung – der fehlende Ordner ist da und leer (alte Meldung), APD-174/T-1 muss rot werden.
import { mkdtempSync, mkdirSync, writeFileSync, rmSync, utimesSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { messe, zeile, dauer, zahl, sitzungsdatei, hauptprogramm, GRENZE, arbeitsgrenze, fensterAus } from '../werkzeug/messung.mjs';

const gpi = process.argv.indexOf('--gegenprobe'), gpFall = gpi >= 0 ? process.argv[gpi + 1] || '' : null;
const gegenprobe = gpFall === '', gpGrenze = gpFall === 'arbeitsgrenze';   // seit 5.15.0 (APD-179): Fall arbeitsgrenze
const gpUmgebung = gpFall === 'umgebung';   // seit 5.16.0 (APD-174)
const fehler = [], pruefe = (ok, text) => { if (!ok) fehler.push(text); };
const T = s => new Date(Date.parse('2026-10-16T10:00:00Z') + s * 1000).toISOString();
let n = 0;
const nutzer = (s, text, extra = {}) => ({ type: 'user', timestamp: T(s), message: { role: 'user', content: text }, ...extra });
const ergebnis = (s, id) => ({ type: 'user', timestamp: T(s), message: { role: 'user', content: [{ type: 'tool_result', tool_use_id: id, content: 'ok' }] } });
// Eine Modell-Antwort steht auf mehreren Zeilen (je Baustein) mit derselben Kennung und denselben Token (Fund 2)
const modell = (s, bausteine, u, extra = {}) => {
  const id = gegenprobe ? undefined : `msg_${++n}`;
  return bausteine.map((b, i) => ({ type: 'assistant', timestamp: T(s + i * 0.1), uuid: `u${n}-${i}`, ...extra,
    message: { id: id ?? `msg_${n}_${i}`, role: 'assistant', content: [b], usage: { input_tokens: u[0], cache_read_input_tokens: u[1], cache_creation_input_tokens: u[2], output_tokens: u[3] } } }));
};
const frage = id => ({ type: 'tool_use', id, name: 'AskUserQuestion', input: {} });
const bash = id => ({ type: 'tool_use', id, name: 'Bash', input: {} });

// Ablauf: Start durch andere Sitzung (APD-12/M-3) → Antwort 1 mit Fenster → Neustart-Hinweis (APD-12/M-3) → echte Nachricht → Antwort 2 …
const daten = [
  nutzer(0, 'Starttext der Sitzung', { origin: { kind: 'task-notification' } }),
  ...modell(5, [{ type: 'thinking' }, bash('b1')], [2, 1000, 500, 100]),
  ergebnis(8, 'b1'),                                                    // APD-12/M-4: Werkzeug-Ergebnis zählt nicht
  ...modell(10, [frage('f1')], [3, 2000, 100, 50]),
  nutzer(300, 'Worker neu gestartet', { isMeta: true }),               // APD-12/M-3: Systemmeldung zählt nicht
  ergebnis(400, 'f1'),                                                  // Fenster 10 → 400 s beantwortet
  ...modell(405, [{ type: 'text' }], [1, 2500, 0, 20]),
  nutzer(1000, 'Hintergrund fertig', { origin: { kind: 'task-notification' } }),  // APD-12/M-3
  nutzer(2000, [{ type: 'text', text: 'Bitte APD-12 bauen' }]),          // echte Nachricht (Bausteine)
  ...modell(2010, [bash('b2')], [5, 3000, 200, 300]),
  { type: 'assistant', timestamp: T(2015), isSidechain: true, message: { id: 'msg_hilf', usage: { input_tokens: 10, cache_read_input_tokens: 0, cache_creation_input_tokens: 1000, output_tokens: 90 } } }, // APD-12/M-12
  ergebnis(2020, 'b2'),
  ...modell(2030, [frage('f2'), frage('f3')], [1, 3500, 0, 40]),
  ergebnis(2100, 'f2'), ergebnis(2160, 'f3'),                           // APD-12/M-2: zwei Fenster, 70 + 130 s Wartezeit
  { type: 'summary', summary: 'Zusammenfassung' },                     // APD-12/M-13: Zeile ohne Zeitpunkt
  nutzer(2170, 'Zusammenfassung', { isCompactSummary: true }),
];

// APD-12/M-6: erste Antwort einer Sitzung – keine vorige Antwort
let m = messe(daten.slice(0, 4), Date.parse(T(9)));
pruefe(m && m.token === null && zeile(m) === '<sub>⏱ 00:09 · Token vorige Antwort: – · Kontext 1.502</sub>', `APD-12/M-6 erste Antwort: ${m && zeile(m)}`);
// APD-12/M-2/M-3: Zeit der ersten Antwort ohne Fensterzeit (10 → 400 s), Neustart-Hinweis zählt nicht
m = messe(daten.slice(0, 8), Date.parse(T(410)));
pruefe(m.ms === 20000, `APD-12/M-2 Wartezeit abgezogen (erwartet 00:20): ${dauer(m.ms)}`);
// APD-12/M-1/M-5/M-12: zweite Antwort – Zeit ab 2000 s, Token der ersten Antwort (je Aufruf einmal)
m = messe(daten.slice(0, 12), Date.parse(T(2025)));
pruefe(m.ms === 25000, `APD-12/M-1 Zeit ab letzter Nachricht (erwartet 00:25): ${dauer(m.ms)}`);
const neu = (2 + 100) + (3 + 50) + (1 + 20);
pruefe(m.token && m.token.neu === neu && m.token.gelesen === 5500 && m.token.geschrieben === 600,
  `APD-12/M-5 Token vorige Antwort (je Aufruf einmal, erwartet ${neu}/5500/600): ${JSON.stringify(m.token)}`);
// APD-12/M-2 zwei Fenster, APD-12/M-13 Zusammenfassung und Zeile ohne Zeitpunkt, APD-12/M-14 Aufruf mitten in der Antwort
m = messe(daten, Date.parse(T(2200)));
pruefe(dauer(m.ms) === '00:00', `APD-12/M-2 zwei Fenster, 200 s Wartezeit (erwartet 00:00): ${dauer(m.ms)}`);
m = messe(daten, Date.parse(T(2300)));
pruefe(dauer(m.ms) === '01:40', `APD-12/M-2/M-13 (erwartet 01:40): ${dauer(m.ms)}`);
m = messe(daten.slice(0, 14), Date.parse(T(2060)));                       // Fenster f2 noch offen
pruefe(m.ms === 60000, `APD-12/M-14 mitten in der Antwort, Fenster offen (erwartet 01:00): ${dauer(m.ms)}`);
// APD-12/M-10/M-11 Darstellung
pruefe(dauer(3599000) === '59:59' && dauer(3600000) === '01:00:00' && dauer(7384000) === '02:03:04', 'APD-12/M-10 hh:mm:ss ab 60 Minuten');
pruefe(zahl(0) === '0' && zahl(999) === '999' && zahl(1234) === '1.234' && zahl(1234567) === '1.234.567', 'APD-12/M-11 Tausenderpunkt');
// APD-123/D-6 (seit 4.55.0): Rückfall des Modells steht in der Zeile, Opus 5.5 nicht
pruefe(zeile({ ms: 0, token: null, kontext: 5, modell: 'claude-opus-5' }).includes('⚠ Modell claude-opus-5') && !zeile({ ms: 0, token: null, kontext: 5, modell: 'claude-opus-5-5' }).includes('⚠')
  && !zeile({ ms: 0, token: null, kontext: 5 }).includes('⚠'), 'APD-123/D-6 ‚⚠ Modell …‘ beim Rückfall');
// APD-130/W-5 (seit 4.59.2): verglichen wird mit dem eingestellten Modell (letzte Anlage ‚model‘ der Sitzungsdatei), ohne Anlage mit Opus 5.5
const anlage = (s, id) => ({ type: 'attachment', timestamp: T(s), attachment: { type: 'model', identity: { modelId: id } } });
const mitModell = (bausteine, m) => bausteine.map(z => z.type === 'assistant' ? { ...z, message: { ...z.message, model: m } } : z);
const w5 = (vorne, m, t = 20) => messe([nutzer(0, 'Hallo'), ...vorne, ...mitModell(modell(10, [{ type: 'text' }], [1, 10, 0, 5]), m)], Date.parse(T(t)));
m = w5([anlage(1, 'claude-sonnet-5-5')], 'claude-sonnet-5-5');
pruefe(m.eingestellt === 'claude-sonnet-5-5' && !zeile(m).includes('⚠'), `APD-130/W-5 eingestellt Sonnet 5.5, Aufruf Sonnet 5.5 – kein ⚠: ${zeile(m)}`);
m = w5([anlage(1, 'claude-opus-5-5')], 'claude-opus-5');
pruefe(zeile(m).includes('⚠ Modell claude-opus-5'), `APD-130/W-5 Rückfall von Opus 5.5 auf Opus 5 – ⚠: ${zeile(m)}`);
m = w5([anlage(1, 'claude-opus-5-5'), anlage(5, 'claude-fable-5-2')], 'claude-fable-5-2');
pruefe(m.eingestellt === 'claude-fable-5-2' && !zeile(m).includes('⚠'), `APD-130/W-5 nach /model gilt die letzte Anlage: ${zeile(m)}`);
m = w5([anlage(1, 'claude-opus-5[1m]')], 'claude-opus-5');
pruefe(!zeile(m).includes('⚠'), `APD-130/W-5 Zusatz [1m] zählt nicht: ${zeile(m)}`);
m = w5([anlage(15, 'claude-fable-5-2')], 'claude-sonnet-5-5', 12);
pruefe(m.eingestellt === null && zeile(m).includes('⚠ Modell claude-sonnet-5-5'), `APD-130/W-5 ohne Anlage (bzw. nach jetzt) Vergleich mit Opus 5.5: ${zeile(m)}`);
// APD-137 (seit 4.60.1): die Anlage ‚model‘ eines Hilfsagenten (isSidechain) ist nicht das eingestellte Modell – kein Fehlalarm danach
m = w5([anlage(1, 'claude-opus-5-5'), { ...anlage(5, 'claude-haiku-5-5'), isSidechain: true }], 'claude-opus-5-5');
pruefe(m.eingestellt === 'claude-opus-5-5' && !zeile(m).includes('⚠'), `APD-137 Anlage eines Hilfsagenten zählt nicht: ${zeile(m)}`);

// APD-20/H-1 bis APD-20/H-11 Kontext des letzten eigenen Aufrufs (APD-20)
const kontext = (s, t) => messe(daten.slice(0, s), Date.parse(T(t)));
m = kontext(12, 2025);
pruefe(m.kontext === 3205 && !m.faellig && zeile(m).endsWith(' · Kontext 3.205</sub>'), `APD-20/H-1/K-4 letzter Aufruf, nicht die Summe (erwartet 3.205): ${zeile(m)}`);
m = kontext(14, 2060);
pruefe(m.kontext === 3501, `APD-20/H-5 Aufruf auf mehreren Zeilen einmal (erwartet 3.501): ${m.kontext}`);
m = kontext(11, 2016);
pruefe(m.kontext === 3205, `APD-20/H-6 Hilfsagent zählt nicht zum Kontext (erwartet 3.205): ${m.kontext}`);
m = messe(daten, Date.parse(T(2300)));
pruefe(m.kontext === 3501 && m.faellig && zeile(m).endsWith('Kontext 3.501 ⚠ Übergabe fällig</sub>'), `APD-20/H-7 nach Zusammenfassung Übergabe fällig: ${zeile(m)}`);
m = messe([nutzer(0, 'Hallo')], Date.parse(T(1)));
pruefe(m.kontext === null && !m.faellig && zeile(m) === '<sub>⏱ 00:01 · Token vorige Antwort: – · Kontext –</sub>', `APD-20/H-8 noch kein Aufruf: ${zeile(m)}`);
const grenze = g => messe([nutzer(0, 'Hallo'), ...modell(1, [{ type: 'text' }], [1, g - 1001, 1000, 50])], Date.parse(T(2)));
pruefe(GRENZE === 500000 && !grenze(499999).faellig && grenze(500000).faellig, 'APD-20/H-2/K-3 Grenze 500.000');   // seit 5.10.0 (APD-170): 500.000 statt 200.000
pruefe(zeile({ ms: 0, token: null, kontext: 312400, faellig: true }) === '<sub>⏱ 00:00 · Token vorige Antwort: – · Kontext 312.400 ⚠ Übergabe fällig</sub>', 'APD-20/H-11 Darstellung');

// APD-20/M-7/M-8/M-9 Dateien
const dir = mkdtempSync(join(tmpdir(), 'messung-'));
const schreibe = (pfad, zeilen, alter) => { writeFileSync(pfad, zeilen.map(z => typeof z === 'string' ? z : JSON.stringify(z)).join('\n') + '\n'); utimesSync(pfad, alter, alter); };
mkdirSync(join(dir, '-home-user-AppDesign')); mkdirSync(join(dir, '-home-user'));
schreibe(join(dir, '-home-user-AppDesign/abc.jsonl'), daten.slice(0, 4), 1000);
schreibe(join(dir, '-home-user/abc.jsonl'), daten, 2000);
schreibe(join(dir, '-home-user/andere.jsonl'), daten, 3000);
pruefe(sitzungsdatei('abc', dir) === join(dir, '-home-user/abc.jsonl'), `APD-20/M-7 zuletzt geänderte Datei der Sitzung: ${sitzungsdatei('abc', dir)}`);
pruefe(sitzungsdatei(undefined, dir) === join(dir, '-home-user/andere.jsonl'), 'APD-12/M-8 ohne Kennung: neueste Datei');
pruefe(sitzungsdatei('abc', join(dir, 'fehlt')) === null, 'APD-12/M-9 kein Ordner → null');
const mitschreiben = fn => { const log = console.log, err = console.error, out = []; console.log = console.error = (...a) => out.push(a.join(' ')); try { return [fn(), out.join('\n')]; } finally { console.log = log; console.error = err; } };
let [rc, out] = mitschreiben(() => hauptprogramm(['--datei', join(dir, 'fehlt.jsonl')], {}));
pruefe(rc === 1 && /keine Sitzungsdaten/.test(out) && !/⏱/.test(out), `APD-12/M-9 fehlende Datei: Rückgabewert ${rc}\n${out}`);
schreibe(join(dir, 'kaputt.jsonl'), [...daten.slice(0, 4), '{kaputt', ...daten.slice(4, 12)], 1000);
[rc, out] = mitschreiben(() => hauptprogramm(['--datei', join(dir, 'kaputt.jsonl'), '--jetzt', T(2025)], {}));
pruefe(rc === 0 && /1 unlesbare Zeile/.test(out) && out.includes(`<sub>⏱ 00:25 · Token vorige Antwort: ${neu} neu · 5.500 aus Zwischenspeicher · 600 geschrieben · Kontext 3.205</sub>`),
  `APD-12/M-9 kaputte Zeile übersprungen und genannt\n${out}`);
// APD-12/M-12 Nebenstrang im Ordner subagents wird mitgezählt
mkdirSync(join(dir, 'neben/subagents'), { recursive: true });
schreibe(join(dir, 'neben.jsonl'), [...daten.slice(0, 8), daten[8], nutzer(2600, 'nächste Nachricht')], 1000);
schreibe(join(dir, 'neben/subagents/agent-1.jsonl'), [{ type: 'assistant', timestamp: T(2050), isSidechain: true, message: { id: 'msg_neben', usage: { input_tokens: 0, cache_read_input_tokens: 7, cache_creation_input_tokens: 0, output_tokens: 0 } } }], 1000);
[rc, out] = mitschreiben(() => hauptprogramm(['--datei', join(dir, 'neben.jsonl'), '--jetzt', T(2601)], {}));
pruefe(rc === 0 && out.includes(`${neu} neu · 5.507 aus Zwischenspeicher · 600 geschrieben`), `APD-12/M-12 Nebenstrang mitgezählt\n${out}`);
// APD-12/M-3 nur Starttext einer anderen Sitzung → ab Starttext
[rc, out] = mitschreiben(() => hauptprogramm(['--datei', join(dir, '-home-user-AppDesign/abc.jsonl'), '--jetzt', T(9)], {}));
pruefe(rc === 0 && /⏱ 00:09 · Token vorige Antwort: –/.test(out), `APD-12/M-3 Start durch andere Sitzung\n${out}`);

// APD-174/T-1 bis T-3 (seit 5.16.0): der Ordner projects als Parameter, der echte bleibt unberührt
const NICHT = '✗ messung: in dieser Umgebung nicht messbar – Übergabegrenze nicht überwacht, nach dem Thema übergeben';
mkdirSync(join(dir, 'leer/-home-user'), { recursive: true }); mkdirSync(join(dir, 'nur-andere/-home-user'), { recursive: true });
schreibe(join(dir, 'nur-andere/-home-user/andere.jsonl'), daten.slice(0, 4), 1000);
const mitKennung = (kennung, ordner) => mitschreiben(() => hauptprogramm(['--jetzt', T(9)], kennung ? { CLAUDE_CODE_SESSION_ID: kennung } : {}, join(dir, ordner)));
[rc, out] = mitKennung('abc', gpUmgebung ? 'leer' : 'fehlt');
pruefe(rc === 1 && out === NICHT, `APD-174/T-1 Kennung gesetzt, Ordner fehlt: genau ‚nicht messbar …‘, keine ⏱-Zeile, Rückgabewert 1 (ist ${rc})\n${out}`);
[rc, out] = mitKennung(null, 'fehlt');
pruefe(rc === 1 && /keine Sitzungsdaten gefunden/.test(out) && !/nicht messbar/.test(out), `APD-174/T-1 ohne Kennung bleibt ‚keine Sitzungsdaten gefunden‘ (Rückgabewert ${rc})\n${out}`);
[rc, out] = mitKennung('abc', 'leer');
pruefe(rc === 1 && out === '✗ messung: keine Sitzungsdaten gefunden – Zeile nicht schätzen, Fehler nennen', `APD-174/T-2 Ordner da, keine Datei: wie bisher (Rückgabewert ${rc})\n${out}`);
[rc, out] = mitKennung('abc', 'nur-andere');
pruefe(rc === 0 && /⏱ 00:09 .* · Kontext 1\.502</.test(out) && /^ℹ messung: Datei zur Kennung fehlt – neueste genommen$/m.test(out), `APD-174/T-3 nur Dateien anderer Kennung: gemessen, dazu ℹ (Rückgabewert ${rc})\n${out}`);
[rc, out] = mitKennung('andere', 'nur-andere');
pruefe(rc === 0 && /⏱ 00:09/.test(out) && !/Datei zur Kennung fehlt/.test(out), `APD-174/T-3 Datei zur Kennung da: ohne ℹ ‚Datei zur Kennung fehlt‘\n${out}`);

// APD-149/T-17 (seit 5.15.0, APD-179): Arbeitsgrenze statt fest 500.000 – 90 % der Autocompact-Schwelle, höchstens 500.000; ohne Angaben 500.000
pruefe(arbeitsgrenze({ fenster: 400000, prozent: 92 }) === 331200, `APD-149/T-17 Fenster 400.000, 92 %: Arbeitsgrenze 331.200 (ist ${arbeitsgrenze({ fenster: 400000, prozent: 92 })})`);
pruefe(arbeitsgrenze({ fenster: 1000000, prozent: 92 }) === 500000, 'APD-149/T-17 Fenster 1.000.000, 92 %: höchstens 500.000');
pruefe(arbeitsgrenze({ fenster: 200000, prozent: '80' }) === 144000, 'APD-149/T-17 Fenster 200.000, 80 % (Text aus der Umgebung): 144.000');
pruefe(arbeitsgrenze({}) === 500000 && arbeitsgrenze({ fenster: 400000 }) === 500000 && arbeitsgrenze({ prozent: 92 }) === 500000 && arbeitsgrenze({ fenster: 400000, prozent: 'x' }) === 500000,
  'APD-149/T-17 ohne Fenster bzw. Prozent: 500.000');
// Fenster aus der Sitzungsdatei: Ergebnis von get_session (Text mit maskierten Anführungszeichen), sonst [1m] an der Modellkennung
const sitzung = n => ({ type: 'user', timestamp: T(1), message: { role: 'user', content: [{ type: 'tool_result', tool_use_id: 'gs', content: [{ type: 'text', text: JSON.stringify({ external_metadata: { context_usage: { max_tokens: n, used_tokens: 0 } } }) }] }] } });
pruefe(fensterAus([sitzung(300000), sitzung(400000)]) === 400000, `APD-149/T-17 Fenster aus get_session, das zuletzt genannte (ist ${fensterAus([sitzung(300000), sitzung(400000)])})`);
pruefe(fensterAus([anlage(1, 'claude-opus-5[1m]')]) === 1000000 && fensterAus([anlage(1, 'claude-opus-5-5')]) === null, 'APD-149/T-17 Fenster aus [1m] bzw. unbekannt');
// im Hauptprogramm: Kontext an der Grenze (331.200) fällig, eins darunter nicht; ohne Umgebung bzw. ohne Fenster 500.000
const t17 = (kx, env, mitFenster = true) => {
  schreibe(join(dir, 't17.jsonl'), [nutzer(0, 'Hallo'), ...(mitFenster ? [sitzung(400000)] : []), ...modell(2, [{ type: 'text' }], [1, kx - 1001, 1000, 50])], 1000);
  return mitschreiben(() => hauptprogramm(['--datei', join(dir, 't17.jsonl'), '--jetzt', T(3)], gpGrenze ? {} : env));
};
const env92 = { CLAUDE_AUTOCOMPACT_PCT_OVERRIDE: '92' };
[rc, out] = t17(331200, env92);
pruefe(rc === 0 && out.includes('Kontext 331.200 ⚠ Übergabe fällig') && /Arbeitsgrenze 331\.200 /.test(out), `APD-149/T-17 Kontext 331.200 bei Fenster 400.000 und 92 %: ‚⚠ Übergabe fällig‘\n${out}`);
[rc, out] = t17(331199, env92);
pruefe(rc === 0 && out.includes('Kontext 331.199</sub>'), `APD-149/T-17 Kontext 331.199: noch nicht fällig\n${out}`);
[rc, out] = t17(331200, {});
pruefe(rc === 0 && out.includes('Kontext 331.200</sub>') && /Arbeitsgrenze 500\.000 /.test(out), `APD-149/T-17 ohne CLAUDE_AUTOCOMPACT_PCT_OVERRIDE: 500.000\n${out}`);
[rc, out] = t17(331200, env92, false);
pruefe(rc === 0 && out.includes('Kontext 331.200</sub>'), `APD-149/T-17 ohne Fenster in der Sitzungsdatei: 500.000\n${out}`);

rmSync(dir, { recursive: true, force: true });
for (const f of fehler) console.log('✗ ' + f);
const gp = gpFall === null ? '' : ` (Gegenprobe${gpFall ? ' ' + gpFall : ''})`;
console.log(fehler.length ? `messung${gp}: ${fehler.length} Fehler` : `messung${gp}: alles in Ordnung`);
// Gegenprobe: rot heißt bestanden; beim Fall arbeitsgrenze muss APD-149/T-17 rot sein (seit 5.15.0, APD-179), beim Fall umgebung APD-174/T-1 (seit 5.16.0)
const rot = gpGrenze ? fehler.some(f => f.startsWith('APD-149/T-17')) : gpUmgebung ? fehler.some(f => f.startsWith('APD-174/T-1')) : fehler.length > 0;
process.exit(gpFall !== null ? (rot ? 0 : 1) : (fehler.length ? 1 : 0));
