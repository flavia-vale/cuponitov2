// O que precisa responder na hora (chamado por worker/index.ts): cliques medidos e endereços do site
// antigo. As páginas são arquivos gerados antes (scripts/gerar-paginas.ts).

import {
  fetchGroupOffers,
  fetchJoinPage,
  fetchGroupSettings,
  recordGroupJoinClick,
  fetchAffiliateIds,
  fetchCouponDestination,
  recordCouponClick,
  fetchArchivedOfferStore,
  recordOfferClick,
  fetchStoreByLegacySlug,
} from './prerender/data';
import { applyAffiliateIds } from './src/lib/affiliateIds';
import { SITE_URL } from './prerender/html';
import { movedPermanently, safeDecode, temporarilyUnavailable } from './prerender/responses';
import { resolveJoinDestination, resolveJoinUrl } from './src/lib/whatsappGroup';
import {
  isLikelyBot,
  JOIN_TRACKING_PATH,
  parseJoinChannel,
  parseJoinTrackingQuery,
} from './src/lib/groupJoinTracking';
import { COUPON_CLICK_PATH, parseCouponClickQuery, safeAffiliateUrl } from './src/lib/couponClickTracking';
import { parseOfferClickQuery } from './src/lib/offerClickTracking';
import { ACHADINHOS_PATH } from './src/lib/groupOfferFeed';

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

  return undefined;
}
