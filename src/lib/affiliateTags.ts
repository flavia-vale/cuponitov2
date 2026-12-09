/**
 * Tags de afiliado atuais da Flávia (painel → SEO & Config → "Tags de afiliado", chave
 * `affiliate_tags` em `site_settings`). Aplicadas na saída do clique, como o conversor do
 * Espelha Grupos faz (wabot, `withAffiliateTag` em src/modules/conversion/converters/amazon.js):
 * o `?tag=` do link é trocado pelo atual, seja de quem for o que estava lá.
 *
 * Assim um cupom antigo, cadastrado com uma tag que não existe mais (ex.: `cuponito03-20`),
 * passa a creditar na conta certa sem precisar editar cupom por cupom.
 *
 * Só links do domínio real da Amazon Brasil: no encurtador (amzn.to) a tag fica escondida
 * e não dá para trocar sem abrir o link (aparece na auditoria `scripts/sql/auditoria-tags-afiliado.sql`).
 */

export interface AffiliateTags {
  /** Tag do Associados Amazon Brasil, ex.: "fulana-20". Vazio = não mexe no link. */
  amazon: string;
}

export const AFFILIATE_TAGS_KEY = 'affiliate_tags';

export const EMPTY_AFFILIATE_TAGS: AffiliateTags = { amazon: '' };

/** Tag da Amazon: letras, números e hífen, terminando em -20 a -29 (formato do Associados BR). */
const AMAZON_TAG_RE = /^[a-z0-9][a-z0-9-]{0,48}-2\d$/i;

const AMAZON_STORE_HOST_RE = /(^|\.)amazon\.com\.br$/i;

/** Parâmetros do "Gerar link" (SiteStripe) que pertencem ao link da tag antiga. */
const SITESTRIPE_PARAMS = ['linkCode', 'linkId', 'ref_'];

export function isValidAmazonTag(tag: string): boolean {
  return AMAZON_TAG_RE.test(tag.trim());
}

export function parseAffiliateTags(value: unknown): AffiliateTags {
  const raw = value && typeof value === 'object' ? (value as { amazon?: unknown }).amazon : undefined;
  const amazon = typeof raw === 'string' ? raw.trim() : '';
  return { amazon: isValidAmazonTag(amazon) ? amazon : '' };
}

function withAmazonTag(url: URL, tag: string): URL {
  if (!AMAZON_STORE_HOST_RE.test(url.hostname)) return url;
  if (url.searchParams.get('tag') === tag) return url;
  const next = new URL(url.toString());
  for (const param of SITESTRIPE_PARAMS) next.searchParams.delete(param);
  next.searchParams.set('tag', tag);
  return next;
}

/** Link de loja com as tags atuais. Link inválido ou de outra loja volta igual. */
export function applyAffiliateTags(link: string, tags: AffiliateTags): string {
  if (!tags.amazon) return link;
  let url: URL;
  try {
    url = new URL(link);
  } catch {
    return link;
  }
  if (url.protocol !== 'https:' && url.protocol !== 'http:') return link;
  const tagged = withAmazonTag(url, tags.amazon);
  return tagged === url ? link : tagged.toString();
}
