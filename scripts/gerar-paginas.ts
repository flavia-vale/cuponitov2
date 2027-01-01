// Depois do `vite build`: grava em dist/ o HTML de cada página pública, as listas de ofertas, o sitemap e o
// llms.txt. Qualquer leitura que falhe aborta: melhor manter a publicação anterior do que subir página vazia.
import { mkdir, readFile, writeFile, access } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import llms from '../api/llms';
import sitemap from '../api/sitemap';
import { runApi, type ApiHandler } from '../worker/api';
import { buildPage, homeOfferRows, setShellSource } from '../prerender/page';
import { groupFeed } from '../prerender/feeds';
import { RENAMED_GROUP_PAGES } from '../prerender/renamed';
import { fetchStoreOffers, readFailures } from '../prerender/data';
import { feedStoreForSlug } from '../src/lib/storeOffers';
import { DIRECTORY_PATH, pagePath } from '../src/lib/whatsappGroup';
import { ACHADINHOS_PATH } from '../src/lib/groupOfferFeed';
import { HOME_OFFERS_PATH } from '../src/lib/homeOfferRows';
import { GENERAL_FEED, groupFeedFile, storeFeedFile } from '../worker/feedFiles';

const DIST = 'dist';
const SITE = 'https://www.cuponito.com.br';
const ATTEMPTS = 3;
const PARALLEL = 4;
/** Menos que isto no sitemap = leitura quebrada. */
const MIN_SITEMAP_URLS = 50;

const STATIC_PATHS = [
  '/', '/cupons', '/lojas', '/blog', '/quem-somos', '/como-funciona', '/perguntas-frequentes',
  '/fale-conosco', '/termos-de-uso', '/grupo-whatsapp', DIRECTORY_PATH, ACHADINHOS_PATH,
];

async function write(path: string, content: string): Promise<void> {
  const file = join(DIST, path);
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, content);
}

async function rows<T>(path: string): Promise<T[]> {
  const key = process.env.SUPABASE_PUBLISHABLE_KEY!;
  const response = await fetch(`${process.env.SUPABASE_URL}/rest/v1/${path}`, {
    headers: { apikey: key, Authorization: `Bearer ${key}` },
  });
  if (!response.ok) throw new Error(`leitura de ${path}: ${response.status}`);
  return (await response.json()) as T[];
}

async function inParallel<T>(items: T[], worker: (item: T) => Promise<void>): Promise<void> {
  let next = 0;
  await Promise.all(
    Array.from({ length: PARALLEL }, async () => {
      while (next < items.length) await worker(items[next++]);
    })
  );
}

async function textFrom(handler: ApiHandler, path: string): Promise<string> {
  const response = await runApi(handler, new Request(SITE + path), {
    asset: file => readFile(join(DIST, file), 'utf8'),
  });
  if (!response.ok) throw new Error(`${path}: ${response.status}`);
  return response.text();
}

// A casca do SPA é guardada antes de a home passar por cima do index.html (rodar de novo não estraga).
const shellFile = join(DIST, '_casca.html');
const shell = await access(shellFile).then(
  () => readFile(shellFile, 'utf8'),
  () => readFile(join(DIST, 'index.html'), 'utf8')
);
await writeFile(shellFile, shell);
setShellSource(async () => new Response(shell));

const [sitemapXml, groupPages, stores, categories, posts] = await Promise.all([
  textFrom(sitemap, '/sitemap.xml'),
  rows<{ slug: string; page_type?: string | null }>('whatsapp_group_pages?is_published=is.true&select=slug,page_type'),
  rows<{ slug: string }>('stores?active=is.true&select=slug&limit=1000'),
  rows<{ slug: string }>('coupon_categories?select=slug&limit=200'),
  rows<{ slug: string }>('blog_posts?status=eq.published&select=slug&limit=1000'),
]);
const listed = [...sitemapXml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => new URL(match[1].trim()).pathname);
if (listed.length < MIN_SITEMAP_URLS) throw new Error(`sitemap com só ${listed.length} endereços`);

const paths = [
  ...new Set([
    ...STATIC_PATHS,
    ...listed,
    ...groupPages.map(page => pagePath(page as Parameters<typeof pagePath>[0])),
    ...stores.map(store => `/desconto/${store.slug}`),
    ...categories.map(category => `/categoria/${category.slug}`),
    ...posts.map(post => `/blog/${post.slug}`),
    ...Object.keys(RENAMED_GROUP_PAGES),
  ]),
];

const redirects: string[] = [];
let written = 0;
await inParallel(paths, async path => {
  for (let attempt = 1; attempt <= ATTEMPTS; attempt += 1) {
    const response = await buildPage(path, SITE + path);
    const incomplete = !response || (response.status === 200 && response.headers.get('Cache-Control') === 'no-store');
    if (incomplete) continue;
    if (response.status === 301) redirects.push(`${path} ${response.headers.get('Location')} 301`);
    if (response.status === 200) {
      const name = path === '/' ? 'index' : decodeURIComponent(path).slice(1);
      if (name.split('/').includes('..')) throw new Error(`endereço inválido: ${path}`);
      await write(`${name}.html`, await response.text());
      written += 1;
    }
    return;
  }
  throw new Error(`não deu para montar ${path}`);
});

// Listas de ofertas: aqui só se abortam as leituras do banco; o feed de um grupo fora do ar sai vazio.
const failuresBefore = readFailures();
const homeRows = await homeOfferRows();
console.log(`faixas da home: ${homeRows.map(row => `${row.slug} ${row.offers.length}`).join(', ')}`);
await write(HOME_OFFERS_PATH, JSON.stringify({ rows: homeRows }));
await write(GENERAL_FEED, JSON.stringify({ items: await groupFeed(null) }));
await inParallel(groupPages, async ({ slug }) => write(groupFeedFile(slug), JSON.stringify({ items: await groupFeed(slug) })));
const feedStores = [...new Set(stores.map(store => feedStoreForSlug(store.slug)).filter((s): s is string => Boolean(s)))];
await inParallel(feedStores, async store => write(storeFeedFile(store), JSON.stringify({ items: await fetchStoreOffers(store) })));
if (readFailures() !== failuresBefore) throw new Error('leitura do banco falhou nas listas de ofertas');

await write('sitemap.xml', sitemapXml);
await write('llms.txt', await textFrom(llms, '/llms.txt'));
if (redirects.length) await write('_redirects', `${redirects.join('\n')}\n`);

console.log(`${written} páginas, ${redirects.length} redirecionamentos, ${groupPages.length + feedStores.length + 2} listas de ofertas.`);
