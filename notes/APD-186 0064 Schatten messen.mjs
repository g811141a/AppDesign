// Aufnahmen zu APD-186 (Sitzung 0064): Wischaktionen heute, A und B in der echten App; Pfade der Wegwerfkopie (S, APP) vor dem Aufruf anpassen
import { createRequire } from 'node:module'; const pw=createRequire('/home/user/ReiseLogBuch/tests/')('playwright'); const S='/tmp/claude-0/s/278587903044/scratchpad';
const APP=`file://${S}/voll9/ReiseLogBuch/index.html`, T=(id,title,j)=>({id,title,participants:'G',start:`${j}-05-03`,end:`${j}-05-17`,transport:['pkw'],days:{}});
const tok=(x,dark)=>{ const g=(c)=>`${x?1:0}px 2px 2px ${dark?'rgba(0,0,0,.5)':'rgba(0,0,0,.10)'}, ${x}px 9px 16px -7px ${c}`; const h=dark?'0 0 0 .5px rgba(255,255,255,.14), ':'0 0 0 .5px rgba(0,0,0,.10), ';
  const n=h+g(dark?'rgba(0,0,0,.85)':'rgba(0,0,0,.30)');
  return `:root,:root.ad-appearance-dark{--float:${n}!important;--table-shadow:${n}!important;--glow-accent:${g('rgba(0,122,255,.60)')}!important;--glow-danger:${g('rgba(215,0,21,.60)')}!important}
  #side .side-row.current{box-shadow:none!important} .ad-swipeactions-actions{overflow:visible!important;clip-path:inset(-24px)}
  button.ad-swipeactions-button.highlighted{box-shadow:${h}${x+2}px 14px 20px -8px ${dark?'rgba(0,0,0,.9)':'rgba(0,0,0,.36)'}!important}
  button.ad-swipeactions-button.destructive.highlighted{background:var(--danger-fill)!important;box-shadow:${x+2}px 14px 20px -8px rgba(215,0,21,.65)!important}`; };
const b=await pw.chromium.launch(), bild={};
await Promise.all(['light','dark'].map(async theme=>{ for (const [v,css] of [['0',''],['A',tok(5,theme==='dark')],['B',tok(0,theme==='dark')]]) {
  const c=await b.newContext({viewport:{width:1180,height:820},hasTouch:true,deviceScaleFactor:2,colorScheme:theme}), p=await c.newPage(); p.on('pageerror',e=>console.log('ERR',e.message));
  await p.goto(APP); await p.evaluate(x=>localStorage.setItem('reiselogbuch.v1',JSON.stringify({settings:{lastBackup:Date.now(),lastTrip:'a'},trips:x})),[T('a','Australien',2026),T('b','Südtirol',2025),T('c','Wien Kurztrip',2024)]);
  await p.reload(); await p.waitForTimeout(700); if(css) await p.addStyleTag({content:css});
  if(v==='0'&&theme==='light') console.log('gedrückt:',JSON.stringify(await p.evaluate(()=>{ const o={}; const f=(n,html,sel)=>{const d=document.createElement('div'); d.innerHTML=html; (n.startsWith('#side')?document.getElementById('side'):document.body).append(d); const e=d.querySelector(sel); const v=getComputedStyle(e).backgroundColor; e.style.transition='none'; e.classList.add('highlighted'); const c=getComputedStyle(e); o[n]=[v,'→',c.backgroundColor,'Schrift',c.color]; d.remove();};
    f('primary','<button class="primary">x</button>','button'); f('danger','<button class="danger">x</button>','button'); f('#side Backup-Kachel','<div class="bhint"><button>x</button></div>','button'); f('iPhone Backup-Hinweis','<div class="bbar"><div class="bnote"><button>x</button></div></div>','button'); f('eingeschaltet','<button aria-pressed="true">x</button>','button'); f('Wischaktion rot','<button class="ad-swipeactions-button destructive">x</button>','button'); return o; }),null,1));
  const cdp=await c.newCDPSession(p), touch=(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y}]});
  const r=await p.locator('#side .side-row[data-id="b"]').boundingBox(), y=r.y+r.height/2; let x=r.x+r.width-30;
  await touch('touchStart',x,y); for(let i=0;i<14;i++){x-=14; await touch('touchMove',x,y); await p.waitForTimeout(16);} await touch('touchEnd'); await p.waitForTimeout(1100);
  const clip={x:r.x-14,y:r.y-r.height-16,width:r.width+24,height:r.height*3+66}; bild[theme+v+'o']=(await p.screenshot({clip})).toString('base64');
  const k=await p.locator('.ad-swipeactions-button.destructive').boundingBox(); await touch('touchStart',k.x+33,k.y+22); await p.waitForTimeout(500);
  bild[theme+v+'g']=(await p.screenshot({clip:{x:r.x-14,y:r.y-16,width:r.width+24,height:r.height+36}})).toString('base64'); await cdp.send('Input.dispatchTouchEvent',{type:'touchCancel',touchPoints:[]}); await c.close(); } }));
const n={0:'Heute',A:'A – Licht von links oben',B:'B – Licht gerade von oben'};
const html=t=>`<meta charset=utf-8><style>body{margin:0;padding:20px;font:17px system-ui;background:#fff;color:#111;width:1130px}.g{display:grid;grid-template-columns:repeat(3,1fr);gap:16px}h2{margin:0;font-size:20px}p{margin:14px 0 6px;color:#555;font-size:15px}img{width:100%;display:block;border-radius:8px}</style><div class=g>${['0','A','B'].map(v=>`<div><h2>${n[v]}</h2><p>Kachel aufgewischt</p><img src="data:image/png;base64,${bild[t+v+'o']}"><p>‚Löschen‘ gedrückt</p><img src="data:image/png;base64,${bild[t+v+'g']}"></div>`).join('')}</div>`;
for(const [t,d] of [['light','arbeit/APD-186 0064 Schatten hell.png'],['dark','arbeit/APD-186 0064 Schatten dunkel.png']]){const p=await b.newPage({viewport:{width:1170,height:400},deviceScaleFactor:2}); await p.setContent(html(t)); await p.screenshot({path:'/home/user/AppDesign/'+d,fullPage:true});}
await b.close();
