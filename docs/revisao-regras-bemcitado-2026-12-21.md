# Revisão do Cuponito com as regras do Bem Citado (21/12/2026)

Objetivo: mais gente quente nos grupos e mais venda pelo clique de afiliado.
Régua: `bemcitado/docs/padrao-v2.md`. Medido em produção em 21/12: as 141 URLs do sitemap, os feeds dos grupos,
`npm run seo:entrega` e `npm run seo:robos` (os dois passaram).
**Não medido:** cliques, membros, comissão, Search Console. Os números pedidos em 09/12 e 11/12 não chegaram.

## 1. Urgente: grupos sem oferta

> **Correção (22/12):** a Flávia confirmou que os grupos estão ativos no WhatsApp. O que está vazio é a lista que o Link
> Inteligente entrega ao site: Eletrodomésticos, Auto e Moto e Pet respondem 200 sem itens; `262/cupons` responde 404.
> A lista só traz envios com sucesso das últimas 36 h para grupos ligados ao link. Causa em apuração no Espelha Grupos.

Feed público de cada grupo em 21/12, 19h55 (Brasília):

| Grupo | Ofertas no feed | Páginas afetadas |
|---|---|---|
| Promo Eletrodomésticos | **0** | ar-condicionado (última oferta 30/11), micro-ondas (01/12), geladeira (04/12), máquina de lavar e ventilador (nenhuma) |
| Promo Auto e Moto | **0** | acessórios para carro (18/12), capacete (19/12), pneu (16/12) |
| Grupo de cupons | **0** | /grupo-whatsapp/cupons |
| Promo TV e Promo Pet | 1 cada | tv, ração |

Os outros 12 grupos têm de 17 a 40. Ar-condicionado e ventilador estão na época de pico (plano de 22/11). Conferir no
Espelha Grupos: origem parada, robô desconectado ou feed desligado.

## 2. Corrigido nesta branch

| Defeito | Regra | Correção |
|---|---|---|
| "Visitar loja" não passava pelo `/ir`: clique sem medição. Se um dia o painel tiver o site puro de uma loja da Awin ou Lomadee, também iria sem afiliado (hoje nenhuma tem) | R14 | sem link que renda comissão, usa o de uma oferta da loja, pelo `/ir` (origem `store_visit`) |
| Botão "Aproveitar oferta" da página de loja com classe CSS quebrada (`py-3rounded-lg`): fino e sem borda | — | corrigido |
| Onde não há área de transferência (navegador dentro de outro app), copiar dava erro **antes** de abrir a loja | R14 | `src/lib/clipboard.ts`: a loja abre sempre |
| Card de destaque da home dizia "Copiar e ir para loja" e não copiava | R20 | copia; sem código, o botão é "Aproveitar oferta" |
| "Usado N vezes hoje" era número inventado a partir do id do cupom | R12, R20 | removido |
| `{cupom}` e "Gosta do nosso grupo? Compartilhe…" dentro das ofertas (cerca de 300 e 290 trechos no HTML) | R9 | limpos na lista e no JSON-LD; o gancho antes do 🛍️ também sai |
| 66 páginas de loja, 17 de categoria e /cupons sem nenhum link de oferta no HTML do servidor | R9 | cada cupom sai com link `/ir` |
| 13 dos 14 endereços do blog sem botão do grupo no HTML do servidor | R9 | todo post tem o botão, como no React |
| 12 de 13 posts com "Atualizado em 21/12": cada visita mudava a data | R11 | migration `20261221120000` |
| Só o texto "Ver oferta" era clicável | — | foto e nome também; área de toque maior |
| Página montada do zero a cada visita (0,8 a 1,4 s, contra 0,2 s de arquivo estático, medido fora do Brasil) | — | leituras guardadas por 1 min e casca em paralelo. Falta medir depois do deploy |

## 3. Falta a Flávia fazer

1. Descobrir por que as ofertas dos grupos da seção 1 não chegam ao site.
2. Rodar no SQL Editor, nesta ordem: `20261123120000` (post do Dia das Mães, ainda no ar), `20261211130000`
   (ainda aparece "Netshoes WL" em 104 páginas) e `20261221120000` (data dos posts).
3. No Espelha Grupos: o modelo de mensagem manda `{cupom}` sem preencher. O site agora esconde; conferir se aparece no WhatsApp.
4. `/ofertas/iphone` diz "só iPhone novo" e "cerca de 2 ofertas por semana", mas mostrava um iPhone 14 Pro Max **usado** e o
   grupo teve 17 ofertas no feed. Decidir: tirar usados do grupo ou mudar o texto.

## 4. Propostas A a D: aprovadas pela Flávia e feitas

| # | O que mudou | Como conferir |
|---|---|---|
| A | Clicar no código copia, abre a loja pelo `/ir` e deixa na aba do Cuponito o código e o convite do grupo certo. Vale nos quatro cartões de cupom (`CouponCodeDialog.tsx`) | aba Captação: origem `coupon_modal`. Aba Cliques em cupom: `store_coupon_card`, `coupon_card`, `coupon_modal` |
| B | `/desconto/amazon`, Mercado Livre e Shopee mostram até 8 ofertas que saíram nos grupos nos últimos 3 dias, com foto e preço, sem repetir produto. Menos de 3 = o bloco não aparece (`src/lib/storeOffers.ts`). Não muda a regra do noindex | aba Cliques em cupom: `store_offer` e `html_store_offer` |
| C | A página é montada por `api/pagina.ts`, que fica no cache da Vercel (5 min; até 1 h, entrega a guardada e refaz por trás). O React monta invisível e só troca quando tem o que mostrar, no máximo em 2,5 s (`mountOverPrerendered.ts`) | cabeçalho `X-Pagina-Cache`: `HIT` ou `STALE` = veio do cache |
| D | Aviso no painel (Dashboard, Cupons e Grupos) com os grupos há mais de 24 h sem oferta (`src/lib/groupSilence.ts`) | em 22/12 lista quatro: Eletrodomésticos, Só Cupons, Auto e Moto e Pet |

Segurança da C: se a função falhar, o middleware monta a página como antes. Página incompleta (banco lento) e 404 não
ficam guardados. **Consequência:** uma edição no painel pode levar alguns minutos para aparecer no HTML que o Google lê.

Preço "de" mais de 20 vezes maior que o "por" é erro da mensagem ("De R$ 23.490,00 por R$ 23,49") e não aparece mais.

O link de afiliado só abre com clique da pessoa, em botão que diz que vai à loja. Abrir sozinho ou escondido (cookie
stuffing) é proibido pelos programas e pode custar a conta.

## 5. Links de afiliado (banco, 21/12)

190 cupons ativos: 92 da Awin com o ID da conta, 93 da Lomadee e 2 da Shopee em link curto (não dá para ver o ID daqui),
Amazon e Mercado Livre recebem o ID no clique. **Um não rende:** "LOMADEE10", da Loja Lomadee, vai direto para
vinhosjolimont.com.br. Trocar pelo link da Lomadee ou apagar.

## 6. Dados para a próxima decisão

Em ordem: (1) comissão por grupo, 30 dias; (2) membros por grupo; (3) Captação e cliques em oferta, 30 dias;
(4) Search Console e Bing, 28 dias. Para páginas de janeiro: Planejador e Trends de "ar condicionado", "ventilador",
"liquidação de janeiro", "material escolar" e "notebook para estudar".
