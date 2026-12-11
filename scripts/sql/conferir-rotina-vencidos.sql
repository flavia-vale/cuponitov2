-- Confere se a rotina que desliga cupom vencido rodou (PR B). Só leitura.
-- A rotina `deactivate-expired-coupons` roda todo dia 06:10 UTC (migration 20261022120000).
-- Esperado: a última linha com status 'succeeded' nas últimas 24-26 h.
-- Sem linhas = nunca rodou (ou pg_cron sem permissão de leitura do histórico).
SELECT d.status, d.start_time, d.end_time, left(d.return_message, 120) AS mensagem
FROM cron.job_run_details d
WHERE d.jobid = (SELECT jobid FROM cron.job WHERE jobname = 'deactivate-expired-coupons')
ORDER BY d.start_time DESC
LIMIT 3;

-- Quantos cupons ainda estão ativos e já vencidos agora (o card do Dashboard mostra o mesmo número).
SELECT count(*) AS ativos_ja_vencidos
FROM public.coupons
WHERE status = true AND expiry IS NOT NULL AND expiry < now();
