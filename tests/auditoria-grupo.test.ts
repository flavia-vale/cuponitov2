import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  auditarPagina, chaveDeUrl, contarLinksRecebidos, extrairNome, normalizar, relatorioMarkdown,
} from '../scripts/lib/auditoriaGrupo.mjs';

// HTML no formato de renderGroupPage/renderOffersPage (prerender/render.ts).
const faqLd = (pergunta: string) =>
  `<script type="application/ld+json">${JSON.stringify({
    '@context': 'https://schema.org',
    '@graph': [{ '@type': 'WebPage' }, { '@type': 'FAQPage', mainEntity: [{ '@type': 'Question', name: pergunta, acceptedAnswer: { '@type': 'Answer', text: 'Tem.' } }] }],
  })}</script>`;

const OK_GRUPO = `<html><head>${faqLd('Tem grupo de promoção de celular no WhatsApp?')}</head><body><main><article>
  <h1>Grupo de promoção de celular no WhatsApp</h1>
  <p>
    Por <a href="https://www.linkedin.com/in/flaviavale/" rel="author noopener">Flávia Vale</a>, Fundadora
    · Atualizado em <time datetime="2026-12-09T15:19:19Z">09 de dezembro de 2026</time>
  </p>
  <p>O Promo Celular, do Cuponito, é um grupo de WhatsApp só com promoções de celular: cerca de 5 ofertas por dia.</p>
  <p><a class="cta" href="/entrar?o=html_group_page&amp;g=celular&amp;p=%2Fgrupo-whatsapp%2Fcelular" rel="nofollow noopener">Entrar no grupo grátis</a></p>
  <ul><li><strong>Grupo:</strong> Promo Celular</li><li><strong>Quantas ofertas:</strong> cerca de 5 ofertas por dia</li></ul>
  <h2>Saiu no grupo hoje</h2><ul><li><strong>Amazon</strong> · <time datetime="2026-12-11T13:05:00Z">10h05</time> — <strong>Celular X</strong></li></ul>
</article></main></body></html>`;

const OK_OFERTAS = `<html><head>${faqLd('Tem grupo de promoção de tênis no WhatsApp?')}</head><body><main><article>
  <h1>Tênis em promoção</h1>
  <p>Por <a href="/autor" rel="author">Flávia</a> · Atualizado em <time datetime="2026-12-11T03:15:35Z">11 de dezembro de 2026</time></p>
  <p>Esta página reúne as promoções de tênis que saíram no Promo Tênis, o grupo de WhatsApp do Cuponito só de tênis.</p>
  <h2>Receba ofertas de tênis no WhatsApp</h2>
  <p>Promo Tênis: grátis, ofertas de tênis, cerca de 50 ofertas por dia, só os administradores postam.</p>
  <a class="cta" href="/entrar?o=html_offers_page&amp;g=tenis&amp;p=%2Fofertas%2Ftenis">Entrar no grupo grátis</a>
  <h2>Ofertas de hoje</h2><ul><li><strong>Nike</strong> · <time datetime="2026-12-11T12:00:00Z">09h00</time> — Tênis</li></ul>
</article></body></html>`;

// Falha em cada um dos critérios 1 a 6.
const RUIM = `<html><head>${faqLd('Quais grupos existem?')}</head><body><main><article>
  <h1>Grupo</h1>
  <p>Por Equipe Cuponito</p>
  <p>Bem-vindo à nossa página de ofertas.</p>
  <a class="cta" href="/entrar?o=x&amp;g=outro">Entrar</a>
</article></main></body></html>`;

test('normalizar: sem acento, minúsculas, espaços simples', () => {
  assert.equal(normalizar('  Promo   Tênis '), 'promo tenis');
});

test('página do grupo e de ofertas corretas passam em 1 a 6; o nome vem da própria página', () => {
  assert.equal(extrairNome(OK_GRUPO), 'Promo Celular');
  assert.equal(extrairNome(OK_OFERTAS), 'Promo Tênis');
  for (const [html, slug] of [[OK_GRUPO, 'celular'], [OK_OFERTAS, 'tenis']] as const) {
    const r = auditarPagina({ url: `https://www.cuponito.com.br/x/${slug}`, html, slug, linksRecebidos: 3 });
    for (const k of ['primeiroParagrafo', 'numeroDeOfertas', 'faqPerguntaExata', 'ultimaOferta', 'botaoEntrar', 'autoria', 'linksRecebidos'] as const) {
      assert.equal(r[k].ok, true, `${slug}: ${k} → ${r[k].detalhe}`);
    }
  }
});

test('página ruim falha em cada critério de 1 a 6, com o motivo', () => {
  const r = auditarPagina({ url: 'https://www.cuponito.com.br/ofertas/ruim', html: RUIM, slug: 'ruim', nome: 'Promo Ruim' });
  for (const k of ['primeiroParagrafo', 'numeroDeOfertas', 'faqPerguntaExata', 'ultimaOferta', 'botaoEntrar', 'autoria'] as const) {
    assert.equal(r[k].ok, false, k);
    assert.ok(r[k].detalhe.length > 3, k);
  }
  assert.match(r.botaoEntrar.detalhe, /sem g=ruim/);
  assert.match(r.faqPerguntaExata.detalhe, /Tem grupo de/);
});

test('1º parágrafo ignora a linha de autor/data; "WhatsApp" é obrigatório', () => {
  const html = OK_GRUPO.replace('grupo de WhatsApp', 'grupo');
  const r = auditarPagina({ url: 'https://www.cuponito.com.br/grupo-whatsapp/celular', html, slug: 'celular' });
  assert.equal(r.primeiroParagrafo.ok, false);
  assert.match(r.primeiroParagrafo.detalhe, /WhatsApp/);
});

test('número de ofertas: aceita "N ofertas por dia" e "Ofertas por dia: N"; semana também', () => {
  const com = (t: string) => auditarPagina({ url: 'https://x.com/a', html: `<article><p>${t}</p></article>`, slug: 'a' }).numeroDeOfertas.ok;
  assert.equal(com('cerca de 30 ofertas por semana'), true);
  assert.equal(com('<strong>Ofertas por dia:</strong> 30 a 50'), true);
  assert.equal(com('muitas ofertas por dia'), false);
});

test('links recebidos: conta páginas distintas que linkam, ignora a própria, o www e a query', () => {
  const alvo = 'https://www.cuponito.com.br/ofertas/tenis';
  const paginas = [
    { url: alvo, html: `<a href="/ofertas/tenis">eu mesmo</a>` },
    { url: 'https://www.cuponito.com.br/', html: `<a href="https://www.cuponito.com.br/ofertas/tenis/">a</a><a href="/ofertas/tenis?x=1">b</a>` },
    { url: 'https://www.cuponito.com.br/lojas', html: `<a href="https://cuponito.com.br/ofertas/tenis#topo">c</a>` },
    { url: 'https://www.cuponito.com.br/cupons', html: `<a href="/ofertas/outro">d</a>` },
  ];
  assert.equal(contarLinksRecebidos(paginas, [alvo]).get(alvo), 2);
  assert.equal(chaveDeUrl('mailto:x@y.com', alvo), null);
});

test('relatório: controles no topo, ✔/✘ e o que falta', () => {
  const a = auditarPagina({ url: 'https://www.cuponito.com.br/ofertas/aaa', html: RUIM, slug: 'aaa', nome: 'N', linksRecebidos: 0 });
  const c = auditarPagina({ url: 'https://www.cuponito.com.br/ofertas/tenis', html: OK_OFERTAS, slug: 'tenis', linksRecebidos: 5 });
  const md = relatorioMarkdown([a, c], { data: '2026-12-11', controles: ['/ofertas/tenis'] });
  const linhas = md.split('\n').filter((l) => l.startsWith('| '));
  assert.match(linhas[1], /\*\*controle\*\* \/ofertas\/tenis \| ✔ \| ✔ \| ✔ \| ✔ \| ✔ \| ✔ \| ✔ \| 7\/7/);
  assert.match(linhas[2], /\/ofertas\/aaa/);
  assert.match(md, /- \*\*\/ofertas\/aaa\*\*: /);
});
