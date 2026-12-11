-- Botão da loja Mercado Livre: do link curto /sec/ para a vitrine com o ID da Flávia
-- (aprovado em 10/12/2026). O /sec/1Psi79H não mostra de quem é a comissão; a auditoria e o
-- painel de IDs (site_settings.affiliate_ids) só conferem link que mostra o ID. Mesma URL que a
-- 20261209130000 usou para o meli.la antigo. Só troca o link exato; rodar de novo não faz nada.

UPDATE public.stores
SET website_url = 'https://www.mercadolivre.com.br/social/475630078?matt_word=475630078&matt_tool=78189201',
    updated_at = now()
WHERE website_url ~* '^https?://(www\.)?mercadolivre\.com/sec/1Psi79H/?$';

UPDATE public.coupons
SET link = 'https://www.mercadolivre.com.br/social/475630078?matt_word=475630078&matt_tool=78189201',
    updated_at = now()
WHERE link ~* '^https?://(www\.)?mercadolivre\.com/sec/1Psi79H/?$';
