# Ricardina — notas de atualização

Registo de tudo o que muda, escrito para partilhar com quem joga (WhatsApp, etc.).
Cada versão tem: o texto curto para mandar no grupo e a lista completa.

---

## 🚀 v2.0 — Lançamento oficial (por publicar)

**Estado:** em preparação. Só sai num lançamento único, quando o login estiver pronto. O site atual (v1) continua como está até lá.

### Mensagem para o grupo
> 🃏 *Ricardina 2.0 chegou!*
> Agora com servidor próprio: sem batota, sem quedas, e o jogo continua mesmo que vás ao WhatsApp a meio.
> ⚡ Jogo rápido contra gente de todo o lado
> 🏆 Ranking com nível, liga dos amigos e mundial
> 👤 Conta para guardares o teu histórico em qualquer telemóvel
> 😂 Reações durante o jogo
> 🌍 Português, inglês e espanhol
> 📲 Instala no ecrã inicial como uma app
> Joga em: <link>

### Novidades
- **Servidor próprio**: as cartas de cada um só vão para o seu telemóvel (acabou a batota). O servidor valida as jogadas, corre os bots e os temporizadores.
- **Quedas e alt-tab**: o jogo continua sem ti. Se a ligação cair, um bot joga por ti ao fim de 2 jogadas e voltas ao teu lugar quando regressas.
- **Jogo rápido**: junta-te a desconhecidos; bots completam a mesa ao fim de 20 s.
- **Mesas públicas**: escolhe "Privada" ou "Pública" ao criar mesa.
- **Ranking**: nível (ELO), tabela mundial e liga dos amigos. Quem sai a meio perde pontos. No fim do jogo vês "Nível +12".
- **Reações**: botão 😀 com emojis e frases ("Toma!", "Fugiu!", "Bora!").
- **Bots**: fácil, normal ou difícil.
- **Línguas**: português, inglês e espanhol, escolhidas pela língua do telemóvel.
- **App instalável**: ícone no ecrã inicial, ecrã inteiro, treino sem internet.
- **Privacidade**: página própria; erros técnicos anónimos para corrigir problemas.

### Falta antes de lançar
- [ ] Login (Google/Apple), com histórico e ranking ligados à conta
- [ ] Lista de amigos e convites
- [ ] Notificações push (convites, "é a tua vez")
- [ ] Lista de mesas públicas visível logo ao abrir o site (hoje só aparece depois de passar pelo Ranking)
- [ ] Conta Cloudflare + domínio próprio
- [ ] Beta com amigos num endereço de teste (sem mexer no site atual)
- [ ] Grupo de WhatsApp para anunciar atualizações
- Depois do lançamento: loja de extras (baralhos, mesas, avatares, sons)

---

## v1 — Site atual (rafaelnovais.dev/ricardina)

Versão que a malta joga hoje, com salas por MQTT público.

### Últimas atualizações
- **Regras**: na 1.ª mão só quem abre não pode sair a copas; quem não tem o naipe pode logo deitar copas ou a dama.
- **Fazer a Ricardina**: quem não fez mãos leva só +20 (não 30). O jogo passou a chamar-lhe "fazer a Ricardina".
- **Ecrã de jogo**: cabe sempre no ecrã, sem scroll nem zoom por toque duplo (Chrome, Brave, Firefox).
- **Alt-tab**: volta logo a ligar e, se a página recarregar, voltas sozinho à mesa onde estavas.
- **Sons por telemóvel**: cada um ouve só as suas jogadas e os eventos em que entra (dar ou levar a dama, livrar, Ricardina). Música e cânticos tocam só num telemóvel. Tic-tac quando estás a demorar.
- **Entrada nova**: visual dourado "divino", sem azul; escolher 30/50/100 já não baralha as cartas lá em cima.
- **Fogo**: voltou a chama que faltava.

### Antes disso
- Jogo com amigos por link, bots nos lugares vazios, sem contas.
- Pai Nosso ao dar cartas, Ámen no fim da ronda, Aleluia no pódio, Titanic quando alguém leva a própria dama.
- Fogo nos jogadores até livrarem (fica verde, animação "PSSHH!").
- Pódio no fim e o último "foi à merda" 💩.
- Próxima ronda só quando todos carregam, ou "Avançar sozinho".
- Histórico e estatísticas guardados no telemóvel.
- Modo deitado, expulsar jogadores, "Fugiu! 💨", pontos ainda na mesa.
