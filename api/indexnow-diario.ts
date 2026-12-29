import type { ApiRequest, ApiResponse } from './_http.js'

import { BASE_URL, sendIndexNow } from './_indexnowSend.js'
import { changedUrls } from '../src/lib/indexnowUrls.js'

// Cron diário (wrangler.jsonc, 09:40 UTC = 06:40 de Brasília): avisa o Bing das páginas que mudaram nas
// últimas 24 h (grupos, lojas com cupom atualizado, posts). O cron chama `runDailyIndexNow` direto; o
// endereço /api/indexnow-diario só roda com `Authorization: Bearer $CRON_SECRET`.
const SINCE_MS = 86_400_000
const REST_TIMEOUT_MS = 8000

function rest(path: string): { url: string; headers: Record<string, string> } | null {
  const base = process.env.SUPABASE_URL
  const key = process.env.SUPABASE_PUBLISHABLE_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!base || !key) return null
  return { url: `${base}/rest/v1/${path}`, headers: { apikey: key, Authorization: `Bearer ${key}`, Accept: 'application/json' } }
}

/** Linhas da REST; erro vira null (o cron não derruba nada: manda o que conseguiu ler). */
async function get<T>(path: string): Promise<T[] | null> {
  const request = rest(path)
  if (!request) return null
  try {
    const response = await fetch(request.url, { headers: request.headers, signal: AbortSignal.timeout(REST_TIMEOUT_MS) })
    if (!response.ok) return null
    const rows = (await response.json()) as T[]
    return Array.isArray(rows) ? rows : null
  } catch {
    return null
  }
}

export async function runDailyIndexNow(): Promise<{ status: number; body: Record<string, unknown> }> {
  if (!rest('x')) {
    return { status: 500, body: { error: 'Faltam SUPABASE_URL e a chave do Supabase no ambiente' } }
  }

  const since = encodeURIComponent(new Date(Date.now() - SINCE_MS).toISOString())
  // `page_type` entrou depois: sem a coluna, a primeira consulta falha e a segunda lê sem ela.
  const groupPages =
    (await get<{ slug: string; page_type: string | null; updated_at: string | null }>(
      'whatsapp_group_pages?is_published=is.true&select=slug,page_type,updated_at&limit=500'
    )) ??
    (await get<{ slug: string; updated_at: string | null }>('whatsapp_group_pages?is_published=is.true&select=slug,updated_at&limit=500'))
  const posts = await get<{ slug: string; updated_at: string | null }>(
    `blog_posts?status=eq.published&updated_at=gte.${since}&select=slug,updated_at&limit=500`
  )

  const coupons = await get<{ store_id: string | null; updated_at: string | null }>(
    `coupons?updated_at=gte.${since}&store_id=not.is.null&select=store_id,updated_at&limit=5000`
  )
  const lastCouponByStore = new Map<string, string>()
  for (const coupon of coupons ?? []) {
    if (!coupon.store_id || !coupon.updated_at) continue
    const current = lastCouponByStore.get(coupon.store_id)
    if (!current || coupon.updated_at > current) lastCouponByStore.set(coupon.store_id, coupon.updated_at)
  }
  const storeIds = [...lastCouponByStore.keys()].slice(0, 300)
  const stores = storeIds.length
    ? await get<{ id: string; slug: string }>(`stores?id=in.(${storeIds.join(',')})&select=id,slug`)
    : []

  const urls = changedUrls(
    {
      groupPages: groupPages ?? [],
      posts: posts ?? [],
      stores: (stores ?? []).map(store => ({ slug: store.slug, updated_at: lastCouponByStore.get(store.id) ?? null })),
    },
    BASE_URL
  )
  if (urls.length === 0) {
    return { status: 200, body: { submitted: 0 } }
  }
  try {
    const result = await sendIndexNow(urls)
    return { status: result.ok ? 200 : 502, body: { submitted: urls.length, indexNowStatus: result.status } }
  } catch (error) {
    return { status: 502, body: { error: 'Falha ao falar com o IndexNow', detail: error instanceof Error ? error.message : String(error) } }
  }
}

export default async function handler(req: ApiRequest, res: ApiResponse) {
  const secret = process.env.CRON_SECRET
  if (!secret || req.headers.authorization !== `Bearer ${secret}`) {
    res.status(401).json({ error: 'Não autorizado' })
    return
  }
  const result = await runDailyIndexNow()
  res.status(result.status).json(result.body)
}
