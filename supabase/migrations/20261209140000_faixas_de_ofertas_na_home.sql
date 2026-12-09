-- Faixas de ofertas por assunto na home (pedido da Flávia, 09/12/2026).
--
-- Cada página do grupo com `home_row_title` vira uma faixa na home com 6 ofertas (foto, nome,
-- preço "de → por") do grupo de nicho dela, as mesmas das páginas /ofertas/*. Editável no
-- painel (Grupos do WhatsApp → "Título da faixa na home"); vazio = fora da home.
-- UMA página por grupo de nicho (vários /ofertas/* dividem o mesmo grupo: eletrodomésticos,
-- tech, bebês, salão). A ordem é a `sort_order` da página.
--
-- Sem a coluna, a home continua igual (o código trata coluna ausente como "sem faixas").
-- Idempotente.

ALTER TABLE public.whatsapp_group_pages
  ADD COLUMN IF NOT EXISTS home_row_title TEXT;

COMMENT ON COLUMN public.whatsapp_group_pages.home_row_title IS
  'Título da faixa de ofertas na home. Vazio = a página não tem faixa. Uma página por grupo de nicho.';

UPDATE public.whatsapp_group_pages AS p
SET home_row_title = v.title, updated_at = now()
FROM (VALUES
  ('celulares',          'Principais ofertas de celular hoje'),
  ('iphone',             'Ofertas de iPhone hoje'),
  ('tv',                 'Principais ofertas de TV hoje'),
  ('pc-gamer',           'Principais ofertas de tech e games hoje'),
  ('tenis',              'Principais ofertas de tênis hoje'),
  ('whey',               'Ofertas de whey, creatina e suplementos hoje'),
  ('fraldas',            'Principais ofertas para bebês hoje'),
  ('perfume',            'Principais ofertas de perfume hoje'),
  ('geladeira',          'Principais ofertas de eletrodomésticos hoje'),
  ('maquiagem',          'Principais ofertas de beleza e maquiagem hoje'),
  ('presentes-de-natal', 'Ofertas de presentes de Natal hoje'),
  ('decoracao-de-natal', 'Ofertas de decoração de Natal hoje'),
  ('pneu',               'Principais ofertas para carro e moto hoje'),
  ('racao',              'Principais ofertas para pets hoje')
) AS v(slug, title)
WHERE p.slug = v.slug
  AND p.home_row_title IS NULL;
