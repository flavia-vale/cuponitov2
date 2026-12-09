-- Black Friday 2026 no passado (docs/revisao-geral-leads-vendas-2026-12-09.md, 2.1; aprovado 09/12).
--
-- A Black Friday foi em 27/11. As páginas /grupo-whatsapp/* e alguns posts ainda falavam
-- dela no futuro ("A Black Friday é em 27 de novembro", "Quando é a Black Friday 2026?").
-- Esta migration:
--   1) tira a Black Friday do título e da meta description de TV, celular, notebook e PS5;
--   2) passa as frases para o passado em content, intro, faq e nos posts do blog.
-- O conselho "anote o preço de hoje" continua valendo e fica. Nenhum termo novo entra:
-- trocar por Natal ou liquidação de janeiro só com dado do Planejador.
--
-- Idempotente: rodar duas vezes não muda nada na segunda (todas as trocas procuram o
-- texto antigo).

CREATE OR REPLACE FUNCTION pg_temp.bf_passado(t TEXT) RETURNS TEXT
LANGUAGE sql IMMUTABLE AS $fn$
  SELECT
    replace(replace(replace(replace(replace(replace(replace(replace(replace(replace(
    replace(replace(replace(replace(replace(replace(replace(replace(replace(replace(
    replace(replace(
      t,
      'A Black Friday é em **27 de novembro de 2026**',
      'A Black Friday 2026 foi em **27 de novembro**'),
      'O Cyber Monday é em 30 de novembro',
      'O Cyber Monday foi em 30 de novembro'),
      'Quando é a Black Friday 2026?',
      'Quando foi a Black Friday 2026?'),
      'Em 27 de novembro de 2026, uma sexta-feira.',
      'Foi em 27 de novembro de 2026, uma sexta-feira.'),
      'Em 27 de novembro de 2026. Na Black Friday, as ofertas de tênis da Nike, Adidas, Netshoes e Centauro chegam ao grupo assim que saem.',
      'Foi em 27 de novembro de 2026. As ofertas de tênis da Nike, Adidas, Netshoes e Centauro continuam chegando ao grupo assim que saem.'),
      'Antes da Black Friday (**27 de novembro de 2026**), a Shopee faz o **11.11** e, depois, o **12.12**.',
      'Depois da Black Friday (27 de novembro de 2026), a Shopee faz o **12.12** e as ofertas de Natal.'),
      'Antes disso vêm o **11.11** (11 de novembro) e, depois, o **12.12** e o Natal.',
      'Depois dela vêm o **12.12** e o Natal.'),
      'Na Black Friday (27 de novembro de 2026), desconto inflado é comum.',
      'Em datas de promoção, como a Black Friday, desconto inflado é comum.'),
      'Entre no grupo algumas semanas antes: dá tempo de conhecer o preço normal dos produtos e perceber quando o desconto é de verdade.',
      'Entrar no grupo antes da próxima data de promoção dá tempo de conhecer o preço normal dos produtos e perceber quando o desconto é de verdade.'),
      'Se ele subir em novembro e "cair" na Black Friday, o desconto é de mentira.',
      'Se ele subir antes de uma data de promoção e "cair" nela, o desconto é de mentira.'),
      'Se o preço subir em novembro e "cair" na Black Friday, o desconto é de mentira.',
      'Se o preço subir antes de uma data de promoção e "cair" nela, o desconto é de mentira.'),
      'Se o preço subir e "cair" na Black Friday, o desconto é de mentira.',
      'Se o preço subir e "cair" numa data de promoção, o desconto é de mentira.'),
      'Se o preço subir antes da Black Friday, o desconto é falso.',
      'Se o preço subir antes de uma data de promoção, o desconto é falso.'),
      'Se subir antes da Black Friday, o desconto é falso.',
      'Se subir antes de uma data de promoção, o desconto é falso.'),
      'e compare na semana da Black Friday',
      'e compare na próxima promoção'),
      'e compare na Black Friday:',
      'e compare na próxima promoção:'),
      '2. Na Black Friday, **compare com esse preço**',
      '2. Na próxima promoção, **compare com esse preço**'),
      'O Promo iPhone avisa quando um iPhone novo cai de preço, também na Black Friday.',
      'O Promo iPhone avisa quando um iPhone novo cai de preço.'),
      'Quem compra antes do pico pega o preço da Black Friday, em **27 de novembro de 2026**, e mais estoque.',
      'Quem compra no começo do calor pega mais estoque.'),
      'Comprar antes, na Black Friday de 27 de novembro, costuma garantir preço e estoque.',
      'Comprar no começo do calor costuma garantir preço e estoque.'),
      'A Black Friday, em **27 de novembro de 2026**, é a melhor data para comprar o presente de Natal: em dezembro, o preço sobe e o estoque dos mais procurados acaba.',
      'Em dezembro, o preço sobe e o estoque dos mais procurados acaba: quanto antes comprar o presente de Natal, melhor.'),
      'Na Black Friday, em 27 de novembro de 2026. Em dezembro o preço costuma subir e os brinquedos mais procurados acabam.',
      'O quanto antes. Em dezembro o preço costuma subir e os brinquedos mais procurados acabam.')
$fn$;

CREATE OR REPLACE FUNCTION pg_temp.bf_passado2(t TEXT) RETURNS TEXT
LANGUAGE sql IMMUTABLE AS $fn$
  SELECT
    replace(replace(replace(replace(replace(replace(
      pg_temp.bf_passado(t),
      'Quem compra em novembro, na Black Friday (**27 de novembro de 2026**), tem mais estoque e mais tempo para a entrega.',
      'Quem compra no começo de dezembro tem mais estoque e mais tempo para a entrega.'),
      'Na Black Friday, em 27 de novembro de 2026, ou logo depois. Em dezembro a procura sobe e o prazo de entrega fica mais apertado.',
      'O quanto antes. Em dezembro a procura sobe e o prazo de entrega fica mais apertado.'),
      'comprar na Black Friday costuma sair mais barato que em dezembro.',
      'comprar no começo de dezembro dá mais tempo para a entrega.'),
      'Anote o preço da TV antes de novembro e compare',
      'Anote o preço da TV fora das datas de promoção e compare'),
      'Anote o preço por grama antes de novembro para saber se o desconto é real.',
      'Anote o preço por grama fora das datas de promoção para saber se o desconto é real.'),
      'Na Black Friday, quem procura um produto encontra mais rápido num grupo só daquele assunto.',
      'Quem procura um produto encontra mais rápido num grupo só daquele assunto.')
$fn$;

-- 1) Títulos e metas sem a Black Friday ------------------------------------------------
UPDATE public.whatsapp_group_pages
SET title = 'TV em Promoção: ofertas de Smart TV no WhatsApp | Cuponito', updated_at = now()
WHERE slug = 'tv' AND title LIKE '%Black Friday%';

UPDATE public.whatsapp_group_pages
SET meta_description = replace(meta_description,
      ' Black Friday 2026 em 27/11 e como saber se o desconto é real.',
      ' Como saber se o desconto é real.'),
    updated_at = now()
WHERE meta_description LIKE '%Black Friday 2026 em 27/11%';

UPDATE public.whatsapp_group_pages
SET meta_description = replace(replace(replace(meta_description,
      ' Como comparar e não cair em desconto falso na Black Friday.',
      ' Como comparar e não cair em desconto falso.'),
      ' O que olhar antes de comprar na Black Friday.',
      ' O que olhar antes de comprar.'),
      ' Como saber se o preço da Black Friday é bom.',
      ' Como saber se o preço é bom.'),
    updated_at = now()
WHERE meta_description LIKE '%Black Friday.%';

-- Legenda da imagem da TV ("Black Friday 27/11").
UPDATE public.whatsapp_group_pages
SET content = replace(content,
      'grupo grátis Promo TV no WhatsApp, Black Friday 27/11]',
      'grupo grátis Promo TV no WhatsApp]'),
    updated_at = now()
WHERE content LIKE '%Promo TV no WhatsApp, Black Friday 27/11]%';

-- 2) Frases no passado ------------------------------------------------------------------
-- FAQ item a item (pergunta e resposta), para não mexer no JSON como texto.
CREATE OR REPLACE FUNCTION pg_temp.bf_faq(f JSONB) RETURNS JSONB
LANGUAGE sql IMMUTABLE AS $fn$
  SELECT COALESCE(jsonb_agg(
           CASE WHEN jsonb_typeof(item) = 'object'
             THEN item
               || jsonb_build_object('question', pg_temp.bf_passado2(item->>'question'))
               || jsonb_build_object('answer',   pg_temp.bf_passado2(item->>'answer'))
             ELSE item END
           ORDER BY ord), '[]'::jsonb)
  FROM jsonb_array_elements(f) WITH ORDINALITY AS e(item, ord)
$fn$;

UPDATE public.whatsapp_group_pages
SET content = pg_temp.bf_passado2(content),
    intro   = pg_temp.bf_passado2(intro),
    faq     = pg_temp.bf_faq(faq),
    updated_at = now()
WHERE content <> pg_temp.bf_passado2(content)
   OR intro   <> pg_temp.bf_passado2(intro)
   OR faq    <> pg_temp.bf_faq(faq);

UPDATE public.blog_posts
SET content = pg_temp.bf_passado2(content),
    updated_at = now()
WHERE content <> pg_temp.bf_passado2(content);
