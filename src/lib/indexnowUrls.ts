// URLs que mudaram nas últimas 24 h, para o IndexNow diário (api/indexnow-diario.ts).
// Sem imports de propósito: a função da Vercel importa este arquivo e não resolve cadeia de módulos do app.

export const INDEXNOW_MAX_URLS = 10_000;
const DAY_MS = 86_400_000;
const STORE_DUPLICATE_SUFFIX = /-[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export type ChangedUrlsInput = {
  /** Páginas de grupo/ofertas publicadas (whatsapp_group_pages). */
  groupPages?: Array<{ slug: string; page_type?: string | null; updated_at: string | null }>;
  /** Lojas, com `updated_at` = o cupom mais recente atualizado dela. */
  stores?: Array<{ slug: string; updated_at: string | null }>;
  /** Posts publicados. */
  posts?: Array<{ slug: string; updated_at: string | null }>;
};

// Mesma regra de `pagePath` (src/lib/whatsappGroup.ts), copiada pelo mesmo motivo do api/sitemap.ts.
function groupPath(page: { slug: string; page_type?: string | null }): string {
  if (page.page_type === 'directory') return '/grupos-de-promocao';
  if (page.page_type === 'offers') return `/ofertas/${page.slug}`;
  return page.slug === 'principal' ? '/grupo-whatsapp' : `/grupo-whatsapp/${page.slug}`;
}

function isRecent(updatedAt: string | null, now: Date): boolean {
  if (!updatedAt) return false;
  const time = Date.parse(updatedAt);
  if (Number.isNaN(time)) return false;
  return time >= now.getTime() - DAY_MS && time <= now.getTime() + DAY_MS;
}

/** URLs absolutas únicas do domínio (`base`) que mudaram nas últimas 24 h, no máximo 10.000. */
export function changedUrls(input: ChangedUrlsInput, base: string, now: Date = new Date()): string[] {
  const root = base.replace(/\/+$/, '');
  const paths: string[] = [];
  for (const page of input.groupPages ?? []) if (page.slug && isRecent(page.updated_at, now)) paths.push(groupPath(page));
  for (const store of input.stores ?? []) {
    if (store.slug && !STORE_DUPLICATE_SUFFIX.test(store.slug) && isRecent(store.updated_at, now)) paths.push(`/desconto/${store.slug}`);
  }
  for (const post of input.posts ?? []) if (post.slug && isRecent(post.updated_at, now)) paths.push(`/blog/${post.slug}`);
  return [...new Set(paths.map(path => `${root}${path}`))].slice(0, INDEXNOW_MAX_URLS);
}
