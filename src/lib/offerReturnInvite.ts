// Convite do grupo para quem abriu uma oferta e VOLTOU ao site. A oferta abre na hora, sem nada na
// frente; o convite só aparece na volta. Regras puras, testadas em tests/convite-depois-da-oferta.test.ts.

/** Origem no /entrar: é por ela que a aba Captação mede o convite. */
export const OFFER_RETURN_ORIGIN = 'offer_return';
export const OFFER_OPENED_KEY = 'cuponito_oferta_aberta';
export const INVITE_SNOOZE_KEY = 'cuponito_convite_ate';

const DAY = 24 * 60 * 60 * 1000;
export const SNOOZE_AFTER_CLOSE = 7 * DAY;
export const SNOOZE_AFTER_JOIN = 60 * DAY;
/** Menos que isso é troca de aba no meio do clique; mais que isso é outra visita. */
const MIN_AWAY = 2_000;
const MAX_AWAY = 60 * 60 * 1000;

export function shouldShowInvite({ openedAt, snoozeUntil, now }: { openedAt: number | null; snoozeUntil: number | null; now: number }): boolean {
  if (!openedAt) return false;
  if (snoozeUntil && now < snoozeUntil) return false;
  const away = now - openedAt;
  return away >= MIN_AWAY && away <= MAX_AWAY;
}

/** Número guardado no navegador; ausente, inválido ou armazenamento bloqueado → null. */
export function readTime(storage: () => Storage, key: string): number | null {
  try {
    const value = Number(storage().getItem(key));
    return Number.isFinite(value) && value > 0 ? value : null;
  } catch {
    return null;
  }
}

export function writeTime(storage: () => Storage, key: string, value: number | null): void {
  try {
    if (value === null) storage().removeItem(key);
    else storage().setItem(key, String(value));
  } catch {
    // Aba anônima ou navegador restrito: sem memória, o convite só não aparece.
  }
}
