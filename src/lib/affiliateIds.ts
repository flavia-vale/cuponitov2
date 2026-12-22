// IDs de afiliado da conta (site_settings.affiliate_ids, editável no painel em Links pré-definidos).
//
// Mesma régua do conversor do wabot (Espelha Grupos), onde a conta da Flávia já converte:
//   Amazon        `tag`               (src/modules/conversion/converters/amazon.js, withAffiliateTag)
//   Mercado Livre `matt_word` (a etiqueta) ou `/social/<etiqueta>`
//   Shopee        `utm_source=an_<id>` (só depois de abrir o link curto)
//   Awin          `awinaffid`
//   Rakuten       `id` do click.linksynergy.com
//   Lomadee       link curto do canal (lmdee.link), nunca o site da loja
//
// A Amazon credita pelo `tag=` em QUALQUER página da loja: trocar o `tag` de um link longo
// pelo da conta é o que o wabot faz e é o que o /ir faz na hora do clique. Link curto
// (amzn.to, link.amazon, a.co) esconde a tag: só abrindo dá para conferir.
//
// Módulo puro: o middleware do Edge, o React e o script de auditoria usam o mesmo.

export interface AffiliateIds {
  amazon_tag: string;
  mercadolivre_id: string;
  shopee_id: string;
  awin_publisher_id: string;
  rakuten_id: string;
}

export const AFFILIATE_ID_FIELDS: { key: keyof AffiliateIds; label: string; hint: string }[] = [
  { key: 'amazon_tag', label: 'Amazon: tag', hint: 'Ex.: seunome-20. Vai no ?tag= de todo link da Amazon.' },
  { key: 'mercadolivre_id', label: 'Mercado Livre: etiqueta', hint: 'Número do /social/ da sua vitrine.' },
  { key: 'shopee_id', label: 'Shopee: ID de afiliada', hint: 'Só os números do an_ (utm_source).' },
  { key: 'awin_publisher_id', label: 'Awin: publisher ID', hint: 'O awinaffid dos links da Awin.' },
  { key: 'rakuten_id', label: 'Rakuten: ID', hint: 'O id= dos links click.linksynergy.com.' },
];

const ID_PATTERN = /^[A-Za-z0-9._-]{1,60}$/;

function cleanId(value: unknown): string {
  const text = typeof value === 'string' ? value.trim() : typeof value === 'number' ? String(value) : '';
  return ID_PATTERN.test(text) ? text : '';
}

export function parseAffiliateIds(value: unknown): AffiliateIds {
  const raw = value && typeof value === 'object' ? (value as Record<string, unknown>) : {};
  return {
    amazon_tag: cleanId(raw.amazon_tag),
    mercadolivre_id: cleanId(raw.mercadolivre_id),
    shopee_id: cleanId(raw.shopee_id).replace(/^an_/, ''),
    awin_publisher_id: cleanId(raw.awin_publisher_id),
    rakuten_id: cleanId(raw.rakuten_id),
  };
}

function parseUrl(link: string | null | undefined): URL | null {
  try {
    const url = new URL(String(link ?? '').trim());
    return url.protocol === 'https:' || url.protocol === 'http:' ? url : null;
  } catch {
    return null;
  }
}

/** Loja da Amazon Brasil (onde o `?tag=` credita), não o encurtador. */
export function isAmazonStoreUrl(link: string | null | undefined): boolean {
  const host = parseUrl(link)?.hostname.toLowerCase() ?? '';
  return host === 'amazon.com.br' || host.endsWith('.amazon.com.br');
}

const AMAZON_SHORT_HOSTS = /^(?:amzlinks\.in|amzn\.to|amzn\.la|a\.co|link\.amazon|amzn\.divulgador\.link|amzlink\.to)$/i;

export function isAmazonShortUrl(link: string | null | undefined): boolean {
  return AMAZON_SHORT_HOSTS.test(parseUrl(link)?.hostname ?? '');
}

/**
 * Link da Amazon com a tag da conta (como `withAffiliateTag` do wabot). Outras lojas, link
 * curto ou tag vazia: devolve o link como veio.
 */
export function withAmazonTag(link: string, tag: string | null | undefined): string {
  const clean = cleanId(tag);
  if (!clean || !isAmazonStoreUrl(link)) return link;
  const url = parseUrl(link);
  if (!url) return link;
  url.searchParams.set('tag', clean);
  return url.toString();
}

/** Mercado Livre (link longo): a etiqueta da conta no `matt_word`. A vitrine `/social/<id>` e o link curto ficam como vieram. */
export function withMercadoLivreId(link: string, id: string | null | undefined): string {
  const clean = cleanId(id);
  const url = parseUrl(link);
  if (!clean || !url) return link;
  const host = url.hostname.toLowerCase();
  if (!(host.endsWith('mercadolivre.com.br') || host === 'mercadolivre.com' || host === 'www.mercadolivre.com')) return link;
  if (/^\/(?:social|sec)\//.test(url.pathname)) return link;
  if (url.searchParams.get('matt_word') === clean) return link;
  url.searchParams.set('matt_word', clean);
  return url.toString();
}

/** Shopee (link longo shopee.com.br): `utm_source=an_<id>` da conta. Link curto (s.shopee.com.br) esconde o ID e fica como veio. */
export function withShopeeId(link: string, id: string | null | undefined): string {
  const clean = cleanId(id).replace(/^an_/, '');
  const url = parseUrl(link);
  if (!clean || !url) return link;
  const host = url.hostname.toLowerCase();
  if (host !== 'shopee.com.br' && !host.endsWith('.shopee.com.br')) return link;
  if (/^s\.shopee\.com\.br$/.test(host)) return link;
  if (url.searchParams.get('utm_source') === `an_${clean}`) return link;
  url.searchParams.set('utm_source', `an_${clean}`);
  return url.toString();
}

/** Awin e Rakuten: troca o ID só quando o link já carrega um (não inventa parâmetro em link que não é de afiliado). */
export function withNetworkIds(link: string, ids: AffiliateIds): string {
  const url = parseUrl(link);
  if (!url) return link;
  const host = url.hostname.toLowerCase();
  if (host.endsWith('awin1.com') && url.searchParams.has('awinaffid') && cleanId(ids.awin_publisher_id)) {
    url.searchParams.set('awinaffid', cleanId(ids.awin_publisher_id));
    return url.toString();
  }
  if (host.endsWith('linksynergy.com') && url.searchParams.has('id') && cleanId(ids.rakuten_id)) {
    url.searchParams.set('id', cleanId(ids.rakuten_id));
    return url.toString();
  }
  return link;
}

/**
 * Link que o clique abre, com o ID da conta: Amazon (`tag`), Mercado Livre (`matt_word`), Shopee
 * (`utm_source=an_`), Awin e Rakuten (só troca o ID que já está no link). Link curto de qualquer
 * loja esconde o ID: segue como veio (o wabot converte esses na hora de postar).
 */
export function applyAffiliateIds(link: string, ids: AffiliateIds | null | undefined): string {
  if (!ids) return link;
  return withNetworkIds(
    withShopeeId(withMercadoLivreId(withAmazonTag(link, ids.amazon_tag), ids.mercadolivre_id), ids.shopee_id),
    ids
  );
}

export type AffiliateLinkCheck =
  | { status: 'ok'; store: string; id: string }
  | { status: 'id_de_outro'; store: string; id: string; expected: string }
  | { status: 'sem_id'; store: string }
  | { status: 'curto'; store: string }
  | { status: 'fora'; store: string | null };

function lastSocialId(url: URL): string | null {
  const match = /^\/social\/([^/?#]+)/.exec(url.pathname);
  return match ? decodeURIComponent(match[1]) : null;
}

/**
 * Confere de quem é o ID de afiliado de um link (já aberto, se era curto).
 * `fora` = loja que não confere (ou link sem loja conhecida).
 */
export function checkAffiliateLink(link: string | null | undefined, ids: AffiliateIds): AffiliateLinkCheck {
  const url = parseUrl(link);
  if (!url) return { status: 'fora', store: null };
  const host = url.hostname.toLowerCase();
  const verdict = (store: string, id: string | null, expected: string): AffiliateLinkCheck => {
    if (!id) return { status: 'sem_id', store };
    if (!expected) return { status: 'ok', store, id };
    return id === expected ? { status: 'ok', store, id } : { status: 'id_de_outro', store, id, expected };
  };

  if (isAmazonShortUrl(link)) return { status: 'curto', store: 'Amazon' };
  if (isAmazonStoreUrl(link)) return verdict('Amazon', url.searchParams.get('tag'), ids.amazon_tag);

  if (/^(?:meli\.la|mercadolivre\.com)$/.test(host) && !/^\/social\//.test(url.pathname)) {
    return { status: 'curto', store: 'Mercado Livre' };
  }
  if (host.endsWith('mercadolivre.com.br') || host.endsWith('mercadolivre.com')) {
    // A etiqueta é o matt_word (o wabot gera matt_word=<etiqueta>); sem ele, a vitrine /social/<etiqueta>.
    const id = url.searchParams.get('matt_word') || lastSocialId(url);
    return verdict('Mercado Livre', id, ids.mercadolivre_id);
  }

  if (/^(?:s\.shopee\.com\.br|shope\.ee)$/.test(host)) return { status: 'curto', store: 'Shopee' };
  if (host.endsWith('shopee.com.br')) {
    const source = url.searchParams.get('utm_source') ?? url.searchParams.get('mmp_pid') ?? '';
    return verdict('Shopee', source.startsWith('an_') ? source.slice(3) : null, ids.shopee_id);
  }

  if (host.endsWith('awin1.com') || host === 'tidd.ly') {
    if (host === 'tidd.ly') return { status: 'curto', store: 'Awin' };
    return verdict('Awin', url.searchParams.get('awinaffid'), ids.awin_publisher_id);
  }
  if (host.endsWith('linksynergy.com')) return verdict('Rakuten', url.searchParams.get('id'), ids.rakuten_id);
  if (host === 'lmdee.link' || host.endsWith('.lmdee.link')) return { status: 'curto', store: 'Lomadee' };

  return { status: 'fora', store: null };
}

/**
 * O endereço da loja (painel) rende comissão? Só se, já com o ID da conta, for um link de afiliado.
 * Site puro de loja da Awin, Rakuten ou Lomadee não carrega ID: quem chama usa o link de um cupom.
 */
export function affiliateStoreUrl(websiteUrl: string | null | undefined, ids: AffiliateIds | null | undefined): string | null {
  if (!parseUrl(websiteUrl)) return null;
  const link = applyAffiliateIds(String(websiteUrl).trim(), ids);
  const { status } = checkAffiliateLink(link, ids ?? parseAffiliateIds(null));
  return status === 'ok' || status === 'curto' ? link : null;
}

/** Aviso para o formulário do painel; null = nada a dizer. */
export function affiliateLinkWarning(link: string | null | undefined, ids: AffiliateIds): string | null {
  if (!parseUrl(link)) return null;
  if (isAmazonShortUrl(link)) {
    return ids.amazon_tag
      ? `Link curto da Amazon esconde a tag. Use o link longo (amazon.com.br/...): o site põe ?tag=${ids.amazon_tag} sozinho.`
      : 'Link curto da Amazon esconde a tag. Use o link longo (amazon.com.br/...).';
  }
  const check = checkAffiliateLink(link, ids);
  if (check.status === 'id_de_outro') {
    return check.store === 'Amazon'
      ? `A tag do link (${check.id}) não é a da conta (${check.expected}). No clique o site troca pela da conta.`
      : `${check.store}: o ID de afiliado do link (${check.id}) não é o da conta (${check.expected}). A comissão não vem para você.`;
  }
  if (check.status === 'sem_id') return `${check.store}: link sem ID de afiliado. O clique não gera comissão.`;
  return null;
}
