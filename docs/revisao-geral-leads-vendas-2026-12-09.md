# Revisão geral do Cuponito para leads e vendas (09/12/2026)

Leitura do código (React, prerender, middleware, migrations) e dos planos de 10/11, 12/11, 22/11 e 23/11.
**Limite desta revisão:** o ambiente não alcançou o site, o Supabase nem o Link Inteligente (rede bloqueada),
e não há no repositório nenhum número posterior a 22/11. Tudo o que depende de dado está marcado como pedido.

## 1. Como o Cuponito ganha dinheiro hoje

| Etapa | O que é | Medido? |
|---|---|---|
| Visita | ChatGPT manda 81% dos cliques em "Entrar no grupo"; Google ~1% (12/11) | **Não**: o site não conta visitas |
| Lead | Clique em "Entrar no grupo" (`/entrar` → `group_join_clicks`) | Sim (aba Captação) |
| Lead que fica | Membro novo: ~30% dos cliques (22/11) | Sim, à mão (painel do Link Inteligente) |
| Lead quente | Clique em "Ver oferta" no site (`/ir` → `offer_clicks`, no ar desde 22/11) | Sim, **ainda sem leitura** |
| Venda | Comissão Shopee por grupo (sub ID do wabot, aba Vendas); ML e Amazon sem separação por grupo | **Sem leitura** |

A revisão "com os números" marcada para 01/12 no plano de 22/11 não aconteceu: os números não chegaram.
Sem eles, não há como dizer qual grupo, página ou loja dá dinheiro. É o item 1 da seção 5.

## 2. Achados novos no código (por impacto)

### 2.1 As páginas de ofertas ainda falam da Black Friday como se ela fosse acontecer
A Black Friday foi em 27/11. Continuam no ar (migrations `20261030180000`, `20261112180000`, `20261110190000`):
- título de `/ofertas/tv`: "TV em Promoção: ofertas de Smart TV e Black Friday | Cuponito";
- meta descriptions de celular, notebook e PS5 com "na Black Friday";
- seções "## [Produto] na Black Friday 2026" em celular, notebook, PS5, micro-ondas, máquina de lavar, sofá,
  colchão, TV e tênis;
- FAQ com "A Black Friday é em **27 de novembro de 2026**. Entrar no grupo antes ajuda…".

São as páginas com mais busca do site (fila de reindexação de 15/11) e as que o ChatGPT cita. Texto vencido
pesa contra o critério que o próprio ChatGPT disse usar (desconto real, grupo ativo) e baixa o clique no
resultado. **Correção sem termo novo:** passar a Black Friday para o passado (o que aconteceu com o preço,
"anote o preço de hoje" continua valendo) e tirá-la do título e da meta. Trocar por Natal ou liquidação de
janeiro **só com dado** (seção 4).

### 2.2 O cabeçalho não leva aos grupos
O menu tem Lojas, Categorias e Blog (`src/components/Header.tsx`). O produto que gera lead, o grupo, não está
no menu de nenhuma página. Quem chega por um post ou por uma loja só acha o grupo rolando até o botão.
Proposta: link "Grupos de promoção" para `/grupos-de-promocao` (nome da página que já existe e já é a mais
citada pelo ChatGPT), passando pelo diretório, que já leva ao `/entrar` de cada grupo.

### 2.3 Na home, metade das pessoas só vê o botão do grupo no rodapé, e ninguém lê o resultado
`whatsapp_position_v1` (`src/lib/experiments.ts`) sorteia `footer_only` para metade dos visitantes. A
"medição" do teste só grava no `localStorage` do próprio visitante (`src/lib/analytics.ts`): não existe
`dataLayer` no site, então o teste nunca terá resultado. O mesmo vale para `hero_headline_v1` e
`coupon_cta_v1`. O dado que já temos responde a pergunta: botão do topo 190 cliques, rodapé 5 (plano de 22/11).
Proposta: encerrar os três testes, deixar o botão do meio para todos e pôr o botão compacto do grupo no topo
da home, como nas páginas de grupo e de ofertas.

### 2.4 Sem contagem de visitas
Pedido em 22/10 e ainda não feito: não há Vercel Web Analytics, GA4 nem outro contador. Sem visitas, não dá
para saber se uma página converte mal ou só recebe pouca gente. Vercel Web Analytics não usa cookie; ligar
é decisão da Flávia (painel da Vercel + uma linha no código).

### 2.5 Formulário de e-mail que finge inscrever
`src/components/blog/BlogNewsletter.tsx` mostra "Inscrição realizada!" e não grava nada. Hoje não está em
nenhuma página. Proposta: apagar, para não ser ligado por engano.

### 2.6 Risco de canal único (só registro, sem proposta)
Lead, venda e conteúdo das páginas de ofertas dependem do WhatsApp e do wabot. Se um grupo cair ou o feed
parar, as páginas `/ofertas/*` ficam vazias e o lead não tem para onde ir. Não proponho canal novo sem dado;
fica registrado para a Flávia decidir se quer medir alguma alternativa (e-mail, canal do WhatsApp, Telegram).

## 3. Pendências antigas que travam receita (conferir; não consegui verificar daqui)

| Pendência | Efeito se ainda estiver aberta | Origem |
|---|---|---|
| Feeds de nicho no wabot (`SMART_LINK_PUBLIC_FEED=...`) | `/ofertas/*` dos nichos sem ofertas: sem oferta, sem clique em oferta, sem venda | `lista-flavia.md` |
| Migration `20261123120000` (arquiva Dia das Mães) | Post fora de época no ar | auditoria 23/11 |
| Migrations `20261010120000` (títulos curtos) e `20261010130000` (imagens) | Títulos cortados no Bing, que alimenta o ChatGPT | `lista-flavia.md` |
| Lojas grandes ligadas ao grupo do nicho (KaBuM → Tech, Netshoes → Tênis…) | Lead da página de cupom vai para o grupo geral, que converte pior (~21%) | plano 22/11, 3.4 |
| "Netshoes WL" no nome da loja | Título fraco na página de cupom | auditoria 23/11 |
| Fila de reindexação de 16 a 19/11 | Páginas de ofertas sem o título novo no Google | `lista-flavia.md` |

## 4. Calendário: o que está comprando agora

| Janela | Dado que já temos | Falta |
|---|---|---|
| até 24/12 | "presentes de natal": 246.000 em dez/25 (Planejador 22/11); páginas Promo Presentes e Promo Natal no ar | Saber se as duas páginas recebem clique (Captação) |
| dezembro e janeiro | Ar-condicionado e ventilador com pico no calor (plano 22/11) | Número do Planejador para os dois termos neste verão |
| janeiro | Liquidação de janeiro, volta às aulas (notebook, mochila): **hipótese** | Planejador e Trends, como combinado para dezembro |

## 5. O que preciso da Flávia, por ordem

1. **Números de 23/11 a hoje** (~15 minutos):
   - aba Vendas do Espelha Grupos: comissão Shopee por grupo, 30 dias, e o total de ML e Amazon;
   - membros de cada grupo hoje (Link Inteligente);
   - Captação e Cliques em oferta do admin, 30 dias (print ou CSV);
   - resultado da Black Friday: comissão de 20/11 a 30/11 contra a quinzena anterior.
2. **Rodada de IA de 07/12** (estava na lista): as 8 perguntas do plano de 22/11 no ChatGPT, com as fontes.
   Mais Bing Webmaster (consultas e páginas, 28 dias) e Search Console (exportação de 28 dias).
3. **Planejador**: "presente de natal [até R$ 50, para homem…]", "ar condicionado", "ventilador",
   "liquidação janeiro", "material escolar", "notebook para estudar", "[produto] natal" para TV e celular.
4. **Sim ou não** para o que posso fazer já, sem termo novo:
   - 2.1 Black Friday no passado e fora de títulos e metas (migration);
   - 2.2 link "Grupos de promoção" no cabeçalho;
   - 2.3 fim dos testes da home e botão do grupo no topo;
   - 2.5 apagar o formulário falso;
   - 2.4 ligar o Vercel Web Analytics (você ativa no painel; eu ponho o script).
5. Conferir a tabela da seção 3 e me dizer o que já foi feito.

Com os números do item 1, a próxima revisão monta o **valor do membro por grupo** (comissão ÷ membros) e
reordena tudo pelo grupo que vende, e não pelo que tem mais busca.

## 6. Tags de afiliado: a comissão está vindo para a Flávia? (09/12, pedido da Flávia)

**Achado:** o Cuponito não monta link de afiliado no código. Os links ficam no banco (cupons,
botão "Ir para a loja", links prontos do painel) e as sincronizações (Awin, Rakuten, Lomadee,
Casas Bahia) usam o ID gravado em Admin → Integrações. Um cupom cadastrado com uma tag antiga
(ex.: Amazon `cuponito03-20`) continua mandando o clique para ela. Daqui não dá para ler o banco.

**Feito (Amazon):** como o conversor do Espelha Grupos (`withAffiliateTag`), o clique em cupom
(`/ir`) e o botão "Ir para a loja" trocam a tag do link pela atual, guardada no painel
(SEO & Config → Tags de afiliado). Migration `20261209150000_tag_amazon_atual.sql` grava
`fafaciane-20`, a tag da conta flavia.vale@usp.br registrada no wabot. Link curto (`amzn.to`)
não dá para trocar sem abrir: aparece na auditoria.

**Conferir todas as lojas (2 passos, só leitura):**
1. **Cuponito:** rodar `scripts/sql/auditoria-tags-afiliado.sql` e depois `scripts/sql/auditoria-contas-afiliado.sql` no SQL Editor do Supabase (cada um sozinho: o editor só mostra o último resultado). Mostra,
   por loja, o ID que está em cada link (Amazon `tag`, ML `matt_word`, Shopee `an_…`, Magalu,
   Awin `awinaffid`, Rakuten `id`, Lomadee `sourceId`) e as contas de Integrações com a última
   sincronização.
2. **Espelha Grupos (os IDs certos):** no n1,
   `cd ~/wabot && node scripts/diag-afiliado-dos-links.mjs --email=flavia.vale@usp.br --horas=48`.
   A coluna do ID mostra o que os links dela levam hoje, loja por loja.

O que não bater vira correção: Amazon já sai certa no clique; as outras redes, troca do ID em
Integrações (Awin/Rakuten/Lomadee) ou regra igual à da Amazon no `src/lib/affiliateTags.ts`.
