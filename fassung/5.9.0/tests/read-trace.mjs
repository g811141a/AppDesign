// AppDesign 5.9.0 · Lesespur (APD-147 B, Möglichkeit 1 ‚Lesespur‘; Testfall-Liste APD-147/T-13 bis T-27). Vorlademodul für jeden Prüfprozess, den
// tests/lauf.mjs startet: lauf.mjs setzt NODE_OPTIONS=--import=<dieses Modul> und PRUEF_LESESPUR=<Datei> – so lädt es auch jeder Node-Kindprozess der
// Prüfung (z. B. werkzeug/backlog.mjs aus doku.mjs) und schreibt in dieselbe Datei. Je Pfad eine Zeile, sofort angehängt (ein Abbruch verliert nichts):
//   r <Pfad>  gelesen – Modul-Importe (module.registerHooks: import, import(), require, auch über createRequire) und fs.readFileSync, fs.readFile,
//             fs.promises.readFile (auch node:fs/promises), fs.createReadStream, fs.openSync/fs.promises.open nur zum Lesen
//   d <Pfad>  Ordner gelistet (fs.readdirSync, fs.readdir, fs.promises.readdir) – die Namensliste kommt in die Prüfsumme
//   w <Pfad>  selbst geschrieben (writeFileSync, appendFileSync, copyFileSync-Ziel, createWriteStream, promises.writeFile/appendFile) – lauf.mjs
//             nimmt solche Pfade aus der Prüfsumme (Ausgaben sind keine Eingaben)
// Nicht aufgezeichnet: Pfade unter node_modules (Playwright-Version und Browser-Revision gehen getrennt in die Prüfsumme), /proc, /dev, /sys,
// gelistete Ordner im Ordner für temporäre Dateien (Browser-Profile von Playwright);
// Dateien, die der Browser selbst lädt (file://-Seiten – dafür nimmt lauf.mjs die ausgelieferten Dateien der App, die Fassung, katalog/ und den
// Arbeitsstand vN/ immer in die Prüfsumme); bloße Abfragen wie existsSync/statSync; Datei-Handles aus fs.open mit Rückruf (openSync und
// promises.open werden erfasst); Git-Befehle und andere Programme, die keine Node-Prozesse sind.
import fs from 'node:fs';
import module from 'node:module';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const target = process.env.PRUEF_LESESPUR;
if (target) {
  const seen = new Set(), tmp = path.resolve(tmpdir()) + path.sep;
  const original = { appendFileSync: fs.appendFileSync };
  const toPath = p => {
    try {
      if (p instanceof URL) return p.protocol === 'file:' ? fileURLToPath(p) : null;
      if (Buffer.isBuffer(p)) p = p.toString();
      if (typeof p !== 'string') return null;   // Datei-Handle (Zahl) u. Ä.
      if (p.startsWith('file:')) return fileURLToPath(p);
      return path.resolve(p);
    } catch { return null; }
  };
  const skip = p => !p || p === target || p.includes(`${path.sep}node_modules${path.sep}`) || /^\/(proc|dev|sys)\//.test(p);
  const note = (kind, p) => {
    const abs = toPath(p);
    if (skip(abs) || /[\n\r]/.test(abs) || (kind === 'd' && abs.startsWith(tmp))) return;   // Ordner auf Zeit (z. B. Browser-Profil von Playwright) sind keine Eingaben
    const line = `${kind} ${abs}`;
    if (seen.has(line)) return;
    seen.add(line);
    try { original.appendFileSync(target, line + '\n'); } catch {}
  };
  // Modul-Importe: synchroner Haken (Node ≥ 22.15) – gilt für import, import() und require (auch createRequire)
  if (typeof module.registerHooks === 'function') {
    module.registerHooks({ load(url, context, nextLoad) { if (url.startsWith('file:')) note('r', url); return nextLoad(url, context); } });
  }
  const wrap = (obj, name, kind, pick = a => a[0], when = () => true) => {
    const fn = obj[name];
    if (typeof fn !== 'function') return;
    obj[name] = function (...a) { if (when(a)) note(kind, pick(a)); return fn.apply(this, a); };
  };
  const readOnly = a => { const f = a[1]; return f === undefined || f === 'r' || f === 'rs' || f === fs.constants.O_RDONLY; };
  wrap(fs, 'readFileSync', 'r'); wrap(fs, 'readFile', 'r'); wrap(fs, 'createReadStream', 'r'); wrap(fs, 'openSync', 'r', undefined, readOnly);
  wrap(fs, 'readdirSync', 'd'); wrap(fs, 'readdir', 'd');
  wrap(fs, 'writeFileSync', 'w'); wrap(fs, 'appendFileSync', 'w'); wrap(fs, 'createWriteStream', 'w'); wrap(fs, 'copyFileSync', 'w', a => a[1]);
  wrap(fs.promises, 'readFile', 'r'); wrap(fs.promises, 'open', 'r', undefined, readOnly); wrap(fs.promises, 'readdir', 'd');
  wrap(fs.promises, 'writeFile', 'w'); wrap(fs.promises, 'appendFile', 'w');
  // die benannten Exporte von node:fs und node:fs/promises zeigen danach auf die Hüllen (import { readFileSync } from 'node:fs')
  module.syncBuiltinESMExports();
}
