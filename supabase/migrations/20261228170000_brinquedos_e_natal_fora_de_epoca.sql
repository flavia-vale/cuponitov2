-- O Natal passou: brinquedos deixa de ser "presentes de Natal" e as outras páginas param de destacar a data.
-- As duas páginas de Natal continuam no ar (voltam aos destaques da home em outubro, pelo código).
-- Buscas de janeiro de 2026 (Planejador): brinquedo educativo 22 mil, brinquedos baratos 6,6 mil,
-- piscina inflável 74 mil. O Promo Bebês já manda piscina infantil. Pode rodar 2×.
UPDATE public.whatsapp_group_pages SET
  title = 'Brinquedos em Promoção: baratos e educativos | Cuponito',
  meta_description = 'Brinquedos em promoção: educativos, Lego, bonecas, jogos e piscina inflável infantil, com o link da loja oficial. Como escolher por idade.',
  offer_terms = offer_terms || ',piscina',
  content = replace(replace(replace(content,
'## Brinquedos para o Natal: compre antes de dezembro

"Brinquedos em promoção" tem cerca de **3,6 mil buscas por mês** no Google e mais que dobrou nos últimos 3 meses, com o pico em **novembro e dezembro** (Planejador de Palavras-chave do Google). Em dezembro, o preço sobe e o estoque dos mais procurados acaba: quanto antes comprar o presente de Natal, melhor.',
'## Brinquedo educativo e barato: por onde começar

- **Até 3 anos:** encaixe, blocos grandes e livro de pano. Nada com peça pequena.
- **De 4 a 6 anos:** quebra-cabeça, massinha, tapete de pintar e jogo de memória.
- **A partir de 7 anos:** Lego, jogo de tabuleiro e kit de experiências.

A idade certa está sempre na embalagem. Um brinquedo bom que a criança usa muito sai mais barato que três que ficam no armário.

## Piscina inflável infantil: o que conferir

- **Tamanho e litros:** meça o espaço e pense na conta de água. Para criança pequena, a rasa é melhor.
- **Bomba:** veja se vem junto ou se é vendida à parte.
- **Remendo e válvula:** confira se o kit de reparo vem na caixa.
- **Segurança:** criança na piscina, mesmo rasa, precisa de um adulto olhando o tempo todo. Esvazie depois de usar.'),
' e confira o prazo de entrega antes do Natal.', ' e confira o prazo de entrega.'),
'Procurando outros presentes? Veja os [presentes de Natal em promoção](/ofertas/presentes-de-natal) e a [decoração de Natal barata](/ofertas/decoracao-de-natal). Veja também todos os grupos', 'Volta às aulas? Veja [notebook em promoção](/ofertas/notebook) e [tênis em promoção](/ofertas/tenis). Veja também todos os grupos'),
  faq = (SELECT jsonb_agg(CASE i->>'question'
      WHEN 'Quando comprar brinquedo de Natal mais barato?' THEN i || jsonb_build_object('question', 'Qual brinquedo educativo comprar?', 'answer', 'Depende da idade: blocos grandes e encaixe até 3 anos, quebra-cabeça e massinha de 4 a 6, e jogo de tabuleiro ou de montar a partir de 7. Confira sempre a idade indicada na embalagem.')
      WHEN 'O que conferir antes de comprar um brinquedo?' THEN i || jsonb_build_object('answer', 'A faixa etária na embalagem, o selo do Inmetro, se as pilhas vêm na caixa e o prazo de entrega.')
      ELSE i END ORDER BY o) FROM jsonb_array_elements(faq) WITH ORDINALITY f(i, o)),
  updated_at = now()
WHERE slug = 'brinquedos' AND title LIKE '%presentes de Natal%';

UPDATE public.whatsapp_group_pages p SET content = replace(p.content, v.antigo, v.novo), updated_at = now()
FROM (VALUES
  ('principal', '- **Natal**: saem neste grupo a [decoração de Natal](/ofertas/decoracao-de-natal) e os [presentes de Natal](/ofertas/presentes-de-natal).', '- **Brinquedos**: saem no Promo Bebês, com [brinquedos educativos e piscina infantil](/ofertas/brinquedos).'),
  ('perfume', 'Mais ideias por faixa de preço em [presentes de Natal em promoção](/ofertas/presentes-de-natal).', 'Mais ideias em [presentes até 30, 50 e 100 reais](/ofertas/presentes-de-natal).'),
  ('livros', 'Veja [presentes de Natal](/ofertas/presentes-de-natal) e', 'Veja [presentes até 30, 50 e 100 reais](/ofertas/presentes-de-natal) e')
) v(slug, antigo, novo)
WHERE p.slug = v.slug AND position(v.antigo in p.content) > 0;
