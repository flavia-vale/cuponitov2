// Quais lojas e categorias merecem link no site: só as que têm cupom ativo.
// Medido em 24/12/2026: Casas Bahia, AliExpress e Netshoes, sem cupom (página `noindex`), recebiam link de
// mais de 100 páginas cada, enquanto 91 lojas com cupom eram ligadas quase só por /lojas.
// Uma regra só para o React e o HTML do servidor: os dois mostram os mesmos links.

// A sincronização com a Lomadee cria lojas repetidas com o UUID colado no fim do slug
// (`cupom-desconto-loja-lomadee-6fe8dae4-…`). A página "de verdade" é a de slug sem o UUID;
// as repetidas apontam o canonical para ela e ficam fora do sitemap.
const STORE_DUPLICATE_SUFFIX = /-[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Slug da loja principal: o mesmo slug sem o UUID de duplicata (se não tem, devolve o próprio). */
export function primaryStoreSlug(slug: string): string {
  return slug.replace(STORE_DUPLICATE_SUFFIX, '');
}

export interface StoreRef {
  id?: string;
  slug: string;
  name: string;
}

/** O mínimo de um cupom ativo e não vencido para saber a que loja e categoria ele pertence. */
export interface LiveCouponRef {
  store: string | null;
  store_id: string | null;
  category: string | null;
}

// Nome de reserva que a sincronização da Lomadee gravava quando não achava a marca.
// Mesma lista em supabase/functions/sync-lomadee/handler.ts e api/sitemap.ts (função Node não importa sem extensão).
const GENERIC_STORE_NAME = /^(loja lomadee|lomadee teste)$/i;

/** Loja sem nome de verdade ("Loja Lomadee"): não diz nada a quem lê nem a quem busca. */
export function isGenericStoreName(name: string | null | undefined): boolean {
  return GENERIC_STORE_NAME.test(String(name ?? '').trim());
}

/** Não deu para ler os cupons, ou veio vazio (nunca é o normal): não esconde nada. */
function unknown(coupons: LiveCouponRef[] | null | undefined): coupons is null | undefined {
  return !coupons || coupons.length === 0;
}

/** Lojas com cupom ativo, sem as de nome genérico e sem a repetida cuja principal está na lista. */
export function liveStores<T extends StoreRef>(stores: T[], coupons: LiveCouponRef[] | null | undefined): T[] {
  const named = stores.filter(store => !isGenericStoreName(store.name));
  const slugs = new Set(named.map(store => store.slug));
  const unique = named.filter(store => {
    const main = primaryStoreSlug(store.slug);
    return main === store.slug || !slugs.has(main);
  });
  if (unknown(coupons)) return unique;
  const ids = new Set(coupons.map(coupon => coupon.store_id).filter(Boolean));
  const names = new Set(coupons.map(coupon => coupon.store).filter(Boolean));
  return unique.filter(store => (store.id !== undefined && ids.has(store.id)) || names.has(store.name));
}

/** Categorias com cupom ativo (o cupom guarda o nome da categoria). */
export function liveCategories<T extends { name: string }>(
  categories: T[],
  coupons: LiveCouponRef[] | null | undefined
): T[] {
  if (unknown(coupons)) return categories;
  const names = new Set(coupons.map(coupon => coupon.category).filter(Boolean));
  return categories.filter(category => names.has(category.name));
}

/** Destaques do painel primeiro; o resto completa em ordem de nome (a ordem em que a lista chega). */
export function featuredFirst<T extends { is_featured?: boolean | null }>(stores: T[], limit: number): T[] {
  return [...stores.filter(store => store.is_featured), ...stores.filter(store => !store.is_featured)].slice(0, limit);
}

export const NEIGHBOR_STORES = 8;

/**
 * As próximas lojas da lista, em roda: a última liga à primeira. Assim toda loja com cupom recebe
 * link de `limit` outras lojas, e não só da página /lojas.
 */
export function neighborStores<T extends StoreRef>(stores: T[], slug: string, limit = NEIGHBOR_STORES): T[] {
  const index = stores.findIndex(store => store.slug === slug);
  const others = index < 0 ? stores : [...stores.slice(index + 1), ...stores.slice(0, index)];
  return others.slice(0, limit);
}
