import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import type { Tables } from '@/integrations/supabase/types';
import { currentCoupons, notExpiredFilter } from '@/lib/couponValidity';

export type Coupon = Tables<'coupons'>;

export const COUPON_COLUMNS = 'id, code, title, description, discount, link, store, store_id, category, start_date, expiry, expiry_text, is_flash, is_featured, status, success_rate, updated_at, created_at';

/** Colunas do selo (migration 20261211160000). Antes dela não existem no banco. */
export const COUPON_COLUMNS_WITH_SEAL = `${COUPON_COLUMNS}, verified_at, last_seen_at`;

type CouponQueryResult = { data: unknown; error: { code?: string; message?: string } | null };

/**
 * Lê cupons com as colunas do selo; se o banco ainda não tem a migration (erro 42703, coluna
 * inexistente) repete sem elas. É o único lugar que sabe disso. Sem join com `stores` (ver CLAUDE.md).
 */
export async function selectCouponsWithFallback(build: (columns: string) => PromiseLike<CouponQueryResult>): Promise<Coupon[]> {
  const first = await build(COUPON_COLUMNS_WITH_SEAL);
  if (!first.error) return (first.data as Coupon[]) || [];
  if (first.error.code !== '42703') throw first.error;
  const retry = await build(COUPON_COLUMNS);
  if (retry.error) throw retry.error;
  return (retry.data as Coupon[]) || [];
}

/** O cupom como as listas leem (só as COUPON_COLUMNS): é o que o admin passa para editar. */
export type CouponRow = Pick<Coupon,
  'id' | 'code' | 'title' | 'description' | 'discount' | 'link' | 'store' | 'store_id' | 'category' |
  'expiry' | 'expiry_text' | 'is_flash' | 'is_featured' | 'status' | 'success_rate' | 'updated_at' | 'created_at'>;

export function useCoupons() {
  return useQuery<Coupon[]>({
    queryKey: ['coupons'],
    queryFn: () =>
      selectCouponsWithFallback(columns =>
        supabase
          .from('coupons')
          .select(columns)
          .eq('status', true)
          .or(notExpiredFilter())
          .order('is_flash', { ascending: false })
          .order('updated_at', { ascending: false })
          .limit(300)
      ).then(coupons => currentCoupons(coupons)),
    staleTime: 5 * 60 * 1000,
  });
}
