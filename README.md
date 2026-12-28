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

## Estrutura
- `app/index.html` — a app (UI, sons, cliente). Marcadores `/*@RULES*/`, `/*@I18N*/`, `/*@CONFIG*/` são preenchidos pelo build.
- `app/i18n.js` — traduções EN/ES (o código está em PT; traduz o ecrã).
- `app/public/` — manifesto PWA, ícones, página de privacidade. `app/sw.js` — service worker.
- `shared/rules.js` — regras e bots (usado pela app e pelo servidor).
- `shared/room.js` — lógica da mesa (autoritativa no servidor).
- `server/worker.js` — Cloudflare Worker + Durable Objects (`Table` por mesa, `MM` jogo rápido/lista) + D1 (ranking).
- `server/schema.sql` — base de dados.
- `tests/` — `npm test` (rápido, sem browser) + testes Playwright.

## Comandos
- `npm test` — regras e lógica da mesa.
- `node build.mjs` — build modo antigo (MQTT público), para o site atual.
- `RIC_SERVER=same node build.mjs` — build para o servidor próprio.
- `npm run dev` — servidor local em http://127.0.0.1:8787 (antes: `npx wrangler d1 execute ricardina --local --file server/schema.sql`).

## Regra de lançamento
- **Não publicar nada do servidor novo no site atual.** A malta está a usar o site v1 (MQTT) e ele fica intocado.
- O go-live é **um lançamento único (v2.0)**, já com login, depois de uma beta num endereço de teste.
- Cada atualização fica registada em `NOTAS.md`, com o texto pronto a mandar no grupo de WhatsApp (grupo por criar).

## Deploy (quando houver conta Cloudflare)
1. `npx wrangler login` (ou token `CLOUDFLARE_API_TOKEN`).
2. `npx wrangler d1 create ricardina` → copiar o `database_id` para `wrangler.toml`.
3. `npx wrangler d1 execute ricardina --remote --file server/schema.sql`.
4. `npm run deploy` → fica em `https://ricardina.<conta>.workers.dev`.
5. Domínio próprio: adicionar o domínio na Cloudflare e ligar ao Worker (Custom Domains).
6. Automático: `.github/workflows/deploy.yml` (segredos `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`).

## Estado (feito vs falta)
Feito: servidor autoritativo (mãos escondidas, bots e temporizadores no servidor, reconectar e voltar ao lugar, bot substitui quem cai), jogo rápido, mesas públicas, ranking ELO (mundo + amigos) com penalização por abandono, reações, bots fácil/normal/difícil, PT/EN/ES, PWA, privacidade, registo de erros.
Falta: deploy (conta Cloudflare), domínio, notificações push, lista de amigos com convites, login Google/Apple, loja de extras.
