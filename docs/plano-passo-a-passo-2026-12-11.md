# Cuponito: plano passo a passo (11/12/2026)

Continua a `revisao-geral-leads-vendas-2026-12-09.md`. Leads = membros dos grupos (pelo `/entrar`);
vendas = comissão de afiliado. Cada passo diz quem faz e como.

## Já feito na branch `claude/gracious-edison-mr23s4` (falta o merge)

- Lomadee: sync sem `/v3` (dava 404) + migration `20261210120000`.
- `vercel.json`: o rewrite do site não engole `/_vercel/` (contador de visitas).
- Decoração de Natal em dezembro (`20261211120000`), Netshoes sem "WL" (`20261211130000`, e as
  funções da Awin passam a usar o nome do painel), botão do Mercado Livre com o ID (`20261211140000`).
- 29 erros de TypeScript zerados, `npm test` (10 testes), workflow "Checks" em todo PR.
- Rodada de citação por IA pelo WaveSpeed: `scripts/medir-citacao-ia.mjs` + workflow manual.

## Passo 1. Pôr no ar (Flávia, 15 min) — hoje

1. Abrir o PR da branch para a `main` e fazer o merge. O deploy da Vercel e o das funções do
   Supabase (`sync-awin`, `awin-integrations`) rodam sozinhos.
2. Supabase → SQL Editor: rodar, nesta ordem, as migrations que ainda não rodaram:
   `20261209120000`, `20261209130000`, `20261209140000` (da outra sessão, se ainda não rodou),
   `20261210120000`, `20261211120000`, `20261211130000`, `20261211140000`. Todas podem rodar
   de novo sem estragar nada.
3. Conferir: `/ofertas/decoracao-de-natal` sem "compre em novembro"; `/desconto/cupom-desconto-netshoes...`
   com título "Netshoes"; Vercel → Analytics com visitas no dia seguinte.

## Passo 2. Comissão que está escapando (Flávia, 20 min) — esta semana

1. **Token da Awin** (as contas 2701264 e 2740940 dão 401): no painel da Awin, **copiar** o token
   que termina em `231f` (o do wabot; **não gerar outro**, senão o wabot para) e colar em
   Admin → Integrações nas duas contas Awin. Rodar o sync e ver "success".
2. **Conta 2740940 (Casas Bahia)**: confirmar no painel da Awin se é sua. Se não for, desligar a
   conta no Admin (a comissão iria para outra pessoa).
3. **Lomadee**: depois do passo 1, rodar o sync e ver "success". Os 2 cupons da "Loja Lomadee"
   que apontam direto para vinhosjolimont.com.br não têm afiliado: trocar pelo link da Lomadee ou apagar.
4. **Shopee**: os links são todos curtos (não dá para ver o ID). Abrir 3 deles no navegador e
   conferir `an_18361340860` no endereço final.
5. Rodar de novo `scripts/sql/auditoria-tags-afiliado.sql` e mandar o resultado.

## Passo 3. Rodada de IA (Flávia 5 min, Claude o resto) — esta semana

1. GitHub → `cuponitov2` → Settings → Secrets and variables → Actions → New secret:
   `WAVESPEED_API_KEY`, com a mesma chave do wabot (o GitHub não mostra o valor salvo: pegar no
   painel do wavespeed.ai). O segredo do wabot não serve para outro repositório.
2. Depois do merge: Actions → "Medir citação por IA" → Run workflow. Gasto estimado US$ 0,08.
3. Baixar o artefato `citacao-ia` e mandar. O Claude compara quem a IA cita no lugar e reforça
   as páginas (resposta direta no primeiro parágrafo, FAQ com a pergunta exata).
4. Junto: Bing Webmaster Tools → Desempenho de pesquisa (28 dias), consultas e páginas.

## Passo 4. Números para decidir (Flávia, 15 min) — até 18/12

Mandar print ou CSV de:
1. wabot → Vendas por grupo (30 dias): comissão de cada grupo.
2. Membros por grupo (hoje e há 30 dias).
3. Admin do Cuponito → Captação do grupo e cliques em oferta (30 dias).
4. Search Console: consultas e páginas (28 dias).

Com isso o Claude faz a revisão com números: valor do membro por grupo, que grupo divulgar, que
página reforçar.

## Passo 5. Decisões da Flávia (sem prazo, uma por vez)

| Decisão | O que muda | Dado que ajuda |
|---|---|---|
| Pague Menos: afiliar ou tirar | loja sem comissão no site | ver se tem programa na Awin/Lomadee |
| Lojas e categorias com 0–2 cupons | página fraca no Google (conteúdo fino) | Search Console: impressões dessas páginas |
| 5 comparativos (ex.: loja x loja) | páginas novas | Planejador: volume de cada "x vs y" |
| Janeiro: liquidação e volta às aulas | grupo/página da época | Planejador + Trends em dezembro |
| Quem somos com CNPJ | confiança (Google e IAs) | ter o CNPJ ou MEI |
| Um canal só (WhatsApp) | risco se o número cair | se quer Telegram ou canal do WhatsApp |

Regra do projeto: página, título ou texto novo só com o dado de mercado antes.

## Passo 6. Ajustes no WhatsApp (Flávia, 20 min)

1. Texto do convite e mensagem de boas-vindas dos grupos: o link do site e "só admins postam".
2. 5 capas de grupo que faltam.

## Passo 7. Claude, depois dos dados

1. Reforço das páginas que a IA não cita (passo 3).
2. Revisão com números (passo 4).
3. wabot: a auditoria de links passar a reconhecer a vitrine do ML cadastrada (hoje conta como
   "sem_id" os 55 links que já trocam lista de terceiro pela sua vitrine). Só com o seu OK, em PR para `develop`.
