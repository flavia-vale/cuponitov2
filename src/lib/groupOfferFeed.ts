// Ofertas reais que saíram no grupo, lidas do feed público do Link Inteligente
// (`<link do grupo>/ofertas.json`, servido pelo Espelha Grupos). Usadas na página
// /achadinhos-hoje e no bloco "Saiu no grupo hoje" das páginas do grupo.
// Módulo puro: o prerender do Edge e o React chegam à MESMA lista.

import { safeExternalUrl, type GroupOfferStats } from './whatsappGroup';

export const ACHADINHOS_PATH = '/achadinhos-hoje';
/** Mesma origem do site: o navegador lê por aqui (o feed do Link Inteligente não libera CORS). */
export const ACHADINHOS_FEED_PATH = '/achadinhos-hoje.json';

/** Feed de uma página de grupo (`?g=<slug>`): o link dela decide qual grupo. Sem slug, o grupo geral. */
export function groupOffersFeedPath(groupSlug?: string | null): string {
  return groupSlug ? `${ACHADINHOS_FEED_PATH}?g=${encodeURIComponent(groupSlug)}` : ACHADINHOS_FEED_PATH;
}

export interface GroupOffer {
  text: string;
  link: string;
  store: string | null;
  sentAt: string | null;
  /** Foto do produto na loja (feed do Espelha Grupos, `image`); só https. */
  image?: string | null;
}

/** Endereço de foto que pode ir para `<img src>`: só https, sem usuário/senha na URL. */
export function safeOfferImage(value: unknown): string | null {
  if (typeof value !== 'string' || !value.trim()) return null;
  try {
    const url = new URL(value.trim());
    if (url.protocol !== 'https:' || url.username || url.password) return null;
    return url.toString();
  } catch {
    return null;
  }
}

const FEED_HOSTS = new Set(['linkdivulgador.com.br', 'www.linkdivulgador.com.br', 'espelhagrupos.com.br', 'www.espelhagrupos.com.br']);

/**
 * Caminho do grupo depois de `/g/`: `promo-tech` (link antigo) ou `262/promo-pet` (link novo, com o
 * número da conta). Mesmo padrão do coletor `collect_group_offers()` no banco.
 */
const FEED_PATH = /^\/g\/((?:[0-9]{1,10}\/)?[a-z0-9-]{3,40})\/?$/;

/** Link Inteligente (`https://linkdivulgador.com.br/g/<slug>` ou `/g/<conta>/<slug>`) → endereço do feed; outro link → null. */
export function offerFeedUrl(joinUrl: string | null | undefined): string | null {
  const safe = safeExternalUrl(joinUrl);
  if (!safe) return null;
  const url = new URL(safe);
  const match = url.pathname.match(FEED_PATH);
  if (!FEED_HOSTS.has(url.host) || !match) return null;
  return `https://${url.host}/g/${match[1]}/ofertas.json`;
}

function normalizeText(value: string): string {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
}

/** Termos da página de ofertas ("fralda, fraldas") → lista normalizada, sem vazios. */
export function parseOfferTerms(raw: string | null | undefined): string[] {
  return String(raw ?? '')
    .split(',')
    .map(term => normalizeText(term.trim()))
    .filter(Boolean);
}

/** Ofertas cujo texto contém algum dos termos (sem acento, sem caixa). Sem termos = todas. */
export function filterOffersByTerms(offers: GroupOffer[], terms: string[]): GroupOffer[] {
  if (terms.length === 0) return offers;
  return offers.filter(offer => {
    const text = normalizeText(offer.text);
    return terms.some(term => text.includes(term));
  });
}

/** Link Inteligente → grupo no feed (`promo-tech` ou `262/promo-pet`); outro link → null. O arquivo de ofertas usa este valor. */
export function offerFeedSlug(joinUrl: string | null | undefined): string | null {
  const feedUrl = offerFeedUrl(joinUrl);
  return feedUrl ? (feedUrl.match(/\/g\/((?:[0-9]+\/)?[a-z0-9-]+)\/ofertas\.json$/)?.[1] ?? null) : null;
}

/**
 * Termo da página → padrão do filtro `ilike` no arquivo (`text_norm`): só letras, números e `-`,
 * espaços viram `*`. Sem caractere reservado do PostgREST. Termo vazio → null.
 */
export function archiveTermPattern(term: string): string | null {
  const words = normalizeText(term)
    .split(/[^a-z0-9-]+/)
    .filter(Boolean);
  return words.length ? `*${words.join('*')}*` : null;
}

/**
 * Feed ao vivo + arquivo: sem repetir link, do mais novo ao mais antigo (sem data vai para o fim),
 * no máximo `max`.
 */
export function mergeOffers(live: GroupOffer[], archived: GroupOffer[], max = 40): GroupOffer[] {
  const seen = new Set<string>();
  const merged: GroupOffer[] = [];
  for (const offer of [...live, ...archived]) {
    if (seen.has(offer.link)) continue;
    seen.add(offer.link);
    merged.push(offer);
  }
  const time = (offer: GroupOffer) => (offer.sentAt ? Date.parse(offer.sentAt) : 0);
  return merged.sort((a, b) => time(b) - time(a)).slice(0, max);
}

/**
 * Link do Mercado Livre montado por fora (`matt_word`/`matt_tool` pendurado no endereço do produto): desde
 * 18/12/2026 o ML só aceita o link gerado por ele (`meli.la`), e o clique neste pode não pagar comissão.
 * `/social/` e `/sec/` são endereços do próprio ML, e o destino do `meli.la` leva `ref`.
 */
export function isUnofficialMercadoLivreLink(link: string): boolean {
  try {
    const url = new URL(link);
    if (!/(^|\.)mercadoli[vb]re\.com(\.[a-z]{2})?$/i.test(url.hostname)) return false;
    if (/^\/(social|sec)\//i.test(url.pathname) || url.searchParams.has('ref')) return false;
    return url.searchParams.has('matt_word') || url.searchParams.has('matt_tool');
  } catch {
    return false;
  }
}

/** Filtro do PostgREST: o mesmo corte na consulta, para a lista não encolher depois do `limit`. */
export const OFFICIAL_LINK_FILTER = 'link=not.like.*matt_word=*';

// Caracteres invisíveis que alguns grupos põem entre as letras, inclusive frases inteiras escondidas (U+E0000 a
// U+E007F, "tags"): quem lê não vê, mas o buscador e a IA leem. O último trecho é metade de um emoji cortado.
const INVISIBLE_RE = /[\u{200B}\u{200C}\u{200E}\u{200F}\u{2060}-\u{2064}\u{FEFF}\u{E0000}-\u{E007F}]|\p{Surrogate}/gu;

/** Resposta do feed (dado de fora) → só itens com texto e link http(s), sem link do ML que não paga comissão. */
export function parseGroupOffers(raw: unknown, max = 40): GroupOffer[] {
  const items = (raw as { items?: unknown } | null)?.items;
  if (!Array.isArray(items)) return [];
  const offers: GroupOffer[] = [];
  for (const item of items) {
    if (!item || typeof item !== 'object') continue;
    const value = item as Record<string, unknown>;
    const text = typeof value.text === 'string' ? value.text.replace(INVISIBLE_RE, '').trim().slice(0, 240).replace(INVISIBLE_RE, '') : '';
    const link = safeExternalUrl(typeof value.link === 'string' ? value.link : null);
    if (!text || !link || isUnofficialMercadoLivreLink(link)) continue;
    const sentAt = typeof value.sentAt === 'string' && !Number.isNaN(Date.parse(value.sentAt)) ? value.sentAt : null;
    offers.push({ text, link, store: typeof value.store === 'string' ? value.store : null, sentAt, image: safeOfferImage(value.image) });
    if (offers.length >= max) break;
  }
  return offers;
}

const STORE_LABELS: Record<string, string> = {
  shopee: 'Shopee',
  mercadolivre: 'Mercado Livre',
  'mercado-livre': 'Mercado Livre',
  amazon: 'Amazon',
  magalu: 'Magalu',
  magazineluiza: 'Magalu',
  shein: 'Shein',
  aliexpress: 'AliExpress',
  awin: 'Loja parceira',
  rakuten: 'Loja parceira',
  lomadee: 'Loja parceira',
};

export function storeLabel(store: string | null | undefined, text?: string): string {
  // "amazon+amazon" (mensagem com dois links): vale a loja do primeiro.
  const key = String(store ?? '').split('+')[0].trim().toLowerCase();
  if (!key || key === 'unknown' || key === 'nolink') return 'Oferta';
  // A Awin junta várias lojas; quando a mensagem diz que é KaBuM!, vale o nome dela.
  if (key === 'awin' && /kabum/i.test(text ?? '')) return 'KaBuM!';
  return STORE_LABELS[key] ?? key.charAt(0).toUpperCase() + key.slice(1);
}

/** Texto do botão da oferta: diz a loja que vai abrir ("Ver no Mercado Livre"). */
export function offerButtonLabel(store: string | null | undefined, text?: string): string {
  const label = storeLabel(store, text);
  if (label === 'Oferta') return 'Ver oferta';
  if (label === 'Loja parceira') return 'Ver na loja';
  return `Ver ${/^(?:Mercado Livre|Magalu|AliExpress)$/.test(label) ? 'no' : 'na'} ${label}`;
}

const SAO_PAULO_DAY = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo' });

/**
 * Página de ofertas de grupo com pouco volume (iPhone: ~2 por semana) mostra
 * ofertas de dias atrás; passado deste prazo o preço já não vale.
 */
export const OFFER_MAX_AGE_DAYS = 30;

/** Ofertas dos últimos `days` dias; sem data, fica (o feed só traz as recentes). */
export function recentOffers(offers: GroupOffer[], days = OFFER_MAX_AGE_DAYS, now: Date = new Date()): GroupOffer[] {
  const limit = now.getTime() - days * 86_400_000;
  return offers.filter(offer => !offer.sentAt || Date.parse(offer.sentAt) >= limit);
}

/** "14h05" se saiu hoje; "21/10 · 14h05" se saiu antes (horário de São Paulo). */
export function offerWhen(iso: string | null | undefined, now: Date = new Date()): string | null {
  const time = offerTime(iso);
  if (!time || !iso) return null;
  const date = new Date(iso);
  if (SAO_PAULO_DAY.format(date) === SAO_PAULO_DAY.format(now)) return time;
  const day = date.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', timeZone: 'America/Sao_Paulo' });
  return `${day} · ${time}`;
}

/** "14h05", no horário de São Paulo. */
export function offerTime(iso: string | null | undefined): string | null {
  if (!iso) return null;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;
  return date
    .toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', timeZone: 'America/Sao_Paulo' })
    .replace(':', 'h');
}

/** "19 de outubro de 2026", no fuso de São Paulo. */
export function todayLabel(now: Date = new Date()): string {
  return now.toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'America/Sao_Paulo' });
}

/** Oferta pronta para mostrar: nome do produto, preço "de → por" e o resto em letra menor. */
export interface OfferDisplay {
  title: string;
  oldPrice: string | null;
  price: string | null;
  priceNote: string | null;
  details: string | null;
}

// Emojis de enfeite das mensagens (🔥 ✅ 🎟️ 👉…): somem da página, a informação fica no texto.
const DECOR_RE = /[\u{23E9}-\u{23F3}\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\u{FE0F}\u{200D}]/gu;
// "anúncio"/"#anúncio" que o grupo põe no fim: a página já avisa dos links de afiliado.
const AD_TAG_RE = /\s*#an[uú]ncio\b|\s+an[uú]ncio\s*$/gi;
const ANY_PRICE_RE = new RegExp(String.raw`R\$\s?(?:\d{1,3}(?:\.\d{3})+|\d+)(?:,\d{2})?`);
// Variável do modelo de mensagem que saiu sem preencher ("{cupom}"): não diz nada a quem lê.
const PLACEHOLDER_RE = /\{[a-z_]{2,30}\}/gi;
// Assinatura do grupo no fim da mensagem, inteira ou cortada pelo limite do feed ("Gosta do nosso gr…").
const GROUP_SIGNATURE_RE = /\s*Gosta(?: do n[\s\S]*| d?o?…\s*|…\s*)$/i;
// Cupom cortado no fim ("Cupom:…"): sem o código, não serve para nada.
const CUT_COUPON_RE = /\s*(?:🎟️\s*)?cupom:?\s*…\s*$/i;
// "R$ 1.100,00", "R$49" ou, depois de "De:"/"Por:", só "499,00" (grupos que não escrevem o R$).
const PRICE = String.raw`(?:R\$\s?(?:\d{1,3}(?:\.\d{3})+|\d+)(?:,\d{2})?|(?:\d{1,3}(?:\.\d{3})+|\d+),\d{2})`;
const OLD_PRICE_RE = new RegExp(String.raw`\bDe:?\s*(${PRICE})`, 'i');
const NEW_PRICE_RE = new RegExp(String.raw`\bPOR:?\s*(${PRICE})((?:\s+(?:no|à|a)\s+(?:Pix|vista|prazo))?(?:\s*\([^)]{1,30}\))?)`, 'i');
// "R$ 1.999,00 → R$ 1.899,04" e "❌ R$ 680,00 ✅ R$ 285,00": antigo e novo lado a lado, sem "De/Por".
const REAIS = String.raw`R\$\s?(?:\d{1,3}(?:\.\d{3})+|\d+)(?:,\d{2})?`;
const PRICE_PAIR_RE = new RegExp(String.raw`(?:❌\s*(${REAIS})\s*✅|(${REAIS})\s*(?:→|➡\uFE0F?|->|=>))\s*(${REAIS})`, 'u');
// "🏷️ Produto 🧐 TÁ VALENDO A PENA! 💰 …": o produto vai do 🏷️ até o próximo emoji; o resto é gancho.
const TAGGED_TITLE_RE = /🏷\uFE0F?\s*([^\u{23E9}-\u{23F3}\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}]{3,})/u;
// O mesmo modelo com um preço só ("🏷️ Produto ⏰ NÃO DEIXA PRA DEPOIS! 💰 R$ 99"): tira o gancho entre o nome e o 💰.
const TAGGED_HOOK_RE = /(🏷\uFE0F?\s*[^\u{23E9}-\u{23F3}\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}]{3,})[^💰]*💰/u;
// "(-5% OFF)" logo depois do preço repete o que o "de → por" já mostra.
const PERCENT_OFF_RE = /^\s*\(?-?\d{1,2}%\s*OFF\)?/i;
// "R$ 70 OFF em R$ 399": valor do desconto do cupom, não preço de produto.
const DISCOUNT_AFTER_RE = /^\s*(?:de\s+)?(?:off|desconto|desc|abaixo)\b/i;
// Rodapé das mensagens copiadas de outros grupos ("✅ Link do produto: 🔔 BOT DE ALERTAS:", "Link: [KABUM] 📢 Anúncio",
// "Confira aqui Grupos de promoções…"): não é do produto. No feed o texto vem cortado, daí o "…".
const FOREIGN_FOOTER_RE = /(\S[\s\S]{9,}?)\s*(?:✅\s*)?(?:link(?:\s+do\s+produto)?\s*:\s*(?:\[[^\]]*(?:\]|$)|🔔|📢|https?:|$)|confira aqui\s*(?:grupos? de|$)|grupos de promoç|🔔\s*bot de alertas|🔥?\s*ofertas boas merecem|⚠\uFE0F?\s*preço e estoque sujeitos)[\s\S]*$/iu;
// "🚨 SUPER OFERTA Produto 💰 R$ 579,00 no Pix 📊 Costuma sair por R$ 1.019,00 · -43% 📉 Menor preço que registramos em
// 33 dias": o "por" é do preço de comparação, não da oferta, e o histórico é de quem escreveu a mensagem, não do
// Cuponito. Sai daí até o fim.
const USUAL_PRICE_RE = /\s*(?:📊\s*)?(?:costuma(?:va)?\s+(?:sair|custar|ser vendid[oa])|nas outras \d+ lojas)\b[\s\S]*$/iu;
const RECORD_CLAIM_RE = /\s*(?:📉\s*)?menor preço que registramos\b[^\u{23E9}-\u{23F3}\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]*/iu;
// O feed corta a mensagem em 200 caracteres: "… Por: R$ 15" pode ser o começo de "R$ 150,00". Sem os centavos, no fim de um
// texto cortado, o preço não é confiável e não aparece.
const FEED_TEXT_CUT = 198;
const CUT_PRICE_RE = /\s*R\$\s?[\d.]*(?:,\d?)?\s*…?$/;
// "❌ De: 449.99 ✅": preço antigo escrito com ponto nos centavos.
const DOT_CENTS_RE = /(\bDe:?\s*)(\d{2,4})\.(\d{2})(?=\s*✅)/i;
const SUPER_HOOK_RE = /^\s*🚨\s*super oferta\s+(?=\S)/iu;
// "GANCHO 👉🏻 Produto ❌ De R$ 85,00 ✅ Por R$ 70,47" e "GANCHO 🔥 Produto ❌ De: R$ 200 ✅ Por: R$ 97": o produto é o trecho
// colado no preço, e o ✅ marca o preço. Antes a oferta saía sem nome ("Por R$ 70,47").
// eslint-disable-next-line no-misleading-character-class -- lista de emojis, um a um, de propósito
const CROSSED_TITLE_RE = /^[\s\S]*?(?:👉[\u{1F3FB}-\u{1F3FF}]?\s*(?=[^👉]{3,}?✅\s*Por:?\s*R\$)|(?=[^\u{23E9}-\u{23F3}\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\u{FE0F}]{8,}❌\s*De:?[^✅]{2,20}✅\s*Por))/iu;
const BUY_HERE_RE = /\s*(?:✓|🛒)?\s*compre aqui\s*(?:👇|:)[\s\S]*$/iu;
// "[KaBuM!] Produto": a loja já aparece na linha de cima.
const STORE_TAG_RE = /^([^\p{L}\p{N}[]*)\[(?:amazon|shopee|kabum!?|magalu|mercado livre|aliexpress)\]\s*/iu;
// "em até 10x de R$ 459,90": valor da parcela, não preço antigo.
const INSTALLMENT_RE = /(\b\d{1,2}x)\s+de\s+R\$\s?[\d.]+(?:,\d{2})?/gi;
// "Link para comprar:" e parecidos, que sobram quando o link sai do texto.
const LINK_CALL_RE = /\s*(?:link\s+(?:para|pra)\s+comprar|compre(?:\s+aqui)?|link)\s*:?\s*$/i;
// "R$ 1229,00" (sem ponto de milhar) → "R$ 1.229,00".
const withThousands = (value: string) => value.replace(/^(\d{4,})(?=,|$)/, int => int.replace(/\B(?=(\d{3})+$)/g, '.'));
const asReais = (value: string) => `R$ ${withThousands(value.replace(/^R\$\s?/, ''))}`;
// Siglas e marcas que ficam como estão quando o texto vem em CAIXA ALTA.
const KEEP_UPPER = new Set(['TV', 'LED', 'USB', 'SSD', 'HD', 'LG', 'JBL', 'PC', 'RGB', 'HDMI', 'NFC', 'GPS', 'DVD', 'UV', 'BT', 'XL', 'XG', 'GG', 'PP']);
const FIXED_CASE: Record<string, string> = { pix: 'Pix', iphone: 'iPhone', ipad: 'iPad', 'wi-fi': 'Wi-Fi', wifi: 'Wi-Fi', airpods: 'AirPods', ps5: 'PS5', ps4: 'PS4' };

/** Texto quase todo em CAIXA ALTA → só a primeira letra maiúscula; siglas e medidas (1080P, 16A) ficam. */
export function tidyOfferCase(text: string): string {
  const letters = text.replace(/[^A-Za-zÀ-ÿ]/g, '');
  const upper = letters.replace(/[^A-ZÀ-Þ]/g, '').length;
  if (letters.length < 8 || upper / letters.length < 0.6) return text;
  let first = true;
  return text.replace(/[A-Za-zÀ-ÿ0-9][A-Za-zÀ-ÿ0-9'’-]*/g, word => {
    const lower = word.toLocaleLowerCase('pt-BR');
    let out: string;
    if (FIXED_CASE[lower]) out = FIXED_CASE[lower];
    else if (/\d/.test(word) || KEEP_UPPER.has(word)) out = word;
    else out = lower;
    if (first && /^[a-zà-ÿ]/.test(out)) out = out.charAt(0).toLocaleUpperCase('pt-BR') + out.slice(1);
    first = false;
    return out;
  }).replace(/([.!?]\s+)([a-zà-ÿ])/g, (_m, sep: string, ch: string) => sep + ch.toLocaleUpperCase('pt-BR'));
}

export const priceValue = (value: string) => Number(value.replace(/[^\d,]/g, '').replace(',', '.'));
/** "De R$ 23.490,00 por R$ 23,49" é erro da mensagem: mostrar o "de" anunciaria um desconto que não existe. */
const believableOldPrice = (oldPrice: string, price: string) =>
  priceValue(oldPrice) > priceValue(price) && priceValue(oldPrice) <= priceValue(price) * 20;

const clean = (value: string) => value.replace(/\s+/g, ' ').replace(/^[\s,;:.\-–—|]+|[\s,;:.\-–—|]+$/g, '').trim();

/** Texto da oferta sem o que é da mensagem, e não do produto: aviso de anúncio, `{cupom}` vazio e assinatura do grupo. */
export function cleanOfferText(raw: string): string {
  const full = String(raw ?? '').trimEnd();
  const text = full.length >= FEED_TEXT_CUT || full.endsWith('…') ? full.replace(CUT_PRICE_RE, '') : full;
  return text.replace(INVISIBLE_RE, '').replace(DOT_CENTS_RE, '$1R$ $2,$3').replace(AD_TAG_RE, ' ').replace(PLACEHOLDER_RE, ' ').replace(GROUP_SIGNATURE_RE, '').replace(FOREIGN_FOOTER_RE, '$1')
    .replace(USUAL_PRICE_RE, '').replace(RECORD_CLAIM_RE, ' ').replace(SUPER_HOOK_RE, '').replace(STORE_TAG_RE, '$1').replace(INSTALLMENT_RE, '$1');
}

/**
 * Texto do grupo ("CORRE, PREÇÃO ✅ BIKE ERGOMÉTRICA De R$ 1.100,00 🔥POR R$ 489,90 no Pix🔥 Loja Oficial")
 * → { title: "Bike ergométrica", oldPrice: "R$ 1.100,00", price: "R$ 489,90", priceNote: "no Pix",
 * details: "Loja oficial" }. Sem preço reconhecido, o texto inteiro vira o título. Só exibição:
 * o texto guardado não muda.
 */
export function formatOfferText(raw: string): OfferDisplay {
  const base = cleanOfferText(raw).replace(TAGGED_HOOK_RE, '$1 ').replace(CROSSED_TITLE_RE, '').replace(BUY_HERE_RE, '');
  const pair = PRICE_PAIR_RE.exec(base);
  if (pair) {
    const before = base.slice(0, pair.index);
    const strip = (value: string) => clean(value.replace(DECOR_RE, ' '));
    const oldValue = pair[1] ?? pair[2];
    const after = strip(base.slice(pair.index + pair[0].length).replace(PERCENT_OFF_RE, '').replace(CUT_COUPON_RE, '').replace(LINK_CALL_RE, ''));
    return {
      title: tidyOfferCase(strip(TAGGED_TITLE_RE.exec(before)?.[1] ?? before)) || 'Oferta',
      oldPrice: believableOldPrice(oldValue, pair[3]) ? asReais(oldValue) : null,
      price: asReais(pair[3]),
      priceNote: null,
      details: after ? tidyOfferCase(after) : null,
    };
  }
  // O gancho ("CORRE, PREÇÃO NA…") vem antes do primeiro ✅ (ou 🛍️ e 🐝, em outros modelos); o produto, depois.
  // ✅ colado no preço ("✅ Por R$ 70,47") marca o preço, não o produto.
  const mark = /✅(?!\s*(?:por:?\s*)?R\$)|🛍️?|🐝/iu.exec(base);
  const check = mark?.index ?? -1;
  const body = (mark && check > 0 && check < base.length - 10 ? base.slice(check + mark[0].length) : base).replace(DECOR_RE, ' ');
  const plain = clean(body.replace(/\s+/g, ' ').replace(LINK_CALL_RE, ''));
  const newMatch = NEW_PRICE_RE.exec(plain);
  const oldMatch = OLD_PRICE_RE.exec(plain);
  if (!newMatch) {
    // Preço solto, sem "POR" ("Perfume X 200 ml R$169,20 Cupom: ABC"): o primeiro preço vale.
    // "… De R$ 500,99 POR R$…" (texto cortado antes do preço novo): o único preço é o ANTIGO.
    // Mostrar como preço atual enganaria; sai só o nome do produto.
    if (oldMatch) {
      return { title: tidyOfferCase(clean(plain.slice(0, oldMatch.index))) || tidyOfferCase(clean(plain)), oldPrice: null, price: null, priceNote: null, details: null };
    }
    const loose = ANY_PRICE_RE.exec(plain);
    if (!loose || loose.index < 3 || DISCOUNT_AFTER_RE.test(plain.slice(loose.index + loose[0].length))) {
      return { title: tidyOfferCase(clean(plain)), oldPrice: null, price: null, priceNote: null, details: null };
    }
    const rest = clean(plain.slice(loose.index + loose[0].length).replace(CUT_COUPON_RE, '').replace(LINK_CALL_RE, ''));
    return {
      title: tidyOfferCase(clean(plain.slice(0, loose.index).replace(/\s*Preço:?\s*(?:R\$\s*)?$/i, ''))),
      oldPrice: null,
      price: asReais(loose[0]),
      priceNote: null,
      details: rest ? tidyOfferCase(rest) : null,
    };
  }
  const cutAt = Math.min(oldMatch && oldMatch.index < newMatch.index ? oldMatch.index : newMatch.index, newMatch.index);
  const title = tidyOfferCase(clean(plain.slice(0, cutAt))) || tidyOfferCase(clean(plain));
  const after = plain.slice(newMatch.index + newMatch[0].length);
  const details = clean(tidyOfferCase(after.replace(CUT_COUPON_RE, '')));
  const note = clean(newMatch[2] ?? '');
  return {
    title,
    oldPrice: oldMatch && oldMatch.index < newMatch.index && believableOldPrice(oldMatch[1], newMatch[1]) ? asReais(oldMatch[1]) : null,
    price: asReais(newMatch[1]),
    priceNote: note ? tidyOfferCase(note).replace(/^No pix$/i, 'no Pix').replace(/^À vista$/i, 'à vista') : null,
    details: details || null,
  };
}

/** Linha da view `group_offers_latest`: a oferta mais recente de cada feed. */
export interface LatestOfferRow {
  feed_slug: string;
  text: string;
  link: string;
  store: string | null;
  sent_at: string | null;
  image_url?: string | null;
}

// Palavras do "o que chega" que não dizem o assunto ("artigos de festa" → só "festa").
const TOPIC_STOPWORDS = new Set([
  'para', 'com', 'dos', 'das', 'novo', 'nova', 'todas', 'outras', 'produtos', 'artigos', 'itens', 'materiais', 'acessorios', 'pecas', 'kits',
  'nacionais', 'importados', 'feminino', 'masculino',
]);
/** Grupo de várias lojas ou só de cupons: qualquer oferta é do assunto. */
const ANY_TOPIC_RE = /shopee|mercado livre|amazon|tiktok|todas as lojas|cupons/;

/** Tem no texto uma palavra que começa com o termo ("gato" acha "gatos", não "regato"). */
function hasWord(text: string, term: string): boolean {
  return new RegExp(`(?:^|[^a-z0-9])${term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`).test(text);
}

/**
 * Termos do assunto de um grupo: os das páginas que usam o mesmo grupo (`offer_terms`). Se a página do próprio
 * grupo não tem termos, entram também as palavras do "o que chega". null = grupo geral, vale qualquer oferta.
 */
export function topicTerms(
  topics: string | null | undefined,
  ownTerms: string | null | undefined,
  siblingTerms: Array<string | null | undefined> = []
): string[] | null {
  const text = normalizeText(String(topics ?? ''));
  if (!text || ANY_TOPIC_RE.test(text)) return null;
  const terms = [ownTerms, ...siblingTerms].flatMap(parseOfferTerms);
  if (parseOfferTerms(ownTerms).length > 0) return [...new Set(terms)];
  const words = text
    .split(/[^a-z0-9-]+/)
    .filter(word => word.length >= 2 && !/^(?:de|do|da|em|ou|os|as)$/.test(word) && !TOPIC_STOPWORDS.has(word))
    .map(word => (word.length > 4 ? word.replace(/s$/, '') : word));
  return [...new Set([...terms, ...words])];
}

/**
 * Diretório: grupo (página) → última oferta dele. O feed de cada grupo sai do link da página
 * (`join_url`); sem link próprio, o do grupo geral. Grupo sem oferta nos últimos 7 dias fica de fora, e a
 * oferta fora do assunto também: robô aspirador como destaque do grupo de pet afasta quem procura ração.
 */
export function latestOffersByGroup(
  groups: Array<{ slug: string; join_url?: string | null; topics?: string | null; offer_terms?: string | null }>,
  globalJoinUrl: string | null,
  rows: LatestOfferRow[]
): Record<string, GroupOffer> {
  const byFeed = new Map<string, GroupOffer>();
  for (const row of rows) {
    const [offer] = parseGroupOffers({ items: [{ text: row.text, link: row.link, store: row.store, sentAt: row.sent_at, image: row.image_url ?? null }] }, 1);
    if (offer && row.feed_slug) byFeed.set(row.feed_slug, offer);
  }
  const out: Record<string, GroupOffer> = {};
  for (const group of groups) {
    const feed = offerFeedSlug(safeExternalUrl(group.join_url) ?? globalJoinUrl);
    const offer = feed ? byFeed.get(feed) : undefined;
    if (!offer) continue;
    const siblings = groups.filter(other => safeExternalUrl(other.join_url) && offerFeedSlug(other.join_url) === feed);
    const terms = topicTerms(group.topics, group.offer_terms, siblings.map(other => other.offer_terms));
    const text = normalizeText(offer.text);
    if (!terms || terms.some(term => hasWord(text, term))) out[group.slug] = offer;
  }
  return out;
}

/** Linha da view `group_offer_stats`: ofertas dos últimos 7 dias por feed. */
export interface OfferStatsRow extends GroupOfferStats {
  feed_slug: string | null;
}

/** Diretório: grupo (página) → medição de ofertas dele, pelo mesmo feed da última oferta (`offerFeedSlug`). */
export function offerStatsByGroup(
  groups: Array<{ slug: string; join_url?: string | null }>,
  globalJoinUrl: string | null,
  rows: OfferStatsRow[]
): Record<string, GroupOfferStats> {
  const byFeed = new Map(rows.filter(row => row.feed_slug).map(row => [row.feed_slug as string, row]));
  const out: Record<string, GroupOfferStats> = {};
  for (const group of groups) {
    const feed = offerFeedSlug(safeExternalUrl(group.join_url) ?? globalJoinUrl);
    const row = feed ? byFeed.get(feed) : undefined;
    if (row) out[group.slug] = { offers_7d: Number(row.offers_7d) || 0, first_sent_at: row.first_sent_at, last_sent_at: row.last_sent_at ?? null };
  }
  return out;
}
