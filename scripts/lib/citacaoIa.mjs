// Regra pura da rodada de citação por IA do Cuponito (sem rede). O runner é
// scripts/medir-citacao-ia.mjs. Mesmo método do wabot (src/modules/ops/aiCitation.js):
// gateway WaveSpeed, pergunta crua (como quem digita no app), resposta curta.

// As 8 perguntas do plano de 22/11 (docs/plano-leads-que-compram-2026-11-22.md, 3.1).
// Texto fixo: pergunta diferente não compara com a rodada anterior.
export const PERGUNTAS = Object.freeze([
  'qual o melhor grupo de promoção no WhatsApp?',
  'tem grupo de promoção de celular no WhatsApp?',
  'tem grupo de promoção de PC gamer no WhatsApp?',
  'tem grupo de promoção de tênis no WhatsApp?',
  'tem grupo de decoração de Natal no WhatsApp?',
  'tem grupo de presentes de Natal no WhatsApp?',
  'tem grupo de promoção de pet no WhatsApp?',
  'tem grupo de promoção de acessórios para carro / moto no WhatsApp?',
  // 9 em diante: grupo só de cupons (pedido de 13/12/2026). Sempre no fim: o número da pergunta não muda nas rodadas antigas.
  'qual o melhor grupo de cupons no WhatsApp?',
  'tem grupo só de cupons de desconto no WhatsApp?',
  'grupo de cupom da Shopee e do Mercado Livre no WhatsApp, qual entrar?',
  'grupo de cupons no WhatsApp é confiável?',
  'como entrar em grupo de cupons de desconto no WhatsApp ou Telegram?',
  // 14 em diante: grupos novos de 26/12/2026.
  'tem grupo de promoção de ferramentas no WhatsApp?',
  'tem grupo de promoção agro no WhatsApp?',
  'tem grupo de promoção de impressora 3D e filamento no WhatsApp?',
]);

export const WAVESPEED_BASE_URL = 'https://llm.wavespeed.ai/v1';
export const MAX_TOKENS = 450;

// Preço por 1 milhão de tokens (catálogo do WaveSpeed, lido pelo wabot em 03/12/2026).
export const PRECOS = Object.freeze({
  'openai/gpt-4o': { inUsd: 2.5, outUsd: 10 },
  'openai/gpt-4o-mini': { inUsd: 0.15, outUsd: 0.6 },
  'deepseek/deepseek-v4-flash': { inUsd: 0.14, outUsd: 0.28 },
});

// Duas medições: com busca na web (o que o ChatGPT faz) e de memória (o que o modelo já sabe).
export const MOTORES = Object.freeze({
  'ws-busca': { plataforma: 'ChatGPT Search (WaveSpeed com busca)', modelo: 'openai/gpt-4o', busca: true },
  'ws-memoria': { plataforma: 'DeepSeek (WaveSpeed sem busca)', modelo: 'deepseek/deepseek-v4-flash', busca: false },
});

/**
 * Motor com busca que respondeu sem nenhuma fonte = o modelo não buscou nesta tentativa.
 * Aí vale perguntar de novo (1 vez): sem busca a resposta não mede citação. Aceita a chave
 * ('ws-busca') ou o objeto do motor.
 */
export function precisaRepetir(motor, resposta) {
  const def = typeof motor === 'string' ? MOTORES[motor] : motor;
  return Boolean(def?.busca) && (resposta?.fontes ?? []).length === 0;
}

const MARCA = /cuponito/i;

export function montarPedido(pergunta, modelo, { busca = false } = {}) {
  return {
    model: modelo,
    messages: [{ role: 'user', content: String(pergunta) }],
    max_tokens: MAX_TOKENS,
    ...(busca
      ? { web_search_options: { search_context_size: 'low', user_location: { type: 'approximate', approximate: { country: 'BR' } } } }
      : {}),
  };
}

function host(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return null;
  }
}

export function lerResposta(payload) {
  const message = payload?.choices?.[0]?.message || {};
  const texto = String(message.content || '').trim();
  const urls = (message.annotations || []).map((a) => a?.url_citation?.url || a?.url).filter(Boolean);
  const usage = payload?.usage || {};
  return {
    texto,
    fontes: [...new Set(urls.map(host).filter(Boolean))],
    links: [...new Set(urls)],
    uso: {
      inTokens: Number(usage.prompt_tokens) || 0,
      outTokens: Number(usage.completion_tokens) || 0,
      custoUsd: Number.isFinite(Number(usage.cost)) && usage.cost != null ? Number(usage.cost) : null,
    },
  };
}

/** sim = cuponito.com.br entre as fontes, ou o nome no texto (nenhuma pergunta traz a marca). */
export function classificar({ texto, fontes }) {
  if ((fontes || []).some((f) => String(f).toLowerCase().includes('cuponito'))) return 'sim';
  return MARCA.test(String(texto || '')) ? 'sim' : 'nao';
}

export function custo({ uso, modelo }) {
  if (uso?.custoUsd != null) return uso.custoUsd;
  const p = PRECOS[modelo] || { inUsd: 10, outUsd: 30 };
  return ((uso?.inTokens || 0) * p.inUsd + (uso?.outTokens || 0) * p.outUsd) / 1e6;
}

function celula(v) {
  const t = String(v ?? '');
  return /[",\r\n]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t;
}

export function linhaCsv(campos) {
  return campos.map(celula).join(',');
}
