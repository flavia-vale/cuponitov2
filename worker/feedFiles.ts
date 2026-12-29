// Onde fica cada lista de ofertas gerada, para o gerador e para o Worker.
import { feedStoreForSlug } from '../src/lib/storeOffers';
import { sanitizeToken } from '../src/lib/groupJoinTracking';

export const GENERAL_FEED = '/_feed/geral.json';
export const groupFeedFile = (slug: string) => `/_feed/g-${slug}.json`;
export const storeFeedFile = (feedStore: string) => `/_feed/loja-${feedStore}.json`;

/** /achadinhos-hoje.json?loja=|g= → arquivo gerado. `null` = loja fora dos grupos (lista vazia). */
export function feedFile(params: URLSearchParams): string | null {
  if (params.has('loja')) {
    const store = feedStoreForSlug(params.get('loja'));
    return store ? storeFeedFile(store) : null;
  }
  const slug = sanitizeToken(params.get('g'));
  return slug ? groupFeedFile(slug) : GENERAL_FEED;
}
