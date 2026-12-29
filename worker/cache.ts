// Cache das páginas e listas no data center da Cloudflare (Cache API). A Cloudflare não guarda
// resposta de Worker sozinha, nem limpa o cache ao publicar: por isso a versão publicada entra na chave.

/** Parâmetros que mudam a resposta. O resto (utm_source…) não cria cópia nova. */
const KEPT_PARAMS = ['g', 'loja'];

export function cacheKeyUrl(requestUrl: string, version: string): string {
  const url = new URL(requestUrl);
  const key = new URL(url.pathname, url.origin);
  for (const name of KEPT_PARAMS) {
    const value = url.searchParams.get(name);
    if (value !== null) key.searchParams.set(name, value);
  }
  key.searchParams.set('__v', version);
  return key.toString();
}

/** `s-maxage` e `stale-while-revalidate` da resposta; `null` = não guardar. */
export function freshness(cacheControl: string | null): { fresh: number; stale: number } | null {
  if (!cacheControl || /no-store|private/.test(cacheControl)) return null;
  const fresh = Number(/s-maxage=(\d+)/.exec(cacheControl)?.[1] ?? 0);
  if (!fresh) return null;
  return { fresh, stale: Number(/stale-while-revalidate=(\d+)/.exec(cacheControl)?.[1] ?? 0) };
}

interface EdgeCache {
  match(key: string): Promise<Response | undefined>;
  put(key: string, response: Response): Promise<void>;
}

const FRESH_UNTIL = 'X-Fresh-Until';

/** Chaves sendo refeitas neste isolate: uma rajada de visitas não dispara várias montagens. */
const refreshing = new Set<string>();

function forVisitor(response: Response, state: 'HIT' | 'STALE' | 'MISS'): Response {
  const out = new Response(response.body, response);
  out.headers.delete(FRESH_UNTIL);
  // O navegador sempre pergunta de novo; quem guarda é o data center.
  out.headers.set('Cache-Control', 'public, max-age=0, must-revalidate');
  out.headers.set('X-Pagina-Cache', state);
  return out;
}

export async function cached(
  cache: EdgeCache,
  key: string,
  waitUntil: (promise: Promise<unknown>) => void,
  produce: () => Promise<Response>
): Promise<Response> {
  const store = (response: Response): boolean => {
    const times = freshness(response.headers.get('Cache-Control'));
    if (!times || response.status !== 200) return false;
    const copy = new Response(response.clone().body, response);
    copy.headers.set(FRESH_UNTIL, String(Date.now() + times.fresh * 1000));
    copy.headers.set('Cache-Control', `public, s-maxage=${times.fresh + times.stale}`);
    waitUntil(cache.put(key, copy));
    return true;
  };

  const hit = await cache.match(key);
  if (hit) {
    if (Number(hit.headers.get(FRESH_UNTIL)) > Date.now()) return forVisitor(hit, 'HIT');
    if (!refreshing.has(key)) {
      refreshing.add(key);
      waitUntil(
        produce()
          .then(store)
          .finally(() => refreshing.delete(key))
      );
    }
    return forVisitor(hit, 'STALE');
  }

  const response = await produce();
  return store(response) ? forVisitor(response, 'MISS') : response;
}
