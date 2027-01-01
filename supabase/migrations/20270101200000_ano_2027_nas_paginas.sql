-- Ano 2027 nas páginas (pedido da Flávia, 01/01/2027).
-- Troca o ano onde ele diz "atual": título, descrição e frases do texto. NÃO troca:
--   · data de fato: preço conferido ou medido em 2026, Black Friday de 27/11/2026, "Última atualização 16/05/2026";
--   · endereço (slug): mudar "-2026" da URL perderia o que a página já tem no Google.
-- Cada troca usa a frase inteira, então rodar duas vezes não muda nada.

-- Trocar o ano não é revisão do texto: a data "Atualizado em" não pode subir por isso.
ALTER TABLE public.blog_posts DISABLE TRIGGER update_blog_posts_updated_at;

UPDATE public.blog_posts SET
  title = replace(title, 'vale mais a pena em 2026?', 'vale mais a pena em 2027?'),
  meta_title = replace(meta_title, 'Mercado Livre em 2026', 'Mercado Livre em 2027')
WHERE slug = 'cupom-amazon-vs-mercado-livre-2026';

UPDATE public.blog_posts SET
  meta_title = replace(meta_title, 'qual compensa em 2026?', 'qual compensa em 2027?')
WHERE slug = 'cashback-vs-cupom-qual-compensa';

UPDATE public.blog_posts SET
  title = replace(title, 'no WhatsApp em 2026', 'no WhatsApp em 2027'),
  meta_title = replace(meta_title, '(2026)', '(2027)'),
  meta_description = replace(meta_description, 'Atualizado em setembro de 2026.', 'Preços conferidos em 2026.'),
  content = replace(replace(content,
    'as opções mais equilibradas em 2026 são', 'as opções mais equilibradas em 2027 são'),
    'está prevista para dezembro de 2026', 'está prevista para janeiro de 2027'),
  schema_json = replace(schema_json::text, 'no WhatsApp em 2026', 'no WhatsApp em 2027')::jsonb
WHERE slug = 'melhores-bots-grupos-de-cupons-whatsapp-2026';

UPDATE public.blog_posts SET
  content = replace(replace(content,
    'As duas opções mais claras em 2026', 'As duas opções mais claras em 2027'),
    'no WhatsApp em 2026](/blog/', 'no WhatsApp em 2027](/blog/')
WHERE slug = 'como-espelhar-mensagens-grupo-de-cupons-whatsapp';

UPDATE public.blog_posts SET
  content = replace(replace(content,
    '## Para a Black Friday 2026', '## Para a Black Friday 2027'),
    'A Black Friday 2026 foi em **27 de novembro**.', 'A Black Friday 2027 será em **26 de novembro**.')
WHERE slug = 'como-escolher-grupo-de-ofertas-whatsapp';

-- Rascunho (fora do ar). Em 2027 o segundo domingo de maio é dia 9. As pesquisas de 2026 continuam de 2026.
UPDATE public.blog_posts SET
  title = replace(title, 'Dia das Mães 2026', 'Dia das Mães 2027'),
  excerpt = replace(excerpt, 'Dia das Mães 2026', 'Dia das Mães 2027'),
  meta_title = replace(meta_title, 'Dia das Mães 2026', 'Dia das Mães 2027'),
  meta_description = replace(meta_description, 'Dia das Mães 2026', 'Dia das Mães 2027'),
  content = replace(replace(content,
    'O Dia das Mães de 2026 cai no dia 10 de maio', 'O Dia das Mães de 2027 cai no dia 9 de maio'),
    'mais querem ganhar em 2026?', 'mais querem ganhar em 2027?')
WHERE slug = 'presentes-dia-das-maes-comprar-com-desconto';

ALTER TABLE public.blog_posts ENABLE TRIGGER update_blog_posts_updated_at;

-- Os 4 links fixos da home (Ofertas Relâmpago, Cupons diários, Ofertas do dia, Ofertas no link) abrem páginas
-- permanentes das lojas e mostravam "Válido até 31/12/2026", já vencido.
UPDATE public.coupons SET expiry_text = '31/12/2027'
WHERE expiry_text = '31/12/2026' AND expiry IS NULL AND id IN (
  'fa8a5259-f27d-4297-91e6-ef70c0fa8c6e',
  '48bd6bde-2f2e-403f-8d60-d5d44cac5829',
  'e5f91a90-77ca-476f-bf39-3847b4f00048',
  '38ca1c31-bdad-4552-bbeb-f143b9508eed'
);
