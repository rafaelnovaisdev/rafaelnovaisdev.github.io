const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:844}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.route(/fonts\./,r=>r.abort());await p.route(/broker|hivemq|emqx/,r=>r.abort());
await p.addInitScript(()=>localStorage.setItem('ric-nome','Rafa'));
await p.goto('file:///home/user/ricardina/app/index.html');await p.click('#solo');
let shot=0;
for(let i=0;i<300;i++){await p.waitForTimeout(250);
 const n=await p.$$eval('.tc',x=>x.length);
 if(n===4&&shot===0){await p.waitForTimeout(1500);await p.screenshot({path:'g5.png'});shot=1}
 if(n===2&&shot===1){await p.waitForTimeout(600);await p.screenshot({path:'g6.png'});shot=2}
 const ok=await p.$('#hand .card.ok');if(ok)await ok.click();
 if(await p.$('#lastb')&&shot===2){await p.click('#lastb');await p.waitForTimeout(600);await p.screenshot({path:'g7.png'});break}}
console.log(errs);await b.close()})();
