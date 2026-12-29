import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  featuredFirst, isGenericStoreName, liveCategories, liveStores, neighborStores, primaryStoreSlug,
} from '../src/lib/liveStores.ts';
import {
  ABOUT_META_DESCRIPTION, BLOG_META_DESCRIPTION, COUPONS_META_DESCRIPTION,
  fitMetaDescription, groupMetaDescription, postMetaDescription, storeMetaDescription,
} from '../src/lib/seo.ts';
import { resolveLomadeeStoreName } from '../supabase/functions/sync-lomadee/handler.ts';

const UUID = '6fe8dae4-a946-4c32-8142-18de9ac8b608';
const store = (name: string, slug = name.toLowerCase(), id = slug) => ({ id, slug, name });
const coupon = (store: string | null, store_id: string | null = null, category: string | null = null) => ({ store, store_id, category });

test('loja sem cupom ativo não recebe link; vale o id ou o nome da loja', () => {
  const stores = [store('A'), store('B'), store('Vazia')];
  assert.deepEqual(liveStores(stores, [coupon('A'), coupon('outro nome', 'b')]).map(s => s.name), ['A', 'B']);
});

test('sem conseguir ler os cupons, nenhuma loja ou categoria some', () => {
  const stores = [store('A'), store('B')];
  assert.equal(liveStores(stores, null).length, 2);
  assert.equal(liveStores(stores, []).length, 2);
  assert.equal(liveCategories([{ name: 'Moda' }], null).length, 1);
});

test('nome genérico e loja repetida não entram nas listas', () => {
  const stores = [store('Loja Lomadee'), store('Shopee', 'shopee'), store('Shopee', `shopee-${UUID}`), store('Só ela', `so-ela-${UUID}`)];
  const coupons = stores.map(s => coupon(s.name, s.id));
  assert.deepEqual(liveStores(stores, coupons).map(s => s.slug), ['shopee', `so-ela-${UUID}`]);
  assert.equal(primaryStoreSlug(`shopee-${UUID}`), 'shopee');
  assert.equal(isGenericStoreName(' lomadee teste '), true);
  assert.equal(isGenericStoreName('Loja do Mecânico'), false);
});

test('categoria sem cupom ativo sai da lista', () => {
  assert.deepEqual(liveCategories([{ name: 'Moda' }, { name: 'Games' }], [coupon('A', null, 'Moda')]), [{ name: 'Moda' }]);
});

test('toda loja recebe link de outras lojas, inclusive a última da lista, e nunca de si mesma', () => {
  const stores = Array.from({ length: 30 }, (_, i) => store(`L${i}`));
  const inbound = new Map<string, number>();
  for (const s of stores) {
    const others = neighborStores(stores, s.slug, 8);
    assert.ok(!others.includes(s));
    for (const other of others) inbound.set(other.slug, (inbound.get(other.slug) ?? 0) + 1);
  }
  assert.ok(stores.every(s => inbound.get(s.slug) === 8));
  assert.equal(neighborStores([store('A')], 'a').length, 0);
  assert.equal(neighborStores(stores, 'fora-da-lista', 8).length, 8);
});

test('destaques primeiro, completados pelas demais', () => {
  const stores = [{ n: 1 }, { n: 2, is_featured: true }, { n: 3 }];
  assert.deepEqual(featuredFirst(stores, 2).map(s => s.n), [2, 1]);
});

const inRange = (text: string) => assert.ok(text.length >= 110 && text.length <= 160, `${text.length}: ${text}`);

test('descrição das páginas fica entre 110 e 160 caracteres', () => {
  [ABOUT_META_DESCRIPTION, BLOG_META_DESCRIPTION, COUPONS_META_DESCRIPTION].forEach(inRange);
  for (const name of ['C&A', 'BioVittare Farmácia de Manipulação', 'Vapza Alimentos']) inRange(fitMetaDescription(storeMetaDescription({ name })));
  inRange(postMetaDescription({ meta_description: 'x'.repeat(73), excerpt: 'y'.repeat(96) }));
  inRange(groupMetaDescription('z'.repeat(108)));
});

test('descrição longa para no fim da frase ou entre palavras; a boa não muda', () => {
  const sentence = `${'a'.repeat(120)}. ${'b '.repeat(40)}`;
  assert.equal(fitMetaDescription(sentence), `${'a'.repeat(120)}.`);
  const words = fitMetaDescription('palavra '.repeat(30));
  assert.ok(words.length <= 160 && words.endsWith('palavra…'));
  assert.equal(fitMetaDescription('curta'), 'curta');
  assert.equal(postMetaDescription({ meta_description: null, excerpt: null }), '');
});

test('JSON-LD sem o campo `query-input`: não existe no schema.org e o Google já não usa', () => {
  for (const file of ['../prerender/render.ts', '../src/hooks/useJsonLd.ts'])
    assert.doesNotMatch(readFileSync(new URL(file, import.meta.url), 'utf8'), /query-input/);
});

test('Lomadee: nome de reserva nunca é gravado, e é corrigido quando a marca responde', () => {
  assert.deepEqual(resolveLomadeeStoreName(undefined, undefined), { name: null, rename: false });
  assert.deepEqual(resolveLomadeeStoreName('Loja Lomadee', undefined), { name: null, rename: false });
  assert.deepEqual(resolveLomadeeStoreName('Jolimont', undefined), { name: 'Jolimont', rename: false });
  assert.deepEqual(resolveLomadeeStoreName('Jolimont', 'Loja Lomadee'), { name: 'Jolimont', rename: true });
  // Marca fora do ar: o nome que o banco já tem continua, o cupom não vira "Loja Lomadee".
  assert.deepEqual(resolveLomadeeStoreName(undefined, 'Jolimont'), { name: 'Jolimont', rename: false });
});
