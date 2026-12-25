/* Ricardina — regras partilhadas (app + servidor). Não usar DOM aqui. */
const SY={S:'♠',H:'♥',D:'♦',C:'♣'},RK={11:'J',12:'Q',13:'K',14:'A'},QC='C12',ORD='CDSH',NAMES={S:'espadas',H:'copas',D:'ouros',C:'paus'};
const st=c=>c[0],rk=c=>+c.slice(1),pt=c=>c===QC?10:st(c)==='H'?1:0,lb=c=>RK[rk(c)]||rk(c);
const HAND=10,BOTS=['Zé','Rosa','Tó','Lena','Quim','Fátima'];
function shuffle(a){for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a}
const PW={14:10,7:9,13:8,11:7,12:6,6:5,5:4,4:3,3:2,2:1},pw=c=>PW[rk(c)];
function sortH(h){return h.sort((a,b)=>ORD.indexOf(st(a))-ORD.indexOf(st(b))||pw(b)-pw(a))}
function legal(h,t,first){
  if(t.length){const L=st(t[0].c),f=h.filter(c=>st(c)===L);if(f.length)return f}
  if(first&&!t.length){const n=h.filter(c=>st(c)!=='H');if(n.length)return n}
  return h.slice()}
function winIdx(t){const L=st(t[0].c);let b=0;t.forEach((x,i)=>{if(st(x.c)===L&&pw(x.c)>pw(t[b].c))b=i});return b}
function deal(g){const d=[];for(const s of ORD)for(let r=2;r<=14;r++)if(r<8||r>10)d.push(s+r);shuffle(d);g.hands=[0,1,2,3].map(i=>sortH(d.slice(i*HAND,i*HAND+HAND)));g.trick=[];g.taken=[0,0,0,0];g.tricks=0;g.nx=[];g.turn=(g.dealer+1)%4;g.phase='play';g.last=null;g.broken=false;g.qOut=false;g.won=[0,0,0,0];g.notes=null;g.log=[]}
function newGame(target){const g={id:Date.now().toString(36)+Math.random().toString(36).slice(2,6),scores:[0,0,0,0],dealer:Math.random()*4|0,hand:1,hist:[],target,over:false};deal(g);return g}
function play(g,s,c){
  if(!g||g.phase!=='play'||g.turn!==s)return false;
  const h=g.hands[s];if(!legal(h,g.trick,g.tricks===0).includes(c))return false;
  h.splice(h.indexOf(c),1);g.trick.push({s,c});if(st(c)==='H')g.broken=true;if(c===QC)g.qOut=true;
  if(g.trick.length<4){g.turn=(s+1)%4;return true}
  const w=g.trick[winIdx(g.trick)].s,p=g.trick.reduce((a,x)=>a+pt(x.c),0);
  g.taken[w]+=p;g.won[w]++;g.tricks++;g.last={id:g.hand+'-'+g.tricks,t:g.trick,w,p};(g.log=g.log||[]).push({t:g.trick,w,p});g.trick=[];g.turn=w;
  if(g.tricks===HAND){
    const add=g.taken.slice(),notes=['','','',''],moon=g.taken.indexOf(20);
    if(moon>=0){for(let i=0;i<4;i++){add[i]=i===moon?0:20;notes[i]=i===moon?'Fez a Ricardina!':'+20 (Ricardina)'}}
    else for(let i=0;i<4;i++)if(!g.won[i]){add[i]+=10;notes[i]=(notes[i]?notes[i]+' · ':'')+'sem mãos +10'}
    g.notes=notes;g.scores=g.scores.map((x,i)=>x+add[i]);g.hist.push(add);g.phase='sum';if(Math.max(...g.scores)>=g.target)g.over=true}
  return true}
function moonBy(g){if(!g||g.phase!=='play')return -1;const h=[0,1,2,3].filter(i=>g.taken[i]>0);return h.length===1&&g.taken[h[0]]>=12?h[0]:-1}
function nextHand(g){if(!g||g.phase!=='sum'||g.over)return false;g.dealer=(g.dealer+1)%4;g.hand++;deal(g);return true}
function botBest(g,s){
  const h=g.hands[s],t=g.trick,L=legal(h,t,g.tricks===0);
  if(L.length===1)return L[0];
  const asc=(a,b)=>pw(a)-pw(b),desc=(a,b)=>pw(b)-pw(a);
  const holders=[0,1,2,3].filter(i=>g.taken[i]>0),moonOpen=holders.length<=1;
  const threat=holders.length===1&&holders[0]!==s&&(g.taken[holders[0]]>=4||g.tricks>=3)?holders[0]:-1;
  const qOut=g.qOut||t.some(x=>x.c===QC),haveQ=h.includes(QC);
  const stop=c=>pw(c)>=9,cnt=x=>h.filter(c=>st(c)===x).length;
  const hiClub=c=>st(c)==='C'&&!qOut&&!haveQ&&pw(c)>pw(QC);
  if(!t.length){
    let o=L.filter(c=>c!==QC);if(!o.length)return L[0];
    if(haveQ){const o2=o.filter(c=>st(c)!=='C');if(o2.length)o=o2}
    if(!qOut&&!haveQ){const lc=o.filter(c=>st(c)==='C'&&pw(c)<pw(QC)).sort(asc);if(lc.length&&Math.random()<.65)return lc[0]}
    if(threat>=0){const hs=o.filter(c=>st(c)==='H'&&stop(c));if(hs.length)return hs[0]}
    const keep=moonOpen&&g.tricks<7;
    const pool=keep&&o.some(c=>!stop(c))?o.filter(c=>!stop(c)):o;
    return pool.slice().sort((a,b)=>pw(a)-pw(b)||cnt(st(a))-cnt(st(b)))[0]}
  const led=st(t[0].c),wi=winIdx(t),win=t[wi].c,winner=t[wi].s,last=t.length===3,tp=t.reduce((a,x)=>a+pt(x.c),0);
  if(st(L[0])===led){
    const beat=L.filter(c=>pw(c)>pw(win)).sort(asc),under=L.filter(c=>pw(c)<pw(win)).sort(asc);
    if(threat>=0&&winner===threat&&beat.length&&(tp>0||led==='H'||!last)){const b=beat.filter(c=>c!==QC);if(b.length)return b[b.length>1&&!last?b.length-1:0]}
    if(L.includes(QC)&&pw(win)>pw(QC)&&winner!==threat)return QC;
    const uq=under.filter(c=>c!==QC);if(uq.length)return uq[uq.length-1];
    const nq=beat.filter(c=>c!==QC);
    if(last)return nq.length?(tp===0?nq[nq.length-1]:nq[0]):beat[0];
    return nq.length?nq[0]:L[0]}
  const toThreat=threat>=0&&winner===threat;
  if(!toThreat){
    if(L.includes(QC))return QC;
    const hs=L.filter(c=>st(c)==='H').sort(desc);
    if(hs.length&&!(moonOpen&&holders[0]===winner&&g.tricks>=2))return hs[0]}
  const cand=L.filter(c=>c!==QC&&!(toThreat&&st(c)==='H'));
  const pool=cand.length?cand:L.filter(c=>c!==QC).length?L.filter(c=>c!==QC):L;
  const score=c=>pw(c)+(hiClub(c)?6:0)-(moonOpen&&g.tricks<7&&stop(c)&&!hiClub(c)?9:0)+(cnt(st(c))<=2?1.5:0)+(st(c)==='H'?2:0);
  return pool.slice().sort((a,b)=>score(b)-score(a))[0]}
// nível: 'easy' | 'normal' | 'hard'
function bot(g,s,lvl='hard'){const L=legal(g.hands[s],g.trick,g.tricks===0);if(L.length===1)return L[0];
  const r=lvl==='easy'?.6:lvl==='normal'?.2:0;
  if(Math.random()<r){const o=L.filter(c=>c!==QC);const p=o.length?o:L;return p[Math.random()*p.length|0]}
  return botBest(g,s)}

export {SY,RK,QC,ORD,NAMES,st,rk,pt,lb,HAND,BOTS,shuffle,PW,pw,sortH,legal,winIdx,deal,newGame,play,moonBy,nextHand,bot,botBest};
