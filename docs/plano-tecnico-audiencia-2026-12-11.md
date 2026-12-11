# Cuponito: plano técnico do plano de audiência (11/12/2026)

Execução técnica do `plano-ponta-a-ponta-audiencia-2026-12-11.md`. Para cada item: **estado de hoje no
código** (com arquivo), **mudança**, **dado antes** (regra do CLAUDE.md), **teste e critério de
pronto**, **quem**. No fim, a ordem dos PRs.

Convenções do projeto valem para tudo: migration nova (nunca editar migration já na `main`), prerender
nunca pede coluna que pode não existir (`tryQuery` com fallback), mesmo HTML para robô e pessoa,
botão de grupo sempre pelo `/entrar`, o que a Flávia gerencia fica editável no Admin,
`npm run typecheck` + `npm test` verdes (workflow "Checks").

## O que o levantamento do código corrigiu no plano anterior

| Item | O plano dizia | O código mostra |
|---|---|---|
| 1.4 Cupom vencido | rotina parada desde maio | `deactivate-expired-coupons` roda todo dia 06:10 UTC desde `20261022120000`. Falta só **conferir** e **avisar se parar** |
| 1.5 Loja vazia | criar `noindex` | já existe: loja/categoria/oferta sem item = `noindex, follow` (`prerender/render.ts` 375, 906, 996) e fora do sitemap (`api/sitemap.ts`, `liveStoreIds`) |
| 5.2 Autora | criar caixa de autora | já existe (`src/lib/authors.ts`, `authorBox` em `prerender/render.ts`), inclusive nas páginas de grupo (linha 604). Falta conferir em quais páginas o `context.author` vem vazio |
| 5.3 Página de método | página nova | `/como-funciona` existe (`src/routes/como-funciona.tsx`, `howItWorks*` em `src/pages/institutional/content.ts`). É **reescrever**, não criar |
| 8.3 `llms.txt` | incluir nichos | já lista celular, tênis, ração, Natal (`public/llms.txt`, 143 linhas). Falta deixar de ser **manual** |
| 4.1 Cupons do ML | PR no wabot | **Não precisa, na 1ª versão**: `collect_group_offers()` (`20261113120000`) já copia a cada 10 min as mensagens dos grupos da Flávia (texto + link dela). O Cupom IA já põe o código no texto. Basta extrair |

---

## Fase 0. Medição

### 0.1 Visitas
- **Hoje:** `@vercel/analytics` com `inject()` em `src/main.tsx`; `vercel.json` não engole `/_vercel/` (feito nesta branch).
- **Limite:** o plano grátis da Vercel conta páginas vistas e origem, **não** eventos próprios. Eventos
  (clique no grupo, no cupom) ficam nas tabelas do próprio site, que já existem.
- **Pronto quando:** Vercel → Analytics mostra visitas no dia seguinte ao merge.

### 0.2 Busca (Search Console e Bing) por API, sem print
- **Hoje:** `.claude/scripts/` tem `gsc_*`/`google_report.py` (login Google só leitura) e
  `bing_webmaster.py` (hoje só links).
- **Mudança:**
  1. Bing: estender `bing_webmaster.py` com `GetQueryStats` e `GetPageStats` (API do Bing Webmaster,
     chave de API, só leitura). Chave pelo formulário seguro (`request_credential`, host `ssl.bing.com`).
  2. Search Console: login OAuth só leitura do `google_auth.py` (já previsto nas skills).
  3. `scripts/busca-semanal.mjs` (ou o `.py` das skills) grava `docs/medicao/busca-AAAA-MM-DD.csv`.
- **Teste:** rodar uma vez e conferir com o painel do Bing (mesmo total de cliques em 28 dias, ±5%).
- **Quem:** Flávia (criar a chave do Bing e autorizar o Google) · Claude (script).

### 0.3 Funil em uma consulta
- **Hoje:** `group_join_clicks` (origin, group_slug, page_path, source, device, gclid), `coupon_clicks`,
  `group_offers`. Não há uma visão juntando tudo.
- **Mudança:** `scripts/sql/funil-30-dias.sql` (só leitura), por página de origem:
  cliques no grupo (`group_join_clicks`), cliques em cupom (`coupon_clicks`), cliques em oferta (`/ir?u=`),
  e por grupo: ofertas enviadas (`group_offers`). Membros e vendas continuam vindo do wabot (print), pois
  são outro banco.
- **Teste:** Postgres local com linhas de exemplo (como as outras consultas de `scripts/sql/`).

### 0.4 Linha de base
- `docs/medicao/linha-de-base.md`: uma tabela por semana (visitas, cliques no grupo, cliques em cupom/oferta,
  membros, comissão, citação nas IAs). A meta "10 vezes" se lê aqui.

### 0.5 Rodada de IA automática e comparação
- **Hoje:** `scripts/medir-citacao-ia.mjs` + `scripts/lib/citacaoIa.mjs` + workflow `medir-citacao-ia.yml`
  (manual ou por arquivo `.github/pedidos/citacao-ia.txt`), guarda link completo das fontes.
- **Mudança:**
  1. `schedule: '17 10 1,16 * *'` no workflow (**com o OK da Flávia**: ~US$ 0,16/mês).
  2. `scripts/comparar-citacao-ia.mjs <anterior.json> <atual.json>`: por pergunta, citou antes/agora,
     fontes que entraram e saíram. Saída em Markdown no resumo do workflow.
  3. Regra para "o modelo não buscou": resposta sem nenhuma fonte no `ws-busca` = repetir a pergunta
     1 vez (PC gamer e carro/moto da 1ª rodada).
- **Teste:** `tests/citacao-ia.test.ts` ganha casos da comparação e da repetição.

---

## Fase 1. Vazamentos

### 1.1 Merge e migrations
Ordem no SQL Editor: `20261209120000`, `20261209130000`, `20261209140000`, `20261210120000`,
`20261211120000`, `20261211130000`, `20261211140000`. Todas idempotentes (testadas 2× no Postgres local).
O deploy das funções `sync-awin` e `awin-integrations` sai sozinho no merge (`deploy-supabase-functions.yml`).

### 1.2 Natal no Bing (urgente)
- **Manual (Flávia):** Bing Webmaster → Inspeção de URL → Solicitar indexação de
  `/ofertas/decoracao-de-natal` e `/ofertas/presentes-de-natal`.
- **Técnico:** IndexNow hoje só é chamado pelo editor do blog (`AdminBlogEditor.tsx` → `src/lib/indexnow.ts`
  → `api/indexnow.ts`). Ver 8.2. Para já: `scripts/indexnow-enviar.mjs <url...>` que chama o `api/indexnow.ts`
  de produção (o mesmo caminho do blog). **Só roda com o OK da Flávia** (avisa o Bing).
- **Pronto quando:** as 2 URLs aparecem como indexadas no Bing e a próxima rodada de IA mostra se passaram a ser citadas.

### 1.3 Awin, Lomadee, Shopee
- **Flávia:** token da Awin (copiar o que termina em `231f`, **não** gerar outro), conferir a conta 2740940, sync da Lomadee.
- **Técnico (aviso que se resolve sozinho):** banner no Admin → Integrações quando a mesma conta tem
  3 `sync_logs` seguidos com `status = 'error'` (lê `sync_logs`, sem tabela nova). Hoje o 401 só aparece
  se alguém abrir o log.
- **Teste:** função pura `contaComFalhaSeguida(logs)` em `src/lib/` + teste.

### 1.4 Cupom vencido: conferir e avisar
- **Conferir (Flávia, 1 consulta):**
  `SELECT status, start_time FROM cron.job_run_details WHERE jobid = (SELECT jobid FROM cron.job WHERE jobname = 'deactivate-expired-coupons') ORDER BY start_time DESC LIMIT 3;`
- **Avisar:** card no Admin → Dashboard: "cupons ativos com validade vencida: N". Se N > 0 depois das
  07:00 de Brasília, a rotina não rodou. Consulta: `coupons` com `status` e `expiry < now()` (count, `head: true`).
- O site já esconde vencidos na leitura (`notExpiredFilter`, `src/lib/couponValidity.ts`, com teste).

### 1.5 Páginas finas
- Loja/categoria vazia: **já resolvido**.
- Falta medir as lojas com 1–2 cupons: só depois do 0.2 (impressões no Search Console). Sem dado, nada muda.

### 1.6 "Verificado" sem verificação
- **Hoje:** ~30 lugares. Os que afirmam algo de **cada cupom** (mais graves):
  `CouponCard.tsx:69` "verificado hoje", `StoreCouponCard.tsx:80/105`, `StorePage.tsx:160` "Verificado hoje".
  Os que afirmam do **site**: `Footer.tsx:22` ("Todos os cupons são verificados diariamente pela nossa equipe"),
  `institutional/content.ts:66` ("Cada código é verificado antes de ir pro ar"), `AboutPage.tsx:23`,
  `prerender/render.ts:1050`, `public/llms.txt:4`, `useSettings.ts:42-51` (padrões do Admin),
  `src/lib/seo.ts:59/66` (meta de todas as lojas). Títulos: `CuponsPage.tsx:70`, `index.html:34`, `render.ts:1317`.
- **A base já existe:** `coupon_evidence` (observed_at, status) e `coupon_validation_events`
  (validation_status, success) do `scan-coupon-sources`. Só não chegam ao cartão.
- **Mudança, em 2 PRs:**
  1. **Selo por cupom (verdade):** migration com `coupons.verified_at timestamptz NULL` e
     `coupons.last_seen_at timestamptz NULL`, preenchidas por gatilho a partir de `coupon_validation_events`
     (success = true) e `coupon_evidence` (observed_at). O cartão mostra "verificado em DD/MM" só com
     `verified_at`; senão "visto em DD/MM" com `last_seen_at`; senão "atualizado em" com `updated_at`.
     Função pura `seloDoCupom(coupon, agora)` em `src/lib/` + teste. Prerender pede as colunas novas
     pelo `tryQuery` com fallback (regra do projeto). `COUPON_COLUMNS` (`useCoupons.ts`) ganha as duas colunas
     **só depois** da migration rodar (senão 400): o hook tenta e cai para as colunas de hoje.
  2. **Frases do site:** trocar as afirmações do site pelas que o site cumpre. **Dado antes** para os
     títulos: Search Console, consultas com "verificado" (se trazem clique, o título fica até ter selo real).
     Frases novas aprovadas pela Flávia; padrões do Admin (`useSettings.ts`) mudam junto, e o valor salvo
     no banco ela troca no Admin → SEO.
- **Pronto quando:** nenhum cartão diz "verificado" sem `verified_at`; `grep -ri "verificado hoje" src prerender` vazio.

---

## Fase 2. Páginas de grupo no modelo das que são citadas

### 2.1 Auditoria automática (só leitura)
- **Script** `scripts/auditar-paginas-grupo.mjs`, roda no GitHub Actions contra produção (daqui o domínio é bloqueado),
  lendo o HTML do servidor de cada URL do sitemap com `/ofertas/` e `/grupo-whatsapp/`. Para cada página:
  1. 1º parágrafo do `<article>` contém o nome do grupo, "grupo" e "WhatsApp";
  2. número de ofertas (`offer_volume`) presente no HTML;
  3. FAQ (JSON-LD `FAQPage`) com uma pergunta "Tem grupo de … no WhatsApp?";
  4. data da última oferta visível (`<time>`);
  5. botão com `href` para `/entrar?…g=<slug>`;
  6. autora (`rel="author"`) e "Atualizado em";
  7. links internos recebidos (conta no HTML de todas as páginas do sitemap) ≥ 3.
- **Saída:** `docs/medicao/auditoria-paginas-grupo-AAAA-MM-DD.md` (tabela, ✔/✘ por critério).
  As páginas citadas (celular, tênis, ração) servem de **controle**: precisam passar em tudo.
- **Teste:** as regras ficam em `scripts/lib/auditoriaGrupo.mjs` (puro) com teste sobre HTML de exemplo.

### 2.2 Completar o que falta
- Uma migration por leva (`UPDATE whatsapp_group_pages` com `replace` protegido por `LIKE`, como
  `20261211120000`): só texto, nunca slug.
- **Dado antes:** a pergunta exata do FAQ e o termo do 1º parágrafo vêm de "As pessoas também
  perguntam", Planejador (ou DataForSEO / API do Google Ads, decisão pendente) e da rodada de IA.

### 2.3 Sinal de vida
- Página de grupo sem oferta há 7 dias (feed parado) = aviso no Admin (lê `group_offers.sent_at` por `feed_slug`).
  Depende do 2.5.

### 2.4 Grupos novos
- Processo: dado → grupo criado no wabot → página por migration (`whatsapp_group_pages`) → `llms.txt` (8.3)
  → links de 3 páginas → IndexNow (8.2) → diretórios (3.1) → rodada de IA em 15 dias.

### 2.5 Feeds dos nichos
- `SMART_LINK_PUBLIC_FEED` no `.env` da API do wabot (Flávia; regras do wabot: `.env` de produção só com OK).

---

## Fase 3. Marca fora do site

### 3.1 Diretórios
- **Feito:** `scripts/sql/grupos-para-diretorios.sql` (planilha com link `/entrar?o=dir_<diretório>&g=<slug>` por grupo e diretório).
- **Mudança:** aba Admin → Captação do grupo ganha o filtro "Diretórios" (`origin LIKE 'dir_%'`), em
  `AdminGroupFunnelTab.tsx` (como já faz com `html_` e `_qr`, linhas 58-59).
- **Medir:** 15 dias depois, rodada de IA + entradas por diretório. Diretório sem entrada em 30 dias sai.

### 3.2 LinkedIn e fóruns
- Rascunho do post da página da empresa em `docs/linkedin/` (Claude); a Flávia publica.
  Modelo: o post da Promobit que a IA citou (11/12).

### 3.3 Perfis da marca no JSON-LD
- **Hoje:** `sameAs` da `Organization` fixo no código (`prerender/html.ts:158`, `src/hooks/useJsonLd.ts:101/119/131`).
- **Mudança:** `site_settings.social_profiles` (lista de URLs), editável no Admin → SEO (regra: o que a
  Flávia gerencia fica no Admin). Prerender lê com fallback para a lista de hoje. React e prerender usam
  a mesma função `organizationSameAs(settings)` em `src/lib/`.
- **Teste:** validador de JSON-LD (Rich Results Test) na home e em uma página de grupo.

---

## Fase 4. Cupons

### 4.1 Cupons do Mercado Livre a partir dos grupos da Flávia (sem PR no wabot)
- **Fonte:** `group_offers` (texto da mensagem enviada pelos grupos da Flávia, link convertido dela, `store`,
  `sent_at`), preenchida a cada 10 min por `collect_group_offers()`.
- **Extração:** função SQL `extrair_cupons_ml()` (migration) ou Edge Function, a cada 30 min:
  1. ofertas com `store` do Mercado Livre nas últimas 24 h;
  2. código por regra (padrão "cupom: XXXX", maiúsculas e números, 4 a 20 caracteres, lista de palavras
     que não são código); a regra fica em `src/lib/cupomDoTexto.ts` (pura, com teste) e a mesma regra em SQL;
  3. grava em `coupon_evidence` (`source_type = 'grupo_cuponito'`, `normalized_code`, `observed_at` = 1ª vez,
     `expires_at` = última vez visto + 24 h, `extracted_payload` com a regra de uso se o texto trouxer);
  4. cria/atualiza o cupom em `coupons` (loja ML, `store_id` da loja, `link` = vitrine com
     `matt_word=475630078`, `expiry` = `expires_at`, `last_seen_at`) → some sozinho pelo `notExpiredFilter`.
- **Por que assim:** o código só entra se saiu num grupo da Flávia, com o link dela. Nada do texto de outra pessoa vai ao site.
- **Plano B (se a regra errar muito):** PR no wabot (branch de `develop`, PR para `develop`, staging antes)
  pondo o campo `coupon` estruturado no `ofertas.json` (`smartLinkPublic.js`, `select` da linha 271).
  Não muda envio, sessão nem fila; não aumenta RAM.
- **Teste:** `tests/cupom-do-texto.test.ts` com 30 mensagens reais do feed (códigos verdadeiros e falsos
  positivos como "FRETE GRÁTIS", "PIX", "R$"). Critério: 0 falso positivo nas 30.
- **Admin:** os cupons aparecem em `AdminCouponIntelligenceControl.tsx` (evidências) com "apagar".

### 4.2 Página
- **Dado antes:** "cupom mercado livre" e variações (volume, Trends). Primeiro passo sem página nova:
  a página da loja ML (`/desconto/<slug-do-ml>`) mostra os códigos.

### 4.3 1º cupom no topo da página de loja
- **Hoje:** `renderStorePage` (`prerender/render.ts` ~350-410) e `StorePage.tsx`.
- **Mudança:** bloco antes de qualquer texto, no HTML do servidor: código (ou "sem código"), regra,
  selo (1.6: verificado/visto em), botão `/ir?c=<id>`, botão do grupo da loja (`groupPageForStore`).
  React com o mesmo bloco (mesma ordem, sem cloaking).
- **Teste:** `npm run seo:entrega` confere o bloco no HTML sem JavaScript (nova checagem no script).

---

## Fase 5. Confiança (E-E-A-T)

### 5.1 Empresa
- `site_settings.company_info` (razão social, CNPJ, cidade, e-mail), editável no Admin → SEO.
  "Quem somos" (prerender `render.ts` ~1050 e `AboutPage.tsx`) e `Organization` (`legalName`, `taxID`,
  `address`) leem dali. Sem dado = o campo não aparece (nunca "CNPJ: pendente").
- **Flávia:** CNPJ ou MEI.

### 5.2 Autora
- Conferir pela auditoria 2.1 (critério 6) as páginas sem `context.author`; corrigir na origem do contexto.
- **Flávia:** foto e minibio em `blog_authors` (Admin → Blog → Autores).

### 5.3 Como funciona
- Reescrever `howItWorksIntro/Steps/Closing` (`src/pages/institutional/content.ts`): quem posta, de onde vêm
  as ofertas, link de afiliado, como sair, como denunciar, o que o selo de cupom quer dizer (1.6).
- Link "Como funciona" no fim de cada página de grupo (`renderGroupPage`/`renderOffersPage` + React).
- Texto aprovado pela Flávia.

---

## Fase 6. Conversão
- 6.1 feito. 6.2 e 6.3 no wabot (Flávia).
- 6.4: com o 2.5 ligado, conferir na auditoria 2.1 que toda `/ofertas/*` tem oferta com `/ir?u=`.
- 6.5: teste A/B só com volume (skill `ab-testing` calcula o tamanho).

## Fase 7. Canais novos
- Só com dado e escolha da Flávia. Técnico já pronto: `/entrar` aceita `d=telegram` (canal do Telegram por página).

## Fase 8. Técnico

### 8.1 Entrega no CI
- Workflow em `deployment_status` (Vercel, prévia pronta) roda `npm run seo:entrega -- --host <url da prévia>`.
  `seo:robos` só em produção, semanal.

### 8.2 IndexNow para tudo que muda
- **Hoje:** só o blog (`AdminBlogEditor.tsx`).
- **Mudança:** Edge Function `indexnow-diario` (pg_cron 1×/dia): junta as URLs que mudaram em 24 h
  (`whatsapp_group_pages.updated_at`, lojas com cupom novo, posts) e manda num pedido só ao IndexNow
  (máx. 10.000 URLs). Também no salvar da página de grupo no Admin (mesmo `pingIndexNow`).
- **Teste:** função pura que monta a lista (sem duplicada, só URL do domínio) + teste.

### 8.3 `llms.txt` gerado
- `api/llms.ts` monta a seção de grupos a partir de `whatsapp_group_pages` publicadas (nome, volume, URL),
  com o texto fixo de hoje no topo; `vercel.json` aponta `/llms.txt` para ele. Assim página nova entra sozinha.
- **Teste:** compara com o `public/llms.txt` atual: nenhuma URL de hoje some.

### 8.4 Velocidade
- CrUX/PageSpeed das 5 páginas mais visitadas (depois do 0.1), pela skill `seo-google`. Corrigir só o vermelho de dado de campo.

### 8.5 Links internos
- Critério 7 da auditoria 2.1. Página com < 3 links recebidos entra em "Leia também"/rodapé da categoria certa.

---

## Fase 9. Rotina automática

| Quando | O quê | Onde |
|---|---|---|
| Todo dia 06:10 UTC | desliga cupom vencido | pg_cron (existe) |
| Todo dia | IndexNow das páginas que mudaram | 8.2 |
| A cada 30 min | cupons do ML dos grupos | 4.1 |
| Toda semana | Bing + Search Console → `docs/medicao/` | 0.2 |
| Dias 1 e 16 | rodada de IA + comparação | 0.5 |
| Todo mês | auditoria das páginas de grupo + auditoria de tags | 2.1 + `scripts/sql/` |

---

## Ordem dos PRs

| PR | Conteúdo | Depende de | Esforço |
|---|---|---|---|
| **A** (esta branch) | Lomadee, Natal, Netshoes, ML vitrine, TS, testes, rodada de IA, planos | merge | pronto |
| **B** | 0.3 funil SQL · 1.3 aviso de sync · 1.4 card de vencidos · 3.1 filtro Diretórios | A | 1 dia |
| **C** | 0.5 rodada automática + comparação | A + OK do gasto | 0,5 dia |
| **D** | 2.1 auditoria das páginas de grupo (workflow) | A | 1 dia |
| **E** | 1.6 selo por cupom (migration + gatilho + cartão + prerender) | A | 1,5 dia |
| **F** | 4.1 cupons do ML dos grupos + 4.3 cupom no topo | E (selo) | 2 dias |
| **G** | 8.2 IndexNow diário · 8.3 `llms.txt` gerado · 3.3 `social_profiles` | A | 1 dia |
| **H** | 5.1 empresa · 5.3 como funciona · 1.6 frases do site | CNPJ + textos aprovados | 1 dia |
| **I** | 0.2 Bing e Search Console por API | chaves da Flávia | 1 dia |
| **J** | 2.2 páginas de grupo, por leva | D + dado de palavra | por leva |

Cada PR: `npm run typecheck`, `npm test`, `npx vite build`, SQL testado 2× no Postgres local,
e as consultas de conferência para a Flávia rodar depois do merge.

## Decisões pendentes da Flávia (bloqueiam PR)

1. Merge do PR A.
2. Fonte de volume de palavras: DataForSEO, API do Google Ads ou os dois (bloqueia J e 4.2).
3. Gasto da rodada automática (~US$ 0,16/mês) (C).
4. Chave do Bing Webmaster e login só leitura do Search Console (I).
5. CNPJ/MEI, foto e minibio, textos de "Como funciona" e das frases do site (H).
