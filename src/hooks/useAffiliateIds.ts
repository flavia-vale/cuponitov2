import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { parseAffiliateIds, type AffiliateIds } from '@/lib/affiliateIds';

const KEY = 'affiliate_ids';

/** IDs de afiliado da conta (site_settings.affiliate_ids). */
export function useAffiliateIds() {
  return useQuery<AffiliateIds>({
    queryKey: ['affiliate-ids'],
    queryFn: async () => {
      const { data, error } = await supabase.from('site_settings').select('value').eq('key', KEY).maybeSingle();
      if (error) throw error;
      return parseAffiliateIds(data?.value);
    },
    staleTime: 30 * 60 * 1000,
  });
}

export function useUpdateAffiliateIds() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (ids: AffiliateIds) => {
      const value = parseAffiliateIds(ids);
      const { error } = await supabase
        .from('site_settings')
        .upsert(
          { key: KEY, value: value as never, description: 'IDs de afiliado da conta: a tag da Amazon vai em todo clique', updated_at: new Date().toISOString() },
          { onConflict: 'key' }
        );
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['affiliate-ids'] }),
  });
}
