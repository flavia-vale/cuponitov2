import { test } from 'node:test';
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';

registerHooks({
  resolve: (specifier, context, next) =>
    next(/^\.{1,2}\//.test(specifier) && !/\.[a-z]+$/.test(specifier) ? `${specifier}.ts` : specifier, context),
});
const { rankPageOffers } = await import('../src/lib/offerRanking.ts');
const { injectIntoShell } = await import('../prerender/html.ts');

const now = new Date('2026-12-28T12:00:00Z');
let n = 0;
const offer = (text: string, hoursAgo: number, store = 'shopee') => ({
  text, store, link: `https://loja.test/${n++}`, image: null, sentAt: new Date(now.getTime() - hoursAgo * 3_600_000).toISOString(),
});
const rank = (pageSlug: string, offers: ReturnType<typeof offer>[]) => rankPageOffers(offers, { pageSlug, now }).map(o => o.text);

// Textos reais dos grupos em 27 e 28/12/2026.
test('celular: o aparelho vem antes de película, controle, relógio e shorts', () => {
  const top = rank('celular', [
    offer('🏷️ Kit Película Lente De Câmera Compatível 💡 UTILIDADE PÚBLICA!! 💰 R$ 20,00 → R$ 8,00', 1),
    offer('📣 ATENÇÃO, GALERA DO GRUPO! 🛍️ Shorts Bermuda Compressão 2 Em 1 De R$ 69,99 💥 Por R$ 24,99', 2),
    offer('😍 QUE ACHADO É ESSE?! 🛍️ Smartwatch Galaxy Fit3 Tela Amoled1.6 Monitor De R$ 529,00 💥 Por R$ 449,00', 3),
    offer('💡 UTILIDADE PÚBLICA!! 🛍️ Smartphone Samsung Galaxy A27 5G 128GB De R$ 2855,00 💥 Por R$ 1255,00', 20),
  ]);
  assert.match(top[0], /A27/);
});

test('PC gamer: alterna placa, monitor e SSD, e deixa iPhone e TV depois', () => {
  const top = rank('pc-gamer', [
    offer('🎯 ACHADINHO DO DIA, CORRE! 🛍️ iPhone 18 Pro 1tb Glacial De R$ 11999,00 💥 Por R$ 10799,00', 1),
    offer('📺 HORA DE ASSISTIR EM 4K! 🛍️ Smart TV Toshiba QLED 4K 55 Polegadas De R$ 4997,84 💥 Por R$ 2498,92', 1.5),
    offer('🎮 MONITOR GAMER PARA JOGAR MUITO! 🛍️ Monitor Gamer AOC AGON 25" 310Hz De R$ 2733,96 💥 Por R$ 1449,00', 2),
    offer('🖥️ MONITOR GAMER 144HZ, BORA JOGAR! 🛍️ Monitor LG 27" IPS 144Hz De R$ 1129,70 💥 Por R$ 756,90', 3),
    offer('🎮 PLACA DE VÍDEO PARA JOGAR! 🛍️ Placa de Vídeo MSI RTX 5060 💥 Por R$ 3799,99', 4),
    offer('🚀 SEU PC GANHANDO VELOCIDADE! 🛍️ SSD Kingston NV3 M.2 1TB NVMe De R$ 1122,45 💥 Por R$ 1100,00', 5),
  ]);
  assert.match(top[0], /AGON/);
  assert.match(top[1], /RTX 5060/);
  assert.match(top[2], /SSD/);
  assert.match(top[3], /LG 27/);
});

test('cupons: o cupom vem antes do produto', () => {
  const top = rank('cupons', [
    offer('🔔 ALERTA DE OFERTA NO GRUPO! 🛍️ Transformador 5000va De 110 De R$ 330,00 💥 Por R$ 219,99', 1, 'mercadolivre'),
    offer('🧡 CUPONS SHOPEE NO AR 🧡 🎟️ NOVO CUPOM SHOPEE 🎟️ R$ 15 OFF (em compras acima de R$ 189)', 30),
  ]);
  assert.match(top[0], /CUPONS SHOPEE/);
  assert.deepEqual(rank('cupons', [
    offer('🚨 CUPOM TSARBOMBA 🚨 🎟️ TBCSL5 LIMITED CLEARANCE SALE Válido até 30/11', 60, 'awin'),
    offer('🚨 CUPOM KABUM BR 🚨 🎟️ PERI10 10% OFF em periféricos Válido até 01/01', 60, 'awin'),
  ]).map(t => /PERI10/.test(t)), [true]);
});

test('os dados da home não vão junto na casca das outras páginas', () => {
  const shell = '<head><title>Home</title><script type="application/ld+json">{"name":"Top Cupons"}</script></head><body><div id="root"><noscript></noscript></div></body>';
  const html = injectIntoShell(shell, '<script type="application/ld+json">{"name":"C&A"}</script>', '<p>C&A</p>');
  assert.doesNotMatch(html, /Top Cupons/);
  assert.match(html, /"name":"C&A"/);
});
