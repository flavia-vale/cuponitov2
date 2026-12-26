// node docs/identidade-grupos/gerar.mjs   → PNG 1000x1000 de cada capa, nas duas paletas, e a folha de comparação.
import { createRequire } from 'node:module';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { GRUPOS, PALETAS, capa } from './capas.mjs';
const require = createRequire(import.meta.url);
let pw; try { pw = require('playwright'); } catch { pw = require('/opt/node22/lib/node_modules/playwright'); }
const dir = new URL('.', import.meta.url).pathname;
const fonte = `data:font/woff2;base64,${readFileSync(`${dir}fredoka-700.woff2`).toString('base64')}`;
const b = await pw.chromium.launch();
const pg = await b.newPage({ viewport: { width: 1000, height: 1000 } });
const uri = {};
for (const [k, p] of Object.entries(PALETAS)) {
  mkdirSync(`${dir}${k}`, { recursive: true });
  for (const g of GRUPOS) {
    await pg.setContent(`<body style="margin:0">${capa(g, p, fonte)}`); await pg.evaluate(() => document.fonts.ready);
    const png = await pg.screenshot(); writeFileSync(`${dir}${k}/${g.slug}.png`, png);
    uri[`${k}/${g.slug}`] = `data:image/png;base64,${png.toString('base64')}`;
  }
}
const linha = (k, t) => GRUPOS.map(g => `<img src="${uri[`${k}/${g.slug}`]}" style="width:${t}px;height:${t}px;border-radius:50%">`).join('');
const lista = (k) => GRUPOS.map(g => `<div style="display:flex;align-items:center;gap:14px;padding:9px 0"><img src="${uri[`${k}/${g.slug}`]}" style="width:50px;height:50px;border-radius:50%"><div><b style="font:600 16px Arial">PROMO ${g.rotulo}</b><br><span style="font:14px Arial;color:#667">Só admins postam</span></div></div>`).join('');
await pg.setViewportSize({ width: 1500, height: 900 });
await pg.setContent(`<style>@font-face{font-family:F;src:url(${fonte})}h2{font:700 30px F;margin:26px 0 14px}.r{display:flex;gap:18px}</style><body style="margin:30px;background:#fff;color:#1a1a1a">
${Object.entries(PALETAS).map(([k, p]) => `<h2>${p.nome}</h2><div class="r">${linha(k, 225)}</div>`).join('')}
<h2>No tamanho da lista de conversas</h2><div style="display:flex;gap:120px">${Object.keys(PALETAS).map(k => `<div>${lista(k)}</div>`).join('')}</div>`);
await pg.screenshot({ path: `${dir}comparacao.png`, fullPage: true });
await b.close();
