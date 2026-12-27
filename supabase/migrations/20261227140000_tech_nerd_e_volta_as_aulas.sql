-- Páginas do Promo Tech Nerd: título com a busca que existe, volume verdadeiro e volta às aulas.
--
-- Planejador (Brasil, média mensal): "grupo de promoção de peças de pc" 480 buscas, contra 40 de
-- "grupo de promoção pc gamer" e 140 de "grupo de pc gamer whatsapp" (mantida no título).
-- "notebook para estudar": 14.800 em janeiro, 18.100 em fevereiro e março.
-- Volume: medido no arquivo de 12 a 26/12/2026, em dia comum saem cerca de 70 ofertas no Tech Nerd
-- e cerca de 10 no Celular; as páginas diziam 200 e 5.
-- Pode rodar 2×: cada troca só acontece se o texto antigo ainda estiver lá.

UPDATE public.whatsapp_group_pages
SET title = 'Grupo de Peças de PC e PC Gamer no WhatsApp | Cuponito',
    meta_description = 'Grupo de promoção de peças de PC no WhatsApp, grátis: placa de vídeo, SSD, processador, notebook, monitor e PS5. Cerca de 70 ofertas por dia, só os admins postam.',
    updated_at = now()
WHERE slug = 'pc-gamer'
  AND title = 'Grupo de Promoção de PC Gamer no WhatsApp | Cuponito';

UPDATE public.whatsapp_group_pages
SET intro = replace(intro, 'cerca de 200 ofertas por dia', 'cerca de 70 ofertas por dia'),
    content = replace(replace(replace(content,
      'cerca de 200 ofertas por dia', 'cerca de 70 ofertas por dia'),
      'Cerca de 200 ofertas por dia', 'Cerca de 70 ofertas por dia'),
      'cerca de 5 ofertas por dia', 'cerca de 10 ofertas por dia'),
    faq = replace(replace(replace(faq::text,
      'cerca de 200 por dia', 'cerca de 70 por dia'),
      'Cerca de 200. Vale', 'Cerca de 70. Vale'),
      'cerca de 5 por dia', 'cerca de 10 por dia')::jsonb,
    offer_volume = CASE WHEN offer_volume = 'cerca de 200 ofertas por dia' THEN 'cerca de 70 ofertas por dia' ELSE offer_volume END,
    updated_at = now()
WHERE slug IN ('pc-gamer', 'notebook', 'ps5', 'celular')
  AND concat(intro, content, faq::text, offer_volume) ~* 'cerca de 200';

UPDATE public.whatsapp_group_pages
SET intro = replace(intro, 'cerca de 5 ofertas por dia', 'cerca de 10 ofertas por dia'),
    meta_description = replace(meta_description, 'cerca de 5 ofertas por dia', 'cerca de 10 ofertas por dia'),
    content = replace(replace(content,
      '**Cerca de 5 ofertas por dia**: só as que valem a pena, para o grupo não lotar o seu WhatsApp.', '**Cerca de 10 ofertas por dia**, só de celular.'),
      'cerca de 5 ofertas por dia', 'cerca de 10 ofertas por dia'),
    faq = replace(replace(faq::text,
      'Cerca de 5 por dia. O grupo manda só as ofertas que valem a pena, para não lotar o seu WhatsApp.', 'Cerca de 10 por dia, só de celular.'),
      'cerca de 5 por dia', 'cerca de 10 por dia')::jsonb,
    offer_volume = CASE WHEN offer_volume = 'cerca de 5 ofertas por dia' THEN 'cerca de 10 ofertas por dia' ELSE offer_volume END,
    updated_at = now()
WHERE slug IN ('celular', 'celulares')
  AND concat(intro, meta_description, content, faq::text, offer_volume) ~* 'cerca de 5 (ofertas )?por dia';

-- Notebook: a seção da Black Friday (já passou) dá lugar à volta às aulas.
UPDATE public.whatsapp_group_pages
SET title = 'Notebook em Promoção: para Estudar, Gamer, i5 e Ryzen | Cuponito',
    meta_description = 'Notebook em promoção para estudar, trabalhar e jogar: i5, i7 e Ryzen, Dell, Lenovo, Samsung e Acer, com o link da loja oficial e o que olhar antes.',
    content = regexp_replace(content,
      '## Notebook na Black Friday 2026.*?Antes de comprar:',
$t$## Notebook para estudar: volta às aulas 2027

Para estudar, fazer trabalhos e assistir aula, um notebook simples resolve:

- **Processador:** Intel Core i3 ou i5, ou Ryzen 3 ou 5.
- **Memória:** 8 GB de RAM.
- **Armazenamento:** SSD de 256 GB. Evite modelo só com HD, que fica lento.
- **Tela:** Full HD, de 14 ou 15 polegadas. Para levar na mochila, confira o peso.
- **Faculdade de engenharia, arquitetura ou design:** veja antes o que os programas do curso pedem. Muitos precisam de 16 GB de RAM e placa de vídeo dedicada.

A procura por notebook para estudar sobe em janeiro e continua alta até março. Quem entra no [grupo de promoção de peças de PC e notebook](/grupo-whatsapp/pc-gamer) antes disso vê o preço normal e reconhece quando a oferta é boa.

Antes de comprar:$t$),
    faq = (SELECT jsonb_agg(item ORDER BY ord) FROM jsonb_array_elements(faq) WITH ORDINALITY AS f(item, ord)
           WHERE item->>'question' <> 'Quando foi a Black Friday 2026?'),
    updated_at = now()
WHERE slug = 'notebook'
  AND content LIKE '%## Notebook na Black Friday 2026%';
