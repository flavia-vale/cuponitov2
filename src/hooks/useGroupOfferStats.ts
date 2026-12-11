import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import type { OfferStatsRow } from '@/lib/groupOfferFeed';

/**
 * Ofertas dos últimos 7 dias por grupo (view `group_offer_stats`, migration 20261211170000), para o
 * diretório. Sem a view (migration ainda não rodou) → lista vazia e a página sai como antes.
 */
export function useGroupOfferStats() {
  return useQuery<OfferStatsRow[]>({
    queryKey: ['group-offer-stats'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('group_offer_stats')
        .select('feed_slug, offers_7d, first_sent_at, last_sent_at');
      if (error) return [];
      return (data ?? []).map(row => ({ ...row, offers_7d: row.offers_7d ?? 0 })) as OfferStatsRow[];
    },
    staleTime: 5 * 60 * 1000,
  });
}
