export const SITE_URL = 'https://www.cuponito.com.br';

/** Imagem salva como `/arquivo.png` com o endereço completo (robô e rede social não resolvem o relativo). */
export function absoluteUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  return url.startsWith('/') && !url.startsWith('//') ? `${SITE_URL}${url}` : url;
}

export function getLatestUpdatedLabel(
  items: Array<{ updated_at?: string | null }> | null | undefined,
  locale = 'pt-BR'
): string | null {
  if (!items || items.length === 0) return null;

  const latestMs = items.reduce<number | null>((acc, item) => {
    if (!item.updated_at) return acc;
    const parsed = new Date(item.updated_at).getTime();
    if (Number.isNaN(parsed)) return acc;
    return acc === null || parsed > acc ? parsed : acc;
  }, null);

  if (latestMs === null) return null;

  return new Date(latestMs).toLocaleDateString(locale, {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });
}

// Meta description de loja e categoria (Bing, 22/11: "meta descriptions too short", 19 páginas).
// Uma função só para o React e o HTML do servidor (antes o React dizia "até 80% OFF", tirado em
// 12/11 por não valer para toda loja). Abaixo de 110 caracteres, completa com fatos do site.
const META_MIN = 110;
const META_MAX = 160;
const clean = (value: string | null | undefined) => String(value ?? '').replace(/\s+/g, ' ').trim();
const withPeriod = (value: string) => (/[.!?…]$/.test(value) ? value : `${value}.`);

// "Geral" e "Ofertas no link" são as categorias-balde do painel (AdminOffersTab, CouponExtractor):
// "Cupons de Geral" não lê como frase. As demais seguem "Cupons de <nome>".
const CATEGORY_HEADINGS: Record<string, string> = {
  geral: 'Cupons de desconto gerais',
  'ofertas no link': 'Ofertas com desconto direto no link',
};

/** Título e H1 da página da categoria (o mesmo no React e no HTML do servidor). */
export function categoryHeading(name: string | null | undefined): string {
  const label = clean(name);
  return CATEGORY_HEADINGS[label.toLowerCase()] ?? `Cupons de ${label}`;
}

/**
 * Descrição dentro do que a busca mostra (até 160). Prefere parar no fim de uma frase; sem frase que
 * caiba com tamanho bom, corta entre palavras. Vale para toda página: `renderHead` e `SEOHead`.
 */
export function fitMetaDescription(value: string | null | undefined): string {
  const text = clean(value);
  if (text.length <= META_MAX) return text;
  const sentences = text.slice(0, META_MAX).match(/^.*[.!?](?=\s|$)/)?.[0] ?? '';
  if (sentences.length >= META_MIN) return sentences;
  const cut = text.slice(0, META_MAX - 1);
  return `${cut.slice(0, cut.lastIndexOf(' ')).replace(/[\s,;:–—-]+$/, '')}…`;
}

/** Descrição curta demais ganha uma frase com fatos do site; a que já tem tamanho fica como está. */
function completeMeta(own: string, tail: string): string {
  return own.length >= META_MIN ? own : `${withPeriod(own)} ${tail}`;
}

export const COUPONS_META_DESCRIPTION =
  'Lista atualizada de cupons de desconto verificados para as maiores lojas do Brasil, com código, validade e o link da loja oficial.';
export const BLOG_META_DESCRIPTION =
  'Guias e comparativos do Cuponito sobre cupons, ofertas e grupos de WhatsApp, para comprar mais barato ou divulgar como afiliado.';
export const ABOUT_META_DESCRIPTION =
  'Conheça a história do Cuponito e nossa missão de encontrar cupons testados e descontos bons no Brasil, no site e nos grupos de WhatsApp.';

/** Post: a descrição do painel; se for curta, o resumo do post; se os dois forem curtos, completa. */
export function postMetaDescription(post: { meta_description?: string | null; excerpt?: string | null }): string {
  const own = clean(post.meta_description);
  const excerpt = clean(post.excerpt);
  if (own.length >= META_MIN) return own;
  const base = excerpt.length > own.length ? excerpt : own;
  return base ? completeMeta(base, 'Guia do Cuponito, com os cupons ativos no site.') : '';
}

/** Página de grupo ou de ofertas: o texto do painel, completado quando é curto. */
export function groupMetaDescription(value: string | null | undefined): string {
  const own = clean(value);
  return own ? completeMeta(own, 'Entrada grátis pelo Cuponito.') : own;
}

/** Loja: a descrição do painel quando tem tamanho; senão o texto padrão (≈150 caracteres). */
export function storeMetaDescription(store: { name: string; meta_description?: string | null; description?: string | null }): string {
  const own = clean(store.meta_description) || clean(store.description);
  if (own.length >= META_MIN) return own;
  const text = (rest: string) => `Cupom de desconto ${storeDisplayName(store.name)} hoje: cupons verificados e atualizados pela equipe do Cuponito, ${rest}`;
  const full = text('com o link da loja oficial e as ofertas no WhatsApp.');
  return full.length <= META_MAX ? full : text('com o link da loja oficial.');
}

/** Categoria: o texto do painel, completado quando é curto. */
export function categoryMetaDescription(category: { name: string; description?: string | null }): string {
  const own = clean(category.description);
  if (own.length >= META_MIN) return own;
  const tail = 'Verificados pelo Cuponito, com o link da loja oficial e as ofertas do dia no WhatsApp.';
  return own ? `${withPeriod(own)} ${tail}` : `${categoryHeading(category.name)} ${tail.charAt(0).toLowerCase()}${tail.slice(1)}`;
}

/** "Kabum BR" é o nome do anunciante na Awin; quem busca escreve "cupom kabum". Só exibição. */
export function storeDisplayName(name: string | null | undefined): string {
  const label = clean(name).replace(/\s+BR$/, '');
  return label.toLowerCase() === 'kabum' ? 'KaBuM' : label;
}

/** Título da página da loja: com 3 ou mais códigos no ar, diz quantos. O número é o da lista da página. */
export function storePageTitle(name: string, coupons: Array<{ code?: string | null }>): string {
  const store = storeDisplayName(name);
  const codes = coupons.filter(coupon => coupon.code).length;
  return codes >= 3 ? `Cupom ${store} hoje: ${codes} códigos de desconto | Cuponito` : `Cupom de Desconto ${store} Hoje | Cuponito`;
}
