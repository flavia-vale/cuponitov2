import { test } from 'node:test';
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';

registerHooks({
  resolve: (specifier, context, next) =>
    next(/^\.{1,2}\//.test(specifier) && !/\.[a-z]+$/.test(specifier) ? `${specifier}.ts` : specifier, context),
});
const { readAllRows } = await import('../src/lib/readAllRows.ts');
const { isPersonClick } = await import('../src/lib/groupJoinTracking.ts');
const { chatgptAlert } = await import('../src/lib/chatgptAlert.ts');

test('lê todas as linhas mesmo quando o banco devolve no máximo 1.000 por vez', async () => {
  const banco = Array.from({ length: 2087 }, (_, i) => ({ id: i + 1 })).reverse();
  for (const teto of [1000, 500]) {
    const linhas = await readAllRows(async before => banco.filter(l => before === null || l.id < before).slice(0, teto));
    assert.equal(linhas.length, 2087);
    assert.equal(new Set(linhas.map(l => l.id)).size, 2087);
  }
  assert.deepEqual(await readAllRows(async () => []), []);
});

test('erro na leitura aparece, em vez de um total cortado', async () => {
  await assert.rejects(readAllRows(async before => { if (before) throw new Error('rede'); return [{ id: 5 }]; }), /rede/);
  await assert.rejects(readAllRows(async () => [{ id: 1 }]), /páginas/);
});

test('pessoa × robô', () => {
  assert.equal(isPersonClick({ origin: 'directory', source: 'chatgpt.com' }), true);
  assert.equal(isPersonClick({ origin: 'store', source: null, gclid: 'Cj0KCQiA1234567' }), true);
  assert.equal(isPersonClick({ origin: 'dir_gruposwhats', source: null }), true);
  assert.equal(isPersonClick({ origin: 'store', source: null }), false);
  assert.equal(isPersonClick({ origin: 'html_store', source: 'chatgpt.com' }), false);
});

// Visitas por dia do ChatGPT de 09/11 a 27/12/2026 (site todo e /grupos-de-promocao), medidas no banco.
const SITE = [2, 32, 42, 45, 41, 37, 32, 80, 43, 47, 52, 32, 37, 50, 47, 42, 36, 88, 85, 44, 52, 31, 31, 25, 31, 28, 35, 33, 28, 32, 28, 27, 16, 28, 42, 48, 36, 34, 25, 10, 19, 15, 16, 11, 9, 6, 9, 7, 17];
const DIRETORIO = [0, 0, 3, 18, 22, 9, 9, 19, 9, 12, 19, 12, 10, 15, 13, 13, 13, 23, 24, 11, 10, 10, 11, 10, 11, 3, 8, 14, 10, 9, 11, 12, 3, 4, 7, 6, 6, 7, 5, 0, 0, 2, 0, 0, 0, 1, 0, 0, 0];
const INICIO = Date.parse('2026-11-09T12:00:00Z'); // 9h em São Paulo
const DIA = 86_400_000;
let pagina = 0;
const visitas = SITE.flatMap((total, dia) =>
  Array.from({ length: total }, (_, i) => ({
    created_at: new Date(INICIO + dia * DIA + i * 1000).toISOString(),
    origin: 'x',
    page_path: i < DIRETORIO[dia] ? '/grupos-de-promocao' : `/p${pagina++}`,
    device: 'mobile',
    source: 'chatgpt.com',
  }))
).map((clique, i, todos) => {
  // Cliques do diretório separados por 11 minutos: cada um é uma visita.
  if (clique.page_path !== '/grupos-de-promocao') return clique;
  const antes = todos.slice(0, i).filter(c => c.page_path === clique.page_path && c.created_at.slice(0, 10) === clique.created_at.slice(0, 10)).length;
  return { ...clique, created_at: new Date(Date.parse(`${clique.created_at.slice(0, 10)}T12:00:00Z`) + antes * 11 * 60_000).toISOString() };
});
const avisoNoDia = (dia: number) => chatgptAlert(visitas, new Date(INICIO + dia * DIA));
const DIA_20_12 = 41;

test('histórico real: avisa em 20/12, com os dados de 18 e 19/12, e nunca antes', () => {
  for (let dia = 17; dia < DIA_20_12; dia += 1) assert.equal(avisoNoDia(dia).site, null, `dia ${dia}`);
  const aviso = avisoNoDia(DIA_20_12);
  assert.ok(aviso.site && aviso.site.now < aviso.site.before / 2);
  assert.equal(aviso.pages[0].path, '/grupos-de-promocao');
});

test('vários grupos abertos em sequência contam como uma visita; robô e outras fontes ficam fora', () => {
  const now = new Date('2026-12-20T12:00:00Z');
  const clique = (min: number, extra = {}) => ({ created_at: new Date(Date.parse('2026-12-15T12:00:00Z') + min * 60_000).toISOString(), origin: 'x', page_path: '/a', device: 'mobile', source: 'chatgpt.com', ...extra });
  assert.deepEqual(chatgptAlert(Array.from({ length: 17 }, (_, i) => clique(i)), now).pages, []);
  assert.deepEqual(chatgptAlert(Array.from({ length: 17 }, (_, i) => clique(i * 11)), now).pages, [{ path: '/a', before: 17 }]);
  assert.deepEqual(chatgptAlert(Array.from({ length: 17 }, (_, i) => clique(i * 11, { source: 'google.com' })), now).pages, []);
  assert.deepEqual(chatgptAlert(Array.from({ length: 17 }, (_, i) => clique(i * 11, { origin: 'html_x' })), now).pages, []);
  assert.deepEqual(chatgptAlert([], now), { site: null, pages: [] });
});
