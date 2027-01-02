# Testfassung 2 für P-154/5: Seite a = 5.19.1 unverändert (nur Beispieldaten und Zurück-Link), b bis d = je eine Lösung, ohne Mitschrift
import re, html
ad='/home/user/AppDesign/fassung/5.19.1/'; app='/home/user/ReiseLogBuch/index.html'
JS=open(ad+'ui.js').read(); css=open(ad+'design.css').read(); H=open(app).read()
def eins(s,a,b):
    assert s.count(a)==1,(s.count(a),a[:80]); return s.replace(a,b)
i=JS.index("  let fxFinger = null;\n"); klick="  fxBtn.addEventListener('click', e => { e.preventDefault(); fxTun(); });\n"; j=JS.index(klick,i)+len(klick)
block=JS[i:j]; assert block.count('addEventListener')==4, block
nur={'a':block,'b':klick,
 'c':"""  let fxLos = null, fxSchon = -1e9;
  fxBtn.addEventListener('pointerdown', e => { fxLos = { x: e.clientX, y: e.clientY }; });
  fxBtn.addEventListener('pointerup', e => { const s = fxLos; fxLos = null; if (s && Math.hypot(e.clientX - s.x, e.clientY - s.y) <= 10) { fxSchon = performance.now(); fxTun(); } });
  fxBtn.addEventListener('click', e => { e.preventDefault(); if (performance.now() - fxSchon > 1500) fxTun(); });
""",
 'd':"""  let fxSchon = -1e9;
  fxBtn.addEventListener('pointerdown', () => { fxSchon = performance.now(); fxTun(); });
  fxBtn.addEventListener('click', e => { e.preventDefault(); if (performance.now() - fxSchon > 1500) fxTun(); });
"""}
vor=r'''<script>
// Eigener Speicher nur in der Seite, kein Service Worker – greift nie auf die Daten der echten App zu
{ const W = ['Anreise mit dem Bus', 'Wanderung am See', 'Stadtrundgang', 'Museum und Markt', 'Weiterfahrt', 'Ruhetag'], tage = {};
  for (let i = 0; i < 80; i++) { const d = new Date(Date.UTC(2026, 3, 1 + i)).toISOString().slice(0, 10); tage[d] = { program: W[i % 6] + '\n' + W[(i + 2) % 6], quarter: 'Beispielhotel ' + (i % 9 + 1), price: 80 + i, km: 10 * i }; }
  const reise = (id, title, n) => ({ id, title, participants: 'Beispiel', start: '2026-04-01', end: '2026-06-19', transport: ['flug'], quarterColumn: true, kmColumn: true, priceOn: true, kosten: 4850, fazit: 'Beispiel', days: n ? tage : {} });
  const reisen = [reise('v1', 'Test', 1)]; for (let i = 1; i <= 24; i++) reisen.push({ ...reise('b' + i, 'Beispielreise ' + i, 0), start: (2000 + i) + '-05-01', end: (2000 + i) + '-05-08' });
  const m = new Map([['reiselogbuch.v1', JSON.stringify({ settings: { lastBackup: Date.now(), lastTrip: 'v1' }, trips: reisen })]]);
  const speicher = { getItem: k => m.has(k) ? m.get(k) : null, setItem: (k, v) => { m.set(k, String(v)); }, removeItem: k => { m.delete(k); }, clear: () => m.clear(), key: i => [...m.keys()][i] ?? null, get length() { return m.size; } };
  for (const n of ['localStorage', 'sessionStorage']) Object.defineProperty(window, n, { configurable: true, value: speicher });
  delete Navigator.prototype.serviceWorker;
  if (window.localStorage !== speicher || 'serviceWorker' in navigator) throw new Error('Nicht abgeschottet'); }
</script>
'''
for k,neu in nur.items():
    js=JS[:i]+neu+JS[j:]
    if k=='a': assert js==JS
    js=re.sub(r'</(script)',r'<\\/\1',js,flags=re.I).replace('<!--','<\\!--')
    h=eins(H,'<link rel="stylesheet" href="../AppDesign/fassung/5.19.1/design.css">','<style>'+css+'</style>')
    h=re.sub(r'<link rel="(manifest|apple-touch-icon)"[^>]*>\n','',h)
    h=re.sub(r'<title>[^<]*</title>',f'<title>Test {k.upper()}</title>\n<meta name="robots" content="noindex">',h,count=1)
    h=eins(h,'<script src="../AppDesign/fassung/5.19.1/ui.js"></script>',vor+'<script>'+js+'</script>')
    link=f'<a href="index.html" style="position:fixed;right:12px;bottom:max(12px,env(safe-area-inset-bottom));z-index:9;padding:12px 16px;border-radius:22px;background:#087f3f;color:#fff;font:600 15px system-ui;text-decoration:none">Seite {k.upper()} – zur Auswahl</a>\n'
    n=h.rindex('</body>'); h=h[:n]+link+h[n:]
    open(f'out/{k}.html','w').write(h)
open('out/index.html','w').write('''<!DOCTYPE html>
<html lang="de"><head><meta charset="utf-8"><title>Test ⓧ</title><meta name="robots" content="noindex">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="Test ⓧ">
<style>:root{color-scheme:light dark}body{font:17px/1.45 system-ui;max-width:560px;margin:0 auto;padding:max(24px,env(safe-area-inset-top)) 16px 40px}h1{font-size:28px;margin:0 0 8px}
a{display:block;margin:12px 0;padding:14px 16px;border-radius:14px;background:#0a62d0;color:#fff;font-weight:600;text-decoration:none}</style></head><body>
<h1>Test ⓧ, Fassung 2</h1><p>Auf jeder Seite: ‚Test‘ öffnen, ganz nach unten, ins Feld Gesamtausgaben tippen, dann sechsmal kurz auf das Zeichen rechts. Bleibt es groß stehen?</p>
<a href="a.html">Seite A</a><a href="b.html">Seite B</a><a href="c.html">Seite C</a><a href="d.html">Seite D</a></body></html>
''')
