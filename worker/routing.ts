// Regras que antes estavam no vercel.json.
const DOMAIN = 'cuponito.com.br';
const WWW = `www.${DOMAIN}`;

export const SECURITY_HEADERS: Record<string, string> = {
  'X-Frame-Options': 'SAMEORIGIN',
  'X-Content-Type-Options': 'nosniff',
  'X-XSS-Protection': '1; mode=block',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
  'Strict-Transport-Security': 'max-age=63072000; includeSubDomains; preload',
};

/** `/blog/:slug` e `/store/:path*` do matcher do middleware. */
export function matcherToRegExp(pattern: string): RegExp {
  const source = pattern
    .replace(/[.]/g, '\\.')
    .replace(/\/:\w+\*/g, '(?:/.*)?')
    .replace(/:\w+/g, '[^/]+');
  return new RegExp(`^${source}/?$`);
}

/** Um endereço só por página: https, com www e sem barra no fim. */
export function canonicalRedirect(url: URL): Response | null {
  const target = new URL(url);
  if (target.hostname === DOMAIN) target.hostname = WWW;
  if (target.hostname === WWW) target.protocol = 'https:';
  if (target.pathname.length > 1 && target.pathname.endsWith('/')) target.pathname = target.pathname.replace(/\/+$/, '') || '/';
  if (target.href === url.href) return null;
  return new Response(null, { status: 308, headers: { Location: target.href } });
}
