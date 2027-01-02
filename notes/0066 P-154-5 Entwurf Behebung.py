import re
exec(open('/tmp/claude-0/s/157703228943/scratchpad/testapp2/bau.py').read().split("nur={")[0])
quelle=open('/tmp/claude-0/s/157703228943/scratchpad/testapp2/bau.py').read(); vor=quelle.split("vor=r'''")[1].split("'''")[0]
neu="""  // Antippen: wirkt beim Loslassen (click) wie jede Schaltfläche; meldet Safari das Loslassen nicht, spätestens 300 ms nach dem Aufsetzen
  let fxTipp = null, fxSchon = -1e9;
  const fxEnde = () => { if (fxTipp) clearTimeout(fxTipp.uhr); fxTipp = null; };
  const fxWirkt = () => { fxEnde(); fxSchon = performance.now(); highlight.clear(); fxTun(); };
  fxBtn.addEventListener('pointerdown', e => { fxEnde(); if (e.pointerType !== 'touch') return; fxTipp = { x: e.clientX, y: e.clientY, uhr: setTimeout(fxWirkt, 300) }; });
  fxBtn.addEventListener('pointermove', e => { if (fxTipp && Math.hypot(e.clientX - fxTipp.x, e.clientY - fxTipp.y) > 10) fxEnde(); });
  fxBtn.addEventListener('pointercancel', fxEnde);
  fxBtn.addEventListener('pointerup', e => { if (e.pointerType !== 'touch') return; if (!fxTipp) { fxSchon = performance.now(); return; } const weit = Math.hypot(e.clientX - fxTipp.x, e.clientY - fxTipp.y) > 10; if (weit) fxEnde(); else fxWirkt(); });
  fxBtn.addEventListener('click', e => { e.preventDefault(); if (performance.now() - fxSchon > 400) fxTun(); });
"""
for k,b in {'alt':block,'neu':neu}.items():
    js=JS[:i]+b+JS[j:]; js=re.sub(r'</(script)',r'<\\/\1',js,flags=re.I).replace('<!--','<\\!--')
    h=eins(H,'<link rel="stylesheet" href="../AppDesign/fassung/5.19.1/design.css">','<style>'+css+'</style>'); h=re.sub(r'<link rel="(manifest|apple-touch-icon)"[^>]*>\n','',h)
    h=eins(h,'<script src="../AppDesign/fassung/5.19.1/ui.js"></script>',vor+'<script>'+js+'</script>'); open(k+'.html','w').write(h)
