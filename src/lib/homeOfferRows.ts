// Faixas de ofertas por assunto na home ("Ofertas de tech hoje", "Ofertas para bebês hoje"…).
//
// Cada faixa é uma página do grupo (`whatsapp_group_pages`) com `home_row_title` preenchido no
// painel (Grupos do WhatsApp). As ofertas saem do grupo de nicho dela, as mesmas das páginas
// /ofertas/*: feed ao vivo + arquivo dos últimos 30 dias. O Edge monta todas as faixas numa
// resposta só (`/ofertas-home.json`) e o prerender usa a MESMA função: o React e o HTML do
// servidor mostram as mesmas ofertas. Módulo puro.

import { formatOfferText, mergeOffers, parseGroupOffers, recentOffers, type GroupOffer } from './groupOfferFeed';

export const HOME_OFFERS_PATH = '/ofertas-home.json';
/** Ofertas por faixa. */
export const HOME_ROW_MAX = 6;
/** Faixa com menos ofertas que isto não aparece (duas ofertas sozinhas parecem página quebrada). */
export const HOME_ROW_MIN = 3;
/** Lidas de cada grupo antes do filtro de assunto. */
export const HOME_ROW_CANDIDATES = 160;
/** A faixa diz "hoje": oferta mais velha que isto não entra. */
const HOME_ROW_DAYS = 14;

const plain = (value: string) => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();

/** Termos da faixa no painel: "fralda, carrinho de bebe, -cortina" (com `-` na frente = tira da faixa). */
export function parseRowTerms(raw: string | null | undefined): { include: string[]; exclude: string[] } {
  const terms = String(raw ?? '').split(',').map(term => plain(term)).filter(Boolean);
  return {
    include: terms.filter(term => !term.startsWith('-')),
    exclude: terms.filter(term => term.startsWith('-')).map(term => term.slice(1).trim()).filter(Boolean),
  };
}

/** O NOME do produto tem um termo da faixa no começo de uma palavra, e nenhum dos proibidos. */
export function matchesRowTerms(offer: GroupOffer, { include, exclude }: { include: string[]; exclude: string[] }): boolean {
  const title = ` ${plain(rowOfferTitle(offer.text)).replace(/[^a-z0-9-]+/g, ' ')}`;
  const has = (term: string) => title.includes(` ${term.replace(/[^a-z0-9-]+/g, ' ')}`);
  return include.some(has) && !exclude.some(has);
}

export interface HomeOfferRow {
  /** Página do grupo da faixa: o /ir confere a oferta no feed dela. */
  slug: string;
  title: string;
  /** Caminho da página completa ("Ver todas"). */
  href: string;
  offers: GroupOffer[];
}

/**
 * Nome do produto para o card: tira o gancho de venda que os grupos põem antes ("TÁ BARATO! Smart TV…",
 * "SÓ QUEM FOR RÁPIDO VAI PEGAR! Tênis…", "TA BARATOOOOO Smart TV…"). Só exibição.
 */
export function rowOfferTitle(raw: string): string {
  let title = formatOfferText(raw).title.trim();
  // Primeira frase curta terminada em ! ou ?: é o gancho.
  const hook = /^[^!?]{2,60}[!?]+\s+(?=\S)/.exec(title);
  if (hook && title.length - hook[0].length >= 10) title = title.slice(hook[0].length);
  // Sem pontuação: sequência de palavras TODAS em maiúsculas (2+ palavras, 10+ letras) antes do nome.
  const caps = /^((?:[A-ZÀ-Þ]{2,}[!?.,]*\s+){2,})(?=[A-ZÀ-Þ]?[a-zà-ÿ])/.exec(title);
  if (caps && caps[1].replace(/[^A-Za-zÀ-ÿ]/g, '').length >= 10 && title.length - caps[0].length >= 10) title = title.slice(caps[0].length);
  return title.replace(/^[\s,;:.\-–—|]+/, '').trim();
}

const brl = (value: string | null): number => {
  const n = Number(String(value ?? '').replace(/[^\d,]/g, '').replace(',', '.'));
  return Number.isFinite(n) ? n : 0;
};

/** Preço "de" só aparece se for maior que o "por" (o texto do grupo às vezes vem com o "de" errado). */
export function validOldPrice(oldPrice: string | null, price: string | null): string | null {
  return oldPrice && brl(oldPrice) > brl(price) ? oldPrice : null;
}

/** Texto que é cupom de loja ou aviso, não um produto: não vira card. */
function isProductOffer(raw: string): boolean {
  const title = rowOfferTitle(raw);
  return title.length >= 10 && !/^(?:cupom|cupons|por:?|de:?)\b/i.test(title);
}

/**
 * Ofertas que cabem no card da home: do assunto da faixa (`onTopic`), com foto e com preço "por"
 * reconhecido. As mais novas primeiro, sem produto repetido, no máximo `max`.
 */
export function pickRowOffers(
  live: GroupOffer[],
  archived: GroupOffer[],
  onTopic: (offer: GroupOffer) => boolean,
  max = HOME_ROW_MAX
): GroupOffer[] {
  const merged = mergeOffers(recentOffers(live, HOME_ROW_DAYS), recentOffers(archived, HOME_ROW_DAYS), HOME_ROW_CANDIDATES);
  const seen = new Set<string>();
  const out: GroupOffer[] = [];
  for (const offer of merged) {
    if (out.length >= max) break;
    if (!offer.image || !formatOfferText(offer.text).price || !isProductOffer(offer.text) || !onTopic(offer)) continue;
    // O mesmo produto sai várias vezes no grupo, com links diferentes: um card só, o mais novo.
    const key = plain(rowOfferTitle(offer.text));
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(offer);
  }
  return out;
}

/** Resposta de /ofertas-home.json (dado de fora) → só faixas com título, caminho interno e ofertas suficientes. */
export function parseHomeOfferRows(raw: unknown): HomeOfferRow[] {
  const rows = (raw as { rows?: unknown } | null)?.rows;
  if (!Array.isArray(rows)) return [];
  const out: HomeOfferRow[] = [];
  for (const item of rows) {
    if (!item || typeof item !== 'object') continue;
    const value = item as Record<string, unknown>;
    const slug = typeof value.slug === 'string' ? value.slug : '';
    const title = typeof value.title === 'string' ? value.title.trim() : '';
    const href = typeof value.href === 'string' && value.href.startsWith('/') && !value.href.startsWith('//') ? value.href : '';
    const offers = parseGroupOffers({ items: value.offers }, HOME_ROW_MAX);
    if (!slug || !title || !href || offers.length < HOME_ROW_MIN) continue;
    out.push({ slug, title, href, offers });
  }
  return out;
}
