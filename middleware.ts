// Vercel Edge Middleware — entrega HTML real (status 200 + <h1>/<article>/JSON-LD)
// nas rotas com parâmetro do SPA.
//
// Por que existe: as rotas `/blog/:slug`, `/desconto/:slug` e `/categoria/:slug`
// não têm arquivo no build, então o fallback da SPA respondia 404 e o corpo era
// só a casca com o <title> — Google e Bing descartam 404 antes de renderizar
// JavaScript, e os robôs da OpenAI, Anthropic e Perplexity não executam
// JavaScript nenhum. Aqui o conteúdo do Supabase é montado no servidor.
//
// O MESMO HTML vai para todo mundo (navegador, bingbot, OAI-SearchBot,
// PerplexityBot): não é dynamic rendering nem cloaking. O React monta com
// `createRoot().render()`, que substitui o conteúdo de `#root`, então o corpo
// prerenderizado não conflita com a hidratação.

import {
  fetchGroupOffers,
  fetchGroupPage,
  fetchJoinPage,
  fetchGroupSettings,
  recordGroupJoinClick,
  fetchAffiliateIds,
  fetchCouponDestination,
  recordCouponClick,
  fetchArchivedOfferStore,
  recordOfferClick,
  fetchStoreByLegacySlug,
  fetchStoreOffers,
} from './prerender/data';
import { feedStoreForSlug } from './src/lib/storeOffers';
import { applyAffiliateIds } from './src/lib/affiliateIds';
import { HOME_OFFERS_PATH } from './src/lib/homeOfferRows';
import { SITE_URL } from './prerender/html';
import { buildPage, homeOfferRows, movedPermanently, offersForGroupPage, offersForPage, safeDecode, temporarilyUnavailable } from './prerender/page';
import { PAGE_FAILED_HEADER, pageFunctionUrl } from './prerender/pageFunction';
import { isOffersPage, resolveJoinDestination, resolveJoinUrl } from './src/lib/whatsappGroup';
import {
  isLikelyBot,
  JOIN_TRACKING_PATH,
  parseJoinChannel,
  parseJoinTrackingQuery,
  sanitizeToken,
} from './src/lib/groupJoinTracking';
import { COUPON_CLICK_PATH, parseCouponClickQuery, safeAffiliateUrl } from './src/lib/couponClickTracking';
import { parseOfferClickQuery } from './src/lib/offerClickTracking';
import { ACHADINHOS_FEED_PATH, ACHADINHOS_PATH, type GroupOffer } from './src/lib/groupOfferFeed';

export const config = {
  matcher: [
    '/',
    '/cupons',
    '/lojas',
    '/blog',
    '/blog/:slug',
    '/desconto/:slug',
    '/categoria/:slug',
    '/grupo-whatsapp',
    '/grupo-whatsapp/:slug',
    '/ofertas/:slug',
    '/grupos-de-promocao',
    '/quem-somos',
    '/como-funciona',
    '/perguntas-frequentes',
    '/fale-conosco',
    '/termos-de-uso',
    '/entrar',
    '/ir',
    '/achadinhos-hoje',
    '/achadinhos-hoje.json',
    '/ofertas-home.json',
    '/store/:path*',
    '/stores-2/:path*',
  ],
};

interface MiddlewareContext {
  waitUntil?(promise: Promise<unknown>): void;
}

/**
 * /entrar: grava de onde veio o clique no botão do grupo e redireciona para o
 * link do grupo. O destino sai da página do grupo (`g`) ou do link global,
 * nunca da URL; `d=telegram` só escolhe o canal do Telegram cadastrado na página. Supabase fora do ar → link padrão: o botão nunca quebra.
 */
async function handleJoinClick(url: URL, request: Request, context?: MiddlewareContext): Promise<Response> {
  const row = parseJoinTrackingQuery(url.searchParams, request.headers.get('user-agent'), request.headers.get('cookie'));
  const [page, settings] = await Promise.all([
    // Publicada ou não: página despublicada pode guardar só o link do grupo (ex.: festas).
    row.group_slug ? fetchJoinPage(row.group_slug) : Promise.resolve(null),
    fetchGroupSettings(),
  ]);
  const destination = resolveJoinDestination(page ?? null, settings.globalJoinUrl, parseJoinChannel(url.searchParams));

  if (!isLikelyBot(request.headers.get('user-agent'), request.headers.get('accept-language'))) {
    const recording = recordGroupJoinClick(row);
    if (context?.waitUntil) context.waitUntil(recording);
    else await recording;
  }

  return new Response(null, {
    status: 302,
    headers: {
      Location: destination,
      'Cache-Control': 'no-store',
      'X-Robots-Tag': 'noindex, nofollow',
    },
  });
}

/**
 * /ir: grava o clique no cupom (loja, página, botão, fonte) e redireciona para o link de
 * afiliado salvo no cupom. O destino sai do banco pelo id, nunca da URL. Cupom inexistente
 * ou link inválido → /cupons. Supabase fora do ar → /cupons (o clique não se perde para
 * um destino errado).
 */
async function handleCouponClick(url: URL, request: Request, context?: MiddlewareContext): Promise<Response> {
  const parsed = parseCouponClickQuery(url.searchParams, request.headers.get('user-agent'), request.headers.get('cookie'));
  const [coupon, affiliateIds] = await Promise.all([
    parsed.coupon_id ? fetchCouponDestination(parsed.coupon_id) : Promise.resolve(null),
    fetchAffiliateIds(),
  ]);
  // Amazon: a tag da conta no lugar de qualquer outra (como o conversor do wabot).
  const couponLink = safeAffiliateUrl(coupon?.link);
  const destination = couponLink ? applyAffiliateIds(couponLink, affiliateIds) : `${SITE_URL}/cupons`;

  if (coupon && parsed.coupon_id && !isLikelyBot(request.headers.get('user-agent'), request.headers.get('accept-language'))) {
    const recording = recordCouponClick({ ...parsed, coupon_id: parsed.coupon_id, store: coupon.store });
    if (context?.waitUntil) context.waitUntil(recording);
    else await recording;
  }

  return new Response(null, {
    status: 302,
    headers: {
      Location: destination,
      'Cache-Control': 'no-store',
      'X-Robots-Tag': 'noindex, nofollow',
    },
  });
}

/**
 * A oferta do clique saiu mesmo num grupo do Cuponito? Primeiro no arquivo (`group_offers`);
 * a oferta dos últimos ~10 min ainda não foi arquivada, então depois no feed ao vivo do grupo
 * `g` (ou do geral). Devolve a loja; link desconhecido → null (o /ir não redireciona para ele).
 */
async function verifyOfferLink(link: string, groupSlug: string | null): Promise<{ store: string | null } | null> {
  const archived = await fetchArchivedOfferStore(link);
  if (archived) return archived;
  const [{ globalJoinUrl }, page] = await Promise.all([
    fetchGroupSettings(),
    groupSlug ? fetchJoinPage(groupSlug) : Promise.resolve(null),
  ]);
  const live = await fetchGroupOffers(resolveJoinUrl(page ?? null, globalJoinUrl));
  const hit = live.find(offer => offer.link === link);
  return hit ? { store: hit.store } : null;
}

/**
 * /ir?u=<link>: clique em "Ver oferta" numa lista do grupo. Grava loja, grupo, página, botão e
 * fonte e redireciona para o link de afiliado da oferta, só se ela saiu num grupo (sem
 * redirecionamento aberto). Link desconhecido → a página de onde veio (ou os achadinhos).
 */
async function handleOfferClick(url: URL, request: Request, context?: MiddlewareContext): Promise<Response> {
  const parsed = parseOfferClickQuery(url.searchParams, request.headers.get('user-agent'), request.headers.get('cookie'));
  const [verified, affiliateIds] = await Promise.all([
    parsed.link ? verifyOfferLink(parsed.link, parsed.group_slug) : Promise.resolve(null),
    fetchAffiliateIds(),
  ]);
  // O ID da conta no link da oferta (cupom ou produto), como no clique do cupom do site. Falha ao ler os IDs: o link segue como saiu no grupo.
  const destination = verified && parsed.link ? applyAffiliateIds(parsed.link, affiliateIds) : `${SITE_URL}${parsed.page_path ?? ACHADINHOS_PATH}`;

  if (verified && !isLikelyBot(request.headers.get('user-agent'), request.headers.get('accept-language'))) {
    const { link: _link, ...row } = parsed;
    const recording = recordOfferClick({ ...row, store: verified.store?.split('+')[0]?.slice(0, 60) ?? null });
    if (context?.waitUntil) context.waitUntil(recording);
    else await recording;
  }

  return new Response(null, {
    status: 302,
    headers: {
      Location: destination,
      'Cache-Control': 'no-store',
      'X-Robots-Tag': 'noindex, nofollow',
    },
  });
}

function offersJson(items: GroupOffer[]): Response {
  return new Response(JSON.stringify({ items }), {
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600',
      'X-Robots-Tag': 'noindex',
    },
  });
}

/** Mais que isto, a função travou: o middleware monta a página ele mesmo. */
const PAGE_FUNCTION_TIMEOUT_MS = 5000;

/**
 * A página pela função api/pagina.ts, que fica no cache da Vercel (a resposta do middleware não
 * fica: antes, cada visita refazia as leituras do banco). `null` = a função não respondeu o que
 * se espera dela; `failed` = respondeu que o banco está fora, e tentar de novo aqui só demoraria.
 */
async function cachedPage(pathname: string, requestUrl: string): Promise<Response | 'failed' | null> {
  try {
    const response = await fetch(pageFunctionUrl(pathname, requestUrl), {
      redirect: 'manual',
      signal: AbortSignal.timeout(PAGE_FUNCTION_TIMEOUT_MS),
    });
    if (response.headers.get(PAGE_FAILED_HEADER)) return 'failed';
    if (response.headers.get('X-Prerendered') !== 'true') return null;
    const location = response.headers.get('Location');
    if (location) return movedPermanently(location);
    return new Response(response.body, {
      status: response.status,
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
        'Cache-Control': 'public, max-age=0, must-revalidate',
        'X-Prerendered': 'true',
        // HIT/STALE/MISS do cache da Vercel, para conferir de fora se está funcionando.
        'X-Pagina-Cache': response.headers.get('x-vercel-cache') ?? 'sem-cache',
      },
    });
  } catch {
    return null;
  }
}

export default async function middleware(request: Request, context?: MiddlewareContext): Promise<Response | undefined> {
  const url = new URL(request.url);
  const { pathname } = url;

  if (pathname === JOIN_TRACKING_PATH) {
    return handleJoinClick(url, request, context);
  }

  if (pathname === COUPON_CLICK_PATH) {
    // /ir?u=<link> = oferta do grupo; /ir?c=<id> = cupom.
    if (url.searchParams.has('u') && !url.searchParams.has('c')) return handleOfferClick(url, request, context);
    return handleCouponClick(url, request, context);
  }

  // Ofertas do grupo para o React (mesma origem: o feed do Link Inteligente não libera CORS).
  if (pathname === ACHADINHOS_FEED_PATH) {
    // `loja` = ofertas daquela loja em todos os grupos (página /desconto/*).
    if (url.searchParams.has('loja')) {
      return offersJson(await fetchStoreOffers(feedStoreForSlug(url.searchParams.get('loja'))));
    }
    // `g` = página do grupo (nicho): o link dela decide o feed. Nunca uma URL vinda de fora.
    const groupSlug = sanitizeToken(url.searchParams.get('g'));
    const [{ globalJoinUrl }, page] = await Promise.all([
      fetchGroupSettings(),
      groupSlug ? fetchGroupPage(groupSlug) : Promise.resolve(null),
    ]);
    const joinUrl = resolveJoinUrl(page ?? null, globalJoinUrl);
    // Página de ofertas: o mesmo arquivo + feed do HTML do servidor (React e prerender iguais).
    const items = page && isOffersPage(page) ? await offersForPage(page, joinUrl) : page ? await offersForGroupPage(page, joinUrl) : await fetchGroupOffers(joinUrl);
    return offersJson(items);
  }

  // Faixas de ofertas por assunto da home, para o React (mesmas do HTML do servidor).
  if (pathname === HOME_OFFERS_PATH) {
    return new Response(JSON.stringify({ rows: await homeOfferRows() }), {
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600',
        'X-Robots-Tag': 'noindex',
      },
    });
  }

  // 301 das URLs do site antigo (WordPress) — é o que o Bing ainda tem indexado.
  if (/^\/stores-2\/?/.test(pathname)) {
    return movedPermanently(`${SITE_URL}/lojas`);
  }

  const legacyStore = pathname.match(/^\/store\/([^/]+)\/?$/);
  if (legacyStore) {
    const slug = safeDecode(legacyStore[1]);
    if (slug === null) return movedPermanently(`${SITE_URL}/lojas`);
    const store = await fetchStoreByLegacySlug(slug);
    // Falha do Supabase: 301 para /lojas seria cravar o destino errado (o
    // robô e o navegador guardam o 301). 503 manda o robô voltar depois.
    if (store === undefined) return temporarilyUnavailable();
    return movedPermanently(store ? `${SITE_URL}/desconto/${store.slug}` : `${SITE_URL}/lojas`);
  }
  if (/^\/store\/?$/.test(pathname)) {
    return movedPermanently(`${SITE_URL}/lojas`);
  }

  const cached = await cachedPage(pathname, request.url);
  if (cached === 'failed') return undefined;
  return cached ?? buildPage(pathname, request.url);
}
