# Auditoria das tags de afiliado do Cuponito (09/12/2026)

Pergunta da Flávia: "o Cuponito usa tags minhas que nem existem mais; revise tudo para ver se a
comissão está vindo para mim; faça igual ao conversor do wabot".

**Método:** li do Supabase todo link de loja que o site usa (16 cupons ativos, site das 65 lojas,
links pré-definidos) e abri cada link curto até a loja. Comparei com os IDs que o wabot usa na
conta da Flávia (`docs/rca/lojas-conversao.md`, testes do wabot e o feed de ofertas publicado hoje).
Os textos de posts, páginas de grupo e o código não têm nenhum link de loja escrito à mão.

## O que achei

| Loja | Link no Cuponito | ID que sai | ID da conta (wabot) | Situação |
|---|---|---|---|---|
| Amazon | cupom `amzn.to/4sF2bt2` | `tag=cuponito03-20` | `fafaciane-20` | **Tag morta: sem comissão** |
| Amazon | site da loja e pré-definido `link.amazon/B0hzJLV7T` | `tag=cuponito06-20` | `fafaciane-20` | **Tag morta: sem comissão** |
| Mercado Livre | cupom e pré-definido `meli.la/2ZLbRqT` | vitrine `475630078`, `matt_word=cuponito` | `matt_word=475630078` | Conta certa, etiqueta antiga |
| Mercado Livre | site da loja `mercadolivre.com/sec/1Psi79H` | vitrine `475630078` | `475630078` | Ok |
| Shopee | 3 links `s.shopee.com.br` | `an_18361340860` | `an_18361340860` (feed do wabot hoje) | Ok |
| Awin (C&A) | `awin1.com` | `awinaffid=2701264` | `2701264` | Ok |
| Rakuten (Netshoes, 9 cupons) | `click.linksynergy.com` | `id=XRwbMNfUDPA` | o wabot não guarda esse ID | **Conferir** |
| Lomadee (2 cupons) | `vinhosjolimont.com.br` | nenhum | link curto do canal (`lmdee.link`) | **Site cru da loja: sem comissão** |

Ofertas dos grupos (`/achadinhos-hoje`, `/ofertas/*`) já saem convertidas pelo wabot com os IDs
dela (conferido no feed: ML `matt_word=475630078`, Shopee `an_18361340860`).

## O que mudou

1. **`site_settings.affiliate_ids`** (migration `20261209130000`): os IDs da conta, editáveis no
   painel em Cupons → Links pré-definidos. Rakuten vazio até a Flávia confirmar.
2. **Troca da tag da Amazon no clique** (`src/lib/affiliateIds.ts`, `applyAffiliateIds`): o `/ir`
   e o botão "Ir para a loja" põem `tag=<tag da conta>` em todo link `amazon.com.br`, como o
   `withAffiliateTag` do conversor do wabot. Cupom novo com tag velha deixa de perder comissão.
3. **Links do banco corrigidos** (mesma migration): os dois links curtos da Amazon viram o link
   longo com `tag=fafaciane-20`; o `meli.la` com `matt_word=cuponito` vira a vitrine `475630078`
   com `matt_word=475630078&matt_tool=78189201`, o formato que o wabot gera.
4. **Aviso no painel**: o formulário de cupom e os links pré-definidos avisam quando o link é curto
   da Amazon (esconde a tag), tem ID de outra conta ou não tem ID.
5. **Lomadee** (`api/sync-lomadee.ts`): usa o link curto do canal (`channels[].shortUrls`), como o
   wabot. Campanha sem link no canal não entra, e o cupom que já existe sai do ar no próximo sync.
   O canal pode ser fixado em `extra_config.channel_id` da conta; vazio = o primeiro com link.
6. **`npm run afiliados:auditar`** (`scripts/diag-tags-afiliado.ts`): repete esta auditoria a
   qualquer momento (só leitura). `--todos` lista tudo.

## Depende da Flávia

- Rodar a migration `20261209130000_ids_de_afiliado.sql` no Supabase (SQL Editor).
- Confirmar no painel da Rakuten se `XRwbMNfUDPA` é o seu ID e preenchê-lo no painel.
- Confirmar no painel de etiquetas do ML se a etiqueta `cuponito` ainda existe (se existir, o
  `meli.la` antigo também creditava; a troca não perde nada).
- Rodar o sync da Lomadee depois do deploy e conferir se os cupons voltam com `lmdee.link`.
