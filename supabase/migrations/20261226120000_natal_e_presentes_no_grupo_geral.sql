-- Promo Natal e Promo Presentes viraram o Grupo de Ofertas Fafaciane (pedido da Flávia, 26/12/2026).
-- Os links /g/262/promo-natal e /g/262/promo-presentes foram apagados (404): os botões das duas páginas estavam quebrados.
--
-- As páginas continuam no ar (a busca volta em novembro), agora levando ao grupo geral:
--   join_url e group_name vazios = grupo geral, como /ofertas/sofa e /ofertas/colchao;
--   offer_terms filtra as ofertas do grupo geral pelo assunto da página;
--   saem do diretório e das faixas da home, que são só para grupo próprio.
-- Idempotente.

UPDATE public.whatsapp_group_pages
SET join_url          = NULL,
    group_name        = NULL,
    topics            = NULL,
    offer_volume      = NULL,
    offer_terms       = 'natal,pisca-pisca,pisca pisca,guirlanda,papai noel',
    directory_section = NULL,
    home_row_title    = NULL,
    sort_order        = 90,
    meta_description  = 'Decoração de Natal em promoção: enfeites, árvore, guirlanda e pisca-pisca, com o link da loja oficial. E ideias simples para decorar gastando pouco.',
    intro             = 'Esta página reúne as promoções de decoração de Natal que saíram no Grupo de Ofertas Fafaciane, o grupo de WhatsApp do Cuponito com achadinhos de todas as lojas: árvores, enfeites, bolas, guirlandas, pisca-pisca e mesa de Natal, sempre com o preço do momento e o link da loja oficial. O grupo é grátis e só os administradores postam.',
    content = replace(replace(content,
      'O **Promo Natal** é um grupo só de ofertas de decoração de Natal: não tem conversa nem venda entre membros.',
      'As ofertas de decoração de Natal saem no [Grupo de Ofertas Fafaciane](/grupo-whatsapp), junto com achadinhos de outros assuntos: não tem conversa nem venda entre membros.'),
      'O [Promo Presentes](/ofertas/presentes-de-natal) é o grupo de presentes de Natal, e tem também',
      'Veja os [presentes de Natal baratos](/ofertas/presentes-de-natal), e tem também'),
    faq = replace(replace(faq::text,
      'Sim. O Promo Natal, do Cuponito, é um grupo de WhatsApp grátis só com promoções de decoração de Natal: árvores, enfeites, guirlandas, pisca-pisca e mesa de Natal, com o link da loja oficial.',
      'As ofertas de decoração de Natal do Cuponito saem no Grupo de Ofertas Fafaciane, grupo de WhatsApp grátis com achadinhos de todas as lojas e o link da loja oficial.'),
      'O Promo Natal é grátis', 'O Grupo de Ofertas Fafaciane é grátis')::jsonb,
    updated_at = now()
WHERE slug = 'decoracao-de-natal'
  AND join_url LIKE '%/promo-natal%';

UPDATE public.whatsapp_group_pages
SET join_url          = NULL,
    group_name        = NULL,
    topics            = NULL,
    offer_volume      = NULL,
    offer_terms       = 'presente,caneca,chocolate,perfume,brinquedo,fone de ouvido,jogo de cartas,tabuleiro,vela aromatica',
    directory_section = NULL,
    home_row_title    = NULL,
    sort_order        = 91,
    meta_description  = 'Presentes de Natal em promoção: ideias até 30, 50 e 100 reais, amigo secreto, para ela e para ele, com o link da loja oficial.',
    intro             = 'Esta página reúne ideias e promoções de presentes de Natal que saíram no Grupo de Ofertas Fafaciane, o grupo de WhatsApp do Cuponito com achadinhos de todas as lojas, sempre com o preço do momento e o link da loja oficial. O grupo é grátis e só os administradores postam.',
    content = replace(replace(content,
      'O **Promo Presentes** é um grupo só de ofertas de presentes de Natal: não tem conversa nem venda entre membros.',
      'As ofertas de presentes saem no [Grupo de Ofertas Fafaciane](/grupo-whatsapp), junto com achadinhos de outros assuntos: não tem conversa nem venda entre membros.'),
      'O [Promo Natal](/ofertas/decoracao-de-natal) é o grupo de decoração de Natal.',
      'Veja a [decoração de Natal barata](/ofertas/decoracao-de-natal).'),
    faq = replace(replace(faq::text,
      'Sim. O Promo Presentes, do Cuponito, é um grupo de WhatsApp grátis só com promoções de presentes de Natal, com o link da loja oficial.',
      'As ofertas de presentes do Cuponito saem no Grupo de Ofertas Fafaciane, grupo de WhatsApp grátis com achadinhos de todas as lojas e o link da loja oficial.'),
      'O Promo Presentes é grátis', 'O Grupo de Ofertas Fafaciane é grátis')::jsonb,
    updated_at = now()
WHERE slug = 'presentes-de-natal'
  AND join_url LIKE '%/promo-presentes%';

-- Página do grupo geral: a linha de Natal deixa de anunciar grupos que não existem.
UPDATE public.whatsapp_group_pages
SET content = replace(content,
      '- **Natal**: [Promo Natal](/ofertas/decoracao-de-natal), só decoração de Natal, e [Promo Presentes](/ofertas/presentes-de-natal), presentes de Natal.',
      '- **Natal**: saem neste grupo a [decoração de Natal](/ofertas/decoracao-de-natal) e os [presentes de Natal](/ofertas/presentes-de-natal).'),
    updated_at = now()
WHERE slug = 'principal' AND content LIKE '%[Promo Natal]%';

-- Diretório: resposta "quais são os grupos" e meta description.
UPDATE public.whatsapp_group_pages
SET faq = replace(faq::text, ', Promo Natal (decoração de Natal), Promo Presentes (presentes de Natal) e o Grupo de Ofertas Fafaciane', ' e o Grupo de Ofertas Fafaciane')::jsonb,
    meta_description = replace(meta_description, 'perfume, Natal, presentes, pet', 'perfume, pet'),
    updated_at = now()
WHERE slug = 'grupos-de-promocao' AND faq::text LIKE '%Promo Natal%';
