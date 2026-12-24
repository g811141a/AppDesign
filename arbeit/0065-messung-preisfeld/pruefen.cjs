const {createRequire}=require('module');const pw=createRequire('/home/user/ReiseLogBuch/tests/')('playwright');const http=require('http'),fs=require('fs'),path=require('path');const root='/home/user/AppDesign/arbeit/0065-messung-preisfeld';
let kaputt=false;
const srv=http.createServer((q,r)=>{const u=q.url.split('?')[0];const T={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css'};
 if(u==='/rahmen'){r.writeHead(200,{'content-type':T['.html']});return r.end('<!doctype html><meta name=viewport content="width=device-width"><body style="margin:0"><iframe sandbox="allow-scripts allow-forms" allow="clipboard-write" src="/index.html" style="border:0;width:100vw;height:98vh"></iframe>')}
 let d;try{d=fs.readFileSync(path.join(root,u))}catch{r.writeHead(404);return r.end()}
 if(kaputt&&u==='/ui.js'){const s=d.toString(),n=s.replace("else if (count('.') === 1 && !/^[1-9]\\d{0,2}\\.\\d{3}$/.test(s)) at = dot;",'');if(n===s)throw Error('Gegenprobe greift nicht');d=n}
 r.writeHead(200,{'content-type':T[path.extname(u)]||'text/plain','access-control-allow-origin':'*'});r.end(d)}).listen(0);
(async()=>{await new Promise(f=>srv.on('listening',f));const o=`http://localhost:${srv.address().port}`;
for(const [name,k] of [['webkit',0],['webkit',1],['chromium',0]]){kaputt=!!k;const b=await pw[name].launch({...(name==='chromium'?{executablePath:'/opt/pw-browsers/chromium'}:{})});
 const p=await(await b.newContext({viewport:{width:393,height:852},hasTouch:true,isMobile:true})).newPage();p.on('console',m=>console.log('K',m.text().slice(0,300)));p.on('pageerror',e=>console.log('E',e.message));
 await p.goto(o+'/index.html');await p.evaluate(()=>{const h=document.createElement('textarea');document.body.append(h);h.value='12.50';h.select()});await p.keyboard.press('Control+C');
 await p.goto(o+'/rahmen');await p.waitForTimeout(700);const f=p.frames()[1];if(process.argv[2]){console.log(await f.evaluate(()=>MESS.L.join('\n')));process.exit()}
 for(const id of ['messPreis','messNeu','roh']){await f.locator('#'+id).tap();await p.waitForTimeout(250);await p.keyboard.press('Control+V');await p.waitForTimeout(400);await f.locator('h1').tap();await f.evaluate(()=>document.activeElement.blur());await p.waitForTimeout(300)}
 console.log('=====',name,k?'GEGENPROBE':'',await f.evaluate(()=>[messPreis.value,messNeu.value,roh.value,kopieren.disabled,next.textContent,document.documentElement.scrollWidth]));
 if(!k&&name==='webkit'){console.log(await f.evaluate(()=>MESS.L.join('\n')));await p.screenshot({path:__dirname+'/mess.png',fullPage:true})}
 await f.locator('#kopieren').tap();await p.waitForTimeout(200);console.log('kopieren:',await f.evaluate(()=>[ok3.textContent,text.value.length]));
 await b.close()}srv.close()})().catch(e=>{console.log(e.message);process.exit(1)});
