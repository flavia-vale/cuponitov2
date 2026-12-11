# Especificação de implementação: PRs do plano de audiência (para outra IA executar)

Fonte: `docs/plano-tecnico-audiencia-2026-12-11.md` e `docs/plano-tecnico-diretorio-nichos-vitrine-2026-12-11.md`.
Este documento é a ordem de serviço: cada PR com escopo fechado, arquivos, código esperado, testes,
critério de pronto e o que fica fora. **Não fazer nada fora do escopo de cada PR.**

---

## 0. Antes de começar (vale para todas as PRs)

### 0.1 Leia primeiro
1. `CLAUDE.md` (regras do projeto, prevalecem sobre qualquer skill).
2. Os dois planos técnicos acima.
3. O código citado em cada PR, antes de mudar.

### 0.2 Regras que derrubam PR se forem quebradas
- **Dado antes de texto.** Página, título, H1, meta, FAQ, chamada ou texto novo visível ao público só com o
  dado de mercado entregue pela Flávia. PR que precisa de texto: implemente o mecanismo e deixe o texto
  num lugar editável (migration separada ou Admin), marcado `[TEXTO PENDENTE: aprovação da Flávia]` na descrição da PR.
  **Nunca invente número** (ofertas por dia, volume, membros).
- **Migrations:** sempre arquivo novo `supabase/migrations/AAAAMMDDHHMMSS_nome.sql`, idempotente (rodar 2× não muda
  nada na 2ª vez), com cabeçalho explicando o porquê. **Nunca editar migration que já está na `main`.**
- **Prerender** (`prerender/`): nunca pedir coluna/tabela/view que pode ainda não existir. Use `tryQuery`
  (`prerender/data.ts:40`, devolve `null` em erro) com fallback para o comportamento de hoje.
- **Mesmo HTML para robô e pessoa** (sem cloaking). React monta com `createRoot`, não `hydrateRoot`.
- **Botão de grupo do Cuponito sempre pelo `/entrar`** (`buildJoinTrackingHref`, `src/lib/groupJoinTracking.ts`).
  Grupo certo de cada página só por `src/lib/whatsappGroup.ts` (`groupPageForStore`, `groupPageForNiche`).
- **`useCoupons.ts`: NUNCA join com `stores`** (a coluna `color` não existe; erro 42703 já aconteceu 3 vezes).
- **Gerenciável pela Flávia = editável no Admin** (padrão `site_settings` + aba do Admin).
- **As abas do Admin aparecem em dois arquivos:** `src/pages/AdminDashboard.tsx` e `src/pages/AdminCouponsDashboard.tsx`.
  Aba nova ou mudança de aba: os dois, e `src/components/admin/AdminSidebar.tsx`.
- **Tipos do Supabase** (`src/integrations/supabase/types.ts`) são mantidos à mão (não há acesso para gerar).
  Tabela/coluna/view nova: acrescente o tipo no mesmo PR. `group_offers` e `group_offer_fetches` **ainda não estão** lá:
  quem usar primeiro, acrescenta.
- Sem `aggregateRating`/`review` no JSON-LD. Sem promessa de resultado.
- Mobile: sem margem negativa para sangrar a tela; `overflow-x-hidden` no wrapper da página.
- Comentários em português, curtos, dizendo o porquê (padrão do repositório).

### 0.3 Ambiente e comandos
- Node: o `package.json` pede 24. Se a máquina tiver 22: `npm ci --engine-strict=false`.
- Checagens obrigatórias antes de cada commit:
  ```
  npm run typecheck
  npm test
  npx vite build
  ```
  (o workflow `.github/workflows/checks.yml` roda `typecheck` e `test` em todo PR).
- Testes: `node:test` em `tests/*.test.ts`, rodados com `--experimental-strip-types` (sem Jest/Vitest).
  Importe com extensão `.ts`/`.mjs`. Regras novas ficam em **funções puras** (sem Supabase, sem React) para serem testáveis.
- **SQL:** teste toda migration num Postgres local, 2 vezes seguidas, com tabelas mínimas e linhas de exemplo:
  ```
  service postgresql start
  # arquivos precisam ser legíveis pelo usuário postgres: copie para /tmp/<pasta> com chmod 644
  su postgres -c "psql -v ON_ERROR_STOP=1 -f /tmp/x/schema.sql -f /tmp/x/migration.sql -f /tmp/x/migration.sql"
  ```
  Registre na descrição da PR o que foi testado e o resultado da 2ª rodada (deve mudar 0 linhas).
- A máquina de desenvolvimento normalmente **não alcança** `cuponito.com.br` nem o Supabase. Tudo que precisa de
  produção vira (a) consulta para a Flávia rodar no SQL Editor ou (b) workflow do GitHub Actions.

### 0.4 Branches e PRs
- Base: `main` depois do merge do PR A (`claude/gracious-edison-mr23s4`). Se o PR A ainda não tiver entrado, crie a
  branch a partir dele e diga isso na descrição.
- Uma branch por PR: `feat/<letra>-<assunto>` (ex.: `feat/b-funil-avisos`).
- Descrição da PR com: o que muda, por quê (link para o plano), como testar, **migrations a rodar e em que ordem**,
  consultas de conferência para a Flávia, e o que ficou de fora.
- Não faça merge. Não crie PR sem pedido da Flávia.

### 0.5 Ordem e dependências

```
A (merge) ─┬─ B ── (nada depende)
           ├─ C
           ├─ D ── J (por leva)
           ├─ E ── F
           ├─ G
           ├─ D1 (precisa dos feeds ligados no wabot)
           ├─ H (precisa de CNPJ e textos)
           ├─ I (precisa de chaves)
           └─ N1 (precisa da fonte de volume) ── N2…
V1 (wabot, outra sessão) ── V2
```

---

## PR B — Funil, avisos e filtro "Diretórios"

**Objetivo:** a Flávia ver o funil numa consulta e o Admin avisar sozinho quando sync ou rotina de vencidos param.

### B.1 `scripts/sql/funil-30-dias.sql` (só leitura)
Uma consulta, saída em uma tabela (o SQL Editor mostra só o último resultado):
```
página (page_path) | cliques no grupo | cliques em cupom | cliques em oferta
```
- `group_join_clicks` (colunas: `created_at, device, gclid, source, group_slug, id, origin, page_path`): count por `page_path`, últimos 30 dias.
- `coupon_clicks` (colunas: `coupon_id, created_at, device, id, origin, page_path, source, store`): count por `page_path`.
- Cliques em oferta `/ir?u=`: descobrir onde o `middleware.ts` grava (comentário na linha ~591: "Grava loja, grupo, página,
  botão") e usar a mesma tabela. Se for a `coupon_clicks` com outro `origin`, separar por `origin`.
- `FULL OUTER JOIN` entre os três agregados por `page_path` (aqui JOIN é permitido: é o Postgres do Cuponito).
- `ORDER BY` cliques no grupo desc, `LIMIT 100`.
- Segunda consulta no mesmo arquivo, comentada (`-- Parte 2`), por `group_slug`: entradas e ofertas enviadas
  (`group_offers` por `feed_slug`, mapeando com `whatsapp_group_pages.join_url` como faz `collect_group_offers`).
- Testar no Postgres local com linhas de exemplo.

### B.2 Aviso de sincronização falhando
- `src/lib/syncHealth.ts` (puro):
  ```ts
  export type SyncLogLite = { account_id: string; started_at: string; status: string; error_message: string | null };
  /** Contas cujos N últimos logs (por started_at desc) são todos 'error'. */
  export function accountsFailingInARow(logs: SyncLogLite[], n = 3): { account_id: string; last_error: string | null; since: string }[];
  ```
- Teste `tests/sync-health.test.ts`: 3 erros seguidos → aparece; erro, sucesso, erro → não; menos de 3 logs → não; ordena por data, não pela ordem do array.
- `src/components/admin/AdminIntegrationsTab.tsx`: no topo, banner vermelho com cada conta em falha (nome da conta de
  `affiliate_accounts`, o `error_message` encurtado para 160 caracteres e "desde DD/MM HH:mm").
  Query: `sync_logs` dos últimos 7 dias, `select('account_id, started_at, status, error_message')`, `order started_at desc`, `limit 300`.
  Hook com React Query, `staleTime` 5 min, `queryKey: ['sync-health']`.

### B.3 Aviso de cupons vencidos ativos
- `src/components/admin/AdminDashboardTab.tsx`: card "Cupons ativos já vencidos: N".
  Query: `supabase.from('coupons').select('id', { count: 'exact', head: true }).eq('status', true).lt('expiry', new Date().toISOString())`.
  N > 0 → card âmbar com o texto "A rotina diária de vencidos (06:10 UTC) não rodou ou falhou. Confira no Supabase: cron.job_run_details, job deactivate-expired-coupons."
  N = 0 → card verde discreto.
- Em `scripts/sql/`, `conferir-rotina-vencidos.sql` com a consulta do `cron.job_run_details` (ver plano técnico 1.4).

### B.4 Filtro "Diretórios" na Captação
- `src/components/admin/AdminGroupFunnelTab.tsx` já separa `html_` e `_qr` (linhas 58-59). Acrescente:
  - contagem `origin LIKE 'dir_%'`;
  - tabela "Por diretório": `origin` sem o prefixo `dir_`, entradas, último clique.
- Função pura `groupByDirectory(rows)` em `src/lib/groupJoinTracking.ts` (ou arquivo novo) + teste.

### Pronto quando
`typecheck`, `test`, `build` verdes; os 2 SQL testados localmente; screenshots dos 3 avisos (com dados de exemplo) na PR.
**Fora do escopo:** mudar qualquer sync, mudar o cron.

---

## PR C — Rodada de IA automática e comparação

**Já existe:** `scripts/medir-citacao-ia.mjs`, `scripts/lib/citacaoIa.mjs` (PERGUNTAS, MOTORES, `montarPedido`,
`lerResposta` com `fontes` e `links`, `classificar`, `custo`), workflow `.github/workflows/medir-citacao-ia.yml`
(manual + pedido por arquivo `.github/pedidos/citacao-ia.txt` com `ia=` e `so=`; resultado volta como commit em
`docs/dados-citacao-ia/`), segredo `WAVESPEED_API_KEY` no repositório.

### C.1 Agendamento (só com o OK da Flávia registrado na PR)
- `schedule: - cron: '17 10 1,16 * *'` no workflow. No evento `schedule`, também devolver o resultado como commit
  **na `main`?** Não: em `schedule`, só artefato + resumo (`GITHUB_STEP_SUMMARY`). Commit automático só no pedido por arquivo.

### C.2 Repetir quando o modelo não buscou
- Em `medir-citacao-ia.mjs`: no motor com `busca: true`, resposta com `fontes.length === 0` → repetir a pergunta 1 vez;
  registrar `repetida: true` no JSON. Conta no teto de gasto.
- Função pura `precisaRepetir(motor, resposta)` em `scripts/lib/citacaoIa.mjs` + teste.

### C.3 Comparação entre rodadas
- `scripts/comparar-citacao-ia.mjs <anterior.json> <atual.json>` → Markdown:
  por pergunta e motor: citou antes/agora (✔/✘), fontes que entraram, fontes que saíram, posição do Cuponito
  (ordem do primeiro link `cuponito.com.br` em `links`; `—` se não está).
- Lógica pura em `scripts/lib/compararCitacao.mjs` + `tests/comparar-citacao.test.ts`.
- No workflow: depois da rodada, se existir JSON anterior em `docs/dados-citacao-ia/` (o mais recente por nome),
  roda a comparação e escreve no `GITHUB_STEP_SUMMARY` (e, no pedido por arquivo, salva `comparacao-<data>.md` junto).

### Pronto quando
Testes verdes; um `workflow_dispatch` de teste com `--so=1` gera o resumo com a comparação.
**Fora do escopo:** mudar as 8 perguntas (a série tem que comparar). Perguntas novas = conjunto separado (`PERGUNTAS_EXTRA`), nunca dentro de `PERGUNTAS`.

---

## PR D — Auditoria automática das páginas de grupo

### D.1 Regras puras: `scripts/lib/auditoriaGrupo.mjs`
Entrada: `{ url, html, slug, nome }`. Saída: um objeto com 7 critérios (`ok: boolean`, `detalhe: string`):
1. `primeiroParagrafo`: o 1º `<p>` de texto dentro de `<article>` (ignorando o de byline/data) contém o nome do grupo,
   "grupo" e "WhatsApp" (sem acento/caixa).
2. `numeroDeOfertas`: há "oferta(s) por dia|semana" com número no `<article>`.
3. `faqPerguntaExata`: o JSON-LD `FAQPage` tem uma `Question.name` que casa `/^tem grupo de .+ no whatsapp\??$/i`.
4. `ultimaOferta`: há `<time datetime=…>` ligado a "última oferta" (ver `latestOfferLine` em `prerender/render.ts`).
5. `botaoEntrar`: `<a href>` com `/entrar?` e `g=<slug>`.
6. `autoria`: `rel="author"` e "Atualizado em".
7. `linksRecebidos`: preenchido pelo script (D.2), ok se ≥ 3.
Use um parser leve sem dependência nova (regex sobre o HTML do prerender é aceitável: o HTML é nosso e previsível).
Teste `tests/auditoria-grupo.test.ts` com 2 HTMLs de exemplo (um que passa em tudo, um que falha em cada critério),
montados a partir do formato real de `renderGroupPage`/`renderOffersPage`.

### D.2 Script `scripts/auditar-paginas-grupo.mjs`
- Lê `https://www.cuponito.com.br/sitemap.xml`, pega URLs com `/ofertas/` e `/grupo-whatsapp/`, baixa cada uma
  (concorrência 4, timeout 15 s, user-agent genérico), roda D.1.
- Critério 7: baixa também as outras URLs do sitemap (todas as páginas do site, concorrência 4) e conta quantas têm
  `<a href>` para cada página de grupo.
- Saída: `docs/medicao/auditoria-paginas-grupo-AAAA-MM-DD.md` (tabela, ✔/✘ por critério, uma linha por página; no topo,
  as 3 páginas de controle `grupo-whatsapp/celular`, `ofertas/tenis`, `ofertas/racao`).

### D.3 Workflow `.github/workflows/auditar-paginas-grupo.yml`
- `workflow_dispatch` + pedido por arquivo (`.github/pedidos/auditoria-grupos.txt`, mesmo padrão do `medir-citacao-ia.yml`:
  resultado volta como commit em `docs/medicao/`).
- Mensal opcional (`schedule`), comentado até a Flávia pedir.

### Pronto quando
Teste verde; um pedido por arquivo gera o relatório. Se uma página de controle falhar em algum critério, a regra
está errada: ajuste a regra, não a página.
**Fora do escopo:** corrigir páginas (isso é o PR J).

---

## PR E — Selo verdadeiro por cupom

### E.1 Migration `…_selo_do_cupom.sql`
- `ALTER TABLE public.coupons ADD COLUMN IF NOT EXISTS verified_at timestamptz, ADD COLUMN IF NOT EXISTS last_seen_at timestamptz;`
- Função + gatilho em `coupon_validation_events` (`AFTER INSERT`): `success = true` e `coupon_id` não nulo →
  `UPDATE coupons SET verified_at = greatest(coalesce(verified_at, 'epoch'), NEW.created_at)`.
- Função + gatilho em `coupon_evidence` (`AFTER INSERT OR UPDATE OF observed_at`): `coupon_id` não nulo →
  `last_seen_at = greatest(…, NEW.observed_at)`.
- Preenchimento inicial (backfill) a partir das duas tabelas, idempotente.
- Índice: nenhum novo (não se filtra por essas colunas).
- Testar no Postgres local: inserir eventos e ver as colunas; rodar 2×.
- Atualizar `types.ts` (`coupons` Row/Insert/Update).

### E.2 Regra pura `src/lib/couponTrust.ts`
```ts
export type CouponSeal =
  | { kind: 'verificado'; at: string }   // verified_at nos últimos 30 dias
  | { kind: 'visto'; at: string }        // last_seen_at
  | { kind: 'atualizado'; at: string }   // updated_at
  | { kind: 'nenhum' };
export function couponSeal(c: { verified_at?: string | null; last_seen_at?: string | null; updated_at?: string | null }, now?: Date): CouponSeal;
export function couponSealLabel(seal: CouponSeal): string | null; // "Verificado em 11/12", "Visto em 11/12", "Atualizado em 11/12"
```
Teste: cada ramo, verificado com mais de 30 dias cai para "visto"/"atualizado", datas inválidas.

### E.3 Leitura sem quebrar antes da migration
- `src/hooks/useCoupons.ts`: `COUPON_COLUMNS` de hoje continua; crie `COUPON_COLUMNS_WITH_SEAL = COUPON_COLUMNS + ', verified_at, last_seen_at'`.
  A query tenta com selo; erro com código `42703` (coluna inexistente) → repete com `COUPON_COLUMNS`. Encapsule em
  `selectCouponsWithFallback` (um lugar só) e use nos hooks que listam cupom. **Sem join com stores.**
- `prerender/data.ts`: a lista de colunas de cupom (`'id,code,title,…'`, ~linha 237) ganha as duas colunas via `tryQuery`;
  `null` → refaz sem elas. `PrerenderCoupon` ganha os campos opcionais.

### E.4 Onde o selo aparece (trocar o "verificado hoje" fixo)
- `src/components/CouponCard.tsx:69`, `src/components/StoreCouponCard.tsx:80` e `:105`, `src/pages/StorePage.tsx:160`:
  usar `couponSealLabel(couponSeal(coupon))`; `null` → não mostra selo.
- Prerender (`renderStorePage` e onde o cartão de cupom é montado no HTML): mesmo rótulo.
- `grep -rni "verificado hoje" src prerender` tem que voltar vazio.

### Pronto quando
Testes verdes; build verde; screenshot de cartão nos 3 estados.
**Fora do escopo:** frases do site e títulos com "Verificados" (vão no PR H, com dado do Search Console).

---

## PR F — Cupons do Mercado Livre a partir dos grupos + 1º cupom no topo da loja

Depende do E (selo). Não mexe no wabot.

### F.1 Descobrir o dado (antes de codar)
Peça à Flávia para rodar e cole o resultado na PR:
```sql
SELECT store, count(*) FROM public.group_offers WHERE sent_at > now() - interval '7 days' GROUP BY 1 ORDER BY 2 DESC;
SELECT left(text, 300) FROM public.group_offers WHERE store ILIKE 'mercado%' AND text ~* 'cupom' ORDER BY sent_at DESC LIMIT 40;
```
O `store` vem do wabot como `platform` em minúsculas (`publicOfferFeed.js`: `String(row.platform).split('+')[0].trim().toLowerCase()`);
o valor exato do ML (`mercadolivre`?) sai da 1ª consulta. As 40 mensagens viram a base de teste (F.2).

### F.2 Regra pura `src/lib/couponFromText.ts`
```ts
export type ExtractedCoupon = { code: string; rule: string | null };
/** Códigos de cupom escritos na mensagem. Vazio se nada confiável. */
export function couponsFromOfferText(text: string): ExtractedCoupon[];
```
- Aceita: após "cupom", "código", "use o cupom", "🎟️", com ou sem ":"; código `[A-Z0-9]{4,20}` com pelo menos 1 letra.
- Recusa: lista de palavras (`FRETE`, `GRATIS`, `GRÁTIS`, `PIX`, `OFF`, `HOJE`, `LINK`, `PROMO` sozinho, `SHOPEE`, `AMAZON`,
  `MERCADO`, `LIVRE`, `BLACK`, `FRIDAY`), valores (`R$`, `%`), códigos dentro de URL.
- `rule`: trecho tipo "R$ 20 off acima de R$ 150" quando estiver na mesma linha.
- Teste `tests/coupon-from-text.test.ts` com as 40 mensagens reais do F.1 (anonimizar nada: são públicas), mais 10 falsos
  positivos inventados. Critério: **0 falso positivo**; recall registrado na PR.
- A mesma regra em SQL (`public.coupons_from_offer_text(text) RETURNS TABLE(code text, rule text)`) na migration;
  teste no Postgres local com as mesmas mensagens e **mesmo resultado** do TS (script que compara os dois).

### F.3 Migration `…_cupons_ml_dos_grupos.sql`
- Função `public.collect_ml_coupons()` `SECURITY DEFINER`, `REVOKE` de `anon`/`authenticated` (padrão de `collect_group_offers`):
  1. `group_offers` com `store = '<valor do ML>'` e `sent_at > now() - interval '24 hours'`;
  2. `coupons_from_offer_text(text)` → por `code`: `first_seen = min(sent_at)`, `last_seen = max(sent_at)`, `rule` mais recente;
  3. upsert em `coupon_evidence` (`source_type = 'grupo_cuponito'`, `marketplace_slug = 'mercado-livre'` ou o slug usado
     em `coupon_sources`, `normalized_code`, `raw_code`, `observed_at = last_seen`, `expires_at = last_seen + 24h`,
     `status = 'observed'`, `content_hash` = md5(code||date_trunc('hour', last_seen)), `source_url` = link da oferta);
  4. upsert em `coupons` por (`store_id` da loja ML, `code`): `title` = "Cupom Mercado Livre: " || rule (ou "Cupom " || code),
     `link` = `'https://www.mercadolivre.com.br/social/475630078?matt_word=475630078&matt_tool=78189201'`
     (ler de `site_settings.affiliate_ids.mercadolivre_id` se existir, senão esse fixo), `expiry = last_seen + 24h`,
     `status = true`, `last_seen_at = last_seen`, `category` da loja.
     Identificar a loja ML por `stores.slug` (descobrir o slug na F.1: `SELECT id, slug, name FROM stores WHERE name ILIKE 'mercado%'`).
  5. Nunca grava texto da mensagem em `coupons`/`description`.
- `cron.schedule('collect-ml-coupons', '*/30 * * * *', 'SELECT public.collect_ml_coupons()')` com `unschedule` antes (padrão das outras).
- O `deactivate-expired-coupons` já desliga pelo `expiry`; o site já esconde pelo `notExpiredFilter`.
- Teste local: schema mínimo de `group_offers`, `coupons`, `stores`, `coupon_evidence`, `site_settings`; mensagens de exemplo; rodar 2×.

### F.4 1º cupom no topo da página de loja
- `prerender/render.ts` `renderStorePage` (~350-410): antes de qualquer texto do `<article>`, bloco `<section id="cupom-destaque">`
  com o cupom ativo mais recente: código (ou "Sem código: desconto no link"), regra/título, selo (`couponSealLabel`),
  botão "Ir para a loja" → `/ir?c=<id>`, botão do grupo (`buildJoinTrackingHref` com `groupPageForStore`).
- `src/pages/StorePage.tsx`: mesmo bloco, mesma ordem, com o mesmo helper de montagem (`src/lib/storeHighlight.ts`, puro, testado).
- `scripts/diag-entrega-seo.mjs` (`npm run seo:entrega`): nova checagem para páginas `/desconto/`: existe `id="cupom-destaque"` quando
  a página não é `noindex`.

### F.5 Admin
- `src/components/admin/AdminCouponIntelligenceControl.tsx`: filtro `source_type = 'grupo_cuponito'` e botão "apagar" por evidência
  (apaga também o cupom ligado). Confirmação antes de apagar.

### Pronto quando
Testes TS e SQL batem; migration testada 2×; a página da loja ML local (com dados de exemplo) mostra o código no topo do HTML do servidor.
**Fora do escopo:** página nova "cupom mercado livre" (precisa de dado); PR no wabot (plano B, só se o recall do F.2 for baixo e a Flávia pedir).

---

## PR G — IndexNow diário, `llms.txt` gerado e perfis da marca

### G.1 IndexNow diário
- `src/lib/indexnowUrls.ts` (puro): `changedUrls(input, base)` recebe listas de páginas de grupo, lojas e posts com `updated_at`,
  devolve URLs absolutas únicas do domínio, das últimas 24 h, máx. 10.000. Teste.
- `api/indexnow-diario.ts` (Vercel Function, protegida por `Authorization: Bearer ${process.env.CRON_SECRET}`):
  lê pelo REST do Supabase (mesmas credenciais do prerender) `whatsapp_group_pages` (`slug, page_type, updated_at`, publicadas),
  `stores` com cupom atualizado em 24 h, `blog_posts` publicados com `updated_at` em 24 h; monta com `pagePath`
  (`src/lib/whatsappGroup.ts`) e chama a mesma lógica de `api/indexnow.ts` (extrair a parte de envio para `api/_indexnowSend.ts` e usar nos dois).
- `vercel.json`: `"crons": [{ "path": "/api/indexnow-diario", "schedule": "40 9 * * *" }]`. Conferir que o rewrite do SPA
  (`/((?!_vercel/).*)`) não engole `/api/` (hoje as funções de `api/` já funcionam; confirmar).
- Admin → Grupo do WhatsApp (`AdminWhatsappGroupsTab.tsx`): ao salvar uma página, `pingIndexNow([pagePath(page)])` (`src/lib/indexnow.ts`).

### G.2 `llms.txt` gerado
- `api/llms.ts`: texto fixo do topo (copiar o cabeçalho atual de `public/llms.txt` até a lista de grupos) + seção de grupos gerada de
  `whatsapp_group_pages` publicadas (nome, `topics`, volume quando houver, URL por `pagePath`), mesma ordem do diretório, + o resto fixo.
  `Content-Type: text/plain; charset=utf-8`, `Cache-Control: public, max-age=3600`.
- `vercel.json`: rewrite `/llms.txt` → `/api/llms` **antes** do rewrite do SPA. Manter `public/llms.txt` como reserva? Não: a Vercel serve
  arquivo estático antes de rewrite; renomear para `public/llms-reserva.txt` e o `api/llms.ts` usa o texto dele se o Supabase falhar.
- Teste: função pura `buildLlmsTxt(header, groups, footer)` + teste "nenhuma URL do `llms.txt` de hoje some" (ler o arquivo atual no teste).

### G.3 Perfis da marca
- `site_settings` chave `social_profiles` (`{"urls": string[]}`), editável no `AdminSeoTab.tsx` (lista de URLs, valida `https://`).
- `src/lib/organization.ts` (puro): `organizationSameAs(settingsUrls, defaults)`; defaults = os de hoje
  (`prerender/html.ts:158`, `src/hooks/useJsonLd.ts:101/119/131`). React e prerender passam a usar a função.
- Prerender lê `site_settings?key=eq.social_profiles` pelo `tryQuery`.

### Pronto quando
Testes verdes; `curl` local de `/api/llms` (via `vercel dev`, se disponível) ou teste da função; JSON-LD validado no Rich Results Test pela Flávia depois do deploy.

---

## PR H — Empresa, "Como funciona" e frases do site

**Só começa com:** CNPJ/MEI e textos aprovados pela Flávia, e o export do Search Console com consultas contendo "verificad".

### H.1 Dados da empresa
- `site_settings` chave `company_info` (`legalName, taxId, city, state, email`), editável no `AdminSeoTab.tsx`.
- "Quem somos": `src/pages/institutional/AboutPage.tsx` e prerender (`render.ts` ~1050) mostram os campos preenchidos;
  campo vazio não aparece. `Organization` no JSON-LD: `legalName`, `taxID`, `address` (`PostalAddress` só cidade/UF).

### H.2 "Como funciona"
- Textos em `src/pages/institutional/content.ts` (`howItWorksIntro/Steps/Closing`), usados pelo React e pelo prerender.
- Link "Como funciona" no fim do `<article>` de `renderGroupPage` e `renderOffersPage` (e no React das mesmas páginas).

### H.3 Frases do site
- Trocar as afirmações listadas no plano técnico 1.6 pelos textos aprovados. Os padrões de `src/hooks/useSettings.ts:42-51`
  mudam junto; os valores salvos no banco a Flávia troca no Admin → SEO (dizer isso na PR).
- Títulos com "Verificados" (`CuponsPage.tsx:70`, `index.html:34`, `render.ts:1317`, `src/lib/seo.ts:59/66`): só se o dado do
  Search Console mostrar que não trazem clique.

---

## PR I — Bing Webmaster e Search Console por API

**Só começa com:** chave da API do Bing Webmaster (formulário seguro, host `ssl.bing.com`) e login OAuth só leitura do Google.

- `.claude/scripts/bing_webmaster.py`: novos comandos `queries` e `pages` (`GetQueryStats`, `GetPageStats`), saída CSV.
  Seguir o padrão do arquivo (`_bing_request`, `_rate_limit`).
- Search Console: usar `google_auth.py` + o script de relatório já instalado (`google_report.py`/`gsc_*`), escopo só leitura.
- `scripts/busca-semanal.sh` chama os dois e grava `docs/medicao/busca-AAAA-MM-DD-{bing,gsc}.csv`.
- **Proibido:** `indexing_notify.py` e `--indexing` (escrevem no Google; regra do CLAUDE.md).

---

## PR J — Páginas de grupo no modelo das citadas (por leva)

**Só começa com:** relatório do PR D + dado de palavra (fonte decidida pela Flávia) para cada página da leva.

- Uma migration por leva: `UPDATE public.whatsapp_group_pages SET intro = …, faq = … WHERE slug = … AND intro LIKE '<início do texto atual>%'`
  (nunca sobrescreve texto que a Flávia mudou no painel). FAQ item a item como em `20261211120000_decoracao_natal_dezembro.sql`.
- Só texto: nunca `slug`, `join_url`, `page_type`.
- Depois do merge: pedir auditoria (PR D) e rodada de IA (PR C) para medir.

---

## PR D1 — Diretório `/grupos-de-promocao` (sem texto novo)

**Pré-requisito:** feeds dos grupos no `group_offers` (wabot `SMART_LINK_PUBLIC_FEED`). Sem feed, o volume calculado não aparece e
a página continua como hoje (fallback) — o PR pode entrar mesmo assim.

### D1.1 View `public.group_offer_stats` (migration)
```sql
CREATE OR REPLACE VIEW public.group_offer_stats AS
SELECT feed_slug,
       count(*) FILTER (WHERE sent_at > now() - interval '7 days')            AS offers_7d,
       min(sent_at)                                                           AS first_sent_at,
       max(sent_at)                                                           AS last_sent_at
FROM public.group_offers
GROUP BY feed_slug;
GRANT SELECT ON public.group_offer_stats TO anon, authenticated;
```
(`group_offers` já tem leitura pública: política `group_offers_read_public` e `GRANT SELECT` em `20261113120000`; a view mantém o mesmo nível.)
`types.ts`: acrescentar em `Views`.

### D1.2 Regra pura (em `src/lib/whatsappGroup.ts`)
```ts
/** "cerca de N ofertas por dia" pela média de 7 dias; null se < 7 dias de arquivo ou 0. */
export function computedOfferVolume(stats: { offers_7d: number; first_sent_at: string | null } | null, now?: Date): string | null;
/** Volume exibido: calculado > manual (offer_volume) > null. */
export function displayOfferVolume(computed: string | null, manual: string | null): string | null;
/** Ordem dos cartões dentro da seção: offers_7d desc, empate por sort_order. */
export function sortDirectoryGroups<T extends { offers7d: number | null; sortOrder: number }>(groups: T[]): T[];
```
Arredondamento: < 1 por dia → "cerca de N ofertas por semana" (N = offers_7d); senão `Math.round(offers_7d / 7)` por dia.
Teste de cada caso.

### D1.3 Ligação
- `feed_slug` ↔ página: usar `offerFeedSlug(joinUrl)` de `src/lib/groupOfferFeed.ts:78` (já usado pelo `middleware.ts` com
  `fetchArchivedOffers`). Não criar outra função.
- `prerender/data.ts`: `fetchGroupOfferStats()` pelo `tryQuery` (`null` → mapa vazio). `DirectoryContext` ganha `stats`.
- `renderDirectoryPage`: usa `displayOfferVolume`, `sortDirectoryGroups`; abaixo do `<h2>` de cada seção, `<p>Ordenados pelo número de ofertas da última semana.</p>`
  só quando há stats; `ItemList.description` inclui volume e "última oferta em DD/MM".
- React do diretório (`src/pages/DirectoryPage.tsx`): mesma ordem e mesmo volume, pelos mesmos helpers.
- Mesmo volume calculado nas páginas de grupo (`renderGroupPage`/`renderOffersPage`) onde `offer_volume` aparece: só se simples; senão, próximo PR.

### Pronto quando
Testes verdes; com a view ausente a página sai igual à de hoje; com dados de exemplo, ordem e volume corretos no HTML do servidor.
**Fora do escopo:** `intro`/FAQ novos (PR D2, com dado).

---

## PR D2 — Diretório: resposta direta e FAQ

**Só começa com:** "As pessoas também perguntam" e volume de "melhor grupo de promoção whatsapp" e variações.
- Migration com `UPDATE … SET intro = …` protegido por `intro LIKE 'Estes são os grupos de promoção e de ofertas do Cuponito%'`
  e uma pergunta nova no `faq` (item a item, como em `20261211120000`). 1ª frase responde à pergunta com os critérios
  (grátis, só admins postam, por assunto, link da loja, ofertas por dia) e cita os grupos. Sem "o melhor" como promessa.
- Texto aprovado pela Flávia antes do merge.

---

## PR N1 — Oferta × procura por nicho e gerador de página

**Só começa com:** a fonte de volume decidida (DataForSEO ou Google Ads) e os CSVs de volume em `docs/dados-palavras/`.

- `scripts/sql/oferta-por-nicho.sql`: para uma lista de nichos (CTE `VALUES (nicho, termos[])`), quantas ofertas em `group_offers` dos últimos
  30 dias casam com os termos (mesma normalização `text_norm`/`unaccent` das páginas `/ofertas/*` com `offer_terms`). Saída: nicho, ofertas/dia.
- `scripts/nichos-candidatos.mjs <volume.csv> <oferta.csv>`: junta, pontua (`volume × [ofertas/dia ≥ 3] × [sem página]`), escreve
  `docs/dados-palavras/candidatos-AAAA-MM-DD.md`. Lógica pura em `scripts/lib/nichos.mjs` + teste.
- `scripts/nova-pagina-grupo.mjs <nicho.json>`: gera a migration `INSERT … ON CONFLICT (slug) DO UPDATE` em `whatsapp_group_pages`
  (`page_type = 'offers'`, `offer_terms`, `directory_section`, `join_url`, `faq`, `title`, `h1`, `meta_description`, `intro`, `content`)
  **sem** `offer_volume` (vem do D1). Recusa campo de texto vazio e `join_url` fora de `https://linkdivulgador.com.br/g/`. Teste.
  O feed entra sozinho na coleta (o `collect_group_offers` lê os `join_url` das páginas).

---

## PR V2 — Vitrine do Espelha Grupos no Cuponito (desenho B)

**Só começa com:** V1 no wabot em produção (`GET https://espelhagrupos.com.br/api/public/vitrine?parceiro=cuponito` com
`ofertas_por_dia`, `ultima_oferta_em`) e os temas liberados pela Flávia.

- `src/lib/vitrine.ts` (puro): tipos da resposta, `vitrineForTheme(items, theme, min = 3)` (só com ≥ 3 itens), `vitrineCardFacts(item)`. Teste.
- `site_settings` chave `vitrine_temas` (`{"<tema da vitrine>": "<slug da página do Cuponito>"}`), editável no Admin
  (aba Grupo do WhatsApp). Só temas no mapa aparecem.
- `prerender/data.ts`: `fetchVitrine()` com timeout 2 s; falha → `[]`. Sem cache próprio além do `cache-control` da resposta
  (o Edge respeita); se a Vercel não cachear `fetch` no Edge, usar `caches.default` com TTL 600 s.
- `renderOffersPage`/`renderGroupPage` e React das mesmas páginas: seção **depois de tudo do Cuponito**:
  `<h2>Grupos de outros afiliados</h2>`, aviso "Grupos de clientes do Espelha Grupos, aprovados um a um. Quem administra é o próprio afiliado,
  não o Cuponito.", cartões (título, descrição, lojas, volume e última oferta quando vierem), botão para
  `https://espelhagrupos.com.br/g/<slug>` com `rel="nofollow noopener"` e link "Denunciar" (POST na API do wabot, pelo React; no HTML do
  servidor, link para a página da vitrine).
- Os grupos da vitrine **não** entram no JSON-LD do Cuponito.
- Pronto quando: API fora do ar → página sem a seção e sem erro; nenhum `chat.whatsapp.com` no HTML; teste verde.

---

## Checklist de entrega de cada PR (copiar na descrição)

- [ ] Escopo só o desta especificação
- [ ] `npm run typecheck` ✔ · `npm test` ✔ · `npx vite build` ✔
- [ ] Migrations testadas 2× no Postgres local (2ª rodada = 0 linhas)
- [ ] Tipos do Supabase atualizados (tabela/coluna/view nova)
- [ ] Prerender com fallback (nada de coluna que pode não existir)
- [ ] Admin: aba/campo nos dois dashboards e no sidebar, se aplicável
- [ ] Texto público novo: `[TEXTO PENDENTE]` ou aprovado pela Flávia, com o dado citado
- [ ] Ordem das migrations e consultas de conferência para a Flávia
- [ ] O que ficou de fora e por quê
