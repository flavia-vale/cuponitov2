export type CouponSeal =
  | { kind: 'verificado'; at: string } // verified_at nos últimos 30 dias
  | { kind: 'visto'; at: string } // last_seen_at
  | { kind: 'atualizado'; at: string } // updated_at
  | { kind: 'nenhum' };

type SealInput = { verified_at?: string | null; last_seen_at?: string | null; updated_at?: string | null };

const VERIFIED_MAX_AGE_MS = 30 * 86_400_000;
const DAY_MONTH = new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: '2-digit', timeZone: 'America/Sao_Paulo' });

function validTime(value: string | null | undefined): number | null {
  if (!value) return null;
  const time = Date.parse(value);
  return Number.isNaN(time) ? null : time;
}

/**
 * Qual selo o cupom pode mostrar, só com o que o banco sabe: validação com sucesso (até 30 dias),
 * depois a última vez que uma fonte mostrou o cupom, depois a última atualização. Sem data válida = nenhum.
 */
export function couponSeal(coupon: SealInput, now: Date = new Date()): CouponSeal {
  const verified = validTime(coupon.verified_at);
  if (verified !== null && now.getTime() - verified <= VERIFIED_MAX_AGE_MS) {
    return { kind: 'verificado', at: coupon.verified_at as string };
  }
  if (validTime(coupon.last_seen_at) !== null) return { kind: 'visto', at: coupon.last_seen_at as string };
  if (validTime(coupon.updated_at) !== null) return { kind: 'atualizado', at: coupon.updated_at as string };
  return { kind: 'nenhum' };
}

/** "Verificado em 11/12", "Visto em 11/12", "Atualizado em 11/12"; sem selo = null (não mostra nada). */
export function couponSealLabel(seal: CouponSeal): string | null {
  if (seal.kind === 'nenhum') return null;
  const word = seal.kind === 'verificado' ? 'Verificado' : seal.kind === 'visto' ? 'Visto' : 'Atualizado';
  return `${word} em ${DAY_MONTH.format(new Date(seal.at))}`;
}

const SEAL_RANK: Record<CouponSeal['kind'], number> = { verificado: 3, visto: 2, atualizado: 1, nenhum: 0 };

/** O melhor selo entre os cupons de uma página (mais forte; empate: o mais recente). Lista vazia = nenhum. */
export function bestCouponSeal(coupons: SealInput[], now: Date = new Date()): CouponSeal {
  let best: CouponSeal = { kind: 'nenhum' };
  for (const coupon of coupons) {
    const seal = couponSeal(coupon, now);
    if (seal.kind === 'nenhum') continue;
    if (best.kind === 'nenhum' || SEAL_RANK[seal.kind] > SEAL_RANK[best.kind]) best = seal;
    else if (seal.kind === best.kind && Date.parse(seal.at) > Date.parse(best.at)) best = seal;
  }
  return best;
}
