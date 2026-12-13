#!/usr/bin/env node
// Rodada de citação por IA do Cuponito pelo WaveSpeed (mesma chave do wabot).
//   WAVESPEED_API_KEY=... node scripts/medir-citacao-ia.mjs --saida=citacao.csv --json=citacao.json
//   --ia=ws-busca          só uma IA (padrão: ws-busca,ws-memoria)
//   --so=3                 só a pergunta 3, para testar
//   --de=9                 da pergunta 9 até a última
//   --teto-usd=0.5         para sozinha se o gasto passar disso (padrão 0,50)
//   --estimar              mostra o teto de gasto e não chama nada
import { writeFileSync } from 'node:fs';
import {
  PERGUNTAS, MOTORES, WAVESPEED_BASE_URL, MAX_TOKENS, PRECOS,
  montarPedido, lerResposta, classificar, custo, linhaCsv, precisaRepetir,
} from './lib/citacaoIa.mjs';

const arg = (nome, padrao) => {
  const hit = process.argv.find((a) => a.startsWith(`--${nome}=`));
  return hit ? hit.slice(nome.length + 3) : padrao;
};
const motores = String(arg('ia', 'ws-busca,ws-memoria')).split(',').map((s) => s.trim()).filter(Boolean);
const desconhecido = motores.filter((m) => !MOTORES[m]);
if (desconhecido.length) { console.error(`IA desconhecida: ${desconhecido.join(', ')}`); process.exit(2); }
const so = Number(arg('so', 0));
const de = Number(arg('de', 0));
const perguntas = so ? [PERGUNTAS[so - 1]].filter(Boolean) : de ? PERGUNTAS.slice(de - 1) : [...PERGUNTAS];
const teto = Number(arg('teto-usd', 0.5)) || 0.5;

if (process.argv.includes('--estimar')) {
  let total = 0;
  for (const m of motores) {
    const { modelo, busca } = MOTORES[m];
    const p = PRECOS[modelo];
    const porPergunta = ((busca ? 2000 : 80) * p.inUsd + MAX_TOKENS * p.outUsd) / 1e6;
    total += porPergunta * perguntas.length;
    console.log(`${m} (${modelo}): ${perguntas.length} perguntas, até US$ ${(porPergunta * perguntas.length).toFixed(3)}`);
  }
  console.log(`TOTAL estimado (teto): US$ ${total.toFixed(3)} · teto da rodada: US$ ${teto.toFixed(2)}`);
  process.exit(0);
}

const chave = process.env.WAVESPEED_API_KEY;
if (!chave) { console.error('Falta WAVESPEED_API_KEY (a mesma chave do wabot, wavespeed.ai).'); process.exit(2); }

const dia = new Date().toLocaleDateString('sv-SE', { timeZone: 'America/Sao_Paulo' });
const linhas = [linhaCsv(['data', 'pergunta', 'plataforma', 'modelo', 'citou_cuponito', 'fontes', 'links', 'resposta'])];
const respostas = [];
let gasto = 0;
let falhas = 0;

fora: for (const m of motores) {
  const { plataforma, modelo, busca } = MOTORES[m];
  for (const pergunta of perguntas) {
    if (gasto > teto) { console.error(`Teto de US$ ${teto} passado (US$ ${gasto.toFixed(4)}): parei.`); break fora; }
    try {
      // Motor com busca que não buscou (sem fontes): pergunta de novo, 1 vez. Cada tentativa conta no teto.
      let r;
      let repetida = false;
      for (let tentativa = 1; tentativa <= 2; tentativa += 1) {
        const res = await fetch(`${WAVESPEED_BASE_URL}/chat/completions`, {
          method: 'POST',
          headers: { 'content-type': 'application/json', authorization: `Bearer ${chave}` },
          body: JSON.stringify(montarPedido(pergunta, modelo, { busca })),
          signal: AbortSignal.timeout(180000),
        });
        const payload = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(payload?.error?.message || `HTTP ${res.status}`);
        r = lerResposta(payload);
        gasto += custo({ uso: r.uso, modelo });
        if (tentativa === 1 && precisaRepetir(m, r) && gasto <= teto) { repetida = true; continue; }
        break;
      }
      const citou = classificar(r);
      console.error(`[${m}] ${citou.padEnd(3)} · ${pergunta} · fontes: ${r.fontes.join(' ') || '(nenhuma)'}${repetida ? ' · repetida' : ''} · US$ ${gasto.toFixed(4)}`);
      linhas.push(linhaCsv([dia, pergunta, plataforma, modelo, citou, r.fontes.join(' '), r.links.join(' '), r.texto]));
      respostas.push({ dia, motor: m, plataforma, modelo, pergunta, citou, fontes: r.fontes, links: r.links, texto: r.texto, uso: r.uso, repetida });
    } catch (error) {
      falhas += 1;
      console.error(`[${m}] ERRO · ${pergunta} · ${error.message}`);
    }
  }
}

const saida = arg('saida', '');
const json = arg('json', '');
if (saida) writeFileSync(saida, linhas.join('\n') + '\n');
else console.log(linhas.join('\n'));
if (json) writeFileSync(json, JSON.stringify(respostas, null, 2));
console.error(`Gasto: US$ ${gasto.toFixed(4)} · respostas: ${respostas.length} · falhas: ${falhas}`);
process.exit(respostas.length ? 0 : 1);
