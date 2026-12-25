p='app/index.html';s=open(p).read()
def R(a,b,c=1):
    global s
    assert s.count(a)==c,(a[:80],s.count(a));s=s.replace(a,b)
R("""      <button class="btn gold" id="create" ${online()?'':'disabled'}>Criar mesa</button></div>""",
"""      ${WS?`<div class="tsub2"><span>Mesa</span><div class="tg" id="pubseg"><button data-p="0" class="${ls.get('ric-pub')==='1'?'':'on'}">🔒 Privada</button><button data-p="1" class="${ls.get('ric-pub')==='1'?'on':''}">🌍 Pública</button></div></div>`:''}
      <button class="btn gold" id="create" ${online()?'':'disabled'}>Criar mesa</button></div>
    ${WS?`<button class="tile" id="quick"><span class="ti" style="background:var(--o4)">⚡</span><span class="grow"><b>Jogo rápido</b><small>Joga já com pessoas de todo o lado. Bots completam a mesa.</small></span><span class="chev">›</span></button>`:''}""")
R("""<button class="tile" id="solo"><span class="ti" style="background:var(--o5)">B</span><span class="grow"><b>Treinar contra bots</b><small>Sozinho, sem precisar de internet</small></span><span class="chev">›</span></button>""",
"""<div class="tile main2"><button class="tbtn" id="solo"><span class="ti" style="background:var(--o5)">B</span><span class="grow"><b>Treinar contra bots</b><small>Sozinho, sem precisar de internet</small></span><span class="chev">›</span></button>
      <div class="tsub2"><span>Bots</span><div class="tg sm" id="lvlseg">${[['easy','Fácil'],['normal','Normal'],['hard','Difícil']].map(([v,l])=>`<button data-l="${v}" class="${(ls.get('ric-lvl')||'normal')===v?'on':''}">${l}</button>`).join('')}</div></div></div>""")
R("""<span class="chev">›</span></button>
  </div>
  <div class="sh">Regras</div>""","""<span class="chev">›</span></button>
    ${WS?`<button class="tile" id="rankb"><span class="ti" style="background:var(--o3);color:#2a1e00">🏆</span><span class="grow"><b>Ranking</b><small id="myelo">O teu nível e a liga dos amigos</small></span><span class="chev">›</span></button>`:''}
  </div>
  <div class="sh">Regras</div>""")
R("  $('solo').onclick=()=>{startSolo()};","""  $('solo').onclick=()=>{startSolo()};
  $('lvlseg').querySelectorAll('button').forEach(b=>b.onclick=()=>{ls.set('ric-lvl',b.dataset.l);SFX.pop();$('lvlseg').querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b))});
  if($('pubseg'))$('pubseg').querySelectorAll('button').forEach(b=>b.onclick=()=>{ls.set('ric-pub',b.dataset.p);SFX.pop();$('pubseg').querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b))});
  if($('quick'))$('quick').onclick=needName(async()=>{renderWait('À procura de mesa…');try{const o=await api('/api/quick',{lvl:ls.get('ric-lvl')||'normal'});if(o.code)joinRoom(o.code);else{toast('Servidor ocupado, tenta já a seguir');renderHome()}}catch(e){toast('Sem ligação ao servidor');renderHome()}});
  if($('rankb')){$('rankb').onclick=()=>renderRank('global');api('/api/profile?key='+encodeURIComponent(KEY)).then(o=>{if(o&&!o.off&&$('myelo'))$('myelo').textContent='Nível '+o.elo+(o.rank&&o.games?' · #'+o.rank+' no mundo':'')+' · '+(o.games||0)+' jogos'}).catch(()=>{});pollTables()}""")
# ranking screen
R("function renderRooms(){","""async function renderRank(scope){
  $('app').classList.remove('game');view='rank';
  $('app').innerHTML=`<div class="nav"><div class="navl"><button class="ib" id="back" aria-label="Voltar">${IC.back}</button></div><div class="ttl"><b>Ranking</b></div><div></div></div>
  <div class="tg rk" id="rkseg" style="margin:14px 0"><button data-s="global" class="${scope==='global'?'on':''}">🌍 Mundo</button><button data-s="friends" class="${scope==='friends'?'on':''}">🤝 Amigos</button></div>
  <div class="group" id="rkl"><div class="rowi"><span class="grow lab">A carregar…</span></div></div>`;
  $('back').onclick=goHome;$('rkseg').querySelectorAll('button').forEach(b=>b.onclick=()=>renderRank(b.dataset.s));
  try{const o=await api('/api/leaderboard?scope='+scope+'&key='+encodeURIComponent(KEY));if(view!=='rank')return;
    const rows=o.rows||[];$('rkl').innerHTML=rows.length?rows.map((r,i)=>`<div class="rowi ${r.pid===o.me?'meRow':''}"><span class="rkn">${i<3?['🥇','🥈','🥉'][i]:i+1}</span><span class="grow"><span class="lab">${esc(r.name)}${r.pid===o.me?' (tu)':''}</span><div class="tag">${r.games} jogos · ${r.wins} vitórias</div></span><span class="badge">${r.elo}</span></div>`).join(''):`<div class="rowi"><span class="grow lab">${scope==='friends'?'Joga online com amigos para aparecerem aqui.':'Ainda não há jogos.'}</span></div>`}
  catch(e){$('rkl').innerHTML='<div class="rowi"><span class="grow lab">Sem ligação ao servidor</span></div>'}}
function renderRooms(){""")
s=s.replace("</style>","""
.tile.main2{padding:0 0 12px}.tile.main2 .tbtn{padding-bottom:6px}
.tg.sm button{min-width:0;padding:0 10px;font-size:15px;height:36px}
#pubseg button{min-width:0;padding:0 10px;font-size:14px;height:36px}
.tg.rk{justify-content:center}.tg.rk button{padding:0 18px;font-size:17px}
.rkn{width:34px;text-align:center;font-family:var(--sport);font-style:italic;font-weight:800;font-size:18px}
.meRow{background:rgba(252,177,49,.14)}
</style>""",1)
open(p,'w').write(s)
