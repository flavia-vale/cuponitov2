-- Links fixos do Mercado Livre no formato oficial (27/12/2026). Desde 18/12 o ML só aceita link gerado por ele;
-- a 20261209130000 tinha trocado o meli.la da vitrine pelo endereço com matt_word. Volta o meli.la (etiqueta
-- "cuponito"). Substitui a 20261211140000, que não deve ser rodada. Rodar de novo não muda nada.
UPDATE public.stores
SET website_url = 'https://meli.la/2ZLbRqT', updated_at = now()
WHERE name = 'Mercado Livre' AND website_url IS DISTINCT FROM 'https://meli.la/2ZLbRqT';

UPDATE public.coupons
SET link = 'https://meli.la/2ZLbRqT', updated_at = now()
WHERE link = 'https://www.mercadolivre.com.br/social/475630078?matt_word=475630078&matt_tool=78189201';

UPDATE public.site_settings
SET value = replace(value::text, 'https://www.mercadolivre.com.br/social/475630078?matt_word=475630078&matt_tool=78189201', 'https://meli.la/2ZLbRqT')::jsonb,
    updated_at = now()
WHERE key = 'predefined_links' AND value::text LIKE '%social/475630078?matt_word=%';

