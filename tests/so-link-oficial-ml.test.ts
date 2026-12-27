import { test } from 'node:test';
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { affiliateStoreUrl, parseAffiliateIds } from '../src/lib/affiliateIds.ts';

// O código do site importa sem extensão (quem resolve é o Vite); o Node precisa do `.ts`.
registerHooks({
  resolve: (specifier, context, next) =>
    next(/^\.{1,2}\//.test(specifier) && !/\.[a-z]+$/.test(specifier) ? `${specifier}.ts` : specifier, context),
});
const { isUnofficialMercadoLivreLink, parseGroupOffers } = await import('../src/lib/groupOfferFeed.ts');

const matt = 'https://www.mercadolivre.com.br/p/MLB80070789?forceInApp=true&matt_tool=78189201&matt_word=475630078';

test('link do ML montado por fora fica fora das listas; o oficial e o de outras lojas ficam', () => {
  const links = [matt, 'https://meli.la/2ZLbRqT', 'https://www.amazon.com.br/dp/B0?tag=x-20'];
  const out = parseGroupOffers({ items: links.map(link => ({ text: 'Oferta', link })) });
  assert.deepEqual(out.map(o => o.link), links.slice(1));
});

test('o limite conta só oferta que entra', () => {
  const out = parseGroupOffers({ items: [{ text: 'a', link: matt }, { text: 'b', link: 'https://meli.la/abc' }] }, 1);
  assert.equal(out.length, 1);
});

test('endereços do próprio Mercado Livre não são cortados', () => {
  assert.equal(isUnofficialMercadoLivreLink('https://produto.mercadolivre.com.br/MLB-1-x-_JM?matt_tool=1'), true);
  for (const link of [
    'https://mercadolivre.com/sec/1Psi79H',
    'https://www.mercadolivre.com.br/social/475630078?matt_word=cuponito&matt_tool=1&ref=abc',
    'https://www.mercadolivre.com.br/p/MLB1?matt_word=x&ref=abc',
    'https://exemplo.com/?matt_word=x',
    'nada',
  ]) assert.equal(isUnofficialMercadoLivreLink(link), false, link);
});
