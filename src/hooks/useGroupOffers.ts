import { useQuery } from '@tanstack/react-query';
import { groupOffersFeedPath, parseGroupOffers, type GroupOffer } from '@/lib/groupOfferFeed';
import { feedStoreForSlug, storeOffersFeedPath } from '@/lib/storeOffers';

/** Falha = lista vazia: o bloco de ofertas some, a página continua. */
async function readOffers(path: string): Promise<GroupOffer[]> {
  try {
    const response = await fetch(path, { headers: { Accept: 'application/json' } });
    return response.ok ? parseGroupOffers(await response.json()) : [];
  } catch {
    return [];
  }
}

/**
 * Ofertas reais que saíram no grupo (lidas pelo /achadinhos-hoje.json, mesma origem).
 * Com `groupSlug`, as do grupo daquela página (nicho).
 */
export function useGroupOffers(groupSlug?: string | null) {
  return useQuery<GroupOffer[]>({
    queryKey: ['group-offers', groupSlug ?? null],
    queryFn: () => readOffers(groupOffersFeedPath(groupSlug)),
    staleTime: 5 * 60 * 1000,
  });
}

/** Ofertas de uma loja em todos os grupos (página /desconto/*). Loja fora dos grupos: não consulta. */
export function useStoreOffers(storeSlug?: string | null) {
  return useQuery<GroupOffer[]>({
    queryKey: ['store-offers', storeSlug ?? null],
    queryFn: () => readOffers(storeOffersFeedPath(storeSlug!)),
    enabled: Boolean(feedStoreForSlug(storeSlug)),
    staleTime: 5 * 60 * 1000,
  });
}
