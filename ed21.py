p='app/index.html';s=open(p).read()
def R(a,b,c=1):
    global s
    assert s.count(a)==c,(a[:80],s.count(a));s=s.replace(a,b)
# config hook
R("<script>\n{\n","<script>/*@CONFIG*/</script>\n<script>\n{\n")
# WS core, after utilities (after myName)
R("const myName=()=>((ls.get('ric-nome')||'').trim()||'Jogador').slice(0,14);",
"""const myName=()=>((ls.get('ric-nome')||'').trim()||'Jogador').slice(0,14);
/* ---------- servidor próprio (WebSocket) ---------- */
const WS=!!window.RIC_SERVER,SRV=WS?(window.RIC_SERVER==='same'?location.origin:String(window.RIC_SERVER).replace(/\\/$/,'')):'';
const KEY=ls.get('ric-key')||(()=>{const k=(crypto.randomUUID?crypto.randomUUID():Math.random().toString(36).slice(2)+Date.now().toString(36)+Math.random().toString(36).slice(2));ls.set('ric-key',k);return k})();
let sock=null,sockCode=null,sockCreate=null,sockTry=0,sockT=null,onSet=new Set(),lastPong=0;
function wsOpen(c,create){
  if(!WS)return;clearTimeout(sockT);
  if(sock){try{sock.onclose=null;sock.close()}catch(e){}}
  sockCode=c;if(create!==undefined)sockCreate=create;
  const s=new WebSocket(SRV.replace(/^http/,'ws')+'/t/'+c);sock=s;
  s.onopen=()=>{sockTry=0;lastPong=Date.now();s.send(JSON.stringify({t:'hello',key:KEY,code:c,name:myName(),av:ls.get('ric-av')||'',create:sockCreate||undefined}));netUI()};
  s.onmessage=e=>{let m;try{m=JSON.parse(e.data)}catch(x){return}lastPong=Date.now();
    if(m.t==='state'){if(sockCode!==c)return;sockCreate=null;me=m.you;onSet=new Set(m.on||[]);(m.on||[]).forEach(id=>seen[id]=Date.now());syncOk();room=m.room;onRoom()}
    else if(m.t==='err'){if(m.e==='exists'&&sockCreate){const A='ABCDEFGHJKLMNPQRSTUVWXYZ';let n='';for(let i=0;i<4;i++)n+=A[Math.random()*A.length|0];enter(n);return}
      sockCode=null;toast(m.e==='kicked'?'Foste expulso da mesa':m.e==='notfound'?'Sala '+c+' não encontrada':'Erro');goHome()}
    else if(m.t==='react')showReact(m.s,m.e)};
  s.onclose=()=>{netUI();if(sockCode!==c)return;sockT=setTimeout(()=>{if(sockCode===c)wsOpen(c)},Math.min(8000,400*2**sockTry++))}}
function wsClose(){sockCode=null;sockCreate=null;clearTimeout(sockT);if(sock){try{sock.onclose=null;sock.close()}catch(e){}}sock=null}
function send(a){if(sock&&sock.readyState===1){sock.send(JSON.stringify({t:'act',a}));return true}toast('A ligar…');if(sockCode)wsOpen(sockCode);return false}
setInterval(()=>{if(WS&&sock&&sock.readyState===1&&!document.hidden){sock.send('{"t":"ping"}');if(Date.now()-lastPong>12000&&sockCode)wsOpen(sockCode)}},5000);
const REACTS=['😂','😱','🔥','💩','👏','😭','🙏','😎','🤡','💀','Toma!','Fugiu!','Bora!','Ai…'];
function showReact(i,e){const m=mySeat(),el=document.querySelector(i===m?'#app .mt':'.seat[data-i="'+i+'"]');if(!el)return;const r=el.getBoundingClientRect(),d=document.createElement('div');d.className='rxbub';d.textContent=e;d.style.left=(r.left+r.width/2)+'px';d.style.top=(r.top+8)+'px';document.body.appendChild(d);setTimeout(()=>d.remove(),2600);if(i===m||true)tone(1046.5,.06,{v:.04})}
function rxUI(){let b=document.getElementById('rxb');const on=WS&&view==='room'&&room?.status==='playing'&&mySeat()>=0;
  if(!on){b&&b.remove();document.getElementById('rxp')?.remove();return}
  if(!b){b=document.createElement('button');b.id='rxb';b.className='rxb';b.setAttribute('aria-label','Reagir');b.textContent='😀';document.body.appendChild(b);
    b.onclick=()=>{let p=document.getElementById('rxp');if(p){p.remove();return}p=document.createElement('div');p.id='rxp';p.className='rxp';p.innerHTML=REACTS.map(e=>`<button>${e}</button>`).join('');document.body.appendChild(p);
      p.querySelectorAll('button').forEach(x=>x.onclick=()=>{if(sock&&sock.readyState===1)sock.send(JSON.stringify({t:'react',e:x.textContent}));p.remove()})}}}
async function api(path,body){const r=await fetch(SRV+path,body?{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)}:{});return r.json()}""")
# alive / online / connect
R("const alive=id=>id===me||Date.now()-(seen[id]||0)<14000;","const alive=id=>id===me||(WS?onSet.has(id):Date.now()-(seen[id]||0)<14000);")
R("function connect(){\n  if(typeof mqtt==='undefined')return;","function connect(){\n  if(WS||typeof mqtt==='undefined')return;")
R("const online=()=>clients.some(c=>c.connected);","const online=()=>WS?navigator.onLine!==false:clients.some(c=>c.connected);")
R("function pub(t,o,retain){","function pub(t,o,retain){if(WS)return;")
R("function netUI(){const d=$('net');if(d){","function netUI(){const d=$('net');if(d&&WS){d.innerHTML=`<span class=\"dot ${online()?'on':''}\"></span>${online()?'Servidor Ricardina':'Sem internet'}`}else if(d){")
R("function write(next){\n","function write(next){\n  if(WS&&!local){console.warn('write em modo servidor');return}\n")
# enter/goHome/create/join/leave
R("  sub(rt('s'));sub(rt('hb'));pub(rt('hb'),{id:me},false)}","  if(WS){wsOpen(c);return}\n  sub(rt('s'));sub(rt('hb'));pub(rt('hb'),{id:me},false)}")
R("  if(code&&!local){unsub(rt('s'));unsub(rt('hb'))}","  if(WS)wsClose();else if(code&&!local){unsub(rt('s'));unsub(rt('hb'))}")
R("  enter(c);wantSeat=true;\n  room={code:c,","  if(WS){sockCreate={target:target(),pub:ls.get('ric-pub')==='1',lvl:ls.get('ric-lvl')||'normal'};enter(c);renderWait('A criar a mesa…');SFX.join();return}\n  enter(c);wantSeat=true;\n  room={code:c,")
R("function leave(){\n","function leave(){\n  if(WS&&!local){if(room&&mySeat()>=0&&(room.status==='lobby'||confirm('Sair do jogo? Um bot fica no teu lugar e perdes pontos de ranking.')))send({t:'leave'});else if(room?.status==='playing'&&mySeat()>=0)return;wantSeat=false;goHome();return}\n")
R("  if(!local&&wantSeat&&room.status==='lobby'&&mySeat()<0","  if(!WS&&!local&&wantSeat&&room.status==='lobby'&&mySeat()<0")
R("  sounds();if(!document.hidden)render();schedule();tensionUpdate()}","  sounds();if(!document.hidden)render();schedule();tensionUpdate();rxUI()}")
R("function schedule(){\n  const g=room?.g;","function schedule(){\n  if(WS&&!local){clearTimeout(timer);timerKey=null;return}\n  const g=room?.g;")
R("if(need==='bot'){if(!play(g2,g2.turn,bot(g2,g2.turn)))return}","if(need==='bot'){if(!play(g2,g2.turn,bot(g2,g2.turn,local?(ls.get('ric-lvl')||'normal'):'hard')))return}")
R("function act(t,c){\n","function act(t,c){\n  if(WS&&!local){send(t==='play'?{t:'play',c}:{t:'next'});return}\n")
R("function heal(now){if(!room||local||view!=='room')return;","function heal(now){if(WS||!room||local||view!=='room')return;")
R("    if(left<=0){const n=clone(room);","    if(left<=0&&!(WS&&!local)){const n=clone(room);")
# lobby handlers
R("$('xclose').onclick=()=>{if(room.host===me){if(!confirm('Fechar a sala para todos?'))return;const n=clone(room)",
  "$('xclose').onclick=()=>{if(WS&&room.host===me){if(!confirm('Fechar a sala para todos?'))return;send({t:'close'});goHome();return}if(room.host===me){if(!confirm('Fechar a sala para todos?'))return;const n=clone(room)")
R("document.querySelectorAll('[data-bot]').forEach(b=>b.onclick=()=>{","document.querySelectorAll('[data-bot]').forEach(b=>b.onclick=()=>{if(WS){send({t:'addBot',k:+b.dataset.bot});SFX.pop();return}")
R("document.querySelectorAll('[data-kick]').forEach(b=>b.onclick=()=>{const k=+b.dataset.kick,x=room.seats[k];if(!confirm('Expulsar '+x.name+'?'))return;",
  "document.querySelectorAll('[data-kick]').forEach(b=>b.onclick=()=>{const k=+b.dataset.kick,x=room.seats[k];if(!confirm('Expulsar '+x.name+'?'))return;if(WS){send({t:'kick',k});SFX.pop();return}")
R("document.querySelectorAll('[data-rm]').forEach(b=>b.onclick=()=>{","document.querySelectorAll('[data-rm]').forEach(b=>b.onclick=()=>{if(WS){send({t:'rmBot',k:+b.dataset.rm});SFX.pop();return}")
R("$('lseg').querySelectorAll('button').forEach(b=>b.onclick=()=>{","$('lseg').querySelectorAll('button').forEach(b=>b.onclick=()=>{if(WS){send({t:'target',v:+b.dataset.v});SFX.pop();return}")
R("if($('ready'))$('ready').onclick=()=>{","if($('ready'))$('ready').onclick=()=>{if(WS){send({t:'ready',v:!meReady});SFX.pop();return}")
R("if($('start'))$('start').onclick=()=>{","if($('start'))$('start').onclick=()=>{if(WS){send({t:'start'});return}")
# game handlers
R("if($('nexth'))$('nexth').onclick=()=>{if(local){act('next');return}","if($('nexth'))$('nexth').onclick=()=>{if(local){act('next');return}if(WS){send({t:'next'});SFX.pop();return}")
R("if($('again'))$('again').onclick=()=>{","if($('again'))$('again').onclick=()=>{if(WS){send({t:'again'});return}")
R("if($('lobby'))$('lobby').onclick=()=>{","if($('lobby'))$('lobby').onclick=()=>{if(WS){send({t:'seen'});SFX.pop();return}")
R("document.querySelectorAll('[data-gkick]').forEach(b=>b.onclick=()=>{const k=+b.dataset.gkick,x=room.seats[k];if(!confirm('Expulsar '+x.name+'? Fica um bot no lugar.'))return;",
  "document.querySelectorAll('[data-gkick]').forEach(b=>b.onclick=()=>{const k=+b.dataset.gkick,x=room.seats[k];if(!confirm('Expulsar '+x.name+'? Fica um bot no lugar.'))return;if(WS){send({t:'kick',k});return}")
# wake
R("  setVH();if(code&&!local){if(hiddenAt&&Date.now()-hiddenAt>2500)freshNet();","  setVH();if(WS&&sockCode&&(!sock||sock.readyState!==1||hiddenAt&&Date.now()-hiddenAt>2500))wsOpen(sockCode);if(code&&!local&&!WS){if(hiddenAt&&Date.now()-hiddenAt>2500)freshNet();")
R("function freshNet(){","function freshNet(){if(WS){if(sockCode)wsOpen(sockCode);return}")
R("connect();sub(T+'/list/+');","connect();if(!WS)sub(T+'/list/+');\nsetInterval(()=>{if(WS&&view==='home'&&!document.hidden)pollTables()},6000);\nasync function pollTables(){try{const o=await api('/api/tables');for(const k in lists)delete lists[k];(o.tables||[]).forEach(t=>lists[t.code]={...t,t:Date.now()});if(view==='home')renderRooms()}catch(e){}}")
# elo shown at game over
R("function summary(g,s,m){\n  const best=Math.min(...g.scores),w=g.scores.indexOf(best),seated=m>=0;",
  "function summary(g,s,m){\n  const best=Math.min(...g.scores),w=g.scores.indexOf(best),seated=m>=0,ed=g.elo&&g.elo[me];")
R("<h2>${g.over?(w===m?'Ganhaste!':'Ganhou '+esc(s[w].name)):'Fim da ronda '+g.hand}</h2>",
  "<h2>${g.over?(w===m?'Ganhaste!':'Ganhou '+esc(s[w].name)):'Fim da ronda '+g.hand}</h2>${g.over&&ed!=null?`<div class=\"elod ${ed>=0?'up':'dn'}\">Nível ${ed>=0?'+':''}${ed}</div>`:''}")
s=s.replace("</style>","""
/* ===== reações + nível ===== */
.rxb{position:fixed;left:max(12px,env(safe-area-inset-left));bottom:calc(var(--sab) + 150px);z-index:40;width:44px;height:44px;border-radius:14px;font-size:22px;background:#2c3a35;box-shadow:0 3px 0 #18211e;border:2px solid rgba(0,0,0,.2)}
.rxp{position:fixed;left:max(12px,env(safe-area-inset-left));bottom:calc(var(--sab) + 200px);z-index:41;display:grid;grid-template-columns:repeat(5,auto);gap:6px;padding:8px;border-radius:16px;background:#1d2724;box-shadow:0 8px 24px rgba(0,0,0,.5);animation:pop .18s ease-out}
.rxp button{min-width:44px;height:40px;border-radius:10px;background:#2c3a35;font-size:20px;color:#fff;font-weight:800;font-style:italic;padding:0 6px}
.rxp button:nth-child(n+11){font-size:13px;font-family:var(--sport)}
.rxbub{position:fixed;z-index:60;translate:-50% -100%;font-size:30px;font-weight:800;font-family:var(--sport);font-style:italic;color:#fff;background:#fff2;backdrop-filter:blur(2px);padding:4px 10px;border-radius:14px;animation:rxb 2.6s ease-out forwards;pointer-events:none;white-space:nowrap}
@keyframes rxb{0%{opacity:0;transform:translateY(10px) scale(.5)}12%{opacity:1;transform:translateY(-6px) scale(1.15)}20%{transform:translateY(0) scale(1)}80%{opacity:1}100%{opacity:0;transform:translateY(-30px)}}
.elod{display:inline-block;margin:0 0 6px;padding:4px 12px;border-radius:10px;font-family:var(--sport);font-style:italic;font-weight:800;font-size:18px}
.elod.up{background:#1f5a34;color:#7dffa6}.elod.dn{background:#5a1f1f;color:#ff9b9b}
@keyframes pop{from{transform:scale(.8);opacity:0}}
</style>""",1)
open(p,'w').write(s)
