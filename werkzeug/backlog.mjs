// AppDesign 5.1.0 · Backlog-Köpfe (APD-158, Klärung arbeit/APD-158 0014 Klärung.md; Zusammenarbeit allgemein 0 Nr. 15 und 2.4 ‚Lesen‘).
// Zum Start einer Sitzung liest Claude nicht die ganzen Backlogs, sondern nur ihre Köpfe – je vorhandenem Repo (AppDesign, die Apps aus
// werkzeug/apps.json, ReiseLogBuch-Import; alle liegen nebeneinander):
//   Kopfzeile (‚Stand · Aktuelle Version‘), ‚Nächste Version: N Punkte bereit.‘ (die Zeile wörtlich) mit den bereiten Punkten,
//   ‚Auf iPad und iPhone prüfen‘ mit jedem Usertest als ganze Zeile (sonst ‚keine‘), ‚In Klärung‘ je Thema eine Zeile ‚Nr · Prio · Titel · Status‘
//   (nach Priorität, dann Nummer), ‚Später (N)‘ nur mit den Nummern. Ein Repo ohne BACKLOG.md: ‚<Repo> · noch kein Backlog‘; ein fehlender
//   Repo-Ordner fällt weg.
// Titel = der fette Anfang des Themas ohne Klammerzusätze mit Leerzeichen davor (` (…)` – `sideMenuRow()` bleibt); ohne fetten Anfang das ganze
// Thema; höchstens 90 Zeichen (gekürzt mit ‚ …‘), nie leer.
//   node werkzeug/backlog.mjs              (in einer App: node ../AppDesign/werkzeug/backlog.mjs)
//   node werkzeug/backlog.mjs APD-158 …    gibt die ganze Zeile jedes genannten Eintrags aus; unbekannte Nummer → Meldung, Rückgabewert 1
//                                          seit 5.16.0 (APD-175) auch ein Schritt eines Themas, z. B. APD-135/B-3.3
// Prüfung: tests/doku.mjs – checkBacklogHeads (APD-158/T-1 bis T-5, APD-175/T-1 bis T-3, Gegenproben --gegenprobe backlog).
import { readFileSync, existsSync, realpathSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

export const TITEL_MAX = 90;
// Ordner von AppDesign: relativ zu dieser Datei – der Aufruf geht auch aus einer App heraus (node ../AppDesign/werkzeug/backlog.mjs)
const AD = new URL('../', import.meta.url);

const lies = u => { try { return readFileSync(u, 'utf8'); } catch { return null; } };

// Die Repos, die neben AppDesign liegen: [Name, Ordner-URL] – ein fehlender Ordner fällt weg
export function repos(ad = AD) {
  let apps = [];
  try { apps = JSON.parse(lies(new URL('werkzeug/apps.json', ad)) || '[]'); } catch {}
  return [['AppDesign', ad], ...apps.map(a => [a.titel, new URL(`../${a.repo}/`, ad)]), ['ReiseLogBuch-Import', new URL('../ReiseLogBuch-Import/', ad)]]
    .filter(([, u]) => existsSync(fileURLToPath(u)));
}

// Eine Tabellenzeile in Zellen; hat sie mehr Zellen als der Kopf (ein ‚|‘ im Thema), gehört der Überschuss zum Thema
function zellen(zeile, kopf) {
  const z = zeile.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map(s => s.trim());
  const thema = kopf.indexOf('Thema');
  if (thema >= 0 && z.length > kopf.length) z.splice(thema, z.length - kopf.length + 1, z.slice(thema, thema + z.length - kopf.length + 1).join(' | '));
  return z;
}

// Titel eines Themas (APD-158/T-3)
export function titel(thema) {
  const ohneKlammern = t => { let alt; do { alt = t; t = t.replace(/ \([^()]*\)/g, ''); } while (t !== alt); return t; };
  const glatt = t => t.replace(/\s+/g, ' ').trim().replace(/[:\s]+$/, '').trim();
  const fett = thema.trim().match(/^\*\*(.+?)\*\*/)?.[1];
  let t = glatt(ohneKlammern(fett ?? thema));
  if (!t && fett) t = glatt(ohneKlammern(thema.replace(/\*\*/g, '')));
  if (!t) t = glatt(thema) || '(ohne Titel)';
  if ([...t].length > TITEL_MAX) {
    let k = [...t].slice(0, TITEL_MAX - 2).join('');
    const leer = k.lastIndexOf(' ');
    if (leer > TITEL_MAX / 2) k = k.slice(0, leer);
    t = k.trimEnd() + ' …';
  }
  return t;
}

// Ein Backlog in seine Teile: Kopfzeile, Zeile ‚N Punkte bereit‘, Einträge je Abschnitt 0.–3. (ohne ‚Erledigt‘)
export function zerlege(text) {
  const offen = text.split(/\n## Erledigt/)[0];
  const kopf = offen.split('\n').find(z => /^\*\*Stand\b/.test(z) || /Aktuelle Version/.test(z))?.replace(/\*\*/g, '').trim() || '';
  const teile = { 0: [], 1: [], 2: [], 3: [] };
  let bereit = '';
  for (const abschnitt of offen.split(/\n## (?=[0-3]\. )/).slice(1)) {
    const nr = abschnitt[0], zeilen = abschnitt.split('\n');
    if (nr === '0') bereit = zeilen.find(z => /^\S.*\bPunkte? bereit\b/.test(z))?.trim() || '';
    let spalten = null;
    for (const z of zeilen) {
      if (!z.startsWith('|')) continue;
      if (!spalten) { spalten = zellen(z, []); continue; }
      if (/^\|[\s|:-]+\|$/.test(z.trim())) continue;   // Trennzeile
      const c = zellen(z, spalten);
      if (!/^[A-Z]+-\d+/.test(c[0])) continue;   // Platzhalter ‚–‘
      const last = spalten[spalten.length - 1];
      teile[nr].push({ nr: c[0], prio: c[1] ?? '', thema: c[spalten.indexOf('Thema')] ?? '', status: last === 'bereit seit' ? `bereit seit ${c[c.length - 1]}` : c[c.length - 1], zeile: z });
    }
  }
  return { kopf, bereit, teile };
}

const zahl = nr => +(nr.match(/-(\d+)/)?.[1] ?? Infinity);
const prio = p => (/^\d+$/.test(p) ? +p : Infinity);
const zeile = e => `${e.nr} · ${e.prio} · ${titel(e.thema)} · ${e.status}`;

// Die Köpfe eines Repos (Textblock ohne Leerzeile am Ende)
export function kopfBlock(name, text) {
  if (text === null) return `${name} · noch kein Backlog`;
  const { kopf, bereit, teile } = zerlege(text);
  const out = [kopf ? `${name} · ${kopf}` : name];
  out.push(`  Nächste Version: ${bereit || '(Zeile ‚N Punkte bereit‘ fehlt im Backlog)'}`);
  for (const e of teile[0]) out.push(`    ${zeile(e)}`);
  if (teile[1].length) { out.push('  Auf iPad und iPhone prüfen:'); for (const e of teile[1]) out.push(`    ${e.zeile.trim()}`); }
  else out.push('  Auf iPad und iPhone prüfen: keine');
  const klaerung = [...teile[2]].sort((a, b) => prio(a.prio) - prio(b.prio) || zahl(a.nr) - zahl(b.nr) || a.nr.localeCompare(b.nr));
  if (klaerung.length) { out.push('  In Klärung:'); for (const e of klaerung) out.push(`    ${zeile(e)}`); }
  else out.push('  In Klärung: keine');
  out.push(`  Später (${teile[3].length}): ${teile[3].map(e => e.nr).join(', ') || '–'}`);
  return out.join('\n');
}

// Die Köpfe aller vorhandenen Repos
export function backlogKoepfe(ad = AD) {
  return repos(ad).map(([name, u]) => kopfBlock(name, lies(new URL('BACKLOG.md', u)))).join('\n\n') + '\n';
}

// Ein Eintrag ganz: die Tabellenzeile, deren Spalte ‚Nr.‘ die Nummer nennt (zuerst die offenen Abschnitte, dann ‚Erledigt‘) – sonst null
export function eintrag(nr, ad = AD) {
  const re = new RegExp(`^\\|\\s*(?:[^|]*?[,\\s])?${nr.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![\\w/-]|\\.\\d)[^|]*\\|`);   // seit 5.16.0 (APD-175/T-2) auch kein ‚.‘ mit Ziffer danach
  const treffer = [];
  for (const [, u] of repos(ad)) {
    const text = lies(new URL('BACKLOG.md', u)); if (text === null) continue;
    const [offen, erledigt = ''] = text.split(/\n## Erledigt/);
    for (const [i, teil] of [offen, erledigt].entries()) for (const z of teil.split('\n')) if (re.test(z)) treffer.push([i, z]);
  }
  treffer.sort((a, b) => a[0] - b[0]);
  return treffer[0]?.[1] ?? null;
}

const NUMMER = /^[A-Z]+-\d+(?:\/[A-Z]+-\d+(?:\.\d+)*)?$/;   // Thema oder Schritt (Zusammenarbeit 2.4), seit 5.16.0 (APD-175)

export function hauptprogramm(argv = process.argv.slice(2), ad = AD) {
  if (!argv.length) { process.stdout.write(backlogKoepfe(ad)); return 0; }
  let rc = 0;
  for (const nr of argv) {
    const z = NUMMER.test(nr) ? eintrag(nr, ad) : null;
    if (z) console.log(z);
    else { console.error(`✗ backlog: ${nr} steht in keinem Backlog (${repos(ad).map(r => r[0]).join(', ')}) – Nummer wie APD-158 oder APD-135/B-3.3`); rc = 1; }
  }
  return rc;
}

// Direkt aufgerufen (nicht eingebunden): ausgeben
if (process.argv[1] && realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url))) process.exitCode = hauptprogramm();
