// AppDesign 4.16.1 · Prüfung ‚Offline-Start‘ (Regel R-1.5, seit 4.14.2, Fund P-37/3: iPad startete offline mit weißer Seite).
// Startet einen eigenen Webserver über dem Ordner, in dem AppDesign und die App nebeneinander liegen, meldet den Service
// Worker der App an (die App selbst nur unter https) und bildet das Netz nach – Abbruch statt Antwort (‚aus‘, wie Flugmodus)
// oder keine Antwort (‚hängt‘, wie schlechtes WLAN). Je Ansicht:
//   1. ohne Netz neu öffnen → App erscheint (Inhalt und AppDesign-Fassung geladen)
//   2. ohne Netz unter anderer Adresse (index.html?…) → App erscheint
//   3. Netz hängt → App erscheint nach höchstens 3 s aus dem Speicher (Grenze mit Spielraum: 4,5 s)
// Seit 4.15.0 (APD-6, Testfall-Liste APD-6/F-1 bis APD-6/F-16 in arbeit/APD-6 Muster und Testfall-Liste.md) zusätzlich der Offline-Hinweis:
//   in 1–3 erscheint die Meldung ‚Du bist offline‘ und – wo die Seitenleiste bzw. Startliste sichtbar ist – die graue Zeile;
//   4. Wechsel (Safari meldet offline/online): Meldung, Zeile, Lage der Meldung (im Bild, neben der Seitenleiste, nicht über
//      ‚Nach oben / Ans Ende‘ und der Zeile), Kontrast, verschwindet nach 4 s, ‚Wieder online‘, schnelles Hin und Her, Drehen,
//      offenes Fenster, Tastatur, lange Liste (letzter Eintrag über der Backup-Kachel), Backup-Kachel gelb und weiß.
//   5. Seit 4.15.1 (Fund P-39/1 und /2 – iPad zeigte bei offener App keine Meldung): Gerät ohne Safari-Meldung – die
//      Ereignisse offline/online kommen nicht an, navigator.onLine bleibt true; Meldung und Zeile trotzdem nach höchstens
//      15 s, ebenso ‚Wieder online‘.
//   6. APD-195: Karte ‚Neue Version‘ (neueVersion, APD-195/T-1 bis T-13) – Fassung und Webserver wie oben, der Server liefert die App mit höherer Version
// Einbinden im Prüfskript der App:
//   import { checkOffline } from '../../AppDesign/fassung/X.Y.Z/tests/offline.mjs';
//   const fehler = await checkOffline(new URL('..', import.meta.url), browser, { ansichten: { 'iPad quer': {…} } });
// Seit 5.4.0 (APD-142/A-5, AD-Bean application): die App meldet ihren Service Worker selbst an (launch(), nur unter https) – vorweg einmal geprüft:
// unter https (Ursprung https://offline.test/, Dateien über p.route) genau eine Anmeldung von sw.js mit updateViaCache 'none', unter http (der eigene
// Webserver) keine. Aufgezeichnet wird nur der Aufruf von register (kein echter Service Worker); die Ansichten melden ihn wie bisher selbst an,
// weil der Webserver http spricht.
// Seit 5.5.0 (APD-142, AD-Bean serviceworker; Testfall-Liste arbeit/APD-142 0025 Muster serviceworker.md Abschnitt 6): APD-6/F-1 bis F-17 laufen unverändert gegen
// die sw.js mit 5 Zeilen (APD-142/S-3), dazu
//   APD-142/S-4 je Ansicht: nach dem Einrichten liegt genau ein Speicher (CACHE) mit genau stored der Bean – die Dateien der App, ui.js und design.css der
//       eigenen Fassung; stored liest die Prüfung aus der Bean selbst (sw.js und serviceworker.js der Fassung in node:vm), timeout 3000
//   APD-142/S-5 einmal: Update auf eine neue Fassung – der Webserver liefert sw.js und index.html danach mit der Fassung B (9.9.9, Dateien der eigenen Fassung
//       mit Version B) und einem neuen Cache-Namen; ein Abruf über den alten Service Worker hängt, bis der neue die Seite steuert, und kommt dann an
//       (später Abruf); danach nur der neue Speicher, ohne Netz ui.js aus B
//   Gegenprobe APD-142/S-6 (lauf.mjs --gegenprobe offline, PRUEF_GEGENPROBE=offline:S-6): sw.js bindet eine fehlende serviceworker.js ein → kein Service Worker → rot
// Seit 5.16.0 (APD-181): verliert die Prüfumgebung den Speicher, bis zu drei Versuche je Ansicht (retryLostStorage, Selbsttest lauf-selbsttest.mjs APD-181/T-1 bis
// APD-181/T-3); PRUEF_OFFLINE_VERLUST=n leert den Speicher in den ersten n Versuchen jeder Ansicht (Nachstellen des Absturzes im Browser)
// Seit 5.21.0 (APD-183): dieselben Versuche gelten für den Schritt ‚Update‘ (APD-142/S-5), und jeder neue Versuch läuft in einem frischen Browser – der alte
// bekam seinen Netzprozess unter Last nicht wieder (drei Verluste hintereinander, 22.12.2026). Kein Fehler wird übergangen: dreimal verloren bleibt rot.
// PRUEF_OFFLINE_VERLUST wirkt auch im Schritt ‚Update‘
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { fileURLToPath } from 'node:url';
import { basename, join, extname } from 'node:path';
import { warteBis } from './pruefe.mjs';
const RUHE = '!document.getAnimations().some(a => a.playState === "running")';
// nach dem Drehen: neue Breite, keine Bewegung und mindestens drei Bilder seitdem (resize-Ereignis und das Platzieren im nächsten Bild sind durch)
const GEDREHT = w => `innerWidth === ${w} && ${RUHE} && (window.__gedreht = (window.__gedreht || 0) + 1) > 3`;

// Gegenproben (seit 5.5.0, APD-142/S-6): Fehler in der sw.js, die der Webserver liefert – ohne Stelle in vN/
export const GEGENPROBEN_OFFLINE = {
  'S-6': { was: 'APD-142/S-6: sw.js bindet eine fehlende serviceworker.js ein', zeichen: /R-1\.5 .*: kein Service Worker – /u },
  'U-1': { was: 'APD-195/U-1: der Service Worker nennt seine Version nicht', zeichen: /R-1\.5 .*APD-195\/T-1 .*Karte .* fehlt/u, datei: 'serviceworker.js', von: "e.data?.version === '?'", nach: 'false' },
  'U-2': { was: 'APD-195/U-2: die Karte bleibt bei offenem Fenster stehen, neu laden ist nicht gesperrt', zeichen: /R-1\.5 .*APD-195\/T-4 /u, datei: 'ui.js',
    von: 'const busy = () => presentation.stack.length > 0 || Boolean(document.activeElement?.matches?.(FELD));', nach: 'const busy = () => false;' },
  'U-3': { was: 'APD-195/U-3: der Service Worker meldet die neue Version, obwohl index.html noch alt ist', zeichen: /R-1\.5 .*APD-195\/T-8 /u, datei: 'serviceworker.js',
    von: "if (await names(await caches.match('./'))) return true;", nach: 'return true;' },
};
// Fassung B des Updates (APD-142/S-5): die Dateien der eigenen Fassung mit dieser Version
const FASSUNG_B = '9.9.9';

const TYP = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml' };

// Eine Ansicht prüfen (check → true: Speicher verloren) und nach einem Verlust neu, höchstens attempts-mal; die Meldungen eines verlorenen Versuchs verfallen (seit 5.16.0, APD-181)
const TIMES = ['nie', 'einmal', 'zweimal', 'dreimal'];
export async function retryLostStorage(name, check, errors, { attempts = 3, pause = 2000 } = {}) {
  for (let attempt = 1; ; attempt++) {
    const before = errors.length;
    if (!await check(attempt)) return;
    errors.length = before;
    if (attempt === attempts) return void errors.push(`R-1.5 ${name}: Prüfumgebung – der Browser hat den Speicher des Service Workers ${TIMES[attempts]} verloren (Netzprozess des Browsers abgestürzt) – nicht prüfbar`);
    console.error(`ℹ R-1.5 ${name}: Speicher des Service Workers in der Prüfumgebung verloren (Netzprozess des Browsers) – Ansicht wird neu geprüft (Versuch ${attempt + 1}/${attempts})`);
    await new Promise(r => setTimeout(r, pause));   // der Netzprozess startet neu
  }
}

export async function checkOffline(appDir, browser, { ansichten, grenze = 4500, vorbereiten = null, nurVersion = false } = {}) {
  const errors = [], E = t => errors.push(`R-1.5 ${t}`), log = (...x) => process.env.PRUEF_LOG && console.error(new Date().toISOString().slice(14, 23), ...x);
  const wurzel = fileURLToPath(new URL('..', appDir)), repo = basename(fileURLToPath(appDir));
  let netz = 'an';
  const offen = new Set();
  // APD-142/S-5: update = { A, cache } → sw.js und index.html mit Fassung B; halten = Abrufe, die warten, bis loslassen() sie beantwortet
  let update = null, halten = null, appB = null, altesHtml = false;
  const gehalten = [];
  const gpFall = (process.env.PRUEF_GEGENPROBE || '').match(/^offline:(.+)$/)?.[1] || '';
  if (gpFall && !GEGENPROBEN_OFFLINE[gpFall]) errors.push(`R-1.5 unbekannte Gegenprobe ‚${gpFall}‘`);
  const antworte = async (req, res) => {
    const url = new URL(req.url, 'http://x');
    let pfad = decodeURIComponent(url.pathname);
    if (pfad.endsWith('/')) pfad += 'index.html';
    try {
      const appDatei = pfad === `/${repo}/sw.js` || pfad === `/${repo}/index.html`;
      // Fassung B: dieselben Dateien wie die eigene Fassung A, mit der Version B
      if (update && pfad.startsWith(`/AppDesign/fassung/${FASSUNG_B}/`)) pfad = pfad.replace(`/fassung/${FASSUNG_B}/`, `/fassung/${update.A}/`);
      const datei = join(wurzel, pfad);
      if (!datei.startsWith(wurzel)) throw new Error('außerhalb');
      let body = await readFile(datei);
      if (update && (appDatei || pfad.startsWith(`/AppDesign/fassung/${update.A}/`) && url.pathname.includes(`/fassung/${FASSUNG_B}/`))) {
        const A = update.A.replace(/\./g, '\\.');
        body = String(body).replace(new RegExp(`fassung/${A}/`, 'g'), `fassung/${FASSUNG_B}/`).replace(new RegExp(`const AD_NEEDED = '${A}';`), `const AD_NEEDED = '${FASSUNG_B}';`)
          .replace(new RegExp(`const AD_VERSION = '${A}';`), `const AD_VERSION = '${FASSUNG_B}';`).replace(new RegExp(`--ad-version: "${A}";`), `--ad-version: "${FASSUNG_B}";`)
          .replace(/const CACHE = '([^']*)';/, `const CACHE = '${update.cache}';`);
      }
      // APD-195: nur eine neue Version der App (appB), dieselbe Fassung; altesHtml: index.html ist noch die alte (GitHub Pages mitten in der Veröffentlichung)
      if (appB && appDatei && !(altesHtml && pfad.endsWith('index.html')))
        body = String(body).replace(/const APP_VERSION = '[^']*';/, `const APP_VERSION = '${appB}';`).replace(/const CACHE = '([^']*?)[\d.]+';/, `const CACHE = '$1${appB}';`);
      const gp = GEGENPROBEN_OFFLINE[gpFall];
      if (gp?.datei && pfad.endsWith('/' + gp.datei)) { if (!String(body).includes(gp.von)) errors.push(`R-1.5 Gegenprobe ${gpFall}: Stelle fehlt in ${gp.datei}`); body = String(body).replace(gp.von, gp.nach); }
      // Gegenprobe APD-142/S-6: sw.js bindet eine fehlende Datei ein
      if (gpFall === 'S-6' && pfad === `/${repo}/sw.js`) body = String(body).replace("'serviceworker.js'", "'serviceworker-fehlt.js'");
      res.writeHead(200, { 'content-type': TYP[extname(datei)] || 'application/octet-stream', 'cache-control': 'no-cache' }).end(body);
    } catch { res.writeHead(404).end(); }
  };
  const server = createServer(async (req, res) => {
    if (netz === 'aus') return req.socket.destroy();
    if (netz === 'haengt') { offen.add(res); return; }
    if (halten?.test(req.url)) { gehalten.push([req, res]); return; }
    await antworte(req, res);
  });
  const loslassen = async () => { halten = null; for (const [q, r] of gehalten.splice(0)) await antworte(q, r); };
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const basis = `http://127.0.0.1:${server.address().port}/${repo}/`;
  // Jede Abfrage höchstens 0,5 s: solange die Seite auf das Netz wartet, kehrt evaluate nicht zurück.
  const geladen = p => Promise.race([p.evaluate(() => !window.__alteSeite && document.body.innerText.trim().length > 0 && typeof AD.AD_VERSION === 'string').catch(() => false), new Promise(r => setTimeout(() => r(false), 500))]);
  const wartet = async (p, ms) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (await geladen(p)) return Date.now() - t0; await p.waitForTimeout(100); } return null; };
  // Offline-Hinweis (seit 4.15.0): Zustand der Meldung und der Zeile in der Seite
  const hinweis = p => Promise.race([p.evaluate(() => {
    const vis = e => { if (!e || e.hidden) return null; const r = e.getBoundingClientRect(); return r.width && r.height ? { l: r.left, t: r.top, r: r.right, b: r.bottom } : null; };
    const side = document.getElementById('side'), phone = document.documentElement.classList.contains('phone');
    const foot = document.querySelector('#side .side-foot');
    const t = document.querySelector('.ad-pathmonitor-toast'), line = document.querySelector('#side .side-foot .ad-pathmonitor-line');
    const lum = c => { const m = c.match(/[\d.]+/g).map(Number); const f = x => (x /= 255) <= .03928 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4; return .2126 * f(m[0]) + .7152 * f(m[1]) + .0722 * f(m[2]); };
    const kontrast = (fg, bg) => { const a = lum(fg), b = lum(bg); return (Math.max(a, b) + .05) / (Math.min(a, b) + .05); };
    const bgOf = e => { for (; e; e = e.parentElement) { const c = getComputedStyle(e).backgroundColor; if (!/rgba\(.*, 0\)$|transparent/.test(c)) return c; } return 'rgb(255,255,255)'; };
    const kl = e => e ? Math.min(...[...e.querySelectorAll('b, small, div')].concat(e).filter(x => x.childNodes.length && [...x.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()))
      .map(x => kontrast(getComputedStyle(x).color, bgOf(x)))) : null;
    return { toast: t ? t.innerText.replace(/\s+/g, ' ').trim() : null, toastR: vis(t), toastOben: t ? (() => { try { return t.matches(':popover-open'); } catch { return false; } })() : null,   // oberste Ebene: über einem offenen Fenster (Berührungen dort sperrt das Fenster)
      linie: vis(line) ? line.innerText.trim() : null, linieR: vis(line), fuss: !!vis(foot), bhint: vis(foot?.querySelector('.bhint')),
      seite: !phone && side && !side.hidden ? vis(side) : null, fab: vis(document.querySelector('.ad-scrollview-buttons')), vw: innerWidth, vh: innerHeight,
      kToast: kl(t), kLinie: vis(line) ? kl(line) : null, anzahl: document.querySelectorAll('.ad-pathmonitor-toast').length };
  }).catch(() => null), new Promise(r => setTimeout(() => r(null), 800))]);
  const TEXT_AUS = 'Du bist offline Die App arbeitet weiter; alles bleibt auf diesem Gerät.', TEXT_AN = 'Wieder online', LINIE = 'Offline – alles bleibt auf diesem Gerät';
  const ueber = (a, b) => a && b && a.l < b.r - 1 && b.l < a.r - 1 && a.t < b.b - 1 && b.t < a.b - 1;
  // Wartet höchstens ms, bis die Meldung den Text hat (bzw. die Zeile den gewünschten Zustand) – liefert den letzten Zustand
  const bis = async (p, ms, ok) => { const t0 = Date.now(); let h = null; while (Date.now() - t0 < ms) { h = await hinweis(p); if (h && ok(h)) return h; await p.waitForTimeout(100); } return h; };
  const pruefeAus = (name, fall, h, { toast = true } = {}) => {
    if (!h) return E(`${name}: ${fall} – Zustand nicht lesbar`);
    if (toast && h.toast !== TEXT_AUS) E(`${name}: ${fall} – Meldung ‚Du bist offline‘ fehlt (gesehen: ${h.toast ?? 'keine'})`);
    if (h.fuss && h.linie !== LINIE) E(`${name}: ${fall} – graue Zeile ‚${LINIE}‘ unter der Backup-Kachel fehlt`);
    if (h.toastR) {
      if (h.toastR.l < 0 || h.toastR.r > h.vw || h.toastR.t < 0 || h.toastR.b > h.vh) E(`${name}: ${fall} – Meldung ragt aus dem Bild`);
      if (ueber(h.toastR, h.seite)) E(`${name}: ${fall} – Meldung liegt über der Seitenleiste (nicht im freien Bereich)`);
      if (ueber(h.toastR, h.fab)) E(`${name}: ${fall} – Meldung verdeckt ‚Nach oben / Ans Ende‘`);
      if (ueber(h.toastR, h.linieR)) E(`${name}: ${fall} – Meldung verdeckt die graue Zeile`);
      if (ueber(h.toastR, h.bhint)) E(`${name}: ${fall} – Meldung verdeckt die Backup-Kachel`);
      if (h.kToast < 4.5) E(`${name}: ${fall} – Kontrast der Meldung ${h.kToast.toFixed(2)} : 1 (mindestens 4,5 : 1, R-10.2)`);
    }
    if (h.linieR && h.kLinie < 4.5) E(`${name}: ${fall} – Kontrast der grauen Zeile ${h.kLinie.toFixed(2)} : 1 (mindestens 4,5 : 1, R-10.2)`);
    if (h.anzahl > 1) E(`${name}: ${fall} – ${h.anzahl} Meldungen zugleich`);
  };
  // APD-6/F-1 bis APD-6/F-6, APD-6/F-9 bis APD-6/F-16: Wechsel online ↔ offline in der laufenden App (Safari meldet offline/online)
  async function wechsel(name, c, p) {
    // Neu öffnen, ohne auf ‚load‘ zu warten (WebKit: eine vorige Navigation bei hängendem Netz kann noch laufen)
    await p.evaluate(u => { window.__alteSeite = true; location.href = u; }, basis).catch(() => {});
    if (await wartet(p, 8000) === null) return E(`${name}: Wechsel – App lädt nicht`);
    let h = await bis(p, 1500, h => !h.linie);
    if (h?.linie) E(`${name}: online steht trotzdem die graue Zeile`);
    await c.setOffline(true);
    h = await bis(p, 2000, h => h.toast === TEXT_AUS && (!h.fuss || h.linie === LINIE));
    pruefeAus(name, 'online → offline', h);
    // APD-6/F-5, APD-6/F-6: iPhone – vom Inhalt zurück in die Startliste: Zeile unter der Backup-Kachel, Meldung über der Kachel
    if (await p.evaluate(() => document.documentElement.classList.contains('phone') && !!document.getElementById('back'))) {
      // seit 4.50.1 (APD-85 Teil 5): warten auf den Zustand danach statt fester Pausen – Startliste sichtbar, keine laufende Bewegung
      await p.click('#back'); await warteBis(p, `!!document.querySelector('#side .side-list')?.getClientRects().length && ${RUHE}`, { max: 3000 });
      h = await hinweis(p);
      if (!h?.fuss) E(`${name}: Startliste ohne Backup-Kachel – Zeile nicht prüfbar`);
      pruefeAus(name, 'Startliste, offline', h, { toast: !!h?.toast });
    }
    // APD-6/F-16 (seit 4.34.0, APD-74): ohne Backup-Kachel (heute schon gesichert) steht die Zeile allein unten; der letzte Eintrag lässt sich
    // ganz über die Zeile wischen
    const ohne = await p.evaluate(() => { const b = document.querySelector('#side .bhint'); if (!b) return null; const platz = b.nextSibling, eltern = b.parentElement; b.remove();
      const l = document.querySelector('#side .ad-pathmonitor-line'), liste = document.querySelector('#side .side-list'), rows = liste?.querySelectorAll('.side-row');
      const zeile = !!l && !l.hidden && l.getBoundingClientRect().height > 0; let frei = null;
      if (zeile && rows?.length && liste.scrollHeight > liste.clientHeight) { const alt = liste.scrollTop; liste.scrollTop = liste.scrollHeight; frei = rows[rows.length - 1].getBoundingClientRect().bottom <= l.getBoundingClientRect().top + 1; liste.scrollTop = alt; }
      eltern.insertBefore(b, platz); return { zeile, frei }; });
    if (ohne && !ohne.zeile) E(`${name}: graue Zeile fehlt ohne Backup-Kachel`);
    if (ohne && ohne.frei === false) E(`${name}: ohne Backup-Kachel bleibt der letzte Eintrag hinter der grauen Zeile`);
    // APD-6/F-13: lange Liste – der letzte Eintrag lässt sich ganz über die Backup-Kachel wischen
    const unten = await p.evaluate(() => { const l = document.querySelector('#side .side-list'), b = document.querySelector('#side .bhint'); const rows = l?.querySelectorAll('.side-row'); if (!l || !b || !rows?.length || l.scrollHeight <= l.clientHeight) return null;
      const alt = l.scrollTop; l.scrollTop = l.scrollHeight; const ok = rows[rows.length - 1].getBoundingClientRect().bottom <= b.getBoundingClientRect().top + 1; l.scrollTop = alt; return ok; });
    if (unten === false) E(`${name}: lange Liste offline – der letzte Eintrag bleibt hinter der Backup-Kachel (Liste zu kurz für Zeile)`);
    // APD-6/F-10: Drehen, während die Meldung steht
    const vp = p.viewportSize();
    await p.evaluate(() => { window.__gedreht = 0; });
    await p.setViewportSize({ width: vp.height, height: vp.width }); await warteBis(p, GEDREHT(vp.height), { max: 3000 });
    pruefeAus(name, 'offline, gedreht', await hinweis(p));
    await p.evaluate(() => { window.__gedreht = 0; }); await p.setViewportSize(vp); await warteBis(p, GEDREHT(vp.width), { max: 3000 });
    // APD-6/F-1: nach 4 s ist die Meldung weg, die Zeile bleibt
    h = await bis(p, 5500, h => !h.toast);
    if (h?.toast) E(`${name}: Meldung ‚Du bist offline‘ verschwindet nicht nach 4 s`);
    if (h?.fuss && h.linie !== LINIE) E(`${name}: graue Zeile nach der Meldung verschwunden`);
    // APD-6/F-2: offline → online
    await c.setOffline(false);
    h = await bis(p, 4000, h => h.toast === TEXT_AN && !h.linie);
    if (h?.toast !== TEXT_AN) E(`${name}: Meldung ‚Wieder online‘ fehlt (gesehen: ${h?.toast ?? 'keine'})`);
    if (h?.linie) E(`${name}: wieder online steht trotzdem die graue Zeile`);
    // APD-6/F-9: schnell hin und her – höchstens eine Meldung, der letzte Zustand gilt
    await c.setOffline(true); await c.setOffline(false); await c.setOffline(true);
    h = await bis(p, 2000, h => h.toast === TEXT_AUS);
    pruefeAus(name, 'schnell hin und her', h);
    // APD-6/F-11: offenes Fenster – die Meldung steht darüber
    await c.setOffline(false); await bis(p, 4000, h => h.toast === TEXT_AN);
    const fenster = await p.evaluate(() => { if (!AD.presentation) return false; AD.presentation.present('alert', { title: 'Test', message: 'Fenster offen' }); return true; });
    if (fenster) {
      await c.setOffline(true);
      h = await bis(p, 2000, h => h.toast === TEXT_AUS);
      if (h?.toast !== TEXT_AUS) E(`${name}: bei offenem Fenster keine Meldung ‚Du bist offline‘`);
      else if (!h.toastOben) E(`${name}: bei offenem Fenster liegt die Meldung unter dem Fenster`);
      await p.evaluate(() => document.getElementById('msg')?.close());
      await c.setOffline(false); await bis(p, 4000, h => h.toast === TEXT_AN);
    }
    // APD-6/F-12: Tastatur offen (nachgebildet über --vv-bottom) – die Meldung steht über der Tastatur
    await p.evaluate(() => document.documentElement.style.setProperty('--vv-bottom', '320px'));
    await c.setOffline(true);
    h = await bis(p, 2000, h => h.toast === TEXT_AUS);
    if (h?.toastR && h.toastR.b > h.vh - 320) E(`${name}: Meldung liegt bei offener Tastatur hinter der Tastatur`);
    await p.evaluate(() => document.documentElement.style.setProperty('--vv-bottom', '0px'));
    await c.setOffline(false); await bis(p, 4000, h => h.toast === TEXT_AN);
  }
  // APD-6/F-17 (seit 4.15.1, Fund P-39/1 und /2): Gerät ohne Safari-Meldung – wie das iPad als Home-Bildschirm-App
  async function ohneMeldung(name, c, p) {
    await p.addInitScript(() => {
      for (const ev of ['online', 'offline']) window.addEventListener(ev, e => e.stopImmediatePropagation(), true);
      Object.defineProperty(Navigator.prototype, 'onLine', { get: () => true, configurable: true });
    });
    await p.evaluate(u => { window.__alteSeite = true; location.href = u; }, basis).catch(() => {});
    if (await wartet(p, 8000) === null) return E(`${name}: ohne Safari-Meldung – App lädt nicht`);
    await bis(p, 1500, h => !h.linie);
    // Netz am Webserver weg (wie WLAN aus) – setOffline erreicht in Chromium den Service Worker nicht
    netz = 'aus';
    let h = await bis(p, 15000, h => h.toast === TEXT_AUS);
    pruefeAus(name, 'ohne Safari-Meldung (iPad), online → offline', h);
    netz = 'an';
    h = await bis(p, 15000, h => h.toast === TEXT_AN && !h.linie);
    if (h?.toast !== TEXT_AN) E(`${name}: ohne Safari-Meldung (iPad) – ‚Wieder online‘ fehlt nach 15 s (gesehen: ${h?.toast ?? 'keine'})`);
    if (h?.linie) E(`${name}: ohne Safari-Meldung (iPad) – wieder online steht trotzdem die graue Zeile`);
  }
  // Seit 4.16.1 (APD-11): Unter Last stürzt in der Prüfumgebung der Netzprozess von WebKit ab – der Speicher des Service
  // Workers (CacheStorage, bei Playwright nur im Arbeitsspeicher) ist danach leer, obwohl ihn niemand löscht, und die nächste
  // Seite wird gar nicht mehr angefragt. Gemessen 15.10.2026: nach der Installation 7 Dateien, nach dem Absturz keine. Das ist
  // kein Fehler der App (am Gerät liegt der Speicher dauerhaft). Erscheint die App nicht und ist der Speicher leer, wird die
  // Ansicht in einem frischen Kontext neu geprüft (seit 5.16.0 bis zu zweimal, APD-181); geschieht es dreimal, ist die Prüfung rot. Erscheint die App nicht,
  // obwohl der Speicher gefüllt ist, bleibt es sofort ein Fehler (weiße Seite).
  // APD-142/A-5 (seit 5.4.0): Anmeldung durch die App – https genau einmal sw.js, http keine
  async function anmeldung() {
    for (const [art, adresse] of [['https', `https://offline.test/${repo}/`], ['http', basis]]) {
      const c = await browser.newContext({ ...Object.values(ansichten)[0], serviceWorkers: 'allow' });
      try {
        if (art === 'https') await c.route(u => u.href.startsWith('https://offline.test/'), async r => {
          const pfad = decodeURIComponent(new URL(r.request().url()).pathname), datei = join(wurzel, pfad.endsWith('/') ? pfad + 'index.html' : pfad);
          try { if (!datei.startsWith(wurzel)) throw new Error('außerhalb'); await r.fulfill({ status: 200, contentType: TYP[extname(datei)] || 'application/octet-stream', body: await readFile(datei) }); }
          catch { await r.fulfill({ status: 404, body: '' }); }
        });
        await c.addInitScript(() => { window.__swAnmeldungen = []; const sw = navigator.serviceWorker;
          if (sw) sw.register = (u, o) => { window.__swAnmeldungen.push([String(u), o?.updateViaCache ?? null]); return new Promise(() => {}); }; });
        const p = await c.newPage();
        await p.goto(adresse);
        if (await wartet(p, 6000) === null) { E(`APD-142/A-5 ${art}: App lädt nicht`); continue; }
        await p.waitForTimeout(200);
        const r = await p.evaluate(() => ({ sw: !!navigator.serviceWorker, liste: window.__swAnmeldungen || [] }));
        if (art === 'https' && !r.sw) E('APD-142/A-5 https: navigator.serviceWorker fehlt – Anmeldung nicht prüfbar');
        else if (art === 'https' && JSON.stringify(r.liste) !== JSON.stringify([['sw.js', 'none']])) E(`APD-142/A-5 https: die App meldet ${JSON.stringify(r.liste)} an statt genau einmal sw.js mit updateViaCache 'none' (application.launch())`);
        else if (art === 'http' && r.liste.length) E(`APD-142/A-5 http: die App meldet einen Service Worker an (${JSON.stringify(r.liste)}) – nur unter https`);
      } finally { await c.close(); }
    }
  }
  // APD-183: Browser je Versuch – der erste gehört dem Prüfskript, danach je ein frischer
  let eigener = null;
  const browserFor = async versuch => { if (versuch === 1) return browser; await eigener?.close().catch(() => {}); return eigener = await browser.browserType().launch(); };
  // Speicher leer? Gelesen auf einer Seite derselben Herkunft außerhalb der App (auf einer weißen Seite gibt es kein caches); keine Antwort in 5 s zählt als verloren
  const speicherLeer = async c => { const q = await c.newPage(); try {
    return await Promise.race([(async () => { await q.goto(new URL('/', basis).href); return q.evaluate(async () => (await caches.keys()).length === 0); })().catch(() => true), new Promise(r => setTimeout(() => r(true), 5000))]);
  } finally { await q.close().catch(() => {}); } };
  const speicherWeg = p => Promise.race([p.evaluate(async () => (await caches.keys()).length === 0).catch(() => true), new Promise(r => setTimeout(() => r(true), 3000))]);
  // Speicher des Service Workers: { Name: [Pfade, sortiert] } (APD-142/S-4, S-5)
  const speicher = p => Promise.race([p.evaluate(async () => { const r = {}; for (const k of await caches.keys()) r[k] = (await (await caches.open(k)).keys()).map(q => new URL(q.url).pathname).sort(); return r; })
    .catch(e => ({ fehler: e.message })), new Promise(r => setTimeout(() => r({ fehler: 'keine Antwort in 3 s' }), 3000))]);
  // APD-142/S-4: die Bean, wie sw.js sie anlegt – sw.js mit serviceworker.js ihrer Fassung in node:vm (ohne Ereignisse); liefert Argumente, stored, timeout
  const swUrl = new URL('sw.js', basis), swText = readFileSync(join(wurzel, repo, 'sw.js'), 'utf8');
  const bean = (() => {
    const ctx = { URL, console, setTimeout, self: { location: swUrl, addEventListener() {}, skipWaiting() {}, clients: {} } };
    ctx.importScripts = (...u) => { for (const f of u) runInNewContext(readFileSync(join(wurzel, decodeURIComponent(new URL(f, swUrl).pathname)), 'utf8'), ctx, { filename: f }); };
    try {
      runInNewContext(swText.replace(/AD\.createServiceWorker\(/, 'globalThis.__bean = ((f, o) => (globalThis.__args = o, f(o)))(AD.createServiceWorker, '), ctx, { filename: 'sw.js' });
      return { args: ctx.__args, stored: [...(ctx.__bean?.stored || [])], timeout: ctx.__bean?.timeout };
    } catch (e) { return { fehler: e.message }; }
  })();
  // APD-142/S-5 (ohne Browser): der späte Abruf mit der echten Bean in node:vm, Schritt für Schritt – im Browser lässt er sich nicht sicher nachstellen (Chromium
  // wartet mit dem Wechsel, bis der alte Service Worker keinen Abruf mehr offen hat, und beendet ihn danach; das Rennen aus 0024 ist eine Frage von Millisekunden).
  // Der alte Service Worker bekommt einen Abruf; während er auf das Netz wartet, löscht der neue den alten Speicher (activate); dann kommt die Antwort – der
  // alte Speicher darf nicht wieder entstehen.
  async function spaeterAbruf() {
    const namen = new Map(), handler = {};
    const cacheObj = () => ({ put: async () => {}, match: async () => undefined, keys: async () => [], addAll: async () => {} });
    const caches = { has: async n => namen.has(n), open: async n => { if (!namen.has(n)) namen.set(n, cacheObj()); return namen.get(n); }, delete: async n => namen.delete(n),
      keys: async () => [...namen.keys()], match: async () => undefined };
    let antwort; const netzAbruf = new Promise(r => { antwort = r; });
    const ctx = { URL, console, caches, fetch: () => netzAbruf, setTimeout: () => 0, Request: class { constructor(u) { this.url = u; } },
      self: { location: swUrl, addEventListener: (t, f) => { handler[t] = f; }, skipWaiting() {}, clients: { matchAll: async () => [], claim: async () => {} } } };
    ctx.importScripts = (...u) => { for (const f of u) runInNewContext(readFileSync(join(wurzel, decodeURIComponent(new URL(f, swUrl).pathname)), 'utf8'), ctx, { filename: f }); };
    try { runInNewContext(swText, ctx, { filename: 'sw.js' }); } catch (e) { return E(`APD-142/S-5 später Abruf: sw.js lässt sich nicht lesen – ${e.message}`); }
    const alt = bean.args?.cache;
    await caches.open(alt);
    let geantwortet = null;
    handler.fetch?.({ request: { method: 'GET', url: new URL('manifest.json?spaet=1', swUrl).href, mode: 'cors' }, respondWith: p => { geantwortet = p; } });
    if (!geantwortet) return E('APD-142/S-5 später Abruf: der Service Worker beantwortet den Abruf nicht');
    await caches.delete(alt);   // activate des neuen Service Workers
    antwort({ ok: true, clone() { return this; } });
    await geantwortet;
    for (let i = 0; i < 10; i++) await new Promise(r => setImmediate(r));
    if (namen.has(alt)) E(`APD-142/S-5 später Abruf: der alte Service Worker legt die Antwort in seinen schon gelöschten Speicher ${alt} und legt ihn damit neu an (vor put caches.has prüfen)`);
  }
  // APD-142/S-4 (ohne Browser): stored = files der App, ui.js und design.css der eigenen Fassung; timeout 3000
  let sollS4 = null;
  if (bean.fehler) E(`APD-142/S-4 sw.js mit serviceworker.js der Fassung lässt sich nicht lesen: ${bean.fehler}`);
  else {
    const f = bean.args?.fassung || '', erwartet = [...(bean.args?.files || []), f + 'ui.js', f + 'design.css'].sort();
    if (JSON.stringify([...bean.stored].sort()) !== JSON.stringify(erwartet)) E(`APD-142/S-4 stored der Bean ${JSON.stringify(bean.stored)} statt files, ui.js und design.css der eigenen Fassung ${JSON.stringify(erwartet)}`);
    if (bean.timeout !== 3000) E(`APD-142/S-4 timeout der Bean ${bean.timeout} statt 3000`);
    sollS4 = [...new Set(bean.stored.map(x => decodeURIComponent(new URL(x, swUrl).pathname)))].sort();
  }
  // APD-142/S-5: Update auf eine neue Fassung – einmal, in der ersten Ansicht. Bis loslassen() hängt ein Abruf über den alten Service Worker (später Abruf);
  // er kommt an, nachdem der neue die Seite übernommen und den alten Speicher gelöscht hat. Danach darf nur der neue Speicher stehen (der alte Service Worker
  // legt seinen gelöschten Speicher nicht neu an), und ohne Netz kommt ui.js aus B.
  // Rückgabe true: der Browser verlor den Speicher (dann neuer Versuch, APD-183)
  async function aktualisieren(versuch = 1) {
    const A = swText.match(/const AD_FASSUNG = '[^']*fassung\/([\d.]+)\/';/)?.[1], alt = bean.args?.cache, neu = `${alt}-update`;
    if (!A || !alt) return void E('APD-142/S-5 sw.js ohne AD_FASSUNG bzw. Cache-Namen – Update nicht prüfbar');
    const c = await (await browserFor(versuch)).newContext({ ...Object.values(ansichten)[0], serviceWorkers: 'allow' }), p = await c.newPage();
    try {
      await p.goto(basis);
      const sw = await p.evaluate(async () => {
        await navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' });
        await Promise.race([navigator.serviceWorker.ready, new Promise((_, x) => setTimeout(() => x(new Error('kein Service Worker nach 10 s')), 10000))]);
        return 'ok';
      }).catch(e => e.message);
      if (sw !== 'ok') return void E(`APD-142/S-5: kein Service Worker – ${sw}`);
      await p.reload(); await wartet(p, 3000);
      if (!(await p.evaluate(() => !!navigator.serviceWorker.controller))) return void E('APD-142/S-5 vor dem Update steuert der Service Worker die Seite nicht');
      // ab jetzt Fassung B; der späte Abruf hängt am Webserver
      update = { A, cache: neu }; halten = /\/manifest\.json\?spaet=1$/;
      await p.evaluate(() => { window.__spaet = fetch('manifest.json?spaet=1').then(r => r.status, e => 'Fehler: ' + e.message); });
      for (let i = 0; i < 30 && !gehalten.length; i++) await p.waitForTimeout(50);
      if (!gehalten.length) E('APD-142/S-5 der späte Abruf kam nicht am Webserver an – der Fall prüft den alten Speicher nicht');
      const t0 = Date.now();
      const gewechselt = await p.evaluate(async () => {
        const wechsel = new Promise(r => navigator.serviceWorker.addEventListener('controllerchange', () => r(true), { once: true }));
        await (await navigator.serviceWorker.getRegistration()).update();
        return Promise.race([wechsel, new Promise(r => setTimeout(() => r(false), 10000))]);
      }).catch(e => 'Fehler: ' + e.message);
      log('S-5 Update', gewechselt, Date.now() - t0, 'ms');
      await loslassen();
      if (gewechselt !== true) return void E(`APD-142/S-5 nach dem Update steuert der neue Service Worker die Seite nicht (${gewechselt === false ? 'kein Wechsel in 10 s' : gewechselt})`);
      const spaet = await Promise.race([p.evaluate(() => window.__spaet), new Promise(r => setTimeout(() => r('keine Antwort in 5 s'), 5000))]);
      if (spaet !== 200) E(`APD-142/S-5 der späte Abruf über den alten Service Worker endete mit ${spaet} statt 200`);
      // der alte Service Worker legt die späte Antwort nicht mehr ab: nach einer Pause nur der neue Speicher
      await p.waitForTimeout(1000);
      let sp = {};
      for (let i = 0; i < 20; i++) { sp = await speicher(p); if (!sp.fehler && Object.keys(sp).join() === neu) break; await p.waitForTimeout(100); }
      if (sp.fehler || Object.keys(sp).join() !== neu) E(`APD-142/S-5 nach dem Update ${sp.fehler ? `Speicher nicht lesbar (${sp.fehler})` : `die Speicher ${Object.keys(sp).join(', ') || 'keine'}`} statt nur ${neu}`);
      else if (!sp[neu].includes(`/AppDesign/fassung/${FASSUNG_B}/ui.js`)) E(`APD-142/S-5 im neuen Speicher fehlt ui.js der Fassung ${FASSUNG_B}: ${sp[neu].join(', ')}`);
      if (versuch <= Number(process.env.PRUEF_OFFLINE_VERLUST || 0)) await p.evaluate(async () => { for (const k of await caches.keys()) await caches.delete(k); });   // APD-183: Absturz nachstellen
      // ohne Netz: die App kommt aus dem neuen Speicher, mit ui.js aus B
      netz = 'aus';
      await p.evaluate(u => { window.__alteSeite = true; location.href = u; }, basis).catch(() => {});
      if (await wartet(p, 6000) === null) {
        netz = 'an';
        if (await speicherLeer(c)) return true;   // APD-183: die App konnte nicht aus dem Speicher kommen – der Browser hat ihn verloren
        E('APD-142/S-5 nach dem Update erscheint die App ohne Netz nicht (weiße Seite), obwohl der neue Speicher da ist');
      }
      else { const v = await p.evaluate(() => AD.AD_VERSION).catch(e => e.message);
        if (v !== FASSUNG_B) E(`APD-142/S-5 nach dem Update ohne Netz ui.js ${v} statt der Fassung ${FASSUNG_B}`); }
    } finally { netz = 'an'; update = null; await loslassen(); await c.close(); }
  }
  // APD-195: Karte ‚Neue Version‘ (AD-Beans application, serviceworker, notice). Je Ansicht: APD-195/T-1 Rückkehr → Karte mit Text, Lage, Kontrast, Größe, Ansage;
  // APD-195/T-2 ohne neue Version nichts; APD-195/T-3 ohne Netz nichts, mit Netz dann doch; APD-195/T-4 offenes Fenster → ausgeblendet, reload() false, Eingabe bleibt; APD-195/T-5 Suchfeld;
  // APD-195/T-6 x → kommt nicht wieder; APD-195/T-7 ‚Neu laden‘ → neue Version, Daten gleich, keine Karte; APD-195/T-8 index.html noch alt → nichts; APD-195/T-9 ältere sw.js → nichts;
  // APD-195/T-10 größte Schrift → im Bild; APD-195/T-11 Drehen; APD-195/T-12 Meldung ‚Du bist offline‘ steht darüber;
  // APD-195/T-13 iPhone im Reiselogbuch, gerollt
  async function neueVersion(name, a, versuch) {
    const app = readFileSync(join(wurzel, repo, 'index.html'), 'utf8').match(/const APP_VERSION = '(\d+)\.(\d+)\.(\d+)'/)?.slice(1).map(Number);
    const N = `${app[0]}.${app[1]}.${app[2] + 1}`, N2 = `${app[0]}.${app[1] + 1}.0`, ALT = `${app[0] - 1}.0.0`, F = (t, x) => E(`${name}: ${t} ${x}`);
    const c = await (await browserFor(versuch)).newContext({ ...a, serviceWorkers: 'allow' }), p = await c.newPage();
    const zurueck = () => p.evaluate(() => { document.dispatchEvent(new Event('visibilitychange')); });
    const karte = () => p.evaluate(() => { const k = document.querySelector('.ad-notice.floating'); if (!k) return null; const R = e => { if (!e?.getClientRects().length) return null; const r = e.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom, w: r.width, h: r.height }; };
      const side = document.getElementById('side'), phone = document.documentElement.classList.contains('phone'), fab = document.querySelector('.ad-scrollview-buttons');
      return { da: !k.hidden && !!R(k), text: k.querySelector('.ad-notice-text').innerText.replace(/\s+/g, ' ').trim(), r: R(k), knoepfe: [...k.querySelectorAll('button')].map(b => ({ t: b.innerText.trim() || b.getAttribute('aria-label'), r: R(b) })),
        seite: phone || side.hidden ? null : R(side), fab: fab && getComputedStyle(fab).visibility !== 'hidden' ? R(fab) : null, tile: R(document.querySelector('#side .bhint')), toast: R(document.querySelector('.ad-pathmonitor-toast')),
        kontrast: !R(k) ? null : (() => { const lum = c => { const m = c.match(/[\d.]+/g).map(Number); const f = x => (x /= 255) <= .03928 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4; return .2126 * f(m[0]) + .7152 * f(m[1]) + .0722 * f(m[2]); };
          const bg = lum(getComputedStyle(k).backgroundColor); return Math.min(...[...k.querySelectorAll('.ad-notice-text b, .ad-notice-text div')].map(e => { const a = lum(getComputedStyle(e).color); return (Math.max(a, bg) + .05) / (Math.min(a, bg) + .05); })); })(),
        vw: innerWidth, vh: innerHeight, ueber: k.scrollWidth - k.clientWidth, anzahl: document.querySelectorAll('.ad-notice.floating').length }; });
    const warte = async (ok, ms = 8000) => { const t0 = Date.now(); let k; do { k = await karte(); if (ok(k)) return k; await p.waitForTimeout(100); } while (Date.now() - t0 < ms); return k; };
    const da = k => !!k?.da, nichtDa = k => !k?.da;
    const lage = (t, k) => {
      if (k.r.l < 0 || k.r.t < 0 || k.r.r > k.vw || k.r.b > k.vh || k.ueber > 0) F(t, `Karte ragt aus dem Bild: ${JSON.stringify(k.r)}`);
      for (const [was, r] of [['der Seitenleiste', k.seite], ['‚Nach oben / Ans Ende‘', k.fab], ['der Backup-Kachel', k.seite ? null : k.tile]]) if (ueber(k.r, r)) F(t, `Karte liegt über ${was}`);
      for (const b of k.knoepfe) if (!b.r || b.r.w < 44 || b.r.h < 44) F(t, `Schaltfläche ‚${b.t}‘ kleiner als 44 px: ${JSON.stringify(b.r)}`);
    };
    const einrichten = async () => {
      appB = null; altesHtml = false; netz = 'an';
      await p.evaluate(async () => { await navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }); await navigator.serviceWorker.ready; });
      await p.reload(); return (await wartet(p, 5000)) !== null;
    };
    const ruhig = async (t, was, ms = 2500) => { await zurueck(); if (da(await warte(da, ms))) F(t, was); };
    try {
      await p.goto(basis); if (vorbereiten) await vorbereiten(p);
      if (!await einrichten()) return true;
      await ruhig('APD-195/T-2', 'Karte ohne neue Version', 1500);
      // APD-195/T-9: eine ältere sw.js (Zwischenspeicher von GitHub) meldet nichts
      appB = ALT; await ruhig('APD-195/T-9', 'Karte bei einer älteren sw.js');
      // APD-195/T-8: sw.js neu, index.html alt
      appB = N; altesHtml = true; await ruhig('APD-195/T-8', 'Karte, obwohl index.html noch alt ist – Neu laden brächte die alte Version');
      // APD-195/T-3: ohne Netz nichts; danach mit Netz (index.html jetzt neu)
      altesHtml = false; netz = 'aus'; await ruhig('APD-195/T-3', 'Karte ohne Netz');
      netz = 'an'; await zurueck();
      const ansage = p.evaluate(() => new Promise(r => { const t = setInterval(() => { const x = [...document.querySelectorAll('.live-region')].map(e => e.textContent).find(x => /Neue Version/.test(x)); if (x) { clearInterval(t); r(x); } }, 20); setTimeout(() => r(''), 25000); })).catch(() => '');
      let k = await warte(da, 20000);
      if (!da(k)) { if (await speicherWeg(p)) return true; return void F('APD-195/T-1', `Karte ‚Neue Version‘ fehlt nach der Rückkehr in die App (${JSON.stringify(k)})`); }
      if (!k.text.startsWith('Neue Version') || !k.text.includes(N)) F('APD-195/T-1', `Text der Karte ‚${k.text}‘ nennt ${N} nicht`);
      if (k.knoepfe.map(b => b.t).join('|') !== 'Neu laden|Hinweis ausblenden') F('APD-195/T-1', `Schaltflächen ${k.knoepfe.map(b => b.t)}`);
      lage('APD-195/T-1', k);
      if (!(k.kontrast >= 4.5)) F('APD-195/T-1', `Kontrast der Karte ${k.kontrast?.toFixed(2)} : 1 (mindestens 4,5 : 1, R-10.2)`);
      await p.emulateMedia({ colorScheme: 'dark' }); await p.waitForTimeout(200); k = await karte();
      if (!(k?.kontrast >= 4.5)) F('APD-195/T-1', `dunkel: Kontrast der Karte ${k?.kontrast?.toFixed(2)} : 1 (mindestens 4,5 : 1, R-10.2)`);
      await p.emulateMedia({ colorScheme: 'light' }); await p.waitForTimeout(200);
      if (!await ansage) F('APD-195/T-1', 'die Karte wird nicht angesagt');
      if (await p.evaluate(() => { const s = document.querySelector('.ad-scrollview-buttons'); return !!s; })) { await p.evaluate(() => scrollTo(0, 600)); await p.waitForTimeout(400); lage('APD-195/T-1 gerollt', await karte()); }
      if (process.env.PRUEF_BILD) await p.screenshot({ path: `${process.env.PRUEF_BILD}/${name}.png` });
      // APD-195/T-12: offline – die Meldung steht über der Karte
      await p.evaluate(() => dispatchEvent(new Event('offline'))); k = await warte(k => k?.toast, 2000);
      if (!k?.toast) F('APD-195/T-12', 'Meldung ‚Du bist offline‘ fehlt neben der Karte'); else if (ueber(k.toast, k.r)) F('APD-195/T-12', 'Meldung ‚Du bist offline‘ und Karte liegen übereinander');
      await p.evaluate(() => { document.querySelector('.ad-pathmonitor-toast')?.click(); dispatchEvent(new Event('online')); });
      // APD-195/T-4: Fenster mit Eingabe
      await p.evaluate(() => { window.__h = AD.presentation.present('sheet', '<div class="dlg-head"><div class="hl"></div><h2>Test</h2><div class="hr"></div></div><div class="dlg-body"><textarea id="probe"></textarea></div>'); document.getElementById('probe').value = 'halb getippt'; });
      if (da(await warte(nichtDa, 1500))) F('APD-195/T-4', 'Karte steht bei offenem Fenster');
      const r4 = await p.evaluate(() => { const a = application.reload(); return [a, document.getElementById('probe')?.value]; }).catch(e => [e.message]);
      if (r4[0] !== false || r4[1] !== 'halb getippt') return void F('APD-195/T-4', `reload() bei offenem Fenster: ${JSON.stringify(r4)} statt false mit erhaltener Eingabe`);
      await p.evaluate(() => window.__h.dismiss()).catch(() => {});
      if (!da(await warte(da, 3000))) F('APD-195/T-4', 'Karte kommt nach dem Schließen des Fensters nicht wieder');
      // APD-195/T-5: Eingabefeld außerhalb eines Fensters (z. B. Suche)
      await p.evaluate(() => { const f = Object.assign(document.createElement('input'), { type: 'search', id: 'probeSuche' }); document.getElementById('app').append(f); f.focus({ preventScroll: true }); });
      if (da(await warte(nichtDa, 1500))) F('APD-195/T-5', 'Karte steht, während ein Eingabefeld den Fokus hat');
      await p.evaluate(() => document.getElementById('probeSuche')?.remove() ?? null); await p.evaluate(() => document.activeElement?.blur?.()); await p.evaluate(() => document.dispatchEvent(new FocusEvent('focusout')));
      if (!da(await warte(da, 2000))) F('APD-195/T-5', 'Karte kommt nach dem Verlassen des Eingabefelds nicht wieder');
      // APD-195/T-11: Drehen und zurück
      const vp = p.viewportSize();
      await p.setViewportSize({ width: vp.height, height: vp.width }); await p.waitForTimeout(600); k = await karte(); if (da(k)) lage('APD-195/T-11', k); else F('APD-195/T-11', 'Karte nach dem Drehen weg');
      await p.setViewportSize(vp); await p.waitForTimeout(600);
      // APD-195/T-13: am iPhone im Reiselogbuch (Karte über ‚Nach oben / Ans Ende‘), gerollt; APD-195/T-10: größte Schrift, beide Stellen
      const inhalt = await p.evaluate(() => document.documentElement.classList.contains('phone') && AD.splitview.topColumn === 'primary');
      if (inhalt) { await p.click('#side .side-row'); await p.waitForTimeout(700); }
      for (const [t, gross] of [['APD-195/T-13', false], ['APD-195/T-10', true]]) {
        if (gross) { await p.evaluate(() => { document.documentElement.style.fontSize = '53px'; }); await p.waitForTimeout(400); }
        await p.evaluate(() => { (document.scrollingElement || document.body).scrollBy(0, 500); }); await p.waitForTimeout(500);
        k = await karte(); if (da(k)) lage(t, k); else F(t, 'Karte fehlt');
        if (process.env.PRUEF_BILD) await p.screenshot({ path: `${process.env.PRUEF_BILD}/${name} ${gross ? 'große Schrift' : 'Reiselogbuch'}.png` });
      }
      await p.evaluate(() => { document.documentElement.style.fontSize = ''; }); await p.waitForTimeout(400);
      // APD-195/T-6: x – für diese Version nicht wieder, für eine noch neuere schon
      await p.click('.ad-notice.floating .ad-notice-close');
      await ruhig('APD-195/T-6', 'Karte kommt nach dem x für dieselbe Version wieder', 2000);
      appB = N2; await zurueck(); k = await warte(k => da(k) && k.text.includes(N2), 15000);
      if (!da(k)) return void F('APD-195/T-6', 'nach dem x fehlt die Karte für eine noch neuere Version');
      // APD-195/T-7: Neu laden
      const vorher = await p.evaluate(() => { const o = {}; for (const [k, v] of Object.entries(localStorage)) o[k] = v; window.__alteSeite = true; return JSON.stringify(o); });
      await p.click('.ad-notice.floating .ad-notice-buttons button');
      if (await wartet(p, 8000) === null) return void F('APD-195/T-7', 'nach ‚Neu laden‘ erscheint die App nicht');
      const n7 = await p.evaluate(() => { const o = {}; for (const [k, v] of Object.entries(localStorage)) o[k] = v; return [APP_VERSION, JSON.stringify(o)]; });
      if (n7[0] !== N2) F('APD-195/T-7', `nach ‚Neu laden‘ Version ${n7[0]} statt ${N2}`);
      if (n7[1] !== vorher) F('APD-195/T-7', 'nach ‚Neu laden‘ sind die gespeicherten Daten anders');
      await ruhig('APD-195/T-7', 'Karte auch nach dem Neuladen', 1500);
    } catch (e) { if (await speicherWeg(p)) return true; F('Ablauf', `abgebrochen: ${e.message.split('\n')[0]}`);
    } finally { appB = null; altesHtml = false; netz = 'an'; await c.close(); }
  }
  try {
    // Gegenproben U-1 bis U-3 laufen nur hier, in einer Ansicht; S-6 (kein Service Worker) nur unten. nurVersion: allein diesen Teil prüfen
    const gpVersion = gpFall.startsWith('U-');
    if (!gpFall || gpVersion) for (const [name, a] of Object.entries(ansichten).slice(0, gpVersion ? 1 : undefined)) await retryLostStorage(`${name} (Neue Version)`, versuch => neueVersion(name, a, versuch), errors);
    if (nurVersion || gpVersion) return errors;
    await anmeldung();
    await spaeterAbruf();
    await retryLostStorage('Update (APD-142/S-5)', aktualisieren, errors);
    for (const [name, a] of Object.entries(ansichten)) await retryLostStorage(name, async versuch => {
      netz = 'an';
      const vorher = errors.length; let verloren = false;
      const c = await (await browserFor(versuch)).newContext({ ...a, serviceWorkers: 'allow' }), p = await c.newPage();
      try {
        log(name, 'start'); await p.goto(basis); log(name, 'geladen');
        if (vorbereiten) { await vorbereiten(p); await p.reload(); await wartet(p, 3000); }
        const sw = await p.evaluate(async () => {
          await navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' });
          await Promise.race([navigator.serviceWorker.ready, new Promise((_, x) => setTimeout(() => x(new Error('kein Service Worker nach 10 s')), 10000))]);
          return 'ok';
        }).catch(e => e.message);
        if (sw !== 'ok') { E(`${name}: kein Service Worker – ${sw}`); return false; }
        await p.reload(); await wartet(p, 3000);
        if (!(await p.evaluate(() => !!navigator.serviceWorker.controller))) { E(`${name}: Service Worker steuert die App nach dem Neuladen nicht`); return false; }
        if (await speicherWeg(p)) { E(`${name}: nach der Installation ist der Speicher des Service Workers leer`); return false; }
        // APD-142/S-4: genau ein Speicher (CACHE) mit genau stored der Bean
        if (sollS4) { const sp = await speicher(p), k = Object.keys(sp);
          if (sp.fehler || k.length !== 1 || k[0] !== bean.args.cache || JSON.stringify(sp[k[0]]) !== JSON.stringify(sollS4))
            E(`APD-142/S-4 ${name}: nach dem Einrichten im Speicher ${JSON.stringify(sp)} statt genau { ${bean.args.cache}: ${JSON.stringify(sollS4)} }`); }
        if (versuch <= Number(process.env.PRUEF_OFFLINE_VERLUST || 0)) await p.evaluate(async () => { for (const k of await caches.keys()) await caches.delete(k); });   // APD-181: Absturz nachstellen
        for (const [fall, adresse, modus] of [['ohne Netz', basis, 'aus'], ['ohne Netz, andere Adresse (index.html?start=1)', basis + 'index.html?start=1', 'aus'], ['Netz hängt', basis, 'haengt']]) {
          netz = modus; log(name, fall, 'los');
          // Neu öffnen, ohne auf das Netz zu warten; die alte Seite ist markiert und zählt nicht (WebKit lässt sie stehen).
          await p.evaluate(u => { window.__alteSeite = true; location.href = u; }, adresse).catch(() => {});
          const ms = await wartet(p, modus === 'haengt' ? grenze : 6000);
          log(name, fall, ms);
          if (ms === null && await speicherWeg(p)) { verloren = true; netz = 'an'; for (const r of offen) r.destroy?.(); offen.clear(); break; }
          if (ms === null) E(`${name}: ${fall} – die App erscheint nicht${modus === 'haengt' ? ` innerhalb ${grenze / 1000} s` : ''} (weiße Seite)`);
          // APD-6/F-7, APD-6/F-8: beim Start ohne Netz bzw. bei hängendem Netz Meldung und Zeile
          else pruefeAus(name, fall, await bis(p, 2500, h => h.toast === TEXT_AUS && (!h.fuss || h.linie === LINIE)));
          netz = 'an'; for (const r of offen) r.destroy?.(); offen.clear();
        }
        if (!verloren) { await wechsel(name, c, p); await ohneMeldung(name, c, p); if (errors.length > vorher && await speicherWeg(p)) verloren = true; }
      } finally { await c.close(); }
      return verloren;
    }, errors);
  } finally { netz = 'an'; await eigener?.close().catch(() => {}); for (const r of offen) r.destroy?.(); server.closeAllConnections?.(); server.close(); }
  return errors;
}
