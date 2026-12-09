-- Auditoria das tags de afiliado do Cuponito (SÓ LEITURA: não grava nada).
-- Rodar no Supabase → SQL Editor. Comparar a coluna "id_no_link" com os IDs atuais da Flávia,
-- que saem do Espelha Grupos (docs/revisao-geral-leads-vendas-2026-12-09.md, seção 6).
--
-- Mesma régua do conversor do wabot (src/modules/ops/affiliateIdAudit.js):
--   Amazon `tag` · Mercado Livre `matt_word` ou /social/<etiqueta> · Shopee `an_<id>`
--   · Magalu `promoter_id` ou magazinevoce.com.br/<loja> · Awin `awinaffid`
--   · Rakuten `id` (linksynergy) · Lomadee `sourceId`.
-- Link curto (amzn.to, meli.la, s.shopee, tidd.ly…) não mostra o ID: aparece como "curto".

WITH links AS (
  -- Cupons que o site mostra hoje (ativos e no prazo)
  SELECT 'cupom' AS origem, store AS loja, link
  FROM public.coupons
  WHERE status IS TRUE AND (expiry IS NULL OR expiry >= now())
  UNION ALL
  -- Botão "Ir para a loja" da página de cada loja
  SELECT 'loja (site)', name, website_url
  FROM public.stores
  WHERE website_url IS NOT NULL AND website_url <> ''
  UNION ALL
  -- Links prontos do painel
  SELECT 'link pronto do painel', item->>'store', item->>'url'
  FROM public.site_settings s,
       jsonb_array_elements(CASE WHEN jsonb_typeof(s.value) = 'array' THEN s.value ELSE '[]'::jsonb END) AS item
  WHERE s.key = 'predefined_links'
),
lidos AS (
  SELECT
    origem, loja, link,
    CASE
      WHEN link ~* '^https?://([a-z0-9-]+\.)*amazon\.com\.br' THEN 'Amazon'
      WHEN link ~* '^https?://(amzn\.to|amzn\.la|a\.co)/' THEN 'Amazon'
      WHEN link ~* '^https?://([a-z0-9-]+\.)*(mercadolivre\.com\.br|mercadolibre\.com)' THEN 'Mercado Livre'
      WHEN link ~* '^https?://(meli\.la|mluvem\.com)/' THEN 'Mercado Livre'
      WHEN link ~* '^https?://([a-z0-9-]+\.)*shopee\.com\.br' OR link ~* '^https?://shope\.ee/' THEN 'Shopee'
      WHEN link ~* '(magazinevoce\.com\.br|magazineluiza\.com\.br|divulgador\.magalu\.com)' THEN 'Magalu'
      WHEN link ~* '(awin1\.com|tidd\.ly)' THEN 'Awin'
      WHEN link ~* 'linksynergy\.com' THEN 'Rakuten'
      WHEN link ~* 'lomadee' THEN 'Lomadee'
      WHEN link ~* 'aliexpress' THEN 'AliExpress'
      WHEN link ~* 'shein' THEN 'Shein'
      ELSE 'outra / direto'
    END AS rede,
    CASE
      WHEN link ~* '^https?://(amzn\.to|amzn\.la|a\.co|meli\.la|mluvem\.com|s\.shopee\.com\.br|shope\.ee|tidd\.ly|bit\.ly|s\.click\.aliexpress\.com|onelink\.shein\.com)/'
        THEN 'curto (não mostra o ID)'
      WHEN link ~* 'amazon\.com\.br' THEN coalesce('tag=' || substring(link from '[?&]tag=([^&#]+)'), 'SEM tag')
      WHEN link ~* '(mercadolivre|mercadolibre)' THEN coalesce(
        'matt_word=' || substring(link from '[?&]matt_word=([^&#]+)'),
        'social/' || substring(link from '/social/([^/?#]+)'),
        'SEM etiqueta')
      WHEN link ~* 'shopee' THEN coalesce('an_' || substring(link from 'an_([0-9]+)'), 'SEM id')
      WHEN link ~* '(magazinevoce|magalu|magazineluiza)' THEN coalesce(
        'promoter_id=' || substring(link from '[?&]promoter_id=([^&#]+)'),
        'magazinevoce/' || substring(link from 'magazinevoce\.com\.br/([^/?#]+)'),
        'SEM id')
      WHEN link ~* 'awin1\.com' THEN coalesce('awinaffid=' || substring(link from '[?&]awinaffid=([0-9]+)'), 'SEM id')
      WHEN link ~* 'linksynergy' THEN coalesce('id=' || substring(link from '[?&]id=([^&#]+)'), 'SEM id')
      WHEN link ~* 'lomadee' THEN coalesce('sourceId=' || substring(link from '(?:sourceId|sourceid)=([0-9]+)'), 'sem sourceId no link')
      ELSE '—'
    END AS id_no_link
  FROM links
  WHERE link IS NOT NULL AND link <> ''
)
SELECT
  rede,
  id_no_link,
  origem,
  count(*)                                   AS links,
  count(DISTINCT loja)                       AS lojas,
  left(string_agg(DISTINCT loja, ', '), 120) AS exemplos_de_loja,
  min(link)                                  AS exemplo_de_link
FROM lidos
GROUP BY rede, id_no_link, origem
ORDER BY rede, links DESC;

-- Contas de afiliado do painel (Integrações): o ID que cada sincronização usa para montar os links.
-- O token não aparece aqui.
SELECT
  coalesce(p.name, '—')                              AS rede,
  a.name                                             AS conta,
  a.publisher_id,
  a.active                                           AS ativa,
  (SELECT max(l.started_at) FROM public.sync_logs l WHERE l.account_id = a.id) AS ultima_sincronizacao,
  (SELECT l.status FROM public.sync_logs l WHERE l.account_id = a.id ORDER BY l.started_at DESC LIMIT 1) AS ultimo_status
FROM public.affiliate_accounts a
LEFT JOIN public.integration_providers p ON p.id = a.provider_id
ORDER BY rede, conta;
