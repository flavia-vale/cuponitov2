-- "Netshoes WL" → "Netshoes" (aprovado pela Flávia em 10/12/2026; auditoria de SEO de 23/11).
-- "WL" é sufixo interno da Awin e saía no título: "Cupom de Desconto Netshoes WL".
-- O slug (a URL) não muda. Os cupons guardam o nome em texto (coupons.store), então eles mudam junto.
-- As funções sync-awin e awin-integrations passam a usar o nome do painel, para a Awin não trazer o
-- "WL" de volta na próxima sincronização (o deploy das funções roda sozinho no merge para a main).
-- Se já existir outra loja chamada "Netshoes", nada é renomeado: aí é juntar as duas no painel.

UPDATE public.coupons
SET store = 'Netshoes', updated_at = now()
WHERE store = 'Netshoes WL'
  AND NOT EXISTS (SELECT 1 FROM public.stores WHERE name = 'Netshoes');

UPDATE public.stores
SET name = 'Netshoes',
    description = replace(description, 'Netshoes WL', 'Netshoes'),
    meta_description = replace(meta_description, 'Netshoes WL', 'Netshoes'),
    updated_at = now()
WHERE name = 'Netshoes WL'
  AND NOT EXISTS (SELECT 1 FROM public.stores WHERE name = 'Netshoes');
