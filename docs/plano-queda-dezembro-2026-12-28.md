# Queda de dezembro: plano do Cuponito e o que falta no Espelha Grupos

> 28/12/2026. **Situação: proposta, espera o OK da Flávia.** Nada foi alterado nos sites.
> Base: Search Console (29/11 a 26/12), banco do Cuponito (28/11 a 27/12), código e páginas no ar, duas respostas do
> Gemini conferidas nas fontes e debate entre quatro subagentes.

## 1. O que aconteceu

| | Antes | Depois | Fonte |
|---|---|---|---|
| Cliques em "Entrar no grupo" vindos do ChatGPT | 433 (08 a 17/12) | 153 (18 a 27/12) | `group_join_clicks` |
| Visitas do ChatGPT que clicaram, por dia | 32,8 (11 a 17/12) | 14,0 (18 a 23/12) | idem, cliques a menos de 10 min = 1 visita |
| Cliques do Google no site, por dia | 0,9 | 1,0 | Search Console |
| Impressões de `/ofertas`, por dia | 84 (29/11 a 14/12) | 30 (16 a 26/12) | Search Console |

- **O ChatGPT traz cerca de 89% dos cliques de pessoas; o Google, menos de 2%.** O problema de leads é o ChatGPT.
- A quebra é geral e começa em 18/12. `/grupos-de-promocao` (145 → 3 cliques) pesa cerca de 1/4 em visitas, não metade:
  em 17/12, 28 dos 31 cliques dela vieram de duas visitas.
- **Causa não encontrada.** Sem mudança de código de 15 a 20/12; a página responde 200 ao user-agent do ChatGPT. Hipóteses:
  o ChatGPT trocou de fontes; Natal; efeito atrasado da mudança de ordem e textos do diretório em 11/12 (`244cbd2`).
- No Google, só geladeira, celulares e máquina de lavar caíram em bloco (664 → 57). As outras `/ofertas` subiram
  (212 → 273). Em 16/12 o Google passou a mostrar ~30 resultados a quem não está logado: pode explicar parte (hipótese;
  no computador o sinal é contrário e não há teste no Brasil).
- `/desconto` e `/categoria`: 59 de 65 e 16 de 17 sem impressão, e nenhum clique de pessoa para os grupos.

## 2. Cuponito: o que fazer, em ordem

| # | Ação | Quem | Como medir |
|---|---|---|---|
| 1 | **Preço errado no ar.** `NEW_PRICE_RE` (`src/lib/groupOfferFeed.ts`) lê "costuma sair por" como preço. Corrigir com teste; tirar "menor preço que registramos", que é texto de terceiro | Claude | frigobar R$ 579 e ar R$ 2.129,90 certos |
| 2 | **Repetir as perguntas no ChatGPT** em 3 dias, anotando os links citados. Até entender, não mexer em endereço, título, H1 e lista das 10 páginas que ele manda gente | Flávia | aparece ou não, e quem aparece |
| 3 | **Painel sem teto de 1.000**, com pessoas separadas de robôs, e **alerta** quando as visitas do ChatGPT caírem (piso de 30 por semana, mais "um dia zerado" nas 3 maiores páginas) | Claude | bater com a contagem no banco |
| 4 | **Textos que não dá para provar:** "verificados/testados pela equipe" vira "conferidos na rede de afiliados"; "200 ofertas por dia" vira o número medido (85); tirar `price: 0` do JSON-LD do cupom | Claude | varredura sem ocorrências |
| 5 | **Faixa de preço vista nos nossos grupos** (30 dias), começando por tênis e perfume, em bloco adicional. Só com 20+ ofertas e 10+ dias. Depende da ação 1 | Claude | cliques em oferta e em "Entrar" |
| 6 | **Oferta com mais de 7 dias:** marcar "preço de DD/MM" e descer na lista, com botão "Ver preço atual" | Claude | cliques em oferta não caem |

**10 páginas congeladas** (só corrigir fato errado): `/grupos-de-promocao`, grupos pc-gamer, celular, cupons e shein,
ofertas tenis, perfume, celulares, ps5 e tv.

**Adiado até o fim da atualização de janeiro:** data das lojas (exige migration e a rotina de 48 h usa o mesmo campo),
post "é confiável", `/ofertas` vazias. **Página nova:** só para grupo real novo.

**Cortado no debate**
- *noindex em massa nas lojas:* o Google não recomenda, e as páginas não trazem nem tiram lead. Os quatro votaram contra agora.
- *Blog como núcleo:* 2 leads em 30 dias.

**Para a Flávia decidir:** mensagem "convide uma amiga" dentro dos grupos, com link próprio medido, para depender menos do
ChatGPT. Testar em um grupo só. É hipótese (já estava no plano de 11/12, sem resultado medido).

## 3. Espelha Grupos: o que ainda falta

O plano de 23/12 está quase todo no ar. Sem recuperação até 26/12: sem marca 45 → 7 cliques por dia; com marca 25 → 15.

| # | Ação | Quem |
|---|---|---|
| 1 | Medir cadastros por origem antes e depois de 18/12. Se o ChatGPT caiu nos dois sites, a causa é externa | Flávia roda, Claude lê |
| 2 | Conferir fatos datados: `/quanto-ganha-afiliado-shopee` (fonte de 30/07), tabela de concorrentes, guia SHEIN, TikTok Shop | Claude |
| 3 | Fora do Google: casos de clientes por e-mail e canal, avaliações independentes, 5 parceiras | Claude escreve, Flávia envia |
| 4 | Um envio de site por dia (foram 6 a 15 entre 23 e 27/12) e parar quando a atualização de janeiro começar | as duas |
| 5 | Fila de reindexação de 70+ para cerca de 10 páginas | Claude |

**Não mexer agora:** juntar mais páginas, reescrever moldes, trocar 2026 por 2027, páginas novas.

## 4. O que as respostas do Gemini acertaram e erraram

- **Confirmado:** datas da atualização; política de "thin affiliation" (pede informação própria de preço, teste ou comparação);
  relatório de IA no Search Console; não mudar data sem mudar fato.
- **Sem base:** "comparadores de preço −4,6% em dezembro" (sem fonte). O "+13,6%" da nossa revisão de 23/12 também é fraco:
  é do SEO Südwest, 48 sites, e o Natal distorce.
- **Só EUA/Alemanha:** números do babel42, Semrush e keyword.com. Não achamos estudo de sites de cupom nem do Brasil.

Fontes: https://status.search.google.com/products/rGHU1u87FJnkP6W2GwMi/history ·
https://developers.google.com/search/docs/essentials/spam-policies ·
https://developers.google.com/search/docs/ranking/core-updates ·
https://www.sistrix.de/news/google-core-update-dezember-2026/ ·
https://www.searchenginejournal.com/google-rank-trackers-hit-a-sign-in-wall-after-30-results/601921/
