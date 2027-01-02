import { createRequire } from 'node:module'; const pw=createRequire('/home/user/ReiseLogBuch/tests/')('playwright');
const [,,br,seite]=process.argv, wk=br==='webkit', b=await pw[br].launch(), c=await b.newContext({viewport:{width:1194,height:802},locale:'de-DE',...(wk?{}:{hasTouch:true,isMobile:true})}), p=await c.newPage(); p.setDefaultTimeout(5000); p.on('pageerror',e=>console.log('FEHLER',e.message));
await p.goto(`file:///tmp/claude-0/s/157703228943/scratchpad/proto/${seite}.html`); await p.waitForTimeout(400);
const start=async()=>{await p.evaluate(()=>document.activeElement?.blur()); await p.waitForTimeout(500); await p.locator('#kosten').scrollIntoViewIfNeeded(); await p.locator('#kosten').click(); await p.waitForTimeout(400);};
await start();
// 1. Gerätemessung nachgebildet: Ende der Berührung kommt erst mit der nächsten, die zweite zählt als zweiter Finger
const g=await p.evaluate(async()=>{ const w=ms=>new Promise(r=>setTimeout(r,ms)), f=document.querySelector('#kosten'); let n=0; f.addEventListener('input',()=>n++); const out=[]; let offen=0;
 const ev=(typ,x,k)=>{const r=x.getBoundingClientRect(),X=r.x+r.width/2,Y=r.y+r.height/2, e=new Event(typ,{bubbles:true,cancelable:true}); const t={identifier:1,target:x,clientX:X,clientY:Y}; Object.defineProperties(e,{touches:{value:Array(k).fill(t)},changedTouches:{value:[t]}}); return e;};
 for(let i=0;i<6;i++){ const x=document.querySelector('.ad-field-clear'), art=x.classList.contains('undo')?'Pfeil':'x', soll=art==='x'?'':'4.850,00', r=x.getBoundingClientRect(), ziel=x.querySelector('path,circle')||x;
  if(offen===1){ ziel.dispatchEvent(ev('touchend',x,0)); await w(5); offen=2; } else offen=1;
  const m=n; ziel.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,cancelable:true,pointerType:'touch',isPrimary:i===0,pointerId:10+i,clientX:r.x+r.width/2,clientY:r.y+r.height/2})); ziel.dispatchEvent(ev('touchstart',x,offen)); await w(700);
  out.push(`${art}:${n>m&&f.value===soll?'ok':'NICHT'}${document.querySelector('.ad-field-clear.highlighted')?' GROSS':''}`); } return out.join(' | '); });
console.log(br,seite,'Messung nachgebildet:',g);
// 2. echte Eingabe
const cdp=wk?null:await c.newCDPSession(p), T=(t,a)=>cdp.send('Input.dispatchTouchEvent',{type:t,touchPoints:a}); await p.reload(); await p.waitForTimeout(400); await start(); const out=[];
for(const ms of [15,60,100,200,500,60]){ const x=p.locator('.ad-field-clear'), r=await x.boundingBox(), X=r.x+r.width/2,Y=r.y+r.height/2; await p.evaluate(()=>{window.__n=0;if(!window.__h){window.__h=1;document.querySelector('#kosten').addEventListener('input',()=>window.__n++);}});
 if(wk){await p.mouse.move(X,Y);await p.mouse.down();await p.waitForTimeout(ms);await p.mouse.up();}else{await T('touchStart',[{x:X,y:Y}]);await p.waitForTimeout(ms);await T('touchEnd',[]);} await p.waitForTimeout(550); out.push(ms+':'+await p.evaluate(()=>`${window.__n===1?'ok':'NICHT('+window.__n+')'}${document.querySelector('.ad-field-clear.highlighted')?' GROSS':''}${document.activeElement.id==='kosten'?'':' Fokus weg'}`)); }
if(!wk){ const r=await p.locator('.ad-field-clear').boundingBox(),X=r.x+r.width/2,Y=r.y+r.height/2; await p.evaluate(()=>{window.__n=0}); await T('touchStart',[{x:X,y:Y}]); await p.waitForTimeout(40); await T('touchMove',[{x:X,y:Y+16}]); await T('touchMove',[{x:X,y:Y+40}]); await p.waitForTimeout(400); await T('touchEnd',[]); await p.waitForTimeout(400); out.push('gewandert:'+await p.evaluate(()=>(window.__n===0?'ok':'NICHT')+(document.querySelector('.ad-field-clear.highlighted')?' GROSS':''))); }
await p.evaluate(()=>{window.__n=0;document.querySelector('.ad-field-clear').click()}); await p.waitForTimeout(100); out.push('VoiceOver/Klick:'+await p.evaluate(()=>window.__n===1?'ok':'NICHT'));
console.log(br,seite,'echte Eingabe:',out.join(' ')); await b.close();
