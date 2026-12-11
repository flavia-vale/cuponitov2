-- Decoração de Natal em dezembro (aprovado pela Flávia em 10/12/2026).
-- A página dizia "Compre a decoração em novembro" e, no FAQ, "Em novembro". Em dezembro isso manda a
-- pessoa embora. Fica o dado de novembro (pico de busca, Planejador) e entra o prazo de entrega,
-- sem termo de busca novo. A página de presentes já foi acertada em 20261209120000.
-- Só troca o texto original: se a Flávia já editou no painel, nada muda. Rodar de novo não faz nada.

UPDATE public.whatsapp_group_pages
SET content = replace(replace(content,
      '## Compre a decoração em novembro',
      '## Comprando em dezembro: confira o prazo de entrega'),
      'Comprar cedo dá mais opção de modelo e tempo para a entrega chegar antes da ceia.',
      'Em dezembro, confira o **prazo de entrega** antes de fechar a compra: a decoração precisa chegar antes da ceia, em 24 de dezembro.'),
    updated_at = now()
WHERE slug = 'decoracao-de-natal'
  AND content LIKE '%## Compre a decoração em novembro%';

UPDATE public.whatsapp_group_pages
SET faq = (
      SELECT jsonb_agg(
               CASE WHEN item->>'question' = 'Quando comprar a decoração de Natal?'
                     AND item->>'answer' LIKE 'Em novembro.%'
                 THEN item || jsonb_build_object('answer',
                   'O ideal é novembro, quando a procura chega ao pico e as lojas têm mais modelos. Em dezembro, confira o prazo de entrega antes de comprar: a decoração precisa chegar antes do Natal.')
                 ELSE item END
               ORDER BY ord)
      FROM jsonb_array_elements(faq) WITH ORDINALITY AS e(item, ord)
    ),
    updated_at = now()
WHERE slug = 'decoracao-de-natal'
  AND jsonb_typeof(faq) = 'array'
  AND EXISTS (
    SELECT 1 FROM jsonb_array_elements(faq) AS e(item)
    WHERE item->>'question' = 'Quando comprar a decoração de Natal?'
      AND item->>'answer' LIKE 'Em novembro.%'
  );
