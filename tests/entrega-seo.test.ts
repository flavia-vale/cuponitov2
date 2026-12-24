import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { absoluteUrl } from '../src/lib/seo.ts';

test('capa relativa ganha o endereço do site; completa fica como está', () => {
  assert.equal(absoluteUrl('/og-default.png'), 'https://www.cuponito.com.br/og-default.png');
  assert.equal(absoluteUrl('https://x.co/a.png'), 'https://x.co/a.png');
  assert.equal(absoluteUrl(null), null);
});

test('página faz parte do site, não da empresa (schema.org: isPartOf espera CreativeWork)', () => {
  const render = readFileSync(new URL('../prerender/render.ts', import.meta.url), 'utf8');
  assert.doesNotMatch(render, /isPartOf: \{ '@id': `\$\{SITE_URL\}\/#organization`/);
});
