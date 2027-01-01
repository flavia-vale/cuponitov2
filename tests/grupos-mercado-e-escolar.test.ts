import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';

const MIGRATIONS = ['20270101180000_promo_material_escolar', '20270101190000_promo_mercado'];

for (const name of MIGRATIONS) {
  const sql = readFileSync(`supabase/migrations/${name}.sql`, 'utf8');
  const content = sql.match(/\$md\$([\s\S]*?)\$md\$/)![1];

  test(`${name}: imagem existe, fala com fonte, para quem não serve e autora`, () => {
    const image = content.match(/!\[[^\]]{40,}\]\(https:\/\/www\.cuponito\.com\.br(\/[^)]+)\)/);
    assert.ok(image && existsSync(`public${image[1]}`));
    assert.match(content, /\]\(https:\/\/[^)]+\)[^\n]*:\n\n> “[^”]+”/);
    assert.match(content, /## Para quem [^\n]*não serve/);
    assert.match(content, /Flávia Vale/);
  });

  test(`${name}: não mexe nas 5 páginas em medição até 21/01/2027`, () => {
    for (const slug of ['grupos-de-promocao', 'tenis', 'perfume', 'celulares', 'pc-gamer']) assert.ok(!sql.includes(`'${slug}'`), slug);
  });
}

test('supermercado: o preço por medida da tabela bate com a conta', () => {
  const sql = readFileSync('supabase/migrations/20270101190000_promo_mercado.sql', 'utf8');
  const number = (text: string) => Number(text.replace(',', '.'));
  const rows = [...sql.matchAll(/^\| ([^|]+) \| R\$ ([\d,]+) \| R\$ ([\d,]+)(?:\/(?:kg|L)| cada) \|/gm)];
  assert.equal(rows.length, 10);
  for (const [, item, price, perUnit] of rows) {
    const [, packs, amount, unit] = item.match(/(?:(\d+) de )?([\d,]+) (kg|g|ml|L|cápsulas)/)!;
    const quantity = number(packs ?? '1') * number(amount) * (unit === 'g' || unit === 'ml' ? 0.001 : 1);
    assert.ok(Math.abs(number(price) / quantity - number(perUnit)) < 0.006, item);
  }
});
