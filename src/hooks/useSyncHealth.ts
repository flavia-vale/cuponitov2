import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { accountsFailingInARow, type FailingAccount, type SyncLogLite } from '@/lib/syncHealth';

/** Contas de afiliado cujas 3 últimas sincronizações (7 dias) deram erro. */
export function useSyncHealth() {
  return useQuery<FailingAccount[]>({
    queryKey: ['sync-health'],
    queryFn: async () => {
      const since = new Date(Date.now() - 7 * 86_400_000).toISOString();
      const { data, error } = await supabase
        .from('sync_logs')
        .select('account_id, started_at, status, error_message')
        .gte('started_at', since)
        .order('started_at', { ascending: false })
        .limit(300);
      if (error) throw error;
      return accountsFailingInARow((data ?? []) as SyncLogLite[]);
    },
    staleTime: 5 * 60 * 1000,
  });
}
