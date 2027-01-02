const {createRequire}=require('module');const {webkit}=createRequire('/home/user/ReiseLogBuch/tests/')('playwright');const fs=require('fs');
const UA='Mozilla/5.0 (iPhone; CPU iPhone OS 26_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Mobile/15E148 Safari/604.1';
const app=process.argv[2]||'/home/user/bau519/ReiseLogBuch/index.html', kenn=process.argv[3]||'';
const trip={id:'a',title:'Nordsee',participants:'Muster',transport:['pkw'],start:'2026-08-24',end:'2026-08-29',kmColumn:true,foodColumn:true,priceOn:true,days:{'2026-08-24':{program:'Hafen',comment:'Schön',km:12.5,quarter:'Hotel',place:'Ort',price:1234.56}}};
(async()=>{const b=await webkit.launch();const c=await b.newContext({viewport:{width:393,height:852},deviceScaleFactor:2,hasTouch:true,isMobile:true,userAgent:UA});const p=await c.newPage();p.on('pageerror',e=>console.log('FEHLER',e.message));p.on('console',m=>m.type()==='error'&&console.log('KONSOLE',m.text().slice(0,200)));
const w=(n=350)=>p.waitForTimeout(n);
await p.goto('file://'+app);await p.evaluate(t=>{localStorage.clear();localStorage.setItem('reiselogbuch.v1',JSON.stringify({settings:{lastBackup:Date.now(),lastTrip:'a'},trips:[t]}))},trip);await p.reload();await w(800);
await p.tap('.side-row[data-id="a"]');await w(900);await p.tap('#pdays [data-day="2026-08-24"]');await w(900);
const st=async(n,sel)=>{const r=await p.evaluate(sel=>{const f=document.querySelector(sel),x=document.querySelector('.ad-field-clear,.fclear'),a=f.getBoundingClientRect(),k=x?.getBoundingClientRect();return {wert:f.value,aktiv:document.activeElement===f,feld:[a.left,a.right,a.top,a.bottom].map(Math.round),knopf:k&&[k.left,k.right,k.top,k.bottom].map(Math.round),art:x?.getAttribute('aria-label'),aussen:k?k.right>a.right+1||k.left<a.left||k.bottom>a.bottom+3:null}},sel);console.log(kenn,n,JSON.stringify(r));await p.screenshot({path:`${__dirname}/p148/${kenn}${n}.png`})};
const HALT=+(process.argv[4]||130);
const x=async(halt=HALT)=>{const r=await p.evaluate(async halt=>{const k=document.querySelector('.ad-field-clear,.fclear');if(!k)return 'keine Schaltfläche';const q=k.getBoundingClientRect(),X=q.left+q.width/2,Y=q.top+q.height/2,ziel=document.elementFromPoint(X,Y);
 if(!k.contains(ziel))return 'getroffen: '+(ziel?.id||ziel?.className||ziel?.tagName);
 const P=t=>ziel.dispatchEvent(new PointerEvent(t,{bubbles:true,cancelable:true,composed:true,pointerId:7,pointerType:'touch',isPrimary:true,clientX:X,clientY:Y}));
 const T=t=>{const e=new Event(t,{bubbles:true,cancelable:true,composed:true}),l=[{identifier:1,target:ziel,clientX:X,clientY:Y,pageX:X,pageY:Y}];Object.defineProperty(e,'touches',{value:t==='touchend'?[]:l});Object.defineProperty(e,'changedTouches',{value:l});return ziel.dispatchEvent(e)};
 P('pointerdown');const a=T('touchstart');await new Promise(f=>setTimeout(f,halt));const cs=getComputedStyle(k),m=cs.position+' '+k.className;P('pointerup');const e=T('touchend');if(a&&e){const z=document.elementFromPoint(X,Y);(k.contains(z)?k:z).dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true,composed:true,clientX:X,clientY:Y}))}return m},halt);await w(500);return r};
console.log(kenn,'Tippdauer',HALT);
for(const [n,s,neu] of [['Preis','#fPrice','12.50'],['km','#fKmDay','7,5'],['Verlauf','#fProgram','Neu'],['Quartier','#fQuarter','Neu'],['Ort','#fPlace','Neu']]){
 await p.locator(s).scrollIntoViewIfNeeded();await p.tap(s);await w();await st(n+'-1 Fokus',s);console.log('   ',await x());await st(n+'-2 geleert',s);console.log('   ',await x());await st(n+'-3 Pfeil',s);await x();await st(n+'-4 wieder geleert',s);
 await p.keyboard.type(neu,{delay:60});await w();await st(n+'-5 getippt',s);
 if(n==='Preis'){await p.evaluate(()=>document.activeElement.blur());await w();await st('Preis-6 verlassen',s);await p.tap(s);await w();await x();await p.keyboard.insertText('12.50');await w();await st('Preis-7 eingefügt',s)}
 if(n==='Verlauf'){await x();const v=p.locator('#suggest button').first();await v.tap();await w();await st('Verlauf-6 Vorschlag',s)}
}
await b.close()})().catch(e=>{console.log(e.message.split('\n')[0]);process.exit(1)});
