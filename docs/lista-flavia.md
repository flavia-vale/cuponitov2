# O que a Flávia faz do lado dela

Lista viva: o Claude acrescenta itens a cada entrega. Marque `[x]` quando fizer.

## 🆕 Promo Mercado e Promo Material Escolar (01/01/2027)

- [x] n1: os dois links em `SMART_LINK_PUBLIC_FEED` (conferido em 01/01, os dois deram 200).
- [ ] Mesclar o PR, esperar publicar e rodar no SQL Editor `20270101180000_promo_material_escolar.sql`, `20270101190000_promo_mercado.sql` e `20270101200000_ano_2027_nas_paginas.sql`.
- [ ] Actions → Publicar o site → Run workflow.
- [ ] Trocar a descrição dos grupos pelo texto de `docs/descricao-grupos-whatsapp.md`.
- [ ] Cadastrar os dois nos diretórios (`docs/kit-diretorios-e-telegram-2026-10-30.md`, nº 19 e 20).
- [ ] Search Console: pedir indexação de https://www.cuponito.com.br/ofertas/material-escolar e https://www.cuponito.com.br/ofertas/supermercado
- [ ] Claude, depois do SQL: IndexNow das duas.

## 🆕 Promo TikTok Shop, Promo Livros e Promo Jogos (28/12)

- [x] As páginas `/ofertas/tiktok-shop` e `/ofertas/livros` estão no ar (migration `20261228120000`, já aplicada).
- [ ] Consertar o link `262/promo-jogos` (dá 404) e avisar o Claude, que publica `/ofertas/jogos`.
- [ ] n1: pôr `262/promo-tiktok-shop`, `262/promo-livros` e `262/promo-jogos` no fim de `SMART_LINK_PUBLIC_FEED` (sem isso a página não mostra ofertas).
- [ ] Cadastrar os grupos nos diretórios.
- [ ] Search Console: pedir indexação de https://www.cuponito.com.br/ofertas/tiktok-shop e https://www.cuponito.com.br/ofertas/livros
- [ ] Mandar Planejador, Trends e Search Console de TikTok Shop, livros e jogos (as páginas saíram só com o autocompletar do Google).

## 🆕 Promo Ferramentas, Promo Agro e Promo Impressora 3D (26/12)

- [x] Link Inteligente: `262/promo-ferramentas` abre o convite (conferido em 26/12).
- [ ] SQL Editor, já: `20261226120000_natal_e_presentes_no_grupo_geral.sql` (os botões de Natal e Presentes davam 404).
- [ ] Mesclar o PR e, com os três links abrindo o WhatsApp, rodar `20261226130000_promo_ferramentas_agro_impressora_3d.sql`.
- [ ] n1: pôr os três links no fim de `SMART_LINK_PUBLIC_FEED` e tirar `262/promo-natal` e `262/promo-presentes`.
- [ ] Trocar a descrição de todos os grupos pelo texto de `docs/descricao-grupos-whatsapp.md`.
- [ ] Cadastrar os três nos diretórios (`docs/kit-diretorios-e-telegram-2026-10-30.md`, "Grupos de 26/12").
- [ ] Search Console, depois das migrations, pedir indexação de:
  - https://www.cuponito.com.br/ofertas/ferramentas
  - https://www.cuponito.com.br/ofertas/impressora-3d
  - https://www.cuponito.com.br/ofertas/agro
  - https://www.cuponito.com.br/grupos-de-promocao
  - https://www.cuponito.com.br/grupo-whatsapp
- [ ] Mandar o Planejador de agro e impressora 3D: as páginas saíram só com o autocompletar do Google.
- [ ] Claude, depois das migrations: IndexNow das URLs acima e das duas de Natal, `seo:entrega`, `seo:robos` e rodada de IA (`de=14`).

## 🔝 Fila única de reindexação (15/11) — substitui as listas de reindexação abaixo

Junta os pedidos que estavam abertos (10/10, 18/10, 12/11 e 13/11). Conferido em 15/11: todas
respondem 200 com o título novo. Ordem: o que tem mais busca primeiro (as 11 páginas de ofertas de
12/11), depois as que o ChatGPT cita e as lojas com título "Cupom … Hoje", e por último os posts antigos.

- [x] **Bing (IndexNow): as 38 abaixo + `/llms.txt` (39 no total) enviadas pelo Claude em 15/11** (resposta 200).
- Google: Search Console → Inspecionar URL → Solicitar indexação, **até 10 por dia**.

- [ ] **16/11**
  - https://www.cuponito.com.br/ofertas/celulares
  - https://www.cuponito.com.br/ofertas/notebook
  - https://www.cuponito.com.br/ofertas/microondas
  - https://www.cuponito.com.br/ofertas/maquina-de-lavar
  - https://www.cuponito.com.br/ofertas/sofa
  - https://www.cuponito.com.br/ofertas/ps5
  - https://www.cuponito.com.br/ofertas/ventilador
  - https://www.cuponito.com.br/ofertas/pneu
  - https://www.cuponito.com.br/ofertas/colchao
  - https://www.cuponito.com.br/ofertas/maquiagem

- [ ] **17/11**
  - https://www.cuponito.com.br/ofertas/brinquedos
  - https://www.cuponito.com.br/
  - https://www.cuponito.com.br/grupo-whatsapp
  - https://www.cuponito.com.br/ofertas/tenis
  - https://www.cuponito.com.br/ofertas/tv
  - https://www.cuponito.com.br/ofertas/iphone
  - https://www.cuponito.com.br/grupo-whatsapp/shopee
  - https://www.cuponito.com.br/grupo-whatsapp/pc-gamer
  - https://www.cuponito.com.br/desconto/cupom-desconto-amazon
  - https://www.cuponito.com.br/desconto/cupom-desconto-shopee

- [ ] **18/11**
  - https://www.cuponito.com.br/desconto/cupom-desconto-mercado-livre
  - https://www.cuponito.com.br/grupos-de-promocao
  - https://www.cuponito.com.br/achadinhos-hoje
  - https://www.cuponito.com.br/grupo-whatsapp/achadinhos
  - https://www.cuponito.com.br/grupo-whatsapp/mercado-livre
  - https://www.cuponito.com.br/grupo-whatsapp/amazon
  - https://www.cuponito.com.br/grupo-whatsapp/shein
  - https://www.cuponito.com.br/blog/grupo-de-ofertas-whatsapp-e-confiavel
  - https://www.cuponito.com.br/blog/como-escolher-grupo-de-ofertas-whatsapp
  - https://www.cuponito.com.br/grupo-whatsapp/celular

- [ ] **19/11**
  - https://www.cuponito.com.br/blog/mercado-livre-guia-para-economizar
  - https://www.cuponito.com.br/blog/presentes-dia-das-maes-comprar-com-desconto
  - https://www.cuponito.com.br/blog/cupom-shopee-vs-amazon-2026
  - https://www.cuponito.com.br/blog/cupom-amazon-vs-mercado-livre-2026
  - https://www.cuponito.com.br/blog/melhores-cupons-tech-vs-moda
  - https://www.cuponito.com.br/blog/mercado-livre-vs-shopee-frete-gratis
  - https://www.cuponito.com.br/ofertas/geladeira
  - https://www.cuponito.com.br/ofertas/ar-condicionado

Obs.: `/grupo-whatsapp/principal` não existe (404); a página do grupo geral é `/grupo-whatsapp`.

## Imagens do Gemini (docs/prompts-gemini-11-imagens.md)

- [x] Lote 1 (itens 1 a 4): cashback, Shopee hoje, Mercado Livre e Dia das Mães.
- [x] Rodar a migration `supabase/migrations/20261009200000_capas_gemini_lote1.sql`
      no SQL Editor do Supabase, **depois** do deploy deste PR na Vercel.
- [x] Lote 2 (itens 7 a 11): 3 imagens dentro dos posts e as 2 das páginas do grupo.
- [ ] Rodar `supabase/migrations/20261010130000_imagens_internas_e_grupo.sql` no SQL Editor,
      **depois** do deploy na Vercel.
- [ ] Mandar de novo, como arquivo, as capas dos itens 5 (bots) e 6 (espelhar): chegaram só
      como prévia no chat, sem o arquivo.

## Títulos longos (Bing, 10/10)

- [ ] Rodar `supabase/migrations/20261010120000_titulos_seo_curtos.sql` no SQL Editor do Supabase.
- [ ] Depois, no Bing → Envio de URL, reenviar os 4: cashback-vs-cupom-qual-compensa, cupom-shopee-hoje,
      mercado-livre-guia-para-economizar, presentes-dia-das-maes-comprar-com-desconto.
- Regra para posts novos: título SEO (meta_title) com no máximo 55 caracteres, já com " | Cuponito".

## Sitemap

- [ ] Search Console → Sitemaps → enviar `sitemap.xml` (se ainda não estiver lá; status deve ficar "Sucesso", ~110 páginas).
- [ ] Bing Webmaster → Sitemaps → `https://www.cuponito.com.br/sitemap.xml`.

## Reindexação (histórico — os abertos foram para a fila única de 15/11, no topo)

Só depois da migration rodar. Até 10 por dia.

- [x] https://www.cuponito.com.br/grupo-whatsapp — pedido em 10/10/2026 (Google)
- [x] https://www.cuponito.com.br/grupo-whatsapp/shopee — pedido em 10/10/2026 (Google)
- [x] https://www.cuponito.com.br/blog/cashback-vs-cupom-qual-compensa — pedido em 10/10/2026 (Google)
- [x] https://www.cuponito.com.br/blog/cupom-shopee-hoje — pedido em 10/10/2026 (Google)
- [ ] https://www.cuponito.com.br/blog/mercado-livre-guia-para-economizar
- [ ] https://www.cuponito.com.br/blog/presentes-dia-das-maes-comprar-com-desconto
- [ ] https://www.cuponito.com.br/blog/cupom-shopee-vs-amazon-2026
- [ ] https://www.cuponito.com.br/blog/cupom-amazon-vs-mercado-livre-2026
- [ ] https://www.cuponito.com.br/blog/melhores-cupons-tech-vs-moda
- [ ] https://www.cuponito.com.br/blog/mercado-livre-vs-shopee-frete-gratis

## Fora do site (plano de leads, docs/marketing no wabot)

- [ ] Nome do canal do WhatsApp com "ofertas" + "Shopee" no nome.
- [ ] Cadastrar o grupo/canal em diretórios de grupos de WhatsApp.
- [ ] Bio do Instagram com o link https://linkdivulgador.com.br/g/ofertas-fafaciane.

## Medição

- [ ] 03 a 07/11: conferir cliques do Link Inteligente e impressões das páginas novas.
- [ ] 07/12: rodada nas IAs (ChatGPT, Gemini, Google IA) perguntando por grupo de ofertas.

## Captação do grupo (docs/plano-captacao-grupo-2026-10-18.md, seção 7)

- [x] Mandar os cliques do Link Inteligente e o número atual de membros (18/10: 173 membros, 5 cliques em 7 dias).
- [x] Search Console, 3 meses (18/10: 5 cliques, 2.351 impressões).
- [x] Liberar o repositório `wabot` na sessão do Claude (18/10).
- [ ] Confirmar os temas de ofertas do grupo (bebê, tecnologia, casa, beleza, moda…).
- [x] Google Ads (F11): não (18/10). Foco só em SEO e GEO; Pinterest (F9) fora.
- [ ] Responder sim/não: diretórios externos (F8).

## SEO/GEO do grupo, lote 1 (PR #80)

- [x] Rodar `supabase/migrations/20261018120000_grupo_paginas_tema_e_posts.sql` no SQL Editor (18/10).
- [x] IndexNow das 9 URLs (Claude, 19/10: Bing respondeu 200).
- [x] Movido para a fila única de 15/11 (topo). Search Console → Inspecionar URL → Solicitar indexação (até 10 por dia):
  - https://www.cuponito.com.br/grupo-whatsapp/achadinhos
  - https://www.cuponito.com.br/grupo-whatsapp/mercado-livre
  - https://www.cuponito.com.br/grupo-whatsapp/amazon
  - https://www.cuponito.com.br/grupo-whatsapp/shein
  - https://www.cuponito.com.br/blog/grupo-de-ofertas-whatsapp-e-confiavel
  - https://www.cuponito.com.br/blog/como-escolher-grupo-de-ofertas-whatsapp
  - https://www.cuponito.com.br/grupo-whatsapp (título e seção de Black Friday novos)

## Medição do grupo (PR claude/medicao-grupo-entrar)

- [x] Rodar `supabase/migrations/20261018150000_group_join_clicks.sql` no SQL Editor **antes** do deploy na Vercel
      (sem a tabela os botões continuam funcionando, só não contam).
- [ ] Depois de 7 dias: admin → "Captação do grupo" e comparar com os cliques do painel do Link Inteligente.
- Obs.: em 19/10 o Claude gravou 2 cliques de teste com origem `teste_claude` (não são visitas reais).

## Achadinhos de hoje (PR claude/achadinhos-hoje + wabot #2714)

- [ ] wabot: mesclar o PR #2714 em `develop`, conferir no staging e depois levar para `main`.
- [ ] Antes do deploy em `main`: acrescentar `SMART_LINK_PUBLIC_FEED=ofertas-fafaciane` no `.env` de `~/wabot` (VPS).
- [ ] Depois: me avisar. Eu confiro `https://linkdivulgador.com.br/g/ofertas-fafaciane/ofertas.json` e a página
      https://www.cuponito.com.br/achadinhos-hoje, e aviso o Bing.
- Enquanto o feed não estiver ligado, a página mostra só um aviso e sai com `noindex` (o Google não indexa página vazia).

## Grupos de nicho (PRs #86, #88, #89)

- [x] Migrations `20261023120000_paginas_de_ofertas.sql` e `20261023150000_conteudo_nichos.sql` rodadas (23/10).
      Conferido pelo Claude: as 6 páginas novas respondem 200 e os 4 endereços antigos mandam 301.
- [x] **Reindexação pedida no Google Search Console pela Flávia em 23/10** para:
  - https://www.cuponito.com.br/grupo-whatsapp/celular
  - https://www.cuponito.com.br/blog/decoracao-de-ano-novo-simples-e-barata
  - https://www.cuponito.com.br/ofertas/iphone
  - https://www.cuponito.com.br/ofertas/fraldas
  - https://www.cuponito.com.br/grupo-whatsapp/pc-gamer
  - https://www.cuponito.com.br/grupo-whatsapp/manicure
  - https://www.cuponito.com.br/desconto/cupom-desconto-kabum-br
  - https://www.cuponito.com.br/desconto/cupom-desconto-aliexpress-br-latam
  - https://www.cuponito.com.br/grupo-whatsapp
  - https://www.cuponito.com.br/categoria/tech
- [x] IndexNow (Bing, que o ChatGPT consulta) enviado pelo Claude em 23/10 via `/api/indexnow`: as 10 acima
      + /categoria/games, /categoria/infant-products, /categoria/beleza, /llms.txt e os 4 endereços antigos
      (/grupo-whatsapp/tecnologia, /bebes, /salao-de-beleza, /festas) para o Bing registrar o 301. Resposta 200.
- [ ] Ligar o feed `ofertas.json` dos grupos de nicho no wabot (VPS): em `~/wabot/.env`,
      `SMART_LINK_PUBLIC_FEED=ofertas-fafaciane,promo-tech,promo-celular,promo-iphone,promo-bebes,promo-festas,promo-salao`
      e depois `pm2 restart api`. Me avisar: eu confiro cada `ofertas.json` e as páginas de ofertas.
- Obs.: o feed do wabot só devolve as ofertas das **últimas 36 h**. O Promo iPhone posta ~2 por semana,
  então `/ofertas/iphone` fica vazia na maior parte dos dias mesmo com o feed ligado.
