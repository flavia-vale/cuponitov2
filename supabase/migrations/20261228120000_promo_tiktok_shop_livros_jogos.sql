-- Promo TikTok Shop, Promo Livros e Promo Jogos: grupos e links criados pela Flávia (pedido de 28/12/2026).
-- Jogos nasce FORA DO AR: 262/promo-jogos respondia 404 em 28/12. Publicar só quando o link abrir o convite.
--
-- Dados (só autocompletar do Google e SERP, 28/12; SEM volume do Planejador, por isso nenhum número de busca):
--   TikTok Shop: grupo tiktok shop whatsapp · grupo cupom tiktok shop · grupo de promoção tiktok shop ·
--     cupom tiktok shop [hoje, primeira compra, frete grátis] · tiktok shop é confiável.
--   Livros: livros em promoção [amazon, mercado livre, kindle] · grupo de promoção de livros [whatsapp, telegram] ·
--     livros baratos para presentear.
--   Jogos: jogos em promoção [steam, xbox, psn, ps5, nintendo switch] · grupo de promoção de jogos whatsapp ·
--     jogos ps5 promoção mídia física. Jogo de PC na Steam não é prometido (grupo novo, sem ofertas ainda).
-- Idempotente.

INSERT INTO public.whatsapp_group_pages
  (slug, store_slug, title, h1, meta_description, intro, content, faq, join_url,
   group_name, topics, offer_volume, page_type, offer_terms, sort_order, is_published, directory_section,
   home_row_title, home_row_order)
VALUES
(
  'tiktok-shop', NULL,
  'Grupo de Promoção TikTok Shop no WhatsApp | Cuponito',
  'Grupo de promoção TikTok Shop no WhatsApp',
  'Grupo de WhatsApp grátis com promoções e cupons da TikTok Shop. Veja como usar o cupom, o que conferir antes de comprar e como entrar no Promo TikTok Shop.',
  'O Promo TikTok Shop é o grupo de WhatsApp do Cuponito só de ofertas da TikTok Shop: achados, promoções e cupons, com o link para comprar no próprio TikTok. O grupo é grátis e só os administradores postam.',
  $md$
## Como funciona o grupo

O **Promo TikTok Shop** não tem conversa nem venda entre membros: só os administradores postam, sempre com o link do produto. É grátis, e dá para sair quando quiser.

## Cupom TikTok Shop: como usar

- **Veja o cupom no aplicativo**: os cupons disponíveis para você aparecem na página do produto e no fechamento do pedido.
- **Leia a condição**: valor mínimo, validade, loja que aceita e se é só para a primeira compra.
- **Cupom de frete** depende da campanha e do vendedor. Confira o valor final antes de pagar.
- **Cupom muda de pessoa para pessoa**: o que apareceu para alguém pode não aparecer para você.

## TikTok Shop é confiável?

A TikTok Shop é a loja que funciona **dentro do aplicativo do TikTok**, com produtos de vários vendedores. Antes de comprar:

- veja a **nota e as avaliações** do produto e do vendedor, de preferência com foto;
- **pague só dentro do aplicativo**, nunca por Pix enviado em mensagem;
- desconfie de preço muito abaixo do normal, principalmente em eletrônicos e perfumes;
- leia o prazo de entrega e as regras de devolução do anúncio.

O grupo só envia o link e nunca cobra nada. Os links são de afiliado: o Cuponito pode receber uma comissão, **sem custo extra para você**.

Veja também os [achadinhos](/grupo-whatsapp/achadinhos) e o [grupo da Shopee](/grupo-whatsapp/shopee). Todos os grupos estão em [grupos de promoção do Cuponito](/grupos-de-promocao).
$md$,
  jsonb_build_array(
    jsonb_build_object('question', 'Tem grupo de promoção da TikTok Shop no WhatsApp?', 'answer', 'Sim. O Promo TikTok Shop, do Cuponito, é um grupo de WhatsApp grátis com ofertas e cupons da TikTok Shop. Só os administradores postam.'),
    jsonb_build_object('question', 'Como usar cupom na TikTok Shop?', 'answer', 'Os cupons aparecem no aplicativo, na página do produto e no fechamento do pedido. Confira o valor mínimo, a validade e o total antes de pagar.'),
    jsonb_build_object('question', 'TikTok Shop é confiável?', 'answer', 'É a loja que funciona dentro do aplicativo do TikTok, com vários vendedores. Veja a avaliação do vendedor e do produto e pague somente dentro do aplicativo.'),
    jsonb_build_object('question', 'O grupo é pago?', 'answer', 'Não. O Promo TikTok Shop é grátis e só os administradores postam.')
  ),
  'https://linkdivulgador.com.br/g/262/promo-tiktok-shop',
  'Promo TikTok Shop', 'achados, promoções e cupons da TikTok Shop',
  NULL, 'offers', NULL, 89, true, 'TikTok Shop', NULL, 17
),
(
  'livros', NULL,
  'Livros em Promoção: grupo no WhatsApp | Cuponito',
  'Livros em promoção',
  'Livros em promoção no Promo Livros, o grupo de WhatsApp grátis do Cuponito. E como saber se o livro está barato mesmo: edição, frete e e-book.',
  'Esta página é do Promo Livros, o grupo de WhatsApp do Cuponito para quem quer comprar livros baratos: promoções de livros, boxes e leitores digitais, com o link da loja. O grupo é grátis e só os administradores postam.',
  $md$
## Grupo de promoção de livros no WhatsApp

O **Promo Livros** é um grupo só de ofertas de leitura: não tem conversa, troca nem venda entre membros. Só os administradores postam, sempre com o link da loja oficial ou de um marketplace conhecido. É grátis, e dá para sair quando quiser.

## Como saber se o livro está barato

- **Compare a mesma edição**: capa dura, brochura e edição de bolso têm preços diferentes. O ISBN ajuda a conferir.
- **Some o frete**: um livro barato com frete caro pode sair pior que na outra loja.
- **Box**: divida o preço pelo número de livros e veja se você quer todos.
- **Livro usado** precisa vir descrito como usado. Leia o estado antes de comprar.

## Livro físico ou e-book

O e-book costuma ser mais barato e não tem frete, mas depende de aplicativo ou leitor compatível. O livro físico pode ser emprestado, presenteado e revendido.

## Livros para presentear

Confira o **prazo de entrega** antes da data e prefira lojas que facilitem a troca. Em coleção, veja se o volume é o primeiro.

## É confiável?

A compra acontece **no site ou aplicativo da loja**: o grupo só envia o link e nunca cobra nada. Os links são de afiliado: o Cuponito pode receber uma comissão, **sem custo extra para você**.

Procurando presente? Veja [presentes de Natal](/ofertas/presentes-de-natal) e [brinquedos em promoção](/ofertas/brinquedos). Todos os grupos estão em [grupos de promoção do Cuponito](/grupos-de-promocao).
$md$,
  jsonb_build_array(
    jsonb_build_object('question', 'Tem grupo de promoção de livros no WhatsApp?', 'answer', 'Sim. O Promo Livros, do Cuponito, é um grupo de WhatsApp grátis com promoções de livros, boxes e leitores digitais. Só os administradores postam.'),
    jsonb_build_object('question', 'Como saber se o livro está barato?', 'answer', 'Compare a mesma edição (o ISBN ajuda) e some o frete. Em box, divida o preço pelo número de livros.'),
    jsonb_build_object('question', 'O grupo é pago?', 'answer', 'Não. O Promo Livros é grátis e só os administradores postam.')
  ),
  'https://linkdivulgador.com.br/g/262/promo-livros',
  'Promo Livros', 'livros, boxes e leitores digitais',
  NULL, 'offers', 'livro,kindle,leitor digital,capa dura,gibi,brochura', 92, true, 'Livros', NULL, 18
),
(
  'jogos', NULL,
  'Jogos em Promoção: PS5, Xbox e Switch | Cuponito',
  'Jogos em promoção',
  'Jogos em promoção de PS5, Xbox e Nintendo Switch no Promo Jogos, o grupo de WhatsApp grátis do Cuponito. E o que conferir antes de comprar.',
  'Esta página é do Promo Jogos, o grupo de WhatsApp do Cuponito para quem quer pagar menos em jogos: PS5, Xbox, Nintendo Switch e acessórios, com o link da loja. O grupo é grátis e só os administradores postam.',
  $md$
## Grupo de promoção de jogos no WhatsApp

O **Promo Jogos** é um grupo só de ofertas para quem joga: não tem conversa, troca de conta nem venda entre membros. Só os administradores postam. É grátis, e dá para sair quando quiser.

## Mídia física ou digital

- **Mídia física** pode ser emprestada e revendida, mas exige console com leitor de disco ou de cartucho.
- **Mídia digital** fica na sua conta. Confira se o código vale para contas do **Brasil**.

## Antes de comprar

- Veja a **plataforma** e a versão: jogo de PS5, PS4, Xbox e Switch não são a mesma coisa.
- Confira se é **jogo completo**, expansão ou só o código.
- Desconfie de **conta compartilhada** ou preço muito abaixo do normal.

## É confiável?

A compra acontece **no site ou aplicativo da loja**: o grupo só envia o link e nunca cobra nada. Os links são de afiliado: o Cuponito pode receber uma comissão, **sem custo extra para você**.

Veja também [PS5 em promoção](/ofertas/ps5) e o [grupo de PC gamer](/grupo-whatsapp/pc-gamer). Todos os grupos estão em [grupos de promoção do Cuponito](/grupos-de-promocao).
$md$,
  jsonb_build_array(
    jsonb_build_object('question', 'Tem grupo de promoção de jogos no WhatsApp?', 'answer', 'Sim. O Promo Jogos, do Cuponito, é um grupo de WhatsApp grátis com promoções de jogos e acessórios de PS5, Xbox e Nintendo Switch.'),
    jsonb_build_object('question', 'Mídia física ou digital: qual compensa?', 'answer', 'A física pode ser emprestada e revendida; a digital fica na sua conta. Compare o preço das duas na hora da compra.'),
    jsonb_build_object('question', 'O grupo é pago?', 'answer', 'Não. O Promo Jogos é grátis e só os administradores postam.')
  ),
  'https://linkdivulgador.com.br/g/262/promo-jogos',
  'Promo Jogos', 'jogos e acessórios de PS5, Xbox e Nintendo Switch',
  NULL, 'offers', 'ps5,ps4,playstation,xbox,nintendo,dualsense,gamepad,midia fisica', 93, false, NULL, NULL, 19
)
ON CONFLICT (slug) DO NOTHING;

-- Links internos (só para as duas páginas publicadas) ------------------------------------------------

UPDATE public.whatsapp_group_pages
SET content = replace(content,
      '- **Impressora 3D**: [Promo Impressora 3D](/ofertas/impressora-3d), impressora, filamento e resina.',
      '- **Impressora 3D**: [Promo Impressora 3D](/ofertas/impressora-3d), impressora, filamento e resina.
- **TikTok Shop**: [Promo TikTok Shop](/ofertas/tiktok-shop), ofertas e cupons da TikTok Shop.
- **Livros**: [Promo Livros](/ofertas/livros), livros, boxes e leitores digitais.'),
    updated_at = now()
WHERE slug = 'principal' AND content NOT LIKE '%/ofertas/tiktok-shop%';

UPDATE public.whatsapp_group_pages AS p
SET content = p.content || E'\n\n' || v.link, updated_at = now()
FROM (VALUES
  ('achadinhos',         '/ofertas/tiktok-shop', 'Compra pelo TikTok? Veja o [grupo de promoção TikTok Shop](/ofertas/tiktok-shop).'),
  ('shopee',             '/ofertas/tiktok-shop', 'Compra também pelo TikTok? Veja o [grupo de promoção TikTok Shop](/ofertas/tiktok-shop).'),
  ('maquiagem',          '/ofertas/tiktok-shop', 'Viu uma maquiagem no TikTok? Veja as [promoções da TikTok Shop](/ofertas/tiktok-shop).'),
  ('presentes-de-natal', '/ofertas/livros',      'Para quem gosta de ler, veja os [livros em promoção](/ofertas/livros).'),
  ('brinquedos',         '/ofertas/livros',      'Procurando leitura para as crianças? Veja os [livros em promoção](/ofertas/livros).'),
  ('notebook',           '/ofertas/livros',      'Vai estudar? Veja os [livros em promoção](/ofertas/livros).')
) AS v(slug, alvo, link)
WHERE p.slug = v.slug AND position(v.alvo IN p.content) = 0;

UPDATE public.whatsapp_group_pages
SET faq = replace(faq::text, 'Promo Impressora 3D (impressora e filamento)',
      'Promo Impressora 3D (impressora e filamento), Promo TikTok Shop, Promo Livros')::jsonb,
    updated_at = now()
WHERE slug = 'grupos-de-promocao' AND faq::text NOT LIKE '%Promo TikTok Shop%';
