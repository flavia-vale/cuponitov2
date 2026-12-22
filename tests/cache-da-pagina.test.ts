import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pageFunctionUrl } from '../prerender/pageFunction.ts';

test('parâmetro de campanha não entra na chave do cache da página', () => {
  assert.equal(pageFunctionUrl('/desconto/x', 'https://www.cuponito.com.br/desconto/x?utm_source=a'), 'https://www.cuponito.com.br/api/pagina?p=%2Fdesconto%2Fx');
});
