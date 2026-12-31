import {chromium,webkit} from 'playwright'; import {readFileSync} from 'fs';
const m=readFileSync('/home/user/AppDesign/arbeit/umbau/code/merge.js','utf8');
const html=`<!doctype html><body><script>${readFileSync('../arbeit/APD-149 0075 Speicher Entwurf.js','utf8')}\n${m}
const mrg=(a,b)=>{const r=merge(a,b);return{values:r.values,at:r.at}};
window.openDb=()=>new Promise(d=>{const r=indexedDB.open('t',1);r.onupgradeneeded=()=>{r.result.createObjectStore('entries');r.result.createObjectStore('files')};r.onsuccess=()=>d(r.result)});
window.mk=async()=>createStore({db:await openDb(),area:localStorage,app:'t',merge:mrg});
window.E=(v,t)=>({values:v,at:Object.fromEntries(Object.keys(v).map(k=>[k,t]))});
</script>`;
async function run(type,name){
  const b=await type.launch(),c=await b.newContext(); await c.route('**/*',r=>r.fulfill({contentType:'text/html',body:html}));
  const np=async()=>{const p=await c.newPage();await p.goto('https://localhost/');await p.evaluate(async()=>{window.s=await mk()});return p};
  const p=await np(),q=await np(),out=(k,v)=>console.log(name.padEnd(9),k.padEnd(56),JSON.stringify(v));
  await p.evaluate(()=>s.write({trip:E({a:'alt',b:'alt'},1)}));
  let ok=0; for(let i=0;i<30;i++){await Promise.all([p.evaluate(i=>s.write({trip:E({a:'neu'+i},10+i)}),i),q.evaluate(i=>s.write({trip:E({b:'neu'+i},10+i)}),i)]);const v=await p.evaluate(async()=>(await s.read('trip')).values);if(v.a==='neu'+i&&v.b==='neu'+i)ok++}
  out('zwei Fenster gleichzeitig, 30 Runden, beide erhalten',ok);
  out('Eintrag mit 6 Mio Zeichen',await p.evaluate(async()=>{await s.write({big:E({t:'x'.repeat(6e6)},1)});return(await s.read('big')).values.t.length}));
  out('Foto und gleich danach etwas anderes, Bytes',await p.evaluate(async()=>{await Promise.all([s.writeFile('f',new Uint8Array([1,2,3]).buffer),s.write({y:E({n:1},1)})]);return(await s.readFile('f')).byteLength}));
  out('ein Fenster, 50 gleichzeitig',await p.evaluate(async()=>{await Promise.all(Array.from({length:50},(_,i)=>s.write({['e'+i]:E({n:i},1)})));let n=0;for(let i=0;i<50;i++)if((await s.read('e'+i))?.values.n===i)n++;return[n,Object.keys(localStorage).length]}));
  // Abbruch: Seite wird unmittelbar nach dem Start des Schreibens geschlossen
  let ohne=0,mit=0; const N=25;
  for(let i=0;i<N;i++){const r=await np();await Promise.all([r.evaluate(i=>{s.write({['c'+i]:E({n:i,t:'x'.repeat(3e5)},1)})},i).catch(()=>{}),r.close()].reverse()).catch(()=>{});
    const has=await p.evaluate(async i=>[!!(await s.read('c'+i)),Object.keys(localStorage).some(k=>localStorage[k].includes('"c'+i+'"'))],i); if(has[0])ohne++; await p.evaluate(()=>s.recover()); if(has[0]||has[1])mit++;
    if(!has[0]&&!has[1]) globalThis.nie=(globalThis.nie??0)+1}
  out('Abbruch mitten im Schreiben, '+N+' mal: nie begonnen / DB allein / mit Notiz',[globalThis.nie??0,ohne,mit]); globalThis.nie=0;
  await b.close();
}
await Promise.all([run(chromium,'Chromium'),run(webkit,'WebKit')].map(x=>x.catch(e=>console.log(String(e).slice(0,400)))));
