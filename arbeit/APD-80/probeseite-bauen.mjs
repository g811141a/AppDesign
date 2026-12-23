// APD-80: baut ‚Probeseite Kontrast dunkel.html‘ – die App (3.81.0, Fassung 5.24.0) in einer Datei, ohne Netz, mit erfundener Reise und Umschalter der Varianten.
// Der Speicher ist nur nachgebildet (musterSpeicher): localStorage wird nie angefasst, die echten Reiselogbücher auf demselben Gerät bleiben unberührt.
import { readFileSync, writeFileSync } from 'node:fs';
import { VARIANTEN, css } from './varianten.mjs';
import { reise, weitere } from './szenen.mjs';
const R = new URL('../../../ReiseLogBuch/index.html', import.meta.url), F = new URL('../../fassung/5.24.0/', import.meta.url);
const genau = (s, a, b) => { if (!s.includes(a)) throw new Error('Stelle fehlt: ' + a); return s.split(a).join(b); };
const design = readFileSync(new URL('design.css', F), 'utf8');
let ui = genau(genau(readFileSync(new URL('ui.js', F), 'utf8'), 'localStorage', 'musterSpeicher'), "serviceWorker = 'sw.js'", "serviceWorker = ''");
// In einer abgeschotteten Vorschau (sandbox ohne gleichen Ursprung) wirft schon das Lesen von navigator.serviceWorker – die Probeseite braucht ihn nicht
ui = genau(genau(ui, "'serviceWorker' in navigator", 'false'), 'navigator.serviceWorker', '(undefined)');
// ganze Kommentarzeilen am Zeilenanfang weglassen (kleinere Datei, keine umbrochenen Verweise)
ui = ui.replace(/^\/\/.*\n/gm, '');
let html = readFileSync(R, 'utf8');
if (/localStorage|sessionStorage|indexedDB/.test(html + ui)) throw new Error('Speicherzugriff übrig');
// alle Blöcke ‚Kontrast erhöhen‘ aus design.css, damit der Schalter der Probeseite sie auch ohne die Einstellung des Geräts zeigen kann
const mehr = []; for (let i = 0; (i = design.indexOf('@media (prefers-contrast: more)', i)) >= 0;) { const a = design.indexOf('{', i); let n = 1, e = a + 1; while (n) { n += design[e] === '{' ? 1 : design[e] === '}' ? -1 : 0; e++; } mehr.push(design.slice(a + 1, e - 1)); i = e; }
const auf = s => s.replace(/@media \(prefers-contrast: more\) \{([\s\S]*)\}\s*$/, '$1');   // Block der Variante ebenso offen
const V = Object.fromEntries(Object.entries(VARIANTEN).map(([id, x]) => [id, { name: x.name, kurz: x.kurz, css: css(id), mehr: mehr.join('\n') + (id === 'heute' ? '' : '\n' + auf(css(id))) }]));
const kante = ':root.ad-appearance-dark { --shadow-line: 0 0 0 .5px rgba(255,255,255,.27); }';
const daten = JSON.stringify({ settings: { appearance: 'dark', lastBackup: 4e12, lastTrip: 'a' }, trips: [reise, ...weitere] });
const kopf = `<script>const musterSpeicher = (() => { const m = new Map([['reiselogbuch.v1', ${JSON.stringify(daten)}]]); return { getItem: k => m.has(k) ? m.get(k) : null, setItem: (k, v) => { m.set(k, String(v)); }, removeItem: k => { m.delete(k); } }; })();
addEventListener('message', e => { if (e.source !== parent || typeof e.data?.apd80 !== 'string') return; let s = document.getElementById('apd80'); if (!s) { s = document.createElement('style'); s.id = 'apd80'; document.head.append(s); } s.textContent = e.data.apd80; });
addEventListener('click', e => { if (e.target.closest?.('a[href^="http"]')) e.preventDefault(); }, true);</script>`;
html = genau(html, '<link rel="manifest" href="manifest.json">\n', ''); html = genau(html, '<link rel="apple-touch-icon" href="icon-180.png">\n', '');
html = genau(html, '<link rel="stylesheet" href="../AppDesign/fassung/5.24.0/design.css">', `<style>${design}</style>`);
html = genau(html, '<script src="../AppDesign/fassung/5.24.0/ui.js"></script>', `${kopf}\n<script>${genau(ui, '</script', '<\\/script').replace(/^$/, '')}</script>`);
const js = x => JSON.stringify(x).replace(/</g, '\\u003c').replace(/\u2028|\u2029/g, '');
writeFileSync(new URL('Probeseite Kontrast dunkel.html', import.meta.url), `<!doctype html>
<html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; img-src data: blob:; frame-src 'self' blob: data:">
<meta name="theme-color" content="#000000"><title>Probeseite Kontrast dunkel</title>
<style>
html, body { margin: 0; height: 100%; background: #000; color: #fff; font: 15px/1.3 -apple-system, BlinkMacSystemFont, sans-serif; -webkit-text-size-adjust: 100%; overflow: hidden; color-scheme: dark; }
body { display: flex; flex-direction: column; height: 100dvh; box-sizing: border-box; padding: env(safe-area-inset-top) env(safe-area-inset-right) 0 env(safe-area-inset-left); }
.leiste { flex: none; background: #0b2a4a; padding: 6px 10px; display: flex; flex-wrap: wrap; gap: 6px 10px; align-items: center; }
.gruppe { display: flex; gap: 6px; }
button { min-width: 46px; min-height: 44px; padding: 0 12px; border: 1px solid #6f9ccc; border-radius: 12px; background: transparent; color: #fff; font: inherit; touch-action: manipulation; }
button[aria-pressed=true] { background: #fff; color: #0b2a4a; font-weight: 600; }
button:focus-visible { outline: 2px solid #fff; outline-offset: 2px; }
#text { flex: 1 1 200px; margin: 0; }
@media (max-width: 500px) { button { padding: 0 9px; min-width: 44px; } .leiste { padding: 6px 8px; } }
/* iPhone quer: alles in einer Zeile, die Erklärung entfällt (sie wird weiter vorgelesen) */
@media (max-height: 500px) { .leiste { flex-wrap: nowrap; padding: 3px 8px; } button { padding: 0 10px; white-space: nowrap; } #text { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); } }
 iframe { flex: 1; width: 100%; min-height: 0; border: 0; background: #000; }
</style></head><body>
<div class="leiste"><div class="gruppe" id="wahl" role="group" aria-label="Variante"></div>
<div class="gruppe"><button id="kante" aria-pressed="false">Hellere Kante</button><button id="mehr" aria-pressed="false">Kontrast erhöhen</button></div>
<p id="text" aria-live="polite"></p></div>
<iframe id="app" title="Reiselogbuch mit erfundener Reise"></iframe>
<script>
const V = ${js(V)}, KANTE = ${js(kante)}, APP = ${js(html)};
const $ = id => document.getElementById(id), an = e => e.getAttribute('aria-pressed') === 'true'; let wahl = 'd';
function zeige() {
  for (const b of $('wahl').children) b.setAttribute('aria-pressed', b.dataset.v === wahl);
  const eigen = ['a', 'd', 'd2'].includes(wahl); $('kante').disabled = eigen; $('kante').style.opacity = eigen ? .45 : 1;
  $('text').textContent = V[wahl].name + ': ' + V[wahl].kurz + (eigen ? '' : an($('kante')) ? ', dazu hellere Kante' : '');
  $('app').contentWindow.postMessage({ apd80: V[wahl].css + (!eigen && an($('kante')) ? KANTE : '') + (an($('mehr')) ? V[wahl].mehr : '') }, '*');
}
for (const v of Object.keys(V)) { const b = document.createElement('button'); b.dataset.v = v; b.textContent = v === 'heute' ? 'Heute' : v.toUpperCase(); b.onclick = () => { wahl = v; zeige(); }; $('wahl').append(b); }
for (const id of ['kante', 'mehr']) $(id).onclick = () => { $(id).setAttribute('aria-pressed', !an($(id))); zeige(); };
$('app').onload = zeige; $('app').srcdoc = APP; zeige();
</script></body></html>
`);
