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
interface MainRule {
  match?: RegExp;
  not?: RegExp;
  minPrice: number;
  /** Peça também é produto principal (SSD, memória): não aplica o filtro de acessório. */
  parts?: boolean;
  /** Grupo de vários assuntos: alterna os tipos achados por `match`, para não sair só monitor. */
  variety?: boolean;
  /** Página de cupom: o principal é o cupom, com ou sem preço. */
  coupons?: boolean;
}

const MAIN_RULES: Record<string, MainRule> = {
  celular: {
    match: /\b(?:celular|smartphone|galaxy [asmz]\d+|redmi|poco|moto [ge]\d+|motorola|realme|iphone)\b/,
    not: /\b(?:watch\w*|smartwatch|smartband|fit ?\d|tab|tablet|buds\w*|fone|power bank|controle|suporte)\b/,
    minPrice: 400,
  },
  'pc-gamer': {
    match: /\b(?:placa de video|gpu|processador|ssd|placa mae|memoria ram|notebook|monitor|playstation ?5|ps5|nintendo switch|xbox)\b/,
    not: /\b(?:suportes?|tampas?|case|capas?|controles?|controller|jogo|jogos|midia|edition|base|estojo|volante)\b/,
    minPrice: 200,
    parts: true,
    variety: true,
  },
  cupons: { match: /\bcupo(?:m|ns)\b/, minPrice: 0, coupons: true },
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

/** "Válido até 30/11" numa mensagem de 25/12: já saiu vencido. Sem ano no texto, vale a data mais perto do envio. */
export function isExpiredCoupon(offer: GroupOffer, now: Date = new Date()): boolean {
  const match = /v[aá]lido at[eé] (\d{2})\/(\d{2})/i.exec(offer.text);
  if (!match) return false;
  const sent = offer.sentAt ? new Date(offer.sentAt) : now;
  let end = Date.UTC(sent.getUTCFullYear(), Number(match[2]) - 1, Number(match[1]) + 1, 3);
  if (end < sent.getTime() - 180 * DAY_MS) end = Date.UTC(sent.getUTCFullYear() + 1, Number(match[2]) - 1, Number(match[1]) + 1, 3);
  return end < now.getTime();
}

/** A oferta é o produto da página, com preço, e não um acessório nem um cupom? */
export function isMainOffer(offer: GroupOffer, pageSlug: string, terms: string[]): boolean {
  const rule = MAIN_RULES[pageSlug];
  if (rule?.coupons) return Boolean(rule.match?.test(normalize(offer.text)));
  const price = formatOfferText(offer.text).price;
  if (!price) return false;
  const title = normalize(rowOfferTitle(offer.text));
  if (/^cupo(?:m|ns)\b/.test(title) ) return false;
  // Só nas páginas com regra: em acessórios para carro, o suporte É o produto.
  if (rule && ((!rule.parts && ACCESSORY.test(title)) || priceValue(price) < rule.minPrice || rule.not?.test(title))) return false;
  if (rule?.match) return rule.match.test(title);
  return terms.length === 0 || terms.some(term => title.includes(term));
}

/** Uma de cada tipo por vez, na ordem em que os tipos apareceram; dentro do tipo, da mais nova à mais antiga. */
function alternateKinds(offers: GroupOffer[], match: RegExp): GroupOffer[] {
  const kinds = new Map<string, GroupOffer[]>();
  for (const offer of offers) {
    const kind = (match.exec(normalize(rowOfferTitle(offer.text)))?.[0] ?? '').replace('gpu', 'placa de video').replace(/^playstation ?5$/, 'ps5');
    kinds.set(kind, [...(kinds.get(kind) ?? []), offer]);
  }
  const lists = [...kinds.values()];
  const rounds = Math.max(0, ...lists.map(list => list.length));
  return Array.from({ length: rounds }, (_, i) => lists.flatMap(list => list.slice(i, i + 1))).flat();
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
    if (MAIN_RULES[pageSlug]?.coupons && isExpiredCoupon(offer, now)) continue;
    const main = isMainOffer(offer, pageSlug, terms);
    // Sem data = feed ao vivo, que só traz as recentes. A lista vem da mais nova: a semana já está em tiers[0].
    const old = olderThan(offer, main && MAIN_RULES[pageSlug] && tiers[0].length < ENOUGH_MAIN ? MAIN_EXTRA_DAYS : FRESH_DAYS);
    tiers[(old ? 2 : 0) + (main ? 0 : 1)].push(offer);
  }
  if (MAIN_RULES[pageSlug]?.variety) tiers[0] = alternateKinds(tiers[0], MAIN_RULES[pageSlug].match!);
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

/** Ofertas na página do grupo: as primeiras são o motivo para entrar. */
export const GROUP_PAGE_OFFERS = 8;

export function groupOffersHeading(offers: GroupOffer[], now: Date = new Date()): string {
  return offersHeading(offers, now) === 'Ofertas de hoje' ? 'Saiu no grupo hoje' : 'Saiu no grupo nos últimos dias';
}
