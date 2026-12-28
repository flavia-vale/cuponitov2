-- Textos que não dá para provar (docs/plano-queda-dezembro-2026-12-28.md, ação 4).
--
-- Volume medido em group_offers (28/11 a 27/12/2026, ofertas por dia):
--   grupo geral: de 13 a 168, média 72 → "dezenas de ofertas por dia" (o site dizia "cerca de 200")
--   Promo Tênis: média 31 → "cerca de 30" (dizia 50)
--   Promo Eletrodomésticos: 14 na última semana → "cerca de 15" (dizia 30)
-- Troca só o número: título, endereço, H1 e ordem das páginas não mudam.
-- Pode rodar antes ou depois do deploy, e rodar 2×: na segunda não acha mais o texto antigo.

-- "cerca de N ofertas" e "cerca de N por dia", no começo ou no meio da frase.
CREATE OR REPLACE FUNCTION pg_temp.trocar_volume(t text, antigo text, novo text, novo_sem_ofertas text) RETURNS text
LANGUAGE sql IMMUTABLE AS $$
  SELECT replace(replace(replace(replace(t,
    'cerca de ' || antigo || ' ofertas por dia', novo || ' ofertas por dia'),
    'Cerca de ' || antigo || ' ofertas por dia', upper(left(novo, 1)) || substr(novo, 2) || ' ofertas por dia'),
    'cerca de ' || antigo || ' por dia', novo_sem_ofertas || ' por dia'),
    'Cerca de ' || antigo || ' por dia', upper(left(novo_sem_ofertas, 1)) || substr(novo_sem_ofertas, 2) || ' por dia')
$$;

-- Grupo geral: páginas que falam dele (principal e as por loja).
UPDATE public.whatsapp_group_pages SET
  intro = pg_temp.trocar_volume(intro, '200', 'dezenas de', 'dezenas'),
  content = pg_temp.trocar_volume(content, '200', 'dezenas de', 'dezenas'),
  meta_description = pg_temp.trocar_volume(meta_description, '200', 'dezenas de', 'dezenas'),
  faq = pg_temp.trocar_volume(faq::text, '200', 'dezenas de', 'dezenas')::jsonb,
  updated_at = now()
WHERE concat_ws(' ', intro, content, meta_description, faq::text) ~ '[Cc]erca de 200 (ofertas )?por dia';

UPDATE public.blog_posts SET content = pg_temp.trocar_volume(content, '200', 'dezenas de', 'dezenas')
WHERE content ~ '[Cc]erca de 200 (ofertas )?por dia';

UPDATE public.site_settings SET value = jsonb_set(value, '{offers_per_day}', '"dezenas de"'), updated_at = now()
WHERE key = 'whatsapp_group_info' AND value->>'offers_per_day' = 'cerca de 200';

-- Grupos de nicho: só o número muda.
UPDATE public.whatsapp_group_pages p SET
  intro = pg_temp.trocar_volume(p.intro, v.antigo, 'cerca de ' || v.novo, 'cerca de ' || v.novo),
  content = pg_temp.trocar_volume(p.content, v.antigo, 'cerca de ' || v.novo, 'cerca de ' || v.novo),
  meta_description = pg_temp.trocar_volume(p.meta_description, v.antigo, 'cerca de ' || v.novo, 'cerca de ' || v.novo),
  faq = pg_temp.trocar_volume(p.faq::text, v.antigo, 'cerca de ' || v.novo, 'cerca de ' || v.novo)::jsonb,
  offer_volume = 'cerca de ' || v.novo || ' ofertas por dia',
  updated_at = now()
FROM (VALUES
  ('tenis', '50', '30'),
  ('geladeira', '30', '15'),
  ('ar-condicionado', '30', '15'),
  ('microondas', '30', '15'),
  ('maquina-de-lavar', '30', '15'),
  ('ventilador', '30', '15')
) v(slug, antigo, novo)
WHERE p.slug = v.slug AND p.offer_volume = 'cerca de ' || v.antigo || ' ofertas por dia';

UPDATE public.coupon_categories SET description = 'Cupons de frete grátis para compras online.'
WHERE slug = 'frete-gratis' AND description = 'Cupons de frete grátis verificados para compras online.';
