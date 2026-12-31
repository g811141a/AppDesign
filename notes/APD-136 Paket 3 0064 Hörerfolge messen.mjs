// APD-136 Paket 3 (Sitzung AppDesign 0064): Reihenfolge aller Hörer an window und document beim Laden des Reiselogbuchs, je Ereignis und Phase.
// Aufruf: node "arbeit/APD-136 Paket 3 0064 Hörerfolge messen.mjs" [Ordner mit AppDesign und ReiseLogBuch] – vor und nach dem Umzug vergleichen:
// diff <(cut -d'|' -f1 alt.txt) <(cut -d'|' -f1 neu.txt) muss leer sein. Der Text hinter | ist der Anfang der Funktion.
import { createRequire } from 'node:module';
const D = process.argv[2] || '/home/user', pw = createRequire('/home/user/ReiseLogBuch/tests/')('playwright');
const b = await pw[process.env.PRUEF_BROWSER || 'chromium'].launch(), p = await b.newPage();
await p.addInitScript(() => { window.__h = []; const o = EventTarget.prototype.addEventListener; EventTarget.prototype.addEventListener = function (t, f, opt) {
  if (this === window || this === document) __h.push(`${t} ${this === window ? 'window' : 'document'} ${(opt === true || opt?.capture) ? 'capture' : 'bubble'} | ${String(f).replace(/\s+/g, ' ').slice(0, 90)}`); return o.call(this, t, f, opt); }; });
await p.goto(`file://${D}/ReiseLogBuch/index.html`); await p.waitForTimeout(300);
const l = await p.evaluate(() => __h); await b.close();
for (const t of [...new Set(l.map(x => x.split(' ')[0]))].sort()) l.filter(x => x.startsWith(t + ' ')).forEach((x, i) => console.log(String(i + 1).padStart(2), x));
