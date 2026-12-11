// Compara duas rodadas de citação por IA (JSON de scripts/medir-citacao-ia.mjs). Funções puras.

/** Posição (1, 2, 3…) do primeiro link de cuponito.com.br na lista de links da resposta; null se não está. */
export function posicaoCuponito(links) {
  const i = (links ?? []).findIndex((l) => /(^|\/\/|\.)cuponito\.com\.br(\/|$)/i.test(String(l)));
  return i === -1 ? null : i + 1;
}

const chave = (r) => `${r.motor}\u0000${r.pergunta}`;

/** Uma linha por pergunta e motor da rodada atual, com o que mudou desde a anterior. */
export function compararRodadas(anterior, atual) {
  const antes = new Map((anterior ?? []).map((r) => [chave(r), r]));
  return (atual ?? []).map((agora) => {
    const antiga = antes.get(chave(agora)) ?? null;
    const fontesAgora = new Set(agora.fontes ?? []);
    const fontesAntes = new Set(antiga?.fontes ?? []);
    return {
      motor: agora.motor,
      pergunta: agora.pergunta,
      temAnterior: antiga !== null,
      citouAntes: antiga ? antiga.citou === 'sim' : null,
      citouAgora: agora.citou === 'sim',
      entraram: antiga ? [...fontesAgora].filter((f) => !fontesAntes.has(f)) : [],
      sairam: antiga ? [...fontesAntes].filter((f) => !fontesAgora.has(f)) : [],
      posicaoAntes: antiga ? posicaoCuponito(antiga.links) : null,
      posicaoAgora: posicaoCuponito(agora.links),
    };
  });
}

const marca = (v) => (v === null ? '·' : v ? '✔' : '✘');
const pos = (n) => (n === null ? '—' : `${n}º`);
const lista = (l) => (l.length ? l.join(', ') : '—');

/** Markdown para o resumo do GitHub Actions e para o arquivo comparacao-<data>.md. */
export function compararMarkdown(anterior, atual, { rotuloAnterior = 'anterior', rotuloAtual = 'atual' } = {}) {
  const linhas = compararRodadas(anterior, atual);
  const citaramAgora = linhas.filter((l) => l.citouAgora).length;
  const out = [
    `## Citação por IA: ${rotuloAnterior} → ${rotuloAtual}`,
    '',
    `Cuponito citado em ${citaramAgora} de ${linhas.length} respostas nesta rodada.`,
    '',
    '| Motor | Pergunta | Antes | Agora | Posição antes → agora | Fontes que entraram | Fontes que saíram |',
    '|---|---|---|---|---|---|---|',
  ];
  for (const l of linhas) {
    out.push(
      `| ${l.motor} | ${l.pergunta} | ${marca(l.citouAntes)} | ${marca(l.citouAgora)} | ${pos(l.posicaoAntes)} → ${pos(l.posicaoAgora)} | ${lista(l.entraram)} | ${lista(l.sairam)} |`
    );
  }
  if (linhas.some((l) => !l.temAnterior)) out.push('', '`·` = a pergunta não existe na rodada anterior (por exemplo, rodada parcial com `--so`).');
  return out.join('\n') + '\n';
}
