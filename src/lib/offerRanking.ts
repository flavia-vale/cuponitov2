// Ordem das ofertas nas páginas /ofertas/* e nas páginas de grupo: o produto que a pessoa veio procurar
// primeiro (console antes de suporte, notebook antes de memória RAM), sem repetir o mesmo anúncio.
// Na Black Friday os cliques de /ofertas/ps5 acompanharam o console. Módulo puro: o Edge ordena e o React
// recebe a lista pronta, então HTML do servidor e tela mostram a mesma ordem.

import { formatOfferText, parseOfferTerms, priceValue, type GroupOffer } from './groupOfferFeed';
import { rowOfferTitle } from './homeOfferRows';

const DAY_MS = 86_400_000;
/** Até este prazo a oferta é "da semana"; passado dele, só completa página com pouca oferta. */
export const FRESH_DAYS = 7;
/** Aparelho caro sai pouco nos grupos: com poucos na semana, os de até 14 dias vêm antes dos acessórios. */
export const MAIN_EXTRA_DAYS = 14;
export const ENOUGH_MAIN = 6;
/** Com esta quantidade de ofertas da semana, as mais velhas saem: o preço delas já não vale. */
export const ENOUGH_FRESH = 12;
export const PAGE_OFFERS_MAX = 40;
/** Ofertas antes do botão do grupo: a pessoa vê o que procurou na primeira tela. */
export const OFFERS_BEFORE_GROUP = 3;

/** Produto principal da página: o preço mínimo separa o aparelho do acessório que cita o nome dele. */
const MAIN_RULES: Record<string, { match?: RegExp; not?: RegExp; minPrice: number }> = {
  notebook: { minPrice: 900 },
  ps5: { match: /\b(?:console|playstation ?5|ps5)\b/, not: /\b(?:portal|vr2|guitar)\b/, minPrice: 2500 },
  celulares: { not: /\b(?:watch\w*|smartwatch|fit ?\d|tab|tablet|buds\w*|fone|power bank)\b/, minPrice: 400 },
  iphone: { minPrice: 1500 },
  tv: { match: /\b(?:tv|televis\w+)\b/, not: /\b(?:box|stick|antena|soundbar|base)\b/, minPrice: 500 },
  geladeira: { not: /\b(?:pote|marmita)\b/, minPrice: 500 },
  'maquina-de-lavar': { not: /\b(?:pressao|alt pre\w*|wap|karch\w*|\d{4}w)\b/, minPrice: 300 },
  'ar-condicionado': { not: /\bventilador\b/, minPrice: 500 },
  microondas: { minPrice: 250 },
  sofa: { minPrice: 250 },
  colchao: { minPrice: 150 },
  perfume: { match: /\b(?:perfume|eau|parfum|edp|edt|colonia|body splash)\b/, not: /\b(?:sabao|amaciante|desinfetante|difusor)\b/, minPrice: 20 },
  'presentes-de-natal': { not: /\b(?:sabao|amaciante|desinfetante)\b/, minPrice: 0 },
  maquiagem: {
    match: /\b(?:maquiagem|batom|rimel|mascara de cilios|base|blush|corretivo|paleta|delineador|gloss|po compacto|sombras?|primer)\b/,
    not: /\b(?:organizador|led|ring|tripe|cadeira|poltrona|shampoo|tintura)\b/,
    minPrice: 0,
  },
  capacete: { match: /^(?:\S+ ){0,2}capacetes?\b/, minPrice: 80 },
  pneu: { match: /\bpneus?\b/, not: /\b(?:reparador\w*|espatulas?)\b/, minPrice: 100 },
  racao: { match: /\bracao\b/, minPrice: 0 },
  whey: { match: /\bwhey\b/, minPrice: 40 },
  'impressora-3d': { match: /\bimpressora/, not: /\b(?:filamento|hotend)\b/, minPrice: 800 },
};

const ACCESSORY = /^(?:kit |par |\d+ )*(?:\S+ ){0,2}(?:suportes?|capas?|capinhas?|cases?|peliculas?|carregador(?:es)?|cabos?|mochilas?|memorias?|ssd|coolers?|controles?|painel|racks?|adaptador(?:es)?|tampas?|bolsas?|maletas?|limpa|organizador(?:es)?)\b/;

const normalize = (value: string) => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[®™©]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();

/** A oferta é o produto da página, com preço, e não um acessório nem um cupom? */
export function isMainOffer(offer: GroupOffer, pageSlug: string, terms: string[]): boolean {
  const price = formatOfferText(offer.text).price;
  if (!price) return false;
  const title = normalize(rowOfferTitle(offer.text));
  if (/^cupo(?:m|ns)\b/.test(title) ) return false;
  // Só nas páginas com regra: em acessórios para carro, o suporte É o produto.
  const rule = MAIN_RULES[pageSlug];
  if (rule && (ACCESSORY.test(title) || priceValue(price) < rule.minPrice || rule.not?.test(title))) return false;
  if (rule?.match) return rule.match.test(title);
  return terms.length === 0 || terms.some(term => title.includes(term));
}

/**
 * Produto principal da semana (com poucos, o de até 14 dias) → outras da semana → principal mais velho →
 * resto; dentro de cada faixa, da mais nova à mais antiga. O mesmo anúncio (loja + nome) aparece uma vez, o mais recente.
 */
export function rankPageOffers(
  offers: GroupOffer[],
  { pageSlug, offerTerms = null, max = PAGE_OFFERS_MAX, now = new Date() }: { pageSlug: string; offerTerms?: string | null; max?: number; now?: Date }
): GroupOffer[] {
  const terms = parseOfferTerms(offerTerms);
  const time = (offer: GroupOffer) => (offer.sentAt ? Date.parse(offer.sentAt) : 0);
  const olderThan = (offer: GroupOffer, days: number) => Boolean(offer.sentAt) && time(offer) < now.getTime() - days * DAY_MS;
  const seen = new Set<string>();
  const tiers: GroupOffer[][] = [[], [], [], []];
  for (const offer of [...offers].sort((a, b) => time(b) - time(a))) {
    const key = `${offer.store ?? ''}|${normalize(rowOfferTitle(offer.text)).slice(0, 60)}`;
    if (seen.has(key)) continue;
    seen.add(key);
    const main = isMainOffer(offer, pageSlug, terms);
    // Sem data = feed ao vivo, que só traz as recentes. A lista vem da mais nova: a semana já está em tiers[0].
    const old = olderThan(offer, main && MAIN_RULES[pageSlug] && tiers[0].length < ENOUGH_MAIN ? MAIN_EXTRA_DAYS : FRESH_DAYS);
    tiers[(old ? 2 : 0) + (main ? 0 : 1)].push(offer);
  }
  const fresh = [...tiers[0], ...tiers[1]];
  return (fresh.length >= ENOUGH_FRESH ? fresh : [...fresh, ...tiers[2], ...tiers[3]]).slice(0, max);
}

/** Data da oferta mais nova da lista (a primeira já não é, necessariamente, a mais nova). */
export function newestOfferDate(offers: GroupOffer[]): string | null {
  return offers.reduce<string | null>((newest, { sentAt }) => (sentAt && (!newest || Date.parse(sentAt) > Date.parse(newest)) ? sentAt : newest), null);
}

const SAO_PAULO_DAY = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo' });

/** "Ofertas de hoje" só quando as três primeiras saíram hoje; senão, "Últimas ofertas". */
export function offersHeading(offers: GroupOffer[], now: Date = new Date()): string {
  const today = SAO_PAULO_DAY.format(now);
  const top = offers.slice(0, OFFERS_BEFORE_GROUP);
  return top.length > 0 && top.every(offer => offer.sentAt && SAO_PAULO_DAY.format(new Date(offer.sentAt)) === today) ? 'Ofertas de hoje' : 'Últimas ofertas';
}
