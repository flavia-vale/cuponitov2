# Plano técnico: diretório de grupos, nichos novos e vitrine do Espelha Grupos (11/12/2026)

Três frentes do plano de audiência (`plano-ponta-a-ponta-audiencia-2026-12-11.md`, Fases 2 e 3):
1. `/grupos-de-promocao` no formato das páginas que a IA cita;
2. um grupo e uma página por nicho com busca;
3. a **vitrine** do Espelha Grupos (grupos de clientes) no Cuponito.

Regras do projeto valem para tudo: dado de mercado antes de texto e página, migration nova (nunca
editar a já mergeada), prerender com fallback (`tryQuery`), mesmo HTML para robô e pessoa, botão de
grupo do Cuponito sempre pelo `/entrar`, o que a Flávia gerencia fica no Admin, `typecheck` + `npm test` verdes.
No wabot: branch de `develop`, PR para `develop`, staging antes de `main`, sem aumento de RAM sem aviso (AGENTS.md).

---

## 1. `/grupos-de-promocao`

### 1.1 O que já existe (código)
- Página `whatsapp_group_pages` com `slug = 'grupos-de-promocao'`, `page_type = 'directory'`
  (`20261101110000`, `20261101120000`, `20261122220000`). Título "Grupos de Promoção no WhatsApp e Telegram (2026)".
- `renderDirectoryPage` (`prerender/render.ts` 765-880), um cartão por grupo, por seção (`directory_section`):
  - "O que chega" (`topics`), "Quantas ofertas" (`offer_volume`, só se preenchido),
    "Última oferta" (`latestOfferLine`, de `group_offers`), plataforma, link para a página do grupo, botão `/entrar`, Telegram;
  - JSON-LD `CollectionPage` + `ItemList` (um `ListItem` por grupo) + `FAQPage` + breadcrumb; autora; "Atualizado em"
    com a data mais nova entre página e última oferta.
- FAQ de hoje: "Quais são os grupos de promoção do Cuponito…", "Como saber se um grupo de promoção é confiável?",
  Telegram, pago?, grupo de ofertas = promoção?, mais de um grupo.
- Rodada de 22/11: citada para "grupos de promoção confiáveis" e "grupo de promoção de celular".
  Rodada de 10/12: **não citada** para "qual o melhor grupo de promoção no WhatsApp?" (Promobit, Pelando e um cadastro no gruposdewhatss).

### 1.2 O que falta (cada item com teste)

**a) Número de ofertas real e automático** (maior ganho técnico)
- Hoje `offer_volume` é texto digitado ("cerca de 5 ofertas por dia") e falta em parte dos grupos (a linha some).
  As páginas citadas têm o número.
- Mudança: view `public.group_offer_stats` (migration) sobre `group_offers`: por `feed_slug`, ofertas nos últimos
  7 dias ÷ 7, e `max(sent_at)`. O cartão mostra "cerca de N ofertas por dia (média dos últimos 7 dias)" quando há
  ≥ 7 dias de arquivo; senão usa `offer_volume`; senão nada. Arredondamento em função pura `volumeDoGrupo(stats, manual)`
  em `src/lib/whatsappGroup.ts` (React e prerender usam a mesma) + teste.
- Prerender lê a view pelo `tryQuery` (view ainda não criada = cai para `offer_volume`, nunca 400/404).
- Pré-requisito: feed de cada grupo no `group_offers` (`SMART_LINK_PUBLIC_FEED` no wabot, item 2.5 do plano).
- Pronto quando: todos os cartões com feed ligado mostram o número calculado; teste cobre 0, < 7 dias e arredondamento.

**b) Resposta direta à pergunta "melhor grupo"** **[dado antes]**
- O 1º parágrafo (`intro`) descreve a página, não responde à pergunta. As páginas citadas respondem na 1ª frase.
- Dado: "As pessoas também perguntam" e o volume de "melhor grupo de promoção whatsapp" e variações
  (DataForSEO ou API do Google Ads). Sem dado, não muda o texto.
- Mudança (com o dado): `UPDATE` de `intro` e uma pergunta nova no `faq` (migration protegida por `LIKE`).
  Sem "o melhor" como promessa: a resposta diz os critérios (grátis, só admins postam, por assunto, link da loja,
  quantas ofertas) e lista os grupos, que é o que a página prova.

**c) Critério de ordem visível**
- Hoje a ordem é `sort_order` (decisão manual). A IA lê "melhor" como lista ordenada com motivo.
- Mudança: dentro de cada seção, ordem por ofertas nos últimos 7 dias (da view do item a), com a frase
  "ordenados pelo número de ofertas da última semana". `sort_order` continua valendo para as seções.
- Teste: função pura de ordenação + caso de empate (cai no `sort_order`).

**d) `ItemList` mais rico**
- `ListItem.description` hoje junta tema e volume. Mudança: incluir "última oferta em DD/MM" e o volume calculado.
  Nada de `aggregateRating` (regra).

**e) Links de fora para a página**
- A planilha de diretórios (`scripts/sql/grupos-para-diretorios.sql`) aponta para a página de cada grupo. Incluir
  uma linha por diretório para a própria `/grupos-de-promocao` (campo "site" do cadastro, onde houver), e o post
  do LinkedIn (3.2) linka para ela.

**f) Indexação**
- Conferir no Bing (Inspeção de URL) junto com as de Natal. Entra no IndexNow diário (plano técnico 8.2).

### 1.3 Ordem e medição
PR "diretório" = a + c + d (sem texto novo) → depois do dado, b → rodada de IA 15 dias depois.
Medição: pergunta 1 da rodada ("qual o melhor grupo de promoção no WhatsApp?") + entradas com `origin` do diretório no `/entrar`.

---

## 2. Um grupo e uma página por nicho com busca

### 2.1 Fonte do volume de busca (decisão da Flávia, bloqueia tudo abaixo)
- **DataForSEO** (`.claude/scripts/dataforseo_*.py`, ~US$ 0,05 por pedido de até 1.000 termos; login pelo
  formulário seguro, host `api.dataforseo.com`) ou **API do Google Ads** (`.claude/scripts/keyword_planner.py`,
  grátis, token de desenvolvedor aprovado em dias).
- Saída comum: `docs/dados-palavras/AAAA-MM-DD-<tema>.csv` (termo, volume mensal, 12 meses, concorrência, CPC).

### 2.2 Lista de candidatos (oferta × procura)
- **Procura:** para cada nicho candidato, os termos "grupo de promoção de X whatsapp", "grupo de X whatsapp",
  "X em promoção", "X barato" (padrão das páginas que já ganham). Candidatos de partida:
  os temas da vitrine (casa, beleza, moda, mãe e bebê, mercado, esporte), os que a rodada não mediu
  (PC gamer, carro/moto) e as categorias do site com mais cupom.
- **Oferta (o que o grupo teria para mandar):** `scripts/sql/oferta-por-nicho.sql` (só leitura): em `group_offers`
  dos últimos 30 dias, quantas ofertas casam com os termos de cada nicho (mesma busca por `text_norm` das
  páginas `/ofertas/*` via `offer_terms`). Nicho sem oferta suficiente = grupo vazio = não abre.
- **Pontuação:** `scripts/nichos-candidatos.mjs` junta os dois: volume do termo principal × (ofertas/dia ≥ 3) ×
  sem página nossa ainda. Sai uma tabela ordenada para a **Flávia decidir** (volume é argumento, não ordem).
- Teste: a junção e a pontuação em função pura + teste com CSV de exemplo.

### 2.3 Abrir um nicho (passo a passo, igual para todos)
| Passo | Onde | Quem |
|---|---|---|
| 1. Grupo no WhatsApp + Link Inteligente (`/g/262/<nome>`) | wabot | Flávia |
| 2. Origem das ofertas + filtro por tema | wabot (espelhamento/ofertas automáticas) | Flávia |
| 3. Feed público: incluir o link no `SMART_LINK_PUBLIC_FEED` | `.env` da API do wabot (com OK) | Flávia |
| 4. Página: migration `INSERT … ON CONFLICT (slug) DO UPDATE` em `whatsapp_group_pages` (`page_type = 'offers'`, `offer_terms`, `directory_section`, `join_url`, FAQ) | Cuponito | Claude, com o texto feito sobre o dado |
| 5. Feed na coleta: o `feed_slug` entra no `collect_group_offers()` | migration | Claude |
| 6. Grupo certo nas lojas e categorias (`coupon_categories.group_slug`, loja ligada no painel) | Admin | Flávia |
| 7. 3 links internos: diretório (automático pelo `directory_section`), página da categoria, 1 post | migration/Admin | Claude |
| 8. `llms.txt` (automático quando o 8.2/8.3 do plano técnico entrar) e IndexNow | — | automático |
| 9. Cadastro nos diretórios (`grupos-para-diretorios.sql` já inclui a página nova) | diretórios | Flávia |
| 10. Pergunta do nicho na rodada de IA (`PERGUNTAS` em `scripts/lib/citacaoIa.mjs`, como conjunto separado para não mudar a série das 8) | Cuponito | Claude |

- Gerador: `scripts/nova-pagina-grupo.mjs <arquivo.json>` monta a migration do passo 4 e 5 a partir de um JSON
  (slug, nome, link, termos, seção, FAQ). Recusa campo de texto vazio e número de ofertas digitado sem o dado
  (o número vem da view do 1.2a). Teste do gerador com um JSON de exemplo.
- Pronto quando: `npm run seo:entrega` passa na URL nova, ela aparece no sitemap, no diretório e no `llms.txt`,
  e a auditoria das páginas de grupo (plano técnico 2.1) dá ✔ em tudo.

### 2.4 Medição por nicho
- 30 dias: entradas pelo `/entrar` (`group_slug`), ofertas/dia, membros e comissão do grupo (wabot), e se a IA cita.
- Nicho sem entrada nem venda em 60 dias: a Flávia decide fechar. Página de grupo fechado vira 301 para o diretório
  (`RENAMED_GROUP_PAGES` em `middleware.ts`) ou fica despublicada guardando o link (regra do CLAUDE.md).

---

## 3. Vitrine do Espelha Grupos no Cuponito

### 3.1 O que já existe (wabot, `develop`)
- P13 (PRs 1-4, 05/12): tabela `groupShowcaseListing` (título, descrição, tema, lojas, Link Inteligente),
  aprovação no admin, e-mails, regra pura `showcasePolicy.js` (`isPubliclyListed`: aprovado, link ativo,
  Pro/Premium em dia, < 3 denúncias), página `espelhagrupos.com.br/grupos-de-achadinhos`, cliques e denúncia pública.
- API pública `GET /api/public/vitrine` (`showcasePublic.js`): até 200 itens com `id, titulo, descricao,
  tema {id, nome}, lojas [{id, nome}], caminho "/g/<slug>"`. **Nunca** convite do WhatsApp, telefone ou e-mail.
  Limite por IP. `POST /api/public/vitrine/:id/denunciar`.
- Temas: geral, casa, beleza, moda, tecnologia, mãe e bebê, pets, esporte, supermercado.
  Lojas: Shopee, ML, Amazon, SHEIN, Magalu, AliExpress, TikTok Shop, outras.

### 3.2 A decisão antes do código (Flávia)
O clique vai para o grupo de **outra pessoa**: a comissão é dela. O ganho do Cuponito é audiência, páginas e
citação; o do Espelha Grupos, um motivo a mais para assinar. Três desenhos, do menor ao maior:

| Desenho | O que o Cuponito mostra | Risco | Ganho |
|---|---|---|---|
| **A. Link** | uma linha no diretório: "Grupos de outros afiliados: vitrine do Espelha Grupos" → `espelhagrupos.com.br/grupos-de-achadinhos` | nenhum | link do Cuponito para o Espelha (o Espelha ganha) |
| **B. Só onde não temos grupo** | nas páginas de tema **sem grupo do Cuponito**, uma seção separada "Grupos de outros afiliados" com os cartões da vitrine daquele tema | lead de um tema que hoje já perdemos | cobre buscas onde hoje o Cuponito não tem nada |
| **C. Ao lado dos nossos** | cartões da vitrine em todas as páginas de nicho | tira entrada dos grupos do Cuponito | mais páginas e mais cartões |

**Recomendação: A agora, B com dado, C não.** B só abre por tema, com: volume de "grupo de [tema] whatsapp"
(2.1), Cuponito sem grupo do tema, e ≥ 3 grupos aprovados na vitrine no tema (página com 1 cartão é fina).

### 3.3 Técnico do desenho A (Cuponito, 1 h)
- Bloco fixo no fim do `content` da página `grupos-de-promocao` (migration com `replace` protegido) ou
  campo novo no Admin, com link `rel="noopener"` (link editorial para site da mesma dona: sem `nofollow`).
- Pronto quando: link no HTML do servidor (`seo:entrega`).

### 3.4 Técnico do desenho B

**wabot (PR para `develop`)**
1. Dois campos novos no `presentPublicListing`: `ofertas_por_dia` (média de 7 dias) e `ultima_oferta_em` (data).
   Fonte: o mesmo registro de envio que o feed público já usa (`smartLinkPublic.js`, `sentAt` por link).
   **Agregado em cache** (recalculado a cada 30 min por job leve, guardado numa coluna/tabela pequena),
   nunca contado a cada pedido: a API recebe tráfego público. Sem processo PM2 novo; RAM estimada desprezível
   (uma consulta agregada a cada 30 min). Mesmo assim, sinalizar na PR (regra de memória do AGENTS.md).
2. `presentPublicListing` com teste (`test/vitrine-grupos-publica.test.js`) para os campos novos e para o
   que **não** pode sair (convite, telefone, e-mail).
3. Cabeçalho de cache (`cache-control: public, max-age=600`) para o Cuponito não bater a cada página.

**Cuponito**
1. `prerender/data.ts`: `fetchVitrine()` lê `https://espelhagrupos.com.br/api/public/vitrine` com timeout de 2 s
   e cache de 10 min no Edge. Falha = seção some (a página nunca quebra por causa da vitrine).
2. Mapa tema da vitrine → página do Cuponito em `site_settings.vitrine_temas` (editável no Admin, regra do projeto),
   ex.: `{"beleza": "maquiagem", "casa": "casa-e-cozinha"}`. Só temas no mapa e liberados pela Flávia aparecem.
3. `renderOffersPage`/`renderGroupPage` (e o React, mesma função de montagem em `src/lib/vitrine.ts`): seção
   **depois** de tudo do Cuponito, título "Grupos de outros afiliados", aviso "grupos de clientes do Espelha Grupos,
   aprovados um a um; o Cuponito não administra esses grupos", cartão com título, descrição, lojas, volume e
   última oferta (campos do wabot), botão para `https://espelhagrupos.com.br/g/<slug>` com `rel="nofollow noopener"`,
   e "Denunciar" (POST para a API do wabot).
4. Medição: os cliques já são contados no wabot (P13 PR 4). No Cuponito, `group_join_clicks` com
   `origin = 'vitrine'` via um `/sair?v=<id>` próprio **não** é necessário: evitar redirecionamento aberto;
   ler o número no admin do wabot.
5. JSON-LD: os grupos da vitrine **não** entram no `ItemList` do Cuponito (não são do Cuponito).
6. Teste: `src/lib/vitrine.ts` (filtro por tema, mínimo de 3, campos vazios) + prerender com a API fora do ar.

**Pronto quando:** uma página de tema liberada mostra ≥ 3 cartões da vitrine no HTML do servidor; com a API
desligada a página sai sem a seção e sem erro; nenhum convite do WhatsApp no HTML.

### 3.5 Medição
- Por tema liberado, 30 dias: cliques na vitrine (wabot), entradas nos grupos do Cuponito na mesma página
  (para ver se caíram), citação na rodada de IA, assinaturas do Espelha com origem "vitrine".

---

## Ordem e dependências

| PR | Repo | Conteúdo | Depende de |
|---|---|---|---|
| D1 | Cuponito | 1.2 a, c, d (view de volume, ordem, ItemList) + 3.3 (link da vitrine) | feeds ligados (2.5); merge do PR A |
| D2 | Cuponito | 1.2 b (resposta direta + FAQ) | dado de palavra |
| N1 | Cuponito | 2.2 (oferta por nicho + pontuação) + 2.3 (gerador de página) | fonte de volume |
| N2… | Cuponito | uma página por nicho escolhido | N1 + decisão da Flávia + grupo criado |
| V1 | wabot | 3.4 wabot (volume e última oferta na API, cache) | OK da Flávia para o desenho B |
| V2 | Cuponito | 3.4 Cuponito (seção por tema) | V1 em produção + temas liberados |

## Decisões da Flávia

1. Fonte de volume de palavras (DataForSEO, Google Ads ou os dois): trava D2, N1, B.
2. Desenho da vitrine no Cuponito: A, B ou nenhum.
3. Para B: quais temas liberar, e se os clientes da vitrine são avisados de que aparecem também no Cuponito
   (o termo de adesão da vitrine fala só do Espelha Grupos: conferir e, se preciso, atualizar o texto do painel antes de V2).
