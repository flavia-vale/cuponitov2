# Pedidos de indexação — 2026-12-11

## IndexNow (Bing e outros)
- Enviadas as 72 URLs do sitemap em produção (`api.indexnow.org`, resposta HTTP 200).

## Google Search Console (Inspeção de URL → Solicitar indexação) — feitos pela Flávia em 2026-12-11

**1. Hubs**
- `/`
- `/cupons`
- `/achadinhos-hoje`
- `/blog`
- `/lojas`
- `/grupo-whatsapp`
- `/grupos-de-promocao`

**2. Natal e fim de ano**
- `/ofertas/presentes-de-natal`
- `/ofertas/decoracao-de-natal`
- `/blog/decoracao-de-ano-novo-simples-e-barata`

## Pedidos de 2026-12-13

### IndexNow (Bing e outros)
- Enviadas 35 URLs (`api.indexnow.org`, HTTP 200): os 7 hubs, `/grupo-whatsapp/cupons`, as 3 de Natal e fim de ano, as 11 `/ofertas/`, os 6 posts do blog, `/desconto/cupom-desconto-amazon` e as 6 `/grupo-whatsapp/` (shopee, mercado-livre, amazon, shein, celular, pc-gamer).

### Google Search Console — feitos pela Flávia em 2026-12-13
- `/ofertas/` tv, iphone, celulares, notebook, ps5, tenis, perfume, geladeira, ar-condicionado, maquina-de-lavar
- `/grupo-whatsapp/cupons`

Motivo: a migration `20261209120000_black_friday_no_passado` já está em produção e as páginas ganharam título, meta e texto novos.
Pendente: `/ofertas/tv`, `/ofertas/ps5` e `/ofertas/whey` tinham "Black Friday" no FAQ, na meta ou no texto. A migration `20261213120000_black_friday_restos_tv_ps5_whey` corrige; depois de rodar no Supabase, reenviar as três ao Google e ao Bing.

## Ainda não pedidos (prioridade)
3. `/ofertas/whey` (as outras 10 `/ofertas/` foram pedidas em 13/12)
4. Blog: `cupom-shopee-hoje`, `mercado-livre-guia-para-economizar`, `grupo-de-ofertas-whatsapp-e-confiavel`, `como-escolher-grupo-de-ofertas-whatsapp`, `melhores-bots-grupos-de-cupons-whatsapp-2026`, `mercado-livre-vs-shopee-frete-gratis`
5. `/grupo-whatsapp/` shopee, mercado-livre, amazon, shein, celular, pc-gamer; `/desconto/cupom-desconto-amazon`
