-- Promo Mercado: grupo e link criados pela Flávia (pedido de 01/01/2027).
-- Dados: Planejador de 01/01/2027, média por mês no Brasil: ofertas de supermercado 5.400 · mercado online 5.400 ·
-- leite em promoção 3.600 · cápsula dolce gusto promoção 2.900 · supermercado online 2.400 · papel higiênico
-- promoção 2.400 · sabão em pó promoção 1.600 · azeite em promoção 1.000 · café em promoção 590.
-- O endereço é "supermercado" porque é o que se digita, e "mercado" sozinho se confunde com Mercado Livre.
-- Preços: anúncios dos grupos do Cuponito de 03/12/2026 a 01/01/2027 (group_offers). Idempotente.

INSERT INTO public.whatsapp_group_pages
  (slug, store_slug, title, h1, meta_description, intro, content, faq, join_url,
   group_name, topics, offer_volume, page_type, offer_terms, sort_order, is_published, directory_section)
VALUES
(
  'supermercado', NULL,
  'Ofertas de Supermercado Online: Preço por Quilo | Cuponito',
  'Ofertas de supermercado online',
  'Ofertas de supermercado online: quanto custaram café, leite em pó, azeite e sabão por quilo ou litro nas ofertas que registramos, e o grupo grátis.',
  'Veja as ofertas de supermercado online que saíram no Promo Mercado, grupo de WhatsApp do Cuponito: café, leite em pó, azeite, sabão e papel higiênico, com o link da loja. Junto, mostramos quanto esses itens custaram por quilo ou litro. São compras pela internet, não folheto de supermercado do bairro. O grupo é grátis e só os administradores postam.',
  $md$
![Preço por quilo ou litro em ofertas registradas pelo Cuponito de 3 de dezembro de 2026 a 1º de janeiro de 2027: Leite Ninho de 380 g R$ 49,71 por quilo, Leite Ninho de 750 g R$ 58,79 por quilo, café Pilão de 500 g R$ 49,80 por quilo, azeite Andorinha R$ 45,90 por litro e sabão líquido Omo de 3 litros R$ 9,90 por litro](https://www.cuponito.com.br/imagens/og/precos-supermercado.png)

## Quanto custaram os itens de mercado nas nossas ofertas

Estes são preços de anúncios que saíram nos grupos do Cuponito entre 3 de dezembro de 2026 e 1º de janeiro de 2027. A conta por quilo, litro ou unidade é nossa: preço dividido pela quantidade do anúncio.

| Item | Preço | Por medida |
| --- | --- | --- |
| Leite em pó Ninho, 380 g | R$ 18,89 | R$ 49,71/kg |
| Leite em pó Ninho, 750 g | R$ 44,09 | R$ 58,79/kg |
| Café Pilão, 250 g, com cupom | R$ 12,49 | R$ 49,96/kg |
| Café Pilão, 500 g | R$ 24,90 | R$ 49,80/kg |
| Azeite Andorinha, 2 de 500 ml, com cupom | R$ 45,90 | R$ 45,90/L |
| Kit Dolce Gusto, 40 cápsulas, com cupom | R$ 60,48 | R$ 1,51 cada |
| Lava-roupas em pó Ypê, 1,6 kg | R$ 16,99 | R$ 10,62/kg |
| Sabão líquido Omo, 3 L | R$ 29,69 | R$ 9,90/L |
| Sabão líquido Omo Puro Cuidado, 5 L | R$ 49,90 | R$ 9,98/L |
| Amaciante Ypê, 2 L | R$ 11,59 | R$ 5,80/L |

É uma oferta de cada item, não uma média do mercado. O frete não está incluído e o preço pode ter mudado.

## A embalagem maior nem sempre é a mais barata

Nas nossas ofertas, o Leite Ninho de 750 g saiu **18% mais caro por quilo** que o de 380 g. No café Pilão, o pacote de 250 g com cupom e o de 500 g deram quase o mesmo preço por quilo. Os anúncios são de dias diferentes, então vale refazer a conta na hora da compra.

Em 2013, Ione Amorim, economista do Idec e responsável por uma pesquisa sobre o tema, explicou ao [InfoMoney](https://www.infomoney.com.br/minhas-financas/voce-sabe-o-quanto-paga-falta-de-informacao-atrapalha-consumidor-na-hora-das-compras/) por que essa conta ajuda:

> “A informação do preço por unidade de medida contribui para que o consumidor possa fazer escolhas mais precisas”

Ver o preço por quilo, litro ou metro é direito seu: está no [artigo 6º, inciso XIII, do Código de Defesa do Consumidor](https://www.planalto.gov.br/ccivil_03/leis/l8078compilado.htm).

## Como saber se a oferta de mercado vale a pena

1. **Divida o preço pela quantidade.** Exemplo: R$ 18,89 por 0,38 kg dá R$ 49,71 por quilo.
2. **Confira a quantidade no anúncio.** O [Idec alerta](https://idec.org.br/dicas-e-direitos/reduflacao-pode-um-produto-diferente-ou-menor-com-embalagem-igual) para embalagens parecidas com menos produto dentro.
3. **Some o frete.** Em item barato, ele pode custar mais que o produto. Junte vários itens num pedido só.
4. **Olhe a validade.** Comprar muito só compensa se der tempo de usar.
5. **Veja se o preço exige assinatura.** Algumas ofertas da Amazon pedem o "Programe e Poupe", que repete a compra até você cancelar.

## Para quem este grupo não serve

- Quem procura carne, fruta, verdura e outros frescos: o grupo manda itens que chegam por entrega comum.
- Quem quer o folheto do supermercado da sua cidade: as ofertas são de lojas online.
- Quem precisa do produto hoje: há prazo de entrega.

## Quem mantém o Promo Mercado

O grupo é do Cuponito, criado por Flávia Vale, e começou em janeiro de 2027. Ganhamos comissão de algumas lojas quando alguém compra pelos links, e isso não aumenta o preço. Nenhuma marca citada pagou por esta página. Apesar do nome, o grupo não é do Mercado Livre: ele reúne ofertas de várias lojas.

Tem bebê ou bicho em casa? Veja [fraldas em promoção](/ofertas/fraldas) e [ração em promoção](/ofertas/racao). Todos os grupos estão em [grupos de promoção do Cuponito](/grupos-de-promocao).
$md$,
  jsonb_build_array(
    jsonb_build_object('question', 'Tem grupo de promoção de supermercado no WhatsApp?', 'answer', 'Sim. O Promo Mercado, do Cuponito, é um grupo de WhatsApp grátis com ofertas online de café, leite em pó, azeite, sabão e papel higiênico. Só os administradores postam.'),
    jsonb_build_object('question', 'A embalagem maior é sempre mais barata?', 'answer', 'Não. Nas ofertas que registramos em dezembro de 2026, o Leite Ninho de 750 g saiu por R$ 58,79 o quilo e o de 380 g por R$ 49,71 o quilo.'),
    jsonb_build_object('question', 'Como calcular o preço por quilo ou por litro?', 'answer', 'Divida o preço pela quantidade em quilos ou litros. Um pacote de 500 g por R$ 24,90 custa R$ 49,80 por quilo, porque 24,90 dividido por 0,5 dá 49,80.'),
    jsonb_build_object('question', 'O Promo Mercado é do Mercado Livre?', 'answer', 'Não. O grupo é do Cuponito e reúne ofertas de itens de mercado em várias lojas online, entre elas Amazon, Shopee e Mercado Livre.')
  ),
  'https://linkdivulgador.com.br/g/262/promo-mercado',
  'Promo Mercado', 'café, leite em pó, azeite, sabão e papel higiênico',
  NULL, 'offers',
  'cafe,capsula,dolce gusto,leite em po,leite ninho,azeite,sabao liquido,sabao em po,lava roupas,lava-roupas,amaciante,detergente,papel higienico,papel toalha,desinfetante,agua sanitaria,limpador,chocolate,biscoito,arroz,feijao,macarrao,molho de tomate,mentos',
  95, true, 'Mercado e limpeza'
)
ON CONFLICT (slug) DO NOTHING;

-- Links internos. As 5 páginas em medição até 21/01 não mudam.
UPDATE public.whatsapp_group_pages
SET content = replace(content,
      '- **Livros**: [Promo Livros](/ofertas/livros), livros, boxes e leitores digitais.',
      '- **Livros**: [Promo Livros](/ofertas/livros), livros, boxes e leitores digitais.
- **Supermercado**: [Promo Mercado](/ofertas/supermercado), café, leite em pó, azeite, sabão e papel higiênico.'),
    updated_at = now()
WHERE slug = 'principal' AND content NOT LIKE '%/ofertas/supermercado%';

UPDATE public.whatsapp_group_pages AS p
SET content = p.content || E'\n\n' || v.link, updated_at = now()
FROM (VALUES
  ('fraldas',         'Vai fazer a compra do mês? Veja as [ofertas de supermercado online](/ofertas/supermercado).'),
  ('racao',           'Falta o resto da compra? Veja as [ofertas de supermercado online](/ofertas/supermercado).'),
  ('maquina-de-lavar','Falta o sabão? Veja as [ofertas de supermercado online](/ofertas/supermercado).'),
  ('achadinhos',      'Comprando para a casa? Veja as [ofertas de supermercado online](/ofertas/supermercado).')
) AS v(slug, link)
WHERE p.slug = v.slug AND p.content NOT LIKE '%/ofertas/supermercado%';
