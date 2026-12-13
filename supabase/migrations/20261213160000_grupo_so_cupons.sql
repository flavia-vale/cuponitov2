-- Grupo "Cuponito - Só Cupons": página /grupo-whatsapp/cupons (docs/pesquisa-grupo-so-cupons-2026-12-13.md).
--
-- Dados que guiaram o texto (nada fora disto entra na página):
--   Planejador (Brasil, dez/2025 a nov/2026, média mensal): grupo de cupons 500 · grupo de cupom shopee 500 ·
--     grupo de cupom mercado livre 500 · grupo de cupom whatsapp 50 · grupo de whatsapp de cupons 50 ·
--     grupo de cupom de desconto 50 (concorrência alta nos termos de Shopee e WhatsApp).
--   Trends: "grupo de cupons" sem volume para o Trends; cupons mercado livre +80%, cupom mercado livre em alta.
--   Autocompletar: lojas (mercado livre, shopee, amazon, ifood, shein, aliexpress) e whatsapp/telegram.
--   SERP (Chrome da Flávia, 13/12): agregadores com página curta de cadastro; Visão geral de IA dá dicas contra golpe.
--   IAs (WaveSpeed, 13/12): ninguém cita o Cuponito; "é confiável?" sai com regras genéricas e sem fonte.
-- Fatos dados pela Flávia em 13/12/2026: cerca de 20 cupons de cada loja (Mercado Livre, Shopee e Amazon), o
-- número varia; só WhatsApp (sem Telegram ainda). O nome no WhatsApp leva número no fim (#42).
-- Link Inteligente: https://linkdivulgador.com.br/g/262/cupons

INSERT INTO public.whatsapp_group_pages
  (slug, store_slug, title, h1, meta_description, intro, content, faq, join_url,
   group_name, topics, offer_volume, page_type, offer_terms, sort_order, is_published, directory_section)
VALUES
(
  'cupons',
  NULL,
  'Grupo de Cupons no WhatsApp: Shopee, Mercado Livre e Amazon | Cuponito',
  'Grupo de cupons no WhatsApp',
  'Grupo de cupons de desconto no WhatsApp: Mercado Livre, Shopee e Amazon, grátis, só administradores postam. Veja como entrar e como não cair em golpe de cupom.',
  'O Cuponito - Só Cupons é um grupo de WhatsApp grátis que só manda cupons de desconto de Mercado Livre, Shopee e Amazon, com cerca de 20 cupons de cada loja. Só os administradores postam.',
  $md$
## O que é o grupo Cuponito - Só Cupons

É um grupo de WhatsApp **só de cupons de desconto**: sem conversa, sem venda entre membros e sem anúncio de terceiros. Só os administradores postam. Chegam cupons de três lojas: **Mercado Livre**, **Shopee** e **Amazon**, com cerca de 20 cupons de cada uma. O número varia de um dia para o outro.

O grupo é grátis. Dá para sair quando quiser, e não tem cadastro. O nome no WhatsApp aparece com um número no final (por exemplo, #42), porque o link troca de grupo quando um enche.

## Como entrar

1. Toque em **Entrar no grupo** nesta página.
2. O WhatsApp abre com o convite do grupo.
3. Toque em **Entrar no grupo** de novo.

Quando o grupo enche, o link leva ao próximo, então use sempre o botão desta página e não um convite salvo.

## Cupons por loja

- **Mercado Livre**: veja também o [guia para economizar no Mercado Livre](/blog/mercado-livre-guia-para-economizar) e o [grupo de ofertas do Mercado Livre](/grupo-whatsapp/mercado-livre).
- **Shopee**: os cupons do dia estão em [cupom Shopee hoje](/blog/cupom-shopee-hoje).
- **Amazon**: veja os [cupons de desconto da Amazon](/desconto/cupom-desconto-amazon).

Todos os cupons do site, por loja, estão em [cupons de desconto](/cupons).

## Como não cair em golpe de cupom

Grupo de cupom atrai golpe, e vale checar antes de clicar:

- **Compre só no site ou aplicativo oficial da loja.** Cupom legítimo se aplica no carrinho da própria loja.
- **Desconfie de quem pede PIX, cartão, senha ou o código que o WhatsApp manda por SMS.** Cupom nunca precisa disso.
- **Desconfie de quem chama no privado.** Quem vende "cupom exclusivo" no privado costuma ser golpe.
- **Confira o endereço do link.** Ele deve levar ao domínio da loja (mercadolivre.com.br, shopee.com.br, amazon.com.br).
- **Cupom tem prazo e limite de uso.** Se não funcionar, pode ter acabado, e a loja é quem decide.

Veja também: [grupo de ofertas de WhatsApp é confiável?](/blog/grupo-de-ofertas-whatsapp-e-confiavel).

## Como o grupo se mantém

Os links são de afiliado: a loja paga uma comissão ao Cuponito e você paga o mesmo preço. Todos os grupos estão em [grupos de promoção do Cuponito](/grupos-de-promocao), e os achadinhos de todas as lojas no [grupo de ofertas do Cuponito](/grupo-whatsapp).
$md$,
  jsonb_build_array(
    jsonb_build_object('question', 'Tem grupo só de cupons de desconto no WhatsApp?', 'answer', 'Sim. O Cuponito - Só Cupons é um grupo de WhatsApp grátis que só manda cupons de desconto de Mercado Livre, Shopee e Amazon. Só os administradores postam.'),
    jsonb_build_object('question', 'Quantos cupons chegam no grupo?', 'answer', 'Cerca de 20 cupons de cada loja (Mercado Livre, Shopee e Amazon). O número varia de um dia para o outro.'),
    jsonb_build_object('question', 'Grupo de cupons no WhatsApp é confiável?', 'answer', 'O grupo não vende nada, não pede PIX, cartão, senha nem o código do WhatsApp, e não chama ninguém no privado. A compra é sempre no site ou aplicativo oficial da loja. O grupo se mantém com links de afiliado: a loja paga uma comissão ao Cuponito e você paga o mesmo preço.'),
    jsonb_build_object('question', 'Como entrar no grupo de cupons?', 'answer', 'Toque no botão Entrar no grupo desta página. O WhatsApp abre com o convite, e basta tocar em entrar. Use sempre o botão da página, porque o link troca de grupo quando um enche.'),
    jsonb_build_object('question', 'Por que o nome do grupo tem um número no final?', 'answer', 'Quando um grupo do WhatsApp enche, o link leva ao próximo. Por isso o nome pode aparecer com um número no final, como #42.'),
    jsonb_build_object('question', 'Tem grupo de cupons no Telegram?', 'answer', 'Ainda não. O Cuponito - Só Cupons funciona só no WhatsApp.'),
    jsonb_build_object('question', 'O grupo é pago?', 'answer', 'Não. O grupo é grátis e dá para sair quando quiser.')
  ),
  'https://linkdivulgador.com.br/g/262/cupons',
  'Cuponito - Só Cupons',
  'cupons de desconto de Mercado Livre, Shopee e Amazon',
  'cerca de 20 cupons de cada loja',
  'group',
  NULL,
  85,
  true,
  'Cupons'
)
ON CONFLICT (slug) DO UPDATE SET
  title             = EXCLUDED.title,
  h1                = EXCLUDED.h1,
  meta_description  = EXCLUDED.meta_description,
  intro             = EXCLUDED.intro,
  content           = EXCLUDED.content,
  faq               = EXCLUDED.faq,
  join_url          = EXCLUDED.join_url,
  group_name        = EXCLUDED.group_name,
  topics            = EXCLUDED.topics,
  offer_volume      = EXCLUDED.offer_volume,
  page_type         = EXCLUDED.page_type,
  sort_order        = EXCLUDED.sort_order,
  is_published      = EXCLUDED.is_published,
  directory_section = EXCLUDED.directory_section,
  updated_at        = now();

-- Links internos: o grupo geral, as páginas de Shopee e Mercado Livre e o diretório apontam para a página nova.
-- Acrescenta no fim do texto; páginas que não existirem são ignoradas, e a guarda evita repetir.

UPDATE public.whatsapp_group_pages
SET content = content || E'\n\nSó quer cupom? Entre no [grupo de cupons do Cuponito](/grupo-whatsapp/cupons), com cupons de Mercado Livre, Shopee e Amazon.',
    updated_at = now()
WHERE slug IN ('principal', 'shopee', 'mercado-livre', 'amazon', 'grupos-de-promocao')
  AND content NOT LIKE '%/grupo-whatsapp/cupons%';
