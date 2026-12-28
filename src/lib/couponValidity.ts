// Cupom vencido não aparece no site. Módulo puro: o React (supabase-js) e o
// prerender do Edge (REST) aplicam o MESMO filtro, para o HTML do servidor e a
// página montada não divergirem.
//
// Em 22/10/2026, 16.419 dos 16.626 cupons tinham `status = true` com `expiry`
// no passado: a rotina diária que desativa vencidos estava desligada desde
// maio. O filtro na leitura não depende dela rodar.

/** Filtro PostgREST para `.or()`: sem validade ou validade de agora em diante. */
export function notExpiredFilter(now: Date = new Date()): string {
  return `expiry.is.null,expiry.gte.${now.toISOString()}`;
}

/** Código que começou há mais tempo que isto já não é "cupom de hoje". */
export const STALE_COUPON_DAYS = 120;
const FRESH_ENOUGH = 3;

/**
 * Cupom velho não abre a página da loja. A Awin mantém no ar código com validade de 2 anos: em 28/12/2026
 * a KaBuM abria com 5 códigos de setembro de 2025 ("Só hoje!"), na frente dos 13 da semana.
 * Com cupons novos o bastante, os velhos saem; sem, vão para o fim (a loja não fica vazia).
 */
export function currentCoupons<T extends { start_date?: string | null }>(coupons: T[], now: Date = new Date()): T[] {
  const limit = now.getTime() - STALE_COUPON_DAYS * 86_400_000;
  const isStale = (coupon: T) => Boolean(coupon.start_date) && Date.parse(coupon.start_date!) < limit;
  const fresh = coupons.filter(coupon => !isStale(coupon));
  return fresh.length >= FRESH_ENOUGH ? fresh : [...fresh, ...coupons.filter(isStale)];
}
