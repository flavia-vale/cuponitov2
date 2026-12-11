// Perfis oficiais da marca (sameAs da Organization no JSON-LD). Os de sempre ficam no código;
// a Flávia acrescenta os novos no painel (SEO & Config → site_settings `social_profiles`).
// Sem imports de propósito: o prerender (Edge) e o React usam esta mesma função.

export const SOCIAL_PROFILES_KEY = 'social_profiles';

/** Só https com host (sem javascript:, http: ou texto solto). */
export function isHttpsUrl(value: unknown): value is string {
  if (typeof value !== 'string') return false;
  try {
    const url = new URL(value.trim());
    return url.protocol === 'https:' && url.hostname.includes('.');
  } catch {
    return false;
  }
}

/** Lê o valor salvo (`{ urls: string[] }`); qualquer outra forma vira lista vazia. */
export function socialProfileUrls(value: unknown): string[] {
  const urls = (value as { urls?: unknown } | null)?.urls;
  return Array.isArray(urls) ? urls.filter(isHttpsUrl).map(url => url.trim()) : [];
}

/** sameAs final: os de sempre primeiro, depois os do painel (só https), sem repetir. */
export function organizationSameAs(settingsUrls: unknown, defaults: readonly string[]): string[] {
  const extra = Array.isArray(settingsUrls) ? settingsUrls.filter(isHttpsUrl).map(url => url.trim()) : [];
  return [...new Set([...defaults, ...extra])];
}
