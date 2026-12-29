// Monta a resposta HTML de uma página pública (conteúdo do Supabase dentro da casca do SPA).
// Usado pelo middleware.ts; o worker/index.ts guarda a resposta no cache da Cloudflare.

import {
  fetchAuthor,
  fetchAuthorByName,
  fetchCategories,
  fetchCategory,
  fetchCategoryCoupons,
  fetchDirectoryGroups,
  fetchLatestGroupOffers,
  fetchDirectoryPage,
  fetchFeaturedPosts,
  fetchRecentPosts,
  fetchFeaturedStores,
  fetchLiveCategories,
  fetchLiveStores,
  fetchArchivedOffers,
  fetchGroupOffers,
  fetchHomeRowPages,
  type HomeRowPage,
  fetchGroupPage,
  fetchJoinPage,
  fetchGroupPages,
  fetchGroupSettings,
  fetchHomeSeo,
  fetchPost,
  fetchStore,
  fetchPublishedPosts,
  fetchRenamedPostSlug,
  fetchGroupOfferStats,
  fetchSocialProfiles,
  fetchStoreCoupons,
  fetchStoreOffers,
  fetchTopCoupons,
  readFailures,
} from './data';
import { HOME_ROW_MIN, pickRowOffers, type HomeOfferRow } from '../src/lib/homeOfferRows';
import { injectIntoShell, setSocialProfiles, SITE_URL } from './html';
import {
  buildDirectorySections,
  DIRECTORY_PATH,
  GROUP_HUB_SLUG,
  groupInfoForPage,
  groupPageForNiche,
  groupPageForStore,
  groupPagePath,
  isDirectoryPage,
  isOffersPage,
  nicheGroupSlug,
  pagePath,
  resolveJoinUrl,
  safeTelegramUrl,
  type WhatsappGroupPageData,
} from '../src/lib/whatsappGroup';
import { buildJoinTrackingHref } from '../src/lib/groupJoinTracking';
import {
  ACHADINHOS_PATH,
  filterOffersByTerms,
  latestOffersByGroup,
  offerStatsByGroup,
  mergeOffers,
  offerFeedSlug,
  parseOfferTerms,
  recentOffers,
  type GroupOffer,
} from '../src/lib/groupOfferFeed';
import { rankPageOffers } from '../src/lib/offerRanking';
import { FLAVIA_VALE_NAME } from '../src/lib/authors';
import { feedStoreForSlug } from '../src/lib/storeOffers';
import { neighborStores, primaryStoreSlug } from '../src/lib/liveStores';
import {
  renderAboutPage,
  renderAchadinhosPage,
  renderBlogListPage,
  renderBlogPost,
  renderCategoryPage,
  renderCouponsPage,
  renderDirectoryPage,
  renderGroupPage,
  renderHomePage,
  renderInstitutionalPage,
  renderOffersPage,
  renderStorePage,
  renderStoresPage,
  type InstitutionalPage,
  type RenderedPage,
} from './render';

const SHELL_HEADERS = {
  'Content-Type': 'text/html; charset=utf-8',
  // 5 min no cache do data center (worker/cache.ts); depois disso, até 24 h, entrega a guardada e refaz por trás.
  'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=86400',
  'X-Prerendered': 'true',
};

let cachedShell: string | null = null;

let shellSource = (requestUrl: string): Promise<Response> => fetch(new URL('/index.html', requestUrl).toString());

export function setShellSource(source: typeof shellSource): void {
  shellSource = source;
}

/** Casca do SPA (com os caminhos dos assets do build). */
async function loadShell(requestUrl: string): Promise<string | null> {
  if (cachedShell) return cachedShell;
  try {
    const response = await shellSource(requestUrl);
    if (!response.ok) return null;
    const html = await response.text();
    if (!html.includes('<div id="root">')) return null;
    cachedShell = html;
    return html;
  } catch {
    return null;
  }
}

function respond(shell: string, page: RenderedPage, status = 200): Response {
  return new Response(injectIntoShell(shell, page.head, page.body), {
    status,
    headers: SHELL_HEADERS,
  });
}

export function movedPermanently(location: string): Response {
  return new Response(null, {
    status: 301,
    headers: { Location: location, 'Cache-Control': 'public, max-age=86400' },
  });
}

export function temporarilyUnavailable(): Response {
  return new Response('Serviço temporariamente indisponível.', {
    status: 503,
    headers: { 'Retry-After': '120', 'Cache-Control': 'no-store' },
  });
}

/** `decodeURIComponent` lança em `%` malformado — e erro no middleware vira 500. */
export function safeDecode(segment: string): string | null {
  try {
    return decodeURIComponent(segment);
  } catch {
    return null;
  }
}

/**
 * Páginas de nicho de 22/10 (escritas sem dados de busca) renomeadas em 23/10
 * pela migration 20261023150000. Só vale quando a página antiga não existe mais:
 * antes da migration rodar, o endereço antigo continua respondendo normalmente.
 */
const RENAMED_GROUP_PAGES: Record<string, string> = {
  '/grupo-whatsapp/tecnologia': '/grupo-whatsapp/celular',
  '/grupo-whatsapp/bebes': '/ofertas/fraldas',
  '/grupo-whatsapp/salao-de-beleza': '/grupo-whatsapp/manicure',
  '/grupo-whatsapp/festas': '/blog/decoracao-de-ano-novo-simples-e-barata',
};

async function findRenamedPost(pathname: string): Promise<string | null> {
  const blogMatch = pathname.match(/^\/blog\/([^/]+)\/?$/);
  if (!blogMatch) return null;
  const slug = safeDecode(blogMatch[1]);
  return slug ? fetchRenamedPostSlug(slug) : null;
}

const INSTITUTIONAL_ROUTES: Record<string, InstitutionalPage> = {
  '/como-funciona': 'howItWorks',
  '/perguntas-frequentes': 'faq',
  '/fale-conosco': 'contact',
  '/termos-de-uso': 'terms',
};

/** Lidas do arquivo antes de ordenar: com 40, os acessórios das últimas horas tiravam o produto principal. */
const OFFER_CANDIDATES = 160;

/**
 * Ofertas de uma página de ofertas: feed ao vivo (40 mais recentes do grupo) + arquivo dos
 * últimos 30 dias (`group_offers`), filtrados pelos termos da página. Grupo grande (~200 por dia)
 * deixa de esvaziar a página de produto que não saiu nas últimas horas. Ordem: `rankPageOffers`.
 */
export async function offersForPage(page: WhatsappGroupPageData, joinUrl: string): Promise<GroupOffer[]> {
  const terms = parseOfferTerms(page.offer_terms);
  const [live, archived] = await Promise.all([
    fetchGroupOffers(joinUrl),
    fetchArchivedOffers(offerFeedSlug(joinUrl), terms, OFFER_CANDIDATES),
  ]);
  const candidates = mergeOffers(recentOffers(filterOffersByTerms(live, terms)), archived, OFFER_CANDIDATES);
  return rankPageOffers(candidates, { pageSlug: page.slug, offerTerms: page.offer_terms });
}

/** Página de grupo: com grupo próprio, a mesma ordem das páginas de oferta; a do grupo geral segue o feed. */
export async function offersForGroupPage(page: WhatsappGroupPageData, joinUrl: string): Promise<GroupOffer[]> {
  return page.join_url ? offersForPage(page, joinUrl) : fetchGroupOffers(joinUrl);
}

/** Prazo de cada faixa e do conjunto: a home e o JSON saem sem elas antes de esperar um grupo lento. */
const HOME_ROW_BUDGET_MS = 3500;
const HOME_ROWS_BUDGET_MS = 4500;

async function buildHomeRow(page: HomeRowPage, globalJoinUrl: string | null): Promise<HomeOfferRow | null> {
  const asPage = page as unknown as WhatsappGroupPageData;
  const joinUrl = resolveJoinUrl(asPage, globalJoinUrl);
  const [live, archived] = await Promise.all([fetchGroupOffers(joinUrl), fetchArchivedOffers(offerFeedSlug(joinUrl), [])]);
  const offers = pickRowOffers(live, archived);
  if (offers.length < HOME_ROW_MIN) return null;
  return { slug: page.slug, title: page.home_row_title.trim(), href: pagePath(asPage), offers };
}

/**
 * Faixas de ofertas por assunto da home: para cada página com `home_row_title`, as ofertas do
 * grupo de nicho dela (feed ao vivo + arquivo de 30 dias, sem filtro de termos) que têm foto e
 * preço de produto. Faixa com poucas ofertas some. Falha ou demora de um grupo só derruba a faixa dele.
 */
export async function homeOfferRows(): Promise<HomeOfferRow[]> {
  const build = async (): Promise<HomeOfferRow[]> => {
    const [pages, { globalJoinUrl }] = await Promise.all([fetchHomeRowPages(), fetchGroupSettings()]);
    const rows = await Promise.all(
      pages.map(page =>
        Promise.race([
          buildHomeRow(page, globalJoinUrl).catch(() => null),
          new Promise<null>(resolve => setTimeout(() => resolve(null), HOME_ROW_BUDGET_MS)),
        ])
      )
    );
    return rows.filter((row): row is HomeOfferRow => row !== null);
  };
  const timeout = new Promise<HomeOfferRow[]>(resolve => setTimeout(() => resolve([]), HOME_ROWS_BUDGET_MS));
  return Promise.race([build().catch(() => [] as HomeOfferRow[]), timeout]);
}

async function renderRoute(pathname: string): Promise<RenderedPage | null> {
  if (pathname === ACHADINHOS_PATH) {
    const [groupSettings, stores, posts] = await Promise.all([
      fetchGroupSettings(),
      fetchFeaturedStores(6),
      fetchFeaturedPosts(3),
    ]);
    const offers = await fetchGroupOffers(resolveJoinUrl(null, groupSettings.globalJoinUrl));
    return renderAchadinhosPage(
      {
        offers,
        info: groupSettings.info,
        joinUrl: buildJoinTrackingHref({ origin: 'html_achadinhos', pagePath: ACHADINHOS_PATH }),
      },
      { stores, posts }
    );
  }

  const blogMatch = pathname.match(/^\/blog\/([^/]+)\/?$/);
  if (blogMatch) {
    const slug = decodeURIComponent(blogMatch[1]);
    const [post, stores, posts, allPosts] = await Promise.all([
      fetchPost(slug),
      fetchFeaturedStores(3),
      fetchFeaturedPosts(4),
      fetchRecentPosts(50),
    ]);
    if (!post) return null;
    const groupSlug = post.group_slug?.trim() || null;
    const [author, joinPage, publishedPage, groupSettings] = await Promise.all([
      fetchAuthor(post.author_id),
      groupSlug ? fetchJoinPage(groupSlug) : Promise.resolve(null),
      groupSlug ? fetchGroupPage(groupSlug) : Promise.resolve(null),
      fetchGroupSettings(),
    ]);
    // Botão no fim de todo post, como no React: o grupo do post ou, sem ele, o grupo geral.
    const groupCta = {
      page: joinPage,
      joinUrl: buildJoinTrackingHref({ origin: 'html_blog_post', groupSlug: joinPage?.slug, pagePath: `/blog/${post.slug}` }),
      info: groupInfoForPage(groupSettings.info, joinPage),
      learnMoreUrl: publishedPage ? pagePath(publishedPage) : groupPagePath(GROUP_HUB_SLUG),
    };
    return renderBlogPost(post, author, { stores, posts }, groupCta, allPosts);
  }

  const storeMatch = pathname.match(/^\/desconto\/([^/]+)\/?$/);
  if (storeMatch) {
    const slug = decodeURIComponent(storeMatch[1]);
    const store = await fetchStore(slug);
    if (!store) return null;
    const [coupons, stores, posts, groupPages, groupSettings, categories, offers] = await Promise.all([
      fetchStoreCoupons(store),
      fetchLiveStores(),
      fetchFeaturedPosts(3),
      fetchGroupPages(),
      fetchGroupSettings(),
      fetchCategories(),
      fetchStoreOffers(feedStoreForSlug(store.slug)),
    ]);
    const groupPage = groupPageForStore(groupPages, store.slug, nicheGroupSlug(coupons, categories));
    // Loja repetida (UUID no slug): o canonical vai para a principal, se ela existir.
    const mainSlug = primaryStoreSlug(store.slug);
    const canonicalSlug = mainSlug !== store.slug && (await fetchStore(mainSlug)) ? mainSlug : undefined;
    return renderStorePage(store, coupons, { stores, posts }, {
      page: groupPage,
      // O botão passa pelo /entrar (mede a página); o destino é resolvido lá, com a mesma regra.
      joinUrl: buildJoinTrackingHref({ origin: 'html_store', groupSlug: groupPage?.slug, pagePath: `/desconto/${store.slug}` }),
      info: groupInfoForPage(groupSettings.info, groupPage),
    }, canonicalSlug, offers, neighborStores(stores, store.slug));
  }

  if (pathname === DIRECTORY_PATH || pathname === `${DIRECTORY_PATH}/`) {
    const page = await fetchDirectoryPage();
    if (page === undefined) throw new Error('whatsapp_group_pages indisponível');
    if (!page) return null;
    const [groupSettings, groupRows, stores, posts, author, latestRows, statsRows] = await Promise.all([
      fetchGroupSettings(),
      fetchDirectoryGroups(),
      fetchFeaturedStores(6),
      fetchFeaturedPosts(3),
      fetchAuthorByName(FLAVIA_VALE_NAME),
      fetchLatestGroupOffers(),
      fetchGroupOfferStats(),
    ]);
    const latestOffers = latestOffersByGroup(groupRows, groupSettings.globalJoinUrl, latestRows);
    const stats = offerStatsByGroup(groupRows, groupSettings.globalJoinUrl, statsRows);
    const sections = buildDirectorySections(groupRows, groupSettings.info);
    const joinLinks = Object.fromEntries(
      sections.flatMap(section =>
        section.groups.map(group => [
          group.slug,
          {
            join: buildJoinTrackingHref({ origin: 'html_directory', groupSlug: group.slug, pagePath: DIRECTORY_PATH }),
            telegram: group.hasTelegram
              ? buildJoinTrackingHref({ origin: 'html_directory', groupSlug: group.slug, pagePath: DIRECTORY_PATH, channel: 'telegram' })
              : null,
          },
        ])
      )
    );
    return renderDirectoryPage(page, { sections, joinLinks, author, latestOffers, stats }, { stores, posts });
  }

  const groupMatch = pathname.match(/^\/grupo-whatsapp(?:\/([^/]+))?\/?$/);
  if (groupMatch) {
    const slug = groupMatch[1] ? safeDecode(groupMatch[1]) : GROUP_HUB_SLUG;
    // /grupo-whatsapp/principal duplicaria /grupo-whatsapp: só existe sem sufixo.
    if (!slug || (groupMatch[1] && slug === GROUP_HUB_SLUG)) return null;
    const page = await fetchGroupPage(slug);
    // Supabase fora: lança para o middleware devolver a SPA em vez de um 404 falso.
    if (page === undefined) throw new Error('whatsapp_group_pages indisponível');
    // Página de ofertas só existe em /ofertas/<slug> e o diretório em /grupos-de-promocao: aqui seria duplicado.
    if (!page || isOffersPage(page) || isDirectoryPage(page)) return null;
    const [groupSettings, siblings, stores, posts, author] = await Promise.all([
      fetchGroupSettings(),
      fetchGroupPages(),
      fetchFeaturedStores(6),
      fetchFeaturedPosts(3),
      fetchAuthorByName(FLAVIA_VALE_NAME),
    ]);
    // Página de nicho mostra as ofertas do grupo dela (o link dela decide o feed).
    const offers = await offersForGroupPage(page, resolveJoinUrl(page, groupSettings.globalJoinUrl));
    return renderGroupPage(
      page,
      {
        info: groupInfoForPage(groupSettings.info, page),
        joinUrl: buildJoinTrackingHref({ origin: 'html_group_page', groupSlug: page.slug, pagePath: groupPagePath(page.slug) }),
        telegramJoinUrl: safeTelegramUrl(page.telegram_url)
          ? buildJoinTrackingHref({ origin: 'html_group_page', groupSlug: page.slug, pagePath: groupPagePath(page.slug), channel: 'telegram' })
          : null,
        siblings,
        author,
        offers,
      },
      { stores, posts }
    );
  }

  const offersMatch = pathname.match(/^\/ofertas\/([^/]+)\/?$/);
  if (offersMatch) {
    const slug = safeDecode(offersMatch[1]);
    if (!slug) return null;
    const page = await fetchGroupPage(slug);
    // Supabase fora: lança para o middleware devolver a SPA em vez de um 404 falso.
    if (page === undefined) throw new Error('whatsapp_group_pages indisponível');
    if (!page || !isOffersPage(page)) return null;
    const [groupSettings, siblings, stores, posts, author] = await Promise.all([
      fetchGroupSettings(),
      fetchGroupPages(),
      fetchFeaturedStores(6),
      fetchFeaturedPosts(3),
      fetchAuthorByName(FLAVIA_VALE_NAME),
    ]);
    const offers = await offersForPage(page, resolveJoinUrl(page, groupSettings.globalJoinUrl));
    return renderOffersPage(
      page,
      {
        info: groupInfoForPage(groupSettings.info, page),
        joinUrl: buildJoinTrackingHref({ origin: 'html_offers_page', groupSlug: page.slug, pagePath: pagePath(page) }),
        telegramJoinUrl: safeTelegramUrl(page.telegram_url)
          ? buildJoinTrackingHref({ origin: 'html_offers_page', groupSlug: page.slug, pagePath: pagePath(page), channel: 'telegram' })
          : null,
        siblings,
        author,
        offers,
      },
      { stores, posts }
    );
  }

  const categoryMatch = pathname.match(/^\/categoria\/([^/]+)\/?$/);
  if (categoryMatch) {
    const slug = decodeURIComponent(categoryMatch[1]);
    const category = await fetchCategory(slug);
    if (!category) return null;
    const [coupons, stores, posts, groupPages, groupSettings] = await Promise.all([
      fetchCategoryCoupons(category.name),
      fetchFeaturedStores(3),
      fetchFeaturedPosts(3),
      fetchGroupPages(),
      fetchGroupSettings(),
    ]);
    const groupPage = groupPageForNiche(groupPages, category.group_slug);
    return renderCategoryPage(category, coupons, { stores, posts }, {
      page: groupPage,
      joinUrl: buildJoinTrackingHref({ origin: 'html_category', groupSlug: groupPage?.slug, pagePath: `/categoria/${category.slug}` }),
      info: groupInfoForPage(groupSettings.info, groupPage),
    });
  }

  if (/^\/$/.test(pathname)) {
    const [coupons, stores, categories, posts, seo, groupPages, offerRows] = await Promise.all([
      fetchTopCoupons(20),
      fetchFeaturedStores(12),
      fetchLiveCategories(),
      fetchPublishedPosts(5),
      fetchHomeSeo(),
      fetchGroupPages(),
      homeOfferRows(),
    ]);
    return renderHomePage({ coupons, stores, categories, posts, seo, groupPages, offerRows });
  }

  if (/^\/cupons\/?$/.test(pathname)) {
    const [coupons, categories, stores, posts] = await Promise.all([
      fetchTopCoupons(60),
      fetchLiveCategories(),
      fetchFeaturedStores(6),
      fetchFeaturedPosts(3),
    ]);
    return renderCouponsPage(coupons, categories, { stores, posts });
  }

  if (/^\/lojas\/?$/.test(pathname)) {
    const [stores, posts] = await Promise.all([fetchLiveStores(), fetchFeaturedPosts(3)]);
    return renderStoresPage(stores, { stores: [], posts });
  }

  if (/^\/blog\/?$/.test(pathname)) {
    const [posts, stores] = await Promise.all([fetchPublishedPosts(), fetchFeaturedStores(3)]);
    return renderBlogListPage(posts, { stores, posts: [] });
  }

  if (/^\/quem-somos\/?$/.test(pathname)) {
    const [stores, posts] = await Promise.all([fetchFeaturedStores(3), fetchFeaturedPosts(3)]);
    return renderAboutPage({ stores, posts });
  }

  const institutional = INSTITUTIONAL_ROUTES[pathname.replace(/\/$/, '')];
  if (institutional) {
    const [stores, posts] = await Promise.all([fetchFeaturedStores(3), fetchFeaturedPosts(3)]);
    return renderInstitutionalPage(institutional, { stores, posts });
  }

  return null;
}

/**
 * Página pronta: 200, 301 (renomeada) ou 404 de verdade. `undefined` = não deu para montar
 * (Supabase ou casca fora do ar); quem chama deixa a SPA responder.
 */
export async function buildPage(pathname: string, requestUrl: string): Promise<Response | undefined> {
  const failuresBefore = readFailures();
  try {
    // Perfis da marca (sameAs do JSON-LD): carregados antes de qualquer renderização.
    setSocialProfiles(await fetchSocialProfiles());
    const [page, shell] = await Promise.all([renderRoute(pathname), loadShell(requestUrl)]);
    // Sem casca não há como injetar: deixa o SPA responder como antes.
    if (!shell) return undefined;

    const complete = readFailures() === failuresBefore;

    if (!page) {
      // Leitura que falhou não prova que a página não existe: 404 falso tiraria a página da busca.
      if (!complete) return undefined;
      const renamed = await findRenamedPost(pathname);
      if (renamed) return movedPermanently(`${SITE_URL}/blog/${renamed}`);

      const renamedGroupPage = RENAMED_GROUP_PAGES[pathname.replace(/\/$/, '')];
      if (renamedGroupPage) return movedPermanently(`${SITE_URL}${renamedGroupPage}`);

      // Slug inexistente: 404 de verdade, não soft 404. A SPA ainda monta por
      // cima e mostra a tela de "não encontrado" para quem está no navegador.
      return new Response(shell, { status: 404, headers: { ...SHELL_HEADERS, 'Cache-Control': 'no-store' } });
    }

    const response = respond(shell, page);
    // Página montada pela metade (banco lento) serve esta visita, mas não fica guardada para as próximas.
    if (!complete) response.headers.set('Cache-Control', 'no-store');
    return response;
  } catch {
    return undefined;
  }
}
