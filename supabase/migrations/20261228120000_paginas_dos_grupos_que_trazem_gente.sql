-- Páginas de grupo que mais recebem gente do ChatGPT (celular, pc-gamer e cupons): o texto diz o que
-- chega de verdade e a Black Friday, que já passou, dá lugar ao que serve agora.
--
-- Medido no arquivo de ofertas em 28/12/2026: o Promo Celular também manda capinha, película, carregador
-- e relógio; o Só Cupons teve 19 mensagens de 22 a 27/12 no total (a página prometia "cerca de 20 cupons
-- de cada loja"). Pode rodar 2×: cada troca só acontece se o texto antigo ainda estiver lá.

UPDATE public.whatsapp_group_pages
SET intro = 'O Promo Celular, do Cuponito, é um grupo de WhatsApp de promoções de celular: Samsung Galaxy, Xiaomi, Motorola e iPhone, mais capinha, película e carregador. São cerca de 10 ofertas por dia, com o preço e o link da loja. É grátis e só os administradores postam.',
    meta_description = 'Grupo de promoção de celular no WhatsApp, grátis: Samsung, Xiaomi, Motorola e iPhone, cerca de 10 ofertas por dia com o preço e o link da loja. Só os admins postam.',
    content = regexp_replace(replace(replace(content,
      '- **Celulares em promoção**, com o preço do momento e o link da loja oficial.', '- **Celulares em promoção**: Samsung Galaxy, Xiaomi, Motorola e iPhone, com o preço do momento e o link da loja.' || chr(10) || '- **Acessórios**: capinha, película, carregador, fone e relógio.'),
      '- **Cerca de 10 ofertas por dia**, só de celular.', '- **Cerca de 10 ofertas por dia**.'),
      '## Black Friday 2026.*?(?=## É confiável\?)',
$t$## Qual celular comprar em promoção

- **Para WhatsApp, fotos e redes sociais:** um modelo de entrada com 128 GB de espaço resolve. Com 64 GB, a memória enche rápido.
- **Para ficar anos com o aparelho:** prefira 8 GB de RAM e 128 GB ou mais, e veja até quando a marca promete atualização.
- **Para jogar:** o processador pesa mais que a câmera. Veja um teste do modelo antes de comprar.
- **Modelo do ano passado:** costuma cair de preço quando o novo chega. Compare os dois.

Os preços que saíram no grupo estão no começo desta página, com a data de cada um. Assim dá para ver quanto o modelo custou e saber se a próxima oferta é boa.

$t$),
    faq = (SELECT jsonb_agg(CASE
             WHEN item->>'question' = 'Tem grupo de promoção de celular no WhatsApp?' THEN jsonb_set(item, '{answer}', to_jsonb('Sim. O Promo Celular, do Cuponito, é um grupo de WhatsApp grátis com promoções de celular Samsung, Xiaomi, Motorola e iPhone, mais acessórios. São cerca de 10 ofertas por dia, com o link da loja, e só os administradores postam.'::text))
             WHEN item->>'question' = 'Quantas promoções de celular chegam por dia?' THEN jsonb_set(item, '{answer}', to_jsonb('Cerca de 10 ofertas por dia, entre celulares e acessórios.'::text))
             ELSE item END ORDER BY ord)
           FROM jsonb_array_elements(faq) WITH ORDINALITY AS f(item, ord)),
    topics = 'celulares e acessórios',
    updated_at = now()
WHERE slug = 'celular' AND content LIKE '%## Black Friday 2026%';

UPDATE public.whatsapp_group_pages
SET content = regexp_replace(replace(content,
      'PS5 e notebook também estão entre as buscas de Black Friday que mais crescem, e entram no grupo junto com as peças.', 'PS5, Nintendo Switch e notebook entram no grupo junto com as peças.'),
      '## TV e PS5 na Black Friday 2026.*?(?=## Grupo de promoção de placa de vídeo)',
$t$## Montar PC ou comprar notebook: por onde começar

- **Vai montar um PC gamer?** Escolha primeiro a placa de vídeo e o processador. Fonte, gabinete e memória vêm depois, para combinar com eles.
- **O PC está lento?** Trocar o HD por um SSD costuma ser a melhoria que mais se sente.
- **Notebook para estudar ou trabalhar:** 8 GB de RAM e SSD de 256 GB resolvem. Veja os [notebooks em promoção](/ofertas/notebook).
- **Monitor para jogar:** 144 Hz ou mais. Confira se a sua placa de vídeo acompanha.

As ofertas do começo desta página têm a data e o preço em que saíram no grupo: use como referência para saber se a próxima é boa.

$t$),
    updated_at = now()
WHERE slug = 'pc-gamer' AND content LIKE '%## TV e PS5 na Black Friday 2026%';

UPDATE public.whatsapp_group_pages
SET intro = 'O Cuponito - Só Cupons é um grupo de WhatsApp grátis de cupons de desconto da Shopee, do Mercado Livre e da Amazon, além de lojas como a KaBuM. O cupom chega quando a loja libera, com o link para resgatar. Só os administradores postam.',
    content = replace(replace(replace(content,
      'Chegam cupons de três lojas: **Mercado Livre**, **Shopee** e **Amazon**, com cerca de 20 cupons de cada uma. O número varia de um dia para o outro.', 'Chegam cupons da **Shopee**, do **Mercado Livre** e da **Amazon**, e de outras lojas, como a **KaBuM**. O número varia: a loja libera vários cupons em um dia e nenhum no outro.'),
      '- **Amazon**: veja os [cupons de desconto da Amazon](/desconto/cupom-desconto-amazon).', '- **Amazon**: veja os [cupons de desconto da Amazon](/desconto/cupom-desconto-amazon).' || chr(10) || '- **KaBuM**: veja os [códigos de desconto da KaBuM](/desconto/cupom-desconto-kabum-br).' || chr(10) || '- **C&A**: veja os [cupons da C&A](/desconto/cupom-desconto-c-a-br).'),
      '## Como não cair em golpe de cupom', $t$## Como usar um cupom antes que acabe

1. **Resgate na hora.** Muitos cupons têm quantidade limitada, mesmo com a validade longe.
2. **Confira o valor mínimo.** "R$ 15 OFF acima de R$ 189" só vale com o carrinho nesse valor.
3. **Veja se vale para o produto.** Alguns cupons são só de uma categoria ou de lojas oficiais.
4. **Some com o frete** e compare o total com outra loja antes de pagar.

## Como não cair em golpe de cupom$t$),
    faq = (SELECT jsonb_agg(CASE
             WHEN item->>'question' = 'Quantos cupons chegam no grupo?' THEN jsonb_set(item, '{answer}', to_jsonb('Varia. O cupom chega quando a loja libera: tem dia com vários e dia sem nenhum.'::text))
             WHEN item->>'question' = 'Tem grupo só de cupons de desconto no WhatsApp?' THEN jsonb_set(item, '{answer}', to_jsonb('Sim. O Cuponito - Só Cupons é um grupo de WhatsApp grátis de cupons de desconto da Shopee, do Mercado Livre e da Amazon, além de lojas como a KaBuM. Só os administradores postam.'::text))
             ELSE item END ORDER BY ord)
           FROM jsonb_array_elements(faq) WITH ORDINALITY AS f(item, ord)),
    topics = 'cupons de desconto de Shopee, Mercado Livre, Amazon e outras lojas',
    offer_volume = 'chegam quando a loja libera',
    updated_at = now()
WHERE slug = 'cupons' AND offer_volume = 'cerca de 20 cupons de cada loja';
