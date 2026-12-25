import {chromium,webkit} from 'playwright'; import {readFileSync} from 'fs';
const D='/home/user/AppDesign/arbeit/umbau/code/', rd=f=>readFileSync(D+f,'utf8');
const html=`<!doctype html><body><script>${rd('store.js')}\n${rd('merge.js')}
window.openDb=()=>new Promise(d=>{const r=indexedDB.open('t',1);r.onupgradeneeded=()=>r.result.createObjectStore('entries');r.onsuccess=()=>d(r.result)});
window.mk=async()=>createStore({db:await openDb(),area:localStorage,app:'t'});
</script>`;
async function run(type,name){
  const b=await type.launch(),c=await b.newContext(); await c.route('**/*',r=>r.fulfill({contentType:'text/html',body:html}));
  const p=await c.newPage(),q=await c.newPage(); await p.goto('https://probe.test/'); await q.goto('https://probe.test/');
  const out=(k,v)=>console.log(name.padEnd(9),k.padEnd(58),JSON.stringify(v));
  out('1a ein Fenster, 50 gleichzeitige write',await p.evaluate(async()=>{const s=await mk();await Promise.all(Array.from({length:50},(_,i)=>s.write({['e'+i]:{n:i}, x:{n:i}})));let ok=0;for(let i=0;i<50;i++)if((await s.read('e'+i))?.n===i)ok++;return{gespeichert:ok,letzter:(await s.read('x')).n,rest:localStorage.getItem('t.pending')}}));
  // 1b zwei Fenster, gleicher Eintrag, verschiedene Felder: lesen, zusammenführen, schreiben (11.2)
  await p.evaluate(async()=>{window.s=await mk();await s.write({trip:{values:{a:'alt',b:'alt'},at:{a:1,b:1}}})}); await q.evaluate(async()=>{window.s=await mk()});
  const edit=(pg,f)=>pg.evaluate(async f=>{const old=await s.read('trip');const mine={values:{...old.values,[f]:'neu'},at:{...old.at,[f]:Date.now()}};window.go=async()=>{const cur=await s.read('trip');const m=merge(mine,cur);await new Promise(r=>setTimeout(r,5));await s.write({trip:{values:m.values,at:m.at}})}},f);
  await edit(p,'a'); await edit(q,'b'); await Promise.all([p.evaluate(()=>go()),q.evaluate(()=>go())]);
  out('1b zwei Fenster, je ein anderes Feld (beide sollten neu sein)',await p.evaluate(async()=>(await s.read('trip')).values));
  out('1c Eintrag mit 6 Mio Zeichen',await p.evaluate(async()=>{try{await s.write({big:{t:'x'.repeat(6e6)}});return'gespeichert'}catch(e){return e.name}}));
  out('1c derselbe direkt in die Datenbank',await p.evaluate(async()=>{const db=await openDb();return new Promise(d=>{const t=db.transaction('entries','readwrite');t.objectStore('entries').put({t:'x'.repeat(6e6)},'big');t.oncomplete=()=>d('gespeichert');t.onabort=()=>d(String(t.error))})}));
  await p.evaluate(()=>localStorage.clear());
  out('1d Foto speichern, gleich danach etwas anderes',await p.evaluate(async()=>{const foto={data:new Uint8Array([1,2,3]).buffer};await Promise.all([s.write({foto}),s.write({y:{n:1}})]);const f=await s.read('foto');return{foto:Object.prototype.toString.call(f.data),bytes:f.data?.byteLength??null}}));
  out('1e JSON zweimal, Eintrag mit 200.000 Zeichen, ms',await p.evaluate(()=>{const o={t:Array.from({length:2000},(_,i)=>({a:'x'.repeat(80),i}))};const t=performance.now();for(let i=0;i<20;i++){JSON.stringify(o);JSON.stringify(o)}return+((performance.now()-t)/20).toFixed(2)}));
  out('3a gleiche Werte, andere Reihenfolge, mit Server',await p.evaluate(()=>merge({values:{o:{a:1,b:2}},at:{o:5}},{values:{o:{b:2,a:1}},at:{o:6}},{values:{o:{a:0,b:0}},at:{}}).conflicts));
  out('3b dasselbe bei der Backup-Datei',await p.evaluate(()=>merge({values:{o:{a:1,b:2}},at:{o:5}},{values:{o:{b:2,a:1}},at:{o:6}}).conflicts));
  out('W2 Server, Uhr 1 Tag nach, nur dieses Gerät hat geändert',await p.evaluate(()=>merge({values:{f:'neu'},at:{f:1}},{values:{f:'alt'},at:{f:864e5}},{values:{f:'alt'},at:{}}).values));
  out('W2 Server, beide geändert, Uhr falsch',await p.evaluate(()=>merge({values:{f:'A'},at:{f:1}},{values:{f:'B'},at:{f:864e5}},{values:{f:'alt'},at:{}}).conflicts));
  await b.close();
}
for (const [t,n] of [[chromium,'Chromium'],[webkit,'WebKit']]) await run(t,n).catch(e=>console.log(n,String(e).slice(0,300)));
