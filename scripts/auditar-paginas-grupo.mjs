#!/usr/bin/env node
// Auditoria das páginas de grupo do Cuponito pelo sitemap público (7 critérios, ver scripts/lib/auditoriaGrupo.mjs).
//   node scripts/auditar-paginas-grupo.mjs                      escreve docs/medicao/auditoria-paginas-grupo-AAAA-MM-DD.md
//   node scripts/auditar-paginas-grupo.mjs --saida=relatorio.md  outro arquivo
//   node scripts/auditar-paginas-grupo.mjs --base=https://www.cuponito.com.br
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { auditarPagina, contarLinksRecebidos, relatorioMarkdown } from './lib/auditoriaGrupo.mjs';

const arg = (nome, padrao) => {
  const hit = process.argv.find((a) => a.startsWith(`--${nome}=`));
  return hit ? hit.slice(nome.length + 3) : padrao;
};
const BASE = arg('base', 'https://www.cuponito.com.br').replace(/\/+$/, '');
const dia = new Date().toLocaleDateString('sv-SE', { timeZone: 'America/Sao_Paulo' });
const saida = arg('saida', `docs/medicao/auditoria-paginas-grupo-${dia}.md`);
const CONTROLES = ['/grupo-whatsapp/celular', '/ofertas/tenis', '/ofertas/racao'];
const CONCORRENCIA = 4;

async function baixar(url) {
  const res = await fetch(url, {
    headers: { 'user-agent': 'Mozilla/5.0 (compatible; auditoria-cuponito)', 'accept-language': 'pt-BR' },
    signal: AbortSignal.timeout(15000),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.text();
}

/** Roda `fn` sobre os itens, `CONCORRENCIA` por vez. */
async function emLotes(itens, fn) {
  const resultados = new Array(itens.length);
  let proximo = 0;
  await Promise.all(
    Array.from({ length: CONCORRENCIA }, async () => {
      while (proximo < itens.length) {
        const i = proximo++;
        resultados[i] = await fn(itens[i], i);
      }
    })
  );
  return resultados;
}

const sitemap = await baixar(`${BASE}/sitemap.xml`);
const urls = [...sitemap.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g)].map((m) => m[1]);
if (!urls.length) { console.error('Sitemap sem URLs.'); process.exit(1); }
const ehGrupo = (u) => /\/(ofertas|grupo-whatsapp)\/[^/]+\/?$/.test(new URL(u).pathname);
// As de controle entram mesmo se o sitemap as esconder.
const grupos = [...new Set([...urls.filter(ehGrupo), ...CONTROLES.map((c) => `${BASE}${c}`)])];

let falhas = 0;
const paginas = await emLotes([...new Set([...urls, ...grupos])], async (url) => {
  try { return { url, html: await baixar(url) }; } catch (e) { falhas += 1; console.error(`ERRO ${url}: ${e.message}`); return { url, html: '' }; }
});
const htmlDe = new Map(paginas.map((p) => [p.url, p.html]));
const recebidos = contarLinksRecebidos(paginas, grupos);

const resultados = grupos
  .filter((u) => htmlDe.get(u))
  .map((url) => auditarPagina({ url, html: htmlDe.get(url), slug: new URL(url).pathname.split('/').filter(Boolean).pop(), linksRecebidos: recebidos.get(url) }));

mkdirSync(dirname(saida), { recursive: true });
writeFileSync(saida, relatorioMarkdown(resultados, { data: dia, controles: CONTROLES }));
console.error(`${resultados.length} páginas de grupo auditadas (de ${paginas.length} baixadas, ${falhas} falhas) → ${saida}`);
const controleFalhou = resultados.filter((r) => CONTROLES.includes(new URL(r.url).pathname)).some((r) => Object.values(r).some((v) => v?.ok === false));
if (controleFalhou) console.error('ATENÇÃO: página de controle falhou em algum critério: a regra está errada, ajuste a regra e não a página.');
