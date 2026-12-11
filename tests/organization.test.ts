import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isHttpsUrl, organizationSameAs, socialProfileUrls } from '../src/lib/organization.ts';

const defaults = ['https://whatsapp.com/channel/abc'];

test('sem perfis no painel: só os de sempre (comportamento de hoje)', () => {
  assert.deepEqual(organizationSameAs(undefined, defaults), defaults);
  assert.deepEqual(organizationSameAs([], defaults), defaults);
});

test('perfis do painel entram depois dos de sempre, sem repetir', () => {
  assert.deepEqual(
    organizationSameAs(['https://instagram.com/cuponito', defaults[0], ' https://instagram.com/cuponito '], defaults),
    [defaults[0], 'https://instagram.com/cuponito']
  );
});

test('só https com host: http, javascript, texto solto e tipos errados ficam de fora', () => {
  assert.deepEqual(
    organizationSameAs(['http://x.com/a', 'javascript:alert(1)', 'instagram.com/x', 42, null, 'https://localhost'], defaults),
    defaults
  );
  assert.equal(isHttpsUrl('https://www.instagram.com/cuponito'), true);
});

test('valor salvo no banco: { urls } válido; outra forma vira vazio', () => {
  assert.deepEqual(socialProfileUrls({ urls: ['https://a.com/x', 'ftp://b.com'] }), ['https://a.com/x']);
  assert.deepEqual(socialProfileUrls(null), []);
  assert.deepEqual(socialProfileUrls({ urls: 'https://a.com' }), []);
});
