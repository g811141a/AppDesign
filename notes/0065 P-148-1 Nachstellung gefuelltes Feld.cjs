const {createRequire}=require('module');const {webkit}=createRequire('/home/user/ReiseLogBuch/tests/')('playwright');
const http=require('http'),fs=require('fs'),path=require('path');const root=process.argv[2];
const srv=http.createServer((q,r)=>{const f=path.join(root,decodeURIComponent(q.url.split('?')[0]));fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':{'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css'}[path.extname(f)]||'application/octet-stream'});r.end(d)})}).listen(0,'127.0.0.1');
(async()=>{await new Promise(f=>srv.on('listening',f));const url=`http://localhost:${srv.address().port}/ReiseLogBuch/index.html`;
const b=await webkit.launch();
async function lauf(name,price,schritte){
 const trip={id:'a',title:'Nordsee',participants:'M',transport:['pkw'],start:'2026-08-24',end:'2026-08-29',kmColumn:true,priceOn:true,days:{'2026-08-24':{program:'Hafen',quarter:'Hotel',place:'Ort',...(price!=null?{price}:{})}}};
 const c=await b.newContext({viewport:{width:393,height:852},hasTouch:true,isMobile:true,serviceWorkers:'block'});const p=await c.newPage();p.on('pageerror',e=>console.log('FEHLER',e.message));
 await p.goto(url);await p.evaluate(t=>{localStorage.clear();localStorage.setItem('reiselogbuch.v1',JSON.stringify({settings:{lastBackup:Date.now(),lastTrip:'a'},trips:[t]}))},trip);await p.reload();await p.waitForTimeout(800);
 await p.tap('.side-row[data-id="a"]');await p.waitForTimeout(900);await p.tap('#pdays [data-day="2026-08-24"]');await p.waitForTimeout(900);
 await p.evaluate(()=>{window.L=[];const f=document.querySelector('#fPrice');for(const t of ['paste','beforeinput','input'])f.addEventListener(t,e=>L.push(t+':'+(e.inputType||'')+':'+(t==='paste'?e.clipboardData.getData('text/plain'):e.data)+':'+f.value+':'+f.selectionStart),true);
   window.CLIP=null;const o=navigator.clipboard?.writeText?.bind(navigator.clipboard);if(navigator.clipboard)navigator.clipboard.writeText=t=>{CLIP=t;return o(t)}});
 // „kopieren aus anderer App“: Hilfsfeld außerhalb der App
 const kopiere=async t=>{await p.evaluate(t=>{const h=document.createElement('textarea');h.id='hilf';h.style.cssText='position:fixed;top:0;left:0;z-index:99999';h.setAttribute('data-noclear','');(document.querySelector('dialog[open]')||document.body).append(h);h.value=t;h.focus();h.select()},t);await p.waitForTimeout(100);await p.keyboard.press('Control+C');await p.evaluate(()=>document.querySelector('#hilf').remove());};
 await p.locator('#fPrice').scrollIntoViewIfNeeded();
 for(const s of schritte){
  if(s[0]==='kopiere')await kopiere(s[1]);
  if(s[0]==='tippFeld'){await p.tap('#fPrice');await p.waitForTimeout(800)}
  if(s[0]==='x'){await p.evaluate(()=>document.querySelector('.ad-field-clear').click())}
  if(s[0]==='einfügen')await p.keyboard.press('Control+V');
  if(s[0]==='alles')await p.evaluate(()=>document.querySelector('#fPrice').select());
  if(s[0]==='verlassen')await p.evaluate(()=>document.activeElement.blur());
  await p.waitForTimeout(250);
 }
 console.log(name,'→',JSON.stringify(await p.evaluate(()=>({wert:document.querySelector('#fPrice').value,CLIP,L}))));await c.close();}
const K=['kopiere','12.50'],T=['tippFeld'],X=['x'],E=['einfügen'],V=['verlassen'];
const ALLES=['alles'];
await lauf('G 1.250,00 steht da: antippen, einfügen',1250,[K,T,E,V]);
await lauf('H 1.250,00: alles auswählen, einfügen',1250,[K,T,ALLES,E,V]);
await lauf('I 12.500,00: alles auswählen, einfügen',12500,[K,T,ALLES,E,V]);
await lauf('J 80,00 steht da: antippen, einfügen',80,[K,T,E,V]);
await lauf('K 12,50 steht da: antippen, einfügen',12.5,[K,T,E,V]);
await b.close();srv.close()})().catch(e=>{console.log(e.message);process.exit(1)});
