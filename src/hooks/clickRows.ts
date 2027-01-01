import { supabase } from '@/integrations/supabase/client';
import { READ_PAGE_SIZE, readAllRows } from '@/lib/readAllRows';

type ClickTable = 'group_join_clicks' | 'coupon_clicks' | 'offer_clicks';

/** Todos os cliques dos últimos `days` dias, sem o corte de 1.000 linhas do Supabase. */
export function readClicksSince<T extends { id: number }>(table: ClickTable, days: number, columns = '*'): Promise<T[]> {
  const since = new Date(Date.now() - days * 86_400_000).toISOString();
  // `offer_clicks` ainda não está nos tipos gerados: consulta sem tipo.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const client = supabase as unknown as { from: (name: string) => any };
  return readAllRows<T>(async beforeId => {
    let query = client.from(table).select(columns).gte('created_at', since);
    if (beforeId !== null) query = query.lt('id', beforeId);
    const { data, error } = await query.order('id', { ascending: false }).limit(READ_PAGE_SIZE);
    if (error) throw error;
    return (data ?? []) as T[];
  });
}
