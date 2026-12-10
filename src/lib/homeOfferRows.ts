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
 * Ofertas que cabem no card da home: com foto e com preço "por" reconhecido. As mais novas
 * primeiro, sem link repetido, no máximo `max`.
 */
export function pickRowOffers(live: GroupOffer[], archived: GroupOffer[], max = HOME_ROW_MAX): GroupOffer[] {
  const merged = mergeOffers(recentOffers(live), recentOffers(archived), 80);
  return merged.filter(offer => offer.image && formatOfferText(offer.text).price && isProductOffer(offer.text)).slice(0, max);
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
