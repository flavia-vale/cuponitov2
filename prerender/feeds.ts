// As listas de ofertas que o React lê, gravadas como arquivo por scripts/gerar-paginas.ts.
import { fetchGroupOffers, fetchGroupPage, fetchGroupSettings } from './data';
import { offersForGroupPage, offersForPage } from './page';
import { isOffersPage, resolveJoinUrl } from '../src/lib/whatsappGroup';
import type { GroupOffer } from '../src/lib/groupOfferFeed';

/** Ofertas do grupo daquela página (o link dela decide o feed); sem página, as do grupo geral. */
export async function groupFeed(groupSlug: string | null): Promise<GroupOffer[]> {
  const [{ globalJoinUrl }, page] = await Promise.all([
    fetchGroupSettings(),
    groupSlug ? fetchGroupPage(groupSlug) : Promise.resolve(null),
  ]);
  const joinUrl = resolveJoinUrl(page ?? null, globalJoinUrl);
  // Página de ofertas: o mesmo arquivo + feed do HTML gerado (React e HTML iguais).
  if (!page) return fetchGroupOffers(joinUrl);
  return isOffersPage(page) ? offersForPage(page, joinUrl) : offersForGroupPage(page, joinUrl);
}
