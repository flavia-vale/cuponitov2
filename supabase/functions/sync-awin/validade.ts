// Validade verdadeira do cupom. Módulo puro (sem Deno), testado em tests/validade-do-cupom.test.ts.
// A função da Lomadee (sync-lomadee/handler.ts) é publicada em separado e tem uma CÓPIA: mudou aqui, mude lá.
//
// Até 26/12/2026 a sincronização gravava "amanhã" como validade a cada rodada: 131 dos 139 cupons
// ativos diziam vencer no dia seguinte. Cupom que some da rede agora sai pela rotina do banco
// (`deactivate-expired-coupons`: 48 h sem ser visto), nunca por data inventada.

export interface CouponValidity {
  /** Validade real (ISO) ou null quando a rede não informa. */
  iso: string | null
  /** "31/12/2026" ou '' (a coluna `expiry_text` não aceita nulo). */
  text: string
  expired: boolean
}

function parseDate(value: unknown): Date | null {
  if (typeof value !== 'string' || !value.trim()) return null
  const raw = value.trim()
  // Só o dia, sem hora: vale até o fim dele em Brasília (em UTC viraria a véspera).
  const date = new Date(/^\d{4}-\d{2}-\d{2}$/.test(raw) ? `${raw}T23:59:59-03:00` : raw)
  return Number.isNaN(date.getTime()) ? null : date
}

const TEXT_DEADLINE = /v[aá]lid[oa]s?\s+(?:s[oó]\s+)?at[eé]\s+(?:o\s+)?(?:dia\s+)?(\d{1,2})\/(\d{1,2})(?:\/(\d{4}|\d{2}))?(?![\d/])/i

/** "Válido até 20/09!" no texto → fim desse dia. Sem ano, vale o primeiro 20/09 depois do início; sem início, null. */
function textDeadline(text: string, start: Date | null): Date | null {
  const match = TEXT_DEADLINE.exec(text)
  if (!match) return null
  const day = Number(match[1])
  const month = Number(match[2])
  if (day < 1 || day > 31 || month < 1 || month > 12) return null
  const endOf = (year: number) =>
    new Date(`${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}T23:59:59-03:00`)
  let date: Date
  if (match[3]) date = endOf(match[3].length === 2 ? 2000 + Number(match[3]) : Number(match[3]))
  else if (start) {
    date = endOf(start.getUTCFullYear())
    if (date < start) date = endOf(start.getUTCFullYear() + 1)
  } else return null
  return Number.isNaN(date.getTime()) ? null : date
}

/** A menor entre a data da rede e a escrita no próprio cupom. Nenhuma → sem validade, nunca uma inventada. */
export function couponValidity(
  coupon: { endDate?: unknown; startDate?: unknown; title?: string | null; description?: string | null },
  now: Date = new Date()
): CouponValidity {
  const dates = [
    parseDate(coupon.endDate),
    textDeadline(`${coupon.title ?? ''} ${coupon.description ?? ''}`, parseDate(coupon.startDate)),
  ].filter((date): date is Date => date !== null)
  if (dates.length === 0) return { iso: null, text: '', expired: false }
  const date = dates.reduce((a, b) => (a < b ? a : b))
  return {
    iso: date.toISOString(),
    text: date.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'America/Sao_Paulo' }),
    expired: date < now,
  }
}
