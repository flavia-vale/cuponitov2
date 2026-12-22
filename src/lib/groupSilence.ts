import { offerFeedSlug, type LatestOfferRow } from './groupOfferFeed';
import { DEFAULT_JOIN_URL, isDirectoryPage, safeExternalUrl, type WhatsappGroupPageData } from './whatsappGroup';

export const SILENCE_HOURS = 24;

export interface SilentGroup {
  feed: string;
  name: string;
  /** null = nenhuma oferta nos últimos 7 dias (a view só guarda esse período). */
  lastSentAt: string | null;
  /** Volume informado no painel ("cerca de 2 ofertas por semana"): grupo de pouco volume pode estar normal. */
  volume: string | null;
}

type GroupPage = Pick<WhatsappGroupPageData, 'join_url' | 'group_name' | 'offer_volume' | 'page_type'>;

/**
 * Grupos sem oferta há mais de `hours` horas, um por feed (várias páginas usam o mesmo grupo),
 * do mais parado ao mais recente. Sem nenhuma leitura (`rows` vazio) não há como afirmar nada: lista vazia.
 */
export function silentGroups(
  pages: GroupPage[],
  globalJoinUrl: string | null,
  globalName: string,
  rows: Array<Pick<LatestOfferRow, 'feed_slug' | 'sent_at'>>,
  now: Date = new Date(),
  hours = SILENCE_HOURS
): SilentGroup[] {
  if (rows.length === 0) return [];
  const lastByFeed = new Map(rows.map(row => [row.feed_slug, row.sent_at]));
  const limit = now.getTime() - hours * 3_600_000;
  const silent = new Map<string, SilentGroup>();
  for (const page of pages) {
    if (isDirectoryPage(page)) continue;
    const ownUrl = safeExternalUrl(page.join_url);
    const feed = offerFeedSlug(ownUrl ?? safeExternalUrl(globalJoinUrl) ?? DEFAULT_JOIN_URL);
    if (!feed || silent.has(feed)) continue;
    const lastSentAt = lastByFeed.get(feed) ?? null;
    if (lastSentAt && Date.parse(lastSentAt) >= limit) continue;
    silent.set(feed, {
      feed,
      name: (ownUrl && page.group_name?.trim()) || (ownUrl ? feed : globalName),
      lastSentAt,
      volume: (ownUrl && page.offer_volume?.trim()) || null,
    });
  }
  const time = (group: SilentGroup) => (group.lastSentAt ? Date.parse(group.lastSentAt) : 0);
  return [...silent.values()].sort((a, b) => time(a) - time(b));
}
