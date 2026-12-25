/* Ricardina — lógica da mesa (lobby + jogo), autoritativa no servidor.
   reduce(room, action, uid, ctx) devolve uma NOVA sala ou null se a ação for inválida.
   ctx: { alive(uid)->bool, now } */
import {newGame,play,nextHand,bot,BOTS,shuffle} from './rules.js';

export const empty=()=>({id:'',name:'',bot:false});
const clone=o=>JSON.parse(JSON.stringify(o));
const rid=()=>'bot'+Math.random().toString(36).slice(2,7);

export function cleanName(s){
  s=String(s||'').replace(/[\u0000-\u001f\u007f<>]/g,'').replace(/\s+/g,' ').trim().slice(0,14);
  const bad=/(nigg|fagg|hitler|nazi|pedo|rape|viola[cç]|preto de merda|retardad|maric[aã]o|paneleir)/i;
  return !s||bad.test(s.normalize('NFD').replace(/[\u0300-\u036f]/g,''))?'Jogador':s}

export function newRoom(code,uid,name,target,opt={}){
  return {code,host:uid,hostName:cleanName(name),status:'lobby',target:[30,50,100].includes(+target)?+target:50,
    seats:[{id:uid,name:cleanName(name),bot:false,av:opt.av||''},empty(),empty(),empty()],
    g:null,rev:0,w:'',pub:!!opt.pub,mm:!!opt.mm,lvl:opt.lvl||'normal',created:Date.now(),kicked:[]}}

const botName=r=>{const used=r.seats.map(x=>x.name);return shuffle(BOTS.slice()).find(v=>!used.includes(v))||'Bot'};
const humans=r=>r.seats.filter(x=>x.id&&!x.bot);

export function toLobby(n,ctx){
  const g=n.g;
  if(g){const o=[0,1,2,3].sort((a,b)=>g.scores[a]-g.scores[b]);n.lastRes=o.map(i=>({name:n.seats[i].name,score:g.scores[i],bot:!!n.seats[i].bot}))}
  n.g=null;n.status='lobby';
  n.seats=n.seats.map(x=>x.bot?(x.was&&ctx.alive(x.was)?{id:x.was,name:x.name0||x.name,bot:false,ready:false}:{...x,ready:true}):x.id&&ctx.alive(x.id)?{...x,ready:false}:empty());
  if(!humans(n).length)n.status='closed';
  else if(!humans(n).some(x=>x.id===n.host)){const h=humans(n)[0];n.host=h.id;n.hostName=h.name}
  return n}

export function reduce(room,a,uid,ctx){
  if(!room||!a||typeof a.t!=='string')return null;
  const n=clone(room),i=n.seats.findIndex(x=>x.id===uid),isHost=uid===n.host,g=n.g,sys=uid==='@server';
  const okK=k=>Number.isInteger(k)&&k>=0&&k<4;
  switch(a.t){
    case 'seat':{
      if((n.kicked||[]).includes(uid))return null;
      if(i>=0){if(a.name){n.seats[i].name=cleanName(a.name)}if(a.av!==undefined)n.seats[i].av=String(a.av).slice(0,8);return n}
      // voltar ao lugar que um bot está a ocupar por mim
      const back=n.seats.findIndex(x=>x.bot&&x.was===uid);
      if(back>=0){n.seats[back]={id:uid,name:n.seats[back].name0||cleanName(a.name),bot:false,av:n.seats[back].av||''};if(n.quit)n.quit=n.quit.filter(x=>x!==uid);if(g&&g.away)delete g.away[uid];return n}
      if(n.status!=='lobby')return null;
      const k=n.seats.findIndex(x=>!x.id);if(k<0)return null;
      n.seats[k]={id:uid,name:cleanName(a.name),bot:false,av:String(a.av||'').slice(0,8)};return n}
    case 'leave':{
      if(i<0)return null;
      if(n.status==='lobby'){n.seats[i]=empty();if(!humans(n).length)n.status='closed';else if(isHost){const h=humans(n)[0];n.host=h.id;n.hostName=h.name}return n}
      const s=n.seats[i];n.seats[i]={id:rid(),name:s.name,name0:s.name,bot:true,was:uid,av:s.av||'',left:true};
      (n.quit=n.quit||[]).includes(uid)||n.quit.push(uid);
      if(!humans(n).length)n.status='closed';else if(isHost){const h=humans(n)[0];n.host=h.id;n.hostName=h.name}
      return n}
    case 'close':if(!isHost)return null;n.status='closed';return n;
    case 'addBot':{if(i<0||n.status!=='lobby'||!okK(a.k)||n.seats[a.k].id)return null;n.seats[a.k]={id:rid(),name:botName(n),bot:true,ready:true,lvl:['easy','normal','hard'].includes(a.lvl)?a.lvl:n.lvl};return n}
    case 'rmBot':{if(i<0||n.status!=='lobby'||!okK(a.k)||!n.seats[a.k].bot)return null;n.seats[a.k]=empty();return n}
    case 'kick':{
      if(!isHost||!okK(a.k))return null;const x=n.seats[a.k];if(!x.id||x.bot||x.id===uid)return null;
      n.kicked=[...(n.kicked||[]),x.id];
      n.seats[a.k]=n.status==='lobby'?empty():{id:rid(),name:x.name,bot:true};return n}
    case 'target':{if(i<0||n.status!=='lobby'||![30,50,100].includes(+a.v))return null;n.target=+a.v;n.seats=n.seats.map(x=>x.bot?x:{...x,ready:false});return n}
    case 'ready':{if(i<0||n.status!=='lobby')return null;n.seats[i].ready=!!a.v;return n}
    case 'start':{
      if(n.status!=='lobby')return null;
      if(!sys&&i<0)return null;
      if(sys)n.seats.forEach((x,k)=>{if(!x.id)n.seats[k]={id:rid(),name:botName(n),bot:true,ready:true,lvl:n.lvl}});
      if(!n.seats.every(x=>x.id)||(!sys&&!n.seats.every(x=>x.bot||x.ready)))return null;
      n.status='playing';n.g=newGame(n.target);n.quit=[];return n}
    case 'play':{if(n.status!=='playing'||!g||i<0||g.turn!==i)return null;if(!play(g,i,a.c))return null;return n}
    case 'auto':{ // servidor joga pelo jogador da vez (bot, ausente ou tempo esgotado)
      if(!sys||n.status!=='playing'||!g||g.phase!=='play')return null;
      const k=g.turn,s=n.seats[k];if(!play(g,k,bot(g,k,s.bot?(s.lvl||n.lvl):'hard')))return null;
      if(!s.bot&&a.timeout)(g.afk=g.afk||[]).push(s.id);
      if(!s.bot&&!ctx.alive(s.id)){g.away=g.away||{};g.away[s.id]=(g.away[s.id]||0)+1;
        if(g.away[s.id]>=2)n.seats[k]={id:rid(),name:s.name,name0:s.name,bot:true,was:s.id,av:s.av||'',lvl:'hard'}}
      return n}
    case 'next':{
      if(n.status!=='playing'||!g||g.phase!=='sum'||g.over)return null;
      if(!sys){if(i<0)return null;g.nx=[...new Set([...(g.nx||[]),uid])]}
      const hs=humans(n).filter(x=>ctx.alive(x.id));
      if(sys||hs.every(x=>(g.nx||[]).includes(x.id))){nextHand(g)}
      return n}
    case 'seen':{
      if(n.status!=='playing'||!g||!g.over)return null;
      if(!sys){if(i<0)return null;g.seen=[...new Set([...(g.seen||[]),uid])]}
      const hs=humans(n).filter(x=>ctx.alive(x.id));
      if(sys||hs.every(x=>(g.seen||[]).includes(x.id)))return toLobby(n,ctx);
      return n}
    case 'again':{if(i<0||!g||!g.over)return null;n.g=newGame(n.target);return n}
    case 'lvl':{if(!isHost||!['easy','normal','hard'].includes(a.v))return null;n.lvl=a.v;n.seats=n.seats.map(x=>x.bot?{...x,lvl:a.v}:x);return n}
    case 'pub':{if(!isHost||n.status!=='lobby')return null;n.pub=!!a.v;return n}
  }
  return null}

/* Quando é que o servidor tem de agir sozinho? devolve {a, at} ou null */
export function nextDue(r,ctx,since){
  const now=ctx.now,g=r.g;
  if(r.status==='lobby'){
    if(r.mm){const hs=humans(r).length;if(hs===4)return {a:{t:'start'},at:now+1500};if(hs)return {a:{t:'start'},at:(r.created||now)+20000}}
    return null}
  if(r.status!=='playing'||!g)return null;
  if(g.phase==='play'){
    const s=r.seats[g.turn];
    if(s.bot)return {a:{t:'auto'},at:since+(g.trick.length===0&&g.last?5000:g.tricks===0&&g.trick.length===0?2900:1800)};
    if(!ctx.alive(s.id))return {a:{t:'auto'},at:since+12000};
    return {a:{t:'auto',timeout:true},at:since+30500}}
  if(g.phase==='sum'&&!g.over){const hs=humans(r).filter(x=>ctx.alive(x.id));return {a:{t:'next'},at:hs.every(x=>(g.nx||[]).includes(x.id))?since+600:since+300000}}
  if(g.phase==='sum'&&g.over){const hs=humans(r).filter(x=>ctx.alive(x.id));return {a:{t:'seen'},at:hs.every(x=>(g.seen||[]).includes(x.id))?since+800:since+240000}}
  return null}

/* O que cada jogador pode ver: as mãos dos outros ficam escondidas */
export function viewFor(r,uid){
  const v=clone(r);const i=v.seats.findIndex(x=>x.id===uid);
  if(v.g&&v.g.hands)v.g.hands=v.g.hands.map((h,k)=>k===i?h:h.map(()=>'X'));
  v.seats=v.seats.map(x=>{const{was,name0,...y}=x;return y});
  delete v.quit;delete v.kicked;v.kicked=(r.kicked||[]).includes(uid)?[uid]:[];
  return v}
