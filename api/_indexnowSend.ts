// Envio ao IndexNow, compartilhado por api/indexnow.ts (clique no painel) e api/indexnow-diario.ts (cron).
// Arquivo com `_` na frente não vira função da Vercel.
export const HOST = 'www.cuponito.com.br'
export const BASE_URL = `https://${HOST}`
const ENDPOINT = 'https://api.indexnow.org/IndexNow'
const DEFAULT_KEY = '268bc9e2cdb8e7c8c38f2e8040e819cf'
/** O protocolo aceita até 10.000 URLs por envio. */
export const MAX_URLS_PER_REQUEST = 10_000

/** URL absoluta do próprio host, ou null (o IndexNow rejeita host de terceiro). */
export function absolute(pathOrUrl: string): string | null {
  try {
    const url = new URL(pathOrUrl, BASE_URL)
    if (url.host !== HOST) return null
    return url.toString()
  } catch {
    return null
  }
}

export type SendResult = { ok: boolean; status: number }

/** Envia as URLs (já absolutas e do próprio host). Lança só em erro de rede. */
export async function sendIndexNow(urls: string[]): Promise<SendResult> {
  const key = process.env.INDEXNOW_KEY || DEFAULT_KEY
  const response = await fetch(ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify({ host: HOST, key, keyLocation: `${BASE_URL}/${key}.txt`, urlList: urls.slice(0, MAX_URLS_PER_REQUEST) }),
  })
  return { ok: response.ok, status: response.status }
}
