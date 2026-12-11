import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import type { Tables } from '@/integrations/supabase/types';
import { notExpiredFilter } from '@/lib/couponValidity';

export type Coupon = Tables<'coupons'>;

export const COUPON_COLUMNS = 'id, code, title, description, discount, link, store, store_id, category, expiry, expiry_text, is_flash, is_featured, status, success_rate, updated_at, created_at';

/** O cupom como as listas leem (só as COUPON_COLUMNS): é o que o admin passa para editar. */
export type CouponRow = Pick<Coupon,
  'id' | 'code' | 'title' | 'description' | 'discount' | 'link' | 'store' | 'store_id' | 'category' |
  'expiry' | 'expiry_text' | 'is_flash' | 'is_featured' | 'status' | 'success_rate' | 'updated_at' | 'created_at'>;

export function useCoupons() {
  return useQuery<Coupon[]>({
    queryKey: ['coupons'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('coupons')
        .select(COUPON_COLUMNS)
        .eq('status', true)
        .or(notExpiredFilter())
        .order('is_flash', { ascending: false })
        .order('updated_at', { ascending: false })
        .limit(300);
      if (error) throw error;
      return (data as Coupon[]) || [];
    },
    staleTime: 5 * 60 * 1000,
  });
}
