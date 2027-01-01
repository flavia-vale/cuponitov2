import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';

registerHooks({
  resolve: (specifier, context, next) =>
    next(/^\.{1,2}\//.test(specifier) && !/\.[a-z]+$/.test(specifier) ? `${specifier}.ts` : specifier, context),
});
const { matchesRowTerms, parseRowTerms, pickRowOffers } = await import('../src/lib/homeOfferRows.ts');
const { isMainOffer } = await import('../src/lib/offerRanking.ts');

const sql = readFileSync('supabase/migrations/20270101040000_faixas_da_home_por_assunto.sql', 'utf8');
const termsOf = (slug: string) => parseRowTerms(sql.match(new RegExp(`\\('${slug}', '([^']{20,})'\\)`))![1]);
let n = 0;
const offer = (name: string, price = '1.500,00', sentAt = new Date().toISOString()) =>
  ({ text: `🛍️ ${name} 💥 Por R$ ${price}`, link: `https://meli.la/x${(n += 1)}`, store: 'mercadolivre', sentAt, image: 'https://http2.mlstatic.com/a.jpg' }) as never;

test('faixa com termos próprios: fica o produto do assunto, sai o resto do grupo', () => {
  const casos: Array<[string, string[], string[]]> = [
    ['geladeira', ['Frigobar 45 Litros Inverter', 'Micro-ondas Panasonic 21 Litros'], ['Lavador Nasal 250ml Buba', 'Painel TV Mônaco até 43 polegadas', 'Porta ovos 4 andares para geladeira']],
    ['maquiagem', ['Batom Líquido Matte', 'Shampoo Truss 1L'], ['Papel Alumínio Grosso', 'Tesoura De Corte', 'Carrinho para Shampoo']],
    ['fraldas', ['Kit Berço Americano', 'Fralda Huggies'], ['Cortina MADRI LUXO']],
    ['ventilador', ['Ventilador de Coluna Arno'], ['Escova Ventilador Flexível']],
  ];
  for (const [slug, dentro, fora] of casos) {
    for (const name of dentro) assert.ok(matchesRowTerms(offer(name), termsOf(slug)), `${slug}: ${name}`);
    for (const name of fora) assert.ok(!matchesRowTerms(offer(name), termsOf(slug)), `${slug}: ${name}`);
  }
});

test('faixa sem termos próprios: só o produto principal da página', () => {
  assert.ok(isMainOffer(offer('iPhone 16e 128 GB', '2.944,00'), 'iphone', ['iphone']));
  assert.ok(!isMainOffer(offer('Kit 3 Películas 3D iPhone', '19,90'), 'iphone', ['iphone']));
  assert.ok(!isMainOffer(offer('Mochila para Notebook Executiva', '950,00'), 'notebook', ['notebook']));
});

test('mesmo produto com links diferentes vira um card; oferta velha não entra', () => {
  const old = new Date(Date.now() - 20 * 86_400_000).toISOString();
  const rows = pickRowOffers([offer('Ventilador Arno 40cm'), offer('Ventilador Arno 40cm')], [offer('Ventilador Mondial', '99,00', old)], () => true);
  assert.equal(rows.length, 1);
});
