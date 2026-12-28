import { test } from 'node:test';
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';

registerHooks({
  resolve: (specifier, context, next) =>
    next(/^\.{1,2}\//.test(specifier) && !/\.[a-z]+$/.test(specifier) ? `${specifier}.ts` : specifier, context),
});
const { rankPageOffers, offersHeading, newestOfferDate } = await import('../src/lib/offerRanking.ts');
const { formatOfferText, offerButtonLabel, parseGroupOffers } = await import('../src/lib/groupOfferFeed.ts');

const now = new Date('2026-12-27T18:00:00Z');
let n = 0;
const offer = (text: string, daysAgo: number, store = 'amazon') => ({
  text, store, link: `https://loja.test/${n++}`, image: null, sentAt: new Date(now.getTime() - daysAgo * 86_400_000).toISOString(),
});
const titles = (offers: { text: string }[]) => offers.map(o => formatOfferText(o.text).title);

// Textos reais dos grupos em 27/12/2026.
const PS5 = 'PS5 PARCELADO SEM JUROS 🐝 PlayStation®5 Slim Digital 825GB + 2 Jogos ASTRO BOT e Gran Turismo 7 💵 R$ 4.599,00 💳 Em até 10x de R$ 459,90 sem juros Link: [KABUM] 📢 Anúncio';
const TAMPA = '[KaBuM!] Tampas para Console PlayStation 5 Slim Hyperpop Remix Green 🔥 R$ 269,46 à vista 💳 R$ 299,40 em até 10x 🎟 Cupom: AGORAVAI';
const DUALSENSE = 'Controle Sem Fio DualSense PlayStation 5, Midnight Black 💵 R$ 371,07 Link: [KABUM] 📢 Anúncio';

test('PS5: o console vem antes do controle e da tampa, mesmo sendo mais velho', () => {
  const ranked = rankPageOffers([offer(TAMPA, 0.1), offer(DUALSENSE, 1), offer(PS5, 2)], { pageSlug: 'ps5', offerTerms: 'ps5,playstation 5,dualsense', now });
  assert.match(ranked[0].text, /Slim Digital 825GB/);
  assert.equal(ranked.length, 3);
});

test('iPhone e TV: aparelho antes de carregador, película, capa e suporte', () => {
  const iphone = rankPageOffers([
    offer('🏷️ Carregador iPhone 20W PD Turbo 💰 R$ 83,00 → R$ 10,00', 0.1),
    offer('🏷️ Kit 2 Película de Vidro Temperado 3D 📱 PROTEJA SEU IPHONE AGORA! 💰 R$ 19,00 → R$ 14,99', 0.2),
    offer('🏷️ Apple iPhone 16 💸 O GERENTE ENLOUQUECEU!! 💰 R$ 7.799,00 → R$ 4.509,00', 1),
  ], { pageSlug: 'iphone', offerTerms: 'iphone', now });
  assert.match(iphone[0].text, /iPhone 16/);
  const tv = rankPageOffers([
    offer('🏷️ Suporte de TV Universal Fixo 💰 R$ 28,00 → R$ 19,85', 0.1),
    offer('🏷️ TV Stick Android 4k 128gb 💰 R$ 209,00 → R$ 137,94', 0.2),
    offer('🏷️ Smart TV AOC 43" Full HD 💰 R$ 2.315,00 → R$ 1.527,99', 1),
  ], { pageSlug: 'tv', offerTerms: 'tv,televis', now });
  assert.match(tv[0].text, /Smart TV AOC/);
});

test('em acessórios para carro o suporte é o produto: vale a mais nova', () => {
  const ranked = rankPageOffers([offer('Suporte Veicular de Celular R$ 29,90', 0.1), offer('Aspirador Veicular R$ 99,90', 1)], { pageSlug: 'acessorios-para-carro', offerTerms: 'veicular', now });
  assert.match(ranked[0].text, /Suporte/);
});

test('mesmo anúncio repetido aparece uma vez, com o preço mais novo; em outra loja, fica', () => {
  const ranked = rankPageOffers([
    offer('🛍️ Celular Samsung Galaxy A57 5G 8GB 💥 Por R$ 2399,00', 3, 'shopee'),
    offer('🛍️ Celular Samsung Galaxy A57 5G 8GB 💥 Por R$ 2299,00', 1, 'shopee'),
    offer('🛍️ Celular Samsung Galaxy A57 5G 8GB 💥 Por R$ 2199,00', 2, 'mercadolivre'),
  ], { pageSlug: 'celulares', offerTerms: 'celular,galaxy', now });
  assert.deepEqual(ranked.map(o => formatOfferText(o.text).price), ['R$ 2.299,00', 'R$ 2.199,00']);
});

test('oferta com mais de 7 dias só completa a página com pouca oferta', () => {
  const old = offer('🛍️ iPhone 13 💥 Por R$ 2999,00', 20);
  const fresh = (count: number) => Array.from({ length: count }, (_, i) => offer(`🛍️ iPhone 16 modelo ${i} 💥 Por R$ 4500,00`, 1));
  assert.ok(rankPageOffers([...fresh(3), old], { pageSlug: 'iphone', offerTerms: 'iphone', now }).includes(old));
  assert.ok(!rankPageOffers([...fresh(12), old], { pageSlug: 'iphone', offerTerms: 'iphone', now }).includes(old));
});

test('"Ofertas de hoje" só quando as primeiras são de hoje em São Paulo', () => {
  assert.equal(offersHeading([offer('a', 0), offer('b', 0.1)], now), 'Ofertas de hoje');
  assert.equal(offersHeading([offer('a', 2), offer('b', 0)], now), 'Últimas ofertas');
  assert.equal(offersHeading([], now), 'Últimas ofertas');
});

test('data da página é a da oferta mais nova, não a da primeira', () => {
  const recent = offer('b', 0);
  assert.equal(newestOfferDate([offer('a', 3), recent]), recent.sentAt);
  assert.equal(newestOfferDate([]), null);
});

test('modelos copiados de outros grupos: título, preço e sobra', () => {
  const ps5 = formatOfferText(PS5);
  assert.equal(ps5.price, 'R$ 4.599,00');
  assert.equal(ps5.oldPrice, null);
  assert.doesNotMatch(`${ps5.title} ${ps5.details}`, /kabum|link/i);
  const bot = formatOfferText('Notebook ASUS Vivobook 15 Intel Core i5 16GB 512GB SSD 💵 R$ 3844 em 12x sem juros ✅ Link do produto: 🔔 BOT DE ALERTAS:');
  assert.match(bot.title, /^Notebook ASUS Vivobook 15/i);
  assert.equal(bot.price, 'R$ 3.844');
  assert.doesNotMatch(`${bot.title} ${bot.details}`, /bot de|link do/i);
  assert.match(formatOfferText('[KaBuM!] Headphone Havit H2002D 🔥 R$ 152,99 no Pix 🎟 Cupom: KORUJAO Confira aqui Grupos de promoções em outras categorias').details ?? '', /KORUJAO$/);
});

test('gancho depois do nome e caracteres invisíveis saem do título', () => {
  assert.equal(formatOfferText('🏷️ Geladeira Refrigerador HQ Frost Free 🛒 PRA JÁ NO CARRINHO! 💰 R$ 3.321,11').title, 'Geladeira Refrigerador HQ Frost Free');
  assert.equal(formatOfferText('🏷️ Tênis Mizuno Wave Skyway ⏰ NÃO DEIXA PRA DEPOIS! 💰 R$ 549,99 → R$ 319,89').title, 'Tênis Mizuno Wave Skyway');
  assert.equal(formatOfferText('Impressora\u2063\u200c 3D Creality K1C R$ 3.098,90 COMPRE').title, 'Impressora 3D Creality K1C');
});

test('notebook: com poucos na semana, os de até 14 dias vêm antes da memória', () => {
  const ranked = rankPageOffers([
    offer('🏷️ Memória RAM Para Notebook DDR4 8gb 💥 SÉRIO! 💰 R$ 293,37', 1),
    offer('🛍️ Notebook Acer Aspire Go 15 💥 Por R$ 2999,00', 6),
    offer('🛍️ Notebook ASUS Vivobook Go 15 💥 Por R$ 1842,00', 9),
  ], { pageSlug: 'notebook', offerTerms: 'notebook', now });
  assert.deepEqual(titles(ranked), ['Notebook Acer Aspire Go 15', 'Notebook ASUS Vivobook Go 15', 'Memória RAM Para Notebook DDR4 8gb']);
});

test('texto escondido e emoji cortado ao meio não entram na página', () => {
  const hidden = [...'texto escondido'].map(ch => String.fromCodePoint(0xe0000 + ch.charCodeAt(0))).join('');
  const text = (raw: string) => parseGroupOffers({ items: [{ text: raw, link: 'https://loja.test/x' }] })[0].text;
  assert.equal(text(`Impressora 3D${hidden} Creality\udb40`), 'Impressora 3D Creality');
  // O corte em 240 cai no meio do emoji: não sobra metade.
  assert.equal(text(`${'a'.repeat(239)}🔥 resto`), 'a'.repeat(239));
});

test('botão diz a loja que abre', () => {
  assert.equal(offerButtonLabel('mercadolivre'), 'Ver no Mercado Livre');
  assert.equal(offerButtonLabel('amazon'), 'Ver na Amazon');
  assert.equal(offerButtonLabel('awin', PS5), 'Ver na KaBuM!');
  assert.equal(offerButtonLabel(null), 'Ver oferta');
});
