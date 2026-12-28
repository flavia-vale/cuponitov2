import { useQuery } from '@tanstack/react-query';
import { readClicksSince } from './clickRows';
import type { Tables } from '@/integrations/supabase/types';

export type CouponClick = Tables<'coupon_clicks'>;

/** Cliques em cupom dos últimos `days` dias (aba "Cliques em cupom"; leitura só para logado). */
export function useCouponClicks(days: number) {
  return useQuery<CouponClick[]>({
    queryKey: ['coupon-clicks', days],
    queryFn: () => readClicksSince<CouponClick>('coupon_clicks', days),
    staleTime: 5 * 60 * 1000,
  });
}
