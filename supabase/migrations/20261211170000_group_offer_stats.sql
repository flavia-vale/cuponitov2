-- Volume real de ofertas por grupo (PR D1 do plano de audiência, 11/12/2026).
-- O diretório /grupos-de-promocao passa a mostrar "cerca de N ofertas por dia" pela média de 7 dias
-- do arquivo de ofertas (group_offers) e a ordenar os grupos por esse número, em vez de depender de
-- um texto digitado no painel. Os dados são os mesmos de group_offers, que já é leitura pública.
-- Pode rodar antes ou depois do deploy: sem a view, o diretório sai como hoje.
-- Idempotente: CREATE OR REPLACE VIEW + GRANT repetido não muda nada.

CREATE OR REPLACE VIEW public.group_offer_stats
WITH (security_invoker = true) AS
SELECT feed_slug,
       count(*) FILTER (WHERE sent_at > now() - interval '7 days') AS offers_7d,
       min(sent_at)                                                AS first_sent_at,
       max(sent_at)                                                AS last_sent_at
FROM public.group_offers
GROUP BY feed_slug;

COMMENT ON VIEW public.group_offer_stats IS
  'Por grupo (feed_slug): ofertas dos últimos 7 dias, primeira e última oferta do arquivo. Usada pelo diretório /grupos-de-promocao.';

GRANT SELECT ON public.group_offer_stats TO anon, authenticated;
