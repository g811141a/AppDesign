import { createRequire } from 'node:module';
import { safariModell } from '/home/user/AppDesign/tests/safari.mjs';
const pw = createRequire('/home/user/ReiseLogBuch/tests/')('playwright');
const [,, ansicht='iPhone hoch', modell='1'] = process.argv, ph = ansicht.startsWith('iPhone');
const vp = { 'iPhone hoch':{width:402,height:812}, 'iPad quer':{width:1194,height:802} }[ansicht];
const trip = { id:'a', title:'Australien', participants:'G', start:'2026-08-24', end:'2026-08-30', transport:['flug'], quarterColumn:true, kmColumn:true, priceOn:true, kosten:4850, fazit:'Schön', days:{'2026-08-24':{program:'Anreise',quarter:'Hotel A',price:300,km:6}} };
const b = await pw.chromium.launch(); const c = await b.newContext({ viewport:vp, hasTouch:true, isMobile:true, locale:'de-DE' }); const p = await c.newPage(); p.setDefaultTimeout(4000); p.on('pageerror',e=>console.log('FEHLER',e.message));
await p.goto('file:///home/user/ReiseLogBuch/index.html'); await p.evaluate(x=>localStorage.setItem('reiselogbuch.v1',JSON.stringify({settings:{lastBackup:Date.now(),lastTrip:'a'},trips:[x]})),trip); await p.reload(); await p.waitForTimeout(500);
if (ph) { const r=p.locator('#side .side-row[data-id="a"]'); if (await r.isVisible()) { await r.click(); await p.waitForTimeout(900); } }
if (modell==='1') await safariModell(p, ansicht, { auto:true });
await p.evaluate(()=>{ window.__e=[]; for(const t of ['pointerdown','pointerup','pointercancel','touchstart','touchend','touchcancel','click','scroll','focusin','focusout']) addEventListener(t,e=>{ if(t==='scroll'&&__e.at(-1)?.startsWith('scroll'))return; __e.push(t.replace('pointer','p-').replace('touch','t-')+(e.target.closest?.('.ad-field-clear')?'(x)':e.target.matches?.('input,textarea')?'(feld)':''))},true); });
const cdp = await c.newCDPSession(p); const T=(type,pts)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:pts});
const tap = async(x,y,ms)=>{ await T('touchStart',[{x,y}]); if(ms) await p.waitForTimeout(ms); await T('touchEnd',[]); };
const felder = { '#kosten':null, '#fPrice':()=>p.evaluate(()=>openDayDialog(db.trips[0],'2026-08-24')), '#fProgram':null, '#fTitle':async()=>{await p.evaluate(()=>AD.dlg.close());await p.waitForTimeout(500);await p.evaluate(()=>openTripDialog(db.trips[0]));} };
const erg={}; const t0=Date.now();
for (const [sel,auf] of Object.entries(felder)) { if(auf){await auf();await p.waitForTimeout(700);} const wert=await p.inputValue(sel);
 for (const [d,ms] of [[0,40],[40,40],[100,40],[100,100],[200,40],[350,40],[350,100],[600,40]]) for (const art of ['feld','rechts']) {
  if (Date.now()-t0>95000) break;
  await p.evaluate(()=>document.activeElement?.blur()); await p.waitForTimeout(450); await p.evaluate(([s,w])=>{const f=document.querySelector(s); if(f.value!==w){f.value=w;f.dispatchEvent(new Event('input',{bubbles:true}));} f.scrollIntoView({block:'center'});},[sel,wert]); await p.waitForTimeout(80);
  const r=await p.locator(sel).boundingBox(); await p.evaluate(()=>{__e.length=0});
  const oy=sel==='#fProgram'?22:r.height/2, vt=()=>p.evaluate(()=>0);
  await tap(art==='feld'?r.x+20:r.x+r.width-20, r.y+oy, 40); await p.waitForTimeout(d);
  const q=await p.evaluate(()=>{const k=document.querySelector('.ad-field-clear');if(!k)return null;const r=k.getBoundingClientRect();return{x:r.left+r.width/2,y:r.top+r.height/2}}); if(!q){erg['kein x']=(erg['kein x']||0)+1;continue;}
  await tap(q.x,q.y,ms); await p.waitForTimeout(600);
  const s=await p.evaluate(s=>{const k=document.querySelector('.ad-field-clear');return{w:document.querySelector(s).value,a:!k?'-':k.classList.contains('undo')?'Pfeil':'x',b:k?Math.round(k.getBoundingClientRect().width):0,e:__e.join(' ')}},sel);
  const ok=s.w===''&&s.a==='Pfeil'&&s.b===44, art2=ok?'ok':(s.b>50?'GROSS ':'')+(s.w?'nicht geleert ':'leer ')+s.a; erg[art2]=(erg[art2]||0)+1; if(!ok) console.log('ROT',sel,`Pause ${d} Tipp ${ms} ${art}:`,JSON.stringify(s));
  await p.evaluate(()=>dispatchEvent(new PointerEvent('pointerup',{bubbles:true})));
 }}
console.log(ansicht,'Modell',modell,JSON.stringify(erg)); await b.close();
