import { test } from 'node:test';
import assert from 'node:assert/strict';
import { changedUrls, INDEXNOW_MAX_URLS } from '../src/lib/indexnowUrls.ts';

const base = 'https://www.cuponito.com.br';
const now = new Date('2026-12-11T12:00:00Z');
const recente = '2026-12-11T08:00:00Z';
const antiga = '2026-12-09T08:00:00Z';

test('só entra o que mudou nas últimas 24 h, com o caminho de cada tipo', () => {
  const urls = changedUrls(
    {
      groupPages: [
        { slug: 'celular', updated_at: recente },
        { slug: 'tenis', page_type: 'offers', updated_at: recente },
        { slug: 'principal', updated_at: recente },
        { slug: 'diretorio', page_type: 'directory', updated_at: recente },
        { slug: 'velha', updated_at: antiga },
      ],
      stores: [{ slug: 'amazon', updated_at: recente }, { slug: 'kabum', updated_at: antiga }],
      posts: [{ slug: 'post-novo', updated_at: recente }, { slug: 'post-velho', updated_at: antiga }],
    },
    base,
    now
  );
  assert.deepEqual(urls, [
    `${base}/grupo-whatsapp/celular`,
    `${base}/ofertas/tenis`,
    `${base}/grupo-whatsapp`,
    `${base}/grupos-de-promocao`,
    `${base}/desconto/amazon`,
    `${base}/blog/post-novo`,
  ]);
});

test('URLs únicas, base com barra final, data inválida ou ausente ignorada', () => {
  const urls = changedUrls(
    {
      groupPages: [{ slug: 'a', updated_at: recente }, { slug: 'a', updated_at: recente }, { slug: 'b', updated_at: null }, { slug: 'c', updated_at: 'lixo' }],
    },
    `${base}/`,
    now
  );
  assert.deepEqual(urls, [`${base}/grupo-whatsapp/a`]);
});

test('loja duplicada (slug com UUID) fica de fora', () => {
  const urls = changedUrls({ stores: [{ slug: 'amazon-0a1b2c3d-1111-2222-3333-444455556666', updated_at: recente }] }, base, now);
  assert.deepEqual(urls, []);
});

test('no máximo 10.000 URLs', () => {
  const posts = Array.from({ length: INDEXNOW_MAX_URLS + 50 }, (_, i) => ({ slug: `p${i}`, updated_at: recente }));
  assert.equal(changedUrls({ posts }, base, now).length, INDEXNOW_MAX_URLS);
});
