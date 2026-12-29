import { createClient } from '@supabase/supabase-js'
import type { ApiRequest, ApiResponse } from './_http.js'

// Criado no primeiro pedido: faltar variável não pode derrubar o Worker inteiro. Só lê dado público,
// então a chave pública basta.
let client: ReturnType<typeof createClient<any>> | null = null

function db() {
  client ??= createClient<any>(
    process.env.SUPABASE_URL!,
    (process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_PUBLISHABLE_KEY)!
  )
  return client
}

const BASE_URL = 'https://www.cuponito.com.br'

// Mesma regra de `groupPagePath` (src/lib/whatsappGroup.ts), copiada de
// propósito: função Node com "type": "module" não resolve import
// relativo sem extensão, e o sitemap quebrado tira o site inteiro do crawler.
function groupPagePath(slug: string): string {
  return slug === 'principal' ? '/grupo-whatsapp' : `/grupo-whatsapp/${slug}`
}

// Mesma regra de `pagePath`: ofertas em /ofertas/<slug>, o diretório em /grupos-de-promocao.
function pagePath(page: { slug: string; page_type?: string | null }): string {
  if (page.page_type === 'directory') return '/grupos-de-promocao'
  return page.page_type === 'offers' ? `/ofertas/${page.slug}` : groupPagePath(page.slug)
}

// Mesma regra de `primaryStoreSlug` (src/lib/liveStores.ts), copiada pelo mesmo motivo do `groupPagePath`.
const STORE_DUPLICATE_SUFFIX = /-[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

// Mesma regra de `isGenericStoreName` (src/lib/liveStores.ts): "Loja Lomadee" não é nome de loja.
const GENERIC_STORE_NAME = /^(loja lomadee|lomadee teste)$/i

type GroupPageRow = { slug: string; updated_at: string | null; page_type?: string | null }

/** Páginas do grupo e de ofertas; coluna `page_type` ainda não migrada = todas são do grupo. */
async function fetchGroupPages(): Promise<GroupPageRow[]> {
  const query = (columns: string) =>
    db().from('whatsapp_group_pages').select(columns).eq('is_published', true).order('sort_order')
  const withType = await query('slug, updated_at, page_type')
  if (!withType.error) return (withType.data ?? []) as unknown as GroupPageRow[]
  const base = await query('slug, updated_at')
  return (base.data ?? []) as unknown as GroupPageRow[]
}

type LiveCouponRow = { store: string | null; store_id: string | null; category: string | null }

const COUPON_PAGE_SIZE = 1000
const COUPON_PAGE_LIMIT = 20

/**
 * Cupons ativos e não vencidos (mesma regra do prerender e do React, `notExpiredFilter`,
 * copiada pelo mesmo motivo do `groupPagePath`). Loja ou categoria sem nenhum fica fora do
 * sitemap: é página fina, e o prerender já a marca `noindex`. Erro → null (sitemap sai sem filtro).
 */
async function fetchLiveCoupons(): Promise<LiveCouponRow[] | null> {
  const now = new Date().toISOString()
  const rows: LiveCouponRow[] = []
  for (let page = 0; page < COUPON_PAGE_LIMIT; page += 1) {
    const { data, error } = await db()
      .from('coupons')
      .select('store, store_id, category')
      .eq('status', true)
      .or(`expiry.is.null,expiry.gte.${now}`)
      .order('id')
      .range(page * COUPON_PAGE_SIZE, (page + 1) * COUPON_PAGE_SIZE - 1)
    if (error) return null
    rows.push(...((data ?? []) as LiveCouponRow[]))
    if (!data || data.length < COUPON_PAGE_SIZE) break
  }
  return rows
}

function formatDate(dateStr?: string | null): string | null {
  if (!dateStr) return null
  return dateStr.split('T')[0]
}

// `lastmod` só sai quando existe data real de mudança. Página fixa com
// lastmod = "hoje" não informa nada ao crawler e queima confiança no sitemap.
function urlEntry(
  loc: string,
  lastmod: string | null,
  changefreq: string,
  priority: number
): string {
  return `  <url>
    <loc>${loc}</loc>${lastmod ? `\n    <lastmod>${lastmod}</lastmod>` : ''}
    <changefreq>${changefreq}</changefreq>
    <priority>${priority.toFixed(1)}</priority>
  </url>`
}

/** Data mais recente de uma lista de registros, em YYYY-MM-DD. */
function latestDate(rows: Array<{ updated_at?: string | null }>): string | null {
  const latest = rows.reduce<string | null>((acc, row) => {
    if (!row.updated_at) return acc
    return !acc || row.updated_at > acc ? row.updated_at : acc
  }, null)
  return latest ? latest.split('T')[0] : null
}

export default async function handler(_req: ApiRequest, res: ApiResponse) {
  const [storesResult, postsResult, categoriesResult, couponsResult, groupPages, liveCoupons] = await Promise.all([
    db()
      .from('stores')
      .select('id, name, slug, updated_at')
      .eq('active', true)
      .order('name'),
    db()
      .from('blog_posts')
      .select('slug, updated_at')
      .eq('status', 'published')
      .order('created_at', { ascending: false }),
    db()
      .from('coupon_categories')
      .select('name, slug, updated_at')
      .order('sort_order')
      .order('name'),
    db()
      .from('coupons')
      .select('updated_at')
      .eq('status', true)
      .order('updated_at', { ascending: false })
      .limit(1),
    fetchGroupPages(),
    fetchLiveCoupons(),
  ])

  // Loja: o cupom aponta por `store_id` (= stores.id) ou pelo nome, como no prerender.
  const liveStoreIds = new Set((liveCoupons ?? []).map(c => c.store_id).filter(Boolean))
  const liveStoreNames = new Set((liveCoupons ?? []).map(c => c.store).filter(Boolean))
  const liveCategories = new Set((liveCoupons ?? []).map(c => c.category).filter(Boolean))
  const allStores = storesResult.data ?? []
  const allSlugs = new Set(allStores.map(store => store.slug))
  const stores = allStores
    .filter(store => !GENERIC_STORE_NAME.test(store.name.trim()))
    .filter(store => !liveCoupons || liveStoreIds.has(store.id) || liveStoreNames.has(store.name))
    // Loja repetida (UUID no slug) com a principal no ar: só a principal entra no sitemap.
    .filter(store => !(STORE_DUPLICATE_SUFFIX.test(store.slug) && allSlugs.has(store.slug.replace(STORE_DUPLICATE_SUFFIX, ''))))
  const posts = postsResult.data ?? []
  const categories = (categoriesResult.data ?? []).filter(
    category => !liveCoupons || liveCategories.has(category.name)
  )
  const coupons = couponsResult.data ?? []
  // Tabela ausente (migration ainda não aplicada) devolve erro: sitemap segue sem as páginas do grupo.

  // Páginas estáticas — ordem reflete importância para crawlers.
  // As institucionais saem sem lastmod (não mudam com o deploy); as de
  // listagem herdam a data real do conteúdo mais recente que exibem.
  const couponsLastmod = latestDate(coupons)
  const storesLastmod = latestDate(stores)
  const postsLastmod = latestDate(posts)
  const homeLastmod = [couponsLastmod, storesLastmod, postsLastmod]
    .filter((date): date is string => Boolean(date))
    .sort()
    .pop() ?? null

  const staticUrls = [
    urlEntry(`${BASE_URL}/`, homeLastmod, 'daily', 1.0),
    urlEntry(`${BASE_URL}/cupons`, couponsLastmod, 'daily', 0.9),
    urlEntry(`${BASE_URL}/lojas`, storesLastmod, 'weekly', 0.8),
    urlEntry(`${BASE_URL}/blog`, postsLastmod, 'weekly', 0.7),
    // Ofertas do grupo, refeitas ao longo do dia (feed do Link Inteligente).
    urlEntry(`${BASE_URL}/achadinhos-hoje`, new Date().toISOString().split('T')[0], 'hourly', 0.8),
    urlEntry(`${BASE_URL}/quem-somos`, null, 'monthly', 0.5),
    urlEntry(`${BASE_URL}/como-funciona`, null, 'monthly', 0.5),
    urlEntry(`${BASE_URL}/fale-conosco`, null, 'monthly', 0.5),
    urlEntry(`${BASE_URL}/perguntas-frequentes`, null, 'monthly', 0.5),
    urlEntry(`${BASE_URL}/termos-de-uso`, null, 'monthly', 0.4),
    ...groupPages.map(page =>
      urlEntry(`${BASE_URL}${pagePath(page)}`, formatDate(page.updated_at), 'weekly', 0.8)
    ),
    ...categories.map(category =>
      urlEntry(
        `${BASE_URL}/categoria/${category.slug}`,
        formatDate(category.updated_at),
        'daily',
        0.7
      )
    ),
  ].join('\n')

  // Páginas de loja — core do site, atualizam com frequência
  const storeUrls = stores
    .map(store =>
      urlEntry(
        `${BASE_URL}/desconto/${store.slug}`,
        formatDate(store.updated_at),
        'daily',
        0.8
      )
    )
    .join('\n')

  // Posts do blog — conteúdo estável após publicação
  const postUrls = posts
    .map(post =>
      urlEntry(
        `${BASE_URL}/blog/${post.slug}`,
        formatDate(post.updated_at),
        'monthly',
        0.6
      )
    )
    .join('\n')

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
        xsi:schemaLocation="http://www.sitemaps.org/schemas/sitemap/0.9
                            http://www.sitemaps.org/schemas/sitemap/0.9/sitemap.xsd">
${staticUrls}
${storeUrls}
${postUrls}
</urlset>`

  res.setHeader('Content-Type', 'application/xml; charset=utf-8')
  // Cache curto de propósito: com 6h, um post publicado agora só entrava no
  // sitemap horas depois — e foi o que aconteceu na publicação de 18/09, em que
  // o Bing leu uma cópia sem os dois posts novos. O sitemap é lido por crawler,
  // não por usuário, então revalidar a cada 15 min não pesa.
  res.setHeader('Cache-Control', 's-maxage=900, stale-while-revalidate=3600')
  res.status(200).send(xml)
}
