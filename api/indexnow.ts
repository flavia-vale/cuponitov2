import type { VercelRequest, VercelResponse } from '@vercel/node'

import { absolute, sendIndexNow } from './_indexnowSend.js'

// IndexNow: avisa Bing (o índice que o ChatGPT consulta), Yandex e Seznam na
// hora em que uma URL muda, em vez de esperar o próximo rastreamento.
// A chave é pública por definição — fica servida como arquivo .txt na raiz do site.
const MAX_URLS = 100

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    res.status(405).json({ error: 'Use POST' })
    return
  }

  const body = (typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body) ?? {}
  const rawUrls: unknown = body.urls

  const urlList = Array.isArray(rawUrls) ? rawUrls : [rawUrls]
  const urls = urlList
    .filter((value): value is string => typeof value === 'string' && value.trim().length > 0)
    .map(absolute)
    .filter((value): value is string => value !== null)
    .slice(0, MAX_URLS)

  if (urls.length === 0) {
    res.status(400).json({ error: 'Informe ao menos uma URL do próprio domínio em "urls".' })
    return
  }

  try {
    const response = await sendIndexNow(urls)

    res.status(response.ok ? 200 : 502).json({
      submitted: urls.length,
      indexNowStatus: response.status,
      urls,
    })
  } catch (error) {
    res.status(502).json({
      error: 'Falha ao falar com o IndexNow',
      detail: error instanceof Error ? error.message : String(error),
    })
  }
}
