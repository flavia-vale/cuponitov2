import { test } from 'node:test';
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';

registerHooks({
  resolve: (specifier, context, next) =>
    next(/^\.{1,2}\//.test(specifier) && !/\.[a-z]+$/.test(specifier) ? `${specifier}.ts` : specifier, context),
});
const { feedStoreForSlug, pickStoreOffers } = await import('../src/lib/storeOffers.ts');
const { silentGroups } = await import('../src/lib/groupSilence.ts');
const { formatOfferText } = await import('../src/lib/groupOfferFeed.ts');

const offer = (title: string, n: number, image: string | null = 'https://img.test/a.jpg') => ({
  text: `🔥 OLHA! 🛍️ ${title} Por R$ 50,00`, link: `https://loja.test/${n}`, store: 'amazon', sentAt: new Date(Date.now() - n * 60_000).toISOString(), image,
});

test('loja da página vira a loja do feed, inclusive a repetida; loja fora dos grupos não consulta', () => {
  assert.equal(feedStoreForSlug('cupom-desconto-mercado-livre'), 'mercadolivre');
  assert.equal(feedStoreForSlug('cupom-desconto-shopee-124df9f6-2449-4bf5-ae80-dfc1fac6d46a'), 'shopee');
  assert.equal(feedStoreForSlug('cupom-desconto-shopclub'), null);
  assert.equal(feedStoreForSlug(null), null);
});

test('mesmo produto em dois grupos aparece uma vez; sem foto não entra; menos de 3 não mostra', () => {
  const a = offer('Capa fosca para iPhone', 1);
  const again = offer('Capa fosca para iPhone', 2);
  const b = offer('Creatina Animal 225g', 3);
  const c = offer('Mixer Britânia Turbo', 4);
  assert.deepEqual(pickStoreOffers([a, again, b, c]).map(o => o.link), [a.link, b.link, c.link]);
  assert.deepEqual(pickStoreOffers([a, again, b]), []);
  assert.deepEqual(pickStoreOffers([a, b, offer('Mixer Britânia Turbo', 4, null)]), []);
});

test('preço "de" absurdo (texto real de 21/12) não vira desconto', () => {
  const shown = formatOfferText('🏃 CORRE! 🛍️ Hidratante Corporal Neutrogena Body Care De R$ 23.490,00 💥 Por R$ 23,49');
  assert.equal(shown.price, 'R$ 23,49');
  assert.equal(shown.oldPrice, null);
});

const now = new Date('2026-12-22T12:00:00Z');
const page = (feed: string | null, group_name: string | null, extra = {}) => ({
  join_url: feed && `https://linkdivulgador.com.br/g/${feed}`, group_name, offer_volume: null, page_type: 'offers', ...extra,
});

test('grupo parado: um por grupo, sem o diretório, do mais parado ao mais recente', () => {
  const pages = [
    page('promo-tech', 'Promo Tech'),
    page('262/cupons', 'Só Cupons'),
    page('promo-eletro', 'Promo Eletro', { offer_volume: 'cerca de 30 ofertas por dia' }),
    page('promo-eletro', 'Promo Eletro'),
    page(null, null),
    page('promo-diretorio', 'Diretório', { page_type: 'directory' }),
  ];
  const rows = [
    { feed_slug: 'promo-tech', sent_at: '2026-12-22T11:00:00Z' },
    { feed_slug: '262/cupons', sent_at: '2026-12-19T11:00:00Z' },
    { feed_slug: 'geral', sent_at: '2026-12-21T12:00:00Z' },
  ];
  assert.deepEqual(silentGroups(pages, 'https://linkdivulgador.com.br/g/geral', 'Grupo geral', rows, now), [
    { feed: 'promo-eletro', name: 'Promo Eletro', lastSentAt: null, volume: 'cerca de 30 ofertas por dia' },
    { feed: '262/cupons', name: 'Só Cupons', lastSentAt: '2026-12-19T11:00:00Z', volume: null },
  ]);
  assert.equal(silentGroups(pages, 'https://linkdivulgador.com.br/g/geral', 'Grupo geral', [{ feed_slug: 'geral', sent_at: '2026-12-20T12:00:00Z' }], now).at(-1)?.name, 'Grupo geral');
});

test('sem leitura do arquivo não acusa ninguém', () => {
  assert.deepEqual(silentGroups([page('promo-tech', 'Promo Tech')], null, 'Geral', [], now), []);
});
