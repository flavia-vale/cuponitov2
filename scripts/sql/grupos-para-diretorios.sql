-- Planilha para cadastrar os grupos do Cuponito nos diretórios de grupos (plano 3.1, 11/12/2026).
-- Só leitura. Supabase → SQL Editor → Run → "Download CSV".
-- Cada diretório recebe um link próprio do /entrar (o=dir_<diretório>): a aba Captação do grupo
-- mostra quantas entradas vieram de cada um. O destino é resolvido pelo /entrar, nunca pela URL.
-- Sem número inventado: a descrição usa o volume cadastrado na página; vazio = fica de fora.
WITH g AS (
  SELECT slug,
         group_name,
         topics,
         NULLIF(trim(offer_volume), '') AS volume,
         CASE WHEN page_type = 'offers' THEN '/ofertas/' || slug ELSE '/grupo-whatsapp/' || slug END AS pagina,
         sort_order
  FROM public.whatsapp_group_pages
  WHERE is_published
    AND page_type IS DISTINCT FROM 'directory'
    AND group_name IS NOT NULL
    AND join_url IS NOT NULL
)
SELECT g.group_name                                     AS nome,
       g.group_name || ' | Cuponito'                    AS titulo,
       left(
         g.group_name || ', do Cuponito: grupo grátis de WhatsApp com promoções de ' || coalesce(g.topics, 'ofertas')
         || coalesce(', ' || g.volume, '')
         || '. Só os administradores postam, sempre com o link da loja oficial. Sem conversa e sem venda entre membros.',
         500)                                           AS descricao,
       'https://www.cuponito.com.br' || g.pagina       AS pagina_do_grupo,
       d.dir                                            AS diretorio,
       'https://www.cuponito.com.br/entrar?o=dir_' || d.chave || '&g=' || g.slug AS link_para_cadastrar
FROM g
CROSS JOIN (VALUES
  ('gruposdewhatss.com.br', 'gruposdewhatss'),
  ('gruposzapp.com',        'gruposzapp'),
  ('allgrupos.com.br',      'allgrupos'),
  ('encontreigrupos.com.br','encontreigrupos'),
  ('grupodewhatsapp.com',   'grupodewhatsapp'),
  ('gruposwhats.app',       'gruposwhats'),
  ('wgrupos.com',           'wgrupos'),
  ('grupozap.app',          'grupozap')
) AS d(dir, chave)
ORDER BY d.dir, g.sort_order, g.group_name;
