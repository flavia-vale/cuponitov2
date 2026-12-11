// Auditoria "a comissão do clique vem para a conta da Flávia?" (npm run afiliados:auditar).
//
// Lê do Supabase (só leitura, chave pública) todo link de loja que o site usa: cupons ativos,
// site das lojas e links pré-definidos. Abre cada link curto (amzn.to, link.amazon, meli.la,
// s.shopee…) seguindo os redirecionamentos e confere o ID de afiliado contra
// site_settings.affiliate_ids, com a mesma régua do wabot (src/lib/affiliateIds.ts).
//
// Uso:  npm run afiliados:auditar            (resumo + só os problemas)
//       npm run afiliados:auditar -- --todos (todas as linhas)
//
// Veredito: ok · id_de_outro (comissão vai para outra conta ou tag morta) · sem_id (não gera
// comissão) · curto (não abriu: conferir à mão) · sem_ref (a conta não tem o ID dessa loja no
// painel para comparar) · fora (loja que a régua não confere).

import { readFileSync } from 'node:fs';
import { applyAffiliateIds, checkAffiliateLink, parseAffiliateIds } from '../src/lib/affiliateIds.ts';

const SUPABASE_URL = process.env.SUPABASE_URL || 'https://jyvmrkykukialdbcebei.supabase.co';
// Chave pública (a mesma do site): lida do cliente do Supabase para não repetir aqui.
const SUPABASE_KEY =
  process.env.SUPABASE_ANON_KEY ||
  /SUPABASE_PUBLISHABLE_KEY\s*=\s*"([^"]+)"/.exec(
    readFileSync(new URL('../src/integrations/supabase/client.ts', import.meta.url), 'utf8')
  )?.[1] ||
  '';
const TODOS = process.argv.includes('--todos');

async function rest<T>(path: string): Promise<T> {
  const response = await fetch(`${SUPABASE_URL}/rest/v1/${path}`, {
    headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}` },
    signal: AbortSignal.timeout(20_000),
  });
  if (!response.ok) throw new Error(`Supabase ${response.status} em ${path}`);
  return (await response.json()) as T;
}

const SHORT = /^(?:amzlinks\.in|amzn\.to|amzn\.la|a\.co|link\.amazon|meli\.la|mercadolivre\.com|s\.shopee\.com\.br|shope\.ee|tidd\.ly|bit\.ly|lmdee\.link)$/i;

/** Abre o link curto e devolve o primeiro endereço de loja (sem baixar a página). */
async function resolve(link: string): Promise<string> {
  let current = link;
  for (let hop = 0; hop < 8; hop++) {
    let host = '';
    try { host = new URL(current).hostname; } catch { return current; }
    if (!SHORT.test(host)) return current;
    // mercadolivre.com/sec/... é curto; mercadolivre.com/social/... já é o destino.
    if (host === 'mercadolivre.com' && !/^\/sec\//.test(new URL(current).pathname)) return current;
    const response = await fetch(current, {
      redirect: 'manual',
      headers: { 'User-Agent': 'Mozilla/5.0' },
      signal: AbortSignal.timeout(15_000),
    }).catch(() => null);
    const next = response?.headers.get('location');
    if (!next) return current;
    current = new URL(next, current).toString();
  }
  return current;
}

const FIELD_BY_STORE: Record<string, keyof ReturnType<typeof parseAffiliateIds>> = {
  Amazon: 'amazon_tag',
  'Mercado Livre': 'mercadolivre_id',
  Shopee: 'shopee_id',
  Awin: 'awin_publisher_id',
  Rakuten: 'rakuten_id',
};

type Row = { onde: string; loja: string; link: string };

async function main() {
  const [settings, coupons, stores] = await Promise.all([
    rest<{ key: string; value: unknown }[]>('site_settings?key=in.(affiliate_ids,predefined_links)&select=key,value'),
    rest<{ id: string; store: string; link: string | null }[]>('coupons?status=is.true&select=id,store,link&limit=5000'),
    rest<{ name: string; website_url: string | null }[]>('stores?website_url=not.is.null&select=name,website_url&limit=2000'),
  ]);
  const byKey = new Map(settings.map(row => [row.key, row.value]));
  // AFFILIATE_IDS_JSON='{"amazon_tag":"..."}' confere contra outros IDs (ex.: antes da migration).
  const ids = parseAffiliateIds(process.env.AFFILIATE_IDS_JSON ? JSON.parse(process.env.AFFILIATE_IDS_JSON) : byKey.get('affiliate_ids'));
  const predefined = Array.isArray(byKey.get('predefined_links'))
    ? (byKey.get('predefined_links') as { name?: string; url?: string; store?: string }[])
    : [];

  const rows: Row[] = [
    ...coupons.filter(c => c.link).map(c => ({ onde: `cupom ${c.id.slice(0, 8)}`, loja: c.store, link: c.link as string })),
    ...stores.map(s => ({ onde: 'site da loja', loja: s.name, link: s.website_url as string })),
    ...predefined.filter(p => p.url).map(p => ({ onde: `pré-definido "${p.name ?? ''}"`, loja: p.store ?? '', link: p.url as string })),
  ];

  console.log('IDs da conta (painel):', ids);
  if (!ids.amazon_tag) console.log('⚠ affiliate_ids sem tag da Amazon: rode a migration 20261209130000 ou preencha no painel.');

  const cache = new Map<string, string>();
  const tally = new Map<string, number>();
  for (const row of rows) {
    if (!cache.has(row.link)) cache.set(row.link, await resolve(row.link));
    const opened = cache.get(row.link) as string;
    // O que o clique abre de verdade: o /ir troca a tag da Amazon.
    const check = checkAffiliateLink(applyAffiliateIds(opened, ids), ids);
    // "ok" sem ID da conta para comparar não prova nada: vira sem_ref.
    const field = check.store ? FIELD_BY_STORE[check.store] : undefined;
    const status = check.status === 'ok' && field && !ids[field] ? 'sem_ref' : check.status;
    tally.set(status, (tally.get(status) ?? 0) + 1);
    if (TODOS || status !== 'ok' && status !== 'fora') {
      const detalhe = 'id' in check ? ` id=${check.id}` : '';
      const esperado = 'expected' in check ? ` (conta: ${check.expected})` : '';
      console.log(`${status.padEnd(11)} ${row.onde.padEnd(28)} ${row.loja.padEnd(16)}${detalhe}${esperado}  ${row.link}${opened !== row.link ? ` → ${opened.slice(0, 140)}` : ''}`);
    }
  }
  console.log('\nResumo:', Object.fromEntries(tally), `· ${rows.length} links`);
  console.log('Lomadee/loja sem rede ("fora" com site cru da loja) não gera comissão: conferir no --todos.');
}

main().catch(error => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
