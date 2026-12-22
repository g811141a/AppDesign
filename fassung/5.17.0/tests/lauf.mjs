// AppDesign 4.13.0 · Lauf-Werkzeug (APD-5, seit 4.13.0): alle Prüfskripte einer App in Chromium und WebKit – zuerst der Vorlauf
// `doku-regeln` (einmal) und `version-regeln`, rot bricht sofort ab; dann parallel, die längsten zuerst (nach der zuletzt gemessenen
// Dauer); ein roter Lauf läuft sofort allein (keine neuen Läufe, bis er fertig ist): grün = ‚⚠ wackelt‘, wieder rot = bestätigt rot; ab dem
// dritten bestätigt roten Lauf werden die übrigen nicht mehr gestartet (Zusammenarbeit 0 Nr. 2, seit 5.8.0 APD-147 A).
// Seit 4.63.0 (APD-135 Paket 5, Testfall-Liste APD-135/Z-1 bis Z-7): Vorlauf mit sofortigem Abbruch (C-44, nicht in der Gegenprobe),
// die längsten zuerst (C-43), `doku-regeln` nur im ersten Browser (C-37), die Ausgabe eines Wacklers bleibt in
// tests/out/wackelt-<Name>[-<Teil>]-<Browser>.txt (C-68), --abdeckung je Teil (PRUEF_TEIL, C-29).
// Seit 4.64.0 (APD-135/B-4.1, S-6): `schnittstelle-regeln` (R-1.14, ohne Browser) im Vorlauf nach `version-regeln`, nur im ersten Browser.
// Seit 5.4.0 (APD-142/G-1): --gegenprobe version – `version-regeln` je eingeschleustem Fehler der AD-Bean application (GEGENPROBEN_VERSION) einmal je Browser.
// Seit 5.5.0 (APD-142/S-2, S-6): GEGENPROBEN_VERSION auch mit fassung (AD_FASSUNG in sw.js); --gegenprobe offline – `offline-regeln` je eingeschleustem Fehler der
// sw.js (GEGENPROBEN_OFFLINE, AD-Bean serviceworker) einmal je Browser.
// Seit 5.1.0 (APD-158/T-5): --gegenprobe backlog – `doku-regeln` einmal, im ersten Browser, mit einem Eintrag weniger in der Ausgabe von werkzeug/backlog.mjs (GEGENPROBEN_BACKLOG).
// Seit 5.0.0 (APD-145, R-1.14): --gegenprobe schnittstelle – `schnittstelle-regeln` je eingeschleustem Fehler (GEGENPROBEN_SCHNITTSTELLE) einmal, im ersten Browser.
// Seit 5.12.0 (APD-135/T-9, R-1.13): --gegenprobe katalog – `bean-katalog` je eingeschleustem Fehler der Beans highlight, longpress und liveregion
// (GEGENPROBEN_KATALOG, tests/katalog.mjs) einmal je Browser; der Katalog prüft dann nur diese 3 Beans in iPad quer.
// Seit 5.0.0 (APD-149, R-1.13): --gegenprobe presentation – `bean-katalog` (Teil presentation, tests/presentation.mjs) je eingeschleustem Fehler der Beans
// presentation und commands (GEGENPROBEN_PRESENTATION) einmal je Browser; seit 5.14.0 (APD-149/S-25) ein Fall mit app zusätzlich mit dieser Prüfung der App
// (bis 5.14.0 alte-wege, seit 5.15.0 ableitung: ablauf-markierung-menues).
// Seit 4.64.0 (APD-135/B-3.1, APD-135/E-6): --gegenprobe pruefseite – jeder Teil der Prüfseite (`bausteine-pruefseite`, tests/pruefseite.mjs) läuft je
// eingeschleustem Fehler seiner Bausteine einmal (GEGENPROBEN_PRUEFSEITE) und muss mit der Meldung dieses Bausteins rot werden.
// Seit 4.16.1 (APD-11): erst alle Läufe des ersten Browsers, dann die des nächsten – nie beide gleichzeitig. Im gemeinsamen
// Lauf wurden einzelne WebKit-Prüfungen rot, die einzeln und im reinen WebKit-Lauf grün sind (Vergleich 15.10.2026).
// Einbinden in tests/alle.mjs der App:
//   import * as pw from 'playwright';
//   import { lauf } from '../../AppDesign/tests/lauf.mjs';
//   process.exit(await lauf({ dir: new URL('..', import.meta.url), pw, tests: ['ablauf-fenster', { name: 'hig', teile: { hell: { PRUEF_DARSTELLUNG: 'light' } } }] }));
// Schalter: --alle (trotz Fehler weiter, am Ende alle roten) · --browser chromium,webkit · --nur name,name ·
// --gegenprobe [grundregeln | bedienung | schema | begriffe | backlog | text | masse | pruefseite | schnittstelle | presentation | katalog | version | offline] (jeder Test muss rot werden; zusammen mit --alle; bedienung seit 4.35.0: je eingeschleustem
// Fehler der Bedienungshilfen ein Lauf der Prüfung ‚bedienung‘ der App, genau die passende Meldung muss rot werden, APD-43 P2;
// schema seit 4.36.0: je Fall APD-78/S-1 bis APD-78/S-10 ein Lauf der Doku-Prüfung der App mit genau dieser Verletzung; text seit 4.37.0: je eingeschleustem Fehler der Textgröße ein Lauf der Prüfung ‚text-regeln‘ der App, APD-43 Teil 2 P3) · --jobs N (Standard seit 5.7.0: höchstens Kerne − 1, mindestens 1 – APD-147/W-2; bis 5.6.0 so viele wie Kerne, APD-10 – unter Volllast mit 4 Läufen auf 4 Kernen meldete WebKit Fehlalarme, APD-157) · --zeit S (Zeitgrenze je Test, Standard 300) · --abdeckung (Test × Ansicht ausgeben) · --gruen-uebernehmen (seit 5.9.0, nur für los: grüne Läufe dieser Version übernehmen, APD-147 B). masse seit 4.51.0: je eingeschleustem Fehler der Maße und Stile (APD-40/A-1 bis APD-40/A-8) ein Lauf der Prüfung ‚hig‘ der App;
// Rote Läufe (seit 5.8.0, APD-147 A, Testfall-Liste APD-147/T-1 bis T-9): ein roter Lauf unter Last (auch Zeitgrenze) läuft sofort allein – keine neuen Läufe,
// die laufenden laufen zu Ende, dann der rote ohne Last, dann geht es weiter; grün = ‚⚠ wackelt‘ (gilt als grün, steht in der Schlusszeile, Liste in
// tests/out/wackelt.json für veroeffentlichen.mjs), wieder rot = bestätigt rot; Abbruch erst ab dem dritten bestätigt roten Lauf (ohne --alle); nicht in der
// Gegenprobe. Bis 5.7.0 (APD-85 Teil 1): Abbruch ab dem dritten roten unter Last, die übrigen roten erst am Ende einmal allein.
// Seit 5.16.0 (APD-173): die Ausgabe eines roten Laufs liegt sofort in tests/out/rot-<Name>[-<Teil>]-<Browser>.txt, noch vor der Wiederholung – bricht sie ab
// (Neustart des Containers, Zeitgrenze), bleibt der Befund; allein grün → wackelt-…txt, bestätigt rot → rot-…txt bleibt.
// Seit 5.9.0 (APD-147 B, Testfall-Liste APD-147/T-13 bis T-27): grüne Ergebnisse gelten innerhalb einer Version weiter – jeder Lauf lädt die Lesespur
// tests/read-trace.mjs (Vorlademodul, zeichnet jede gelesene Datei auf); die Prüfsumme je Lauf (Name, Teil, Browser, Umgebung des Teils) geht über die Dateien
// der Spur, die ausgelieferten Dateien der App, die ganze Fassung, katalog/ und vN/ von AppDesign, Playwright-Version und Browser-Revision; Ablage
// tests/out/gruen.json (nur Läufe, die beim ersten Versuch grün waren, sofort nach jedem). --gruen-uebernehmen (setzt nur los in werkzeug/veroeffentlichen.mjs):
// ein Lauf mit gleicher Version und gleicher Prüfsumme startet nicht – ‚= übernommen: <Lauf> (grün am …)‘, Schlusszeile ‚davon N übernommen‘, Liste in
// tests/out/uebernommen.json. Nie übernommen: Vorlauf, Gegenproben, Wackler, rote, andere Version.
// Rückgabewert: 0 alles grün (auch mit Wacklern), 1 mindestens ein Test rot, 2 Browser fehlt (APD-5/B-8).
import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync, mkdirSync, readdirSync, realpathSync, rmSync } from 'node:fs';
import { createRequire } from 'node:module';
import { cpus } from 'node:os';
import { join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { GEGENPROBEN_BEDIENUNG, GEGENPROBEN_TEXT, GEGENPROBEN_MASSE } from './pruefe.mjs';
import { GEGENPROBEN_SCHEMA, GEGENPROBEN_BEGRIFFE, GEGENPROBEN_BACKLOG } from './doku.mjs';
import { GEGENPROBEN_PRUEFSEITE } from './pruefseite.mjs';
import { GEGENPROBEN_SCHNITTSTELLE } from './schnittstelle.mjs';
import { GEGENPROBEN_PRESENTATION } from './presentation.mjs';
import { GEGENPROBEN_KATALOG } from './katalog.mjs';
import { GEGENPROBEN_VERSION, arbeitsOrdner } from './version.mjs';
import { GEGENPROBEN_OFFLINE } from './offline.mjs';

const mmss = ms => { const s = Math.round(ms / 1000); return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; };

// ——— APD-147 B (seit 5.9.0, Möglichkeit 1 ‚Lesespur‘): grüne Ergebnisse innerhalb einer Version wiederverwenden ———
// Lesespur: tests/read-trace.mjs (Vorlademodul über NODE_OPTIONS=--import, Spur je Lauf in tests/out/lesespur/<Lauf>.txt). PRUEF_LESESPUR_AUS=1 schaltet sie ab –
// nur für die Gegenprobe im Selbsttest (dann müssen APD-147/T-15 und T-16 rot werden).
const READ_TRACE = new URL('./read-trace.mjs', import.meta.url).href;
// Rekursive, sortierte Dateiliste eines Ordners (ohne node_modules und versteckte Einträge); fehlt der Ordner: leer
function listFiles(dir) {
  let entries = []; try { entries = readdirSync(dir, { withFileTypes: true }); } catch { return []; }
  return entries.filter(e => !e.name.startsWith('.') && e.name !== 'node_modules').sort((a, b) => a.name < b.name ? -1 : 1)
    .flatMap(e => e.isDirectory() ? listFiles(join(dir, e.name)) : e.isFile() ? [join(dir, e.name)] : []);
}
// Ausgelieferte Dateien der App (immer in der Prüfsumme – der Browser lädt sie, die Lesespur sieht das nicht): alle Dateien im Hauptordner der App außer
// Doku (*.md), versteckten (.*) und lokalen (_*, z. B. _alt.html für pixelvergleich.mjs), dazu alle Unterordner außer tests/, node_modules/ und versteckten.
// Im Reiselogbuch: index.html, sw.js, manifest.json, icon-180.png, icon-512.png.
function appFiles(root) {
  let entries = []; try { entries = readdirSync(root, { withFileTypes: true }); } catch { return []; }
  return entries.filter(e => !/^[._]/.test(e.name) && e.name !== 'tests' && e.name !== 'node_modules').sort((a, b) => a.name < b.name ? -1 : 1)
    .flatMap(e => e.isDirectory() ? listFiles(join(root, e.name)) : e.isFile() && !/\.md$/i.test(e.name) ? [join(root, e.name)] : []);
}
const readText = f => { try { return readFileSync(f, 'utf8'); } catch { return ''; } };
// AppDesign liegt neben der App (../AppDesign, auch für die Kopie des Probe-Prüflaufs); die Fassung nennt AD_NEEDED in index.html (R-10.3)
function appContext(root) {
  const html = readText(join(root, 'index.html')), ad = resolve(root, '..', 'AppDesign');
  const app = html.match(/const APP_VERSION = '([^']+)'/)?.[1] || '–', fassung = html.match(/const AD_NEEDED = '([^']+)'/)?.[1] || '';
  let work = ''; try { work = arbeitsOrdner(ad); } catch {}
  if (!/^v\d+$/.test(work)) work = '';
  const adVersion = (work && readText(join(ad, work, 'ui.js')).match(/const AD_VERSION = '([^']+)'/)?.[1]) || '–';
  return { ad, fassung, work, version: `App ${app} · Fassung ${fassung || '–'} · AppDesign ${adVersion}` };
}
// Playwright-Version (playwright und playwright-core, wie Node sie von tests/ aus findet) und Browser-Revision (Pfad des Browsers und sein Ziel nach
// Auflösen der Verweise – die Prüfumgebung legt chromium-1194 als Verweis auf eine neuere Revision an)
function playwrightVersion(root) {
  let paths = []; try { paths = createRequire(join(root, 'tests', 'alle.mjs')).resolve.paths('playwright') || []; } catch {}
  const v = name => { for (const p of paths) { const t = readText(join(p, name, 'package.json')); if (t) try { return JSON.parse(t).version; } catch {} } return 'fehlt'; };
  return `playwright ${v('playwright')} · playwright-core ${v('playwright-core')}`;
}
function browserRevision(pw, br) {
  try { const p = pw[br].executablePath(); let real = p; try { real = realpathSync(p); } catch {} return `${br} ${p} → ${real}`; } catch { return `${br} fehlt`; }
}
// Einträge in die Prüfsumme: Pfad (relativ zur App) und Inhalt; ein Eintrag mit / am Ende ist ein gelisteter Ordner (seine Namensliste)
function hashEntries(h, root, entries) {
  for (const e of entries) {
    h.update(e + '\0');
    try { h.update(e.endsWith('/') ? readdirSync(resolve(root, e)).sort().join('\n') : readFileSync(resolve(root, e))); } catch { h.update('\0fehlt'); }
    h.update('\0');
  }
}
// Summe über alles, was jeder Lauf der App braucht: ausgelieferte Dateien, ganze Fassung, katalog/ und der Arbeitsstand vN/ von AppDesign (katalog/index.html
// lädt ../vN/ui.js und design.css im Browser – bean-katalog), Playwright-Version. Einmal je Aufruf von lauf (Stand beim Start).
function baseSum(root, ctx) {
  const rel = f => relative(root, f), dirs = [...(ctx.fassung ? [join(ctx.ad, 'fassung', ctx.fassung)] : []), join(ctx.ad, 'katalog'), ...(ctx.work ? [join(ctx.ad, ctx.work)] : [])];
  const entries = [...appFiles(root).map(rel), ...dirs.flatMap(d => [rel(d) + '/', ...listFiles(d).map(rel)])];
  const h = createHash('sha256'); h.update(playwrightVersion(root) + '\0'); hashEntries(h, root, entries);
  return h.digest('hex');
}
// Dateien der Lesespur eines Laufs (relativ zur App, sortiert): gelesene Dateien und gelistete Ordner, ohne selbst geschriebene und ohne tests/out/;
// die Prüfdatei immer dabei
function traceEntries(root, file, name) {
  const read = new Set([join(root, 'tests', `${name}.mjs`)]), dirs = new Set(), written = new Set(), out = join(root, 'tests', 'out');
  for (const l of readText(file).split('\n')) { const p = l.slice(2); if (p) ({ r: read, d: dirs, w: written })[l[0]]?.add(p); }
  const keep = p => !written.has(p) && p !== out && !p.startsWith(out + sep);
  return [...new Set([...[...read].filter(keep).map(p => relative(root, p)), ...[...dirs].filter(keep).map(p => (relative(root, p) || '.') + '/')])].sort();
}
// Prüfsumme eines Laufs: Summe der App (baseSum), Schlüssel (Name, Teil, Browser), Umgebung des Teils, Browser-Revision, Dateien der Lesespur
function runSum(root, base, j, rev, entries) {
  const env = Object.fromEntries(Object.entries(j.env || {}).sort());
  const h = createHash('sha256'); h.update([base, j.key, JSON.stringify(env), rev].join('\0') + '\0'); hashEntries(h, root, entries);
  return h.digest('hex');
}
const greenDate = iso => { const d = new Date(iso), z = n => String(n).padStart(2, '0');
  return isNaN(d) ? '?' : `${z(d.getDate())}.${z(d.getMonth() + 1)}.${d.getFullYear()} ${z(d.getHours())}:${z(d.getMinutes())}`; };

export async function lauf({ dir, pw, tests, bedienung = 'ablauf-bedienung', text = 'text-regeln', doku = 'doku-regeln', masse = 'hig', schnittstelle = 'schnittstelle-regeln', pruefseite = 'bausteine-pruefseite', katalog = 'bean-katalog', version = 'version-regeln', offline = 'offline-regeln', vorlauf = [doku, version, schnittstelle], argv = process.argv.slice(2) }) {
  const arg = (n, d) => { const i = argv.indexOf(n); return i < 0 ? d : argv[i + 1]; };
  const art = argv[argv.indexOf('--gegenprobe') + 1];
  const alle = argv.includes('--alle'), abdeckung = argv.includes('--abdeckung'), gegenprobe = argv.includes('--gegenprobe') ? (['grundregeln', 'bedienung', 'schema', 'begriffe', 'backlog', 'text', 'masse', 'pruefseite', 'schnittstelle', 'presentation', 'katalog', 'version', 'offline'].includes(art) ? art : '1') : '';
  const alleLaufen = alle || !!gegenprobe;   // die Gegenprobe läuft immer ganz durch
  const browsers = arg('--browser', 'chromium,webkit').split(',');
  const nur = arg('--nur', '') ? arg('--nur', '').split(',') : null;
  // seit 5.7.0 (APD-147/W-2, Zusammenarbeit 0 Nr. 2): Standard höchstens Kerne − 1 gleichzeitig (mindestens 1) – ein Kern bleibt frei für Browser-Prozesse
  // und Node; mit allen Kernen belegt kamen Bildwechsel in WebKit so spät, dass Prüfungen Zwischenzustände maßen (APD-157)
  const jobs = +arg('--jobs', Math.max(1, cpus().length - 1)), zeit = +arg('--zeit', 300) * 1000;
  const root = fileURLToPath(dir), out = new URL('tests/out/', dir), dauerDatei = new URL('dauer.json', out);
  mkdirSync(out, { recursive: true });

  // APD-5/B-8: fehlt ein Browser, sofort abbrechen – nie stillschweigend nur mit dem anderen prüfen.
  for (const br of browsers) {
    if (!pw[br]) { console.log(`✗ Unbekannter Browser ‚${br}‘ (chromium oder webkit)`); return 2; }
    if (!existsSync(pw[br].executablePath())) {
      console.log(`✗ ${br} fehlt – im Ordner tests der App: npx playwright install ${br}${br === 'webkit' ? ' und npx playwright install-deps webkit' : ''}` +
        ' (oder im Setup-Skript der Umgebung, Testfall-Liste APD-5/B-8). Nur einen Browser prüfen: --browser chromium');
      return 2;
    }
  }

  let dauer = {}; try { dauer = JSON.parse(readFileSync(dauerDatei, 'utf8')); } catch {}
  const liste = [];
  if (gegenprobe === 'bedienung') {
    // je Fall ein Lauf der Prüfung der Bedienungshilfen mit genau diesem eingeschleusten Fehler
    for (const br of browsers) for (const [fall, g] of Object.entries(GEGENPROBEN_BEDIENUNG)) if (!nur || nur.includes(fall))
      liste.push({ name: bedienung, teil: fall, br, env: { PRUEF_GEGENPROBE: 'bedienung:' + fall }, zeichen: g.zeichen, key: `${bedienung}:${fall}|${br}`, label: `${bedienung} (${fall}: ${g.was}) · ${br}` });
  } else if (gegenprobe === 'text') {
    // seit 4.37.0 (APD-43 Teil 2, P3): je eingeschleustem Fehler der Textgröße ein Lauf der Prüfung ‚text‘ der App
    for (const br of browsers) for (const [fall, g] of Object.entries(GEGENPROBEN_TEXT)) if (!nur || nur.includes(fall))
      liste.push({ name: text, teil: fall, br, env: { PRUEF_GEGENPROBE: 'text:' + fall }, zeichen: g.zeichen, key: `${text}:${fall}|${br}`, label: `${text} (${fall}: ${g.was}) · ${br}` });
  } else if (gegenprobe === 'masse') {
    // seit 4.51.0 (APD-40 Paket A, APD-40/A-1 bis APD-40/A-8): je eingeschleustem Fehler der Maße und Stile ein Lauf der Prüfung ‚hig‘ der App
    for (const br of browsers) for (const [fall, g] of Object.entries(GEGENPROBEN_MASSE)) if (!nur || nur.includes(fall))
      liste.push({ name: g.test || masse, teil: fall, br, env: { PRUEF_GEGENPROBE: 'masse:' + fall }, zeichen: g.zeichen, key: `${g.test || masse}:${fall}|${br}`, label: `${g.test || masse} (${fall}: ${g.was}) · ${br}` });   // seit 4.52.0: g.test (APD-40 B, C)
  } else if (gegenprobe === 'schema') {
    // seit 4.36.0 (APD-78/S-1 bis APD-78/S-10): je Fall des Nummernschemas ein Lauf der Doku-Prüfung der App mit genau dieser Verletzung
    // (ohne Browser – nur im ersten)
    for (const [fall, g] of Object.entries(GEGENPROBEN_SCHEMA)) if (!nur || nur.includes(fall))
      liste.push({ name: doku, teil: fall, br: browsers[0], env: { PRUEF_GEGENPROBE: 'schema:' + fall }, zeichen: g.zeichen, key: `${doku}:${fall}|${browsers[0]}`, label: `${doku} (${fall}: ${g.was}) · ${browsers[0]}` });
  } else if (gegenprobe === 'begriffe') {
    // seit 4.67.2 (P-118/Z-3, R-10.9): je eingeschleustem Sperrwort (Kommentar in v5/ui.js, Mehrzahl in der Designrichtlinie, Zusammensetzung im
    // Katalog) ein Lauf der Doku-Prüfung der App – genau die Meldung R-10.9 mit dieser Datei muss rot werden (ohne Browser – nur im ersten)
    for (const [fall, g] of Object.entries(GEGENPROBEN_BEGRIFFE)) if (!nur || nur.includes(fall))
      liste.push({ name: doku, teil: fall, br: browsers[0], env: { PRUEF_GEGENPROBE: 'begriffe:' + fall }, zeichen: g.zeichen, key: `${doku}:${fall}|${browsers[0]}`, label: `${doku} (${fall}: ${g.was}) · ${browsers[0]}` });
  } else if (gegenprobe === 'backlog') {
    // seit 5.1.0 (APD-158/T-5): ein Eintrag fällt aus der Ausgabe von werkzeug/backlog.mjs – checkBacklogHeads (Doku-Prüfung der App) muss mit APD-158/T-1
    // rot werden (ohne Browser – nur im ersten)
    for (const [fall, g] of Object.entries(GEGENPROBEN_BACKLOG)) if (!nur || nur.includes(fall))
      liste.push({ name: doku, teil: fall, br: browsers[0], env: { PRUEF_GEGENPROBE: 'backlog:' + fall }, zeichen: g.zeichen, key: `${doku}:${fall}|${browsers[0]}`, label: `${doku} (${fall}: ${g.was}) · ${browsers[0]}` });
  } else if (gegenprobe === 'schnittstelle') {
    // seit 5.0.0 (APD-145, R-1.14): je eingeschleustem Fehler der Schnittstelle (global, fehlt, ohneAD, englisch) ein Lauf von schnittstelle-regeln
    // (im Vorlauf nur im ersten Browser – hier ebenso)
    for (const [fall, g] of Object.entries(GEGENPROBEN_SCHNITTSTELLE)) if (!nur || nur.includes(fall))
      liste.push({ name: schnittstelle, teil: fall, br: browsers[0], env: { PRUEF_GEGENPROBE: 'schnittstelle:' + fall }, zeichen: g.zeichen, key: `${schnittstelle}:${fall}|${browsers[0]}`, label: `${schnittstelle} (${fall}: ${g.was}) · ${browsers[0]}` });
  } else if (gegenprobe === 'presentation') {
    // seit 5.0.0 (APD-149): je eingeschleustem Fehler der Beans presentation und commands ein Lauf von bean-katalog, Teil presentation
    for (const br of browsers) for (const [fall, g] of Object.entries(GEGENPROBEN_PRESENTATION)) {
      if (!nur || nur.includes(katalog) || nur.includes(fall))
        liste.push({ name: katalog, teil: `presentation:${fall}`, br, env: { PRUEF_TEIL: 'presentation', PRUEF_GEGENPROBE: 'presentation:' + fall }, zeichen: g.zeichen,
          key: `${katalog}:presentation:${fall}|${br}`, label: `${katalog} (presentation: ${g.was}) · ${br}` });
      // seit 5.14.0 (APD-149/S-25): ein Fall mit app läuft zusätzlich mit dieser Prüfung der App (presentationGegenprobe ändert ui.js der Fassung)
      if (g.app && (!nur || nur.includes(g.app.test) || nur.includes(fall)))
        liste.push({ name: g.app.test, teil: `presentation:${fall}`, br, env: { PRUEF_GEGENPROBE: 'presentation:' + fall }, zeichen: g.app.zeichen,
          key: `${g.app.test}:presentation:${fall}|${br}`, label: `${g.app.test} (presentation: ${g.was}) · ${br}` });
    }
  } else if (gegenprobe === 'katalog') {
    // seit 5.12.0 (APD-135/T-9): je eingeschleustem Fehler der Beans highlight, longpress und liveregion ein Lauf von bean-katalog (nur diese Beans, iPad quer)
    for (const br of browsers) for (const [fall, g] of Object.entries(GEGENPROBEN_KATALOG)) if (!nur || nur.includes(katalog) || nur.includes(fall))
      liste.push({ name: katalog, teil: `katalog:${fall}`, br, env: { PRUEF_GEGENPROBE: 'katalog:' + fall }, zeichen: g.zeichen,
        key: `${katalog}:katalog:${fall}|${br}`, label: `${katalog} (katalog: ${g.was}) · ${br}` });
  } else if (gegenprobe === 'version') {
    // seit 5.4.0 (APD-142/G-1): je eingeschleustem Fehler der AD-Bean application ein Lauf von version-regeln, je Browser
    for (const br of browsers) for (const [fall, g] of Object.entries(GEGENPROBEN_VERSION)) if (!nur || nur.includes(version) || nur.includes(fall))
      liste.push({ name: version, teil: fall, br, env: { PRUEF_GEGENPROBE: 'version:' + fall }, zeichen: g.zeichen, key: `${version}:${fall}|${br}`, label: `${version} (${fall}: ${g.was}) · ${br}` });
  } else if (gegenprobe === 'offline') {
    // seit 5.5.0 (APD-142/S-6): je eingeschleustem Fehler der sw.js (AD-Bean serviceworker) ein Lauf von offline-regeln, je Browser
    for (const br of browsers) for (const [fall, g] of Object.entries(GEGENPROBEN_OFFLINE)) if (!nur || nur.includes(offline) || nur.includes(fall))
      liste.push({ name: offline, teil: fall, br, env: { PRUEF_GEGENPROBE: 'offline:' + fall }, zeichen: g.zeichen, key: `${offline}:${fall}|${br}`, label: `${offline} (${fall}: ${g.was}) · ${br}` });
  } else if (gegenprobe === 'pruefseite') {
    // seit 4.64.0 (APD-135/B-3.1, APD-135/E-6): je Teil der Prüfseite und je eingeschleustem Fehler seiner Bausteine ein Lauf; ein Teil ohne Fehler prüft nichts
    const t = tests.find(x => (typeof x === 'string' ? x : x.name) === pruefseite);
    const teile = (typeof t === 'object' && t.teile) || {};
    const ohne = Object.keys(teile).filter(teil => !Object.keys(GEGENPROBEN_PRUEFSEITE[teil] || {}).length);
    if (!t || !Object.keys(teile).length || ohne.length) {
      console.log(`✗ Gegenprobe der Prüfseite: ${!t ? `‚${pruefseite}‘ steht nicht in tests/alle.mjs` : !Object.keys(teile).length ? `‚${pruefseite}‘ ohne Teile` : `Teil ohne eingeschleusten Fehler: ${ohne.join(', ')}`}`);
      return 1;
    }
    for (const br of browsers) for (const [teil, env] of Object.entries(teile)) for (const [fall, g] of Object.entries(GEGENPROBEN_PRUEFSEITE[teil])) if (!nur || nur.includes(pruefseite) || nur.includes(teil) || nur.includes(fall))
      liste.push({ name: pruefseite, teil: `${teil}:${fall}`, br, env: { PRUEF_TEIL: teil, ...env, PRUEF_GEGENPROBE: 'pruefseite:' + fall }, zeichen: g.zeichen,
        key: `${pruefseite}:${teil}:${fall}|${br}`, label: `${pruefseite} (${teil}: ${g.baustein} – ${g.was}) · ${br}` });
  } else for (const t of tests) {
    const name = typeof t === 'string' ? t : t.name;
    if (nur && !nur.includes(name)) continue;
    const teile = (typeof t === 'object' && t.teile) || { '': {} };
    // APD-135/Z-3 (C-37): die Doku-Prüfung startet keinen Browser – nur im ersten
    for (const br of name === doku || name === schnittstelle ? browsers.slice(0, 1) : browsers) for (const [teil, env] of Object.entries(teile))
      liste.push({ name, teil, br, env: { ...(teil ? { PRUEF_TEIL: teil } : {}), ...env }, key: `${name}${teil ? ':' + teil : ''}|${br}`, label: `${name}${teil ? ' (' + teil + ')' : ''} · ${br}` });
  }
  // Je Browser (in der Reihenfolge von --browser) die längsten zuerst (APD-135/Z-5, C-43: die kurzen füllen am Ende die Lücken);
  // noch nie gemessene ganz vorne.
  const lang = j => dauer[j.key] ?? Number.MAX_SAFE_INTEGER;
  liste.sort((a, b) => browsers.indexOf(a.br) - browsers.indexOf(b.br) || lang(b) - lang(a));
  // APD-135/Z-1 bis Z-4 (C-44): der Vorlauf (`doku-regeln`, `version-regeln`, seit 4.64.0 `schnittstelle-regeln`) läuft vor allen anderen, einer nach dem anderen – rot bricht sofort ab
  // (eine falsche Versionstabelle kostet sonst einen ganzen Lauf). Nicht in der Gegenprobe: dort ist rot gewollt, sie läuft ganz durch.
  const vor = gegenprobe ? [] : liste.filter(j => vorlauf.includes(j.name));
  for (const j of vor) liste.splice(liste.indexOf(j), 1);
  console.log(`${vor.length + liste.length} Läufe (${browsers.join(' + ')}), bis zu ${jobs} gleichzeitig${browsers.length > 1 ? ', Browser nacheinander' : ''}${gegenprobe ? ', ohne Abbruch' : `, ein roter Lauf sofort allein${alle ? ', ohne Abbruch' : ', Abbruch ab dem dritten bestätigt roten Lauf'}`}${gegenprobe ? ` – Gegenprobe${gegenprobe === 'grundregeln' ? ' der Grundregeln' : ''}` : ''}\n`);

  const start = Date.now(), laufend = new Set(), rot = [], wackelt = [], allein = [];
  const dateiName = j => `${j.name}${j.teil ? '-' + j.teil : ''}-${j.br}`.replace(/[^\wäöüÄÖÜß.-]+/g, '_');
  const rotDatei = j => `tests/out/rot-${dateiName(j)}.txt`;   // seit 5.16.0 (APD-173)
  // APD-147 B (seit 5.9.0, Zusammenarbeit 0 Nr. 2 ‚Grüne Ergebnisse gelten weiter‘, Testfall-Liste APD-147/T-13 bis T-27): tests/out/gruen.json – je Schlüssel
  // (Name, Teil, Browser) die Prüfsumme, die Version (App, Fassung, AppDesign), die Zeit und die Dateien der Lesespur. Geschrieben in jedem Lauf ohne Gegenprobe,
  // sofort nach jedem Lauf, der beim ersten Versuch grün war (ein Abbruch verliert nichts, APD-147/T-27); ein roter Lauf unter Last fällt sofort heraus – auch wenn er
  // allein grün wird (Wackler, APD-147/T-21) –, Einträge einer anderen Version beim Start (T-20). Übernommen nur mit --gruen-uebernehmen (setzt nur
  // werkzeug/veroeffentlichen.mjs in los, APD-147/T-24): ein Lauf startet nicht, wenn sein Eintrag dieselbe Version hat und die Prüfsumme über seine Dateien heute
  // gleich ist. Nie übernommen: Vorlauf (APD-147/T-23), Gegenproben (T-25, gruen.json bleibt unverändert), --abdeckung (die Abdeckung käme sonst nicht zustande).
  const total = vor.length + liste.length, reused = [], takeOver = argv.includes('--gruen-uebernehmen') && !gegenprobe && !abdeckung;
  const traceOn = !gegenprobe && process.env.PRUEF_LESESPUR_AUS !== '1', traceDir = join(root, 'tests', 'out', 'lesespur'), greenFile = new URL('gruen.json', out);
  const traceFile = j => join(traceDir, `${dateiName(j)}.txt`);
  let ctx = null, base = '', green = {};
  const saveGreen = () => writeFileSync(greenFile, JSON.stringify(green, null, 1));
  if (!gegenprobe) {
    ctx = appContext(root); base = baseSum(root, ctx);
    try { green = JSON.parse(readFileSync(greenFile, 'utf8')) || {}; } catch {}
    for (const k of Object.keys(green)) if (green[k]?.version !== ctx.version) delete green[k];
    saveGreen(); mkdirSync(traceDir, { recursive: true });
    if (takeOver) for (const j of [...liste]) {
      const e = green[j.key];
      if (!e || !Array.isArray(e.files) || e.sum !== runSum(root, base, j, browserRevision(pw, j.br), e.files)) continue;
      reused.push({ j, time: e.time }); liste.splice(liste.indexOf(j), 1);
    }
  }
  const noteGreen = j => {
    const files = traceEntries(root, traceOn ? traceFile(j) : '', j.name);
    green[j.key] = { sum: runSum(root, base, j, browserRevision(pw, j.br), files), version: ctx.version, time: new Date().toISOString(), files };
    saveGreen();
  };
  const dropGreen = j => { if (green[j.key]) { delete green[j.key]; saveGreen(); } };
  const noteReused = () => { if (!gegenprobe) writeFileSync(new URL('uebernommen.json', out), JSON.stringify(reused.map(r => r.j.label))); };
  let abbruch = false, next = 0, bestaetigt = 0, solo = null;
  const beende = c => { try { process.kill(-c.pid, 'SIGKILL'); } catch {} };
  // Ein Lauf als eigener Prozess; Zeitgrenze zählt wie rot (APD-85/W-8, APD-147/T-8).
  const starte = (j, bei) => {
    const t0 = Date.now(); let text = '';
    // APD-147 B: die Lesespur über NODE_OPTIONS – so auch in Node-Kindprozessen der Prüfung (Playwright startet die Browser ohne Node)
    if (!gegenprobe) rmSync(traceFile(j), { force: true });   // nie die Spur eines früheren Laufs lesen
    const trace = traceOn ? { NODE_OPTIONS: `${process.env.NODE_OPTIONS ? process.env.NODE_OPTIONS + ' ' : ''}--import=${READ_TRACE}`, PRUEF_LESESPUR: traceFile(j) } : {};
    const c = spawn(process.execPath, [`tests/${j.name}.mjs`], { cwd: root, detached: true, env: { ...process.env, ...trace, PRUEF_BROWSER: j.br, ...(gegenprobe ? { PRUEF_GEGENPROBE: gegenprobe } : {}), ...j.env } });
    c.stdout.on('data', d => text += d); c.stderr.on('data', d => text += d);
    const uhr = setTimeout(() => { text += `\n✗ Zeitgrenze ${zeit / 1000} s überschritten – Test abgebrochen`; beende(c); }, zeit);
    c.on('close', code => { clearTimeout(uhr); bei(c, code, text, Date.now() - t0); });
    return c;
  };
  // APD-147 A (seit 5.8.0, Zusammenarbeit 0 Nr. 2): ein roter Lauf unter Last kommt in die Warteschlange ‚allein‘ – solange sie nicht leer ist, startet kein
  // neuer Lauf; sind die laufenden fertig, läuft der rote ohne Last (APD-147/T-1, T-5), mehrere nacheinander, jeder genau einmal (T-6); erst dann geht es weiter, auch
  // vor dem Wechsel zum nächsten Browser (APD-147/T-9, APD-11). Grün heißt ‚wackelt‘ (gemeldet, gilt als grün), wieder rot heißt bestätigt rot (T-2); Abbruch erst ab dem
  // dritten bestätigt roten Lauf (ohne --alle, APD-147/T-3, T-4, T-7) – zu diesem Zeitpunkt läuft nichts anderes, die übrigen werden nicht mehr gestartet. Nicht in der
  // Gegenprobe (rot ist dort gewollt, APD-85/W-6). Die Dauer einer Wiederholung ersetzt nicht die gemessene Dauer unter Last (APD-85/W-10).
  // Bis 5.7.0 (APD-85 Teil 1): rote nur vorgemerkt, Abbruch ab dem dritten roten unter Last, die übrigen am Ende einmal allein – drei Wackler brachen so
  // jedes Mal einen ganzen Lauf ab, bevor einer erkannt war (APD-147, Analyse 0031).
  const GRENZE = 3;
  if (vor.length) {
    console.log(`Vorlauf: ${vor.map(j => j.label).join(', ')}`);
    for (const j of vor) {
      const [code, text, ms] = await new Promise(ok => starte(j, (c, code, text, ms) => ok([code, text, ms])));
      if (code === 0) { dauer[j.key] = ms; console.log(`✓ ${j.label}  ${mmss(ms)}`); continue; }
      console.log(`✗ ${j.label}  ${mmss(ms)}  (Rückgabewert ${code})`);
      writeFileSync(dauerDatei, JSON.stringify(dauer, null, 1));
      if (!gegenprobe) { writeFileSync(new URL('wackelt.json', out), '[]'); reused.length = 0; noteReused(); }
      const zeilen = text.trim().split('\n');
      console.log(`\n── ${j.label} ──\n${zeilen.slice(0, 60).join('\n')}`);
      console.log(`\nVorlauf rot: ${j.label} – Abbruch vor den übrigen ${liste.length} Läufen nach ${mmss(Date.now() - start)} (APD-135/Z-1)`);
      return 1;
    }
    console.log('');
  }
  if (reused.length) console.log(`${reused.map(({ j, time }) => `= übernommen: ${j.label} (grün am ${greenDate(time)})`).join('\n')}${liste.length ? '\n' : ''}`);
  await new Promise(fertig => {
    const weiter = () => {
      if (solo) return;   // eine Wiederholung läuft – wirklich allein
      if (allein.length && !abbruch) {
        if (laufend.size) return;   // keine neuen Läufe, bis die laufenden fertig sind
        const r = allein.shift();
        console.log(`↻ ${r.j.label} – allein wiederholen (ohne Last)`);
        solo = starte(r.j, (c, code, text, ms) => {
          solo = null;
          if (code === 0) {
            // APD-135/Z-6 (C-68): die Ausgabe des roten Laufs unter Last bleibt erhalten – sonst lässt sich ein Wackler nie klären (APD-134)
            const datei = `tests/out/wackelt-${dateiName(r.j)}.txt`;
            writeFileSync(new URL(datei, dir), `${r.j.label} – rot unter Last (Rückgabewert ${r.code}), allein grün\n\n${r.text}`);
            rmSync(new URL(rotDatei(r.j), dir), { force: true });
            wackelt.push({ ...r.j, datei });
            console.log(`⚠ wackelt: ${r.j.name}${r.j.teil ? ' (' + r.j.teil + ')' : ''} · ${r.j.br} (rot unter Last, allein grün)  ${mmss(ms)} – Ausgabe: ${datei}`);
          } else {
            r.text = text; r.code = code; rot.push(r); bestaetigt++;
            console.log(`✗ ${r.j.label}  ${mmss(ms)}  allein wieder rot (bestätigt, Rückgabewert ${code})`);
            if (!alleLaufen && bestaetigt >= GRENZE) abbruch = true;
          }
          weiter();
        });
        return;
      }
      if (!laufend.size && (abbruch || next >= liste.length)) return fertig();
      while (!abbruch && laufend.size < jobs && next < liste.length) {
        // APD-11: der nächste Browser beginnt erst, wenn alle Läufe des vorigen fertig sind.
        if (laufend.size && next > 0 && liste[next].br !== liste[next - 1].br) break;
        const j = liste[next++];
        laufend.add(starte(j, (c, code, text, ms) => {
          laufend.delete(c);
          if (code === 0) { dauer[j.key] = ms; console.log(`✓ ${j.label}  ${mmss(ms)}`); if (!gegenprobe) noteGreen(j); }
          else if (gegenprobe) { rot.push({ j, text, code }); console.log(`✗ ${j.label}  ${mmss(ms)}  (Rückgabewert ${code})`); }
          else {
            dropGreen(j); allein.push({ j, text, code });
            // APD-173 (seit 5.16.0): sofort sichern; der Zeitpunkt zeigt, ob die Datei aus einem früheren Prüflauf stammt
            writeFileSync(new URL(rotDatei(j), dir), `${j.label} – rot unter Last (Rückgabewert ${code}), ${new Date().toISOString()}\n\n${text}`);
            console.log(`✗ ${j.label}  ${mmss(ms)}  (Rückgabewert ${code}) – rot unter Last: keine neuen Läufe, dann allein wiederholen`);
          }
          weiter();
        }));
      }
    };
    weiter();
  });
  // nach dem Abbruch nicht mehr allein wiederholt: zählen als rot (rot unter Last ist kein Beleg für grün)
  for (const r of allein) { r.ohneWiederholung = true; rot.push(r); }
  writeFileSync(dauerDatei, JSON.stringify(dauer, null, 1));
  // APD-85/W-11: die Wackler für die Zusammenfassung des Veröffentlichungs-Skripts
  if (!gegenprobe) writeFileSync(new URL('wackelt.json', out), JSON.stringify(wackelt.map(j => j.label)));
  noteReused();   // APD-147 B: die übernommenen für die Zusammenfassung von veroeffentlichen.mjs

  const zeitGesamt = mmss(Date.now() - start);
  if (abdeckung) {
    const m = new Map();
    // APD-135/Z-7 (C-29): je Teil eine eigene Datei abdeckung-<Name>~<Teil>-<Browser>.json (PRUEF_TEIL, pruefe.mjs)
    for (const f of readdirSync(out).filter(f => /^abdeckung-.*\.json$/.test(f))) {
      const [, name, teil, br] = f.match(/^abdeckung-(.+?)(?:~(.+))?-(chromium|webkit)\.json$/) || [];
      if (name) m.set(`${name}${teil ? ' (' + teil.replace(/_/g, ' ') + ')' : ''} · ${br}`, JSON.parse(readFileSync(new URL(f, out), 'utf8')));
    }
    console.log('\nAbdeckung (Test × Ansicht):');
    for (const [k, v] of [...m].sort()) console.log(`  ${k.padEnd(44)} ${v.join(' · ') || '–'}`);
  }
  if (gegenprobe) {
    // Bei den Grundregeln zählen nur Tests mit Grundregeln (Schritte); die anderen dürfen grün bleiben.
    const pruefbar = gegenprobe === 'grundregeln' ? liste.filter(j => !/^(doku|version|abgleich|kontextmenue)-regeln$|^ablauf-abgleich-faelle$|^hig$/.test(j.name)) : liste;
    // Rot zählt nur, wenn genau die Gegenprobe gemeldet wurde (nicht ein anderer Fehler).
    const zeichen = gegenprobe === 'grundregeln' ? /R-6\.3 Text ragt über div\.ad-alert-message hinaus: ‚#gegenprobe a/ : /Gegenprobe/;
    const gruen = pruefbar.filter(j => !rot.some(r => r.j === j && (j.zeichen || zeichen).test(r.text)));
    console.log(gruen.length ? `\n✗ Gegenprobe: ${gruen.length} Test(s) meldeten die Gegenprobe nicht – sie prüfen nichts: ${gruen.map(j => j.label).join(', ')}` : `\nGegenprobe${gegenprobe === 'grundregeln' ? ' der Grundregeln' : gegenprobe === 'bedienung' ? ' der Bedienungshilfen' : gegenprobe === 'text' ? ' der Textgröße' : gegenprobe === 'masse' ? ' der Maße und Stile' : gegenprobe === 'schema' ? ' des Nummernschemas' : gegenprobe === 'backlog' ? ' der Backlog-Köpfe' : gegenprobe === 'pruefseite' ? ' der Prüfseite' : gegenprobe === 'schnittstelle' ? ' der Schnittstelle' : gegenprobe === 'presentation' ? ' der Beans presentation und commands' : gegenprobe === 'offline' ? ' des Service Workers' : ''}: alle ${pruefbar.length} Läufe wurden rot – jeder mit der passenden Meldung.`);
    return gruen.length ? 1 : 0;
  }
  if (rot.length) {
    for (const { j, text, ohneWiederholung } of rot) {
      const zeilen = text.trim().split('\n'), wichtig = zeilen.filter(z => /✗|Abweichung|^- |^\s{4}|Error|error/.test(z));
      console.log(`\n── ${j.label}${ohneWiederholung ? ' (rot unter Last, nach dem Abbruch nicht mehr allein wiederholt)' : ''} ──\n${(wichtig.length ? wichtig : zeilen).slice(0, 60).join('\n')}`);
    }
    const offen = liste.length - next;
    const w = wackelt.length ? ` · ${wackelt.length} wackelt: ${wackelt.map(j => `${j.label} (Ausgabe: ${j.datei})`).join(', ')}` : '';
    console.log(`\n${rot.length} Test(s) rot nach ${zeitGesamt}${abbruch && offen ? ` – ${offen} nicht mehr gestartet` : ''}${abbruch ? ` (Abbruch ab dem ${GRENZE}. bestätigt roten Lauf; alle sehen: --alle)` : ''}${w}${reused.length ? ` · davon ${reused.length} übernommen` : ''}`);
    return 1;
  }
  console.log(`\nAlle ${total} Läufe grün in ${zeitGesamt}${reused.length ? ` – davon ${reused.length} übernommen` : ''}${wackelt.length ? ` – davon ${wackelt.length} wackelt: ${wackelt.map(j => `${j.label} (Ausgabe: ${j.datei})`).join(', ')}` : ''}`);
  return 0;
}
