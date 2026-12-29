// Entrada na Cloudflare: faz o que a Vercel fazia com middleware.ts, api/ e vercel.json.
import indexnow from '../api/indexnow';
import indexnowDiario, { runDailyIndexNow } from '../api/indexnow-diario';
import llms from '../api/llms';
import sitemap from '../api/sitemap';
import syncLomadee from '../api/sync-lomadee';
import syncRakuten from '../api/sync-rakuten';
import middleware, { config } from '../middleware';
import { setShellSource } from '../prerender/page';
import { JOIN_TRACKING_PATH } from '../src/lib/groupJoinTracking';
import { COUPON_CLICK_PATH } from '../src/lib/couponClickTracking';
import { runApi, type ApiHandler } from './api';
import { cacheKeyUrl, cached } from './cache';
import { canonicalRedirect, matcherToRegExp, SECURITY_HEADERS } from './routing';

interface Env {
  ASSETS: { fetch(request: Request | string): Promise<Response> };
  CF_VERSION_METADATA?: { id: string };
}

interface Context {
  waitUntil(promise: Promise<unknown>): void;
}

const API_ROUTES: Record<string, ApiHandler> = {
  '/sitemap.xml': sitemap,
  '/api/sitemap': sitemap,
  '/llms.txt': llms,
  '/api/llms': llms,
  '/api/indexnow': indexnow,
  '/api/indexnow-diario': indexnowDiario,
  '/api/sync-lomadee': syncLomadee,
  '/api/sync-rakuten': syncRakuten,
};
const CACHED_API = new Set(['/sitemap.xml', '/api/sitemap', '/llms.txt', '/api/llms']);
/** Clique medido: cada um precisa chegar ao banco. */
const NEVER_CACHED = new Set([JOIN_TRACKING_PATH, COUPON_CLICK_PATH]);
const MATCHERS = config.matcher.map(matcherToRegExp);

async function route(request: Request, env: Env, ctx: Context): Promise<Response> {
  const url = new URL(request.url);
  const { pathname } = url;
  const redirect = canonicalRedirect(url);
  if (redirect) return redirect;

  const waitUntil = (promise: Promise<unknown>) => ctx.waitUntil(promise);
  const asset = async (path: string) => (await env.ASSETS.fetch(new URL(path, url).toString())).text();
  const edge = (caches as unknown as { default: Parameters<typeof cached>[0] }).default;
  const version = env.CF_VERSION_METADATA?.id ?? 'local';
  const reading = request.method === 'GET' || request.method === 'HEAD';
  // HEAD vira GET para montar e guardar a mesma resposta; o corpo é cortado no fim.
  const asGet = new Request(request.url, { headers: request.headers });

  const handler = API_ROUTES[pathname];
  if (handler) {
    const run = (req: Request) => runApi(handler, req, { asset, waitUntil });
    if (reading && CACHED_API.has(pathname)) return cached(edge, cacheKeyUrl(request.url, version), waitUntil, () => run(asGet));
    return run(request);
  }
  if (pathname.startsWith('/api/')) return new Response('Não encontrado.', { status: 404 });

  if (MATCHERS.some(matcher => matcher.test(pathname))) {
    const fallback = () => env.ASSETS.fetch(asGet);
    const render = async () => (await middleware(asGet, { waitUntil })) ?? fallback();
    if (NEVER_CACHED.has(pathname)) return (await middleware(request, { waitUntil })) ?? fallback();
    if (reading) return cached(edge, cacheKeyUrl(request.url, version), waitUntil, render);
  }

  return env.ASSETS.fetch(request);
}

export default {
  async fetch(request: Request, env: Env, ctx: Context): Promise<Response> {
    // A casca do SPA sai dos arquivos publicados: o Worker não pode buscar o próprio endereço.
    setShellSource(requestUrl => env.ASSETS.fetch(new URL('/', requestUrl).toString()));
    const routed = await route(request, env, ctx);
    const response = new Response(request.method === 'HEAD' ? null : routed.body, routed);
    for (const [name, value] of Object.entries(SECURITY_HEADERS)) response.headers.set(name, value);
    // Endereço de teste da Cloudflare não pode competir com o domínio na busca.
    if (new URL(request.url).hostname.endsWith('.workers.dev')) response.headers.set('X-Robots-Tag', 'noindex');
    return response;
  },

  async scheduled(_event: unknown, _env: Env, ctx: Context): Promise<void> {
    ctx.waitUntil(runDailyIndexNow().then(result => console.log('indexnow-diario', result.status, JSON.stringify(result.body))));
  },
};
