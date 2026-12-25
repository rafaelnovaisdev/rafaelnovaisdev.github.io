const {chromium}=require('playwright');const URL='http://127.0.0.1:8787/';
(async()=>{const b=await chromium.launch();const T=new Set();
const grab=async p=>{const a=await p.evaluate(()=>{const o=[];const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;while(n=w.nextNode()){const t=n.nodeValue.trim();if(t&&!/^[\d\s+\-·:/%#]*$/.test(t))o.push(t)}document.querySelectorAll('[placeholder],[aria-label],[title]').forEach(e=>['placeholder','aria-label','title'].forEach(k=>e.getAttribute(k)&&o.push(e.getAttribute(k))));return o});a.forEach(x=>T.add(x))};
const c=await b.newContext({viewport:{width:390,height:844}});const p=await c.newPage();await p.addInitScript(()=>localStorage.setItem('ric-lang','en'));const E=[];p.on('pageerror',e=>E.push(e.message));await p.route(/fonts\./,r=>r.abort());
await p.goto(URL);await p.waitForTimeout(800);await grab(p);await p.screenshot({path:'en_home.png'});await p.evaluate(()=>document.querySelector('details')&&(document.querySelector('details').open=true));await grab(p);
await p.fill('#nm','Rafa');await p.click('#histb');await p.waitForTimeout(400);await grab(p);await p.goto(URL);await p.waitForTimeout(500);
await p.click('#rankb');await p.waitForTimeout(800);await grab(p);await p.goto(URL);await p.waitForTimeout(500);
await p.click('#create');await p.waitForSelector('#share');await p.waitForTimeout(600);await grab(p);
await p.$eval('[data-bot]',e=>e.click());await p.waitForTimeout(300);await grab(p);await p.click('#back').catch(()=>{});await p.waitForTimeout(500);
await p.goto(URL);await p.waitForTimeout(500);await p.click('#solo');
for(let i=0;i<4000;i++){await p.waitForTimeout(60);if(i%5===0)await grab(p);const ok=await p.$('#hand .card.ok');if(ok)await ok.evaluate(e=>e.click()).catch(()=>{});
 if(i%40===0){const s=await p.$('#score');if(s){await s.evaluate(e=>e.click());await p.waitForTimeout(200);await grab(p);const cl=await p.$('#close');if(cl)await cl.evaluate(e=>e.click())}}
 const nx=await p.$('#nexth');if(nx){await grab(p);await nx.evaluate(e=>e.click())}
 if(await p.$('#lobby')||await p.$('#again')){await grab(p);break}}
require('fs').writeFileSync('strings_en.json',JSON.stringify([...T],null,1));console.log(T.size,E);await b.close()})();
