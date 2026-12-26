-- Cupom que some da rede de afiliados sai do ar sem precisar de validade inventada.
--
-- Até aqui a sincronização gravava "amanhã" em `expiry` a cada rodada, só para o cupom sumido vencer
-- sozinho. O efeito visível: 131 dos 139 cupons ativos (26/12/2026) diziam vencer no dia seguinte.
-- Agora `expiry` guarda só a data real, e esta rotina desliga o cupom de rede (`awin_promotion_id`
-- preenchido) que nenhuma sincronização viu nas últimas 48 h. O maior intervalo entre sincronizações
-- com sucesso em 45 dias foi 15 h. Se o cupom voltar, a sincronização liga de novo.
-- Cupom cadastrado à mão (sem `awin_promotion_id`) não entra nesta regra.
--
-- Rodar ANTES do deploy. Pode rodar 2×: `cron.schedule` com o mesmo nome substitui o job.

SELECT cron.schedule(
  'deactivate-expired-coupons',
  '10 */6 * * *',
  $$
  UPDATE public.coupons
  SET status = false
  WHERE status = true
    AND (
      (expiry IS NOT NULL AND expiry < now())
      OR (awin_promotion_id IS NOT NULL AND updated_at < now() - interval '48 hours')
    );
  $$
);
