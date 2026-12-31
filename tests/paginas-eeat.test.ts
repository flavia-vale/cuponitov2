import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';

const sql = readFileSync('supabase/migrations/20261231230000_grupos_eeat_manual_de_seo.sql', 'utf8');
const pages = [...sql.matchAll(/content = \$md\$([\s\S]*?)\$md\$[\s\S]*?WHERE slug = '([^']+)'/g)].map(m => ({ content: m[1], slug: m[2] }));

test('cada página tem imagem que existe no site, fala com link da fonte e "para quem não serve"', () => {
  assert.deepEqual(pages.map(p => p.slug), ['grupos-de-promocao', 'tenis', 'perfume', 'pc-gamer', 'celulares']);
  for (const { content, slug } of pages) {
    const image = content.match(/!\[[^\]]{40,}\]\(https:\/\/www\.cuponito\.com\.br(\/[^)]+)\)/);
    assert.ok(image && existsSync(`public${image[1]}`), `imagem de ${slug}`);
    assert.match(content, /\]\(https:\/\/[^)]+\)[^\n]*:\n\n> “[^”]+”/, `fonte da fala em ${slug}`);
    assert.match(content, /## Para quem [^\n]*não serve/, slug);
    assert.match(content, /Flávia Vale/, slug);
  }
});
