import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import type { VercelRequest, VercelResponse } from '@vercel/node'

import { buildLlmsTxt, splitLlmsTemplate, type LlmsGroup } from '../src/lib/llmsTxt.js'

// /llms.txt (rewrite em vercel.json): topo e rodapé fixos vêm de public/llms-reserva.txt; a lista de
// grupos sai de `whatsapp_group_pages` publicadas. Qualquer falha do Supabase serve a reserva inteira.
const REST_TIMEOUT_MS = 6000
const COLUMNS_FULL = 'slug,page_type,h1,group_name,topics,offer_volume,sort_order'
const COLUMNS_BASIC = 'slug,h1,sort_order'

function reserva(): string {
  return readFileSync(join(process.cwd(), 'public', 'llms-reserva.txt'), 'utf8')
}

async function fetchGroups(): Promise<LlmsGroup[] | null> {
  const base = process.env.SUPABASE_URL
  const key = process.env.SUPABASE_PUBLISHABLE_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!base || !key) return null
  for (const columns of [COLUMNS_FULL, COLUMNS_BASIC]) {
    try {
      const response = await fetch(
        `${base}/rest/v1/whatsapp_group_pages?is_published=is.true&select=${columns}&order=sort_order&order=slug&limit=200`,
        { headers: { apikey: key, Authorization: `Bearer ${key}`, Accept: 'application/json' }, signal: AbortSignal.timeout(REST_TIMEOUT_MS) }
      )
      if (!response.ok) continue
      const rows = (await response.json()) as Array<LlmsGroup>
      // O diretório tem URL própria, já listada no bloco fixo.
      if (Array.isArray(rows)) return rows.filter(row => row.page_type !== 'directory')
    } catch {
      // tenta o próximo conjunto de colunas
    }
  }
  return null
}

export default async function handler(_req: VercelRequest, res: VercelResponse) {
  const template = reserva()
  const groups = await fetchGroups()
  let text = template
  if (groups && groups.length > 0) {
    const { header, fixed, footer } = splitLlmsTemplate(template)
    if (footer) text = buildLlmsTxt(header, groups, footer, fixed)
  }
  res.setHeader('Content-Type', 'text/plain; charset=utf-8')
  res.setHeader('Cache-Control', 'public, max-age=3600')
  res.status(200).send(text)
}
