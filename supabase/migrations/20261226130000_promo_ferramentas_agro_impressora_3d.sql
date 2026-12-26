-- Promo Ferramentas, Promo Agro e Promo Impressora 3D: grupos e links criados pela Flávia em 26/12/2026.
-- RODAR DEPOIS de 20261226120000 e só com os três links abrindo o convite do WhatsApp.
--
-- Dados que guiaram o texto:
--   Planejador (22/11, média mensal): parafusadeira promoção 1.600 · furadeira promoção 1.300 · lavadora de alta
--     pressão promoção 1.300 (+60% em 3 meses) · furadeira e parafusadeira em promoção 390.
--   Autocompletar do Google (26/12): grupo de promoção de ferramentas whatsapp/telegram · ferramentas em promoção
--     [mercado livre, shopee, amazon] · parafusadeira 12v ou 21v / 48v · impressora 3d promoção [creality, bambu lab,
--     resina] · impressora 3d barata para iniciantes · filamento pla barato · filamento pla ou petg · grupo de promoção
--     impressora 3d · grupo de promoção agro · roçadeira promoção · motosserra promoção · pulverizador costal · cerca
--     elétrica rural.
--   IAs (WaveSpeed com busca, 26/12): perguntas "tem grupo de promoção de [ferramentas, agro, impressora 3D] no
--     WhatsApp?" são respondidas com fontes; nenhuma cita o Cuponito.
--   SEM volume do Planejador para agro e impressora 3D: por isso nenhum número de busca nessas páginas.
-- Volume de ofertas dos grupos: desconhecido (grupos novos), fica vazio. Idempotente.

INSERT INTO public.whatsapp_group_pages
  (slug, store_slug, title, h1, meta_description, intro, content, faq, join_url,
   group_name, topics, offer_volume, page_type, offer_terms, sort_order, is_published, directory_section,
   home_row_title, home_row_order)
VALUES
(
  'ferramentas', NULL,
  'Ferramentas em Promoção: parafusadeira e mais | Cuponito',
  'Ferramentas em promoção',
  'Ferramentas em promoção no Promo Ferramentas: parafusadeira, furadeira, lavadora de alta pressão e kits, com o link da loja oficial. E como escolher a sua.',
  'Esta página reúne as promoções de ferramentas que saíram no Promo Ferramentas, o grupo de WhatsApp do Cuponito só de ferramentas: parafusadeira, furadeira, esmerilhadeira, lavadora de alta pressão e kits, sempre com o preço do momento e o link da loja oficial. O grupo é grátis e só os administradores postam.',
  $md$
## Grupo de promoção de ferramentas no WhatsApp

O **Promo Ferramentas** é um grupo só de ofertas de ferramentas: não tem conversa nem venda entre membros. Só os administradores postam, sempre com o link da loja oficial ou de um marketplace conhecido. É grátis, e dá para sair quando quiser.

## Parafusadeira 12 V ou 21 V: qual escolher

"Parafusadeira promoção" tem cerca de **1,6 mil buscas por mês** no Google (Planejador de Palavras-chave do Google). Antes de olhar o preço:

- **12 V**: mais leve. Dá conta de montar móvel, trocar dobradiça e apertar parafuso.
- **18 V, 20 V ou 21 V**: mais força e mais peso, para furar madeira grossa e usar por mais tempo.
- **Não compare só a voltagem.** O que mostra a força é o **torque**, em Nm; o que mostra a duração é a capacidade da bateria, em **Ah**. Desconfie do anúncio que só fala em volts.
- **Impacto**: a parafusadeira que também fura alvenaria traz a função "impacto" ou "martelete" na descrição.

## A pegadinha da promoção: vem com bateria?

Muita ferramenta a bateria barata é vendida **só o corpo, sem bateria e sem carregador**. Leia o que vem na caixa e some o preço da bateria. Se você já tem ferramenta da marca, confira se a bateria é do mesmo encaixe.

## Furadeira e esmerilhadeira

- **Voltagem**: ferramenta com fio é 127 V ou 220 V. Confira a tomada antes de comprar.
- **Furadeira de impacto** é a que fura parede; a comum serve para madeira e metal.
- **Esmerilhadeira**: use só com a capa de proteção, óculos e o disco certo para o material.

## Lavadora de alta pressão

- **Pressão** (psi ou bar) tira a sujeira; **vazão** (litros por hora) enxágua mais rápido. Compare as duas.
- **Motor de indução** costuma ser mais silencioso e durar mais que o universal, e custa mais.
- Confira o comprimento da mangueira e do cabo e o que vem de acessório.

## Como saber se a promoção é boa

- **Compare o mesmo modelo**, pelo código: marcas têm versões quase iguais com torque ou bateria diferentes.
- **Kit de ferramentas**: conte as peças que você vai usar, não o total do anúncio.
- **Garantia**: veja o prazo e se há assistência técnica perto de você.

## É confiável?

A compra acontece **no site ou aplicativo oficial da loja**: o grupo só envia o link e nunca cobra nada. Os links são de afiliado: o Cuponito pode receber uma comissão da loja, **sem custo extra para você**.

Para o sítio, veja [roçadeira, motosserra e pulverizador](/ofertas/agro). Para o carro, [acessórios em promoção](/ofertas/acessorios-para-carro). Todos os grupos estão em [grupos de promoção do Cuponito](/grupos-de-promocao).
$md$,
  jsonb_build_array(
    jsonb_build_object('question', 'Tem grupo de promoção de ferramentas no WhatsApp?', 'answer', 'Sim. O Promo Ferramentas, do Cuponito, é um grupo de WhatsApp grátis com promoções de parafusadeira, furadeira, lavadora de alta pressão e kits de ferramentas, com o link da loja oficial. Só os administradores postam.'),
    jsonb_build_object('question', 'Parafusadeira 12 V ou 21 V: qual a melhor?', 'answer', 'A de 12 V é mais leve e basta para montar móveis e apertar parafusos. A de 18 V a 21 V tem mais força para madeira grossa e uso longo. Compare o torque (Nm) e a bateria (Ah), não só a voltagem.'),
    jsonb_build_object('question', 'A ferramenta em promoção vem com bateria?', 'answer', 'Nem sempre. Muitas são vendidas só o corpo, sem bateria e carregador. Confira o que vem na caixa antes de comparar o preço.'),
    jsonb_build_object('question', 'O grupo é pago?', 'answer', 'Não. O Promo Ferramentas é grátis e só os administradores postam.')
  ),
  'https://linkdivulgador.com.br/g/262/promo-ferramentas',
  'Promo Ferramentas',
  'parafusadeira, furadeira, lavadora de alta pressão e kits de ferramentas',
  NULL, 'offers', NULL, 86, true, 'Ferramentas',
  'Principais ofertas de ferramentas hoje', 14
),
(
  'agro', NULL,
  'Promoção Agro: roçadeira, motosserra e mais | Cuponito',
  'Promoção agro: roçadeira, motosserra e pulverizador',
  'Promoção agro no WhatsApp: roçadeira, motosserra, pulverizador costal e itens para o sítio no Promo Agro, com o link da loja oficial. E como escolher.',
  'Esta página reúne as promoções para o campo que saíram no Promo Agro, o grupo de WhatsApp do Cuponito para quem tem sítio, chácara ou fazenda: roçadeira, motosserra, pulverizador e outros itens rurais, sempre com o preço do momento e o link da loja oficial. O grupo é grátis e só os administradores postam.',
  $md$
## Grupo de promoção agro no WhatsApp

O **Promo Agro** é um grupo só de ofertas para o campo: não tem conversa nem venda entre membros. Só os administradores postam, sempre com o link da loja oficial ou de um marketplace conhecido. É grátis, e dá para sair quando quiser.

O grupo manda **produto que dá para comprar pela internet**. Não é grupo de compra e venda de gado, grão ou máquina usada.

## Roçadeira a gasolina, elétrica ou a bateria

- **A gasolina**: para área grande e mato alto, longe da tomada. É mais pesada e faz mais barulho.
- **Elétrica**: mais barata e leve, mas o fio limita o alcance. Serve para quintal e jardim.
- **A bateria**: sem fio e com menos barulho. Veja o tempo de uso por carga e se a bateria vem na caixa.
- Confira se vem com **lâmina e carretel de nylon** e use óculos, perneira e protetor de ouvido.

## Motosserra: o que saber antes de comprar

- A lei brasileira exige **registro no Ibama de quem compra motosserra** e licença de porte e uso. Veja as regras no site do Ibama antes de fechar a compra.
- **Tamanho do sabre**: escolha pela grossura da madeira que você corta. Sabre maior pesa mais.
- Compare o **mesmo modelo** e veja se há assistência técnica na sua região.

## Pulverizador costal

- **Manual**: mais barato, mas você bombeia o tempo todo.
- **Elétrico (a bateria)**: cansa menos em área maior. Compare a duração da carga.
- **20 litros** cheio pesa mais de 20 kg nas costas. Para área pequena, um tanque menor resolve.
- Com qualquer defensivo, siga o rótulo e use o equipamento de proteção.

## Cerca elétrica rural

Use sempre um **eletrificador próprio para cerca** e faça o aterramento que o manual pede. **Nunca ligue o arame direto na tomada**: pode matar pessoas e animais.

## Como saber se a promoção é boa

- **Some o frete**: em equipamento pesado, ele muda a conta, ainda mais para a zona rural.
- **Confira se a loja entrega no seu endereço** antes de contar com o preço.
- **Voltagem**: 127 V ou 220 V, nos elétricos.

## É confiável?

A compra acontece **no site ou aplicativo oficial da loja**: o grupo só envia o link e nunca cobra nada. Os links são de afiliado: o Cuponito pode receber uma comissão da loja, **sem custo extra para você**.

Veja também [ferramentas em promoção](/ofertas/ferramentas) e [ração em promoção](/ofertas/racao). Todos os grupos estão em [grupos de promoção do Cuponito](/grupos-de-promocao).
$md$,
  jsonb_build_array(
    jsonb_build_object('question', 'Tem grupo de promoção agro no WhatsApp?', 'answer', 'Sim. O Promo Agro, do Cuponito, é um grupo de WhatsApp grátis com promoções de roçadeira, motosserra, pulverizador e itens para sítio e fazenda, com o link da loja oficial. Só os administradores postam.'),
    jsonb_build_object('question', 'Roçadeira a gasolina ou a bateria?', 'answer', 'A de gasolina atende área grande e mato alto. A de bateria faz menos barulho e serve para áreas menores; confira o tempo de uso por carga e se a bateria vem na caixa.'),
    jsonb_build_object('question', 'Precisa de registro para comprar motosserra?', 'answer', 'Sim. A lei brasileira exige registro no Ibama de quem compra motosserra e licença de porte e uso. Consulte as regras no site do Ibama antes da compra.'),
    jsonb_build_object('question', 'O grupo compra e vende gado ou máquina usada?', 'answer', 'Não. O Promo Agro só envia ofertas de lojas online, e só os administradores postam.'),
    jsonb_build_object('question', 'O grupo é pago?', 'answer', 'Não. O Promo Agro é grátis e só os administradores postam.')
  ),
  'https://linkdivulgador.com.br/g/262/promo-agro',
  'Promo Agro',
  'roçadeira, motosserra, pulverizador e itens para sítio e fazenda',
  NULL, 'offers', NULL, 87, true, 'Agro',
  'Principais ofertas para o campo hoje', 15
),
(
  'impressora-3d', NULL,
  'Impressora 3D em Promoção e filamento barato | Cuponito',
  'Impressora 3D em promoção',
  'Impressora 3D em promoção, filamento PLA e PETG, resina e acessórios no Promo Impressora 3D, com o link da loja oficial. E como escolher a primeira.',
  'Esta página reúne as promoções de impressora 3D que saíram no Promo Impressora 3D, o grupo de WhatsApp do Cuponito só de impressão 3D: impressoras, filamento PLA e PETG, resina, peças e acessórios, sempre com o preço do momento e o link da loja oficial. O grupo é grátis e só os administradores postam.',
  $md$
## Grupo de promoção de impressora 3D no WhatsApp

O **Promo Impressora 3D** é um grupo só de ofertas de impressão 3D: não tem conversa, venda entre membros nem encomenda de peça. Só os administradores postam, sempre com o link da loja oficial ou de um marketplace conhecido. É grátis, e dá para sair quando quiser.

## Impressora 3D barata para iniciantes: o que conferir

- **Filamento ou resina**: a de filamento é a mais simples para começar. A de resina faz detalhe fino, mas exige lavar e curar a peça.
- **Nivelamento automático da mesa**: evita a maior dor de cabeça de quem começa.
- **Tamanho de impressão**: veja a medida em milímetros (largura, profundidade e altura) e pense na maior peça que você quer fazer.
- **Montagem**: algumas chegam quase prontas; outras vêm desmontadas.
- **Peças e assistência**: bico e mesa gastam. Confira se é fácil achar reposição no Brasil.
- **Voltagem** e **garantia**: confira nas duas, ainda mais em produto importado.

## Filamento PLA ou PETG

- **PLA**: o mais fácil de imprimir. Bom para decoração, brinquedo e protótipo. Deforma no calor, como dentro do carro no sol.
- **PETG**: aguenta mais calor e umidade que o PLA, mas pede mais ajuste na impressora.
- **ABS**: resistente, mas empena com facilidade e solta cheiro. Pede impressora fechada e lugar ventilado.

## Como saber se o filamento está barato

Compare pelo **preço por quilo**: **preço ÷ quilos do rolo**. Um rolo de 500 g por R$ 50 sai a **R$ 100 por kg**; o de 1 kg por R$ 80 é mais barato.

- Confira o **diâmetro**: a maioria das impressoras usa 1,75 mm.
- **Some o frete**: comprar mais rolos juntos costuma diluir.
- Guarde **fechado e seco**: filamento úmido falha na impressão.

## Resina: cuidado no uso

Resina líquida irrita a pele. Use luvas, óculos e lugar ventilado, e nunca jogue resina no ralo. Confira se ela é compatível com a sua impressora e se é lavável em água ou pede álcool isopropílico.

## É confiável?

A compra acontece **no site ou aplicativo oficial da loja**: o grupo só envia o link e nunca cobra nada. Os links são de afiliado: o Cuponito pode receber uma comissão da loja, **sem custo extra para você**.

Para o computador, veja [notebook em promoção](/ofertas/notebook) e o [grupo de PC gamer e peças](/grupo-whatsapp/pc-gamer). Todos os grupos estão em [grupos de promoção do Cuponito](/grupos-de-promocao).
$md$,
  jsonb_build_array(
    jsonb_build_object('question', 'Tem grupo de promoção de impressora 3D e filamento no WhatsApp?', 'answer', 'Sim. O Promo Impressora 3D, do Cuponito, é um grupo de WhatsApp grátis com promoções de impressora 3D, filamento PLA e PETG, resina e acessórios, com o link da loja oficial. Só os administradores postam.'),
    jsonb_build_object('question', 'Qual impressora 3D comprar para começar?', 'answer', 'Uma de filamento, com nivelamento automático da mesa e peças de reposição fáceis de achar no Brasil. Confira também o tamanho de impressão, a voltagem e a garantia.'),
    jsonb_build_object('question', 'Filamento PLA ou PETG: qual o melhor?', 'answer', 'O PLA é o mais fácil de imprimir e serve para decoração e protótipos. O PETG aguenta mais calor e umidade, mas pede mais ajuste na impressora.'),
    jsonb_build_object('question', 'Como saber se o filamento está barato?', 'answer', 'Divida o preço pelos quilos do rolo e some o frete. Um rolo de 500 g por R$ 50 sai a R$ 100 por kg.'),
    jsonb_build_object('question', 'O grupo é pago?', 'answer', 'Não. O Promo Impressora 3D é grátis e só os administradores postam.')
  ),
  'https://linkdivulgador.com.br/g/262/promo-impressora-3d',
  'Promo Impressora 3D',
  'impressora 3D, filamento PLA e PETG, resina e acessórios',
  NULL, 'offers', NULL, 88, true, 'Impressão 3D',
  'Principais ofertas de impressora 3D e filamento hoje', 16
)
ON CONFLICT (slug) DO UPDATE SET
  title = EXCLUDED.title, h1 = EXCLUDED.h1, meta_description = EXCLUDED.meta_description, intro = EXCLUDED.intro,
  content = EXCLUDED.content, faq = EXCLUDED.faq, join_url = EXCLUDED.join_url, group_name = EXCLUDED.group_name,
  topics = EXCLUDED.topics, page_type = EXCLUDED.page_type, offer_terms = EXCLUDED.offer_terms,
  sort_order = EXCLUDED.sort_order, is_published = EXCLUDED.is_published,
  directory_section = EXCLUDED.directory_section, home_row_title = EXCLUDED.home_row_title,
  home_row_order = EXCLUDED.home_row_order, updated_at = now();

-- Links internos ---------------------------------------------------------------------------------------

UPDATE public.whatsapp_group_pages
SET content = replace(content,
      '- **Pet**: [Promo Pet](/ofertas/racao), ração, areia e antipulgas.',
      '- **Pet**: [Promo Pet](/ofertas/racao), ração, areia e antipulgas.
- **Ferramentas**: [Promo Ferramentas](/ofertas/ferramentas), parafusadeira, furadeira e lavadora de alta pressão.
- **Agro**: [Promo Agro](/ofertas/agro), roçadeira, motosserra e pulverizador.
- **Impressora 3D**: [Promo Impressora 3D](/ofertas/impressora-3d), impressora, filamento e resina.'),
    updated_at = now()
WHERE slug = 'principal' AND content NOT LIKE '%/ofertas/ferramentas%';

UPDATE public.whatsapp_group_pages AS p
SET content = p.content || E'\n\n' || v.link, updated_at = now()
FROM (VALUES
  ('acessorios-para-carro', '/ofertas/ferramentas',   'Vai lavar ou consertar em casa? Veja [ferramentas e lavadora de alta pressão em promoção](/ofertas/ferramentas).'),
  ('sofa',                  '/ofertas/ferramentas',   'Vai montar o móvel? Veja [parafusadeira e ferramentas em promoção](/ofertas/ferramentas).'),
  ('racao',                 '/ofertas/agro',          'Tem sítio ou chácara? Veja a [promoção agro](/ofertas/agro), com roçadeira, motosserra e pulverizador.'),
  ('pneu',                  '/ofertas/agro',          'Para o campo, veja a [promoção agro](/ofertas/agro).'),
  ('pc-gamer',              '/ofertas/impressora-3d', 'Imprime em casa? Veja [impressora 3D e filamento em promoção](/ofertas/impressora-3d).'),
  ('notebook',              '/ofertas/impressora-3d', 'Para imprimir peças, veja [impressora 3D em promoção](/ofertas/impressora-3d).')
) AS v(slug, alvo, link)
WHERE p.slug = v.slug AND position(v.alvo IN p.content) = 0;

UPDATE public.whatsapp_group_pages
SET faq = replace(faq::text, 'Promo Pet (ração e produtos para pet)',
      'Promo Pet (ração e produtos para pet), Promo Ferramentas, Promo Agro (roçadeira, motosserra e pulverizador), Promo Impressora 3D (impressora e filamento)')::jsonb,
    meta_description = 'Grupos de promoção do Cuponito por assunto: celular, PC, tênis, perfume, pet, carro, ferramentas, agro, impressora 3D e achadinhos. Grátis e só admins postam.',
    updated_at = now()
WHERE slug = 'grupos-de-promocao' AND faq::text NOT LIKE '%Promo Ferramentas%';
