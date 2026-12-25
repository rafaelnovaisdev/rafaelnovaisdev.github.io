// Testes rápidos sem browser: regras + lógica da mesa
import {newGame,play,nextHand,bot,legal} from '../shared/rules.js';
import {newRoom,reduce,nextDue,viewFor} from '../shared/room.js';
let bad=0,ric=0;const ok=(c,m)=>{if(!c){bad++;console.log('FALHOU',m)}};
for(let k=0;k<400;k++){const g=newGame(100);let n=0;
  while(!g.over&&n<9000){n++;if(g.phase==='sum'){const L=g.hist.at(-1);if(g.notes.some(x=>x.startsWith('Fez'))){ric++;ok(L.filter(x=>x===20).length===3&&L.includes(0),'Ricardina +20 sem +10')}nextHand(g);continue}
    const s=g.turn,c=bot(g,s,['easy','normal','hard'][k%3]);
    if(g.tricks===0&&!g.trick.length&&c[0]==='H')ok(g.hands[s].every(x=>x[0]==='H'),'sair a copas na 1.ª');
    ok(play(g,s,c),'jogada inválida')}}
// mesa
const ctx={alive:()=>true,now:Date.now()};
let r=newRoom('ABCD','u1','Rafa',30,{});
r=reduce(r,{t:'seat',name:'Joao'},'u2',ctx);ok(r&&r.seats[1].id==='u2','seat');
ok(reduce(r,{t:'kick',k:0},'u2',ctx)===null,'só o dono expulsa');
r=reduce(r,{t:'addBot',k:2},'u1',ctx);r=reduce(r,{t:'addBot',k:3},'u1',ctx);
ok(reduce(r,{t:'start'},'u1',ctx)===null,'start sem prontos');
r=reduce(r,{t:'ready',v:true},'u1',ctx);r=reduce(r,{t:'ready',v:true},'u2',ctx);r=reduce(r,{t:'start'},'u1',ctx);
ok(r.status==='playing','start');
const v=viewFor(r,'u2');ok(v.g.hands[0].every(c=>c==='X')&&v.g.hands[1].every(c=>c!=='X'),'mãos escondidas');
const t=r.g.turn,who=r.seats[t].id;
ok(reduce(r,{t:'play',c:r.g.hands[t][0]},who==='u1'?'u2':'u1',ctx)===null||r.seats[t].bot,'jogar fora da vez');
const d=nextDue(r,ctx,Date.now());ok(d&&d.a.t==='auto','servidor joga bots/tempo');
r=reduce(r,{t:'leave'},'u2',ctx);ok(r.seats[1].bot&&r.seats[1].was==='u2','sair vira bot');
r=reduce(r,{t:'seat',name:'Joao'},'u2',ctx);ok(r.seats[1].id==='u2'&&!r.seats[1].bot,'voltar ao lugar');
console.log(bad?`${bad} falhas`:`ok (${ric} Ricardinas testadas)`);process.exit(bad?1:0);
