// Leitura do Supabase pela REST pública, direto do Edge Middleware.
// A URL e a chave anônima são as mesmas que o navegador já usa (estão no
// bundle do cliente), então servem de fallback quando o env não está setado.

import { pickStoreOffers, storeOffersSource } from '../src/lib/storeOffers';
import {
  mergeGroupInfo,
  type WhatsappGroupInfo,
  type WhatsappGroupPageData,
} from '../src/lib/whatsappGroup';
import { currentCoupons, notExpiredFilter } from '../src/lib/couponValidity';
import { featuredFirst, liveCategories, liveStores, type LiveCouponRef } from '../src/lib/liveStores';
import { socialProfileUrls } from '../src/lib/organization';
import { parseAffiliateIds, type AffiliateIds } from '../src/lib/affiliateIds';
import type { JoinClickRow } from '../src/lib/groupJoinTracking';
import type { CouponClickRow } from '../src/lib/couponClickTracking';
import type { OfferClickRow } from '../src/lib/offerClickTracking';
import type { LatestOfferRow, OfferStatsRow } from '../src/lib/groupOfferFeed';
import {
  archiveTermPattern,
  OFFER_MAX_AGE_DAYS,
  offerFeedUrl,
  OFFICIAL_LINK_FILTER,
  parseGroupOffers,
  type GroupOffer,
} from '../src/lib/groupOfferFeed';

const FALLBACK_SUPABASE_URL ='https://jyvmrkykukialdbcebei.supabase.co';
const FALLBACK_SUPABASE_KEY =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imp5dm1ya3lrdWtpYWxkYmNlYmVpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzYxMTAwOTgsImV4cCI6MjA5MTY4NjA5OH0.F7cTOv6Z5cEEPWzQT9gSb2drsZksdY6Xc7erAyXB_K8';

function credentials() {
  return {
    url: process.env.SUPABASE_URL || FALLBACK_SUPABASE_URL,
    key: process.env.SUPABASE_PUBLISHABLE_KEY || FALLBACK_SUPABASE_KEY,
  };
}

// Supabase lento não pode segurar a resposta do Edge: o robô desiste da URL
// (e, se ela veio de um redirect, o Search Console marca "Erro de redirecionamento").
const QUERY_TIMEOUT_MS = 5000;

// A resposta do middleware não passa pelo cache da Vercel: sem isto, cada visita refaz todas as
// leituras. Guarda o texto por 1 minuto na memória do Edge (o JSON é refeito a cada leitura, então
// ninguém altera a cópia guardada). Falha e resposta vazia nunca são guardadas.
const READ_CACHE_MS = 60_000;
const READ_CACHE_MAX = 300;
const readCache = new Map<string, { body: string; until: number }>();

function cachedRead(key: string): string | null {
  const hit = readCache.get(key);
  if (!hit) return null;
  if (hit.until > Date.now()) return hit.body;
  readCache.delete(key);
  return null;
}

function rememberRead(key: string, body: string): void {
  if (readCache.size >= READ_CACHE_MAX) {
    const oldest = readCache.keys().next().value;
    if (oldest !== undefined) readCache.delete(oldest);
  }
  readCache.set(key, { body, until: Date.now() + READ_CACHE_MS });
}

let failures = 0;
/** Leituras do banco que falharam até agora: se o número mudou, a página saiu incompleta. */
export function readFailures(): number {
  return failures;
}

/** `null` = a requisição falhou; `[]` = respondeu, sem registros. */
async function tryQuery<T>(path: string): Promise<T[] | null> {
  const cached = cachedRead(path);
  if (cached) return JSON.parse(cached) as T[];
  const { url, key } = credentials();
  try {
    const response = await fetch(`${url}/rest/v1/${path}`, {
      headers: {
        apikey: key,
        Authorization: `Bearer ${key}`,
        Accept: 'application/json',
      },
      signal: AbortSignal.timeout(QUERY_TIMEOUT_MS),
    });
    if (!response.ok) {
      // 400/404 = coluna ou tabela ainda não migrada: quem chama já tem a alternativa.
      if (response.status !== 400 && response.status !== 404) failures += 1;
      return null;
    }
    const body = await response.text();
    const rows = JSON.parse(body) as T[];
    if (!Array.isArray(rows)) return [];
    if (rows.length > 0) rememberRead(path, body);
    return rows;
  } catch {
    failures += 1;
    return null;
  }
}

async function query<T>(path: string): Promise<T[]> {
  return (await tryQuery<T>(path)) ?? [];
}

export interface PrerenderPost {
  title: string;
  slug: string;
  excerpt: string | null;
  content: string | null;
  cover_image: string | null;
  meta_title: string | null;
  meta_description: string | null;
  schema_json: unknown;
  /** Página do grupo do post (botão do WhatsApp); ausente antes da migration 20261023150000. */
  group_slug?: string | null;
  published_at: string | null;
  updated_at: string | null;
  created_at: string | null;
  author_id: string | null;
}

export interface PrerenderStore {
  /** UUID da loja: é o que `coupons.store_id` guarda. */
  id: string;
  slug: string;
  name: string;
  description: string | null;
  meta_description: string | null;
  logo_url: string | null;
  store_id: string | null;
  website_url: string | null;
  is_featured?: boolean | null;
}

export interface PrerenderCoupon {
  id: string;
  code: string | null;
  title: string;
  description: string | null;
  discount: string | null;
  link: string | null;
  store: string | null;
  store_id: string | null;
  category: string | null;
  start_date?: string | null;
  expiry: string | null;
  expiry_text: string | null;
  status: boolean | null;
  updated_at: string | null;
  /** Selo do cupom (migration 20261211160000; ausentes antes dela). */
  verified_at?: string | null;
  last_seen_at?: string | null;
}

export interface PrerenderCategory {
  name: string;
  slug: string;
  description: string | null;
  icon: string | null;
  updated_at: string | null;
  /** Página do grupo de nicho (migration 20261022150000; ausente antes dela). */
  group_slug?: string | null;
}

const CATEGORY_COLUMNS = 'name,slug,description,icon,updated_at';

/** Categorias com o grupo de nicho; coluna ainda não migrada = sem nicho, nunca 400. */
async function tryCategories(filter: string): Promise<PrerenderCategory[] | null> {
  const path = (columns: string) => `coupon_categories?${filter}&select=${columns}`;
  return (
    (await tryQuery<PrerenderCategory>(path(`${CATEGORY_COLUMNS},group_slug`))) ??
    (await tryQuery<PrerenderCategory>(path(CATEGORY_COLUMNS)))
  );
}

const POST_COLUMNS_BASE =
  'title,slug,excerpt,content,cover_image,meta_title,meta_description,published_at,updated_at,created_at,author_id';

export async function fetchPost(slug: string): Promise<PrerenderPost | null> {
  const path = (columns: string) =>
    `blog_posts?slug=${encodeURIComponent(`eq.${slug}`)}&status=eq.published&select=${columns}&limit=1`;

  // `schema_json` é recente: antes da migration rodar, pedi-lo devolve 400 e
  // levaria o post inteiro a virar 404. Sem a coluna, segue sem o schema extra.
  // `group_slug` (grupo do post) é ainda mais recente: mesma lógica, uma camada a mais.
  const withGroup = await tryQuery<PrerenderPost>(path(`${POST_COLUMNS_BASE},schema_json,group_slug`));
  if (withGroup) return withGroup[0] ?? null;

  const withSchema = await tryQuery<PrerenderPost>(path(`${POST_COLUMNS_BASE},schema_json`));
  if (withSchema) return withSchema[0] ?? null;

  const rows = await query<PrerenderPost>(path(POST_COLUMNS_BASE));
  return rows[0] ?? null;
}

// Slug encurtado depois de publicado (`cupom-shopee-hoje-o-passo-a-passo-...`
// virou `cupom-shopee-hoje`): a URL antiga já estava no Google e virou 404.
// Candidatos = prefixos do slug pedido; vence o mais longo publicado. Mínimo de
// 3 palavras para não mandar um slug qualquer para um post genérico.
const MIN_RENAMED_SLUG_WORDS = 3;

export async function fetchRenamedPostSlug(requestedSlug: string): Promise<string | null> {
  const words = requestedSlug.split('-');
  const candidates: string[] = [];
  for (let size = words.length - 1; size >= MIN_RENAMED_SLUG_WORDS; size--) {
    candidates.push(words.slice(0, size).join('-'));
  }
  if (candidates.length === 0) return null;

  const list = candidates.map(slug => `"${slug}"`).join(',');
  const rows = await query<{ slug: string }>(
    `blog_posts?slug=in.(${encodeURIComponent(list)})&status=eq.published&select=slug`
  );
  const published = new Set(rows.map(row => row.slug));
  return candidates.find(slug => published.has(slug)) ?? null;
}

export interface PrerenderAuthor {
  name: string;
  bio: string | null;
  linkedin_url: string | null;
  job_title: string | null;
  avatar_url: string | null;
}

/**
 * Autora com perfil público (EEAT). `linkedin_url`/`job_title` entraram depois
 * (migration 20261009150000): se ainda não existirem no banco, a REST devolve
 * 400 e cai para só o nome — a página nunca vira 404 por causa de coluna nova.
 */
async function fetchAuthorBy(filter: string): Promise<PrerenderAuthor | null> {
  const full = await tryQuery<PrerenderAuthor>(
    `blog_authors?${filter}&select=name,bio,linkedin_url,job_title,avatar_url&limit=1`
  );
  if (full) return full[0] ?? null;
  const basic = await query<{ name: string; bio: string | null; avatar_url: string | null }>(
    `blog_authors?${filter}&select=name,bio,avatar_url&limit=1`
  );
  return basic[0] ? { ...basic[0], linkedin_url: null, job_title: null } : null;
}

export async function fetchAuthor(authorId: string | null): Promise<PrerenderAuthor | null> {
  if (!authorId) return null;
  return fetchAuthorBy(`id=eq.${encodeURIComponent(authorId)}`);
}

export async function fetchAuthorByName(name: string): Promise<PrerenderAuthor | null> {
  return fetchAuthorBy(`name=eq.${encodeURIComponent(name)}`);
}

/**
 * Posts marcados como destaque. São eles que aparecem como link real no rodapé
 * de todas as páginas prerenderizadas: o `FeaturedGuidesLinks` do React só
 * existe depois do JavaScript, e link que só existe depois do JavaScript não
 * conta como link para o crawler nem para os robôs das IAs.
 */
export async function fetchFeaturedPosts(limit = 3): Promise<Array<Pick<PrerenderPost, 'title' | 'slug'>>> {
  return query<Pick<PrerenderPost, 'title' | 'slug'>>(
    `blog_posts?status=eq.published&featured=is.true&select=title,slug&order=published_at.desc&limit=${limit}`
  );
}

export async function fetchRecentPosts(limit = 6): Promise<Array<Pick<PrerenderPost, 'title' | 'slug' | 'excerpt'>>> {
  return query<Pick<PrerenderPost, 'title' | 'slug' | 'excerpt'>>(
    `blog_posts?status=eq.published&select=title,slug,excerpt&order=published_at.desc&limit=${limit}`
  );
}

export async function fetchStore(slug: string): Promise<PrerenderStore | null> {
  const rows = await query<PrerenderStore>(
    `stores?slug=eq.${encodeURIComponent(slug)}&select=id,slug,name,description,meta_description,logo_url,store_id,website_url&limit=1`
  );
  return rows[0] ?? null;
}

// Sem join com `stores` de propósito — a tabela não tem coluna `color` e o
// join quebra em produção (erro 42703). Ver CLAUDE.md.
/** Vencido não entra no HTML, igual ao React (`notExpiredFilter`). */
function notExpired(): string {
  return `or=(${encodeURIComponent(notExpiredFilter())})`;
}

const COUPON_COLUMNS =
  'id,code,title,description,discount,link,store,store_id,category,start_date,expiry,expiry_text,status,updated_at';
// Colunas do selo só existem depois da migration 20261211160000: pedir sem ela devolve 400 e a página
// viraria 404. Por isso tenta com o selo e, se vier `null`, refaz sem (comportamento de antes).
const COUPON_COLUMNS_WITH_SEAL = `${COUPON_COLUMNS},verified_at,last_seen_at`;

async function queryCoupons(path: (columns: string) => string): Promise<PrerenderCoupon[]> {
  const withSeal = await tryQuery<PrerenderCoupon>(path(COUPON_COLUMNS_WITH_SEAL));
  return withSeal ?? query<PrerenderCoupon>(path(COUPON_COLUMNS));
}

export async function fetchStoreCoupons(store: PrerenderStore, limit = 40): Promise<PrerenderCoupon[]> {
  // `coupons.store_id` é o UUID da loja (`stores.id`), não o `stores.store_id` (ID da rede
  // de afiliados, ex.: "17729"): comparar com ele dava 400 e a loja saía sem cupom no HTML.
  const filters = [`store.eq.${store.name}`];
  if (store.id) filters.push(`store_id.eq.${store.id}`);
  const coupons = await queryCoupons(
    columns =>
      `coupons?or=(${filters.map(f => encodeURIComponent(f)).join(',')})&status=is.true&${notExpired()}&select=${columns}&order=updated_at.desc&limit=${limit}`
  );
  return currentCoupons(coupons);
}

export async function fetchCategory(slug: string): Promise<PrerenderCategory | null> {
  const rows = (await tryCategories(`slug=eq.${encodeURIComponent(slug)}&limit=1`)) ?? [];
  return rows[0] ?? null;
}

export async function fetchCategoryCoupons(categoryName: string, limit = 40): Promise<PrerenderCoupon[]> {
  const coupons = await queryCoupons(
    columns =>
      `coupons?category=eq.${encodeURIComponent(categoryName)}&status=is.true&${notExpired()}&select=${columns}&order=updated_at.desc&limit=${limit}`
  );
  return currentCoupons(coupons);
}

export async function fetchFeaturedStores(limit = 12): Promise<PrerenderStore[]> {
  return featuredFirst(await fetchLiveStores(), limit);
}

/**
 * Busca a loja aceitando o slug antigo (WordPress: `/store/casas-bahia/`) ou o
 * novo (`cupom-desconto-casas-bahia`). Usado no 301 das URLs do site antigo.
 */
/**
 * `undefined` = o Supabase falhou (quem chama não pode cravar um 301);
 * `null` = respondeu e não há loja com esse slug.
 */
export async function fetchStoreByLegacySlug(
  legacySlug: string
): Promise<PrerenderStore | null | undefined> {
  const normalized = legacySlug.replace(/^cupom-desconto-/, '');
  // O slug novo pode ter sufixo de país (`kabum` → `cupom-desconto-kabum-br`),
  // daí o terceiro candidato por prefixo. Sem correspondência, quem chama
  // manda para /lojas — redirecionar para a loja errada é pior que para a lista.
  const candidates = [
    `slug.eq.cupom-desconto-${normalized}`,
    `slug.eq.${normalized}`,
    `slug.like.cupom-desconto-${normalized}-*`,
  ];
  const filter = candidates.map(condition => encodeURIComponent(condition)).join(',');
  const rows = await tryQuery<PrerenderStore>(
    `stores?or=(${filter})&select=id,slug,name,description,meta_description,logo_url,store_id,website_url&order=slug&limit=1`
  );
  if (!rows) return undefined;
  return rows[0] ?? null;
}

// ── Home e listagens ─────────────────────────────────────────────────────────

const STORE_COLUMNS =
  'id,slug,name,description,meta_description,logo_url,store_id,website_url,is_featured';

const LIVE_COUPON_PAGE = 1000;
const LIVE_COUPON_MAX_PAGES = 5;
// O cache de leitura usa o caminho como chave: com a hora cheia de minuto, as páginas do mesmo minuto o reaproveitam.
const minuteNow = () => new Date(Math.floor(Date.now() / 60_000) * 60_000);

/** Loja e categoria de cada cupom ativo. `null` = não deu para ler tudo: quem chama não esconde nada. */
async function fetchLiveCouponRefs(): Promise<LiveCouponRef[] | null> {
  const rows: LiveCouponRef[] = [];
  const filter = `or=(${encodeURIComponent(notExpiredFilter(minuteNow()))})`;
  for (let page = 0; page < LIVE_COUPON_MAX_PAGES; page += 1) {
    const batch = await tryQuery<LiveCouponRef>(
      `coupons?status=is.true&${filter}&select=store,store_id,category&order=id&limit=${LIVE_COUPON_PAGE}&offset=${page * LIVE_COUPON_PAGE}`
    );
    if (!batch) return null;
    rows.push(...batch);
    if (batch.length < LIVE_COUPON_PAGE) return rows;
  }
  return null;
}

/** Lojas ativas com cupom, em ordem de nome (regra em src/lib/liveStores.ts). */
export async function fetchLiveStores(): Promise<PrerenderStore[]> {
  const [stores, coupons] = await Promise.all([
    query<PrerenderStore>(`stores?active=is.true&select=${STORE_COLUMNS}&order=name&limit=1000`),
    fetchLiveCouponRefs(),
  ]);
  return liveStores(stores, coupons);
}

/** Categorias com cupom ativo, para as listas de links (a sem cupom é `noindex`). */
export async function fetchLiveCategories(limit = 40): Promise<PrerenderCategory[]> {
  const [categories, coupons] = await Promise.all([fetchCategories(), fetchLiveCouponRefs()]);
  return liveCategories(categories, coupons).slice(0, limit);
}

export async function fetchCategories(limit = 40): Promise<PrerenderCategory[]> {
  return (await tryCategories(`order=sort_order&order=name&limit=${limit}`)) ?? [];
}

export async function fetchTopCoupons(limit = 40): Promise<PrerenderCoupon[]> {
  const coupons = await queryCoupons(
    columns =>
      `coupons?status=is.true&${notExpired()}&select=${columns}&order=is_featured.desc&order=updated_at.desc&limit=${limit}`
  );
  return currentCoupons(coupons);
}

export interface PrerenderPostSummary {
  title: string;
  slug: string;
  excerpt: string | null;
  published_at: string | null;
  updated_at: string | null;
}

const GROUP_PAGE_COLUMNS =
  'slug,store_slug,title,h1,meta_description,intro,content,faq,join_url,sort_order,updated_at';
// Colunas novas entram por camadas (migrations 20261022150000, 20261023120000, 20261031120000 e 20261101120000): antes
// de elas rodarem, pedir a coluna devolve 400 e a página viraria 404. Por isso as
// tentativas seguintes sem elas.
// Da mais nova para a mais antiga: a primeira que o banco aceitar vale.
const GROUP_PAGE_COLUMN_TIERS = [
  `${GROUP_PAGE_COLUMNS},group_name,topics,page_type,offer_terms,offer_volume,telegram_url,directory_section`,
  `${GROUP_PAGE_COLUMNS},group_name,topics,page_type,offer_terms,offer_volume,telegram_url`,
  `${GROUP_PAGE_COLUMNS},group_name,topics,page_type,offer_terms,offer_volume`,
  `${GROUP_PAGE_COLUMNS},group_name,topics,page_type,offer_terms`,
  `${GROUP_PAGE_COLUMNS},group_name,topics`,
  GROUP_PAGE_COLUMNS,
];

async function tryGroupPages(filter: string): Promise<WhatsappGroupPageData[] | null> {
  for (const columns of GROUP_PAGE_COLUMN_TIERS) {
    const rows = await tryQuery<WhatsappGroupPageData>(`whatsapp_group_pages?${filter}&select=${columns}`);
    if (rows) return rows;
  }
  return null;
}

/** `undefined` = o Supabase falhou (não confundir com "página não existe"). */
export async function fetchGroupPage(slug: string): Promise<WhatsappGroupPageData | null | undefined> {
  const rows = await tryGroupPages(`slug=eq.${encodeURIComponent(slug)}&is_published=is.true&limit=1`);
  if (rows === null) return undefined;
  return rows[0] ?? null;
}

/**
 * Página que guarda o link de um grupo, publicada ou não: o /entrar e o botão de
 * um post usam o link de uma página despublicada (ex.: festas, cujo endereço
 * redireciona para o post de ano novo).
 */
export async function fetchJoinPage(slug: string): Promise<WhatsappGroupPageData | null> {
  const rows = await tryGroupPages(`slug=eq.${encodeURIComponent(slug)}&limit=1`);
  return rows?.[0] ?? null;
}

/** A página do diretório (/grupos-de-promocao). `undefined` = o Supabase falhou. */
export async function fetchDirectoryPage(): Promise<WhatsappGroupPageData | null | undefined> {
  const rows = await tryQuery<WhatsappGroupPageData>(
    `whatsapp_group_pages?page_type=eq.directory&is_published=is.true&order=sort_order&limit=1&select=${GROUP_PAGE_COLUMN_TIERS[0]}`
  );
  // Coluna directory_section ainda não migrada: o diretório não existe (404), o resto do site segue.
  if (rows === null) return null;
  return rows[0] ?? null;
}

/**
 * Páginas de grupo, publicadas ou não (página despublicada pode guardar só o link do grupo). Vêm todas: as que
 * dividem o mesmo grupo dão os termos do assunto; quem entra no diretório é decidido por `directory_section`.
 */
export async function fetchDirectoryGroups(): Promise<Array<WhatsappGroupPageData & { is_published: boolean }>> {
  return (
    (await tryQuery<WhatsappGroupPageData & { is_published: boolean }>(
      `whatsapp_group_pages?order=sort_order&select=${GROUP_PAGE_COLUMN_TIERS[0]},is_published`
    )) ?? []
  );
}

/** Última oferta de cada grupo (view `group_offers_latest`, migration 20261122210000). Sem a view → []. */
export async function fetchLatestGroupOffers(): Promise<LatestOfferRow[]> {
  return (await tryQuery<LatestOfferRow>('group_offers_latest?select=feed_slug,text,link,store,sent_at,image_url')) ?? [];
}

/** Ofertas dos últimos 7 dias por grupo (view `group_offer_stats`, migration 20261211170000). Sem a view → []. */
export async function fetchGroupOfferStats(): Promise<OfferStatsRow[]> {
  return (await tryQuery<OfferStatsRow>('group_offer_stats?select=feed_slug,offers_7d,first_sent_at,last_sent_at')) ?? [];
}

export async function fetchGroupPages(): Promise<WhatsappGroupPageData[]> {
  return (await tryGroupPages('is_published=is.true&order=sort_order&order=slug')) ?? [];
}

/** Página que vira faixa de ofertas na home (painel: "Título da faixa na home"). */
export interface HomeRowPage {
  slug: string;
  page_type: string | null;
  join_url: string | null;
  home_row_title: string;
  offer_terms?: string | null;
  home_row_terms?: string | null;
}

/**
 * Páginas com faixa na home, na ordem do painel. Coluna `home_row_title` ainda não migrada
 * (20261209140000) → lista vazia: a home sai sem as faixas, nunca com erro.
 */
export async function fetchHomeRowPages(): Promise<HomeRowPage[]> {
  const base = 'whatsapp_group_pages?is_published=is.true&home_row_title=not.is.null&select=slug,page_type,join_url,offer_terms,home_row_title';
  // `home_row_order` (20261211120000) ainda não migrada → cai para a ordem do sort_order.
  // `home_row_terms` (20270101040000) idem → a faixa usa os termos da página.
  const rows =
    (await tryQuery<HomeRowPage>(`${base},home_row_order,home_row_terms&order=home_row_order&order=sort_order&order=slug`)) ??
    (await tryQuery<HomeRowPage>(`${base},home_row_order&order=home_row_order&order=sort_order&order=slug`)) ??
    (await tryQuery<HomeRowPage>(`${base}&order=sort_order&order=slug`));
  return (rows ?? []).filter(row => row.home_row_title?.trim());
}

/** Fatos do grupo (`whatsapp_group_info`) e link global, numa leitura só. */
export async function fetchGroupSettings(): Promise<{ info: WhatsappGroupInfo; globalJoinUrl: string | null }> {
  const rows = await query<{ key: string; value: unknown }>(
    'site_settings?key=in.(whatsapp_group_info,global_links)&select=key,value'
  );
  const byKey = new Map(rows.map(row => [row.key, row.value]));
  const globalLinks = byKey.get('global_links') as { whatsapp_group?: unknown } | undefined;
  return {
    info: mergeGroupInfo(byKey.get('whatsapp_group_info')),
    globalJoinUrl: typeof globalLinks?.whatsapp_group === 'string' ? globalLinks.whatsapp_group : null,
  };
}

/** IDs de afiliado da conta (painel → Links pré-definidos). Falha do Supabase = vazio: o link sai como está. */
export async function fetchAffiliateIds(): Promise<AffiliateIds> {
  const rows = await tryQuery<{ value: unknown }>('site_settings?key=eq.affiliate_ids&select=value&limit=1');
  return parseAffiliateIds(rows?.[0]?.value);
}

/** Título e descrição da home do painel (SEO & Config → `seo_defaults`), os mesmos que o React usa. */
export async function fetchHomeSeo(): Promise<{ title: string; description: string } | null> {
  const rows = await query<{ value: { home_title?: unknown; home_description?: unknown } | null }>(
    'site_settings?key=eq.seo_defaults&select=value&limit=1'
  );
  const value = rows[0]?.value;
  const title = typeof value?.home_title === 'string' ? value.home_title.trim() : '';
  const description = typeof value?.home_description === 'string' ? value.home_description.trim() : '';
  return title && description ? { title, description } : null;
}

// Perfis da marca mudam raramente: guarda 10 min (falha guarda 1 min) e usa timeout curto, para
// um Supabase lento não atrasar toda página do prerender.
let socialProfilesCache: { urls: string[]; until: number } | null = null;

export async function fetchSocialProfiles(): Promise<string[]> {
  if (socialProfilesCache && socialProfilesCache.until > Date.now()) return socialProfilesCache.urls;
  const { url, key } = credentials();
  let urls: string[] | null = null;
  try {
    const response = await fetch(`${url}/rest/v1/site_settings?key=eq.social_profiles&select=value&limit=1`, {
      headers: { apikey: key, Authorization: `Bearer ${key}`, Accept: 'application/json' },
      signal: AbortSignal.timeout(1500),
    });
    if (response.ok) {
      const rows = (await response.json()) as Array<{ value: unknown }>;
      urls = socialProfileUrls(rows?.[0]?.value);
    }
  } catch {
    urls = null;
  }
  socialProfilesCache = { urls: urls ?? socialProfilesCache?.urls ?? [], until: Date.now() + (urls ? 600_000 : 60_000) };
  return socialProfilesCache.urls;
}

export async function fetchPublishedPosts(limit = 30): Promise<PrerenderPostSummary[]> {
  return query<PrerenderPostSummary>(
    `blog_posts?status=eq.published&select=title,slug,excerpt,published_at,updated_at&order=published_at.desc&limit=${limit}`
  );
}

/** Grava um clique no botão do grupo (tabela `group_join_clicks`). Falha não impede o redirecionamento. */
export async function recordGroupJoinClick(row: JoinClickRow): Promise<boolean> {
  const { url, key } = credentials();
  const insert = async (body: JoinClickRow) => {
    const response = await fetch(`${url}/rest/v1/group_join_clicks`, {
      method: 'POST',
      headers: {
        apikey: key,
        Authorization: `Bearer ${key}`,
        'Content-Type': 'application/json',
        Prefer: 'return=minimal',
      },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(QUERY_TIMEOUT_MS),
    });
    return response.ok;
  };
  try {
    if (await insert(row)) return true;
    // Coluna opcional ainda não migrada (`gclid`, `source`) devolve 400: grava o clique sem
    // as opcionais, para não perder a contagem.
    // Primeiro tira só a mais nova (`source`), depois as duas.
    const { source, ...withoutSource } = row;
    if (source && (await insert(withoutSource))) return true;
    if (!row.gclid) return false;
    const { gclid: _gclid, ...base } = withoutSource;
    return await insert(base);
  } catch {
    return false;
  }
}

const OFFER_FEED_TIMEOUT_MS = 3000;

/**
 * Ofertas reais do grupo (feed público do Link Inteligente). Qualquer falha ou
 * feed desligado = lista vazia: a página sai sem o bloco, nunca quebra.
 */
/**
 * Link de afiliado e loja do cupom, para o /ir. `undefined` = o Supabase falhou;
 * `null` = cupom não existe. Só colunas que existem desde o início (`link`, `store`).
 */
export async function fetchCouponDestination(
  couponId: string
): Promise<{ link: string | null; store: string | null } | null | undefined> {
  const rows = await tryQuery<{ link: string | null; store: string | null }>(
    `coupons?id=eq.${encodeURIComponent(couponId)}&select=link,store&limit=1`
  );
  if (rows === null) return undefined;
  return rows[0] ?? null;
}

/** Grava um clique em cupom. Tabela ainda não migrada → false (o redirecionamento segue). */
export async function recordCouponClick(row: CouponClickRow): Promise<boolean> {
  const { url, key } = credentials();
  try {
    const response = await fetch(`${url}/rest/v1/coupon_clicks`, {
      method: 'POST',
      headers: {
        apikey: key,
        Authorization: `Bearer ${key}`,
        'Content-Type': 'application/json',
        Prefer: 'return=minimal',
      },
      body: JSON.stringify(row),
      signal: AbortSignal.timeout(QUERY_TIMEOUT_MS),
    });
    return response.ok;
  } catch {
    return false;
  }
}

/** Uma oferta do clique (/ir?u=…) já guardada no arquivo do grupo? Devolve a loja dela; senão null. */
export async function fetchArchivedOfferStore(link: string): Promise<{ store: string | null } | null> {
  const rows = await tryQuery<{ store: string | null }>(
    `group_offers?link=eq.${encodeURIComponent(link)}&select=store&limit=1`
  );
  return rows && rows.length ? { store: rows[0].store ?? null } : null;
}

/** Grava o clique numa oferta do grupo (tabela `offer_clicks`). Falha = só não conta. */
export async function recordOfferClick(row: OfferClickRow): Promise<boolean> {
  const { url, key } = credentials();
  try {
    const response = await fetch(`${url}/rest/v1/offer_clicks`, {
      method: 'POST',
      headers: {
        apikey: key,
        Authorization: `Bearer ${key}`,
        'Content-Type': 'application/json',
        Prefer: 'return=minimal',
      },
      body: JSON.stringify(row),
      signal: AbortSignal.timeout(QUERY_TIMEOUT_MS),
    });
    return response.ok;
  } catch {
    return false;
  }
}

/**
 * Ofertas guardadas do grupo (tabela `group_offers`, coletada pelo próprio Supabase), dos últimos
 * 30 dias, já filtradas pelos termos da página. Tabela ainda não migrada ou falha → [].
 */
export async function fetchArchivedOffers(feedSlug: string | null, terms: string[], limit = 40): Promise<GroupOffer[]> {
  if (!feedSlug) return [];
  // Arredondado para a hora: com os milissegundos, cada visita seria uma leitura diferente e nunca viria da memória.
  const since = new Date(Math.floor(Date.now() / 3_600_000) * 3_600_000 - OFFER_MAX_AGE_DAYS * 86_400_000).toISOString();
  const patterns = terms.map(archiveTermPattern).filter((p): p is string => Boolean(p));
  const filter = patterns.length ? `&or=(${patterns.map(p => `text_norm.ilike.${encodeURIComponent(p)}`).join(',')})` : '';
  return readArchive(`feed_slug=eq.${encodeURIComponent(feedSlug)}&sent_at=gte.${encodeURIComponent(since)}${filter}`, limit);
}

/** Ofertas recentes de uma loja (`amazon`, `shopee`…) em todos os grupos. Falha = vazio. */
export async function fetchStoreOffers(feedStore: string | null): Promise<GroupOffer[]> {
  if (!feedStore) return [];
  const { store, word, days } = storeOffersSource(feedStore);
  const since = new Date(Math.floor(Date.now() / 3_600_000) * 3_600_000 - days * 86_400_000).toISOString();
  const inText = word ? `&text_norm=ilike.${encodeURIComponent(`*${word}*`)}` : '';
  return pickStoreOffers(await readArchive(`store=eq.${encodeURIComponent(store)}&sent_at=gte.${encodeURIComponent(since)}${inText}`, 60));
}

async function readArchive(filter: string, limit: number): Promise<GroupOffer[]> {
  const path = (columns: string) => `group_offers?${filter}&${OFFICIAL_LINK_FILTER}&select=${columns}&order=sent_at.desc&limit=${limit}`;
  // `image_url` entrou em 22/11 (migration 20261122180000): sem a coluna ainda, lê sem a foto.
  const rows =
    (await tryQuery<{ text: string; link: string; store: string | null; sent_at: string | null; image_url?: string | null }>(
      path('text,link,store,sent_at,image_url')
    )) ?? (await tryQuery<{ text: string; link: string; store: string | null; sent_at: string | null }>(path('text,link,store,sent_at')));
  return parseGroupOffers(
    { items: (rows ?? []).map(row => ({ text: row.text, link: row.link, store: row.store, sentAt: row.sent_at, image: 'image_url' in row ? row.image_url : null })) },
    limit
  );
}

export async function fetchGroupOffers(joinUrl: string | null): Promise<GroupOffer[]> {
  const feedUrl = offerFeedUrl(joinUrl);
  if (!feedUrl) return [];
  const cached = cachedRead(feedUrl);
  if (cached) return parseGroupOffers(JSON.parse(cached));
  try {
    const response = await fetch(feedUrl, {
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(OFFER_FEED_TIMEOUT_MS),
    });
    if (!response.ok) return [];
    const body = await response.text();
    const offers = parseGroupOffers(JSON.parse(body));
    if (offers.length > 0) rememberRead(feedUrl, body);
    return offers;
  } catch {
    return [];
  }
}
