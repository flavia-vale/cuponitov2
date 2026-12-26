import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PERGUNTAS, classificar, lerResposta, montarPedido } from '../scripts/lib/citacaoIa.mjs';

test('rodada de IA: as perguntas do plano de 22/11 e do grupo de cupons, nenhuma com a marca', () => {
  assert.equal(PERGUNTAS.length, 16);
  for (const p of PERGUNTAS) assert.doesNotMatch(p, /cuponito/i);
});

test('rodada de IA: cita por fonte ou por nome no texto', () => {
  assert.equal(classificar({ texto: 'veja o site', fontes: ['cuponito.com.br'] }), 'sim');
  assert.equal(classificar({ texto: 'O Cuponito tem grupos', fontes: [] }), 'sim');
  assert.equal(classificar({ texto: 'Pelando e Promobit', fontes: ['pelando.com.br'] }), 'nao');
});

test('rodada de IA: lê fontes da busca e só pede busca quando é o motor com busca', () => {
  const r = lerResposta({
    choices: [{ message: { content: ' ok ', annotations: [{ url_citation: { url: 'https://www.cuponito.com.br/x' } }, { url: 'https://cuponito.com.br/y' }] } }],
    usage: { prompt_tokens: 10, completion_tokens: 5 },
  });
  assert.deepEqual(r.fontes, ['cuponito.com.br']);
  assert.equal(r.texto, 'ok');
  assert.ok('web_search_options' in montarPedido('q', 'm', { busca: true }));
  assert.ok(!('web_search_options' in montarPedido('q', 'm')));
});

test('rodada de IA: repete só quando o motor com busca não trouxe fonte nenhuma', async () => {
  const { precisaRepetir } = await import('../scripts/lib/citacaoIa.mjs');
  assert.equal(precisaRepetir('ws-busca', { fontes: [] }), true);
  assert.equal(precisaRepetir('ws-busca', { fontes: ['promobit.com.br'] }), false);
  assert.equal(precisaRepetir('ws-memoria', { fontes: [] }), false);
  assert.equal(precisaRepetir({ busca: true }, {}), true);
  assert.equal(precisaRepetir('motor-que-nao-existe', { fontes: [] }), false);
});
