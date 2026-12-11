-- Auditoria das tags de afiliado do Cuponito, parte 2: as contas de Integrações (SÓ LEITURA).
-- Parte 1 (o ID dentro de cada link): auditoria-tags-afiliado.sql.

-- Contas de afiliado do painel (Integrações): o ID que cada sincronização usa para montar os links.
-- O token não aparece aqui.
SELECT
  coalesce(p.name, '—')                              AS rede,
  a.name                                             AS conta,
  a.publisher_id,
  a.active                                           AS ativa,
  (SELECT max(l.started_at) FROM public.sync_logs l WHERE l.account_id = a.id) AS ultima_sincronizacao,
  (SELECT l.status FROM public.sync_logs l WHERE l.account_id = a.id ORDER BY l.started_at DESC LIMIT 1) AS ultimo_status
FROM public.affiliate_accounts a
LEFT JOIN public.integration_providers p ON p.id = a.provider_id
ORDER BY rede, conta;

-- O erro da última sincronização de cada conta (o que impede os cupons de atualizar).
SELECT DISTINCT ON (a.id)
  a.name AS conta,
  l.started_at,
  l.status,
  left(l.error_message, 300) AS erro
FROM public.affiliate_accounts a
JOIN public.sync_logs l ON l.account_id = a.id
ORDER BY a.id, l.started_at DESC;
