-- IDs de afiliado do Cuponito iguais aos do Espelha Grupos (conta da Flávia), 09/12/2026.
--
-- Auditoria de 09/12 (links do banco abertos um a um; docs/auditoria-tags-afiliado-2026-12-09.md):
--   Amazon  amzn.to/4sF2bt2      → tag=cuponito03-20  (tag que não existe mais: sem comissão)
--   Amazon  link.amazon/B0hzJLV7T → tag=cuponito06-20  (idem)
--   ML      meli.la/2ZLbRqT      → matt_word=cuponito (etiqueta antiga; o wabot usa 475630078)
--   Shopee  an_18361340860       → igual ao wabot (ok)
--   Awin    awinaffid=2701264    → igual ao wabot (ok)
--   ML      /social/475630078    → igual ao wabot (ok)
--
-- 1) site_settings.affiliate_ids: os IDs da conta, editáveis no painel (Links pré-definidos).
--    O /ir troca o `tag` de todo link da Amazon pelo daqui (como o conversor do wabot).
--    Rakuten fica vazio até a Flávia confirmar o ID (o wabot não guarda o `id` do deeplink).
-- 2) Os links curtos com a tag antiga viram o link longo com a tag certa. Link curto da
--    Amazon esconde a tag: o longo é o que o /ir consegue conferir e trocar.
--
-- Idempotente.

INSERT INTO public.site_settings (key, value, description)
VALUES (
  'affiliate_ids',
  jsonb_build_object(
    'amazon_tag', 'fafaciane-20',
    'mercadolivre_id', '475630078',
    'shopee_id', '18361340860',
    'awin_publisher_id', '2701264',
    'rakuten_id', ''
  ),
  'IDs de afiliado da conta: a tag da Amazon vai em todo clique'
)
ON CONFLICT (key) DO NOTHING;

CREATE OR REPLACE FUNCTION pg_temp.link_certo(t TEXT) RETURNS TEXT
LANGUAGE sql IMMUTABLE AS $fn$
  SELECT replace(replace(replace(t,
    'https://amzn.to/4sF2bt2',
    'https://www.amazon.com.br/deals?tag=fafaciane-20'),
    'https://link.amazon/B0hzJLV7T',
    'https://www.amazon.com.br/events/ofertasmensais?tag=fafaciane-20'),
    'https://meli.la/2ZLbRqT',
    'https://www.mercadolivre.com.br/social/475630078?matt_word=475630078&matt_tool=78189201')
$fn$;

UPDATE public.coupons
SET link = pg_temp.link_certo(link), updated_at = now()
WHERE link IS NOT NULL AND link <> pg_temp.link_certo(link);

UPDATE public.stores
SET website_url = pg_temp.link_certo(website_url), updated_at = now()
WHERE website_url IS NOT NULL AND website_url <> pg_temp.link_certo(website_url);

-- predefined_links é um array de {id, name, url, store}: troca só o url de cada item.
UPDATE public.site_settings
SET value = (
      SELECT COALESCE(jsonb_agg(
               CASE WHEN jsonb_typeof(item) = 'object' AND item ? 'url'
                 THEN item || jsonb_build_object('url', pg_temp.link_certo(item->>'url'))
                 ELSE item END
               ORDER BY ord), '[]'::jsonb)
      FROM jsonb_array_elements(value) WITH ORDINALITY AS e(item, ord)
    ),
    updated_at = now()
WHERE key = 'predefined_links'
  AND jsonb_typeof(value) = 'array'
  AND value::text LIKE ANY (ARRAY['%amzn.to/4sF2bt2%', '%link.amazon/B0hzJLV7T%', '%meli.la/2ZLbRqT%']);
