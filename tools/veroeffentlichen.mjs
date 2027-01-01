// AppDesign 4.14.1 · Veröffentlichungs-Skript (APD-5 Version B, Testfall-Liste Teil E; Zusammenarbeit allgemein 0 Nr. 9 und 10).
// Zwei Schritte, damit Claude dazwischen die Texte (CHANGELOG, Testfälle, Backlog) schreibt:
//   node tools/veroeffentlichen.mjs vorbereiten --ad 4.14.0 --app reiselogbuch=3.13.0
//        erhöht alle Versionsnummern (AppDesign und App) und legt die feste Fassung fassung/4.14.0/ an (APD-5/D-1);
//        ohne --ad bleibt die App auf ihrer Fassung, ohne --app bleiben alle Apps unverändert (heben nur nach Rückfrage, APD-5/D-4).
//        Seit 5.5.0 (APD-142): in sw.js der App CACHE und AD_FASSUNG (AD-Bean serviceworker), dazu AD_VERSION in vN/serviceworker.js.
//   node tools/veroeffentlichen.mjs vorbereiten --app reiselogbuch=3.62.0 --fassung 5.3.0
//        (seit 5.3.0, APD-164) hebt die App auf eine schon veröffentlichte Fassung (fassung/5.3.0/ auf origin/main, neuer als ihre bisherige);
//        nicht zusammen mit --ad. AppDesign bleibt unverändert; danach los --nur-app.
//   node tools/veroeffentlichen.mjs fassung
//        legt die Fassung der aktuellen AppDesign-Version neu an (nach Änderungen am Arbeitsstand vN/ oder tests/, nur vor dem Veröffentlichen).
// Seit 5.0.0 (APD-145/T-12): der Arbeitsstand ist der Ordner vN/ mit der höchsten Hauptversion (tests/version.mjs – arbeitsOrdner); eine
//        Hauptversion legt Claude vorher als Kopie an (v5/ aus v4/), dann setzt vorbereiten die Version nur dort, ältere Ordner bleiben unberührt.
//   node tools/veroeffentlichen.mjs los [--app reiselogbuch] [--nur-app] [--jobs N]
//        prüft (Zweig, keine offenen Änderungen, Texte, Fassung, alle Tests der App) und veröffentlicht: erst AppDesign
//        (--no-ff nach main, Push, Pages-Lauf abwarten), dann die App genauso. --nur-app: AppDesign ist schon online.
//        --jobs N (seit 4.39.0, APD-85): so viele Prüfungen gleichzeitig (Standard seit 5.7.0: Kerne − 1, tests/lauf.mjs, APD-147/W-2) – weniger Last für WebKit.
//        Seit 4.47.0 (APD-102): vor dem Prüflauf holt los origin/main; ist main neuer als der Vorbereitungs-Zweig, führt es main in den
//        Zweig zusammen und prüft genau diesen Stand – bei einem Konflikt Abbruch vor dem Prüflauf (Zweig unverändert, nichts gepusht).
//        Seit 4.58.0 (APD-128): --stufe text (nur mit --nur-app) prüft nur die Prüfungen der Stufe Text (tools/pruefstufe.mjs); passt die
//        Stufe nicht, Abbruch vor dem Prüflauf. Der Merge-Commit auf main trägt dann ‚(Prüfstufe Text)‘ – die nächste Version läuft voll (D-4).
//        Seit 5.17.0 (APD-147): --stufe werkzeug (nicht mit --nur-app) – AppDesign ändert nur Werkzeuge, Prüfungen und Texte: Grundprüfungen, Selbsttests der
//        geänderten Werkzeuge und alle Prüfungen mit geänderter Prüfdatei oder geändertem Modul, in der vorbereiteten App oder im Probe-Prüflauf;
//        ‚(Prüfstufe Werkzeug)‘ steht in den Merge-Commits beider Repos, die nächste Version läuft voll (APD-147/T-41).
//        Seit 5.2.0 (APD-162): ist keine App vorbereitet (und nicht --nur-app), prüft los AppDesign X mit einem Probe-Prüflauf – je App neben
//        AppDesign eine Kopie .probe-<name>/ neben AppDesign mit fassung/X/ statt ihrer Fassung (index.html, sw.js, tests/, AD_NEEDED, Doku-Versionen),
//        darin node tests/alle.mjs voll; rot → nichts veröffentlicht; die Kopie wird danach immer gelöscht, das App-Repo bleibt unverändert.
//        Seit 5.7.0 (APD-147/W-4, Zusammenarbeit 0 Nr. 2 ‚Kein blinder Neustart‘): los merkt sich rote Prüfläufe je Version (AppDesign X und die
//        vorbereiteten Apps, z. B. ‚AppDesign 5.7.0 · Reiselogbuch 3.65.0‘) in tools/out/rote-prueflaeufe.json (von Git ignoriert); nach zwei roten
//        bricht ein weiterer Start vor dem Prüflauf ab (nichts geprüft, nichts geändert), solange keine Datei notes/<Thema> <Chatnummer> Ursache
//        Prüflauf.md da ist, die eine dieser Versionen nennt. Eine neue Version beginnt bei 0.
//        Seit 5.8.0 (APD-147 A, Meldepflicht M-2, Zusammenarbeit 0 Nr. 2): los schreibt die Wackler des Prüflaufs (rot unter Last, allein grün – tests/lauf.mjs)
//        nach tools/out/wackler.json (von Git ignoriert; ohne Wackler leer) und nennt am Schluss ‚Meldepflicht: Bericht und Backlog (0 Nr. 2)‘;
//        vorbereiten bricht ab (nichts geändert), solange ein Wackler daraus in keinem offenen Backlog-Punkt steht (BACKLOG.md von AppDesign oder der App,
//        Abschnitte vor ‚## Erledigt‘; Name der Prüfung mit Teil und Browser in derselben Zeile). Gilt nur im selben Container.
//        Seit 5.9.0 (APD-147 B, Testfall APD-147/T-28, Zusammenarbeit 0 Nr. 2 ‚Grüne Ergebnisse gelten weiter‘): los startet tests/alle.mjs immer mit
//        --gruen-uebernehmen (auch im Probe-Prüflauf und mit --stufe text) – tests/lauf.mjs startet eine Prüfung nicht, die in einem früheren Prüflauf
//        dieser Version beim ersten Versuch grün war und deren Prüfsumme gleich ist (tests/out/gruen.json); los nennt im Ergebnis je App ‚N übernommen‘
//        (aus tests/out/uebernommen.json). Für den Probe-Prüflauf liegt gruen.json der Kopie im App-Repo als tests/out/gruen-probe.json (von Git ignoriert)
//        und kommt beim nächsten Probe-Prüflauf zurück in die Kopie – die Kopie wird nach jedem Lauf gelöscht.
//        Seit 5.21.0 (APD-191): vor dem Prüflauf jeder vorbereiteten App laufen die Selbsttests der Repos, die mit ihr arbeiten (tools/apps.json, selbsttests –
//        Reiselogbuch: ReiseLogBuch-Import, werkzeug/pruefen.mjs --selbsttest, rund 1 min in Chromium und WebKit), gegen die vorbereitete Version. Rot, oder das
//        Repo bzw. sein werkzeug/node_modules fehlt: Abbruch, nichts veröffentlicht – das Prüfwerkzeug des Imports war seit AppDesign 5.0.0 unbemerkt kaputt.
//        Seit Umsetzungsplan Schritt 1.3 (APD-149): vor allen Prüfungen sucht Gitleaks (tools/secrets.mjs) in jedem Commit, der noch nicht auf main ist, nach Passwörtern
//        und Schlüsseln. Ein Fund oder ein fehlendes Gitleaks: Abbruch, nichts veröffentlicht.
//   node tools/veroeffentlichen.mjs probe [--app reiselogbuch] [--loeschen]
//        (seit 5.2.0, APD-162, Handwerkzeug) legt nur die Kopie des Probe-Prüflaufs an (wie los, ohne Prüfung) bzw. löscht sie mit --loeschen.
//   node tools/veroeffentlichen.mjs stufe [--app reiselogbuch]
//        (seit 4.58.0, APD-128) nur lesen: schlägt die Prüfstufe vor (Text bzw. seit 5.17.0 Werkzeug mit Liste der Prüfungen oder voll mit Grund) – Vergleich des
//        Arbeitsordners mit dem gemeinsamen Stand von origin/main; für die Bau-Frage (Zusammenarbeit 0 Nr. 2 und 21).
// Seit 4.14.1 ohne Git-Markierung (aus der Cloud gesperrt): veröffentlicht = fassung/X.Y.Z/ liegt auf origin/main.
// AppDesign und die Apps liegen nebeneinander (Liste tools/apps.json). Rückgabewert 0 = fertig, 1 = abgebrochen.
// Für den Selbsttest: --ad-dir <Ordner>, VEROEFF_PAGES=success|failure|haengt (Pages-Lauf nachgebildet), VEROEFF_PAGES_MAX_S,
// VEROEFF_WARTE_MS (Grundzeit der Wiederholungen, Standard 1000 → 2, 4, 8, 16 s); seit 4.47.0 (APD-102) VEROEFF_FETCH_FEHLT=n (die ersten
// n git fetch scheitern, APD-102/M-7) und VEROEFF_OHNE_VORHER=1 (Gegenprobe APD-102/M-8: kein Zusammenführen vor dem Prüflauf); seit 4.58.0
// VEROEFF_GEGENPROBE=stufe (Gegenprobe APD-128/M-17: Code wird nicht verglichen); seit 5.21.0 VEROEFF_GEGENPROBE=selbsttests (Gegenprobe APD-191/T-4); VEROEFF_GEGENPROBE=geheimnisse (Gegenprobe APD-149/GL-8); seit 5.17.0 VEROEFF_GEGENPROBE=werkzeug (APD-147/T-38: ui.js wird nicht verglichen); seit 5.3.0 VEROEFF_GEGENPROBE=fassung (Gegenprobe APD-164/V-6:
// --fassung wird nicht übernommen) und VEROEFF_GEGENPROBE=wackler (Gegenprobe APD-163/W-4: Wackler-Ausgaben der Kopie werden nicht gesichert).
import { readFileSync, writeFileSync, existsSync, mkdirSync, rmSync, copyFileSync, lstatSync, unlinkSync, symlinkSync, readdirSync } from 'node:fs';
import { execFileSync, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';
import { vergleiche, fassungQuellen, fassungListe, pruefsummen, checkFassungen, arbeitsOrdner, releaseName } from '../tests/version.mjs';
import { bewerte, bewerteWerkzeug, pruefungenAusListe } from './pruefstufe.mjs';
import { findSecrets } from './secrets.mjs';

const argv = process.argv.slice(2), befehl = argv[0];
const opt = n => { const i = argv.indexOf(n); return i < 0 ? undefined : argv[i + 1]; };
const opts = n => argv.flatMap((a, i) => a === n ? [argv[i + 1]] : []);
const AD = opt('--ad-dir') ? new URL(opt('--ad-dir').replace(/\/?$/, '/'), `file://${process.cwd()}/`) : new URL('../', import.meta.url);
const APPS = JSON.parse(readFileSync(new URL('tools/apps.json', AD), 'utf8')).map(a => ({ ...a, dir: new URL(`../${a.repo}/`, AD) }));
const WARTE = +(process.env.VEROEFF_WARTE_MS ?? 1000);
const pfad = u => fileURLToPath(u);
const lies = (base, f) => readFileSync(new URL(f, base), 'utf8');
const git = (dir, ...a) => execFileSync('git', ['-C', pfad(dir), ...a], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
const gitOk = (dir, ...a) => { try { return git(dir, ...a); } catch { return null; } };
const sleep = ms => new Promise(r => setTimeout(r, ms));
class Abbruch extends Error {}
const abbruch = t => { throw new Abbruch(t); };
const heute = () => new Intl.DateTimeFormat('de-DE', { timeZone: 'Europe/Berlin', day: '2-digit', month: '2-digit', year: 'numeric' }).format(new Date());
const jetzt = () => { const p = Object.fromEntries(new Intl.DateTimeFormat('de-DE', { timeZone: 'Europe/Berlin', day: '2-digit', month: '2-digit',
  year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(new Date()).map(x => [x.type, x.value]));
  return `${p.day}.${p.month}.${p.year} um ${p.hour}:${p.minute}`; };
const V = () => arbeitsOrdner(AD);
const adVersion = () => lies(AD, `${V()}/ui.js`).match(/const AD_VERSION = '([\d.]+)'/)?.[1];
const appVersion = a => lies(a.dir, 'index.html').match(/const APP_VERSION = '([\d.]+)'/)?.[1];
const appFassung = a => lies(a.dir, 'index.html').match(/const AD_NEEDED = '([\d.]+)'/)?.[1];
const version = text => text.match(/\*\*Version (\d+\.\d+\.\d+)\*\*/)?.[1];
const online = v => { gitOk(AD, 'fetch', '-q', 'origin', 'main'); return gitOk(AD, 'cat-file', '-e', `origin/main:fassung/${v}/ui.js`) !== null; };

// Änderungen erst sammeln, dann alle zusammen schreiben – bei einem Fehler bleibt alles unverändert (APD-5/E-2).
function aenderungen() {
  const neu = new Map();
  return {
    ersetze(base, f, pairs) {
      const key = new URL(f, base).href;
      let t = neu.get(key) ?? lies(base, f);
      for (const [re, by, wie = 1] of pairs) {
        const n = (t.match(new RegExp(re.source, re.flags.includes('g') ? re.flags : re.flags + 'g')) || []).length;
        if (wie === 1 ? n !== 1 : n < 1) abbruch(`${pfad(new URL(f, base))}: Stelle ${re} ${n ? n + '-mal' : 'nicht'} gefunden – nichts geändert`);
        t = t.replace(re, by);
      }
      neu.set(key, t);
    },
    schreibe() { for (const [k, t] of neu) writeFileSync(new URL(k), t); return [...neu.keys()].map(k => pfad(new URL(k))); },
  };
}

function legeFassungAn() {
  const v = adVersion();
  if (online(v)) abbruch(`AppDesign ${v} ist schon veröffentlicht (fassung/${v}/ auf main) – eine Fassung ist unveränderlich, neue Version mit ‚vorbereiten‘`);
  const ziel = new URL(`fassung/${v}/`, AD);
  rmSync(ziel, { recursive: true, force: true });
  for (const [z, q] of Object.entries(fassungQuellen(AD))) { mkdirSync(new URL('.', new URL(z, ziel)), { recursive: true }); copyFileSync(new URL(q, AD), new URL(z, ziel)); }
  // Nur die Zeilen dieser Fassung neu – die Prüfsummen veröffentlichter Fassungen bleiben, wie sie sind (sonst verdeckt).
  let alt = ''; try { alt = lies(AD, 'fassung/PRUEFSUMMEN'); } catch {}
  const zeilen = [...alt.split('\n').filter(l => l && !l.includes(`  ${v}/`)), ...pruefsummen(AD, v).trim().split('\n')];
  writeFileSync(new URL('fassung/PRUEFSUMMEN', AD), zeilen.sort((a, b) => a.split('  ')[1].localeCompare(b.split('  ')[1])).join('\n') + '\n');
  console.log(`✓ Fassung fassung/${v}/ angelegt (${Object.keys(fassungQuellen(AD)).length} Dateien) und fassung/PRUEFSUMMEN geschrieben`);
}

// APD-5/D-4: Apps auf älteren Fassungen nennen, nichts heben.
function aeltereFassungen(neueste) {
  for (const a of APPS) if (existsSync(new URL('index.html', a.dir))) {
    const f = appFassung(a);
    // seit 5.3.0 (APD-164/V-5) beide Wege: auf eine schon veröffentlichte Fassung mit --fassung, sonst zusammen mit --ad
    // seit 5.16.0 (APD-165/T-3): ‚schon veröffentlicht‘ nur, wenn die Fassung auf origin/main liegt
    if (f && vergleiche(f, neueste) < 0) console.log(`ℹ ${a.titel} nutzt die Fassung ${f} (neueste ${neueste}) – heben nur nach Rückfrage (Zusammenarbeit 0 Nr. 10): ` +
      (online(neueste) ? `vorbereiten --app ${a.name}=X.Y.Z --fassung ${neueste} (schon veröffentlicht)` : `nach dem Veröffentlichen von ${neueste}: vorbereiten --app ${a.name}=X.Y.Z --fassung ${neueste}`) +
      ` bzw. zusammen mit --ad: vorbereiten --ad … --app ${a.name}=X.Y.Z`);
  }
}

// README einer App (R-10.4): Zeile ‚| Name | Version |‘; Zeilen und Links der Fassung F – gemeinsam für vorbereiten und den Probe-Prüflauf (APD-162)
const readmeRow = (name, v) => [new RegExp(`^(\\| ${name} \\| )[\\d.]+( \\|)`, 'm'), `$1${v}$2`];
const readmeFassungPairs = (F, RA, zus) => [readmeRow('AppDesign', F), readmeRow('Designrichtlinie allgemein', RA), readmeRow('Zusammenarbeit allgemein', zus),
  // APD-5/D-6 (seit 4.14.1): Richtlinien und Bausteine aus dem Ordner der benutzten Fassung auf main
  [/(github\.com\/g811141a\/AppDesign\/blob\/)(?:main|v[\d.]+)\//g, '$1main/', 2],
  [/(AppDesign\/blob\/main\/)(?:v\d+\/|fassung\/[\d.]+\/)?(ui\.js|design\.css|README%20-%20(?:Designrichtlinie|Zusammenarbeit)%20allgemein\.md)\)/g, `$1fassung/${F}/$2)`, 2],
  [/\[(?:v\d+|fassung\/[\d.]+)\/(ui\.js|design\.css)\]/g, `[fassung/${F}/$1]`, 2]];
// Seit dem Umbau (APD-149, Umsetzungsplan Schritt 1.6) liegen die Messungen in tests/recordings/. Die Prüfungen einer App nennen den Ordner im Arbeitsstand, nicht in
// der Fassung: vorbereiten ersetzt den alten Namen in der App, createProbe in ihrer Kopie. Gegenprobe VEROEFF_GEGENPROBE=recordings: nichts ersetzt
const OLD_RECORDINGS = 'AppDesign/tests/messungen/', recordingsPair = [/AppDesign\/tests\/messungen\//g, 'AppDesign/tests/recordings/', 2];
const hasOldRecordings = t => process.env.VEROEFF_GEGENPROBE !== 'recordings' && t.includes(OLD_RECORDINGS);
const ownGuidePair = RA => [/(Designrichtlinie allgemein aus AppDesign \(Version )[\d.]+\)/, `$1${RA})`];

function vorbereiten() {
  const X = opt('--ad'), apps = opts('--app').map(s => { const [n, v] = s.split('='); const a = APPS.find(x => x.name === n); if (!a) abbruch(`App ‚${n}‘ steht nicht in tools/apps.json`); return { ...a, Y: v }; });
  if (!X && !apps.length && opt('--fassung') !== undefined) abbruch(`--fassung ${opt('--fassung')} braucht --app name=X.Y.Z – nichts geändert`);   // seit 5.16.0 (APD-165/T-2)
  if (!X && !apps.length) abbruch('Nichts zu tun: --ad X.Y.Z und/oder --app name=X.Y.Z');
  checkWobbly();   // APD-147 A, M-2 (seit 5.8.0): vor jeder Änderung
  const re = /^\d+\.\d+\.\d+$/, ch = aenderungen(), d = heute();
  const altX = adVersion();
  // APD-164 (seit 5.3.0): --fassung A.B.C hebt die Apps auf eine schon veröffentlichte Fassung – nur ohne --ad, A.B.C auf origin/main
  const FA = opt('--fassung');
  if (FA !== undefined) {
    if (X) abbruch(`--ad ${X} und --fassung ${FA} zusammen: mit --ad bekommt die App die neue Fassung ${X}, --fassung nur ohne --ad – nichts geändert`);
    if (!re.test(FA)) abbruch(`--fassung ${FA}: keine Version X.Y.Z – nichts geändert`);
    if (!online(FA)) abbruch(`Fassung ${FA} liegt nicht auf origin/main (fassung/${FA}/ fehlt) – --fassung nur mit einer schon veröffentlichten Fassung; nichts geändert`);
  }
  if (X) {
    if (!re.test(X)) abbruch(`--ad ${X}: keine Version X.Y.Z`);
    if (vergleiche(X, altX) <= 0) abbruch(`AppDesign ${X} ist nicht höher als ${altX} – nichts geändert`);
    if (fassungListe(AD).includes(X) || online(X)) abbruch(`Fassung ${X} gibt es schon – nichts geändert`);
    // Hauptversion: der neue Ordner vN/ muss schon als Kopie des vorigen angelegt sein (Designmodell 14) – das Skript legt ihn nicht an
    if (X.split('.')[0] !== altX.split('.')[0] && V() !== `v${X.split('.')[0]}`) abbruch(`Hauptversion ${X}: zuerst den Ordner v${X.split('.')[0]}/ als Kopie von ${V()}/ anlegen (Designmodell 14) – nichts geändert`);
    ch.ersetze(AD, `${V()}/ui.js`, [[/^\/\/ AppDesign [\d.]+ ·/m, `// AppDesign ${X} ·`], [/const AD_VERSION = '[\d.]+';/, `const AD_VERSION = '${X}';`]]);
    ch.ersetze(AD, `${V()}/design.css`, [[/^\/\* AppDesign [\d.]+ ·/m, `/* AppDesign ${X} ·`], [/--ad-version: "[\d.]+";/, `--ad-version: "${X}";`]]);
    // seit 5.5.0 (APD-142, AD-Bean serviceworker): serviceworker.js nennt ihre Version wie ui.js (Designmodell 14)
    if (existsSync(new URL(`${V()}/serviceworker.js`, AD))) ch.ersetze(AD, `${V()}/serviceworker.js`, [[/^\/\/ AppDesign [\d.]+ ·/m, `// AppDesign ${X} ·`], [/const AD_VERSION = '[\d.]+';/, `const AD_VERSION = '${X}';`]]);
    for (const f of ['README.md', 'Designmodell.md']) ch.ersetze(AD, f, [[/\*\*Version [\d.]+\*\* · Stand [\d.]+/, `**Version ${X}** · Stand ${d}`]]);
    ch.ersetze(AD, 'BACKLOG.md', [[/\*\*Stand [\d.]+\*\* · Aktuelle Version: AppDesign [\d.]+/, `**Stand ${d}** · Aktuelle Version: AppDesign ${X}`]]);
    ch.ersetze(AD, 'template/index.html', [[/\(AppDesign [\d.]+\)/, `(AppDesign ${X})`], [/\.\.\/(?:v\d+|fassung\/[\d.]+)\/(ui\.js|design\.css)(?:\?v=[\d.]+)?"/g, `../fassung/${X}/$1"`, 2],
      [/const AD_NEEDED = '[\d.]+';/, `const AD_NEEDED = '${X}';`]]);
  }
  // Texte so, wie sie in der Fassung der App stehen (ohne --ad: ihre bisherige Fassung bzw. die mit --fassung; mit --ad: der Arbeitsstand, der die Fassung wird).
  // seit 5.16.0 (APD-165/T-1): eine veröffentlichte Fassung aus origin/main (der Zweig kann dahinter liegen), eine nur vorbereitete aus dem Ordner; fehlt der
  // Text, Abbruch statt still der Arbeitsstand. Gegenprobe VEROEFF_GEGENPROBE=fassungstext: der alte Rückgriff – dann ist APD-165/T-1 rot
  const text = (F, f) => {
    if (F === X) return lies(AD, f);
    const g = `fassung/${F}/${releaseName(f)}`, lokal = () => { try { return lies(AD, g); } catch { return null; } };
    if (process.env.VEROEFF_GEGENPROBE === 'fassungstext') return lokal() ?? lies(AD, f);
    return gitOk(AD, 'show', `origin/main:${g}`) ?? lokal() ?? abbruch(`${g} fehlt auf origin/main und im Arbeitsordner – nichts geändert`);
  };
  for (const a of apps) {
    const altF = appFassung(a), T = a.titel;
    if (FA && vergleiche(FA, altF) <= 0) abbruch(`${T}: Fassung ${FA} ist nicht neuer als ihre bisherige Fassung ${altF} – nichts geändert`);
    // Gegenprobe APD-164/V-6 (VEROEFF_GEGENPROBE=fassung): ohne --fassung in dieser Zeile behält die App ihre Fassung – dann ist V-1 rot
    const altY = appVersion(a), F = X || (process.env.VEROEFF_GEGENPROBE === 'fassung' ? undefined : FA) || altF;
    if (!re.test(a.Y)) abbruch(`--app ${a.name}=${a.Y}: keine Version X.Y.Z`);
    if (vergleiche(a.Y, altY) <= 0) abbruch(`${T} ${a.Y} ist nicht höher als ${altY} – nichts geändert`);
    const RA = X || version(text(F, 'Designmodell.md')), zus = version(text(F, 'Zusammenarbeitsmodell.md'));
    const ref = /\.\.\/AppDesign\/(?:v\d+|fassung\/[\d.]+)\/(ui\.js|design\.css)(?:\?v=[\d.]+)?(["'])/g;
    ch.ersetze(a.dir, 'index.html', [[/const APP_VERSION = '[\d.]+';/, `const APP_VERSION = '${a.Y}';`], [/const APP_BUILT = '[^']*';/, `const APP_BUILT = '${jetzt()}';`],
      [/const AD_NEEDED = '[\d.]+';/, `const AD_NEEDED = '${F}';`], [ref, `../AppDesign/fassung/${F}/$1$2`, 2]]);
    // seit 5.5.0 (APD-142, Designmodell 11): sw.js nennt die Fassung einmal in AD_FASSUNG (AD-Bean serviceworker); eine sw.js ohne AD_FASSUNG
    // (alter Aufbau, Dateiliste mit ui.js und design.css) wie bisher
    const swFassung = /const AD_FASSUNG = '\.\.\/AppDesign\/(?:v\d+|fassung\/[\d.]+)\/';/;
    ch.ersetze(a.dir, 'sw.js', [[new RegExp(`const CACHE = '${a.cache}-[\\d.]+';`), `const CACHE = '${a.cache}-${a.Y}';`],
      swFassung.test(lies(a.dir, 'sw.js')) ? [swFassung, `const AD_FASSUNG = '../AppDesign/fassung/${F}/';`] : [ref, `../AppDesign/fassung/${F}/$1$2`, 2]]);
    // Die App wird mit den Prüfungen ihrer Fassung geprüft (APD-5/D-1).
    for (const f of execFileSync('git', ['-C', pfad(a.dir), 'ls-files', 'tests/*.mjs'], { encoding: 'utf8' }).split('\n').filter(Boolean)) {
      const t = lies(a.dir, f), r = /((?:from|import\()\s*)'\.\.\/\.\.\/AppDesign\/(?:tests|fassung\/[\d.]+\/tests)\//g;
      if (r.test(t)) ch.ersetze(a.dir, f, [[r, `$1'../../AppDesign/fassung/${F}/tests/`, 2]]);
      if (hasOldRecordings(t)) ch.ersetze(a.dir, f, [recordingsPair]);
    }
    ch.ersetze(a.dir, 'README.md', [readmeRow(T, a.Y), readmeRow(`Designrichtlinie ${T}`, a.Y), ...readmeFassungPairs(F, RA, zus)]);
    const own = `README - Designrichtlinie ${T}.md`;
    ch.ersetze(a.dir, own, [[/\*\*Version [\d.]+\*\* · Stand [\d.]+/, `**Version ${a.Y}** · Stand ${d}`], ownGuidePair(RA)]);
    ch.ersetze(a.dir, 'PROMPT.md', [[/\(Stand [\d.]+, Version [\d.]+\)/, `(Stand ${d}, Version ${a.Y})`],
      [new RegExp(`^${T} [\\d.]+ · AppDesign .*$`, 'm'), `${T} ${a.Y} · AppDesign ${F} (Designrichtlinie allgemein ${RA}) · Designrichtlinie ${T} ${a.Y} · Zusammenarbeit allgemein ${zus}`]]);
    ch.ersetze(a.dir, 'BACKLOG.md', [[/\*\*Stand [\d.]+\*\* · Aktuelle Version: .*$/m, `**Stand ${d}** · Aktuelle Version: ${T} ${a.Y} · AppDesign ${F}`]]);
  }
  const geschrieben = ch.schreibe();
  console.log(`✓ Versionen erhöht${X ? ` – AppDesign ${altX} → ${X}` : ''}${apps.map(a => ` – ${a.titel} → ${a.Y} (Fassung ${X || appFassung(a)})`).join('')}\n  ${geschrieben.length} Dateien geändert`);
  if (X) legeFassungAn();
  aeltereFassungen(X || altX);
  console.log(`Weiter: CHANGELOG, Testfälle (/0), Backlog und Richtlinien-Versionsgeschichte schreiben${X ? ' – im CHANGELOG je Thema ‚AD-Bean: …‘, wenn ui.js oder design.css sich ändern (0 Nr. 25)' : ''}, committen, dann ‚los‘.`);
}

// APD-128 (seit 4.58.0): Prüfstufe einer App – verglichen wird mit dem gemeinsamen Stand von origin/main (merge-base), so zählen nur die
// Änderungen der Vorbereitung; arbeitsordner: auch noch nicht committete und neue Dateien (Befehl stufe), sonst HEAD (los).
const STUFE_TEXT = '(Prüfstufe Text)', STUFE_WERKZEUG = '(Prüfstufe Werkzeug)';
const zeilen = t => (t || '').split('\n').filter(Boolean);
// Inhalte ungekürzt (git() kürzt die Ausgabe – der Vergleich mit dem Arbeitsordner braucht den letzten Zeilenumbruch)
const zeige = (dir, ref) => { try { return execFileSync('git', ['-C', pfad(dir), 'show', ref], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 1e8 }); } catch { return null; } };
// Unterschied eines Repos zum gemeinsamen Stand mit origin/main: { mb, neuVon(f), aenderungen: [{ f, alt, neu }] } – null ohne gemeinsamen Stand
function unterschied(dir, arbeitsordner, ohne = () => false) {
  gitOk(dir, 'fetch', '-q', 'origin', 'main');
  const mb = gitOk(dir, 'merge-base', 'origin/main', 'HEAD');
  if (!mb) return null;
  const dateien = (arbeitsordner ? [...new Set([...zeilen(git(dir, '-c', 'core.quotePath=false', 'diff', '--name-only', mb)), ...zeilen(git(dir, '-c', 'core.quotePath=false', 'ls-files', '--others', '--exclude-standard'))])]
    : zeilen(git(dir, '-c', 'core.quotePath=false', 'diff', '--name-only', mb, 'HEAD'))).filter(f => !ohne(f));
  const neuVon = f => arbeitsordner ? (existsSync(new URL(encodeURI(f), dir)) ? lies(dir, encodeURI(f)) : null) : zeige(dir, `HEAD:${f}`);
  return { mb, neuVon, aenderungen: dateien.map(f => ({ f, alt: zeige(dir, `${mb}:${f}`), neu: neuVon(f) })) };
}
const testListe = (dir, arbeitsordner) => (arbeitsordner ? zeilen(git(dir, 'ls-files', '-co', '--exclude-standard', 'tests/*.mjs')).filter(f => existsSync(new URL(f, dir))) : zeilen(git(dir, 'ls-tree', '--name-only', 'HEAD', 'tests/')))
  .filter(f => /^tests\/[^/]+\.mjs$/.test(f));
// D-4: der letzte Merge-Commit einer Veröffentlichung auf main (‚Merge <Zweig>: …‘) nennt die Stufe, wenn er nicht voll geprüft ist → diese Version voll
function vorigeStufe(dir) {
  const letzte = zeilen(gitOk(dir, 'log', '--first-parent', '--merges', '--format=%s', '-n', '50', 'origin/main')).find(z => /^Merge \S+: /.test(z) && !/^Merge origin\/main /.test(z));
  return letzte?.includes(STUFE_TEXT) ? 'Text' : letzte?.includes(STUFE_WERKZEUG) ? 'Werkzeug' : '';
}
function ermittleStufe(a, { arbeitsordner = false } = {}) {
  if (!online(adVersion())) return ermittleWerkzeug(a, { arbeitsordner });   // seit 5.17.0 (APD-147): AppDesign vorbereitet → Stufe Werkzeug oder voll
  const u = unterschied(a.dir, arbeitsordner);
  if (!u) return { stufe: 'voll', gruende: ['kein gemeinsamer Stand mit origin/main'], pruefungen: [] };
  const namen = testListe(a.dir, arbeitsordner).map(f => f.slice(6, -4));
  const pruefungen = Object.fromEntries(pruefungenAusListe(u.neuVon('tests/alle.mjs') || '', namen).map(n => [n, u.neuVon(`tests/${n}.mjs`) || '']));
  return bewerte({ aenderungen: u.aenderungen, pruefungen, cache: a.cache, vorigeText: vorigeStufe(a.dir), ohneCode: process.env.VEROEFF_GEGENPROBE === 'stufe' });
}
// APD-147 (seit 5.17.0): Stufe Werkzeug für ein vorbereitetes AppDesign X – mit der vorbereiteten App oder im Probe-Prüflauf (App unverändert). ‚Vorige, voll geprüfte
// Version‘ ist AppDesign auf main zusammen mit dem Stand der App auf main: Beide liefen voll, und die App liegt entweder auf dieser Fassung oder ist älter als
// sie (dann lief sie in deren Probe-Prüflauf mit).
function ermittleWerkzeug(a, { arbeitsordner = false } = {}) {
  const voll = grund => ({ stufe: 'voll', gruende: [grund], pruefungen: [] });
  // die festen Fassungen prüft checkFassungen, notes/ und Bilder wirken in keiner Prüfung – nicht lesen
  const ad = unterschied(AD, arbeitsordner, f => /^(fassung|notes|references)\//.test(f)), app = unterschied(a.dir, arbeitsordner);
  if (!ad || !app) return voll('kein gemeinsamer Stand mit origin/main');
  const altX = zeige(AD, `${ad.mb}:${V()}/ui.js`)?.match(/const AD_VERSION = '([\d.]+)'/)?.[1];
  if (!altX) return voll(`AppDesign ${V()}/ neu – keine vorige Version zum Vergleichen`);
  const altF = zeige(a.dir, `${app.mb}:index.html`)?.match(/const AD_NEEDED = '([\d.]+)'/)?.[1];
  const teil = [['AppDesign', vorigeStufe(AD)], [a.titel, vorigeStufe(a.dir)]].find(([, s]) => s);
  const zeit = (dir, ...f) => +(gitOk(dir, 'log', '-1', '--format=%ct', 'origin/main', '--', ...f) || 0);
  const vorige = teil ? `vorige Version von ${teil[0]} mit Stufe ${teil[1]} geprüft – diese voll (APD-147/T-41)`
    : altF !== altX && zeit(a.dir, 'index.html', 'tests') > zeit(AD, `${V()}/ui.js`) ? `${a.titel} (Fassung ${altF}) ist neuer als AppDesign ${altX} – zusammen noch nicht voll geprüft` : '';
  const appListe = testListe(a.dir, arbeitsordner);
  const texte = Object.fromEntries([...appListe.map(f => [`app/${f.slice(6)}`, app.neuVon(f) || '']), ...testListe(AD, arbeitsordner).map(f => [`ad/${f.slice(6)}`, ad.neuVon(f) || ''])]);
  return bewerteWerkzeug({ ad: ad.aenderungen, app: app.aenderungen, texte, pruefungen: pruefungenAusListe(texte['app/alle.mjs'] || '', appListe.map(f => f.slice(6, -4))), cache: a.cache, vorige,
    ohneUi: process.env.VEROEFF_GEGENPROBE === 'werkzeug' });
}
const stufeName = { text: 'Text', werkzeug: 'Werkzeug' };
const stufeText = s => stufeName[s.stufe] ? `Stufe ${stufeName[s.stufe]} – ${s.pruefungen.length} Prüfungen: ${s.pruefungen.join(', ')}` : `voll – Grund: ${s.gruende.join(' · ')}`;
function stufe() {
  const namen = opts('--app'), apps = namen.length ? namen.map(n => APPS.find(a => a.name === n) || abbruch(`App ‚${n}‘ steht nicht in tools/apps.json`))
    : APPS.filter(a => existsSync(new URL('index.html', a.dir)));
  for (const a of apps) console.log(`${a.titel}: Vorschlag ${stufeText(ermittleStufe(a, { arbeitsordner: true }))}`);
}

let fetchFehlt = +(process.env.VEROEFF_FETCH_FEHLT || 0);
const holeMain = async (dir, name) => mitWiederholung(`${name}: git fetch`, () => {
  if (fetchFehlt > 0) { fetchFehlt--; throw new Error('git fetch nachgebildet gescheitert (Selbsttest)'); }
  return git(dir, 'fetch', 'origin', 'main');
});
// APD-102 (seit 4.47.0): main in den Zweig zusammenführen; bei einem Konflikt die Zusammenführung zurücknehmen (Zweig und Arbeitsordner
// wie vorher) und abbrechen – mit den Dateien und dem Weg. Gibt die Dateien des Konflikts zurück (leer = zusammengeführt).
function fuehreZusammen(dir, von, nachricht) {
  try { git(dir, 'merge', '-q', '--no-ff', '--no-edit', von, '-m', nachricht); return []; }
  catch (e) {
    const dateien = (gitOk(dir, 'diff', '--name-only', '--diff-filter=U') || '').split('\n').filter(Boolean);
    gitOk(dir, 'merge', '--abort');
    if (!dateien.length) abbruch(`git merge ${von} gescheitert: ${(e.stderr || e.message || '').toString().trim().split('\n').at(-1)}`);
    return dateien;
  }
}
const mainStand = new Map();   // je Repo: origin/main, wie er vor dem Prüflauf zusammengeführt bzw. geprüft wurde (APD-102/M-5)
async function mainVorher(dir, name, branch) {
  await holeMain(dir, name);
  const m = git(dir, 'rev-parse', 'origin/main');
  mainStand.set(pfad(dir), m);
  if (process.env.VEROEFF_OHNE_VORHER || gitOk(dir, 'merge-base', '--is-ancestor', 'origin/main', 'HEAD') !== null) return;
  const konflikt = fuehreZusammen(dir, 'origin/main', `Merge origin/main in ${branch}`);
  if (konflikt.length) abbruch(`${name}: main ist neuer als ${branch} und lässt sich nicht konfliktfrei zusammenführen – ${konflikt.join(', ')}.\n` +
    `  Zweig unverändert, nichts geprüft und nichts gepusht. Von Hand zusammenführen (git merge origin/main in ${branch}), committen, dann los.`);
  console.log(`✓ ${name}: main ist neuer – in den Zweig zusammengeführt (${m.slice(0, 7)}), geprüft wird dieser Stand`);
}

async function mitWiederholung(name, fn) {
  for (let i = 0; ; i++) {
    try { return fn(); } catch (e) {
      if (i === 4) abbruch(`${name} nach 5 Versuchen gescheitert: ${(e.stderr || e.message || '').toString().trim().split('\n').at(-1)}`);
      const w = WARTE * 2 ** (i + 1); console.log(`  ${name} gescheitert – neuer Versuch in ${w / 1000} s`); await sleep(w);
    }
  }
}

// APD-5/E-6: Pages-Lauf über die GitHub-Liste der Actions für genau diesen Commit (github.io ist aus der Cloud gesperrt, APD-5/E-9).
async function warteAufPages(dir, sha, name) {
  // Nachbildung für den Selbsttest: VEROEFF_PAGES=success | failure | haengt, mehrere mit Komma (je Repo der Reihe nach).
  const scheine = process.env.VEROEFF_PAGES?.split(','), schein = scheine && (scheine[warteAufPages.n = (warteAufPages.n ?? -1) + 1] ?? scheine.at(-1));
  const max = +(process.env.VEROEFF_PAGES_MAX_S ?? 600) * 1000, t0 = Date.now();
  const [owner, repo] = git(dir, 'remote', 'get-url', 'origin').replace(/\.git$/, '').split('/').slice(-2);
  process.stdout.write(`  warte auf den Pages-Lauf von ${name} (${sha.slice(0, 7)}) `);
  while (Date.now() - t0 < max) {
    let lauf;
    if (schein) lauf = schein === 'haengt' ? { status: 'in_progress' } : { status: 'completed', conclusion: schein };
    else try {
      const j = JSON.parse(execFileSync('gh', ['api', `repos/${owner}/${repo}/actions/runs?head_sha=${sha}`], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }));
      lauf = j.workflow_runs.find(r => /pages/i.test(r.name));
    } catch {}
    if (lauf?.status === 'completed') {
      console.log(`→ ${lauf.conclusion} (${Math.round((Date.now() - t0) / 1000)} s)`);
      if (lauf.conclusion !== 'success') abbruch(`Pages-Lauf von ${name} endete mit ‚${lauf.conclusion}‘`);
      return Math.round((Date.now() - t0) / 1000);
    }
    process.stdout.write('.'); await sleep(schein ? 50 : 15000);
  }
  console.log('→ Zeitüberschreitung');
  abbruch(`Pages-Lauf von ${name} nach ${max / 60000} min nicht fertig`);
}

function pruefeRepo(dir, name, branchName) {
  const b = gitOk(dir, 'rev-parse', '--abbrev-ref', 'HEAD');
  if (!b || b === 'HEAD') abbruch(`${name}: kein Zweig ausgecheckt`);
  if (b === 'main') abbruch(`${name}: steht auf main – veröffentlicht wird aus einem Vorbereitungs-Zweig (z. B. ${branchName})`);
  const offen = git(dir, 'status', '--porcelain');
  if (offen) abbruch(`${name}: offene Änderungen ohne Commit:\n${offen.split('\n').slice(0, 8).map(l => '    ' + l).join('\n')}`);
  return b;
}

async function veroeffentliche(dir, name, branch, pruefe, zusatz = '') {
  const t0 = Date.now();
  await holeMain(dir, name);
  // APD-102/M-5, M-6: hat sich main während des Prüflaufs noch einmal geändert, wird wie bisher beim Veröffentlichen zusammengeführt
  const geaendert = mainStand.has(pfad(dir)) && git(dir, 'rev-parse', 'origin/main') !== mainStand.get(pfad(dir));
  if (geaendert) console.log(`⚠ ${name}: main hat sich während des Prüflaufs geändert – wird ohne neue Prüfung zusammengeführt`);
  git(dir, 'checkout', '-q', '-B', 'main', 'origin/main');
  const konflikt = fuehreZusammen(dir, branch, `Merge ${branch}: ${name}${zusatz}`);
  if (konflikt.length) {
    git(dir, 'checkout', '-q', branch);
    abbruch(`${name}: main hat sich während des Prüflaufs geändert und lässt sich nicht konfliktfrei zusammenführen – ${konflikt.join(', ')}.\n` +
      `  Nichts gepusht. Von Hand zusammenführen (git merge origin/main in ${branch}), committen, dann los.`);
  }
  const sha = git(dir, 'rev-parse', 'HEAD');
  await mitWiederholung(`${name}: git push`, () => git(dir, 'push', '-q', 'origin', 'main'));
  console.log(`✓ ${name}: ${sha.slice(0, 7)} auf main`);
  const pages = await warteAufPages(dir, sha, name);
  await mitWiederholung(`${name}: git fetch`, () => git(dir, 'fetch', 'origin', 'main'));
  pruefe(f => git(dir, 'show', `origin/main:${f}`));
  return { name, sha, pages, dauer: Math.round((Date.now() - t0) / 1000), geaendert };
}

// APD-135/Z-11 bis Z-13 (C-47): Selbsttest → die Werkzeuge, deren Änderung ihn nötig macht, dazu bei Bedarf Zusätze für den Aufruf
const BEAN_SOURCES = ['v6', 'catalog', 'tests/bean.mjs', 'tests/accessibility.mjs', 'tests/accessibility.json', 'tools/assemble.mjs', 'tools/external.mjs'];
const PORT_SOURCES = ['v6/ports', 'v6/base', 'v6/order.json', 'v6/beans/serviceworker', 'tests/ports.mjs', 'tests/portworker.mjs', 'tools/assemble.mjs'];
const WERKZEUG_SELBSTTESTS = [['tests/lauf-selbsttest.mjs', ['tests/lauf.mjs', 'tests/offline.mjs']],   // offline.mjs seit 5.16.0 (APD-165/T-4: APD-181/T-1 bis T-3 liegen im Selbsttest)
 
  ['tools/veroeffentlichen-selbsttest.mjs', ['tools/veroeffentlichen.mjs', 'tools/veroeffentlichen-selbsttest.mjs', 'tools/pruefstufe.mjs']],
  ['tests/messung.mjs', ['tools/messung.mjs', 'tests/messung.mjs']],
  ['tests/context-guard.mjs', ['tools/context-guard.mjs', 'tests/context-guard.mjs']],   // Bremse an der Arbeitsgrenze (Umsetzungsplan Schritt 0.6, APD-149)
  ['tests/beans.mjs', ['tools/beans.mjs', 'tools/brief.mjs', 'tools/assemble.mjs', 'tests/beans.mjs', 'v6', 'notes/rebuild']],   // Steckbriefe und Verteilung der Sätze (Schritt 1.2, APD-149)
  ['tests/safari-facts.mjs', ['tests/safari-facts.mjs', 'tests/safari-facts.json', 'tests/safari.mjs', 'tests/abspielen.mjs', 'tests/recordings']],   // Safari-Erfahrungen (Schritt 1.4, APD-149); ohne das Designmodell, dessen Versionszeile sich jedes Mal ändert
  ['tests/layers.mjs', ['tools/layers.mjs', 'tools/layers.json', 'tools/external.mjs', 'tests/layers.mjs', 'v6', 'catalog']],   // Schichten in v6/ und Namen in catalog/ (Schritt 1.3, APD-149)
  ['tests/catalog-pages.mjs', ['tools/catalog-pages.mjs', 'tests/catalog-pages.mjs', 'v6', 'catalog', 'references', 'notes/rebuild', 'Zentralkern-Architektur.md']],   // Seiten im Bean-Katalog (Schritt 1.2, APD-149); ohne das Designmodell, dessen Versionszeile sich jedes Mal ändert
  ['tests/secrets.mjs', ['tools/secrets.mjs', 'tools/gitleaks.toml', 'tools/external.mjs', 'tests/secrets.mjs']],
  ['tests/rename-paths.mjs', ['tools/rename-paths.mjs', 'tests/rename-paths.mjs', 'ZUORDNUNG.md', 'katalog/index.html', 'katalog/entwurf/index.html', '404.html']],   // Namen von Ordnern und Dokumenten (Schritt 1.6, APD-149)
  ['tests/mutation.mjs', ['tools/mutation.mjs', 'tools/external.mjs', 'tests/mutation.mjs']],   // Stryker an einem kleinen Beispiel (Schritt 1.3, APD-149); der Lauf am echten Code steht darunter
  ['tools/mutation.mjs', ['tools/mutation.mjs', 'tools/mutation.json', 'notes/rebuild/code', 'v6/base']],   // Stryker am Code ohne Browser, rund 1,5 min (Zentralkern-Architektur 15.11)
  ['tests/bean.mjs', BEAN_SOURCES], ['tests/bean.mjs', BEAN_SOURCES, ['--browser', 'webkit']],   // jede Bean im Bean-Katalog, alt gegen neu, mit axe-core (Schritt 1.3, APD-149)
  ['tests/ports.mjs', PORT_SOURCES], ['tests/ports.mjs', PORT_SOURCES, ['--browser', 'webkit']],   // Vertrag der Anschlüsse in beiden Browsern und im Arbeitsspeicher (Schritt 2.3, APD-149)
  ['v6/base/test.mjs', ['v6/base']], ['tests/generated.mjs', ['v6/base', 'v6/ports/sync', 'tests/generated.mjs', 'tools/external.mjs']],   // Zusammenführen und Zeitpunkte: feste und ausgedachte Fälle (Schritt 2.3, APD-149)
  ['tests/assemble.mjs', ['tools/assemble.mjs', 'tests/assemble.mjs', 'v6']],   // v6/ ergibt wieder die alten Dateien (Umsetzungsplan Schritt 1.1, APD-149)
  ['tests/lagebild.mjs', ['tools/lagebild.mjs', 'tests/lagebild.mjs', 'tools/backlog.mjs', 'tools/messung.mjs']]];   // seit 5.10.0 (APD-170/J-4)
// geändert = der Arbeitsstand weicht von origin/main ab (auch noch nicht committet); ohne origin/main lieber prüfen
const geaendertSeitMain = (dir, dateien) => { try { execFileSync('git', ['-C', pfad(dir), 'diff', '--quiet', 'origin/main', '--', ...dateien]); return false; } catch { return true; } };

// Zusammenarbeit 0 Nr. 25 (seit 4.64.0, Sitzung 0138): ändert die Version ui.js oder design.css (mehr als die Versionsstellen), nennt der
// CHANGELOG-Eintrag je Thema (fetter Absatz) eine Zeile ‚AD-Bean: `<kennung>` …‘ oder ‚AD-Bean: keine, weil …‘. Gibt die Themen ohne Zeile zurück.
// Gegenprobe VEROEFF_GEGENPROBE=adbean: nicht geprüft – dann muss der Selbsttest-Fall APD-138/D-15 rot werden (D-18).
const OHNE_VERSION = t => (t || '').replace(/^(\/\/|\/\*) AppDesign [\d.]+ ·/m, '').replace(/const AD_VERSION = '[\d.]+';/, '').replace(/--ad-version: "[\d.]+";/, '');
function adBeanFehlt(X) {
  if (process.env.VEROEFF_GEGENPROBE === 'adbean') return [];
  const geaendert = [`${V()}/ui.js`, `${V()}/design.css`].filter(f => OHNE_VERSION(gitOk(AD, 'show', `origin/main:${f}`)) !== OHNE_VERSION(lies(AD, f).trim()));
  if (!geaendert.length) return [];
  const eintrag = lies(AD, 'CHANGELOG.md').split(new RegExp(`^## ${X.replace(/\./g, '\\.')} – `, 'm'))[1]?.split(/^## /m)[0] || '';
  const themen = eintrag.split(/^(?=\*\*)/m).slice(1);
  const hat = t => /^\s*(?:- )?(?:\*\*)?AD-Bean:(?:\*\*)? +(?:`[a-z]+`|keine, weil)/m.test(t);
  return (themen.length ? themen : [eintrag]).filter(t => !hat(t)).map(t => (t.match(/^\*\*([^*]+)\*\*/)?.[1] || t.trim().split('\n')[0] || '(ohne Thema)').slice(0, 80))
    .map(t => `${t} (geändert: ${geaendert.join(', ')})`);
}

// APD-162 (seit 5.2.0): Probe-Prüflauf ohne vorbereitete App (Testfall-Liste notes/APD-162 Testfall-Liste.md, F-1 bis F-3). Die neue Fassung X
// wird in einer Kopie jeder App geprüft, die neben AppDesign liegt; das App-Repo bleibt unverändert und wird nicht gehoben. Die Kopie liegt
// neben AppDesign (.probe-<name>/), damit ../AppDesign/… und ../../AppDesign/… wie im App-Repo auflösen.
const probeDir = a => new URL(`../.probe-${a.name}/`, AD);
function removeProbe(a) {
  const dir = probeDir(a), modules = new URL('tests/node_modules', dir);
  // zuerst den Verweis auf tests/node_modules lösen – das Löschen greift so nie in den Ordner des App-Repos
  try { if (lstatSync(modules).isSymbolicLink()) unlinkSync(modules); } catch {}
  rmSync(dir, { recursive: true, force: true });
}
// APD-163 (seit 5.3.0): vor removeProbe die Ausgaben der Wackler (tests/out/wackelt-*.txt, APD-135/Z-6) aus der Kopie ins App-Repo nach tests/out/
// (von Git ignoriert) – auch bei rotem Probe-Prüflauf. Gibt die Pfade im App-Repo zurück. Gegenprobe VEROEFF_GEGENPROBE=wackler: nichts gesichert (W-4).
function keepWobblyOutput(a) {
  if (process.env.VEROEFF_GEGENPROBE === 'wackler') return [];
  const from = join(pfad(probeDir(a)), 'tests', 'out'), to = join(pfad(a.dir), 'tests', 'out'), kept = [];
  let files = []; try { files = readdirSync(from).filter(f => /^wackelt-.*\.txt$/.test(f)); } catch {}
  for (const f of files) try { mkdirSync(to, { recursive: true }); copyFileSync(join(from, f), join(to, f)); kept.push(join(to, f)); }
    catch (e) { console.log(`⚠ ${a.titel}: Ausgabe ${f} aus der Kopie nicht gesichert – ${e.message}`); }
  return kept;
}
// APD-147 B (seit 5.9.0): vor removeProbe tests/out/gruen.json der Kopie als tests/out/gruen-probe.json ins App-Repo (von Git ignoriert) – sonst ginge sie mit
// der Kopie verloren und ein neuer Probe-Prüflauf derselben Version könnte nichts übernehmen
function keepProbeGreen(a) {
  const from = join(pfad(probeDir(a)), 'tests', 'out', 'gruen.json'), to = join(pfad(a.dir), 'tests', 'out');
  if (!existsSync(from)) return;
  try { mkdirSync(to, { recursive: true }); copyFileSync(from, join(to, 'gruen-probe.json')); } catch (e) { console.log(`⚠ ${a.titel}: gruen.json aus der Kopie nicht gesichert – ${e.message}`); }
}
function createProbe(a, X) {
  const from = pfad(a.dir), dir = probeDir(a), to = pfad(dir), alt = appFassung(a);
  if (!alt) abbruch(`${a.titel}: AD_NEEDED fehlt in index.html – kein Probe-Prüflauf möglich`);
  // alte Kopie eines abgebrochenen Laufs (z. B. Neustart des Containers): ihre grünen Ergebnisse zuerst sichern (APD-147/T-28 nach Abbruch), dann löschen
  keepProbeGreen(a); removeProbe(a);
  // Arbeitsstand ohne .git und ohne ignorierte Dateien (tests/node_modules, tests/out); Bilder gehören zum Repo und kommen mit
  const files = execFileSync('git', ['-C', from, 'ls-files', '-z', '-co', '--exclude-standard'], { encoding: 'utf8', maxBuffer: 1e8 }).split('\0')
    .filter(f => f && existsSync(join(from, f)));
  for (const f of files) { mkdirSync(dirname(join(to, f)), { recursive: true }); copyFileSync(join(from, f), join(to, f)); }
  // APD-147 B (seit 5.9.0): gruen.json des letzten Probe-Prüflaufs zurück in die Kopie (Version und Prüfsumme entscheiden in tests/lauf.mjs)
  const green = join(from, 'tests', 'out', 'gruen-probe.json');
  if (existsSync(green)) { mkdirSync(join(to, 'tests', 'out'), { recursive: true }); copyFileSync(green, join(to, 'tests', 'out', 'gruen.json')); }
  // leeres Git-Repo ohne Commit: doku.mjs (checkSchema) liest Backlog und Texte nur aus Ordnern mit .git – die Dateien bleiben unversioniert
  execFileSync('git', ['init', '-q'], { cwd: to, stdio: 'ignore' });
  // Playwright der App: tests/node_modules als Verweis, nicht als Kopie
  if (existsSync(join(from, 'tests', 'node_modules'))) { mkdirSync(join(to, 'tests'), { recursive: true }); symlinkSync(join(from, 'tests', 'node_modules'), join(to, 'tests', 'node_modules'), 'dir'); }
  // fassung/<alt>/ → fassung/X/ in index.html, sw.js und tests/, AD_NEEDED → X (R-10.3); dazu die Versionsstellen der Doku wie bei vorbereiten
  // (README R-10.4, PROMPT.md und eigene Designrichtlinie, Designmodell 11) – sonst wäre doku-regeln allein wegen der Kopie rot
  const ch = aenderungen(), altRe = alt.replace(/\./g, '\\.'), ref = [new RegExp(`fassung/${altRe}/`, 'g'), `fassung/${X}/`, 2];
  ch.ersetze(dir, 'index.html', [ref, [new RegExp(`const AD_NEEDED = '${altRe}';`), `const AD_NEEDED = '${X}';`]]);
  ch.ersetze(dir, 'sw.js', [ref]);
  for (const f of files.filter(f => f.startsWith('tests/'))) { const t = readFileSync(join(to, f), 'utf8');
    if (t.includes(`fassung/${alt}/`)) ch.ersetze(dir, f, [ref]);
    if (hasOldRecordings(t)) ch.ersetze(dir, f, [recordingsPair]); }
  const RA = version(lies(AD, `fassung/${X}/${releaseName('Designmodell.md')}`)), zus = version(lies(AD, `fassung/${X}/${releaseName('Zusammenarbeitsmodell.md')}`));
  ch.ersetze(dir, 'README.md', readmeFassungPairs(X, RA, zus));
  ch.ersetze(dir, 'PROMPT.md', [[new RegExp(`^(${a.titel} [\\d.]+ · AppDesign )[\\d.]+ \\(Designrichtlinie allgemein [\\d.]+\\)(.* · Zusammenarbeit allgemein )[\\d.]+`, 'm'),
    `$1${X} (Designrichtlinie allgemein ${RA})$2${zus}`]]);
  ch.ersetze(dir, `README - Designrichtlinie ${a.titel}.md`, [ownGuidePair(RA)]);
  // CHANGELOG: der Testfall /0 ‚Version prüfen‘ der neuesten Version nennt die Fassung (Zusammenarbeit 2.3) – nur der erste Eintrag, nur der Block /0
  ch.ersetze(dir, 'CHANGELOG.md', [[/\n## [\s\S]*?(?=\n## |$)/, entry => entry.replace(/\*\*P-\d+\/0 – [^*]+\*\*\n[\s\S]*?(?=\n\*\*P-\d+\/|$)/,
    block => block.replaceAll(`AppDesign ${alt}`, `AppDesign ${X}`)), 2]]);
  ch.schreibe();
  return { dir, alt };
}

// Handwerkzeug (seit 5.2.0): nur die Kopie anlegen bzw. löschen – zum Nachsehen oder für einzelne Prüfungen von Hand
function probe() {
  const namen = opts('--app'), apps = namen.length ? namen.map(n => APPS.find(a => a.name === n) || abbruch(`App ‚${n}‘ steht nicht in tools/apps.json`))
    : APPS.filter(a => existsSync(new URL('index.html', a.dir)));
  for (const a of apps) {
    if (argv.includes('--loeschen')) { removeProbe(a); console.log(`✓ ${pfad(probeDir(a))} gelöscht`); continue; }
    let made; try { made = createProbe(a, adVersion()); } catch (e) { removeProbe(a); throw e; }
    const { dir, alt } = made;
    console.log(`✓ Kopie ${pfad(dir)} – ${a.titel} mit Fassung ${adVersion()} statt ${alt} (löschen: probe --loeschen)`);
  }
}

// APD-147/W-4 (seit 5.7.0): rote Prüfläufe je Version. Ablage tools/out/rote-prueflaeufe.json – im Repo-Ordner, aber von Git ignoriert: los verlangt
// einen Arbeitsordner ohne offene Änderungen (pruefeRepo), eine eingecheckte Zähldatei machte ihn nach jedem roten Lauf ‚offen‘; der Zähler gilt für die
// Sitzung, die die Läufe startet. Die Ursachen-Datei dagegen liegt eingecheckt in notes/ und muss eine der Versionen nennen – sonst höbe eine alte
// Datei einer früheren Version die Sperre für immer auf. Gegenprobe im Selbsttest: mit Ursachen-Datei läuft der dritte Start (APD-157/T-11).
const FAILED_RUNS_FILE = () => new URL('tools/out/rote-prueflaeufe.json', AD);
const failedRuns = () => { try { return JSON.parse(readFileSync(FAILED_RUNS_FILE(), 'utf8')); } catch { return {}; } };
function noteFailedRun(key) {
  const runs = failedRuns(); runs[key] = (runs[key] || 0) + 1;
  mkdirSync(new URL('tools/out/', AD), { recursive: true }); writeFileSync(FAILED_RUNS_FILE(), JSON.stringify(runs, null, 1) + '\n');
  return `${runs[key]}. roter Prüflauf von ${key}${runs[key] >= 2 ? ' – kein blinder Neustart: vor dem nächsten los die Ursache klären, Ergebnis in notes/<Thema> <Chatnummer> Ursache Prüflauf.md (APD-147/W-4)' : ''}`;
}
const causeFiles = versions => { let names = []; try { names = readdirSync(new URL('notes/', AD)).filter(n => / Ursache Prüflauf\.md$/.test(n)); } catch {}
  return names.filter(n => versions.some(v => lies(AD, `notes/${n}`).includes(v))); };
function checkRestart(key, versions) {
  const n = failedRuns()[key] || 0;
  if (n < 2) return;
  const found = causeFiles(versions);
  if (found.length) { console.log(`ℹ ${key}: schon ${n} rote Prüfläufe – Ursache in ${found.map(x => 'notes/' + x).join(', ')} (APD-147/W-4)`); return; }
  abbruch(`${key}: der Prüflauf war schon ${n}-mal rot – kein blinder Neustart (Zusammenarbeit 0 Nr. 2, APD-147/W-4).\n` +
    `  Erst die Ursache klären: Muster über alle Läufe (welche Prüfungen, Browser, Art), jede rote Prüfung allein und unter Last gegen main.\n` +
    `  Ergebnis und Vorschlag in notes/<Thema> <Chatnummer> Ursache Prüflauf.md (nennt die Version ${versions.join(' bzw. ')}, eingecheckt) und im Fenster – dann los.\n` +
    `  Nichts geprüft, nichts geändert, nichts gepusht.`);
}

// APD-147 A, Meldepflicht M-2 (seit 5.8.0, Zusammenarbeit 0 Nr. 2 ‚Jeder Wackler wird gemeldet‘, Testfall-Liste APD-147/T-10 bis T-12): los merkt sich die
// Wackler des Prüflaufs in tools/out/wackler.json – von Git ignoriert wie die Zähldatei der roten Läufe (APD-147/W-4), ohne Wackler leer; je Wackler App,
// Titel, Probe ja/nein und die Prüfung, wie tests/lauf.mjs sie in tests/out/wackelt.json nennt (‚Name (Teil) · Browser‘). vorbereiten bricht ab, solange
// einer in keinem offenen Backlog-Punkt steht: BACKLOG.md von AppDesign oder der App (die Wackler der App-Prüfungen stehen oft beim Thema in AppDesign,
// z. B. APD-167), nur die Abschnitte vor ‚## Erledigt‘, in einer Zeile der Name der Prüfung (als ganzes Wort), ihr Teil und der Browser (Groß-/Kleinschreibung
// egal). Grenze: die Datei gilt nur im selben Container – sonst bleibt die Meldepflicht Selbstkontrolle (Übergabe, Bericht).
const WOBBLY_FILE = () => new URL('tools/out/wackler.json', AD);
function noteWobbly(list) {
  mkdirSync(new URL('tools/out/', AD), { recursive: true }); writeFileSync(WOBBLY_FILE(), JSON.stringify(list, null, 1) + '\n');
}
const openBacklogLines = dir => { try { return lies(dir, 'BACKLOG.md').split(/^## Erledigt/m)[0].split('\n'); } catch { return []; } };
const reEsc = t => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
function wobblyInBacklog(w, lines) {
  const m = String(w.pruefung).match(/^(\S+)(?: \((.+)\))? · (\w+)$/);
  if (!m) return false;
  const [, name, teil, br] = m, nameRe = new RegExp(`(^|[^\\w-])${reEsc(name)}([^\\w-]|$)`), brRe = new RegExp(`\\b${reEsc(br)}\\b`, 'i');
  return lines.some(l => nameRe.test(l) && (!teil || l.includes(teil)) && brRe.test(l));
}
function checkWobbly() {
  let list = []; try { list = JSON.parse(readFileSync(WOBBLY_FILE(), 'utf8')); } catch {}
  const missing = (Array.isArray(list) ? list : []).filter(w => {
    const a = APPS.find(x => x.name === w.app);
    return ![AD, ...(a ? [a.dir] : [])].some(d => wobblyInBacklog(w, openBacklogLines(d)));
  });
  if (!missing.length) return;
  const titel = [...new Set(missing.map(w => w.titel).filter(Boolean))];
  abbruch(`Meldepflicht (Zusammenarbeit 0 Nr. 2, APD-147 M-2): ${missing.length} Wackler aus dem letzten los ${missing.length > 1 ? 'stehen' : 'steht'} in keinem offenen Backlog-Punkt – ` +
    `${missing.map(w => `${w.titel}${w.probe ? ' (Probe)' : ''}: ${w.pruefung}`).join(' · ')}.\n` +
    `  Jeden ins Backlog (BACKLOG.md von AppDesign${titel.length ? ' oder ' + titel.join(', ') : ''}, vor ‚Erledigt‘): beim vorhandenen Punkt ergänzen (wie oft, welche Version) oder als neuer Punkt ` +
    `(Frage nach 0 Nr. 24) – Name der Prüfung mit Teil und Browser in derselben Zeile; Liste: tools/out/wackler.json.\n  Nichts geändert.`);
}

// node tests/alle.mjs in einem App-Ordner (App-Repo oder Kopie der Probe); gibt den Rückgabewert, die Wackler (APD-85/W-11) und seit 5.9.0 die Zahl der
// übernommenen Prüfungen zurück (APD-147 B: immer mit --gruen-uebernehmen – nur los übernimmt grüne Ergebnisse, node tests/alle.mjs bei der Arbeit nie)
function runAllTests(dir, nur) {
  const wobbly = join(pfad(dir), 'tests', 'out', 'wackelt.json'), reusedFile = join(pfad(dir), 'tests', 'out', 'uebernommen.json');
  rmSync(wobbly, { force: true }); rmSync(reusedFile, { force: true });
  const r = spawnSync(process.execPath, ['tests/alle.mjs', ...(nur ? ['--nur', nur.join(',')] : []), ...(opt('--jobs') ? ['--jobs', opt('--jobs')] : []), '--gruen-uebernehmen'],
    { cwd: pfad(dir), stdio: 'inherit' });
  let list = [], reused = []; try { list = JSON.parse(readFileSync(wobbly, 'utf8')); } catch {}
  try { reused = JSON.parse(readFileSync(reusedFile, 'utf8')); } catch {}
  return { ok: r.status === 0, wobbly: list, reused: Array.isArray(reused) ? reused.length : 0 };
}

// APD-191 (seit 5.21.0): Selbsttests der Repos, die mit einer App arbeiten – sie liegen neben AppDesign und prüfen gegen die vorbereitete Version
const companionDir = s => new URL(`../${s.repo}/`, AD);
function checkCompanions(a) {
  for (const s of a.selbsttests || []) {
    if (!existsSync(new URL(s.aufruf[0], companionDir(s)))) abbruch(`${s.repo} liegt nicht neben AppDesign (${s.aufruf[0]} fehlt) – sein Selbsttest gehört zu jeder Version von ${a.titel} (APD-191); klonen, dann noch einmal. Nichts geprüft, nichts veröffentlicht`);
    if (!existsSync(new URL('node_modules/', new URL(s.aufruf[0], companionDir(s))))) abbruch(`${s.repo}: ${dirname(s.aufruf[0])}/node_modules fehlt – ${s.vorher} (APD-191). Nichts geprüft, nichts veröffentlicht`);
  }
}
function runCompanions(a) {
  for (const s of a.selbsttests || []) {
    console.log(`\n— Selbsttest ${s.repo} gegen ${a.titel} ${appVersion(a)} (node ${s.aufruf.join(' ')}) —`);
    const r = spawnSync(process.execPath, s.aufruf, { cwd: pfad(companionDir(s)), stdio: 'inherit' });
    if (r.status !== 0) abbruch(`Selbsttest ${s.repo} rot gegen ${a.titel} ${appVersion(a)} – nichts veröffentlicht (APD-191). Gehört eine Änderung des Formats dazu, dort den passenden Zweig auschecken`);
  }
}
async function los() {
  const nurApp = argv.includes('--nur-app'), namen = opts('--app');
  const X = adVersion(), apps = (namen.length ? namen.map(n => APPS.find(a => a.name === n) || abbruch(`App ‚${n}‘ steht nicht in tools/apps.json`)) :
    // ohne --app: jede App, deren Version neuer ist als auf origin/main (also vorbereitet) – egal auf welchem Zweig sie steht
    APPS.filter(a => existsSync(new URL('index.html', a.dir)) && appVersion(a) !== (gitOk(a.dir, 'show', 'origin/main:index.html') || '').match(/const APP_VERSION = '([\d.]+)'/)?.[1]));
  // APD-128 (seit 4.58.0): --stufe zuerst prüfen
  const stufeOpt = opt('--stufe');
  if (stufeOpt && !['text', 'werkzeug', 'voll'].includes(stufeOpt)) abbruch(`--stufe ${stufeOpt}: erlaubt sind text, werkzeug und voll`);
  const nurText = stufeOpt === 'text', nurWerkzeug = stufeOpt === 'werkzeug', auswahl = new Map();
  if (nurText && !nurApp) abbruch('--stufe text nur mit --nur-app: AppDesign muss unverändert und schon veröffentlicht sein (Zusammenarbeit 0 Nr. 2)');
  if (nurWerkzeug && nurApp) abbruch('--stufe werkzeug nicht mit --nur-app: die Stufe gilt für eine vorbereitete AppDesign-Version (Zusammenarbeit 0 Nr. 2)');
  // APD-5/E-3: vor dem Push – Zweig, offene Änderungen, Texte, Fassung
  if (!nurApp && online(X)) abbruch(`AppDesign ${X} ist schon veröffentlicht (fassung/${X}/ auf main) – nur die App: los --nur-app`);
  const adBranch = nurApp ? null : pruefeRepo(AD, 'AppDesign', `vorbereitung-${X}`);
  if (nurApp) { if (!online(X)) abbruch(`--nur-app: AppDesign ${X} ist noch nicht veröffentlicht (fassung/${X}/ fehlt auf main)`); }
  const appBranches = apps.map(a => pruefeRepo(a.dir, a.titel, `vorbereitung-${appVersion(a)}`));
  // APD-147/W-4 (seit 5.7.0): nach zwei roten Prüfläufen derselben Version kein dritter Start ohne Ursachen-Datei – vor allem, was etwas ändert
  const runVersions = [...(nurApp ? [] : [X]), ...apps.map(a => appVersion(a))];
  const runKey = [...(nurApp ? [] : [`AppDesign ${X}`]), ...apps.map(a => `${a.titel} ${appVersion(a)}`)].join(' · ');
  checkRestart(runKey, runVersions);
  if (process.env.VEROEFF_GEGENPROBE !== 'selbsttests') apps.forEach(checkCompanions);
  // APD-128 (seit 4.58.0): --stufe text – vor allem anderen prüfen, ob die Stufe passt (Zweig unverändert, nichts geprüft, nichts gepusht)
  if (nurText) {
    for (const a of apps) {
      const s = ermittleStufe(a);
      if (s.stufe !== 'text') abbruch(`${a.titel}: Stufe Text passt nicht – ${s.gruende.join(' · ')}.\n  Nichts geprüft, nichts geändert, nichts gepusht. Voll prüfen: los ohne --stufe`);
      auswahl.set(a.name, s.pruefungen);
      console.log(`✓ ${a.titel}: ${stufeText(s)}`);
    }
  }
  // APD-147 (seit 5.17.0): --stufe werkzeug ebenso – für jede vorbereitete App bzw. jede App des Probe-Prüflaufs; nach dem Zusammenführen mit main noch einmal
  const pruefeWerkzeug = () => {
    if (!nurWerkzeug) return;
    const alle = apps.length ? apps : APPS.filter(a => existsSync(new URL('index.html', a.dir)));
    if (!alle.length) abbruch('--stufe werkzeug: keine App neben AppDesign – es gibt nichts zu prüfen');
    for (const a of alle) {
      const s = ermittleWerkzeug(a);
      if (s.stufe !== 'werkzeug') abbruch(`${a.titel}: Stufe Werkzeug passt nicht – ${s.gruende.join(' · ')}.\n  Nichts geprüft, nichts gepusht. Voll prüfen: los ohne --stufe`);
      if (auswahl.get(a.name)?.join() !== s.pruefungen.join()) console.log(`✓ ${a.titel}: ${stufeText(s)}`);
      auswahl.set(a.name, s.pruefungen);
    }
  };
  pruefeWerkzeug();
  // APD-102 (seit 4.47.0): vor allen Prüfungen main holen und – wenn neuer – in die Zweige zusammenführen; Konflikt in einem Repo: Abbruch vor allem
  if (!nurApp) await mainVorher(AD, 'AppDesign', adBranch);
  for (const [i, a] of apps.entries()) await mainVorher(a.dir, a.titel, appBranches[i]);
  pruefeWerkzeug();
  if (!nurApp) {
    if (!new RegExp(`^## ${X.replace(/\./g, '\\.')} – `, 'm').test(lies(AD, 'CHANGELOG.md'))) abbruch(`AppDesign CHANGELOG.md: Eintrag ‚## ${X} – …‘ fehlt`);
    if (!fassungListe(AD).includes(X)) abbruch(`fassung/${X}/ fehlt – node tools/veroeffentlichen.mjs fassung`);
    const ohneBean = adBeanFehlt(X);
    if (ohneBean.length) abbruch(`AppDesign CHANGELOG.md ${X}: Zeile ‚AD-Bean: \`<kennung>\` …‘ oder ‚AD-Bean: keine, weil …‘ fehlt (Zusammenarbeit 0 Nr. 25, R-1.13) – ${ohneBean.join(' · ')}.\n  Nichts geprüft, nichts gepusht.`);
    const f = checkFassungen(AD); if (f.length) abbruch(`Fassung nicht in Ordnung:\n${f.map(e => '    ' + e).join('\n')}`);
  }
  apps.forEach(a => {
    const Y = appVersion(a), neu = lies(a.dir, 'CHANGELOG.md').split(/\n## /)[1] || '';
    if (!neu.startsWith(`${Y} `)) abbruch(`${a.titel} CHANGELOG.md: neuester Eintrag ist nicht ${Y}`);
    if (!/\/0 – [^*]*Version/.test(neu)) abbruch(`${a.titel} CHANGELOG.md: Testfälle mit /0 ‚Version prüfen‘ fehlen`);
    if (!/Testfälle P-\d+/.test(neu)) abbruch(`${a.titel} CHANGELOG.md: Zeile ‚Testfälle P-n‘ fehlt (APD-78/S-8)`);
    if (!fassungListe(AD).includes(appFassung(a))) abbruch(`${a.titel} braucht die Fassung ${appFassung(a)}, die es in AppDesign nicht gibt`);
  });
  if (!apps.length && nurApp) abbruch('--nur-app, aber keine App ist vorbereitet (Version wie auf origin/main)');
  // Zentralkern-Architektur 15.11 (APD-149/GL-7 bis GL-9): keine Passwörter und Schlüssel veröffentlichen, auch nicht in einem früheren Commit des Zweigs
  if (process.env.VEROEFF_GEGENPROBE !== 'geheimnisse') for (const [name, dir] of [...(nurApp ? [] : [['AppDesign', AD]]), ...apps.map(a => [a.titel, a.dir])]) {
    let funde; try { funde = findSecrets(pfad(dir), { base: 'origin/main' }); } catch (e) { abbruch(`${name}: Suche nach Passwörtern und Schlüsseln nicht möglich – ${e.message}\n  Nichts geprüft, nichts veröffentlicht.`); }
    if (funde.length) abbruch(`${name}: mögliche Passwörter oder Schlüssel – nichts geprüft, nichts veröffentlicht:\n${funde.map(f => `    ${f}`).join('\n')}\n  Echt: ungültig machen und den Commit neu machen. Fehlalarm: mit Grund in tools/gitleaks.toml`);
    console.log(`✓ ${name}: keine Passwörter oder Schlüssel in den neuen Commits`);
  }
  // APD-162 (seit 5.2.0): ohne vorbereitete App (und ohne --nur-app) der Probe-Prüflauf über eine Kopie jeder App neben AppDesign
  const probes = !apps.length && !nurApp ? APPS.filter(a => existsSync(new URL('index.html', a.dir))) : [];
  if (!apps.length) console.log(`ℹ Keine App vorbereitet – nur AppDesign ${X} (Apps bleiben auf ihrer Fassung)${probes.length ? ` – Probe-Prüflauf über eine Kopie (${probes.map(a => a.titel).join(', ')})` : ' – keine App neben AppDesign, kein Probe-Prüflauf'}`);
  // Seit 4.39.0 (APD-84): zuerst die Werkzeuge von AppDesign – sie laufen in keiner App mit. Seit 4.55.0 (APD-123/D-10) ohne den Regelwächter
  // (abgeschaltet; tests/regelwaechter.mjs bleibt im Repo). Seit 4.63.0 (APD-135/Z-11 bis Z-13, C-47): die Selbsttests der Werkzeuge, die sich seit
  // origin/main geändert haben – lauf.mjs → lauf-selbsttest, Veröffentlichungs-Skript bzw. pruefstufe.mjs → veroeffentlichen-selbsttest,
  // messung.mjs → messung, seit 5.10.0 lagebild.mjs (und die Werkzeuge, die es nutzt) → lagebild; ohne Änderung keiner.
  if (!nurApp) for (const [t, quellen, zusatz = []] of WERKZEUG_SELBSTTESTS) {
    if (!existsSync(new URL(t, AD)) || !geaendertSeitMain(AD, quellen)) continue;
    console.log(`\n— Selbsttest AppDesign (node ${[t, ...zusatz].join(' ')}) – geändert seit main: ${quellen.join(', ')} —`);
    const r = spawnSync(process.execPath, [t, ...zusatz], { cwd: pfad(AD), stdio: 'inherit' });
    if (r.status !== 0) abbruch(`AppDesign ${[t, ...zusatz].join(' ')} rot – nichts veröffentlicht`);
  }
  // APD-5/E-4: alle Tests jeder App – einer rot: nichts veröffentlichen
  // APD-147 A, M-2 (seit 5.8.0): die Wackler auch maschinenlesbar – tools/out/wackler.json nach dem Prüflauf, auch wenn er rot ist (dann die bis dahin erkannten)
  if (process.env.VEROEFF_GEGENPROBE !== 'selbsttests') apps.forEach(runCompanions);   // APD-191
  const wackler = [], wobblyList = [], reusedLines = [];
  const merke = (a, list, probe) => { for (const w of list) { wackler.push(`${a.titel}${probe ? ' (Probe)' : ''}: ${w}`); wobblyList.push({ app: a.name, titel: a.titel, probe, pruefung: w }); } };
  for (const a of apps) {
    const nur = auswahl.get(a.name);
    console.log(`\n— Prüfungen ${a.titel} (node tests/alle.mjs${nur ? ` --nur …, Prüfstufe ${stufeName[stufeOpt]}` : ''}) —`);
    const r = runAllTests(a.dir, nur);
    // APD-85/W-11 (seit 4.42.0): Wackler (rot unter Last, allein grün) zählen als grün und stehen in der Zusammenfassung
    merke(a, r.wobbly, false); reusedLines.push(`${a.titel}: ${r.reused} übernommen`);
    if (!r.ok) { noteWobbly(wobblyList); abbruch(`Prüfungen von ${a.titel} rot – nichts veröffentlicht (${noteFailedRun(runKey)})`); }
  }
  // APD-162 (seit 5.2.0): Probe-Prüflauf – voll (ohne --nur) in der Kopie mit Fassung X, dieselbe Wackler-Regel; die Kopie wird in jedem Fall gelöscht.
  // APD-163 (seit 5.3.0): vorher die Ausgaben der Wackler ins App-Repo; die Zusammenfassung bzw. die Abbruchmeldung nennt die Dateien
  const probeResults = [];
  for (const a of probes) {
    let error;
    try {
      const { dir, alt } = createProbe(a, X);
      console.log(`\n— Probe-Prüflauf ${a.titel} mit Fassung ${X} statt ${alt} (Kopie ${pfad(dir)}, node tests/alle.mjs${auswahl.has(a.name) ? ' --nur …, Prüfstufe Werkzeug' : ''}) —`);
      const r = runAllTests(dir, auswahl.get(a.name));
      merke(a, r.wobbly, true); reusedLines.push(`${a.titel} (Probe): ${r.reused} übernommen`);
      if (!r.ok) { noteWobbly(wobblyList); abbruch(`Probe-Prüflauf ${a.titel} mit Fassung ${X} rot – nichts veröffentlicht (App unverändert auf ${alt}; ${noteFailedRun(runKey)})`); }
      probeResults.push(`Probe-Prüflauf ${a.titel} mit Fassung ${X}: grün (App bleibt auf ${alt})`);
    } catch (e) { error = e; throw e; } finally {
      keepProbeGreen(a);
      const kept = keepWobblyOutput(a), line = `Ausgabe der Wackler aus dem Probe-Prüflauf ${a.titel} gesichert (APD-163): ${kept.join(' · ')}`;
      if (kept.length && error instanceof Abbruch) error.message += `\n  ${line}`;
      else if (kept.length && !error) probeResults.push(line);
      removeProbe(a);
    }
  }
  if (apps.length || probes.length) noteWobbly(wobblyList);
  const ergebnis = [];
  if (!nurApp) try {
    ergebnis.push(await veroeffentliche(AD, `AppDesign ${X}`, adBranch, show => {
      if (!show(`${V()}/ui.js`).includes(`const AD_VERSION = '${X}'`) || !show(`fassung/${X}/ui.js`).includes(`const AD_VERSION = '${X}'`)) abbruch(`AppDesign: main enthält nicht die Version ${X}`);
    }, nurWerkzeug ? ` ${STUFE_WERKZEUG}` : ''));
  } catch (e) {
    if (e instanceof Abbruch) e.message += `\n  Die App${apps.length > 1 ? 's bleiben' : ' bleibt'} unverändert. Ist AppDesign ${X} schon auf main (fassung/${X}/) und der Pages-Lauf später doch ‚success‘: los --nur-app`;
    throw e;
  }
  for (const [i, a] of apps.entries()) {
    const Y = appVersion(a), F = appFassung(a);
    try {
      ergebnis.push(await veroeffentliche(a.dir, `${a.titel} ${Y}`, appBranches[i], show => {
        const h = show('index.html');
        if (!h.includes(`const APP_VERSION = '${Y}'`) || !h.includes(`const AD_NEEDED = '${F}'`)) abbruch(`${a.titel}: main enthält nicht ${Y} mit Fassung ${F}`);
      }, auswahl.has(a.name) ? ` ${nurWerkzeug ? STUFE_WERKZEUG : STUFE_TEXT}` : ''));
    } catch (e) {
      // APD-5/E-8: dank fester Fassung kein Schaden – die App lädt weiter ihre alte Fassung.
      if (e instanceof Abbruch && !nurApp) e.message += `\n  AppDesign ${X} ist online; die App lädt weiter ihre bisherige Fassung. Nach der Behebung: node tools/veroeffentlichen.mjs los --nur-app --app ${a.name}`;
      throw e;
    }
  }
  console.log('\n✓ Fertig – alle Pages-Läufe ‚success‘, main enthält die neuen Versionen:');
  for (const r of ergebnis) console.log(`  ${r.name}: Commit ${r.sha.slice(0, 7)}, Pages ${r.pages} s, zusammen ${r.dauer} s`);
  for (const p of probeResults) console.log(`  ${p}`);
  // APD-147 B (seit 5.9.0): wie viele Prüfungen aus einem früheren Prüflauf dieser Version übernommen wurden (Zusammenarbeit 0 Nr. 2 – Claude nennt sie im Bericht)
  if (reusedLines.length) console.log(`  Grüne Ergebnisse übernommen (früherer Prüflauf dieser Version, Prüfsumme gleich – APD-147 B): ${reusedLines.join(' · ')}`);
  for (const r of ergebnis) if (r.geaendert) console.log(`  ⚠ ${r.name}: main hat sich während des Prüflaufs geändert – zusammengeführt ohne neue Prüfung (APD-102)`);
  for (const [n, l] of auswahl) console.log(`  Prüfstufe ${stufeName[stufeOpt]}: ${l.length} Prüfungen (${APPS.find(a => a.name === n).titel}: ${l.join(', ')}) – die nächste Version läuft voll (APD-128/D-4)`);
  if (wackler.length) console.log(`  ⚠ ${wackler.length} Prüfung${wackler.length > 1 ? 'en' : ''} wackelt (rot unter Last, allein grün – APD-85): ${wackler.join(' · ')}`);
  // APD-147 A, M-2 (seit 5.8.0): vorbereiten bricht ab, solange ein Wackler in keinem offenen Backlog-Punkt steht
  if (wackler.length) console.log('  Meldepflicht: Bericht und Backlog (0 Nr. 2) – vor dem nächsten vorbereiten jeden Wackler in einen offenen Backlog-Punkt (Name, Teil und Browser in einer Zeile; tools/out/wackler.json)');
  console.log('  Die echte Seite (github.io) prüft der Nutzer mit /0 ‚Version prüfen‘ (APD-5/E-9).');
  aeltereFassungen(X);
}

try {
  if (befehl === 'vorbereiten') vorbereiten();
  else if (befehl === 'fassung') { legeFassungAn(); const f = checkFassungen(AD); if (f.length) abbruch(f.join('\n')); }
  else if (befehl === 'los') await los();
  else if (befehl === 'stufe') stufe();
  else if (befehl === 'probe') probe();
  else abbruch('Aufruf: node tools/veroeffentlichen.mjs vorbereiten --ad X.Y.Z --app name=X.Y.Z (oder --app name=X.Y.Z --fassung A.B.C, APD-164) | fassung | stufe [--app name] | los [--app name] [--nur-app] [--stufe text | werkzeug] [--jobs N]' +
    ' (ohne vorbereitete App: Probe-Prüflauf über eine Kopie, APD-162) | probe [--app name] [--loeschen]');
} catch (e) {
  if (!(e instanceof Abbruch)) throw e;
  console.log(`✗ Abbruch: ${e.message}`); process.exit(1);
}
