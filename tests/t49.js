const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');const ws=require('ws');
const mkBroker=port=>{const aedes=require('aedes')();const srv=http.createServer();const wss=new ws.WebSocketServer({server:srv});wss.on('connection',(s)=>{const d=ws.createWebSocketStream(s);aedes.handle(d)});srv.listen(port,'127.0.0.1')};
mkBroker(8881);mkBroker(8882);
http.createServer((q,r)=>{const f=path.join('/home/user/ricardina/single',q.url.split('?')[0].split('#')[0]==='/'?'index.html':q.url.split('?')[0]);fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);r.end();return}r.writeHead(200,{'content-type':f.endsWith('.js')?'text/javascript':'text/html'});r.end(d)})}).listen(8099,'127.0.0.1');
const URL='http://127.0.0.1:8099/';
(async()=>{const b=await chromium.launch({args:['--disable-features=LocalNetworkAccessChecks']});const errs=[];
const mk=async(n,brokers,name)=>{const c=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:1});const p=await c.newPage();p.on('pageerror',e=>errs.push(n+':'+e.message));
 await p.route(/fonts\.(googleapis|gstatic)/,r=>r.abort());
 await p.addInitScript(([br,nm])=>{window.RIC_BROKERS=br;localStorage.setItem('ric-nome',nm)},[brokers,name]);return p};
const A=['ws://127.0.0.1:8881','ws://127.0.0.1:8882'];
const h=await mk('host',A,'Rafa');await h.goto(URL);await h.waitForFunction(()=>!document.getElementById('create').disabled);
await h.waitForTimeout(1500);await h.screenshot({path:'home.png'});
await h.click('#create');await h.waitForSelector('#share');const code=await h.evaluate(()=>location.hash.slice(1));console.log('code',code);
// friend1 via link (only broker B)
const f1=await mk('f1',A,'Joao');await f1.goto(URL+'#'+code);await f1.waitForSelector('#share',{timeout:15000});
// friend2 via room list (only broker A)
const f2=await mk('f2',[A[0]],'Miguel');await f2.goto(URL);await f2.waitForSelector('#rooms [data-j]',{timeout:15000});await f2.click('#rooms [data-j]');await f2.waitForSelector('#share');
await h.waitForTimeout(1500);
console.log('seats',JSON.stringify((await h.evaluate(()=>__ric.state().seats)).map(x=>x.name)));
await h.click('[data-bot]');await h.waitForTimeout(800);await h.screenshot({path:'lobby.png'});
for(const q of [h,f1,f2]){await q.$eval('#ready',e=>e.click());await h.waitForTimeout(700)}await h.waitForTimeout(800);await f1.click('#start');
let hands=0;const P=[h,f1,f2];
await h.waitForTimeout(4000);await f1.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>true});document.dispatchEvent(new Event('visibilitychange'))});await h.waitForTimeout(6000);const t0=Date.now();await f1.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>false});document.dispatchEvent(new Event('visibilitychange'))});await f1.waitForFunction(()=>document.querySelector('#hand .card'),null,{timeout:20000});console.log('wake ms',Date.now()-t0);await f2.goto(URL);const t1=Date.now();await f2.waitForFunction(()=>document.querySelector('#hand .card'),null,{timeout:30000});console.log('rejoin ms',Date.now()-t1);
for(let i=0;i<1200;i++){await h.waitForTimeout(200);
 for(const p of P){const ok=await p.$('#hand .card.ok');if(ok){await ok.evaluate(e=>e.click()).catch(()=>{});break}}
 if(i===8)await f2.screenshot({path:'game.png'});
 const nx=await f2.$('#nexth');if(nx){hands++;if(hands===1)await f2.screenshot({path:'sum.png'});if(hands>=1)break;await nx.click();await h.waitForTimeout(500)}}
const st=await Promise.all(P.map(p=>p.evaluate(()=>{const r=__ric.state();return r.rev+' '+JSON.stringify(r.g.scores)+' hist'+r.g.hist.length})));
console.log(st,errs);process.exit(0)})();
