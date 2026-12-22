/** Função que monta a página e fica no cache da Vercel (api/pagina.ts). */
export const PAGE_FUNCTION_PATH = '/api/pagina';
/** Marca da resposta "não deu para montar" (banco ou casca fora do ar). */
export const PAGE_FAILED_HEADER = 'X-Pagina-Falhou';

/** Só o caminho vai na chave do cache: `?utm_source=…` não cria uma cópia por campanha. */
export function pageFunctionUrl(pathname: string, requestUrl: string): string {
  const url = new URL(PAGE_FUNCTION_PATH, requestUrl);
  url.searchParams.set('p', pathname);
  return url.toString();
}
