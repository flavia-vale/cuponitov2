import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useStoreBrands } from '@/hooks/useStoreBrands';
import { notExpiredFilter } from '@/lib/couponValidity';
import { liveStores, type LiveCouponRef } from '@/lib/liveStores';

const PAGE_SIZE = 1000;
const MAX_PAGES = 5;

async function fetchLiveCouponRefs(): Promise<LiveCouponRef[] | null> {
  const rows: LiveCouponRef[] = [];
  const filter = notExpiredFilter();
  for (let page = 0; page < MAX_PAGES; page += 1) {
    const { data, error } = await supabase
      .from('coupons')
      .select('store, store_id, category')
      .eq('status', true)
      .or(filter)
      .order('id')
      .range(page * PAGE_SIZE, (page + 1) * PAGE_SIZE - 1);
    if (error) throw error;
    rows.push(...((data ?? []) as LiveCouponRef[]));
    if (!data || data.length < PAGE_SIZE) return rows;
  }
  return null;
}

/** Lojas com cupom ativo: a mesma lista do HTML do servidor (`fetchLiveStores`). */
export function useLiveStores() {
  const { data: brands, isLoading: brandsLoading } = useStoreBrands();
  const { data: coupons, isLoading: couponsLoading } = useQuery({
    queryKey: ['live-coupon-refs'],
    queryFn: fetchLiveCouponRefs,
    staleTime: 5 * 60 * 1000,
  });
  const isLoading = brandsLoading || couponsLoading;
  // Enquanto carrega, vazio: mostrar tudo e depois tirar loja da tela pisca. Se a leitura falhar, mostra todas.
  const stores = useMemo(() => (isLoading ? [] : liveStores(brands ?? [], coupons)), [isLoading, brands, coupons]);
  return { stores, isLoading };
}
