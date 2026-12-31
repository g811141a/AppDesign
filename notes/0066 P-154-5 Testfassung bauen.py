import re
ad='/home/user/AppDesign/fassung/5.19.1/'; app='/home/user/ReiseLogBuch/index.html'
js=open(ad+'ui.js').read(); css=open(ad+'design.css').read(); h=open(app).read()
def eins(s,a,b):
    assert s.count(a)==1,(s.count(a),a[:80]); return s.replace(a,b)
V="window.__variante()"
js=eins(js,"fxBtn.addEventListener('touchstart', e => { fxFinger = null; if (e.touches.length !== 1) return;","fxBtn.addEventListener('touchstart', e => { fxFinger = null; if ("+V+" !== '1') return; if (e.touches.length !== 1) return;")
js=eins(js,"fxBtn.addEventListener('click', e => { e.preventDefault(); fxTun(); });","""let fxLos = null, fxSchon = -1e9;
  fxBtn.addEventListener('pointerdown', e => { fxLos = { x: e.clientX, y: e.clientY }; if ("""+V+""" === '4') { fxSchon = performance.now(); fxTun(); } });
  fxBtn.addEventListener('pointerup', e => { const s = fxLos; fxLos = null; if ("""+V+""" === '3' && s && Math.hypot(e.clientX - s.x, e.clientY - s.y) <= 10) { fxSchon = performance.now(); fxTun(); } });
  fxBtn.addEventListener('click', e => { e.preventDefault(); if ('34'.includes("""+V+""") && performance.now() - fxSchon < 1500) return; fxTun(); });""")
js=re.sub(r'</(script)',r'<\\/\1',js,flags=re.I).replace('<!--','<\\!--')
assert '</style' not in css.lower()
h=eins(h,'<link rel="stylesheet" href="../AppDesign/fassung/5.19.1/design.css">','<style>'+css+'</style>')
h=re.sub(r'<link rel="(manifest|apple-touch-icon)"[^>]*>\n','',h)
h=re.sub(r'<title>[^<]*</title>','<title>Test ⓧ</title>\n<meta name="robots" content="noindex">',h,count=1)
h=eins(h,'<meta name="apple-mobile-web-app-title" content="Reiselogbuch">','<meta name="apple-mobile-web-app-title" content="Test ⓧ">')
vor=r'''<script>
// Testfassung für P-154/5: eigener Speicher nur in der Seite, kein Service Worker – greift nie auf die Daten der echten App zu
{ const tage = {}; for (let i = 1; i <= 14; i++) tage['2026-06-' + String(i).padStart(2, '0')] = { program: 'Beispieltag ' + i };
  const reise = n => ({ id: 'v' + n, title: 'Test ' + n, participants: 'Beispiel', start: '2026-06-01', end: '2026-06-14', transport: ['flug'], kosten: 4850, fazit: 'Beispiel', days: tage });
  const m = new Map([['reiselogbuch.v1', JSON.stringify({ settings: { lastBackup: Date.now(), lastTrip: 'v1' }, trips: [1, 2, 3, 4].map(reise) })]]);
  const speicher = { getItem: k => m.has(k) ? m.get(k) : null, setItem: (k, v) => { m.set(k, String(v)); }, removeItem: k => { m.delete(k); }, clear: () => m.clear(), key: i => [...m.keys()][i] ?? null, get length() { return m.size; } };
  Object.defineProperty(window, 'localStorage', { configurable: true, value: speicher }); Object.defineProperty(window, 'sessionStorage', { configurable: true, value: speicher });
  delete Navigator.prototype.serviceWorker; if ('serviceWorker' in navigator) throw new Error('Service Worker noch da');
  if (window.localStorage !== speicher) throw new Error('Speicher nicht ersetzt');
  window.__variante = () => { try { return String(aktuelleReise() || '1'); } catch { return '1'; } }; }
</script>
'''
h=eins(h,'<script src="../AppDesign/fassung/5.19.1/ui.js"></script>',vor+'<script>'+js+'</script>')
nach=r'''<script>
const aktuelleReise = () => (document.querySelector('.ad-navigationbar-title')?.textContent.match(/Test (\d)/) || [])[1];
{
  const start = performance.now(), jetzt = () => Math.round(performance.now() - start), tipper = []; let lauf = null;
  const knopf = document.createElement('button'); knopf.type = 'button'; knopf.id = 'testKopieren'; knopf.textContent = 'Ergebnis kopieren';
  knopf.style.cssText = 'position:fixed;right:12px;bottom:max(12px,env(safe-area-inset-bottom));z-index:9;min-height:44px;padding:0 16px;border-radius:22px;background:#0a5;color:#fff;border:0;font:600 15px system-ui';
  document.body.append(knopf);
  const ende = grund => { const t = lauf; if (!t) return; lauf = null; clearTimeout(t.uhr); t.gut = t.wirkt !== null && t.wirkt < 700 && !(grund === 'neu' && jetzt() - t.t - t.wirkt < 30); t.gross = !!document.querySelector('.ad-field-clear.highlighted'); };
  const text = () => ['1', '2', '3', '4'].map(n => { const a = tipper.filter(t => t.v === n && 'gut' in t); return `Test ${n}: ${a.filter(t => t.gut).length} von ${a.length} sofort, groß ${a.filter(t => t.gross).length}\n` + a.map(t => `  ${t.t} ${t.feld} ${t.gut ? 'ok' : 'NICHT'}${t.gross ? ' GROSS' : ''} ${t.art} | ${t.e.join(' ')}`).join('\n'); }).join('\n') + `\n${innerWidth}×${innerHeight} · ${navigator.standalone ? 'Home-Bildschirm' : 'Browser'} · ${navigator.userAgent}`;
  window.__testText = () => { ende('text'); return text(); };
  for (const typ of ['touchstart', 'pointerdown', 'pointerup', 'pointercancel', 'touchend', 'touchcancel', 'click']) window.addEventListener(typ, e => {
    const x = e.target.closest?.('.ad-field-clear');
    if (typ === 'pointerdown') { ende('neu'); if (x) { lauf = { t: jetzt(), v: window.__variante(), feld: document.activeElement?.id || '?', art: x.classList.contains('undo') ? 'Pfeil' : 'x', wirkt: null, e: [] }; lauf.uhr = setTimeout(() => ende('uhr'), 900); tipper.push(lauf); } }
    const t = lauf || tipper.at(-1); if (t && x) t.e.push(`${typ.replace('pointer', 'p-').replace('touch', 't-')}+${jetzt() - t.t}`);
  }, true);
  window.addEventListener('input', () => { const t = lauf || tipper.at(-1); if (!t) return; const d = jetzt() - t.t; if (lauf && t.wirkt === null) t.wirkt = d; t.e.push('wirkt+' + d); }, true);
  knopf.addEventListener('click', async () => { const s = window.__testText(); let ok = false; try { await navigator.clipboard.writeText(s); ok = true; } catch {}
    if (!ok) { const f = document.createElement('textarea'); f.value = s; f.style.cssText = 'position:fixed;inset:20% 8%;z-index:10;background:#fff;color:#000'; document.body.append(f); f.focus(); f.select(); }
    knopf.textContent = ok ? 'Kopiert' : 'Text markieren und kopieren'; setTimeout(() => { knopf.textContent = 'Ergebnis kopieren'; }, 2500); });
}
</script>
</body>'''
i=h.rindex('</body>'); h=h[:i]+nach+h[i+7:]
open('index.html','w').write(h); print(len(h))
