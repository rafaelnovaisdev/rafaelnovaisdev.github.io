const {chromium}=require('playwright');
const URL='http://127.0.0.1:8787/';
(async()=>{const b=await chromium.launch({args:['--disable-features=LocalNetworkAccessChecks']});const errs=[];
const mk=async(n,name,tg)=>{const c=await b.newContext({viewport:{width:390,height:844}});const p=await c.newPage();p.on('pageerror',e=>errs.push(n+':'+e.message));
 await p.route(/fonts\.(googleapis|gstatic)/,r=>r.abort());await p.addInitScript(([nm,tg])=>{localStorage.setItem('ric-nome',nm);if(tg)localStorage.setItem('ric-tg',tg)},[name,tg]);return p};
const h=await mk('h','Rafa','30');await h.goto(URL);await h.waitForSelector('#create:not([disabled])');
await h.click('#pubseg [data-p="1"]');await h.click('#create');await h.waitForSelector('#share',{timeout:10000});
const code=await h.evaluate(()=>location.hash.slice(1));console.log('code',code);
const f1=await mk('f1','Joao');await f1.goto(URL+'#'+code);await f1.waitForSelector('#share',{timeout:10000});
const f2=await mk('f2','Miguel');await f2.goto(URL);await f2.waitForSelector('#rooms [data-j]',{timeout:15000});await f2.click('#rooms [data-j]');await f2.waitForSelector('#share',{timeout:10000});
await h.waitForTimeout(800);
console.log('seats',JSON.stringify((await h.evaluate(()=>__ric.state().seats)).map(x=>x.name)));
await h.$eval('[data-bot]',e=>e.click());await h.waitForTimeout(600);
for(const q of [h,f1,f2]){await q.$eval('#ready',e=>e.click());await h.waitForTimeout(400)}
await h.waitForTimeout(600);await h.$eval('#start',e=>e.click());
await h.waitForSelector('#hand .card',{timeout:10000});
const hid=await f1.evaluate(()=>{const r=__ric.state(),m=r.seats.findIndex(x=>x.id&&r.g.hands);return r.g.hands.map(h=>h.filter(c=>c==='X').length)});console.log('hidden counts f1',hid);
const P=[h,f1,f2];let reacted=false,left=false;
for(let i=0;i<3000;i++){await h.waitForTimeout(150);
 for(const p of P){if(p.isClosed())continue;const ok=await p.$('#hand .card.ok');if(ok){await ok.evaluate(e=>e.click()).catch(()=>{});break}}
 if(!reacted&&i>20){reacted=true;await f1.$eval('#rxb',e=>e.click());await f1.$eval('#rxp button',e=>e.click());await h.waitForTimeout(300);console.log('bubble on host',await h.$$eval('.rxbub',x=>x.length))}
 if(!left&&i===60){left=true;await f2.context().setOffline(true);console.log('f2 offline')}
 if(i===500){await f2.context().setOffline(false);await f2.evaluate(()=>dispatchEvent(new Event('online')));console.log('f2 online')}
 if(i===560)console.log('f2 seat',await h.evaluate(()=>JSON.stringify(__ric.state().seats.map(x=>x.name+(x.bot?'*':'')))))
 for(const p of P){if(p.isClosed())continue;const nx=await p.$('#nexth');if(nx)await nx.evaluate(e=>e.click()).catch(()=>{});const lb=await p.$('#lobby');if(lb){await lb.evaluate(e=>e.click()).catch(()=>{})}}
 if(i%100===0)console.log(i,await h.evaluate(()=>{const r=__ric.state(),g=r.g;return g?[r.status,g.hand,g.tricks,g.phase,g.turn,JSON.stringify(g.scores),g.over].join(' '):r.status}));const st=await h.evaluate(()=>__ric.state().status);if(st==='lobby'&&i>50)break}
const s=await Promise.all([h,f1].map(p=>p.evaluate(()=>{const r=__ric.state();return r.status+' '+JSON.stringify(r.lastRes)})));console.log(s);
const lbd=await (await fetch(URL+'api/leaderboard')).json();console.log('ranking',JSON.stringify(lbd.rows.map(r=>[r.name,r.elo,r.games])));
console.log('errs',errs);await b.close()})();
