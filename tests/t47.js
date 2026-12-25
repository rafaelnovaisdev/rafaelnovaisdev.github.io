const {chromium,devices}=require('playwright');
(async()=>{const errs=[];const b=await chromium.launch();
for(const dn of ['iPhone SE','Pixel 5','Galaxy S9+','iPhone 12','Galaxy S5','Pixel 7','iPhone 14 Pro Max','Galaxy S8']){const c=await b.newContext({...devices[dn]});const p=await c.newPage();p.on('pageerror',e=>errs.push(dn+e.message));
await p.route(/fonts\./,r=>r.abort());await p.route(/broker|hivemq|emqx/,r=>r.abort());
await p.addInitScript(()=>localStorage.setItem('ric-nome','Rafa'));
await p.goto('file:///home/user/ricardina/app/index.html');await p.click('#solo');await p.waitForTimeout(3500);
const r=await p.evaluate(()=>{const se=document.scrollingElement;const h=document.querySelector('#hand');const hr=h.getBoundingClientRect();const cards=[...document.querySelectorAll('#hand .card')].map(e=>e.getBoundingClientRect().bottom);return {sh:se.scrollHeight,ih:innerHeight,sw:se.scrollWidth,iw:innerWidth,handBottom:Math.round(Math.max(...cards)),app:Math.round(document.querySelector('#app').getBoundingClientRect().height)}});
console.log(dn,JSON.stringify(r));await p.screenshot({path:'dv_'+dn.replace(/ /g,'')+'.png'});await c.close()}
console.log(errs);await b.close()})();
