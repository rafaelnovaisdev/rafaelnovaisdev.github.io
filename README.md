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

## Decisões de produto (lançamento)
- **Público**: internacional. Línguas: português (PT-PT), inglês e espanhol.
- **Plataforma**: site/PWA instalável, com domínio próprio (ex.: ricardina.app / ricardina.game). Lojas de apps ficam para depois.
- **Contas**: entra-se só com um nome; conta opcional (Google/Apple) para guardar histórico em vários dispositivos.
- **Encontrar jogadores**: tudo — mesas privadas por link/código, jogo rápido (matchmaking com bots a preencher), mesas públicas e lista de amigos com convites.
- **Comunicação**: só reações/emojis e frases fixas, sem chat livre.
- **Tom**: manter o atual (Pai Nosso, Titanic, "foi à merda" 💩, fogo).
- **Competição**: nível/ELO, liga entre amigos e tabela global.
- **Regras**: fixas, só se escolhe 30/50/100.
- **Bots**: fácil / normal / difícil.
- **Abandono com desconhecidos**: um bot substitui, quem sai é penalizado no ranking e pode voltar ao lugar.
- **Avatares**: emojis/bonecos do jogo, sem fotos.
- **Notificações push**: convites e "é a tua vez".
- **Dinheiro**: extras pagos (baralhos e mesas, avatares e molduras, sons e efeitos). Pagamentos decididos depois; lança-se primeiro sem loja.
- **Orçamento**: 0 € no início (planos gratuitos); só se paga se crescer.
- **Lançamento**: beta com amigos primeiro, depois aberto ao público.

## Plano técnico
1. Código separado em módulos + build (Vite), testes automáticos.
2. Servidor autoritativo: Cloudflare Workers + Durable Objects (uma por mesa). O servidor baralha, esconde as mãos, valida as jogadas, corre bots e temporizadores, e trata o reconectar.
3. Matchmaking (fila por nível), mesas públicas, amigos e convites.
4. Base de dados Cloudflare D1: jogadores, jogos, ELO, ligas e estatísticas. Contas opcionais (Google/Apple).
5. i18n PT/EN/ES.
6. PWA (instalável, treino offline) e notificações push (Web Push).
7. Reações/emojis; bots com 3 níveis; penalização por abandono.
8. Privacidade (RGPD), filtro de nomes, limites contra abusos, alertas de erro.
9. Beta com amigos, depois lançamento público.
10. Mais tarde: loja de extras (decidir pagamentos), lojas de apps.
