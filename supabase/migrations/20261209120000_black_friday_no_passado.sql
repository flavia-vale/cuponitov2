-- Black Friday 2026 (27/11) no passado: páginas de grupo e de ofertas e os posts do blog
-- (docs/revisao-geral-leads-vendas-2026-12-09.md, 2.1; aprovado pela Flávia em 09/12).
--
-- Só tira o futuro ("A Black Friday é em…") e a Black Friday de títulos e meta descriptions.
-- Nenhum termo novo de busca: as seções "[Produto] na Black Friday 2026" viram
-- "[Produto]: antes de comprar", com o mesmo texto de como não cair em desconto falso.
-- Troca por texto exato (replace) e só onde o texto ainda existe: o que foi editado no painel
-- fica como está. Idempotente: rodar de novo não muda nada.
-- A pergunta "Quando é a Black Friday 2026?" sai das FAQs (não serve mais a quem pergunta).

CREATE OR REPLACE FUNCTION pg_temp.bf_passado(t text) RETURNS text
LANGUAGE plpgsql AS $fn$
DECLARE
  par text[];
  pares text[][] := ARRAY[
    -- Página principal do grupo
    ['A Black Friday é em **27 de novembro de 2026**, e o Cyber Monday em 30 de novembro. Antes disso vêm o **11.11** (11 de novembro) e, depois, o **12.12** e o Natal. Nessas datas o grupo recebe mais cupons e ofertas relâmpago, que acabam em minutos. Entrar antes ajuda a conhecer o preço normal e perceber desconto falso.',
     'A Black Friday de 2026 foi em **27 de novembro**, e o Cyber Monday em 30 de novembro. Depois vêm o **12.12** (12 de dezembro) e o Natal. Nessas datas o grupo recebe mais cupons e ofertas relâmpago, que acabam em minutos. Quem já está no grupo conhece o preço normal e percebe desconto falso.'],
    ['## Grupo de Black Friday no WhatsApp: escolha pelo assunto', '## Escolha o grupo pelo assunto'],
    ['Na Black Friday, quem procura um produto encontra mais rápido', 'Quem procura um produto encontra mais rápido'],
    -- Shopee
    ['## Black Friday 2026 na Shopee', '## 11.11, Black Friday e 12.12 na Shopee'],
    ['Antes da Black Friday (**27 de novembro de 2026**), a Shopee faz o **11.11** e, depois, o **12.12**.',
     'A Shopee faz o **11.11** (11 de novembro), a Black Friday (27 de novembro em 2026) e o **12.12** (12 de dezembro).'],
    -- Blog: confiança e escolha
    ['Na Black Friday (27 de novembro de 2026), desconto inflado é comum.', 'Em datas como a Black Friday, desconto inflado é comum.'],
    ['## Para a Black Friday 2026', '## Antes das datas de promoção'],
    ['A Black Friday é em **27 de novembro de 2026**. Entre no grupo algumas semanas antes: dá tempo',
     'Entre no grupo algumas semanas antes da Black Friday, do 12.12 ou do Natal: dá tempo'],
    -- Maquiagem
    ['## Black Friday e Natal', '## Natal'],
    ['A Black Friday é em **27 de novembro de 2026**. Kits de maquiagem e de skincare também são presente comum no Natal: comprar na Black Friday costuma sair mais barato que em dezembro.',
     'Kits de maquiagem e de skincare são presente comum no Natal. Compre com antecedência e confira o prazo de entrega antes de pagar.'],
    -- iPhone e PC gamer
    ['e "black friday iphone" está entre as buscas de Black Friday que mais cresceram nos últimos 3 meses',
     'e "black friday iphone" esteve entre as buscas de Black Friday que mais cresceram em 2026'],
    ['2. Na Black Friday, **compare com esse preço**', '2. Na promoção, **compare com esse preço**'],
    ['PS5 e notebook também estão entre as buscas de Black Friday que mais crescem',
     'PS5 e notebook também estiveram entre as buscas de Black Friday que mais cresceram'],
    -- Como não cair em desconto falso (vale o ano todo)
    ['anote o preço de hoje do modelo que você quer e compare na Black Friday:', 'anote o preço de hoje do modelo que você quer e compare quando a promoção chegar:'],
    ['e compare na semana da Black Friday.', 'e compare quando a promoção chegar.'],
    ['Se ele subir em novembro e "cair" na Black Friday', 'Se ele subir antes e "cair" na promoção'],
    ['Se o preço subir em novembro e "cair" na Black Friday', 'Se o preço subir antes e "cair" na promoção'],
    ['Se o preço subir e "cair" na Black Friday', 'Se o preço subir e depois "cair" na promoção'],
    ['Se o preço subir antes da Black Friday, o desconto é falso.', 'Se o preço subir antes da promoção e depois "cair", o desconto é falso.'],
    ['Se subir antes da Black Friday, o desconto é falso.', 'Se subir antes da promoção e depois "cair", o desconto é falso.'],
    ['Entrar no grupo antes ajuda a conhecer o preço normal dos celulares e perceber quando o desconto é de verdade.',
     'Quem acompanha o grupo aprende o preço normal dos celulares e percebe quando o desconto é de verdade.'],
    ['Entrar no grupo antes ajuda a conhecer o preço normal e saber quando a oferta é boa de verdade.',
     'Quem acompanha o grupo aprende o preço normal e sabe quando a oferta é boa de verdade.'],
    ['Entrar antes ajuda a ver o preço normal e saber se a oferta é boa de verdade.',
     'Quem acompanha o grupo aprende o preço normal e sabe se a oferta é boa de verdade.'],
    ['Entrar antes ajuda a ver o preço normal e saber se o desconto é de verdade.',
     'Quem acompanha o grupo aprende o preço normal e sabe se o desconto é de verdade.'],
    ['Entrar antes ajuda a conhecer o preço normal e perceber desconto falso.',
     'Quem já está no grupo conhece o preço normal e percebe desconto falso.'],
    -- TV e ar-condicionado
    ['## Black Friday 2026: a semana da TV', '## TV: antes de comprar'],
    ['## Ar-condicionado na Black Friday e no verão', '## Ar-condicionado no verão'],
    [', Black Friday 27/11](https://www.cuponito.com.br/imagens/og/og-tv.png)', '](https://www.cuponito.com.br/imagens/og/og-tv.png)'],
    -- Frase de data (genérica: depois das específicas acima)
    ['A Black Friday é em **27 de novembro de 2026** e o Cyber Monday em 30 de novembro.',
     'A Black Friday de 2026 foi em **27 de novembro**, e o Cyber Monday em 30 de novembro.'],
    ['A Black Friday é em **27 de novembro de 2026**', 'A Black Friday de 2026 foi em **27 de novembro**'],
    -- FAQs
    ['Como saber se o desconto da TV na Black Friday é real?', 'Como saber se o desconto da TV é real?'],
    ['Anote o preço da TV antes de novembro e compare', 'Anote o preço da TV hoje e compare'],
    ['Se o preço subiu antes e "caiu" na Black Friday, o desconto é falso.', 'Se o preço subiu antes e "caiu" na promoção, o desconto é falso.'],
    ['Vale comprar whey e creatina na Black Friday?', 'Vale comprar whey e creatina em promoção para estocar?'],
    ['Vale para estocar, se a validade cobrir o tempo de uso. Anote o preço por grama antes de novembro para saber se o desconto é real.',
     'Vale, se a validade cobrir o tempo de uso. Anote o preço por grama para saber se o desconto é real.'],
    ['Comprar antes, na Black Friday de 27 de novembro, costuma garantir preço e estoque.', 'Comprar antes do pico de calor costuma garantir preço e estoque.'],
    ['Na Black Friday, em 27 de novembro de 2026. Em dezembro o preço costuma subir e os brinquedos mais procurados acabam.',
     'Quanto antes, melhor: em dezembro o preço costuma subir e os brinquedos mais procurados acabam. Confira o prazo de entrega antes de pagar.'],
    ['Na Black Friday, em 27 de novembro de 2026, ou logo depois. Em dezembro a procura sobe e o prazo de entrega fica mais apertado.',
     'Quanto antes, melhor: em dezembro a procura sobe e o prazo de entrega fica mais apertado. Confira a data de entrega antes de pagar.'],
    -- Títulos e meta descriptions
    ['TV em Promoção: ofertas de Smart TV e Black Friday | Cuponito', 'TV em Promoção: ofertas de Smart TV | Cuponito'],
    [' Black Friday 2026 em 27/11 e como saber se o desconto é real.', ' Como saber se o desconto é real.'],
    [' Como comparar e não cair em desconto falso na Black Friday.', ' Como comparar e não cair em desconto falso.'],
    [' O que olhar antes de comprar na Black Friday.', ' O que olhar antes de comprar.'],
    [' Como saber se o preço da Black Friday é bom.', ' Como saber se o preço é bom.']
  ];
BEGIN
  IF t IS NULL THEN RETURN t; END IF;
  FOREACH par SLICE 1 IN ARRAY pares LOOP
    t := replace(t, par[1], par[2]);
  END LOOP;
  -- "## Celular na Black Friday 2026" → "## Celular: antes de comprar" (uma linha só: flag n)
  RETURN regexp_replace(t, '## (.+) na Black Friday 2026', '## \1: antes de comprar', 'gn');
END
$fn$;

CREATE OR REPLACE FUNCTION pg_temp.bf_faq(f jsonb) RETURNS jsonb
LANGUAGE sql AS $fn$
  SELECT coalesce(
    jsonb_agg(
      item || jsonb_build_object(
        'question', pg_temp.bf_passado(item->>'question'),
        'answer', pg_temp.bf_passado(item->>'answer')
      )
      ORDER BY pos
    ) FILTER (WHERE item->>'question' IS DISTINCT FROM 'Quando é a Black Friday 2026?'),
    '[]'::jsonb
  )
  FROM jsonb_array_elements(f) WITH ORDINALITY AS e(item, pos)
$fn$;

UPDATE public.whatsapp_group_pages
SET title            = pg_temp.bf_passado(title),
    h1               = pg_temp.bf_passado(h1),
    meta_description = pg_temp.bf_passado(meta_description),
    intro            = pg_temp.bf_passado(intro),
    content          = pg_temp.bf_passado(content),
    faq              = CASE WHEN jsonb_typeof(faq) = 'array' THEN pg_temp.bf_faq(faq) ELSE faq END,
    updated_at       = now()
WHERE title            IS DISTINCT FROM pg_temp.bf_passado(title)
   OR h1               IS DISTINCT FROM pg_temp.bf_passado(h1)
   OR meta_description IS DISTINCT FROM pg_temp.bf_passado(meta_description)
   OR intro            IS DISTINCT FROM pg_temp.bf_passado(intro)
   OR content          IS DISTINCT FROM pg_temp.bf_passado(content)
   OR (jsonb_typeof(faq) = 'array' AND faq IS DISTINCT FROM pg_temp.bf_faq(faq));

UPDATE public.blog_posts
SET title            = pg_temp.bf_passado(title),
    meta_title       = pg_temp.bf_passado(meta_title),
    meta_description = pg_temp.bf_passado(meta_description),
    excerpt          = pg_temp.bf_passado(excerpt),
    content          = pg_temp.bf_passado(content),
    updated_at       = now()
WHERE title            IS DISTINCT FROM pg_temp.bf_passado(title)
   OR meta_title       IS DISTINCT FROM pg_temp.bf_passado(meta_title)
   OR meta_description IS DISTINCT FROM pg_temp.bf_passado(meta_description)
   OR excerpt          IS DISTINCT FROM pg_temp.bf_passado(excerpt)
   OR content          IS DISTINCT FROM pg_temp.bf_passado(content);

-- Conferência (aparece no SQL Editor): o que ainda fala de Black Friday no futuro.
-- Esperado: nenhuma linha. Se aparecer, foi texto editado no painel; me mande o slug.
SELECT 'grupo' AS tipo, slug
FROM public.whatsapp_group_pages
WHERE content LIKE '%Black Friday é em%' OR faq::text LIKE '%Quando é a Black Friday%'
   OR title ILIKE '%black friday%' OR meta_description ILIKE '%black friday%'
UNION ALL
SELECT 'post', slug
FROM public.blog_posts
WHERE content LIKE '%Black Friday é em%' OR meta_title ILIKE '%black friday%' OR meta_description ILIKE '%black friday%';
