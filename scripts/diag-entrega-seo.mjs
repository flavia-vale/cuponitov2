#!/usr/bin/env node
// Aceitação da entrega de HTML para busca e IA (seção 1.3 do plano):
//
//   node scripts/diag-entrega-seo.mjs --host https://www.cuponito.com.br
//
// 1. nenhuma URL do sitemap responde diferente de 200
// 2. o HTML servido ao robô do ChatGPT já traz <h1>, <article> e ld+json
//    (sem executar JavaScript)
// 3. as URLs do site antigo redirecionam 301
// 4. o "o que o grupo não faz" do llms.txt e da página do grupo é igual ao da fonte única
// 5. descrição entre 110 e 160, sem `query-input` e nenhuma loja do sitemap presa a um link só

const DEFAULT_HOST = 'https://www.cuponito.com.br';
const OAI_UA = 'Mozilla/5.0 (compatible; OAI-SearchBot/1.0; +https://openai.com/searchbot)';
const CONCURRENCY = 6;

function parseArgs(argv) {
  const args = { host: DEFAULT_HOST };
  for (let i = 0; i < argv.length; i += 1) {
    if (argv[i] === '--host' && argv[i + 1]) {
      args.host = argv[i + 1].replace(/\/$/, '');
      i += 1;
    }
  }
  return args;
}

async function mapLimit(items, limit, worker) {
  const results = [];
  let cursor = 0;
  const runners = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (cursor < items.length) {
      const index = cursor;
      cursor += 1;
      results[index] = await worker(items[index]);
    }
  });
  await Promise.all(runners);
  return results;
}

const { host } = parseArgs(process.argv.slice(2));
let failures = 0;
/** URL do sitemap → HTML servido. */
const pages = new Map();

// ── 1. sitemap sem 404 ───────────────────────────────────────────────────────
console.log(`1. Varredura do sitemap de ${host}`);
const sitemapResponse = await fetch(`${host}/sitemap.xml`, { headers: { 'User-Agent': OAI_UA } });
if (!sitemapResponse.ok) {
  console.log(`   FALHA: /sitemap.xml respondeu ${sitemapResponse.status}`);
  failures += 1;
} else {
  const xml = await sitemapResponse.text();
  // Lido de novo na parte 5, para não pedir as páginas duas vezes.
  const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => match[1].trim());
  console.log(`   ${urls.length} URLs no sitemap`);
  // A Vercel responde 403 "Forbidden" a rajadas do mesmo IP (proteção de taxa),
  // o que apareceria como URL quebrada. Uma segunda tentativa com pausa separa
  // limite de taxa de 404 de verdade.
  const statuses = await mapLimit(urls, CONCURRENCY, async url => {
    for (let attempt = 0; attempt < 2; attempt += 1) {
      try {
        const response = await fetch(url, { headers: { 'User-Agent': OAI_UA }, redirect: 'manual' });
        if (response.status === 200) pages.set(url, await response.text());
        if (response.status === 200 || attempt === 1) return { url, status: response.status };
      } catch (error) {
        if (attempt === 1) return { url, status: 0, error: error.message };
      }
      await new Promise(resolve => setTimeout(resolve, 1500));
    }
    return { url, status: 0 };
  });
  const bad = statuses.filter(entry => entry.status !== 200);
  for (const entry of bad) console.log(`   ${entry.status} ${entry.url}`);
  if (bad.length > 0) {
    console.log(`   FALHA: ${bad.length} URL(s) fora de 200`);
    failures += 1;
  } else {
    console.log('   OK: todas em 200');
  }
}

// ── 2. conteúdo no HTML sem JavaScript ───────────────────────────────────────
const CONTENT_PATHS = [
  '/blog/melhores-bots-grupos-de-cupons-whatsapp-2026',
  '/blog/como-espelhar-mensagens-grupo-de-cupons-whatsapp',
  '/quem-somos',
];

console.log('\n2. HTML do servidor para o OAI-SearchBot');
for (const path of CONTENT_PATHS) {
  try {
    const response = await fetch(`${host}${path}`, { headers: { 'User-Agent': OAI_UA } });
    const body = await response.text();
    const found = ['<h1', '<article', 'application/ld+json'].filter(needle =>
      body.toLowerCase().includes(needle)
    );
    const ok = response.status === 200 && found.length === 3;
    if (!ok) failures += 1;
    const hint = response.status === 404 ? ' — post não publicado (migration pendente?)' : '';
    console.log(
      `   ${ok ? 'OK  ' : 'FALHA'} ${response.status} ${path} — ${found.length}/3 (${found.join(', ') || 'nada'}), ${body.length}B${hint}`
    );
  } catch (error) {
    failures += 1;
    console.log(`   FALHA ${path} — ${error.message}`);
  }
}

// ── 3. redirecionamento permanente das URLs do site antigo ──────────────────
// A Vercel emite 308 para redirect permanente, e `trailingSlash: false` tira a
// barra final num salto próprio — então a URL antiga (`/store/<loja>/`, com
// barra, que é a forma indexada) chega ao destino em 308 → 301. O que importa
// é que todo salto seja permanente e o destino final seja o certo, não que o
// primeiro salto seja literalmente 301.
const PERMANENT = new Set([301, 308]);
const LEGACY_CASES = [
  { path: '/store/casas-bahia/', expect: /\/desconto\// },
  { path: '/store/kabum/', expect: /\/desconto\// },
  { path: '/store/loja-que-nunca-existiu/', expect: /\/lojas$/ },
  { path: '/stores-2/', expect: /\/lojas$/ },
];

async function followChain(startUrl, maxHops = 5) {
  const chain = [];
  let current = startUrl;
  for (let hop = 0; hop < maxHops; hop += 1) {
    const response = await fetch(current, {
      headers: { 'User-Agent': OAI_UA },
      redirect: 'manual',
    });
    chain.push(response.status);
    const location = response.headers.get('location');
    if (!location) return { chain, final: current, status: response.status };
    current = new URL(location, current).toString();
  }
  return { chain, final: current, status: 0, tooManyHops: true };
}

console.log('\n3. Redirecionamento das URLs do site antigo');
for (const { path, expect } of LEGACY_CASES) {
  try {
    const { chain, final, status, tooManyHops } = await followChain(`${host}${path}`);
    const hops = chain.slice(0, -1);
    const allPermanent = hops.length > 0 && hops.every(code => PERMANENT.has(code));
    const ok = allPermanent && !tooManyHops && status === 200 && expect.test(new URL(final).pathname);
    if (!ok) failures += 1;
    console.log(
      `   ${ok ? 'OK  ' : 'FALHA'} ${chain.join(' → ')} ${path} → ${new URL(final).pathname}`
    );
  } catch (error) {
    failures += 1;
    console.log(`   FALHA ${path} — ${error.message}`);
  }
}

// 4. "O que o grupo não faz": a mesma frase no llms.txt e no HTML do servidor
//    (fonte única: GROUP_DOES_NOT em src/lib/whatsappGroup.ts).
console.log('\n4. "O que o grupo não faz" igual ao da fonte única');
{
  const { readFileSync } = await import('node:fs');
  const source = readFileSync(new URL('../src/lib/whatsappGroup.ts', import.meta.url), 'utf8');
  const block = source.match(/GROUP_DOES_NOT: ReadonlyArray<string> = \[([\s\S]*?)\];/);
  const items = block ? [...block[1].matchAll(/'([^']+)'/g)].map(m => m[1]) : [];
  if (items.length === 0) {
    failures += 1;
    console.log('   FALHA: GROUP_DOES_NOT não encontrado em src/lib/whatsappGroup.ts');
  } else {
    for (const path of ['/llms.txt', '/grupo-whatsapp']) {
      try {
        const res = await fetch(`${host}${path}`, { headers: { 'User-Agent': OAI_UA } });
        const text = (await res.text()).replace(/&#39;|&apos;/g, "'").replace(/&quot;/g, '"');
        const missing = items.filter(item => !text.includes(item));
        if (missing.length > 0) failures += 1;
        console.log(`   ${missing.length === 0 ? 'OK' : 'FALHA'} ${path}${missing.length ? ` — falta: ${missing.join(' | ')}` : ''}`);
      } catch (error) {
        failures += 1;
        console.log(`   FALHA ${path} — ${error.message}`);
      }
    }
  }
}

// ── 5. descrição, JSON-LD e links internos ───────────────────────────────────
console.log('\n5. Descrições, JSON-LD e links internos');
{
  const origin = new URL(host).origin;
  const problems = [];
  const inbound = new Map();
  for (const [url, html] of pages) {
    const path = new URL(url).pathname;
    const description = (html.match(/<meta name="description" content="([^"]*)"/)?.[1] ?? '').replace(/&[a-z#0-9]+;/g, '.');
    if (description.length < 110 || description.length > 160) problems.push(`descrição com ${description.length} caracteres: ${path}`);
    if (html.includes('query-input')) problems.push(`JSON-LD com query-input: ${path}`);
    const targets = new Set(
      [...html.matchAll(/<a [^>]*?href="([^"]+)"/g)].map(match => {
        const target = new URL(match[1].replace(/&amp;/g, '&'), url);
        return target.origin === origin || target.origin === DEFAULT_HOST ? target.pathname : null;
      })
    );
    for (const target of targets) if (target && target !== path) inbound.set(target, (inbound.get(target) ?? 0) + 1);
  }
  for (const url of pages.keys()) {
    const path = new URL(url).pathname;
    if (path.startsWith('/desconto/') && (inbound.get(path) ?? 0) < 2) problems.push(`loja com ${inbound.get(path) ?? 0} link(s) interno(s): ${path}`);
  }
  for (const problem of problems.slice(0, 20)) console.log(`   ${problem}`);
  if (problems.length > 0) {
    failures += 1;
    console.log(`   FALHA: ${problems.length} problema(s)`);
  } else {
    console.log(`   OK: ${pages.size} páginas`);
  }
}

console.log('');
if (failures > 0) {
  console.log(`FALHA: ${failures} verificação(ões) reprovada(s).`);
  process.exit(1);
}
console.log('OK: sitemap sem 404, HTML com conteúdo e redirect permanente do site antigo.');
