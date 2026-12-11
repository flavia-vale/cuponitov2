-- Selo verdadeiro por cupom (PR E do plano de audiência, 11/12/2026).
-- Hoje o cartão diz "verificado hoje" para todo cupom, sem nenhuma checagem por trás.
-- Passa a valer o que o banco sabe de verdade:
--   verified_at = último evento de validação com sucesso (coupon_validation_events.success = true)
--   last_seen_at = última vez que uma fonte mostrou o cupom (coupon_evidence.observed_at)
-- Idempotente: rodar 2× não muda nada na 2ª vez. Sem índice (ninguém filtra por essas colunas).

ALTER TABLE public.coupons
  ADD COLUMN IF NOT EXISTS verified_at timestamptz,
  ADD COLUMN IF NOT EXISTS last_seen_at timestamptz;

COMMENT ON COLUMN public.coupons.verified_at IS 'Última validação com sucesso (coupon_validation_events). Alimenta o selo "Verificado em".';
COMMENT ON COLUMN public.coupons.last_seen_at IS 'Última vez que uma fonte mostrou o cupom (coupon_evidence.observed_at). Alimenta o selo "Visto em".';

CREATE OR REPLACE FUNCTION public.coupon_mark_verified()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  IF NEW.success IS TRUE AND NEW.coupon_id IS NOT NULL THEN
    UPDATE public.coupons
    SET verified_at = greatest(coalesce(verified_at, 'epoch'::timestamptz), NEW.created_at)
    WHERE id = NEW.coupon_id
      AND (verified_at IS NULL OR verified_at < NEW.created_at);
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS coupon_validation_events_mark_verified ON public.coupon_validation_events;
CREATE TRIGGER coupon_validation_events_mark_verified
  AFTER INSERT ON public.coupon_validation_events
  FOR EACH ROW EXECUTE FUNCTION public.coupon_mark_verified();

CREATE OR REPLACE FUNCTION public.coupon_mark_seen()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  IF NEW.coupon_id IS NOT NULL THEN
    UPDATE public.coupons
    SET last_seen_at = greatest(coalesce(last_seen_at, 'epoch'::timestamptz), NEW.observed_at)
    WHERE id = NEW.coupon_id
      AND (last_seen_at IS NULL OR last_seen_at < NEW.observed_at);
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS coupon_evidence_mark_seen ON public.coupon_evidence;
CREATE TRIGGER coupon_evidence_mark_seen
  AFTER INSERT OR UPDATE OF observed_at ON public.coupon_evidence
  FOR EACH ROW EXECUTE FUNCTION public.coupon_mark_seen();

-- Preenchimento inicial a partir do histórico (só avança a data, nunca recua: 2ª rodada = 0 linhas).
UPDATE public.coupons c
SET verified_at = v.last_ok
FROM (
  SELECT coupon_id, max(created_at) AS last_ok
  FROM public.coupon_validation_events
  WHERE success IS TRUE AND coupon_id IS NOT NULL
  GROUP BY coupon_id
) v
WHERE c.id = v.coupon_id
  AND (c.verified_at IS NULL OR c.verified_at < v.last_ok);

UPDATE public.coupons c
SET last_seen_at = e.last_obs
FROM (
  SELECT coupon_id, max(observed_at) AS last_obs
  FROM public.coupon_evidence
  WHERE coupon_id IS NOT NULL
  GROUP BY coupon_id
) e
WHERE c.id = e.coupon_id
  AND (c.last_seen_at IS NULL OR c.last_seen_at < e.last_obs);
