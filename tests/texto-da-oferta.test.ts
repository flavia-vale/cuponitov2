import { test } from 'node:test';
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { affiliateStoreUrl, parseAffiliateIds } from '../src/lib/affiliateIds.ts';

// O código do site importa sem extensão (quem resolve é o Vite); o Node precisa do `.ts`.
registerHooks({
  resolve: (specifier, context, next) =>
    next(/^\.{1,2}\//.test(specifier) && !/\.[a-z]+$/.test(specifier) ? `${specifier}.ts` : specifier, context),
});
const { formatOfferText } = await import('../src/lib/groupOfferFeed.ts');

// Textos reais dos feeds em 21/12/2026.
test('assinatura do grupo, inteira ou cortada, não aparece na oferta', () => {
  for (const fim of ['Gosta do nosso grupo? Compartilhe com seus amigos:', 'Gosta do nosso grupo? Compa…', 'Gosta do nosso grupo? C…', 'Gosta do nosso gr…', 'Gosta do n…', 'Gosta…']) {
    const shown = formatOfferText(`👀 OLHA O QUE EU ACHEI! 🛍️ Tênis Olympikus Rush De R$ 329,99 💥 Por R$ 209,90 ${fim}`);
    assert.deepEqual(shown, { title: 'Tênis Olympikus Rush', oldPrice: 'R$ 329,99', price: 'R$ 209,90', priceNote: null, details: null }, fim);
  }
});

test('{cupom} sem preencher some; cupom de verdade fica', () => {
  assert.equal(formatOfferText('⚡ VOA! 🛍️ iPhone 16 Por R$ 4.776,67 {cupom} Gosta do nosso grupo? Compartilhe com seus am…').details, null);
  assert.equal(formatOfferText('⚡ VOA! 🛍️ iPhone 16 Por R$ 4.776,67 Cupom: MELI10').details, 'Cupom: MELI10');
});

test('modelo com ✅ e texto sem marca continuam iguais', () => {
  assert.equal(formatOfferText('CORRE, PREÇÃO ✅ BIKE ERGOMÉTRICA De R$ 1.100,00 🔥POR R$ 489,90 no Pix🔥 Loja Oficial').title, 'Bike ergométrica');
  assert.equal(formatOfferText('Tênis Nike Air Max Bia De R$ 699 por R$ 389 no Pix Loja Oficial Nike').details, 'Loja Oficial Nike');
});

test('"Visitar loja" só usa o site da loja quando ele rende comissão', () => {
  const ids = parseAffiliateIds({ amazon_tag: 'conta-20', awin_publisher_id: '1' });
  assert.equal(affiliateStoreUrl('https://www.amazon.com.br', ids), 'https://www.amazon.com.br/?tag=conta-20');
  assert.equal(affiliateStoreUrl('https://www.kabum.com.br', ids), null); // site puro: não gera comissão
  assert.equal(affiliateStoreUrl('https://www.amazon.com.br', null), null); // IDs ainda não carregados
  assert.match(affiliateStoreUrl('https://www.awin1.com/cread.php?awinmid=2&awinaffid=9', ids) ?? '', /awinaffid=1/);
  assert.equal(affiliateStoreUrl('', ids), null);
});
