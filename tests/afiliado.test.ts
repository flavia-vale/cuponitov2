// Regras de ID de afiliado e de cupom vencido: o que decide se a comissão vem para a conta.
// Rodar: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  applyAffiliateIds,
  checkAffiliateLink,
  parseAffiliateIds,
  withAmazonTag,
} from '../src/lib/affiliateIds.ts';
import { notExpiredFilter } from '../src/lib/couponValidity.ts';

const ids = parseAffiliateIds({
  amazon_tag: 'fafaciane-20',
  mercadolivre_id: '475630078',
  shopee_id: '18361340860',
  awin_publisher_id: '2701264',
  rakuten_id: '',
});

test('Amazon: troca a tag antiga pela da conta e mantém o resto do link', () => {
  const antigo = 'https://www.amazon.com.br/events/ofertasmensais?linkCode=sl2&tag=cuponito03-20&linkId=a02e';
  const novo = new URL(applyAffiliateIds(antigo, ids));
  assert.equal(novo.searchParams.get('tag'), 'fafaciane-20');
  assert.equal(novo.searchParams.get('linkCode'), 'sl2');
  assert.equal(novo.pathname, '/events/ofertasmensais');
});

test('Amazon: põe a tag em link sem tag', () => {
  const link = withAmazonTag('https://amazon.com.br/dp/B0TESTE', 'fafaciane-20');
  assert.equal(new URL(link).searchParams.get('tag'), 'fafaciane-20');
});

test('Amazon: link curto e outras lojas saem como vieram', () => {
  assert.equal(applyAffiliateIds('https://amzn.to/4sF2bt2', ids), 'https://amzn.to/4sF2bt2');
  const shopee = 'https://shopee.com.br/produto?utm_source=an_18361340860';
  assert.equal(applyAffiliateIds(shopee, ids), shopee);
  assert.equal(withAmazonTag('https://amazon.com.br/dp/X', ''), 'https://amazon.com.br/dp/X');
});

test('Amazon: domínio parecido não ganha a tag', () => {
  const falso = 'https://amazon.com.br.golpe.com/dp/X';
  assert.equal(withAmazonTag(falso, 'fafaciane-20'), falso);
});

test('conferência: ID da conta = ok, ID de outro = id_de_outro', () => {
  assert.equal(checkAffiliateLink('https://www.amazon.com.br/dp/X?tag=fafaciane-20', ids).status, 'ok');
  assert.equal(checkAffiliateLink('https://www.amazon.com.br/dp/X?tag=cuponito03-20', ids).status, 'id_de_outro');
  assert.equal(checkAffiliateLink('https://www.awin1.com/cread.php?awinmid=1&awinaffid=2701264', ids).status, 'ok');
  assert.equal(checkAffiliateLink('https://www.awin1.com/cread.php?awinmid=1&awinaffid=999', ids).status, 'id_de_outro');
  assert.equal(checkAffiliateLink('https://shopee.com.br/x?utm_source=an_18361340860', ids).status, 'ok');
});

test('Mercado Livre: vitrine com o ID = ok; /sec/ = curto (não mostra o ID)', () => {
  const vitrine = 'https://www.mercadolivre.com.br/social/475630078?matt_word=475630078&matt_tool=78189201';
  assert.deepEqual(checkAffiliateLink(vitrine, ids), { status: 'ok', store: 'Mercado Livre', id: '475630078' });
  assert.equal(checkAffiliateLink('https://mercadolivre.com/sec/1Psi79H', ids).status, 'curto');
  assert.equal(checkAffiliateLink('https://www.mercadolivre.com.br/produto-x', ids).status, 'sem_id');
});

test('cupom vencido: filtro aceita sem validade ou validade de agora em diante', () => {
  const agora = new Date('2026-12-11T12:00:00.000Z');
  assert.equal(notExpiredFilter(agora), 'expiry.is.null,expiry.gte.2026-12-11T12:00:00.000Z');
});

test('Mercado Livre: põe ou troca o matt_word da conta; vitrine e link curto ficam como vieram', () => {
  const semId = new URL(applyAffiliateIds('https://www.mercadolivre.com.br/cupons?x=1', ids));
  assert.equal(semId.searchParams.get('matt_word'), '475630078');
  assert.equal(semId.searchParams.get('x'), '1');
  const deOutro = new URL(applyAffiliateIds('https://produto.mercadolivre.com.br/MLB-1?matt_word=outra', ids));
  assert.equal(deOutro.searchParams.get('matt_word'), '475630078');
  const vitrine = 'https://www.mercadolivre.com.br/social/475630078?matt_word=475630078&matt_tool=78189201';
  assert.equal(applyAffiliateIds(vitrine, ids), vitrine);
  assert.equal(applyAffiliateIds('https://meli.la/2ZLbRqT', ids), 'https://meli.la/2ZLbRqT');
  assert.equal(applyAffiliateIds('https://mercadolivre.com.br.golpe.com/x', ids), 'https://mercadolivre.com.br.golpe.com/x');
});

test('Shopee: utm_source da conta no link longo; link curto fica como veio', () => {
  const novo = new URL(applyAffiliateIds('https://shopee.com.br/cupom?utm_source=an_999', ids));
  assert.equal(novo.searchParams.get('utm_source'), 'an_18361340860');
  assert.equal(new URL(applyAffiliateIds('https://shopee.com.br/x', ids)).searchParams.get('utm_source'), 'an_18361340860');
  assert.equal(applyAffiliateIds('https://s.shopee.com.br/AbC123', ids), 'https://s.shopee.com.br/AbC123');
});

test('Awin: troca o ID só em link que já tem awinaffid; Rakuten vazio não mexe', () => {
  const awin = new URL(applyAffiliateIds('https://www.awin1.com/cread.php?awinmid=1&awinaffid=111', ids));
  assert.equal(awin.searchParams.get('awinaffid'), '2701264');
  const semAfiliado = 'https://www.awin1.com/cread.php?awinmid=1';
  assert.equal(applyAffiliateIds(semAfiliado, ids), semAfiliado);
  const rakuten = 'https://click.linksynergy.com/deeplink?id=XRwbMNfUDPA';
  assert.equal(applyAffiliateIds(rakuten, ids), rakuten);
});
