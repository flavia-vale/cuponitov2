import { test } from 'node:test';
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';

registerHooks({
  resolve: (specifier, context, next) =>
    next(/^\.{1,2}\//.test(specifier) && !/\.[a-z]+$/.test(specifier) ? `${specifier}.ts` : specifier, context),
});
const { directorySummary, DIRECTORY_SORT_NOTE } = await import('../src/lib/whatsappGroup.ts');
const { latestOffersByGroup } = await import('../src/lib/groupOfferFeed.ts');
const { renderDirectoryPage } = await import('../prerender/render.ts');

const now = new Date('2026-12-31T12:00:00Z');
const velho = '2026-11-20T00:00:00Z';
const g = (slug: string, name: string) => ({ slug, name, topics: 't', volume: '', pagePath: null, hasTelegram: false, sortOrder: 1 });
const sections = [{ name: 'A', groups: [g('a', 'Promo A'), g('b', 'Promo B')] }, { name: 'B', groups: [g('c', 'Promo C'), g('d', 'Promo D')] }];
const stats = {
  a: { offers_7d: 1400, first_sent_at: velho },
  b: { offers_7d: 70, first_sent_at: velho },
  c: { offers_7d: 5, first_sent_at: '2026-12-30T00:00:00Z' }, // arquivo curto: soma, mas não é "o que menos manda"
  d: { offers_7d: 0, first_sent_at: velho },
};

test('resumo: soma e data reais; mais e menos só com 7 dias de arquivo', () => {
  assert.equal(
    directorySummary(sections, stats, now),
    'Nos 7 dias até 31/12/2026, o site registrou 1.475 ofertas em 3 destes grupos. O que mais manda é o Promo A (cerca de 200 ofertas por dia); o que menos manda é o Promo B (cerca de 10 ofertas por dia).'
  );
  assert.equal(directorySummary(sections, {}, now), null);
});

const join = (feed: string) => `https://linkdivulgador.com.br/g/${feed}`;
const latest = (topics: string, text: string, terms: string | null = null) =>
  latestOffersByGroup([{ slug: 'x', join_url: join('promo-x'), topics, offer_terms: terms }], null, [
    { feed_slug: 'promo-x', text, link: 'https://meli.la/abc', store: 'mercadolivre', sent_at: '2026-12-31T10:00:00Z' } as never,
  ]).x;

test('última oferta fora do assunto do grupo não aparece; a do assunto e a do grupo geral, sim', () => {
  const pet = 'ração para cachorro e gato, areia, antipulgas e petiscos';
  assert.equal(latest(pet, 'DREAME L40 Ultra Robô Aspirador'), undefined);
  assert.ok(latest(pet, 'Ração Golden 15 kg para gatos'));
  assert.equal(latest('materiais de manicure, unha e salão', 'Registro De Metal'), undefined);
  assert.ok(latest('celulares e acessórios', 'Motorola Edge 60', 'motorola'));
  // Com termos na própria página, só eles valem: "impressora" sozinha não basta.
  assert.equal(latest('impressora 3D, filamento', 'Impressora Térmica Bluetooth', 'impressora 3d,filamento'), undefined);
  assert.ok(latest('Shopee, Mercado Livre, Amazon', 'Garrafa térmica'));
});

test('HTML: data é a da página, não a da oferta; ordem explicada uma vez só', () => {
  const page = { slug: 'grupos-de-promocao', title: 'T', h1: 'H', meta_description: 'd', intro: 'i', content: '', faq: [], updated_at: '2026-12-20T12:00:00Z', page_type: 'directory' };
  const offer = { text: 'Oferta', link: 'https://meli.la/a', store: null, sentAt: '2026-12-31T10:00:00Z' };
  const { head, body } = renderDirectoryPage(page as never, { sections, joinLinks: {}, author: null, stats, latestOffers: { a: offer }, now }, { stores: [], posts: [] } as never);
  assert.match(head, /"dateModified":"2026-12-20/);
  assert.doesNotMatch(head, /2026-12-31T10/);
  assert.equal(body.split(DIRECTORY_SORT_NOTE).length - 1, 1);
  assert.match(body, /1\.475 ofertas/);
});
