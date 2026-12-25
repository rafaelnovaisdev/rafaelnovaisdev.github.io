/* Ricardina — servidor (Cloudflare Workers + Durable Objects + D1)
   /t/<CODE>        WebSocket de uma mesa (Durable Object "Table", uma por código)
   /api/quick       jogo rápido: devolve o código de uma mesa com lugar
   /api/tables      mesas públicas à espera
   /api/leaderboard ranking global ou de amigos
   /api/profile     nível e estatísticas de um jogador
   resto            ficheiros estáticos da app (dist/) */
import {reduce,newRoom,nextDue,viewFor,cleanName,empty} from '../shared/room.js';

const J=(o,s=200)=>new Response(JSON.stringify(o),{status:s,headers:{'content-type':'application/json','access-control-allow-origin':'*','cache-control':'no-store'}});
const CODE=/^[A-Z]{4}$/;
const A='ABCDEFGHJKLMNPQRSTUVWXYZ';
const newCode=()=>{let c='';for(let i=0;i<4;i++)c+=A[Math.random()*A.length|0];return c};
async function pidOf(key){const d=await crypto.subtle.digest('SHA-256',new TextEncoder().encode('ric:'+key));return 'p'+[...new Uint8Array(d)].slice(0,6).map(b=>b.toString(16).padStart(2,'0')).join('')}
const REACT=['😂','😱','🔥','💩','👏','😭','🙏','😎','🤡','💀','Toma!','Fugiu!','Bora!','Ai…'];

export default {
  async fetch(req,env){
    const u=new URL(req.url),p=u.pathname;
    if(req.method==='OPTIONS')return new Response(null,{headers:{'access-control-allow-origin':'*','access-control-allow-methods':'GET,POST','access-control-allow-headers':'content-type'}});
    let m=p.match(/^\/t\/([A-Z]{4})$/);
    if(m){if(req.headers.get('Upgrade')!=='websocket')return J({e:'ws'},426);return env.TABLE.get(env.TABLE.idFromName(m[1])).fetch(req)}
    if(p==='/api/quick'&&req.method==='POST')return env.MM.get(env.MM.idFromName('mm')).fetch(new Request('https://mm/quick',{method:'POST',body:await req.text()}));
    if(p==='/api/tables')return env.MM.get(env.MM.idFromName('mm')).fetch('https://mm/list');
    if(p==='/api/leaderboard')return leaderboard(env,u.searchParams.get('scope')||'global',u.searchParams.get('key')||'');
    if(p==='/api/profile')return profile(env,u.searchParams.get('key')||'');
    if(p==='/api/err'&&req.method==='POST'){const t=(await req.text()).slice(0,800);console.log('client-error',t);return J({ok:true})}
    if(p==='/api/health')return J({ok:true,t:Date.now()});
    if(env.ASSETS)return env.ASSETS.fetch(req);
    return J({e:'notfound'},404)}};

/* ---------------- ranking (D1) ---------------- */
async function leaderboard(env,scope,key){
  if(!env.DB)return J({rows:[],off:true});
  let rows;
  if(scope==='friends'&&key){const pid=await pidOf(key);
    rows=(await env.DB.prepare(`SELECT pid,name,elo,games,wins FROM players WHERE pid=?1 OR pid IN (SELECT b.pid FROM game_players a JOIN game_players b ON a.game_id=b.game_id WHERE a.pid=?1) ORDER BY elo DESC LIMIT 100`).bind(pid).all()).results;
    return J({rows,me:pid})}
  rows=(await env.DB.prepare(`SELECT pid,name,elo,games,wins FROM players WHERE games>=1 ORDER BY elo DESC LIMIT 100`).all()).results;
  return J({rows,me:key?await pidOf(key):null})}
async function profile(env,key){
  if(!env.DB||!key)return J({off:true});const pid=await pidOf(key);
  const p=await env.DB.prepare(`SELECT pid,name,elo,games,wins,ric,quits FROM players WHERE pid=?`).bind(pid).first();
  const rank=p?(await env.DB.prepare(`SELECT COUNT(*) AS n FROM players WHERE elo>? AND games>=1`).bind(p.elo).first()).n+1:null;
  return J({pid,...(p||{elo:1200,games:0,wins:0}),rank})}

async function recordGame(env,room){
  if(!env.DB||!room.g)return;
  const g=room.g,seats=room.seats;
  const ppl=seats.map((s,i)=>({i,pid:s.bot?(s.was||null):s.id,name:s.name0||s.name,bot:s.bot&&!s.was,score:g.scores[i],quit:(room.quit||[]).includes(s.was||s.id)||!!(s.bot&&s.was)}));
  const humans=ppl.filter(x=>x.pid&&!x.bot);if(!humans.length)return;
  const ids=humans.map(x=>x.pid);
  const cur={};(await env.DB.prepare(`SELECT pid,elo FROM players WHERE pid IN (${ids.map(()=>'?').join(',')})`).bind(...ids).all()).results.forEach(r=>cur[r.pid]=r.elo);
  const elo=x=>x.bot||!x.pid?1200:(cur[x.pid]??1200);
  // pior resultado para quem abandonou
  const eff=x=>x.quit?1e6+x.score:x.score;
  const order=ppl.slice().sort((a,b)=>eff(a)-eff(b));order.forEach((x,k)=>x.place=k+1);
  const K=32;
  for(const a of humans){let d=0;for(const b of ppl){if(a===b)continue;const S=eff(a)<eff(b)?1:eff(a)===eff(b)?.5:0,E=1/(1+10**((elo(b)-elo(a))/400));d+=K/3*(S-E)}if(a.quit)d-=10;a.delta=Math.round(d)}
  const gid=g.id+'-'+room.code,now=Date.now(),st=[];
  st.push(env.DB.prepare(`INSERT OR IGNORE INTO games(id,code,ended,target,data) VALUES(?,?,?,?,?)`).bind(gid,room.code,now,g.target,JSON.stringify({scores:g.scores,names:seats.map(s=>s.name0||s.name),hist:g.hist})));
  for(const x of humans){
    st.push(env.DB.prepare(`INSERT INTO players(pid,name,elo,games,wins,ric,quits,created,last) VALUES(?1,?2,?3,1,?4,0,?5,?6,?6)
      ON CONFLICT(pid) DO UPDATE SET name=?2,elo=elo+?7,games=games+1,wins=wins+?4,quits=quits+?5,last=?6`).bind(x.pid,x.name,1200+x.delta,x.place===1?1:0,x.quit?1:0,now,x.delta));
    st.push(env.DB.prepare(`INSERT OR IGNORE INTO game_players(game_id,pid,place,score,delta) VALUES(?,?,?,?,?)`).bind(gid,x.pid,x.place,x.score,x.delta));
  }
  await env.DB.batch(st);
  return Object.fromEntries(humans.map(x=>[x.pid,x.delta]))}

/* ---------------- Mesa ---------------- */
export class Table{
  constructor(state,env){this.state=state;this.env=env;this.room=null;this.since=Date.now();this.seen={};this.rl=new Map();
    state.blockConcurrencyWhile(async()=>{const s=await state.storage.get(['room','since','seen']);this.room=s.get('room')||null;this.since=s.get('since')||Date.now();this.seen=s.get('seen')||{}})}
  socks(x){return this.state.getWebSockets().filter(w=>{if(w===x||w.readyState>1)return false;try{return w.deserializeAttachment()?.pid}catch(e){return false}})}
  online(){return [...new Set(this.socks().map(w=>w.deserializeAttachment().pid))]}
  alive(id){return this.online().includes(id)||Date.now()-(this.seen[id]||0)<8000}
  ctx(){return {alive:id=>this.alive(id),now:Date.now()}}
  async fetch(req){
    const u=new URL(req.url);
    if(u.pathname==='/init'){ // jogo rápido cria a mesa
      const o=await req.json();if(this.room&&this.room.status!=='closed')return J({e:'exists'},409);
      const r=newRoom(o.code,'','Jogo rápido',o.target||50,{mm:true,pub:false,lvl:o.lvl});r.seats[0]=empty();r.host='';r.hostName='Jogo rápido';
      this.room=r;this.since=Date.now();await this.save();await this.arm();return J({ok:true})}
    const pair=new WebSocketPair();this.state.acceptWebSocket(pair[1]);
    return new Response(null,{status:101,webSocket:pair[0]})}
  async save(){await this.state.storage.put({room:this.room,since:this.since,seen:this.seen})}
  send(ws,o){try{ws.send(JSON.stringify(o))}catch(e){}}
  bcast(){if(!this.room)return;const on=this.online();for(const w of this.socks()){const pid=w.deserializeAttachment().pid;this.send(w,{t:'state',room:viewFor(this.room,pid),you:pid,on})}}
  limited(ws){const k=ws,now=Date.now(),b=this.rl.get(k)||{n:0,t:now};if(now-b.t>2000){b.n=0;b.t=now}b.n++;this.rl.set(k,b);return b.n>30}
  sig(r){const g=r?.g;return g?[r.status,g.hand,g.tricks,g.trick.length,g.phase].join(':'):r?.status}
  async commit(n,by){
    const before=this.room,wasOver=!!before?.g?.over;
    n.rev=(before?.rev||0)+1;n.w=by;n.t=Date.now();
    if(this.sig(n)!==this.sig(before))this.since=Date.now();
    this.room=n;
    if(n.g&&n.g.over&&!wasOver){try{const d=await recordGame(this.env,n);if(d)n.g.elo=d}catch(e){console.log('db',e.message)}}
    await this.save();this.bcast();await this.arm();this.report()}
  report(){const r=this.room;if(!r||!this.env.MM)return;const n=r.seats.filter(x=>x.id&&!x.bot).length;
    this.state.waitUntil(this.env.MM.get(this.env.MM.idFromName('mm')).fetch('https://mm/report',{method:'POST',body:JSON.stringify({code:r.code,hostName:r.hostName,n,target:r.target,pub:r.pub,mm:r.mm,status:r.status,created:r.created})}).catch(()=>{}))}
  async arm(){
    const r=this.room;if(!r)return;
    let at=null;const d=nextDue(r,this.ctx(),this.since);if(d)at=d.at;
    // reavaliar quando a ligação de alguém expira
    for(const [id,t] of Object.entries(this.seen)){const x=t+8100;if(x>Date.now()&&!this.online().includes(id))at=at?Math.min(at,x):x}
    if(r.status==='closed'&&!this.socks().length)at=Date.now()+3600e3;
    if(at)await this.state.storage.setAlarm(Math.max(at,Date.now()+20));else await this.state.storage.deleteAlarm()}
  async alarm(){
    const r=this.room;if(!r)return;
    if(r.status==='closed'&&!this.socks().length&&Date.now()-(r.t||0)>3000e3){await this.state.storage.deleteAll();this.room=null;return}
    const d=nextDue(r,this.ctx(),this.since);
    if(d&&d.at<=Date.now()+50){const n=reduce(r,d.a,'@server',this.ctx());if(n){await this.commit(n,'@server');return}}
    this.bcast();await this.arm()}
  async webSocketMessage(ws,msg){
    if(typeof msg!=='string'||msg.length>4000||this.limited(ws))return;
    let m;try{m=JSON.parse(msg)}catch(e){return}
    const at=ws.deserializeAttachment()||{};
    if(m.t==='ping')return this.send(ws,{t:'pong'});
    if(m.t==='hello'){
      if(typeof m.key!=='string'||m.key.length<8||!CODE.test(m.code||''))return this.send(ws,{t:'err',e:'bad'});
      const pid=await pidOf(m.key);ws.serializeAttachment({pid});delete this.seen[pid];
      let r=this.room;
      if(m.create){
        if(r&&r.status!=='closed'&&r.host!==pid)return this.send(ws,{t:'err',e:'exists'});
        if(!r||r.status==='closed'){r=newRoom(m.code,pid,m.name,m.create.target,{pub:!!m.create.pub,lvl:m.create.lvl,av:m.av});r.rev=0;this.since=Date.now();this.room=r;await this.commit(JSON.parse(JSON.stringify(r)),pid);return}}
      if(!r||r.status==='closed')return this.send(ws,{t:'err',e:'notfound'});
      if((r.kicked||[]).includes(pid))return this.send(ws,{t:'err',e:'kicked'});
      const n=reduce(r,{t:'seat',name:m.name,av:m.av},pid,this.ctx());
      if(n){if(!n.host){n.host=pid;n.hostName=cleanName(m.name)}await this.commit(n,pid)}else this.bcast();
      return}
    if(!at.pid)return;
    if(m.t==='act'&&m.a){const n=reduce(this.room,m.a,at.pid,this.ctx());if(n){await this.commit(n,at.pid);if(n.status==='closed'||m.a.t==='leave')this.send(ws,{t:'bye'})}else this.send(ws,{t:'state',room:viewFor(this.room,at.pid),you:at.pid,on:this.online()});return}
    if(m.t==='react'&&REACT.includes(m.e)&&this.room){const s=this.room.seats.findIndex(x=>x.id===at.pid);if(s<0)return;const now=Date.now();if(now-(at.lr||0)<1200)return;ws.serializeAttachment({...at,lr:now});
      for(const w of this.socks())this.send(w,{t:'react',s,e:m.e});return}}
  async webSocketClose(ws){let pid;try{pid=ws.deserializeAttachment()?.pid}catch(e){}
    if(pid&&!this.socks(ws).some(w=>w.deserializeAttachment().pid===pid)){this.seen[pid]=Date.now();await this.save()}
    try{ws.close()}catch(e){}
    this.bcast();await this.arm()}
  async webSocketError(ws){return this.webSocketClose(ws)}}

/* ---------------- Jogo rápido + lista de mesas ---------------- */
export class MM{
  constructor(state,env){this.state=state;this.env=env;this.t={};state.blockConcurrencyWhile(async()=>{this.t=(await state.storage.get('t'))||{}})}
  prune(){const now=Date.now();for(const [c,x] of Object.entries(this.t))if(x.status==='closed'||now-x.seen>15*60e3)delete this.t[c]}
  async fetch(req){
    const u=new URL(req.url);this.prune();
    if(u.pathname==='/report'){const o=await req.json();this.t[o.code]={...(this.t[o.code]||{}),...o,seen:Date.now()};await this.state.storage.put('t',this.t);return J({ok:true})}
    if(u.pathname==='/list'){const now=Date.now();return J({tables:Object.values(this.t).filter(x=>x.pub&&x.status==='lobby'&&x.n<4&&now-x.seen<5*60e3).map(({code,hostName,n,target})=>({code,hostName,n,target}))})}
    if(u.pathname==='/quick'){let o={};try{o=JSON.parse(await req.text()||'{}')}catch(e){}
      const lvl=['easy','normal','hard'].includes(o.lvl)?o.lvl:'normal',now=Date.now();
      const open=Object.values(this.t).filter(x=>x.mm&&x.status==='lobby'&&x.n<4&&now-(x.created||x.seen)<16000).sort((a,b)=>b.n-a.n)[0];
      if(open){open.n++;await this.state.storage.put('t',this.t);return J({code:open.code})}
      for(let k=0;k<8;k++){const code=newCode();if(this.t[code])continue;
        const r=await this.env.TABLE.get(this.env.TABLE.idFromName(code)).fetch('https://t/init',{method:'POST',body:JSON.stringify({code,lvl,target:50})});
        if(r.ok){this.t[code]={code,mm:true,status:'lobby',n:1,created:now,seen:now,target:50};await this.state.storage.put('t',this.t);return J({code})}}
      return J({e:'busy'},503)}
    return J({e:'notfound'},404)}}
