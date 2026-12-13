-- Restos de "Black Friday" em /ofertas/tv, /ofertas/ps5 e /ofertas/whey (conferido em produção em 13/12).
--
-- A migration 20261209120000_black_friday_no_passado passou o texto para o passado, mas
-- deixou três trechos que ainda tratam a Black Friday como data futura ou atual:
--   1) tv:   pergunta do FAQ "Como saber se o desconto da TV na Black Friday é real?"
--   2) ps5:  meta description "... Como saber se o preço da Black Friday é bom."
--   3) whey: "a Black Friday é boa hora para estocar"
-- Troca só essas frases, sem termo novo. Os títulos e H2 com "Black Friday 2026" ficam
-- como estão: trocar exige dado do Planejador (regra do CLAUDE.md).
--
-- Idempotente: cada UPDATE procura o texto antigo, então rodar duas vezes não muda nada.

-- 1) TV: pergunta do FAQ (o texto do JSON não tem caractere escapado nesse trecho).
UPDATE public.whatsapp_group_pages
SET faq = replace(faq::text,
      'Como saber se o desconto da TV na Black Friday é real?',
      'Como saber se o desconto da TV é real?')::jsonb,
    updated_at = now()
WHERE slug = 'tv'
  AND faq::text LIKE '%Como saber se o desconto da TV na Black Friday é real?%';

-- 2) PS5: meta description.
UPDATE public.whatsapp_group_pages
SET meta_description = replace(meta_description,
      ' Como saber se o preço da Black Friday é bom.',
      ' Como saber se o preço é bom.'),
    updated_at = now()
WHERE slug = 'ps5'
  AND meta_description LIKE '%Como saber se o preço da Black Friday é bom.%';

-- 3) Whey: frase do texto.
UPDATE public.whatsapp_group_pages
SET content = replace(content,
      'a Black Friday é boa hora para estocar',
      'as datas de promoção são boa hora para estocar'),
    updated_at = now()
WHERE slug = 'whey'
  AND content LIKE '%a Black Friday é boa hora para estocar%';
