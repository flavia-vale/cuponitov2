#!/usr/bin/env node
// Compara duas rodadas de citação por IA e escreve o resultado em Markdown na saída padrão.
//   node scripts/comparar-citacao-ia.mjs docs/dados-citacao-ia/anterior.json saida/atual.json
import { readFileSync } from 'node:fs';
import { basename } from 'node:path';
import { compararMarkdown } from './lib/compararCitacao.mjs';

const [anterior, atual] = process.argv.slice(2);
if (!anterior || !atual) { console.error('Uso: comparar-citacao-ia.mjs <anterior.json> <atual.json>'); process.exit(2); }
const rotulo = (arquivo) => basename(arquivo).replace(/^citacao-ia-/, '').replace(/\.json$/, '');
const ler = (arquivo) => JSON.parse(readFileSync(arquivo, 'utf8'));
process.stdout.write(compararMarkdown(ler(anterior), ler(atual), { rotuloAnterior: rotulo(anterior), rotuloAtual: rotulo(atual) }));
