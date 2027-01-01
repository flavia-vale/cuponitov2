import { useQuery } from '@tanstack/react-query';
import { readClicksSince } from './clickRows';

export interface OfferClick {
  id: number;
  created_at: string;
  store: string | null;
  group_slug: string | null;
  origin: string | null;
  page_path: string | null;
  device: string;
  source: string | null;
}

/**
 * Cliques em "Ver oferta" dos últimos `days` dias (aba "Cliques em cupom"; leitura só para logado).
 */
export function useOfferClicks(days: number) {
  return useQuery<OfferClick[]>({
    queryKey: ['offer-clicks', days],
    queryFn: () =>
      readClicksSince<OfferClick>('offer_clicks', days, 'id,created_at,store,group_slug,origin,page_path,device,source'),
    staleTime: 5 * 60 * 1000,
  });
}
