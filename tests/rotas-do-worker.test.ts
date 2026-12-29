import { test } from 'node:test';
import assert from 'node:assert/strict';
import { canonicalRedirect } from '../worker/routing.ts';

test('um endereço só: www, https e sem barra no fim', () => {
  const to = (u: string) => canonicalRedirect(new URL(u))?.headers.get('Location') ?? null;
  assert.equal(to('http://cuponito.com.br/lojas/?a=1'), 'https://www.cuponito.com.br/lojas?a=1');
  assert.equal(to('https://www.cuponito.com.br/'), null);
});
