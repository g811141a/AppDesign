ad='/home/user/AppDesign/fassung/5.19.1/'
js=open(ad+'ui.js').read(); css=open(ad+'design.css').read()
def eins(a,b):
    global js
    assert js.count(a)==1,(js.count(a),a[:60]); js=js.replace(a,b)
V="(fxFeld?.dataset.v || '1')"
eins("fxBtn.addEventListener('touchstart', e => { fxFinger = null; if (e.touches.length !== 1) return;","fxBtn.addEventListener('touchstart', e => { fxFinger = null; if ("+V+" !== '1') return; if (e.touches.length !== 1) return;")
eins("fxBtn.addEventListener('click', e => { e.preventDefault(); fxTun(); });","""let fxLos = null;
  fxBtn.addEventListener('pointerdown', e => { fxLos = { x: e.clientX, y: e.clientY }; });
  fxBtn.addEventListener('pointerup', e => { const s = fxLos; fxLos = null; if ("""+V+""" === '3' && s && Math.hypot(e.clientX - s.x, e.clientY - s.y) <= 10) { fxBtn.dataset.los = performance.now(); fxTun(); } });
  fxBtn.addEventListener('click', e => { e.preventDefault(); if ("""+V+""" === '3' && performance.now() - (fxBtn.dataset.los || -1e9) < 700) return; fxTun(); });""")
import re
js=re.sub(r'</(script)',r'<\\/\1',js,flags=re.I).replace('<!--','<\\!--')
assert '</script' not in js.lower() and '</style' not in css.lower()
open('index.html','w').write('''<!DOCTYPE html>
<html lang="de"><head><meta charset="utf-8"><title>Testseite für das ⓧ</title>
<meta name="claude:search" content="Testseite mit drei Textfeldern, deren Löschen-Zeichen (ⓧ) am Finger auf drei Arten auslöst. Man tippt je Feld mehrmals auf das ⓧ und den Pfeil, die Seite zählt, ob jeder Tipper sofort wirkt, und zeigt ein Ergebnis zum Kopieren.">
<meta name="viewport" content="width=device-width, initial-scale=1">
<style>'''+css+'''</style>
<style>
html,body{height:auto!important;overflow:auto!important;position:static!important}
#app{position:static!important;height:auto!important;overflow:visible!important;padding:0!important;margin:0!important}
#test{max-width:620px;margin:0 auto;padding:24px 16px 340px}
#test h1{font-size:28px;line-height:1.15;margin:0 0 8px}
#test p{margin:0 0 16px;line-height:1.45}
.test{margin:0 0 24px}.test label{display:block;font-weight:600;margin-bottom:6px}
.test .stand{margin:6px 0 0;font-size:15px;min-height:1.4em}
#bericht{width:100%;font-size:13px;min-height:120px;white-space:pre-wrap;overflow-wrap:anywhere;user-select:text;-webkit-user-select:text;margin:16px 0 0;font-family:inherit}
#kopieren{min-height:44px;padding:0 20px}
</style></head><body><aside id="side" hidden></aside><main id="app"><div id="test">
<h1>Testseite für das ⓧ</h1>
<p>In jedem der drei Felder: ins Feld tippen, dann sechsmal kurz auf das Zeichen rechts im Feld (abwechselnd ⓧ und Pfeil), jeweils mit etwa einer Sekunde Abstand. Danach ‚Ergebnis kopieren‘ und in den Chat einfügen.</p>
<div class="test"><label for="f1">Feld 1</label><input type="text" id="f1" data-v="1" value="Testtext 1" autocomplete="off"><p class="stand" id="s1">Noch kein Tipper</p></div>
<div class="test"><label for="f2">Feld 2</label><input type="text" id="f2" data-v="2" value="Testtext 2" autocomplete="off"><p class="stand" id="s2">Noch kein Tipper</p></div>
<div class="test"><label for="f3">Feld 3</label><input type="text" id="f3" data-v="3" value="Testtext 3" autocomplete="off"><p class="stand" id="s3">Noch kein Tipper</p></div>
<button class="btn" id="kopieren" type="button">Ergebnis kopieren</button>
<div id="bericht" aria-live="polite"></div>
</div></main>
<div class="fab" id="fab" hidden><button type="button" id="toTop" aria-label="Nach oben"></button><button type="button" id="toEnd" aria-label="Ans Ende"></button></div><dialog id="dlg"></dialog><dialog id="msg"></dialog>
<script>'''+js+'''</script>
<script>
{
  const $ = i => document.getElementById(i), los = performance.now(), jetzt = () => Math.round(performance.now() - los);
  const tipper = []; let lauf = null;
  const amX = e => e.target.closest?.('.ad-field-clear');
  const ende = grund => { const t = lauf; if (!t) return; lauf = null; clearTimeout(t.uhr);
    t.gut = t.wirkt !== null && t.wirkt < 700 && !(grund === 'neu' && jetzt() - t.t - t.wirkt < 30);
    t.gross = !!document.querySelector('.ad-field-clear.highlighted'); zeig(); };
  const zeig = () => { for (const n of ['1', '2', '3']) { const a = tipper.filter(t => t.feld === n && 'gut' in t); if (a.length) $('s' + n).textContent = `${a.length} Tipper: ${a.filter(t => t.gut).length} haben sofort gewirkt, ${a.filter(t => !t.gut).length} nicht`; }
    $('bericht').textContent = text(); };
  const text = () => ['1', '2', '3'].map(n => { const a = tipper.filter(t => t.feld === n && 'gut' in t); return `Feld ${n}: ${a.filter(t => t.gut).length} von ${a.length} sofort\\n` + a.map(t => `  ${t.t} ${t.gut ? 'ok' : 'NICHT'}${t.gross ? ' GROSS' : ''} ${t.art} | ${t.e.join(' ')}`).join('\\n'); }).join('\\n') + `\\n${innerWidth}×${innerHeight} · ${navigator.userAgent}`;
  for (const typ of ['touchstart', 'pointerdown', 'pointerup', 'pointercancel', 'touchend', 'touchcancel', 'click']) addEventListener(typ, e => {
    const x = amX(e);
    if (typ === 'pointerdown') { ende('neu'); if (x) { const f = document.activeElement; lauf = { t: jetzt(), feld: f?.dataset?.v || '?', art: x.classList.contains('undo') ? 'Pfeil' : 'x', wirkt: null, e: [] }; lauf.uhr = setTimeout(() => ende('uhr'), 900); tipper.push(lauf); } }
    const t = lauf || tipper.at(-1); if (t && (x || t === lauf)) { t.e.push(`${typ.replace('pointer', 'p-').replace('touch', 't-')}+${jetzt() - t.t}`); if (!lauf) zeig(); }
  }, true);
  addEventListener('input', () => { const t = lauf || tipper.at(-1); if (!t) return; const d = jetzt() - t.t; if (lauf && t.wirkt === null) t.wirkt = d; t.e.push('wirkt+' + d); if (!lauf) zeig(); }, true);
  $('kopieren').addEventListener('click', async () => { const b = $('kopieren'); try { await navigator.clipboard.writeText(text()); b.textContent = 'Kopiert'; } catch { b.textContent = 'Bitte den Text unten markieren'; } setTimeout(() => { b.textContent = 'Ergebnis kopieren'; }, 2500); });
}
</script></body></html>''')
