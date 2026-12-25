const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.route(/fonts\.|broker|hivemq|emqx/,r=>r.abort());
await p.goto('file:///home/user/ricardina/app/index.html');
console.log(await p.evaluate(()=>{const R=window.__ric;let dis=0,bad=0,h1=0,later=0,follow=0;
for(let k=0;k<300;k++){const g=R.newGame(100);let n=0;while(!g.over&&n<9000){n++;if(g.phase==='sum'){R.nextHand(g);continue}
 const s=g.turn,h=g.hands[s],c=R.bot(g,s),first=g.tricks===0;
 if(first&&!g.trick.length&&c[0]==='H'&&h.some(x=>x[0]!=='H'))h1++;if(first&&g.trick.length&&(c[0]==='H'||c==='C12')&&!h.some(x=>x[0]===g.trick[0].c[0]))dis++;
 if(!first&&!g.trick.length&&c[0]==='H')later++;
 if(g.trick.length&&c[0]!==g.trick[0].c[0]&&h.some(x=>x[0]===g.trick[0].c[0]))follow++;
 if(!R.play(g,s,c)){bad++;break}}}
const g=R.newGame(50);g.hands[g.turn]=['H5','S2'];const g2=R.newGame(50);g2.hands[g2.turn]=['S5','D2'];R.play(g2,g2.turn,'S5');g2.hands[g2.turn]=['H4','D3'];const disOk=R.play(g2,g2.turn,'H4');const rej=!R.play(JSON.parse(JSON.stringify(g)),g.turn,'H5');
return {dis,bad,h1,follow,heartLeadsLater:later,firstTrickHeartRejected:rej,firstTrickDiscardHeartOk:disOk}}),errs);
await b.close()})();
