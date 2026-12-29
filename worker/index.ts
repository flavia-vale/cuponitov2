// Entrada na Cloudflare. As páginas são arquivos prontos (scripts/gerar-paginas.ts), entregues sem passar
// por aqui. O Worker só atende o que está em `run_worker_first` (wrangler.jsonc) e endereço sem arquivo.
// O plano grátis dá 10 ms de CPU por pedido: não montar página aqui.
import indexnow from '../api/indexnow';
import syncRakuten from '../api/sync-rakuten';
import middleware from '../middleware';
import { fetchRenamedPostSlug } from '../prerender/data';
import { RENAMED_GROUP_PAGES } from '../prerender/renamed';
import { movedPermanently, safeDecode } from '../prerender/responses';
import { SITE_URL } from '../prerender/html';
import { ACHADINHOS_FEED_PATH } from '../src/lib/groupOfferFeed';
import { runApi, type ApiHandler } from './api';
import { feedFile, GENERAL_FEED } from './feedFiles';
import { canonicalRedirect, SECURITY_HEADERS } from './routing';

interface Env {
  ASSETS: { fetch(request: Request | string): Promise<Response> };
}

interface Context {
  waitUntil(promise: Promise<unknown>): void;
}

const API_ROUTES: Record<string, ApiHandler> = {
  '/api/indexnow': indexnow,
  '/api/sync-rakuten': syncRakuten,
};

async function offersFeed(url: URL, env: Env): Promise<Response> {
  const file = feedFile(url.searchParams);
  let response = file ? await env.ASSETS.fetch(new URL(file, url).toString()) : null;
  // Grupo sem página própria usa a lista geral, como antes.
  if (response && !response.ok && url.searchParams.has('g')) response = await env.ASSETS.fetch(new URL(GENERAL_FEED, url).toString());
  return new Response(response?.ok ? response.body : '{"items":[]}', {
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'public, max-age=300', 'X-Robots-Tag': 'noindex' },
  });
}

/** Endereço sem arquivo: 301 se mudou de nome, senão a casca do SPA (404 em página de conteúdo). */
async function missing(url: URL, env: Env): Promise<Response> {
  const renamedGroup = RENAMED_GROUP_PAGES[url.pathname];
  if (renamedGroup) return movedPermanently(`${SITE_URL}${renamedGroup}`);

  const post = url.pathname.match(/^\/blog\/([^/]+)$/);
  const slug = post ? safeDecode(post[1]) : null;
  if (slug) {
    const renamed = await fetchRenamedPostSlug(slug).catch(() => null);
    if (renamed) return movedPermanently(`${SITE_URL}/blog/${renamed}`);
  }

  if (/\.\w+$/.test(url.pathname)) return new Response('Não encontrado.', { status: 404 });
  const shell = await env.ASSETS.fetch(new URL('/_casca', url).toString());
  // Loja, post ou categoria publicada agora aparece na próxima geração; o React mostra o conteúdo até lá.
  const content = /^\/(blog|desconto|categoria|ofertas|grupo-whatsapp)\//.test(url.pathname);
  return new Response(shell.body, {
    status: content ? 404 : 200,
    headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': content ? 'no-store' : 'public, max-age=0, must-revalidate' },
  });
}

async function route(request: Request, env: Env, ctx: Context): Promise<Response> {
  const url = new URL(request.url);
  const redirect = canonicalRedirect(url);
  if (redirect) return redirect;

  const waitUntil = (promise: Promise<unknown>) => ctx.waitUntil(promise);
  const handler = API_ROUTES[url.pathname];
  if (handler) {
    const asset = async (path: string) => (await env.ASSETS.fetch(new URL(path, url).toString())).text();
    return runApi(handler, request, { asset, waitUntil });
  }
  if (url.pathname.startsWith('/api/')) return new Response('Não encontrado.', { status: 404 });
  if (url.pathname === ACHADINHOS_FEED_PATH) return offersFeed(url, env);

  return (await middleware(request, { waitUntil })) ?? missing(url, env);
}

export default {
  async fetch(request: Request, env: Env, ctx: Context): Promise<Response> {
    const routed = await route(request, env, ctx);
    const response = new Response(request.method === 'HEAD' ? null : routed.body, routed);
    for (const [name, value] of Object.entries(SECURITY_HEADERS)) response.headers.set(name, value);
    return response;
  },
};
