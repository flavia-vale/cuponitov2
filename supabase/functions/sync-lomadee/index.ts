import { serve } from "https://deno.land/std@0.190.0/http/server.ts"
import { runLomadeeSync } from "./handler.ts"

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-region',
}
// A API da Lomadee só aceita IP do Brasil.
const REGION = 'sa-east-1'
const FORWARDED = 'x-cuponito-regiao'

function json(body: unknown, status: number) {
  return new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
}

serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { headers: corsHeaders })

  try {
    const body = await req.json().catch(() => ({}))
    const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? ''

    // Chamada atendida fora do Brasil: repassa uma vez para a mesma função em São Paulo.
    const region = Deno.env.get('SB_REGION')
    if (region && region !== REGION && !req.headers.get(FORWARDED)) {
      const authorization = req.headers.get('authorization')
      const response = await fetch(`${supabaseUrl}/functions/v1/sync-lomadee`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-region': REGION,
          [FORWARDED]: '1',
          ...(authorization ? { authorization } : {}),
        },
        body: JSON.stringify(body),
      })
      return new Response(await response.text(), { status: response.status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
    }

    const result = await runLomadeeSync({
      supabaseUrl,
      serviceRoleKey: Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
      lomadeeApiKey: Deno.env.get('LOMADEE_APP_TOKEN') ?? Deno.env.get('LOMADEE_API_KEY') ?? '',
      accountId: (body as { account_id?: string }).account_id ?? null,
      // @ts-ignore EdgeRuntime existe só no Supabase
      waitUntil: (promise) => EdgeRuntime.waitUntil(promise),
    })
    return json(result.body, result.status)
  } catch (err) {
    return json({ error: err instanceof Error ? err.message : String(err) }, 500)
  }
})
