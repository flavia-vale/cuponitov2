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

// Textos reais do arquivo de ofertas em 26/12/2026: o site publicava o preço ANTIGO como atual.
test('"R$ X → R$ Y" e "❌ R$ X ✅ R$ Y": o preço atual é o segundo', () => {
  assert.deepEqual(formatOfferText('🏷️ Bettdow Projetor 4k 28000 Lumens Full 🧐 TÁ VALENDO A PENA DEMAIS! 💰 R$ 1.999,00 → R$ 1.899,04 (-5% OFF)'), {
    title: 'Bettdow Projetor 4k 28000 Lumens Full', oldPrice: 'R$ 1.999,00', price: 'R$ 1.899,04', priceNote: null, details: null,
  });
  assert.deepEqual(formatOfferText('🔥 Calminex Pomada Uso Veterinário 100g ❌ R$ 65,15 ✅ R$ 50,35 Frete Grátis'), {
    title: 'Calminex Pomada Uso Veterinário 100g', oldPrice: 'R$ 65,15', price: 'R$ 50,35', priceNote: null, details: 'Frete Grátis',
  });
  // Preço que subiu, ou "antigo" absurdo: sem desconto falso.
  assert.equal(formatOfferText('🏷️ Cabo USB 💰 R$ 10,00 → R$ 12,00').oldPrice, null);
});

test('valor de desconto de cupom não vira preço', () => {
  for (const text of ['🔥 Cupom Shopee 🎟 R$ 70 OFF em R$ 399: 70D3D3SC0NT0', 'DIA DE CUPONS NA SHOPEE 🎟️ Cupons até R$ 80 OFF']) {
    assert.equal(formatOfferText(text).price, null, text);
  }
});
