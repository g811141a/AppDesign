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
  let db=0,both=0,none=0; const N=25;
  for(let i=0;i<N;i++){const r=await np();await r.evaluate(i=>{s.write({['c'+i]:E({n:i,t:'x'.repeat(3e5)},1)});return 1},i);await r.close();
    const [a,n]=await p.evaluate(async i=>[!!(await s.read('c'+i)),Object.keys(localStorage).some(k=>localStorage[k].includes('"c'+i+'"'))],i);
    if(a)db++; if(a||n)both++; else none++; await p.evaluate(()=>s.recover());}
  let rec=await p.evaluate(async N=>{let n=0;for(let i=0;i<N;i++)if(await s.read('c'+i))n++;return n},N);
  out('begonnen '+N+' | nur Datenbank / mit Notiz / verloren / nach recover',[db,both,none,rec]);
  await b.close();
}
await Promise.all([run(chromium,'Chromium'),run(webkit,'WebKit')].map(x=>x.catch(e=>console.log(String(e).slice(0,400)))));
