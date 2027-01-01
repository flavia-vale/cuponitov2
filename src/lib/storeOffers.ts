// Ofertas dos grupos na página da loja (/desconto/*): as que saíram em qualquer grupo do Cuponito
// nos últimos dias e são daquela loja. Módulo puro: o prerender e o React (via
// /achadinhos-hoje.json?loja=) mostram a MESMA lista.

import { ACHADINHOS_FEED_PATH, formatOfferText, type GroupOffer } from './groupOfferFeed';
import { HOME_ROW_MIN, pickRowOffers } from './homeOfferRows';
import { primaryStoreSlug } from './liveStores';

/** Preço muda rápido: só as ofertas dos últimos 3 dias. */
export const STORE_OFFER_MAX_AGE_DAYS = 3;
export const STORE_OFFERS_MAX = 8;

/** Endereço da loja no site → nome dela no arquivo de ofertas (`group_offers.store`). */
const FEED_STORE_BY_SLUG: Record<string, string> = {
  'cupom-desconto-amazon': 'amazon',
  'cupom-desconto-mercado-livre': 'mercadolivre',
  'cupom-desconto-shopee': 'shopee',
  'cupom-desconto-magalu': 'magazineluiza',
  'cupom-desconto-magazine-luiza': 'magazineluiza',
  'cupom-desconto-shein': 'shein',
  'cupom-desconto-aliexpress': 'aliexpress',
  'cupom-desconto-aliexpress-br-latam': 'aliexpress',
  // Lojas da Awin chegam todas como `awin`: quem diz a loja é o texto da oferta.
  'cupom-desconto-kabum-br': 'awin:kabum',
  'cupom-desconto-nike-br': 'awin:loja oficial nike',
  'cupom-desconto-adidas-br': 'awin:loja oficial adidas',
};

/** Loja da Awin sai menos nos grupos que Amazon ou Shopee: janela maior. */
export const AWIN_STORE_OFFER_MAX_AGE_DAYS = 7;

/** O que buscar no arquivo de ofertas: a loja, a palavra no texto (só Awin) e a idade máxima. */
export function storeOffersSource(feedStore: string): { store: string; word: string | null; days: number } {
  const [store, word] = feedStore.split(':');
  return { store, word: word ?? null, days: word ? AWIN_STORE_OFFER_MAX_AGE_DAYS : STORE_OFFER_MAX_AGE_DAYS };
}

/** Loja que não sai nos grupos → null (a página nem consulta). */
export function feedStoreForSlug(storeSlug: string | null | undefined): string | null {
  return FEED_STORE_BY_SLUG[primaryStoreSlug(String(storeSlug ?? ''))] ?? null;
}

export function storeOffersFeedPath(storeSlug: string): string {
  return `${ACHADINHOS_FEED_PATH}?loja=${encodeURIComponent(storeSlug)}`;
}

export function storeOffersHeading(storeName: string): string {
  return `Ofertas ${storeName} que saíram nos grupos`;
}

/** Com foto e preço, sem repetir produto (o mesmo sai em mais de um grupo). Poucas = nenhuma. */
export function pickStoreOffers(offers: GroupOffer[]): GroupOffer[] {
  const seen = new Set<string>();
  const unique = pickRowOffers([], offers, () => true, offers.length).filter(offer => {
    const title = formatOfferText(offer.text).title.toLowerCase();
    if (seen.has(title)) return false;
    seen.add(title);
    return true;
  });
  return unique.length < HOME_ROW_MIN ? [] : unique.slice(0, STORE_OFFERS_MAX);
}
