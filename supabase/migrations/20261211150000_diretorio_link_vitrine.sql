-- /grupos-de-promocao: link para a vitrine do Espelha Grupos (desenho A, aprovado pela Flávia em 11/12/2026;
-- docs/plano-tecnico-diretorio-nichos-vitrine-2026-12-11.md, seção 3.3).
-- O diretório lista só os grupos do Cuponito. Quem procura mais grupos de achadinhos vai à vitrine, onde
-- os grupos de outros afiliados são aprovados um a um. O clique não passa pelo /entrar: não é grupo do Cuponito.
-- Entra antes de "Grupo ou canal?". Só muda se o link ainda não estiver no texto; rodar de novo não faz nada.

UPDATE public.whatsapp_group_pages
SET content = replace(content,
      E'\n## Grupo ou canal? WhatsApp ou Telegram?',
      E'\n## Grupos de outros afiliados\n\n'
      || 'Esta página lista só os grupos do Cuponito. Grupos de achadinhos de outros afiliados estão na '
      || '[vitrine do Espelha Grupos](https://espelhagrupos.com.br/grupos-de-achadinhos): cada grupo é aprovado '
      || 'um a um, e quem administra é o próprio afiliado, não o Cuponito.'
      || E'\n\n## Grupo ou canal? WhatsApp ou Telegram?'),
    updated_at = now()
WHERE slug = 'grupos-de-promocao'
  AND content LIKE E'%\n## Grupo ou canal? WhatsApp ou Telegram?%'
  AND content NOT LIKE '%espelhagrupos.com.br/grupos-de-achadinhos%';
