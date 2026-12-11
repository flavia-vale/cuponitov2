-- Funil dos últimos 30 dias por página (PR B do plano de audiência, 11/12/2026).
-- Só leitura. Supabase → SQL Editor → Run. O editor mostra só o ÚLTIMO resultado:
-- por isso a Parte 2 está comentada; tire os `--` dela e comente a Parte 1 para ver a outra.
--
-- Parte 1: por página, quantos cliques no botão do grupo, em cupom e em oferta.
--   group_join_clicks = botão "Entrar no grupo" (gravado pelo /entrar)
--   coupon_clicks     = "Ver cupom" (gravado pelo /ir?c=)
--   offer_clicks      = "Ver oferta" das listas do grupo (gravado pelo /ir?u=, middleware.ts)
WITH g AS (
  SELECT coalesce(page_path, '(sem página)') AS page_path, count(*) AS n
  FROM public.group_join_clicks
  WHERE created_at >= now() - interval '30 days'
  GROUP BY 1
), c AS (
  SELECT coalesce(page_path, '(sem página)') AS page_path, count(*) AS n
  FROM public.coupon_clicks
  WHERE created_at >= now() - interval '30 days'
  GROUP BY 1
), o AS (
  SELECT coalesce(page_path, '(sem página)') AS page_path, count(*) AS n
  FROM public.offer_clicks
  WHERE created_at >= now() - interval '30 days'
  GROUP BY 1
)
SELECT coalesce(g.page_path, c.page_path, o.page_path) AS "página",
       coalesce(g.n, 0) AS "cliques no grupo",
       coalesce(c.n, 0) AS "cliques em cupom",
       coalesce(o.n, 0) AS "cliques em oferta"
FROM g
FULL OUTER JOIN c ON c.page_path = g.page_path
FULL OUTER JOIN o ON o.page_path = coalesce(g.page_path, c.page_path)
ORDER BY coalesce(g.n, 0) DESC, coalesce(c.n, 0) DESC, coalesce(o.n, 0) DESC
LIMIT 100;

-- Parte 2: por grupo (group_slug), cliques no botão e ofertas enviadas no feed do grupo.
-- O feed_slug de group_offers é o trecho final do join_url (linkdivulgador.com.br/g/<feed>),
-- o mesmo mapeamento de collect_group_offers().
-- WITH cliques AS (
--   SELECT group_slug, count(*) AS entradas
--   FROM public.group_join_clicks
--   WHERE created_at >= now() - interval '30 days' AND group_slug IS NOT NULL
--   GROUP BY 1
-- ), feeds AS (
--   SELECT slug AS group_slug,
--          (regexp_match(join_url, '^https://(?:www\.)?linkdivulgador\.com\.br/g/([a-z0-9-]{3,40})/?$'))[1] AS feed_slug
--   FROM public.whatsapp_group_pages
--   WHERE join_url IS NOT NULL
-- ), ofertas AS (
--   SELECT feed_slug, count(*) AS enviadas
--   FROM public.group_offers
--   WHERE coalesce(sent_at, first_seen) >= now() - interval '30 days'
--   GROUP BY 1
-- )
-- SELECT coalesce(c.group_slug, f.group_slug) AS grupo,
--        coalesce(c.entradas, 0) AS "cliques no botão",
--        coalesce(o.enviadas, 0) AS "ofertas enviadas (30 dias)"
-- FROM cliques c
-- FULL OUTER JOIN feeds f ON f.group_slug = c.group_slug
-- LEFT JOIN ofertas o ON o.feed_slug = f.feed_slug
-- ORDER BY 2 DESC, 3 DESC;
