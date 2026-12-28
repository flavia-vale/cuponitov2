import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { registerHooks } from 'node:module';

registerHooks({
  resolve: (specifier, context, next) =>
    next(/^\.{1,2}\//.test(specifier) && !/\.[a-z]+$/.test(specifier) ? `${specifier}.ts` : specifier, context),
});
const { formatOfferText } = await import('../src/lib/groupOfferFeed.ts');

// Textos reais do arquivo de ofertas em 28/12/2026: o site mostrava o preço de comparação como preço da oferta.
test('"Costuma sair por" não é o preço da oferta', () => {
  const casos: Array<[string, string, string]> = [
    ['🚨 SUPER OFERTA Frigobar Hq 52 Litros Cinza Bc-52 220v 💰 R$ 579,00 no Pix (R$ 643,33 no cartão) 📊 Costuma sair por R$ 1.019,00 · -43% (R$ 440,00 a menos) 📉 Menor preço que registramos em 33 dias 🏪 Belm', 'Frigobar Hq 52 Litros Cinza Bc-52 220v', 'R$ 579,00'],
    ['🚨 SUPER OFERTA Ar Condicionado de Janela Midea 12.000 Btus Frio Mecânico Branco 💰 R$ 2.129,90 no Pix (R$ 2.242,00 no cartão) 📊 Costuma sair por R$ 3.442,69 · -38% (R$ 1.313,00 a menos) 📉 Menor preço q', 'Ar Condicionado de Janela Midea 12.000 Btus Frio Mecânico Branco', 'R$ 2.129,90'],
    ['🚨 SUPER OFERTA Micro-ondas 28L Philco Pintura Limpa Fácil 1100W PMO31B 127v 💰 R$ 340,53 📊 Costuma sair por R$ 489,62 · -31% (R$ 149,00 a menos) 📉 Menor preço que registramos em 25 dias 🏆 Mais barato e', 'Micro-ondas 28L Philco Pintura Limpa Fácil 1100W PMO31B 127v', 'R$ 340,53'],
    ['🚨 SUPER OFERTA Micro-ondas 28L Philco Pintura Limpa Fácil 1100W PMO31B 220v 💰 R$ 446,62 📊 Nas outras 2 lojas, a partir de R$ 854,10 · -48% (R$ 407,00 a menos) 🏆 Mais barato entre as 3 lojas que acompa', 'Micro-ondas 28L Philco Pintura Limpa Fácil 1100W PMO31B 220v', 'R$ 446,62'],
  ];
  for (const [texto, titulo, preco] of casos) {
    const shown = formatOfferText(texto);
    assert.equal(shown.title, titulo);
    assert.equal(shown.price, preco);
    assert.doesNotMatch(JSON.stringify(shown), /costuma|registramos/i);
  }
});

test('preço cortado pelo limite do feed não aparece: "Por R$ 9" era o começo de outro valor', () => {
  const inicio = '🛍️ Celular com câmera de 50 MP, tela de 120 Hz e bateria de 5200 mAh De R$ 1099,00 💥 Por ';
  const cortado = `${'👀 OLHA ESSE ACHADO! '.repeat(9)}`.slice(0, 198 - inicio.length) + inicio;
  for (const fim of ['R$ 9', 'R$ 899,', 'R$ 899,9']) {
    const shown = formatOfferText(cortado + fim);
    assert.equal(shown.price, null, fim);
    assert.match(shown.title, /^Celular com câmera/);
  }
  assert.equal(formatOfferText(`${cortado}R$ 899,90`).price, 'R$ 899,90');
  assert.equal(formatOfferText('🛍️ Fone Bluetooth 💥 Por R$ 49').price, 'R$ 49'); // texto curto: preço inteiro
});

test('"❌ De … ✅ Por …": a oferta sai com o nome do produto', () => {
  assert.deepEqual(formatOfferText('OFERTA LIMITADA ⏳ 👉🏻 Botina Chelsea Masculina Camurça ❌ De R$ 199,90 ✅ Por R$ 159,90 Compre aqui 👇🏼'), {
    title: 'Botina Chelsea Masculina Camurça', oldPrice: 'R$ 199,90', price: 'R$ 159,90', priceNote: null, details: null,
  });
  assert.equal(formatOfferText('PREÇO CAIU 📉 👉🏻 Calça country rodeio farm jeans ✅ Por R$ 135,47 ⚠️ valor para pagamento no crédito').title, 'Calça country rodeio farm jeans');
  assert.deepEqual(formatOfferText('Oferta imperdível! 🔥 Creatina Monohidratada Pura 300g ❌ De: R$ 85,42 ✅ Por: R$ 42,20 🛒 Compre aqui: Convide …'), {
    title: 'Creatina Monohidratada Pura 300g', oldPrice: 'R$ 85,42', price: 'R$ 42,20', priceNote: null, details: null,
  });
  assert.equal(formatOfferText('🔥 OFERTA RELÂMPAGO 🔥 Tênis Nike Downshifter 14 Preto ❌ De: 449.99 ✅ Por: R$ 368,41').oldPrice, 'R$ 449,99');
});

// Ninguém testa cupom por cupom: dizer isso ao público é afirmação sem prova.
test('nenhum texto do site diz que os cupons são testados ou verificados, nem "cerca de 200 ofertas"', () => {
  // Exceções: selo ligado a `verified_at` (só aparece com validação) e telas internas do painel.
  const permitido = [/src\/lib\/couponTrust\.ts$/, /src\/components\/StoreCouponCard\.tsx$/, /src\/components\/admin\//, /supabase\/types\.ts$/];
  const arquivos = (dir: string): string[] =>
    readdirSync(dir).flatMap(nome => {
      const caminho = join(dir, nome);
      return statSync(caminho).isDirectory() ? arquivos(caminho) : [caminho];
    });
  const achados = [...arquivos('src'), ...arquivos('prerender'), ...arquivos('api'), 'index.html', 'public/llms-reserva.txt']
    .filter(arquivo => /\.(tsx?|html|txt)$/.test(arquivo) && !permitido.some(regra => regra.test(arquivo)))
    .flatMap(arquivo =>
      readFileSync(arquivo, 'utf8').split('\n')
        .filter(linha => !/^\s*(\/\/|\*|\/\*)/.test(linha) && /\bverificad[oa]s?\b|\btestad[oa]s?\b|cerca de 200\b/i.test(linha))
        .map(linha => `${arquivo}: ${linha.trim().slice(0, 120)}`)
    );
  assert.deepEqual(achados, []);
});
