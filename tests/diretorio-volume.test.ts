import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  applyOfferStats, computedOfferVolume, displayOfferVolume, sortDirectoryGroups, DIRECTORY_SORT_NOTE,
  type DirectorySection,
} from '../src/lib/whatsappGroup.ts';

const now = new Date('2026-12-11T12:00:00Z');
const velho = '2026-11-20T00:00:00Z'; // mais de 7 dias de arquivo
const novo = '2026-12-08T00:00:00Z'; // só 3 dias

test('volume calculado: por dia (média de 7 dias, arredondada)', () => {
  assert.equal(computedOfferVolume({ offers_7d: 350, first_sent_at: velho }, now), 'cerca de 50 ofertas por dia');
  assert.equal(computedOfferVolume({ offers_7d: 10, first_sent_at: velho }, now), 'cerca de 1 oferta por dia'); // 1,43 → 1
  assert.equal(computedOfferVolume({ offers_7d: 7, first_sent_at: velho }, now), 'cerca de 1 oferta por dia');
});

test('volume calculado: menos de 1 por dia vira "por semana" com N = ofertas da semana', () => {
  assert.equal(computedOfferVolume({ offers_7d: 2, first_sent_at: velho }, now), 'cerca de 2 ofertas por semana');
  assert.equal(computedOfferVolume({ offers_7d: 1, first_sent_at: velho }, now), 'cerca de 1 oferta por semana');
  assert.equal(computedOfferVolume({ offers_7d: 6, first_sent_at: velho }, now), 'cerca de 6 ofertas por semana');
});

test('volume calculado: null com menos de 7 dias de arquivo, sem oferta, sem data ou sem medição', () => {
  assert.equal(computedOfferVolume({ offers_7d: 50, first_sent_at: novo }, now), null);
  assert.equal(computedOfferVolume({ offers_7d: 0, first_sent_at: velho }, now), null);
  assert.equal(computedOfferVolume({ offers_7d: 5, first_sent_at: null }, now), null);
  assert.equal(computedOfferVolume({ offers_7d: 5, first_sent_at: 'lixo' }, now), null);
  assert.equal(computedOfferVolume(null, now), null);
});

test('volume exibido: calculado > manual > null', () => {
  assert.equal(displayOfferVolume('cerca de 50 ofertas por dia', 'cerca de 30 ofertas por dia'), 'cerca de 50 ofertas por dia');
  assert.equal(displayOfferVolume(null, 'cerca de 30 ofertas por dia'), 'cerca de 30 ofertas por dia');
  assert.equal(displayOfferVolume(null, '  '), null);
  assert.equal(displayOfferVolume(null, null), null);
});

test('ordem: mais ofertas na semana primeiro, sem medição por último, empate por sort_order', () => {
  const grupos = [
    { slug: 'a', offers7d: null, sortOrder: 1 },
    { slug: 'b', offers7d: 10, sortOrder: 5 },
    { slug: 'c', offers7d: 10, sortOrder: 2 },
    { slug: 'd', offers7d: 300, sortOrder: 9 },
    { slug: 'e', offers7d: 0, sortOrder: 3 },
  ];
  assert.deepEqual(sortDirectoryGroups(grupos).map(g => g.slug), ['d', 'c', 'b', 'e', 'a']);
});

const secao = (...slugs: Array<[string, string, number]>): DirectorySection[] => [
  { name: 'Tecnologia', groups: slugs.map(([slug, volume, sortOrder]) => ({ slug, name: slug, topics: 't', volume, pagePath: `/grupo-whatsapp/${slug}`, hasTelegram: false, sortOrder })) },
];

test('sem nenhuma medição: seções saem como vieram (a página fica igual à de hoje)', () => {
  const entrada = secao(['a', 'cerca de 5 ofertas por dia', 1], ['b', '', 2]);
  const { sections, hasStats } = applyOfferStats(entrada, {}, now);
  assert.equal(hasStats, false);
  assert.equal(sections, entrada);
});

test('com medição: volume medido no lugar do manual, ordem por ofertas, manual como plano B', () => {
  const entrada = secao(['a', 'cerca de 5 ofertas por dia', 1], ['b', 'cerca de 9 ofertas por dia', 2], ['c', '', 3]);
  const { sections, hasStats } = applyOfferStats(
    entrada,
    { a: { offers_7d: 70, first_sent_at: velho }, b: { offers_7d: 700, first_sent_at: novo } },
    now
  );
  assert.equal(hasStats, true);
  const g = Object.fromEntries(sections[0].groups.map(x => [x.slug, x]));
  assert.deepEqual(sections[0].groups.map(x => x.slug), ['b', 'a', 'c']); // b tem mais ofertas, mesmo com pouco arquivo
  assert.equal(g.a.volume, 'cerca de 10 ofertas por dia'); // medido
  assert.equal(g.b.volume, 'cerca de 9 ofertas por dia'); // <7 dias de arquivo: fica o manual
  assert.equal(g.c.volume, ''); // sem dado nenhum: nada inventado
  assert.match(DIRECTORY_SORT_NOTE, /última semana/);
});
