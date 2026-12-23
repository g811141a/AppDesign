import { createRequire } from 'node:module'; import fs from 'node:fs';
const pw = createRequire('/home/user/ReiseLogBuch/tests/')('playwright');
const trip = { id:'a', title:'Australien', participants:'G', start:'2026-08-24', end:'2026-09-02', transport:['flug'], kosten: 4850, fazit:'x', days:{} };
const b = await pw.webkit.launch(); const c = await b.newContext({ viewport:{width:1194,height:834}, hasTouch:true, isMobile:true, locale:'de-DE' }); const p = await c.newPage(); p.setDefaultTimeout(4000);
await p.goto('file:///home/user/ReiseLogBuch/index.html'); await p.evaluate(x=>localStorage.setItem('reiselogbuch.v1',JSON.stringify({settings:{lastBackup:Date.now(),lastTrip:'a'},trips:[x]})),trip); await p.reload(); await p.waitForTimeout(500);
await p.click('#sideMore'); await p.waitForTimeout(300);
console.log(await p.evaluate(()=>[...document.querySelector('.menu').children].map(e=>e.className+':'+e.textContent.trim().slice(0,70)).join('\n')));
await p.evaluate(async()=>{ const n=document.querySelector('.menu .note.halten'),r=n.getBoundingClientRect(),o={bubbles:true,cancelable:true,pointerId:3,pointerType:'touch',isPrimary:true,clientX:r.left+30,clientY:r.top+8}; n.dispatchEvent(new PointerEvent('pointerdown',o)); await new Promise(r=>setTimeout(r,900)); n.dispatchEvent(new PointerEvent('pointerup',o)); });
await p.waitForTimeout(300); const m=p.locator('.menu .mi',{hasText:'Messung starten'}); console.log('frei:',await m.count()); await m.click(); await p.waitForTimeout(300);
const folge={'normal':['pd','ts',30,'pu','te'],'1 nichts':['pd','ts',600],'2 touchend + Klick':['pd','ts',150,'te','cl'],'3 te vor pu + Klick':['pd','ts',150,'te','pu','cl'],'4 nur touchcancel':['pd','ts',150,'tc']};
const zeilen=()=>p.evaluate(()=>window.__z);
await p.evaluate(()=>{ window.__geteilt=null; });
for (const [n,f] of Object.entries(folge)) {
  await p.locator('#kosten').blur(); await p.waitForTimeout(200); await p.locator('#kosten').fill('4850'); await p.locator('#kosten').blur(); await p.waitForTimeout(200); await p.locator('#kosten').focus(); await p.waitForTimeout(300);
  await p.evaluate(async f=>{ const k=document.querySelector('.ad-field-clear'),q=k.getBoundingClientRect(),x=q.left+22,y=q.top+22,z=document.elementFromPoint(x,y);
    const zg=t=>z.dispatchEvent(new PointerEvent(t,{bubbles:true,cancelable:true,composed:true,pointerId:7,pointerType:'touch',isPrimary:true,clientX:x,clientY:y}));
    const fg=t=>{const e=new Event(t,{bubbles:true,cancelable:true,composed:true}),l=[{identifier:1,target:z,clientX:x,clientY:y}];Object.defineProperty(e,'touches',{value:t==='touchstart'?l:[]});Object.defineProperty(e,'changedTouches',{value:l});z.dispatchEvent(e)};
    const M={pd:()=>zg('pointerdown'),pu:()=>zg('pointerup'),ts:()=>fg('touchstart'),te:()=>fg('touchend'),tc:()=>fg('touchcancel'),cl:()=>document.elementFromPoint(x,y).dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true,clientX:x,clientY:y}))};
    for(const s of f) typeof s==='number'?await new Promise(r=>setTimeout(r,s)):M[s](); await new Promise(r=>setTimeout(r,500)); },f);
  await p.evaluate(n=>dispatchEvent(new Event('orientationchange')),n);   // Trenner ‚drehen‘
}
const text = await p.evaluate(async()=>{ let t; AD.shareFiles=async f=>{t=f[0].content;return 'shared'}; document.querySelector('#kosten').blur(); document.querySelector('#sideMore').click(); await new Promise(r=>setTimeout(r,300)); [...document.querySelectorAll('.menu .mi')].find(x=>/beenden und teilen/.test(x.textContent)).click(); await new Promise(r=>setTimeout(r,300)); return t; });
fs.writeFileSync('messung.txt',text||''); const t=(text||'').split('\n').filter(z=>z.includes('!')).map(z=>z.split('!')[1].trim()).join(' | ').split('drehen');
Object.keys(folge).forEach((n,i)=>console.log('\n'+n+': '+(t[i]||'').replace(/^.*(zeiger down)/,'$1')));
await b.close();
