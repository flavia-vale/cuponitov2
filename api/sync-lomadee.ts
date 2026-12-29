// Roda no Worker da Cloudflare; a API da Lomadee é chamada pelo data center que recebe o pedido.
// Nova API Lomadee (2024+): POST /affiliate/campaigns com x-api-key header
// Suporta ambos offerType (Url direto + Spreadsheet via shortener endpoint)

import https from 'https';
import type { ApiRequest, ApiResponse } from './_http.js';

// ── Link de afiliado da Lomadee (mesma regra do wabot) ──────────────────────
type LomadeeChannel = { id?: unknown; channelId?: unknown; channel?: { id?: unknown }; shortUrls?: unknown };

function firstShortUrl(shortUrls: unknown): string | null {
  for (const entry of ([] as unknown[]).concat(shortUrls ?? [])) {
    const obj = entry && typeof entry === 'object' ? (entry as { url?: unknown; shortUrl?: unknown }) : null;
    const raw = typeof entry === 'string' ? entry : obj?.url ?? obj?.shortUrl;
    try {
      const url = new URL(String(raw ?? '').trim());
      if (url.protocol === 'https:' || url.protocol === 'http:') return url.toString();
    } catch {
      // não é URL: tenta o próximo
    }
  }
  return null;
}

/** Canal escolhido na conta (`extra_config.channel_id`); vazio = o primeiro canal com link. */
export function lomadeeChannelId(account: { extra_config?: Record<string, unknown> | null }): string | null {
  const id = account?.extra_config?.channel_id ?? account?.extra_config?.channelId;
  return id != null && String(id).trim() ? String(id).trim() : null;
}

export function lomadeeChannelShortUrl(channels: unknown, channelId: string | null): string | null {
  if (!Array.isArray(channels)) return null;
  const idOf = (item: LomadeeChannel) => String(item?.id ?? item?.channelId ?? item?.channel?.id ?? '');
  const list = channels as LomadeeChannel[];
  const pool = channelId ? list.filter(item => idOf(item) === channelId) : list;
  for (const item of pool) {
    const url = firstShortUrl(item?.shortUrls);
    if (url) return url;
  }
  return null;
}

// ── Nome da loja ─────────────────────────────────────────────────────────────
// Quando a busca da marca falhava, a loja era gravada como "Loja Lomadee" e ficava assim para sempre
// (três lojas diferentes com o mesmo nome, visto em 24/12/2026). Agora a oferta espera a próxima
// sincronização, e a loja que já está com o nome de reserva é corrigida quando a marca responder.
// Mesma lista de `isGenericStoreName` (src/lib/liveStores.ts).
const GENERIC_STORE_NAME = /^(loja lomadee|lomadee teste)$/i;

function realName(name: unknown): string | null {
  const text = String(name ?? '').trim();
  return text && !GENERIC_STORE_NAME.test(text) ? text : null;
}

/** Nome a usar e se a loja do banco precisa ser renomeada. `name` nulo = ainda não sabemos quem é. */
export function resolveLomadeeStoreName(
  brandName: unknown,
  savedName: unknown
): { name: string | null; rename: boolean } {
  const saved = realName(savedName);
  if (saved) return { name: saved, rename: false };
  const brand = realName(brandName);
  return { name: brand, rename: Boolean(brand && savedName) };
}

function httpsGetJson(url: string, headers: Record<string, string> = {}, maxRedirects = 5): Promise<{ ok: boolean; status: number; text: string; finalUrl: string; redirects: string[] }> {
  const redirects: string[] = [];
  const attempt = (currentUrl: string, left: number): Promise<{ ok: boolean; status: number; text: string; finalUrl: string; redirects: string[] }> =>
    new Promise((resolve, reject) => {
      const req = https.get(currentUrl, {
        headers: { Accept: 'application/json', 'User-Agent': 'Mozilla/5.0 (compatible; Cuponito/1.0)', ...headers },
      }, (res) => {
        const status = res.statusCode ?? 0;
        if (status >= 300 && status < 400 && res.headers.location && left > 0) {
          res.resume();
          const next = new URL(res.headers.location, currentUrl).toString();
          redirects.push(`${status}→${next}`);
          attempt(next, left - 1).then(resolve, reject);
          return;
        }
        let body = '';
        res.on('data', (chunk: Buffer) => { body += chunk.toString(); });
        res.on('end', () => resolve({ ok: status >= 200 && status < 300, status, text: body, finalUrl: currentUrl, redirects }));
      });
      req.setTimeout(30_000, () => { req.destroy(new Error('timeout')); });
      req.on('error', (e: NodeJS.ErrnoException) => reject(new Error(`${e.code ?? e.message}: ${e.message}`)));
    });
  return attempt(url, maxRedirects);
}

function httpsPostJson(url: string, body: string, headers: Record<string, string> = {}): Promise<{ ok: boolean; status: number; text: string }> {
  return new Promise((resolve, reject) => {
    const urlObj = new URL(url);
    const req = https.request({
      hostname: urlObj.hostname,
      path: urlObj.pathname + urlObj.search,
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'User-Agent': 'Mozilla/5.0 (compatible; Cuponito/1.0)', ...headers },
    }, (res) => {
      const status = res.statusCode ?? 0;
      let resBody = '';
      res.on('data', (chunk: Buffer) => { resBody += chunk.toString(); });
      res.on('end', () => resolve({ ok: status >= 200 && status < 300, status, text: resBody }));
    });
    req.setTimeout(30_000, () => { req.destroy(new Error('timeout')); });
    req.on('error', (e: NodeJS.ErrnoException) => reject(new Error(`${e.code ?? e.message}: ${e.message}`)));
    req.write(body);
    req.end();
  });
}

// ── Supabase REST helper ───────────────────────────────────────────────────────

class DB {
  private base: string;
  private headers: Record<string, string>;

  constructor(url: string, key: string) {
    this.base = `${url}/rest/v1`;
    this.headers = { apikey: key, Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' };
  }

  async select<T = any>(table: string, qs: string): Promise<T[]> {
    const res = await fetch(`${this.base}/${table}?${qs}`, { headers: this.headers });
    if (!res.ok) throw new Error(`SELECT ${table}: ${await res.text()}`);
    return res.json();
  }

  async insert<T = any>(table: string, data: object, returning = true): Promise<T | null> {
    const res = await fetch(`${this.base}/${table}`, {
      method: 'POST',
      headers: { ...this.headers, Prefer: returning ? 'return=representation' : 'return=minimal' },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error(`INSERT ${table}: ${await res.text()}`);
    if (!returning) return null;
    const rows: T[] = await res.json();
    return rows[0] ?? null;
  }

  async update(table: string, data: object, qs: string): Promise<void> {
    const res = await fetch(`${this.base}/${table}?${qs}`, {
      method: 'PATCH',
      headers: { ...this.headers, Prefer: 'return=minimal' },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error(`UPDATE ${table}: ${await res.text()}`);
  }

  invokeFunction(supabaseUrl: string, fn: string, body: object): Promise<unknown> {
    return fetch(`${supabaseUrl}/functions/v1/${fn}`, {
      method: 'POST',
      headers: { ...this.headers, 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    }).catch(() => {});
  }
}

// ── Helpers ───────────────────────────────────────────────────────────────────

function slugify(text: string): string {
  return text.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
}

// CÓPIA de supabase/functions/sync-awin/validade.ts (o servidor do site não importa de lá). Os testes
// rodam os mesmos casos nas duas: mudou uma, mude a outra.
export interface CouponValidity {
  /** Validade real (ISO) ou null quando a rede não informa. */
  iso: string | null
  /** "31/12/2026" ou '' (a coluna `expiry_text` não aceita nulo). */
  text: string
  expired: boolean
}

function parseDate(value: unknown): Date | null {
  if (typeof value !== 'string' || !value.trim()) return null
  const raw = value.trim()
  // Só o dia, sem hora: vale até o fim dele em Brasília (em UTC viraria a véspera).
  const date = new Date(/^\d{4}-\d{2}-\d{2}$/.test(raw) ? `${raw}T23:59:59-03:00` : raw)
  return Number.isNaN(date.getTime()) ? null : date
}

const TEXT_DEADLINE = /v[aá]lid[oa]s?\s+(?:s[oó]\s+)?at[eé]\s+(?:o\s+)?(?:dia\s+)?(\d{1,2})\/(\d{1,2})(?:\/(\d{4}|\d{2}))?(?![\d/])/i

/** "Válido até 20/09!" no texto → fim desse dia. Sem ano, vale o primeiro 20/09 depois do início; sem início, null. */
function textDeadline(text: string, start: Date | null): Date | null {
  const match = TEXT_DEADLINE.exec(text)
  if (!match) return null
  const day = Number(match[1])
  const month = Number(match[2])
  if (day < 1 || day > 31 || month < 1 || month > 12) return null
  const endOf = (year: number) =>
    new Date(`${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}T23:59:59-03:00`)
  let date: Date
  if (match[3]) date = endOf(match[3].length === 2 ? 2000 + Number(match[3]) : Number(match[3]))
  else if (start) {
    date = endOf(start.getUTCFullYear())
    if (date < start) date = endOf(start.getUTCFullYear() + 1)
  } else return null
  return Number.isNaN(date.getTime()) ? null : date
}

/** A menor entre a data da rede e a escrita no próprio cupom. Nenhuma → sem validade, nunca uma inventada. */
export function couponValidity(
  coupon: { endDate?: unknown; startDate?: unknown; title?: string | null; description?: string | null },
  now: Date = new Date()
): CouponValidity {
  const dates = [
    parseDate(coupon.endDate),
    textDeadline(`${coupon.title ?? ''} ${coupon.description ?? ''}`, parseDate(coupon.startDate)),
  ].filter((date): date is Date => date !== null)
  if (dates.length === 0) return { iso: null, text: '', expired: false }
  const date = dates.reduce((a, b) => (a < b ? a : b))
  return {
    iso: date.toISOString(),
    text: date.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'America/Sao_Paulo' }),
    expired: date < now,
  }
}

function determineCategory(title: string, description: string, categoryName: string): string {
  const text = `${title} ${description} ${categoryName}`.toLowerCase();
  if (/frete gr[aá]ti|envio gr[aá]ti/.test(text)) return 'Frete Grátis';
  if (/moda|roupa|vest[iu]|fashion|c&a|zara|renner|under armour|asics|nike|adidas|puma|denim|calvin klein|lacoste|tommy hilfiger|quiksilver|billabong/.test(text)) return 'Moda';
  if (/tech|eletr[ôo]|notebook|celular|smartphone|kabum|tv |ssd|gpu|consol|playstation|xbox|monitor|teclado|mouse|headphone|fone|samsung|lg|iphone|ipad|macbook/.test(text)) return 'Tech';
  if (/delivery|comida|restaurante|ifood|pizza|lanche|burguer|sushi|açai|doces|sobremesa|aliment/.test(text)) return 'Delivery';
  if (/viagem|hotel|passagem|hospedagem|a[eé]reo|turismo|resort|motel|pousada|booking|airbnb/.test(text)) return 'Viagens';
  if (/beleza|cosm[eé]t|maquiagem|perfume|skincare|cabelo|shampoo|condicionador|creme|hidratante|sérum|máscara|unha/.test(text)) return 'Beleza';
  return categoryName || 'Geral';
}

// ── Handler ───────────────────────────────────────────────────────────────────

export default async function handler(req: ApiRequest, res: ApiResponse): Promise<void> {
  if (req.method === 'OPTIONS') { res.status(204).end(); return; }

  const syncSecret = process.env.SYNC_SECRET ?? '';
  const authHeader = (req.headers['authorization'] ?? '') as string;
  if (syncSecret && authHeader !== `Bearer ${syncSecret}`) { res.status(401).json({ error: 'Unauthorized' }); return; }

  const body: any = req.body ?? {};
  const supabaseUrl: string = process.env.SUPABASE_URL || body.supabase_url || '';
  const serviceRoleKey: string = process.env.SUPABASE_SERVICE_ROLE_KEY || body.service_role_key || '';
  const lomadeeApiKey: string = process.env.LOMADEE_API_KEY || process.env.LOMADEE_APP_TOKEN || body.lomadee_api_key || body.lomadee_token || '';

  if (!supabaseUrl || !serviceRoleKey || !lomadeeApiKey) {
    res.status(500).json({ error: 'Variáveis não configuradas: SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, LOMADEE_API_KEY' });
    return;
  }

  const db = new DB(supabaseUrl, serviceRoleKey);
  const accountId: string | null = body.account_id ?? null;

  let accounts: any[];
  try {
    if (accountId) {
      accounts = await db.select('affiliate_accounts', `id=eq.${accountId}&active=eq.true&select=*,integration_providers(slug,base_url,active)`);
    } else {
      const providers = await db.select('integration_providers', 'slug=eq.lomadee&active=eq.true&select=id');
      const providerId = providers[0]?.id;
      if (!providerId) { res.status(200).json({ message: 'Provider Lomadee não encontrado ou inativo' }); return; }
      accounts = await db.select('affiliate_accounts', `provider_id=eq.${providerId}&active=eq.true&select=*,integration_providers(slug,base_url,active)`);
    }
    accounts = accounts.filter(a => a.integration_providers?.active !== false);
  } catch (e: any) { res.status(500).json({ error: e.message }); return; }

  if (!accounts || accounts.length === 0) { res.status(200).json({ message: 'Nenhuma conta Lomadee ativa' }); return; }

  const summary = [];
  const apiHeaders = { 'x-api-key': lomadeeApiKey };
  const brandCache: Record<string, any> = {};

  // Time budget: para antes de a sincronização passar de 300s.
  // Margem de ~30s para finalizar logs e persistir state.
  const startedAt = Date.now();
  const TIME_BUDGET_MS = 270_000;

  for (const account of accounts) {
    // A API atual não tem /v3 (o wabot usa api.lomadee.com.br/affiliate/...). O cadastro antigo do
    // provedor ainda guarda ".../v3", que dá 404 em /v3/affiliate/campaigns (sync de 09/12/2026).
    const baseUrl = (account.integration_providers?.base_url || 'https://api.lomadee.com.br')
      .replace(/\/+$/, '')
      .replace(/\/v3$/i, '');
    let logId: string | null = null;
    try { const log = await db.insert<{ id: string }>('sync_logs', { account_id: account.id, status: 'running' }); logId = log?.id ?? null; } catch { }

    // Retoma de onde parou (sync_schedules.state.next_page)
    let resumePage = 1;
    let scheduleId: string | null = null;
    try {
      const sched = await db.select<{ id: string; state: any }>('sync_schedules', `account_id=eq.${account.id}&select=id,state`);
      if (sched[0]) {
        scheduleId = sched[0].id;
        const nextPage = Number(sched[0].state?.next_page);
        if (Number.isFinite(nextPage) && nextPage > 1) resumePage = nextPage;
      }
    } catch { }

    const stats = { inserted: 0, updated: 0, skipped: 0, stores_created: 0, skipped_no_url: 0, skipped_no_store: 0, skipped_no_name: 0, stores_renamed: 0, skipped_db_error: 0, shortener_errors: 0, offer_types: {} as Record<string, number>, sample_errors: [] as string[], sample_payload: null as any, started_page: resumePage, last_page: resumePage, partial: false };
    const errors: string[] = [];
    let page = resumePage;
    let hasMore = true;

    while (hasMore) {
      if (Date.now() - startedAt > TIME_BUDGET_MS) {
        stats.partial = true;
        break;
      }
      try {
        const qs = new URLSearchParams({
          page: String(page),
          limit: '100',
          types: 'PersonalCoupon,GenericCoupon',
          status: 'onTime',
        }).toString();

        const { ok, status, text } = await httpsGetJson(`${baseUrl}/affiliate/campaigns?${qs}`, apiHeaders);

        if (!ok) {
          errors.push(`API error p${page}: ${status} ${text.slice(0, 200)}`);
          break;
        }

        let data: any;
        try { data = JSON.parse(text); } catch { errors.push(`JSON parse error p${page}: ${text.slice(0, 200)}`); break; }

        const campaigns = Array.isArray(data.data) ? data.data : [];
        const meta = data.meta ?? {};
        hasMore = page < (meta.totalPages ?? 1);

        if (page === 1 && campaigns.length === 0) {
          errors.push(`empty_first_page: ${text.slice(0, 300)}`);
          break;
        }

        // Buscar marcas da página em paralelo (evita 100+ chamadas sequenciais)
        const uncachedOrgIds = [...new Set(
          campaigns.map((c: any) => c.organizationId).filter((id: any) => id && !brandCache[id])
        )];
        await Promise.allSettled(
          uncachedOrgIds.map(async (orgId: any) => {
            try {
              const { ok: brandOk, text: brandText } = await httpsGetJson(`${baseUrl}/affiliate/brands/${orgId}`, apiHeaders);
              if (brandOk) {
                const brandData = JSON.parse(brandText);
                if (brandData.data?.name) brandCache[orgId] = { name: brandData.data.name, logo: brandData.data.logo ?? '' };
              }
            } catch { }
          })
        );

        for (const campaign of campaigns) {
          try {
            const offerType = campaign.offerType ?? 'Unknown';
            stats.offer_types[offerType] = (stats.offer_types[offerType] ?? 0) + 1;

            const orgId = campaign.organizationId;
            if (!orgId) { stats.skipped++; continue; }

            const brandLogo: string = brandCache[orgId]?.logo ?? '';
            let brandName = '';

            // Registro de loja (sem filtros de habilitação por enquanto)
            let storeDbId: string | null = null;
            try {
              const storeRows = await db.select<{ id: string; name: string }>('stores', `store_id=eq.${orgId}&select=id,name`);
              const resolved = resolveLomadeeStoreName(brandCache[orgId]?.name, storeRows[0]?.name);
              if (!resolved.name) { stats.skipped_no_name++; stats.skipped++; continue; }
              brandName = resolved.name;
              if (storeRows.length > 0) {
                storeDbId = storeRows[0].id;
                if (resolved.rename) {
                  // O endereço antigo também era genérico ("cupom-desconto-loja-lomadee"): troca junto.
                  const slug = `cupom-desconto-${slugify(brandName)}`;
                  const data = { name: brandName, ...(brandLogo ? { logo_url: brandLogo } : {}) };
                  try {
                    await db.update('stores', { ...data, slug }, `id=eq.${storeDbId}`);
                  } catch {
                    // Já existe loja com esse endereço: fica como repetida dela.
                    await db.update('stores', { ...data, slug: `${slug}-${orgId}` }, `id=eq.${storeDbId}`);
                  }
                  stats.stores_renamed++;
                }
              } else {
                const slug = `cupom-desconto-${slugify(brandName)}`;
                try {
                  const newStore = await db.insert<{ id: string }>('stores', { name: brandName, slug, store_id: orgId, active: true, logo_url: brandLogo || null });
                  storeDbId = newStore?.id ?? null;
                  if (storeDbId) { stats.stores_created++; req.waitUntil?.(db.invokeFunction(supabaseUrl, 'enrich-store', { store_id: storeDbId })); }
                } catch (e: any) {
                  if (stats.sample_errors.length < 5) stats.sample_errors.push(`store_insert_1: ${e.message?.slice(0, 200)}`);
                  try {
                    const retry = await db.insert<{ id: string }>('stores', { name: brandName, slug: `${slug}-${orgId}`, store_id: orgId, active: true, logo_url: brandLogo || null });
                    storeDbId = retry?.id ?? null;
                  } catch (e2: any) {
                    if (stats.sample_errors.length < 5) stats.sample_errors.push(`store_insert_2: ${e2.message?.slice(0, 200)}`);
                  }
                }
              }
            } catch (e: any) {
              if (stats.sample_errors.length < 5) stats.sample_errors.push(`store_select: ${e.message?.slice(0, 200)}`);
            }
            if (!storeDbId) { stats.skipped_no_store++; stats.skipped++; continue; }

            // Link de afiliado: o link curto (lmdee.link) do canal da conta, como no wabot
            // (src/modules/affiliate-networks/lomadee/translate.js). `campaign.url` é o site
            // da loja sem rastreio: clique nele não gera comissão, então nunca é usado.
            let linkUrl = lomadeeChannelShortUrl(campaign.channels, lomadeeChannelId(account)) || '';
            if (!linkUrl && campaign.offerType === 'Spreadsheet') {
              try {
                const shortenerRes = await httpsPostJson(
                  `${baseUrl}/affiliate/shortener/url`,
                  JSON.stringify({ organizationId: orgId, type: 'Coupon', featureId: campaign.id }),
                  apiHeaders
                );
                if (shortenerRes.ok) {
                  const shortData = JSON.parse(shortenerRes.text);
                  linkUrl = shortData.data?.[0]?.url ?? '';
                } else {
                  stats.shortener_errors++;
                }
              } catch (e: any) { stats.shortener_errors++; linkUrl = ''; }
            }
            if (!linkUrl || linkUrl === campaign.url) {
              // Sem link do canal: o cupom que já existe sai do ar (sem comissão não vale o clique).
              stats.skipped_no_url++; stats.skipped++;
              try {
                await db.update('coupons', { status: false, updated_at: new Date().toISOString() }, `awin_promotion_id=eq.lomadee_${campaign.id}`);
              } catch (e: unknown) {
                if (stats.sample_errors.length < 5) stats.sample_errors.push(`coupon_off: ${String((e as Error)?.message ?? e).slice(0, 200)}`);
              }
              continue;
            }

            const code: string | null = campaign.code ?? null;
            const promotionId = `lomadee_${campaign.id}`;
            const validity = couponValidity({
              endDate: campaign.period?.endAt,
              startDate: campaign.period?.startAt,
              title: campaign.name,
              description: campaign.description,
            });

            const couponData = {
              store_id: storeDbId,
              store: brandName,
              title: campaign.name ?? 'Oferta Especial',
              description: campaign.description ?? '',
              code,
              discount: '', // Lomadee não fornece desconto em %
              link: linkUrl,
              expiry: validity.iso,
              expiry_text: validity.text,
              start_date: campaign.period?.startAt ? new Date(campaign.period.startAt).toISOString() : null,
              status: !validity.expired,
              category: determineCategory(campaign.name ?? '', campaign.description ?? '', campaign.categories?.join(' ') ?? ''),
              updated_at: new Date().toISOString(),
              awin_promotion_id: promotionId,
            };

            try {
              const existing = await db.select<{ id: string }>('coupons', `awin_promotion_id=eq.${promotionId}&select=id`);
              if (existing.length === 0) {
                if (!stats.sample_payload) stats.sample_payload = couponData;
                await db.insert('coupons', couponData, false);
                stats.inserted++;
              } else {
                await db.update('coupons', {
                  title: couponData.title, description: couponData.description,
                  code: couponData.code, link: couponData.link,
                  expiry: couponData.expiry,
                  expiry_text: couponData.expiry_text,
                  status: couponData.status,
                  updated_at: couponData.updated_at, store: couponData.store, store_id: couponData.store_id,
                }, `awin_promotion_id=eq.${promotionId}`);
                stats.updated++;
              }
            } catch (e: any) {
              stats.skipped_db_error++;
              stats.skipped++;
              if (stats.sample_errors.length < 5) stats.sample_errors.push(`coupon_db: ${e.message?.slice(0, 300)}`);
            }

          } catch (e: any) { errors.push(e.message); stats.skipped++; }
        }

        stats.last_page = page;
        page++;
      } catch (e: any) { errors.push(e.message); break; }
    }

    // Persiste paginação para retomar na próxima execução (ou reseta ao concluir)
    if (scheduleId) {
      try {
        const newState = stats.partial && hasMore ? { next_page: page, total_pages: stats.last_page } : {};
        await db.update('sync_schedules', { state: newState }, `id=eq.${scheduleId}`);
      } catch { }
    }

    const finalStatus = errors.length > 0 && stats.inserted + stats.updated === 0 ? 'error' : (stats.partial ? 'partial' : 'success');
    if (logId) {
      try {
        await db.update('sync_logs', {
          status: finalStatus,
          finished_at: new Date().toISOString(),
          records_inserted: stats.inserted,
          records_updated: stats.updated,
          records_skipped: stats.skipped,
          error_message: errors.length > 0 ? errors.slice(0, 5).join(' | ') : null,
          meta: {
            stores_created: stats.stores_created,
            brands_cached: Object.keys(brandCache).length,
            skipped_no_url: stats.skipped_no_url,
            skipped_no_store: stats.skipped_no_store,
            skipped_no_name: stats.skipped_no_name,
            stores_renamed: stats.stores_renamed,
            skipped_db_error: stats.skipped_db_error,
            shortener_errors: stats.shortener_errors,
            offer_types: stats.offer_types,
            sample_errors: stats.sample_errors,
            sample_payload: stats.sample_payload,
          },
        }, `id=eq.${logId}`);
      } catch { }
    }

    try { await db.update('sync_schedules', { last_run_at: new Date().toISOString() }, `account_id=eq.${account.id}`); } catch { }
    summary.push({ account: account.name, ...stats, status: finalStatus });
  }

  res.status(200).json({ success: true, summary });
}
