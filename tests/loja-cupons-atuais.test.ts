import { test } from 'node:test';
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';

registerHooks({
  resolve: (specifier, context, next) =>
    next(/^\.{1,2}\//.test(specifier) && !/\.[a-z]+$/.test(specifier) ? `${specifier}.ts` : specifier, context),
});
const { currentCoupons } = await import('../src/lib/couponValidity.ts');
const { feedStoreForSlug, storeOffersSource } = await import('../src/lib/storeOffers.ts');
const { storeDisplayName, storePageTitle } = await import('../src/lib/seo.ts');

const now = new Date('2026-12-28T12:00:00Z');
const coupon = (code: string, start_date: string | null) => ({ code, start_date });
const old = coupon('VGA8', '2025-09-19T03:00:00Z');
const a = coupon('PERI10', '2026-12-15T03:00:00Z');
const b = coupon('INSANOS', '2026-12-21T03:00:00Z');
const c = coupon('SEMDATA', null);

test('código de um ano atrás some quando há cupons novos; com poucos, vai para o fim', () => {
  assert.deepEqual(currentCoupons([old, a, b, c], now), [a, b, c]);
  assert.deepEqual(currentCoupons([old, a], now), [a, old]);
  assert.deepEqual(currentCoupons([old], now), [old]);
});

test('KaBuM lê as ofertas da Awin pelo texto; Amazon segue pela loja', () => {
  assert.deepEqual(storeOffersSource(feedStoreForSlug('cupom-desconto-kabum-br')!), { store: 'awin', word: 'kabum', days: 7 });
  assert.deepEqual(storeOffersSource(feedStoreForSlug('cupom-desconto-amazon')!), { store: 'amazon', word: null, days: 3 });
});

test('título diz a loja como a pessoa busca e só conta código que está na página', () => {
  assert.equal(storeDisplayName('Kabum BR'), 'KaBuM');
  assert.equal(storeDisplayName('C&A BR'), 'C&A');
  assert.equal(storePageTitle('Kabum BR', [a, b, c, { code: null }]), 'Cupom KaBuM hoje: 3 códigos de desconto | Cuponito');
  assert.equal(storePageTitle('Natura', [a]), 'Cupom de Desconto Natura Hoje | Cuponito');
});
