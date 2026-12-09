-- Tag da Amazon atual da Flávia, a mesma do Espelha Grupos (conta flavia.vale@usp.br no wabot:
-- docs/rca/lojas-conversao.md registra `fafaciane-20`). O clique em cupom (/ir) e o botão
-- "Ir para a loja" trocam por ela a tag que veio no link (ex.: a antiga `cuponito03-20`),
-- como o conversor do wabot faz (src/lib/affiliateTags.ts).
-- Só cria se ainda não existir: se a tag já foi salva no painel (SEO & Config → Tags de
-- afiliado), fica a do painel. Para trocar depois, é no painel, sem migration.
INSERT INTO public.site_settings (key, value)
VALUES ('affiliate_tags', jsonb_build_object('amazon', 'fafaciane-20'))
ON CONFLICT (key) DO NOTHING;
