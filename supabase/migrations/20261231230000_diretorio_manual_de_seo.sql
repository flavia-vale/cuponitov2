-- /grupos-de-promocao pelo manual de SEO de 23/12/2026 (31/12/2026). Os cliques do ChatGPT nesta página foram de
-- 31 em 17/12 a 0 em 18/12, dia em que terminou a atualização principal do Google.
--   título sem o ano e sem "Telegram" (só um grupo tem canal); 1ª frase diz que os grupos são nossos;
--   entra "Para quem estes grupos não servem"; saem trechos repetidos; perguntas de 6 para 4.
-- A medição da semana e a data dela saem do código (src/lib/whatsappGroup.ts, directorySummary).
-- Só muda se o texto ainda for o de hoje. Rodar de novo não faz nada.
UPDATE public.whatsapp_group_pages
SET
  title = 'Grupos de Promoção no WhatsApp por Assunto | Cuponito',
  meta_description = 'Escolha o grupo de promoção no WhatsApp pelo assunto e veja quantas ofertas cada um manda por dia e a última que saiu. Grátis, só os administradores postam.',
  intro = 'Estes são os grupos de promoção que nós, do Cuponito, mantemos no WhatsApp, separados por assunto. Em cada um você vê o que chega e, quando já medimos, quantas ofertas saem por dia. Todos são grátis e só os administradores postam. Escolha pelo que você quer comprar.',
  content = $md$
## Como escolher o grupo

- **Vai comprar uma coisa só?** Entre no grupo daquele assunto e saia depois da compra.
- **Não quer muitas mensagens?** Olhe a linha "Quantas ofertas" antes de entrar e silencie o grupo no WhatsApp.
- **Quer ver antes de entrar?** Quase todos os grupos têm uma página aqui no site com as ofertas que saíram. O link está em cada cartão.
- **Só quer cupom?** O [grupo de cupons do Cuponito](/grupo-whatsapp/cupons) manda cupons de lojas como Mercado Livre, Shopee e Amazon.

## Para quem estes grupos não servem

- Para quem quer conversar ou pedir indicação: só os administradores postam.
- Para quem procura uma loja ou um modelo específico: as ofertas são as que aparecem no dia, e o seu produto pode não sair.
- Para quem quer preço garantido: preço e estoque mudam na loja. Vale o que aparece na página dela na hora de pagar.

Às vezes sai uma oferta fora do assunto do grupo.

## Quem mantém os grupos e como ganhamos

Os grupos são do Cuponito, de Flávia Vale, que também criou o Espelha Grupos, a ferramenta que envia as ofertas. Os links são de afiliado: se você compra por eles, a loja pode pagar uma comissão ao Cuponito, e você paga o mesmo preço.

Esta página não compara os nossos grupos com os de outros sites. Grupos de outros afiliados estão na [vitrine do Espelha Grupos](https://espelhagrupos.com.br/grupos-de-achadinhos), e quem administra cada um é o próprio afiliado.

## Como não cair em golpe em grupo de promoção

- Confira se o link abre o site ou o aplicativo oficial da loja antes de pagar.
- Desconfie de preço muito abaixo do das lojas grandes.
- Nunca informe código recebido por SMS ou WhatsApp.
- Não faça Pix para pessoa física. Nos nossos grupos, nada é vendido.

Veja também [como saber se um grupo de ofertas é confiável](/blog/grupo-de-ofertas-whatsapp-e-confiavel) e [como escolher um grupo de ofertas no WhatsApp](/blog/como-escolher-grupo-de-ofertas-whatsapp).
$md$,
  faq = jsonb_build_array(
    jsonb_build_object('question', 'Como saber se um grupo de promoção é confiável?', 'answer', 'Veja se tem um responsável identificável, se o link de entrada está publicado no site oficial, se só os administradores postam, se nunca pede Pix, senha ou código e se cada oferta leva à loja oficial.'),
    jsonb_build_object('question', 'Tem grupo de promoção no Telegram?', 'answer', 'Sim, um: o Promo Tech Nerd, de PC, peças e games, tem canal no Telegram com as mesmas ofertas do grupo do WhatsApp. Os outros são só no WhatsApp.'),
    jsonb_build_object('question', 'Os outros participantes veem o meu número?', 'answer', 'Em grupo do WhatsApp, os participantes podem ver o seu número. Em canal do Telegram, não.'),
    jsonb_build_object('question', 'Posso entrar em mais de um grupo?', 'answer', 'Pode, e dá para sair quando quiser. Cada grupo tem um assunto, então entre só nos que interessam, por exemplo celular e tênis.')
  ),
  updated_at = now()
WHERE slug = 'grupos-de-promocao'
  AND content LIKE '%## Como escolhemos os grupos desta página%';
