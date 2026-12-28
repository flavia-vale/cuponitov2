// Auditoria das páginas de grupo (/grupo-whatsapp/<slug>, /ofertas/<slug>): 7 critérios sobre o HTML do
// prerender, que é nosso e previsível (por isso regex e não parser). Funções puras, sem rede.
// Regras calibradas nas 3 páginas de controle: grupo-whatsapp/celular, ofertas/tenis, ofertas/racao.

export const CRITERIOS = Object.freeze([
  ['primeiroParagrafo', '1º parágrafo'],
  ['numeroDeOfertas', 'Nº de ofertas'],
  ['faqPerguntaExata', 'FAQ exata'],
  ['ultimaOferta', 'Última oferta'],
  ['botaoEntrar', 'Botão /entrar'],
  ['autoria', 'Autoria'],
  ['linksRecebidos', 'Links recebidos'],
]);

export const MIN_LINKS_RECEBIDOS = 3;

/** minúsculas, sem acento e com espaços simples: "Promo Tênis" casa com "promo tenis". */
export function normalizar(texto) {
  return String(texto ?? '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

const decodificar = (s) =>
  String(s ?? '')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&#x27;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>');

const semTags = (html) => decodificar(String(html ?? '').replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();

/** Conteúdo do primeiro <article> (o HTML do servidor tem um só). Sem <article> = ''. */
export function artigo(html) {
  const m = /<article[^>]*>([\s\S]*?)<\/article>/i.exec(String(html ?? ''));
  return m ? m[1] : '';
}

/** Nome do grupo, como a própria página o escreve: "Grupo: X" (página do grupo) ou "X: grátis," (ofertas). */
export function extrairNome(html) {
  const art = artigo(html);
  const fato = /<strong>\s*Grupo:\s*<\/strong>\s*([^<]+)/i.exec(art);
  if (fato) return decodificar(fato[1]).trim();
  const frase = /<p>\s*([^<:]{3,60}):\s*gr[aá]tis,/i.exec(art);
  return frase ? decodificar(frase[1]).trim() : '';
}

/** Blocos JSON-LD da página, já em objeto (JSON quebrado é ignorado). */
export function jsonLd(html) {
  const out = [];
  const re = /<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;
  let m;
  while ((m = re.exec(String(html ?? '')))) {
    try { out.push(JSON.parse(m[1])); } catch { /* JSON-LD quebrado não derruba a auditoria */ }
  }
  return out;
}

function nosDoGrafo(blocos) {
  const nos = [];
  const visita = (n) => {
    if (Array.isArray(n)) return n.forEach(visita);
    if (!n || typeof n !== 'object') return;
    nos.push(n);
    if (n['@graph']) visita(n['@graph']);
  };
  blocos.forEach(visita);
  return nos;
}

const ok = (detalhe) => ({ ok: true, detalhe });
const falha = (detalhe) => ({ ok: false, detalhe });

/** 1. O 1º <p> de texto do <article> (fora a linha de autor/data) cita o nome do grupo, "grupo" e "WhatsApp". */
export function criterioPrimeiroParagrafo(html, nome) {
  const paragrafos = [...artigo(html).matchAll(/<p[^>]*>([\s\S]*?)<\/p>/gi)].map((m) => m[1]);
  const texto = paragrafos.find((p) => {
    const limpo = semTags(p);
    if (!limpo) return false;
    const byline = /rel=["'][^"']*author/i.test(p) || /atualizado em/i.test(limpo) || /^por\s/i.test(limpo);
    return !byline && !/^<a\b[^>]*class=["']cta/i.test(p.trim());
  });
  if (!texto) return falha('sem parágrafo de texto no <article>');
  const t = normalizar(semTags(texto));
  const faltam = [];
  if (!nome) faltam.push('nome do grupo (não achei na página)');
  else if (!t.includes(normalizar(nome))) faltam.push(`"${nome}"`);
  if (!t.includes('grupo')) faltam.push('"grupo"');
  if (!t.includes('whatsapp')) faltam.push('"WhatsApp"');
  return faltam.length ? falha(`falta ${faltam.join(', ')}`) : ok('cita nome, grupo e WhatsApp');
}

/** 2. "N ofertas por dia|semana" (ou "Ofertas por dia: N") no <article>. */
export function criterioNumeroDeOfertas(html) {
  const t = semTags(artigo(html));
  const antes = /(\d[\d.,]*)\s*(?:\+\s*)?(?:ofertas?|promo[cç][oõ]es)\s+por\s+(dia|semana)/i.exec(t);
  if (antes) return ok(`${antes[1]} por ${antes[2].toLowerCase()}`);
  const depois = /ofertas?\s+por\s+(dia|semana)\s*:\s*(?:cerca de\s*)?(\d[\d.,]*)/i.exec(t);
  if (depois) return ok(`${depois[2]} por ${depois[1].toLowerCase()}`);
  return falha('sem número de ofertas por dia/semana');
}

/** 3. FAQPage com uma pergunta exata "Tem grupo de X no WhatsApp?". */
export function criterioFaqPerguntaExata(html) {
  const faqs = nosDoGrafo(jsonLd(html)).filter((n) => [].concat(n['@type']).includes('FAQPage'));
  if (!faqs.length) return falha('sem FAQPage no JSON-LD');
  const perguntas = faqs.flatMap((f) => [].concat(f.mainEntity ?? [])).map((q) => String(q?.name ?? ''));
  const achou = perguntas.find((q) => /^tem grupo de .+ no whatsapp\??$/i.test(q.trim()));
  return achou ? ok(achou) : falha('nenhuma pergunta "Tem grupo de … no WhatsApp?"');
}

/**
 * 4. Data da última oferta: <time datetime> ligado a "última oferta" ou à lista de ofertas do dia
 * ("Saiu no grupo hoje" / "Ofertas de hoje" / "Últimas ofertas"), onde cada oferta traz o horário em <time>.
 */
export function criterioUltimaOferta(html) {
  const art = artigo(html);
  const texto = /[úu]ltima oferta[\s\S]{0,300}?<time[^>]*datetime=["']([^"']+)["']/i.exec(art);
  if (texto) return ok(`última oferta: ${texto[1]}`);
  const lista = /<h2[^>]*>[^<]*(?:saiu no grupo hoje|ofertas de hoje|últimas ofertas)[^<]*<\/h2>[\s\S]{0,2500}?<time[^>]*datetime=["']([^"']+)["']/i.exec(art);
  if (lista) return ok(`oferta mais recente da lista: ${lista[1]}`);
  return falha('sem <time datetime> da última oferta');
}

/** 5. <a href> para /entrar? com g=<slug>. */
export function criterioBotaoEntrar(html, slug) {
  const hrefs = [...String(html ?? '').matchAll(/<a\b[^>]*\bhref=["']([^"']+)["']/gi)].map((m) => decodificar(m[1]));
  const alvo = hrefs.find((h) => /\/entrar\?/.test(h) && new RegExp(`[?&]g=${slug}(&|$)`).test(h));
  if (alvo) return ok(alvo);
  const algum = hrefs.find((h) => /\/entrar\?/.test(h));
  return falha(algum ? `/entrar sem g=${slug}` : 'sem link para /entrar');
}

/** 6. rel="author" e "Atualizado em". */
export function criterioAutoria(html) {
  const art = artigo(html) || String(html ?? '');
  const autor = /rel=["'][^"']*\bauthor\b/i.test(art);
  const data = /atualizado em/i.test(semTags(art));
  if (autor && data) return ok('autor com rel="author" e data');
  return falha([!autor && 'sem rel="author"', !data && 'sem "Atualizado em"'].filter(Boolean).join(' · '));
}

/** 7. Páginas do site que linkam para esta (medido pelo script, vem em `linksRecebidos`). */
export function criterioLinksRecebidos(n) {
  if (typeof n !== 'number') return falha('não medido');
  return n >= MIN_LINKS_RECEBIDOS ? ok(`${n} páginas linkam`) : falha(`só ${n} página(s) linkam (mínimo ${MIN_LINKS_RECEBIDOS})`);
}

/** Roda os 7 critérios. `nome` vazio = extraído do próprio HTML. */
export function auditarPagina({ url, html, slug, nome, linksRecebidos }) {
  const nomeGrupo = nome || extrairNome(html);
  return {
    url,
    slug,
    nome: nomeGrupo,
    primeiroParagrafo: criterioPrimeiroParagrafo(html, nomeGrupo),
    numeroDeOfertas: criterioNumeroDeOfertas(html),
    faqPerguntaExata: criterioFaqPerguntaExata(html),
    ultimaOferta: criterioUltimaOferta(html),
    botaoEntrar: criterioBotaoEntrar(html, slug),
    autoria: criterioAutoria(html),
    linksRecebidos: criterioLinksRecebidos(linksRecebidos),
  };
}

const semWww = (host) => host.replace(/^www\./, '');

/** URL sem query, sem âncora, sem barra final e sem "www.": chave para comparar links. */
export function chaveDeUrl(href, base) {
  try {
    const u = new URL(decodificar(href), base);
    if (!/^https?:$/.test(u.protocol)) return null;
    return `${semWww(u.hostname)}${u.pathname.replace(/\/+$/, '') || '/'}`;
  } catch {
    return null;
  }
}

/** Para cada URL-alvo: quantas OUTRAS páginas têm <a href> para ela. `paginas` = [{ url, html }]. */
export function contarLinksRecebidos(paginas, alvos) {
  const contagem = new Map(alvos.map((a) => [chaveDeUrl(a, a), new Set()]));
  for (const { url, html } of paginas) {
    const origem = chaveDeUrl(url, url);
    for (const m of String(html ?? '').matchAll(/<a\b[^>]*\bhref=["']([^"']+)["']/gi)) {
      const destino = chaveDeUrl(m[1], url);
      if (destino && destino !== origem && contagem.has(destino)) contagem.get(destino).add(origem);
    }
  }
  return new Map(alvos.map((a) => [a, contagem.get(chaveDeUrl(a, a)).size]));
}

/** Tabela Markdown: uma linha por página, ✔/✘ por critério; controles no topo; detalhes dos que falham no fim. */
export function relatorioMarkdown(resultados, { data, controles = [] } = {}) {
  const chaves = CRITERIOS.map(([k]) => k);
  const caminho = (r) => new URL(r.url).pathname;
  const ehControle = (r) => controles.includes(caminho(r));
  const ordenados = [
    ...resultados.filter(ehControle).sort((a, b) => controles.indexOf(caminho(a)) - controles.indexOf(caminho(b))),
    ...resultados.filter((r) => !ehControle(r)).sort((a, b) => caminho(a).localeCompare(caminho(b))),
  ];
  const linha = (r) =>
    `| ${ehControle(r) ? '**controle** ' : ''}${caminho(r)} | ${chaves.map((k) => (r[k].ok ? '✔' : '✘')).join(' | ')} | ${chaves.filter((k) => r[k].ok).length}/7 |`;
  const porCriterio = chaves.map((k, i) => `${CRITERIOS[i][1]}: ${resultados.filter((r) => r[k].ok).length}/${resultados.length}`);
  const out = [
    `# Auditoria das páginas de grupo, ${data}`,
    '',
    `${resultados.length} páginas. Por critério: ${porCriterio.join(' · ')}.`,
    '',
    `| Página | ${CRITERIOS.map(([, nome]) => nome).join(' | ')} | Total |`,
    `|---|${CRITERIOS.map(() => ':-:').join('|')}|:-:|`,
    ...ordenados.map(linha),
    '',
    '## O que falta, página por página',
    '',
  ];
  const falhas = ordenados.filter((r) => chaves.some((k) => !r[k].ok));
  if (!falhas.length) out.push('Nenhuma falha.');
  for (const r of falhas) {
    out.push(`- **${caminho(r)}**: ${chaves.filter((k) => !r[k].ok).map((k) => `${CRITERIOS[chaves.indexOf(k)][1]} (${r[k].detalhe})`).join('; ')}`);
  }
  return out.join('\n') + '\n';
}
