import { useQuery } from '@tanstack/react-query';
import { HOME_OFFERS_PATH, parseHomeOfferRows, type HomeOfferRow } from '@/lib/homeOfferRows';

/** Faixas de ofertas por assunto da home (lidas pelo /ofertas-home.json, mesma origem). Falha = nenhuma faixa. */
export function useHomeOfferRows() {
  return useQuery<HomeOfferRow[]>({
    queryKey: ['home-offer-rows'],
    queryFn: async () => {
      try {
        const response = await fetch(HOME_OFFERS_PATH, { headers: { Accept: 'application/json' } });
        if (!response.ok) return [];
        return parseHomeOfferRows(await response.json());
      } catch {
        return [];
      }
    },
    staleTime: 5 * 60 * 1000,
  });
}
