// APD-135 0059: Folge und Dauer der Größen-Hörer (resize) und der Klick-Hörer der Einfangphase beim Laden und Drehen, Reiselogbuch mit 60 Beispielreisen.
// Aufruf: node "arbeit/APD-135 0059 Hörer messen.mjs" chromium | webkit  (AppDesign und ReiseLogBuch liegen nebeneinander unter /home/user)
import {createRequire} from 'module';import http from 'http';import fs from 'fs';import path from 'path';
const W=process.argv[2];const pw=createRequire(W==='webkit'?'/home/user/ReiseLogBuch/tests/':'/opt/node22/lib/node_modules/')('playwright');
const T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.png':'image/png'};
const srv=http.createServer((q,r)=>{const f=path.join('/home/user',decodeURIComponent(q.url.split('?')[0]));fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);r.end();return;}r.writeHead(200,{'content-type':T[path.extname(f)]||'application/octet-stream'});r.end(d);});}).listen(0);
await new Promise(r=>srv.on('listening',r));const port=srv.address().port;
const init=()=>{window.__h=[];const o=EventTarget.prototype.addEventListener;EventTarget.prototype.addEventListener=function(t,f,opt){
 if((t==='resize'||(t==='click'&&(opt===true||opt?.capture)&&this===window))&&typeof f==='function'){const fr=new Error().stack.split('\n').map(l=>l.match(/(ui\.js|index\.html)[^:]*:(\d+)/)).filter(Boolean);const s=fr[0]||[];const rec={z:this===window?'window':'vv',t,wo:s[1]+':'+s[2],n:0,ms:0};window.__h.push(rec);
  const g=function(e){const a=performance.now();try{return f.call(this,e);}finally{rec.n++;rec.ms+=performance.now()-a;}};return o.call(this,t,g,opt);}
 return o.call(this,t,f,opt);};
 window.__rect=0;for(const k of ['getBoundingClientRect','getClientRects']){const m=Element.prototype[k];Element.prototype[k]=function(){window.__rect++;return m.call(this);};}};
const trips=n=>{const t=[];for(let i=0;i<n;i++)t.push(i);return t;};
for(const [name,type] of [[W,pw[W]]]){
 let b;try{b=await type.launch();}catch(e){console.log(name,'fehlt',e.message.split('\n')[0]);continue;}
 for(const [g,a,c] of [['iPad',{width:1180,height:820},{width:820,height:1180}],['iPhone',{width:402,height:874},{width:874,height:402}]]){
  const p=await b.newPage({viewport:a,hasTouch:true});const err=[];p.on('pageerror',e=>err.push(e.message));await p.addInitScript(init);
  await p.goto(`http://localhost:${port}/ReiseLogBuch/index.html`);await p.evaluate(()=>{const iso=(y,m,d)=>new Date(Date.UTC(y,m-1,d)).toISOString().slice(0,10);const trips=Array.from({length:60},(_,k)=>({id:'t'+k,title:'Reise '+k,participants:'G & A',start:iso(2026,8,24-k*20),end:iso(2026,8,24-k*20+40),transport:['flug'],days:Object.fromEntries(Array.from({length:40},(_,i)=>[iso(2026,8,24-k*20+i),{weather:'☀️',program:'Programm '+(i+1)+' mit einem längeren Text, der umbricht und mehrere Zeilen füllt',place:'Hafen'}]))}));localStorage.setItem('reiselogbuch.v1',JSON.stringify({settings:{lastBackup:Date.now(),lastTrip:'t0'},trips}));});await p.reload();await p.waitForTimeout(1200);if(g==='iPhone'){await p.locator('#side .side-row').first().click();await p.waitForTimeout(800);}
  const cdp=name==='chromium'?await p.context().newCDPSession(p):null;if(cdp)await cdp.send('Performance.enable');
  const met=async()=>cdp?Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map(m=>[m.name,m.value])):{};
  const reg=await p.evaluate(()=>({r:__h.filter(h=>h.t==='resize').map(h=>h.z+' '+h.wo),c:__h.filter(h=>h.t==='click').map(h=>h.wo)}));
  if(g==='iPad'&&1)console.log('Hörer resize beim Laden',reg.r.length,reg.r.join(' · '),'\nclick capture',reg.c.join(' · '));
  await p.evaluate(()=>{__h.forEach(h=>{h.n=0;h.ms=0;});__rect=0;});
  const res=[];let cur=a;for(let i=0;i<10;i++){const m0=await met();cur=cur===a?c:a;await p.setViewportSize(cur);await p.waitForTimeout(500);const m1=await met();if(cdp)res.push([m1.LayoutCount-m0.LayoutCount,(m1.LayoutDuration-m0.LayoutDuration)*1000,(m1.ScriptDuration-m0.ScriptDuration)*1000]);}
  const s=await p.evaluate(()=>({h:__h.filter(h=>h.t==='resize'&&h.n).map(h=>[h.wo,h.n,+h.ms.toFixed(1)]),rect:__rect,id:document.querySelectorAll('#side .side-row').length}));
  const med=k=>res.map(r=>r[k]).sort((x,y)=>x-y)[res.length>>1];
  console.log(name,g,'Zeilen Liste',s.id,'| je Drehen: rect-Aufrufe',(s.rect/10).toFixed(0),cdp?`Layouts ${med(0)} Layout ${med(1).toFixed(1)} ms Skript ${med(2).toFixed(1)} ms`:'','| Hörer zusammen',(s.h.reduce((x,h)=>x+h[2],0)/10).toFixed(1),'ms','| Spitzen',s.h.sort((x,y)=>y[2]-x[2]).slice(0,5).map(h=>`${h[0]} ${(h[2]/10).toFixed(1)}`).join(', '),err.length?'FEHLER '+err[0]:'');
  await p.close();}
 await b.close();}
srv.close();
