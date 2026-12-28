import { test } from 'node:test';
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';

registerHooks({
  resolve: (specifier, context, next) =>
    next(/^\.{1,2}\//.test(specifier) && !/\.[a-z]+$/.test(specifier) ? `${specifier}.ts` : specifier, context),
});
const { isInSeason } = await import('../src/lib/whatsappGroup.ts');

test('página de Natal sai da home em 26/12 e volta em outubro', () => {
  for (const slug of ['presentes-de-natal', 'decoracao-de-natal']) {
    assert.equal(isInSeason(slug, new Date('2026-12-26T02:00:00Z')), true, 'ainda 25/12 no Brasil');
    assert.equal(isInSeason(slug, new Date('2026-12-28T12:00:00Z')), false);
    assert.equal(isInSeason(slug, new Date('2027-05-10T12:00:00Z')), false);
    assert.equal(isInSeason(slug, new Date('2027-10-01T12:00:00Z')), true);
  }
});

test('as outras páginas ficam na home o ano todo', () => {
  assert.equal(isInSeason('brinquedos', new Date('2027-05-10T12:00:00Z')), true);
});
