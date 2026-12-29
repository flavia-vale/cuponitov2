import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cacheKeyUrl, cached, freshness } from '../worker/cache.ts';
import { canonicalRedirect, matcherToRegExp } from '../worker/routing.ts';

test('parâmetro de campanha não entra na chave do cache; loja, grupo e versão entram', () => {
  assert.equal(cacheKeyUrl('https://www.cuponito.com.br/desconto/x?utm_source=a', 'v1'), 'https://www.cuponito.com.br/desconto/x?__v=v1');
  assert.notEqual(cacheKeyUrl('https://a.com/o.json?loja=amazon', 'v1'), cacheKeyUrl('https://a.com/o.json?loja=shopee', 'v1'));
  assert.notEqual(cacheKeyUrl('https://a.com/', 'v1'), cacheKeyUrl('https://a.com/', 'v2'));
});

test('só guarda resposta com s-maxage', () => {
  assert.deepEqual(freshness('public, s-maxage=300, stale-while-revalidate=600'), { fresh: 300, stale: 600 });
  assert.equal(freshness('no-store'), null);
  assert.equal(freshness('public, max-age=86400'), null);
});

test('segunda visita vem do cache sem montar de novo', async () => {
  const saved = new Map<string, Response>();
  const cache = { match: async (k: string) => saved.get(k)?.clone(), put: async (k: string, r: Response) => void saved.set(k, r) };
  let builds = 0;
  const produce = async () => new Response(`p${++builds}`, { headers: { 'Cache-Control': 'public, s-maxage=300' } });
  const first = await cached(cache, 'k', () => {}, produce);
  const second = await cached(cache, 'k', () => {}, produce);
  assert.equal(first.headers.get('X-Pagina-Cache'), 'MISS');
  assert.equal(second.headers.get('X-Pagina-Cache'), 'HIT');
  assert.equal(await second.text(), 'p1');
});

test('um endereço só: www, https e sem barra no fim', () => {
  const to = (u: string) => canonicalRedirect(new URL(u))?.headers.get('Location') ?? null;
  assert.equal(to('http://cuponito.com.br/lojas/?a=1'), 'https://www.cuponito.com.br/lojas?a=1');
  assert.equal(to('https://www.cuponito.com.br/'), null);
  assert.ok(matcherToRegExp('/store/:path*').test('/store/a/b'));
  assert.ok(matcherToRegExp('/blog/:slug').test('/blog/x'));
  assert.ok(!matcherToRegExp('/blog/:slug').test('/blog/x/y'));
});
