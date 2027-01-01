import { useQuery } from '@tanstack/react-query';
import { readClicksSince } from './clickRows';
import type { Tables } from '@/integrations/supabase/types';

export type GroupJoinClick = Tables<'group_join_clicks'>;

/** Cliques no botão do grupo dos últimos `days` dias (aba Captação; leitura só para logado). */
export function useGroupJoinClicks(days: number) {
  return useQuery<GroupJoinClick[]>({
    queryKey: ['group-join-clicks', days],
    queryFn: () => readClicksSince<GroupJoinClick>('group_join_clicks', days),
    staleTime: 5 * 60 * 1000,
  });
}
