import { buildPage } from '../prerender/page'
import { PAGE_FAILED_HEADER } from '../prerender/pageFunction'

// Monta o HTML da página `?p=/caminho`. Existe porque a resposta de uma função fica no cache da
// Vercel e a do middleware não: a visita seguinte recebe a página pronta, sem ler o banco.
// Quem chama é o middleware.ts; se esta função falhar, ele monta a página sozinho.
export const config = { runtime: 'edge' }

export default async function handler(request: Request): Promise<Response> {
  const pathname = new URL(request.url).searchParams.get('p') ?? ''
  const page = /^\/(?!\/)[^?#]*$/.test(pathname) ? await buildPage(pathname, request.url) : undefined
  const response =
    page ?? new Response('Página indisponível.', { status: 503, headers: { 'Cache-Control': 'no-store', [PAGE_FAILED_HEADER]: '1' } })
  if (page) {
    response.headers.set('X-Prerendered', 'true')
    // Página trocada de endereço: guardada pouco tempo, como as outras.
    if (page.status === 301) response.headers.set('Cache-Control', 'public, s-maxage=300')
  }
  // Este endereço não é página do site: só o middleware lê.
  response.headers.set('X-Robots-Tag', 'noindex, nofollow')
  return response
}
