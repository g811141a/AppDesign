import { createRequire } from 'node:module';
const pw = createRequire('/home/user/ReiseLogBuch/tests/')('playwright');
const [,, br='chromium', art='touch'] = process.argv;
const trip = { id:'a', title:'Australien', participants:'G & A', start:'2026-08-24', end:'2026-09-02', transport:['flug'], quarterColumn:true, kmColumn:true, priceOn:true, foodColumn:true, moodColumn:true, kosten: 1234, fazit:'Schön war es', days:{'2026-08-24':{program:'Anreise',quarter:'Hotel A',price:300,km:6}} };
const b = await pw[br].launch();
const c = await b.newContext({ viewport:{width:1194,height:834}, hasTouch:true, ...(br==='chromium'?{isMobile:true}:{isMobile:true}), locale:'de-DE' });
const p = await c.newPage(); p.on('pageerror', e=>console.log('FEHLER',e.message));
const url='file:///home/user/ReiseLogBuch/index.html';
await p.goto(url); await p.evaluate(x=>localStorage.setItem('reiselogbuch.v1',JSON.stringify({settings:{lastBackup:Date.now(),lastTrip:'a'},trips:[x]})),trip); await p.reload(); await p.waitForTimeout(500);
const cdp = br==='chromium' ? await c.newCDPSession(p) : null;
const press = async (x,y,ms)=>{
  if (art==='mouse') { await p.mouse.move(x,y); await p.mouse.down(); await p.waitForTimeout(ms); await p.mouse.up(); return; }
  if (cdp) { await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]}); await p.waitForTimeout(ms); await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]}); return; }
  await p.evaluate(async([x,y,ms])=>{ const z=document.elementFromPoint(x,y);
    const zg=t=>z.dispatchEvent(new PointerEvent(t,{bubbles:true,cancelable:true,composed:true,pointerId:7,pointerType:'touch',isPrimary:true,clientX:x,clientY:y}));
    const fg=t=>{const e=new Event(t,{bubbles:true,cancelable:true,composed:true}),l=[{identifier:1,target:z,clientX:x,clientY:y}];Object.defineProperty(e,'touches',{value:t==='touchend'?[]:l});Object.defineProperty(e,'changedTouches',{value:l});return z.dispatchEvent(e)};
    zg('pointerdown');const a=fg('touchstart');await new Promise(r=>setTimeout(r,ms));zg('pointerup');const e=fg('touchend');if(a&&e)document.elementFromPoint(x,y)?.click(); },[x,y,ms]);
};
const lage = sel=>p.evaluate(sel=>{const f=document.querySelector(sel),k=document.querySelector('.ad-field-clear'),r=k?.getBoundingClientRect(),a=f?.getBoundingClientRect();return {wert:f?.value,k:k?[...k.classList].filter(x=>x!=='ad-field-clear').join('.')||'x':'-',w:r&&Math.round(r.width),re:r&&Math.round(a.right-r.right),mx:r&&r.left+r.width/2,my:r&&r.top+r.height/2,hg:k&&getComputedStyle(k).backgroundColor}},sel);
const felder = { '#kosten':[null,'4850'], '#fTitle':[()=>p.evaluate(()=>openTripDialog(db.trips[0])),'Neu'], '#fPeople':[null,'Ich'], '#fFazit':[async()=>{await p.evaluate(()=>AD.dlg.close());await p.waitForTimeout(500);await p.evaluate(()=>openFazitDialog(db.trips[0]))},'Gut'], '#fProgram':[async()=>{await p.evaluate(()=>AD.dlg.close());await p.waitForTimeout(500);await p.evaluate(()=>openDayDialog(db.trips[0],'2026-08-24'))},'Text'], '#fPrice':[null,'120'] };
for (const [sel,[auf,text]] of Object.entries(felder)) {
  if (auf) { await auf(); await p.waitForTimeout(700); }
  if (!await p.locator(sel).count()) { console.log(sel,'fehlt'); continue; }
  for (const ms of [15,60,100,200]) {
    await p.locator(sel).scrollIntoViewIfNeeded(); await p.locator(sel).fill(''); await p.locator(sel).focus(); await p.keyboard.type(text); await p.waitForTimeout(300);
    const vor=await lage(sel); if (vor.mx==null){console.log(sel,ms,'kein x',JSON.stringify(vor));continue;}
    await press(vor.mx,vor.my,ms); await p.waitForTimeout(40); const s1=await lage(sel); await p.waitForTimeout(600); const s2=await lage(sel);
    let s3={}; if (s2.mx!=null){ await press(s2.mx,s2.my,ms); await p.waitForTimeout(600); s3=await lage(sel);}
    const f=s=>`${s.wert}|${s.k}|${s.w}|${s.re}`; const ok = s2.wert===''&&s2.k==='undo'&&s2.w===vor.w&&s2.re===vor.re&&s3.wert===vor.wert&&s3.k==='x'&&s3.w===vor.w;
    console.log(ok?'ok ':'ROT',sel,ms+'ms','vor',f(vor),'· 40ms',f(s1),'· 640ms',f(s2),'· Pfeil',f(s3));
  }
}
await b.close();
