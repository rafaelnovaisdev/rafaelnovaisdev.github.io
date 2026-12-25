# Ricardina — instruções do projeto

Jogo de cartas online (tipo Copas) para jogar com amigos no café, no telemóvel, sem contas.
Live: https://rafaelnovais.dev/ricardina/ (repo do site: rafaelnovaisdev.github.io, pasta `ricardina/index.html`).
Respostas em português, curtas.

## Regras
- 4 jogadores, todos contra todos, 10 cartas cada (baralho de 40, sem 8/9/10).
- Ordem: A > 7 > K > J > Q > 6 > 5 > 4 > 3 > 2. Obrigatório assistir ao naipe.
- Cada copa = 1 ponto, dama de paus = 10. Copas não cortam.
- 1.ª mão de cada ronda: quem abre não pode sair a copas (salvo só ter copas). Quem não tem o naipe pode deitar copas ou a dama.
- Não fazer nenhuma mão na ronda = +10.
- Fazer a Ricardina (todas as copas + dama = 20): fica com 0, cada outro +20 (sem os +10).
- Joga-se até 30/50/100; ganha quem tiver menos.
- "mão" = vaza; "ronda" = distribuição.

## Técnica
- Um só ficheiro HTML/CSS/JS (`app/index.html`), sons sintetizados com WebAudio.
- Multijogador por MQTT público (broker.emqx.io, broker.hivemq.com), estado retido em `ricardina-pt-v3/r/<CÓDIGO>/s`.
- Build: mqtt.min.js metido inline → `single/index.html` → copiado para o site.
- Tem de funcionar em Chrome, Brave e Firefox no telemóvel, sem scroll no ecrã de jogo, e aguentar alt-tab.

## Estilo e decisões
- UI tipo jogo arcade leve (botões grossos com sombra), entrada "divina" dourada, nada de azul nem interruptores tipo iOS.
- Notificações como carimbos na mesa, não toasts.
- Sons: cada telemóvel toca só as ações do dono e os eventos em que está envolvido. Música, Pai Nosso, Ámen, Aleluia e selos tocam só num telemóvel (o de quem gere o jogo).
- Fogo em todos desde o início da ronda; fica verde quando livra (animação PSSHH).
- Pódio no fim, último lugar "foi à merda" 💩. Próxima ronda só quando todos carregam (ou "Avançar sozinho").
- Histórico guardado em cada telemóvel; mais tarde migrar para backend partilhado (ex.: Supabase).
