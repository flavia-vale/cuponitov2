-- Ordem das faixas de ofertas da home (pedido da Flávia, 11/12/2026).
-- Coluna própria: `sort_order` também manda no diretório de grupos e nas listas /ofertas/*.
-- Ordem: iPhone, tech, eletrodomésticos, Natal… e presentes por último. Editável no painel
-- (Grupos do WhatsApp → "Ordem da faixa na home"). Sem a coluna, vale o `sort_order`. Idempotente.

ALTER TABLE public.whatsapp_group_pages
  ADD COLUMN IF NOT EXISTS home_row_order INTEGER NOT NULL DEFAULT 100;

COMMENT ON COLUMN public.whatsapp_group_pages.home_row_order IS
  'Posição da faixa de ofertas na home (menor = mais acima). Só vale com home_row_title preenchido.';

UPDATE public.whatsapp_group_pages AS p
SET home_row_order = v.pos, updated_at = now()
FROM (VALUES
  ('iphone', 1), ('pc-gamer', 2), ('geladeira', 3), ('decoracao-de-natal', 4),
  ('celulares', 5), ('tv', 6), ('tenis', 7), ('whey', 8), ('fraldas', 9),
  ('perfume', 10), ('maquiagem', 11), ('pneu', 12), ('racao', 13),
  ('presentes-de-natal', 99)
) AS v(slug, pos)
WHERE p.slug = v.slug;
