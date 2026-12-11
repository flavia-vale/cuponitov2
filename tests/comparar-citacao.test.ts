import { test } from 'node:test';
import assert from 'node:assert/strict';
import { compararMarkdown, compararRodadas, posicaoCuponito } from '../scripts/lib/compararCitacao.mjs';

const r = (motor: string, pergunta: string, citou: string, fontes: string[], links: string[]) => ({ motor, pergunta, citou, fontes, links });

test('posição do Cuponito: ordem do primeiro link do domínio; — (null) se não está', () => {
  assert.equal(posicaoCuponito(['https://pelando.com.br/a', 'https://www.cuponito.com.br/grupo', 'https://cuponito.com.br/x']), 2);
  assert.equal(posicaoCuponito(['https://pelando.com.br/a']), null);
  assert.equal(posicaoCuponito([]), null);
  assert.equal(posicaoCuponito(undefined), null);
  // domínio parecido não conta
  assert.equal(posicaoCuponito(['https://naocuponito.com.br/x']), null);
});

test('compara por pergunta e motor: citou antes/agora, fontes que entraram e saíram, posição', () => {
  const anterior = [r('ws-busca', 'p1', 'nao', ['promobit.com.br', 'pelando.com.br'], ['https://promobit.com.br/a'])];
  const atual = [
    r('ws-busca', 'p1', 'sim', ['pelando.com.br', 'cuponito.com.br'], ['https://pelando.com.br/a', 'https://cuponito.com.br/grupo']),
    r('ws-busca', 'p2', 'nao', ['x.com'], []),
  ];
  const [a, b] = compararRodadas(anterior, atual);
  assert.equal(a.citouAntes, false);
  assert.equal(a.citouAgora, true);
  assert.deepEqual(a.entraram, ['cuponito.com.br']);
  assert.deepEqual(a.sairam, ['promobit.com.br']);
  assert.equal(a.posicaoAntes, null);
  assert.equal(a.posicaoAgora, 2);
  assert.equal(b.temAnterior, false);
  assert.equal(b.citouAntes, null);
  assert.deepEqual(b.entraram, []);
});

test('mesma pergunta em motores diferentes não se mistura', () => {
  const anterior = [r('ws-memoria', 'p1', 'sim', [], [])];
  const [x] = compararRodadas(anterior, [r('ws-busca', 'p1', 'nao', [], [])]);
  assert.equal(x.temAnterior, false);
});

test('markdown traz ✔/✘, posição e o aviso de rodada parcial', () => {
  const md = compararMarkdown(
    [r('ws-busca', 'p1', 'nao', ['a.com'], [])],
    [r('ws-busca', 'p1', 'sim', ['cuponito.com.br'], ['https://cuponito.com.br/x']), r('ws-busca', 'p2', 'nao', [], [])],
    { rotuloAnterior: '2026-12-10', rotuloAtual: '2026-12-11' }
  );
  assert.match(md, /2026-12-10 → 2026-12-11/);
  assert.match(md, /\| ws-busca \| p1 \| ✘ \| ✔ \| — → 1º \| cuponito\.com\.br \| a\.com \|/);
  assert.match(md, /Cuponito citado em 1 de 2/);
  assert.match(md, /não existe na rodada anterior/);
});
