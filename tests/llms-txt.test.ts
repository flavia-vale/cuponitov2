import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { buildLlmsTxt, llmsGroupLine, splitLlmsTemplate, urlsOf, type LlmsGroup } from '../src/lib/llmsTxt.ts';

const reserva = readFileSync(new URL('../public/llms-reserva.txt', import.meta.url), 'utf8');
const BASE = 'https://www.cuponito.com.br';

/** Uma página publicada no banco para cada URL de grupo da reserva (o que o painel tem hoje). */
function gruposDaReserva(): LlmsGroup[] {
  return urlsOf(reserva)
    .filter(url => /^https:\/\/www\.cuponito\.com\.br\/(grupo-whatsapp|ofertas)(\/|$)/.test(url))
    .map(url => {
      const path = url.slice(BASE.length);
      if (path.startsWith('/ofertas/')) return { slug: path.slice('/ofertas/'.length), page_type: 'offers' };
      return { slug: path === '/grupo-whatsapp' ? 'principal' : path.slice('/grupo-whatsapp/'.length) };
    });
}

test('linha de grupo: nome, assuntos e volume só quando existem; URL pelo tipo da página', () => {
  assert.equal(
    llmsGroupLine({ slug: 'celular', group_name: 'Promo Celular', topics: 'celulares', offer_volume: 'cerca de 5 ofertas por dia' }),
    `- Promo Celular, celulares, cerca de 5 ofertas por dia: ${BASE}/grupo-whatsapp/celular`
  );
  assert.equal(llmsGroupLine({ slug: 'racao', page_type: 'offers', group_name: 'Promo Pet' }), `- Promo Pet: ${BASE}/ofertas/racao`);
  assert.equal(llmsGroupLine({ slug: 'principal', h1: 'Grupo de ofertas' }), `- Grupo de ofertas: ${BASE}/grupo-whatsapp`);
});

test('nenhuma URL do llms.txt de hoje some quando as páginas estão publicadas', () => {
  const { header, fixed, footer } = splitLlmsTemplate(reserva);
  const gerado = buildLlmsTxt(header, gruposDaReserva(), footer, fixed);
  const faltam = urlsOf(reserva).filter(url => !urlsOf(gerado).includes(url));
  assert.deepEqual(faltam, []);
});

test('o que não é página de grupo nunca depende do banco (continua com a lista de grupos vazia)', () => {
  const { header, fixed, footer } = splitLlmsTemplate(reserva);
  const semGrupos = buildLlmsTxt(header, [], footer, fixed);
  const naoGrupo = urlsOf(reserva).filter(url => !/\/(grupo-whatsapp|ofertas)(\/|$)/.test(url));
  for (const url of naoGrupo) assert.ok(urlsOf(semGrupos).includes(url), `sumiu: ${url}`);
  // exemplos que moram no meio do arquivo e precisam sobreviver
  for (const url of [`${BASE}/grupos-de-promocao`, `${BASE}/achadinhos-hoje`, 'https://t.me/promotechnerd', `${BASE}/blog/grupo-de-ofertas-whatsapp-e-confiavel`]) {
    assert.ok(urlsOf(semGrupos).includes(url), `sumiu: ${url}`);
  }
});

test('grupo despublicado sai da lista; grupo novo entra; ordem por sort_order e slug', () => {
  const { header, fixed, footer } = splitLlmsTemplate(reserva);
  const grupos: LlmsGroup[] = [
    { slug: 'zeta', group_name: 'Zeta', sort_order: 2 },
    { slug: 'alfa', group_name: 'Alfa', sort_order: 2 },
    { slug: 'primeiro', group_name: 'Primeiro', sort_order: 1 },
  ];
  const gerado = buildLlmsTxt(header, grupos, footer, fixed);
  const pos = (s: string) => gerado.indexOf(s);
  assert.ok(pos('- Primeiro:') < pos('- Alfa:') && pos('- Alfa:') < pos('- Zeta:'));
  assert.ok(!gerado.includes('/ofertas/tenis'), 'tenis não está publicada no teste, então sai');
  assert.match(gerado, /## Posts em destaque/);
});

test('arquivo sem os marcadores volta inteiro como topo (a API serve a reserva)', () => {
  const parts = splitLlmsTemplate('# Qualquer texto\n');
  assert.equal(parts.footer, '');
  assert.equal(parts.header, '# Qualquer texto\n');
});
