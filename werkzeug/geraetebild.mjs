// AppDesign · Bilder für den Nutzer in Gerätegröße (APD-188, seit 5.21.0) – so, wie die App vom Home-Bildschirm auf dem Gerät aussieht:
// in WebKit, in der gemessenen Größe der Seite (ANSICHTEN in tests/pruefe.mjs), darüber die Statusleiste des Geräts, aufgenommen erst nach dem
// Ende jeder Bewegung. Anlass: Ein Bild ohne Statusleiste in 1180 × 820 passte nicht zum iPad des Nutzers (22.12.2026).
//   import { deviceShot } from '../../AppDesign/werkzeug/geraetebild.mjs';
//   await deviceShot(playwright, { url, view: 'iPad quer', theme: 'light', storage: { schluessel: 'wert' }, steps: async p => { await finger(p, '#mainMore', [['warte', 120]]); }, out: 'bild.png' });
// Gibt { width, height, errors } zurück: Größe des Bilds in px und Fehler der Seite. Aufrufer legt die Datei ab, wo der Nutzer sie öffnen kann.
// Der Bildschirm: iPad 1194 × 834 (Statusleiste 32 px), iPhone 402 × 874 (hoch 62 px, quer keine) – aus den Messdateien des Nutzers.
import { ANSICHTEN, ANIMATION_ACTIVE, navFertig, warteBis } from '../tests/pruefe.mjs';

export const STATUS_BAR = { 'iPad quer': 32, 'iPad hoch': 32, 'iPhone hoch': 62, 'iPhone quer': 0 };
const SCALE = { iPad: 2, iPhone: 3 };
const STILL = `!(${ANIMATION_ACTIVE}) && !document.querySelector('.highlighted, .highlight-fade, .zu-geist')`;

const barHtml = (phone, dark, bg) => `<div style="height:100%;box-sizing:border-box;display:flex;align-items:center;justify-content:space-between;padding:${phone ? '14px 32px 0' : '0 22px'};background:${bg};color:${dark ? '#fff' : '#000'};font:600 ${phone ? 17 : 13}px -apple-system,system-ui,sans-serif">
<span>9:41</span><span style="display:flex;align-items:center;gap:5px">${phone ? '' : '100 %'}<i style="display:block;width:25px;height:12px;border:1.5px solid currentColor;border-radius:4px;padding:1.5px;box-sizing:border-box"><b style="display:block;height:100%;background:currentColor;border-radius:1.5px"></b></i></span></div>`;

export async function deviceShot(pw, { url, view = 'iPad quer', theme = 'light', storage = {}, steps = null, out, browser = 'webkit' }) {
  const a = ANSICHTEN[view]; if (!a) throw new Error(`Ansicht ‚${view}‘ gibt es nicht (${Object.keys(ANSICHTEN).join(', ')})`);
  const phone = view.startsWith('iPhone'), bar = STATUS_BAR[view], { width, height } = a.viewport, errors = [];
  const b = await pw[browser].launch();
  try {
    const c = await b.newContext({ viewport: { width, height }, deviceScaleFactor: SCALE[phone ? 'iPhone' : 'iPad'], hasTouch: true, colorScheme: theme, ...(browser === 'chromium' && phone ? { isMobile: true } : {}) });
    const p = await c.newPage(); p.on('pageerror', e => errors.push(String(e.message || e)));
    await p.goto(url); await p.evaluate(s => { for (const [k, v] of Object.entries(s)) localStorage.setItem(k, v); }, storage); await p.reload();
    await navFertig(p); if (steps) await steps(p);
    // erst nach dem Ende der Bewegung; hängt eine Bewegung, gibt es kein Bild statt eines falschen
    await navFertig(p); const m = await warteBis(p, STILL, { was: 'Ende der Bewegung', max: 5000 }); if (m) throw new Error(`${view}: ${m} – kein Bild`);
    await p.waitForTimeout(150);
    const shot = await p.screenshot({ animations: 'allow' });
    // Farbe hinter der Statusleiste: der Hintergrund der Seite (theme-color gilt nur hell)
    const bg = await p.evaluate(() => [document.body, document.documentElement].map(e => getComputedStyle(e).backgroundColor).find(c => !/^rgba\(.*, 0\)$|^transparent$/.test(c)) || 'transparent');
    const q = await c.newPage(); await q.setViewportSize({ width, height: height + bar });
    await q.setContent(`<body style="margin:0"><div style="height:${bar}px;overflow:hidden">${bar ? barHtml(phone, theme === 'dark', bg) : ''}</div><img style="display:block;width:${width}px;height:${height}px" src="data:image/png;base64,${shot.toString('base64')}"></body>`);
    // decode() und zwei Bildwechsel: ‚complete‘ allein genügt in WebKit nicht, große Bilder waren noch nicht gezeichnet (weiße Fläche)
    await q.evaluate(async () => { await document.querySelector('img').decode(); await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); });
    // leere Seite (eine einzige Farbe) ist ein Fehler, kein Bild
    const plain = await q.evaluate(() => { const i = document.querySelector('img'), c = document.createElement('canvas'), n = 60; c.width = c.height = n; const g = c.getContext('2d'); g.drawImage(i, 0, 0, n, n);
      const d = g.getImageData(0, 0, n, n).data; for (let k = 4; k < d.length; k += 4) if (Math.abs(d[k] - d[0]) + Math.abs(d[k + 1] - d[1]) + Math.abs(d[k + 2] - d[2]) > 12) return false; return true; });
    if (plain) throw new Error(`${view}: die Seite ist leer – kein Bild`);
    await q.screenshot({ path: out });
    return { width, height: height + bar, errors };
  } finally { await b.close(); }
}
