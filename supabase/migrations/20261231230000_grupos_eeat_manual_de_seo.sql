-- Reforço de E-E-A-T nas 5 páginas que mais perderam cliques do ChatGPT em 18/12/2026: medição própria (com imagem),
-- fala de especialista com fonte, fonte oficial, "para quem não serve", quem mantém e como ganha. Mudou o texto aqui?
-- Os preços são das ofertas de dezembro/2026 (tabela group_offers); as imagens ficam em public/imagens/og.
-- PUBLICAR O SITE ANTES de rodar: as imagens precisam estar no ar.

-- /grupos-de-promocao pelo manual de SEO de 23/12/2026 (31/12/2026). Os cliques do ChatGPT nesta página foram de
-- 31 em 17/12 a 0 em 18/12, dia em que terminou a atualização principal do Google.
--   título sem o ano e sem "Telegram" (só um grupo tem canal); 1ª frase diz que os grupos são nossos;
--   entra "Para quem estes grupos não servem"; saem trechos repetidos; perguntas de 6 para 4.
-- A medição da semana e a data dela saem do código (src/lib/whatsappGroup.ts, directorySummary).
-- Cada página só muda se o texto ainda for o de hoje. Rodar de novo não faz nada.
UPDATE public.whatsapp_group_pages
SET
  title = 'Grupos de Promoção no WhatsApp por Assunto | Cuponito',
  meta_description = 'Escolha o grupo de promoção no WhatsApp pelo assunto e veja quantas ofertas cada um manda por dia e a última que saiu. Grátis, só os administradores postam.',
  intro = 'Estes são os grupos de promoção que nós, do Cuponito, mantemos no WhatsApp, separados por assunto. Em cada um você vê o que chega e, quando já medimos, quantas ofertas saem por dia. Todos são grátis e só os administradores postam. Escolha pelo que você quer comprar.',
  content = $md$
![Quantas ofertas cada grupo do Cuponito mandou em 7 dias, até 31/12/2026: Promo Agro 1.525, Promo Bebês 725, Promo Tech Nerd 708, Promo Tênis 357, Promo Celular 162, Promo Perfumes 140, Promo Pet 128 e Promo TV 69](https://www.cuponito.com.br/imagens/og/ofertas-por-grupo.png)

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

## Como medimos as ofertas

O site guarda as ofertas que saem em cada grupo, com data e link. É desse registro que vêm o total da semana e as ofertas por dia desta página. Grupo com menos de 7 dias de registro aparece sem a média.

## Quem mantém os grupos e como ganhamos

Os grupos são do Cuponito, de Flávia Vale, que também criou o Espelha Grupos, a ferramenta que envia as ofertas. Os links são de afiliado: se você compra por eles, a loja pode pagar uma comissão ao Cuponito, e você paga o mesmo preço.

Esta página não compara os nossos grupos com os de outros sites. Grupos de outros afiliados estão na [vitrine do Espelha Grupos](https://espelhagrupos.com.br/grupos-de-achadinhos), e quem administra cada um é o próprio afiliado.

## Como não cair em golpe em grupo de promoção

O advogado Rômulo Almeida, especialista em crimes cibernéticos, falou sobre links de grupos de "achadinhos" à [Folha de Pernambuco](https://www.folhape.com.br/economia/achadinhos-fique-atento-aos-links-com-promocoes-on-line/509349/), em agosto de 2026:

> “A primeira coisa a fazer ao se deparar com links é desconfiar, depois conferir o endereço da URL e confirmar se não há repetições. Caso ainda haja desconfiança, evitar clicar por impulso e verificar se a promoção realmente existe no site oficial.”

Isso vale também para os nossos grupos. Na prática:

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


-- tenis
UPDATE public.whatsapp_group_pages
SET
  meta_description = 'Tênis em promoção masculino e feminino: quanto custaram Nike, Adidas, Fila, Puma e Mizuno nas ofertas que registramos, e como acertar o número e evitar réplica.',
  intro = 'Aqui estão as promoções de tênis que saíram no Promo Tênis, o grupo de WhatsApp que nós, do Cuponito, mantemos só para isso. Logo depois das ofertas você vê quanto cada marca custou em dezembro, para saber se o preço de hoje é bom. O grupo é grátis e só os administradores postam.',
  content = $md$
![Preço de tênis em promoção por marca em dezembro de 2026: Nike R$ 350, Mizuno R$ 283, New Balance R$ 276, Adidas R$ 269, Puma R$ 200 e Fila R$ 198 no preço do meio](https://www.cuponito.com.br/imagens/og/precos-tenis.png)

## Quanto custa um tênis em promoção

Olhamos 358 ofertas de tênis que saíram no grupo em dezembro de 2026. **Metade custou até R$ 204.** Só 65 ficaram em R$ 100 ou menos, quase sempre de modelos sem marca conhecida.

| Marca | Preço do meio | Menor preço | Faixa mais comum | Ofertas |
| --- | --- | --- | --- | --- |
| Nike | R$ 349,99 | R$ 199,99 | R$ 300 a R$ 430 | 27 |
| Mizuno | R$ 282,85 | R$ 149,90 | R$ 241 a R$ 305 | 30 |
| New Balance | R$ 275,99 | R$ 188,49 | R$ 229 a R$ 320 | 15 |
| Adidas | R$ 269,00 | R$ 170,00 | R$ 210 a R$ 347 | 37 |
| Puma | R$ 199,99 | R$ 126,00 | R$ 182 a R$ 242 | 26 |
| Fila | R$ 197,99 | R$ 139,99 | R$ 179 a R$ 224 | 44 |

**Como ler:** no preço do meio, metade das ofertas custou menos e metade custou mais. São os preços anunciados no grupo, sem frete, de modelos diferentes. Servem de referência, não de garantia.

## Como escolher o tênis certo

O ortopedista Marcos Cortelazo, especialista em joelho e traumatologia esportiva e membro da Sociedade Brasileira de Ortopedia e Traumatologia, resumiu assim ao [O Povo](https://www.opovo.com.br/agencia/edicase/2024/01/16/saiba-como-escolher-o-tenis-ideal-para-praticar-atividade-fisica.html), em janeiro de 2024:

> “O calçado deve oferecer estabilidade, possuir um tamanho adequado para seu pé e, claro, ser confortável. Além disso, o tênis escolhido deve estar de acordo com o seu tipo de pé e pisada, a atividade física que será praticada, o solo e a qualidade do amortecimento.”

- **Corrida:** segundo o mesmo médico, os modelos de corrida costumam ser mais leves e ter amortecimento mais sofisticado que os de caminhada.
- **Musculação:** ele indica sola plana, suporte no calcanhar e ajuste firme.
- **Pisada não decide sozinha:** o fisioterapeuta Mateus Martinez, formado pela USP, alertou no [Correio](https://www.correio24horas.com.br/saude/escolher-tenis-de-corrida-pela-pisada-pode-ser-um-erro-entenda-o-que-realmente-importa-1126) que escolher só pela categoria escrita na caixa pode ser um erro.
- **Sente dor ao correr?** Procure um ortopedista ou fisioterapeuta antes de trocar de tênis.

## Numeração e troca

A numeração muda de marca para marca. Confira a tabela de medidas em centímetros antes de comprar. Para criança, meça o pé na hora da compra, porque o número muda rápido.

Comprou pela internet e não serviu? O [artigo 49 do Código de Defesa do Consumidor](https://www.planalto.gov.br/ccivil_03/leis/l8078compilado.htm) dá 7 dias, contados do recebimento, para desistir da compra. A troca de tamanho depende da política da loja.

## Como evitar réplica

- Compre na loja oficial da marca ou em loja de esporte conhecida, com nota fiscal.
- No marketplace, veja quem vende e quem entrega.
- Compare com a tabela acima: um Nike muito abaixo de R$ 200 fica fora do que registramos em dezembro. Confira o vendedor antes de pagar.

## Para quem o Promo Tênis não serve

O grupo não é para quem quer trocar mensagem, vender ou achar um modelo e um número específicos. As ofertas misturam masculino, feminino e infantil, e o seu número pode acabar. Nesse caso, compare direto nas lojas e veja os [cupons da Netshoes](/desconto/cupom-desconto-netshoes), da [Nike](/desconto/cupom-desconto-nike-br) e da [Adidas](/desconto/cupom-desconto-adidas-br).

## Quem faz esta página

O Promo Tênis é do Cuponito, de Flávia Vale. Os links das ofertas são de afiliado: a loja pode nos pagar uma comissão, e o seu preço não muda. Os médicos citados não têm relação com o Cuponito. As frases são das reportagens indicadas. Veja [todos os nossos grupos de promoção](/grupos-de-promocao).
$md$,
  faq = jsonb_build_array(
    jsonb_build_object('question', 'Tem grupo de promoção de tênis no WhatsApp?', 'answer', 'Sim. O Promo Tênis, do Cuponito, é um grupo grátis de WhatsApp com promoções de tênis masculino, feminino e infantil, com o link da loja. Só os administradores postam.'),
    jsonb_build_object('question', 'Quanto custa um tênis Nike em promoção?', 'answer', 'Nas 27 ofertas de tênis Nike que registramos em dezembro de 2026, o menor preço foi R$ 199,99 e metade custou até R$ 349,99, sem frete.'),
    jsonb_build_object('question', 'O grupo vende tênis?', 'answer', 'Não. O grupo só envia o link da oferta, e a compra é feita no site ou aplicativo da loja.'),
    jsonb_build_object('question', 'Posso devolver o tênis comprado pela internet se não servir?', 'answer', 'Sim. O Código de Defesa do Consumidor dá 7 dias, contados do recebimento, para desistir de compra feita fora da loja física.')
  ),
  updated_at = now()
WHERE slug = 'tenis'
  AND content LIKE '%## O que chega no grupo%'
  AND content NOT LIKE '%https://www.cuponito.com.br/imagens/og/precos-%';

-- perfume
UPDATE public.whatsapp_group_pages
SET
  meta_description = 'Perfume em promoção, importado e nacional: quanto custou cada ml de Eau de Parfum, Eau de Toilette e colônia nas ofertas que registramos, e como evitar falsificado.',
  intro = 'Nesta página ficam as promoções de perfume do Promo Perfumes, o grupo de WhatsApp que o Cuponito mantém para importados e nacionais, masculinos e femininos. Também medimos quanto custou cada ml em dezembro, porque frasco maior engana. Entrar é grátis, e só os administradores postam.',
  content = $md$
![Preço por ml de perfume em promoção em dezembro de 2026, no preço do meio: Eau de Parfum R$ 3,10, Eau de Toilette R$ 3,44 e colônia R$ 1,00](https://www.cuponito.com.br/imagens/og/precos-perfume.png)

## Quanto custa o ml do perfume em promoção

Para comparar frascos de tamanhos diferentes, divida o preço pelos ml. Fizemos essa conta com 62 ofertas do grupo em dezembro de 2026, as que traziam o tamanho e a concentração no título:

| Concentração | Preço do meio | Menor preço por ml | Faixa mais comum | Ofertas |
| --- | --- | --- | --- | --- |
| Eau de Parfum (EDP) | R$ 3,10 | R$ 1,51 | R$ 1,94 a R$ 5,73 | 31 |
| Eau de Toilette (EDT) | R$ 3,44 | R$ 0,96 | R$ 1,56 a R$ 4,23 | 14 |
| Colônia | R$ 1,00 | R$ 0,27 | R$ 0,61 a R$ 1,29 | 17 |

**O que os números mostram:** a marca pesa mais que a concentração. Os EDP abaixo de R$ 2 por ml eram quase todos árabes. Dior Sauvage e Bleu de Chanel em EDP de 100 ml saíram a pouco mais de R$ 5 por ml. Por isso, compare sempre o mesmo perfume na mesma concentração.

**Exemplo:** um frasco de 100 ml por R$ 399 custa R$ 3,99 por ml. O de 50 ml por R$ 249 custa R$ 4,98: o maior sai mais barato.

## Concentração e fixação

- **Parfum ou Extrait:** a maior concentração.
- **Eau de Parfum:** menos concentrado que o Parfum e mais que o Eau de Toilette.
- **Eau de Toilette:** mais leve.
- **Colônia e body splash:** os mais leves, para reaplicar durante o dia.

A concentração não explica tudo. Claudia Stenger, então gerente de Inovação Olfativa do Boticário, contou à [Elle Brasil](https://elle.com.br/beleza/o-roteiro-definitivo-da-fixacao-do-perfume-na-pele), em março de 2021:

> “O tipo de pele influencia na duração do perfume: as oleosas e hidratadas tendem a manter o cheiro por mais tempo. Quem tem pele seca, então, pode aplicar um hidratante sem cheiro antes da fragrância.”

## Como evitar perfume falsificado

- Compre na loja oficial da marca, em perfumaria conhecida ou de vendedor com nota fiscal e boa reputação.
- Olhe a caixa: erro de escrita, impressão ruim e país de origem diferente do habitual são sinais listados pela [Choice](https://www.choice.com.au/health-and-body/beauty-and-personal-care/deodorant-and-perfume/articles/counterfeit-perfumes), entidade australiana de defesa do consumidor.
- Desconfie de preço muito abaixo do das outras lojas.
- "Inspirado em" e "contratipo" não são o perfume original.

Se a compra foi pela internet, você tem 7 dias depois de receber para desistir ([Código de Defesa do Consumidor, artigo 49](https://www.planalto.gov.br/ccivil_03/leis/l8078compilado.htm)). Guarde a caixa e a nota.

## Perfume nacional e presente

Natura e O Boticário vendem muitos kits. Some o preço de cada item avulso: o kit só compensa se você usa tudo. Para presente, prefira um perfume que a pessoa já usa e confira a política de troca.

## Para quem o Promo Perfumes não serve

Se você procura um perfume raro ou quer amostra para testar, uma perfumaria atende melhor. No grupo, aparece o que entrou em promoção no dia, e o preço pode mudar até você abrir o link. Para salão e beleza, há o [Promo Salão](/grupo-whatsapp/manicure) e os [cupons de beleza](/categoria/beleza).

## Sobre a medição e os links

Usamos as ofertas guardadas pelo site do Cuponito, sem frete, e deixamos de fora kits e refis. A página é de Flávia Vale, que mantém o grupo. Os links são de afiliado: podemos receber comissão da loja, sem custo a mais para você. O Boticário também aparece nas ofertas, e a frase de Claudia Stenger veio da reportagem, não de publicidade. Veja [os outros grupos do Cuponito](/grupos-de-promocao).
$md$,
  faq = jsonb_build_array(
    jsonb_build_object('question', 'Tem grupo de promoção de perfumes no WhatsApp?', 'answer', 'Sim. O Promo Perfumes, do Cuponito, manda promoções de perfumes importados e nacionais, masculinos e femininos, com o link da loja. É grátis e só os administradores postam.'),
    jsonb_build_object('question', 'Qual é um bom preço por ml de perfume?', 'answer', 'Nas ofertas que registramos em dezembro de 2026, metade dos Eau de Parfum custou até R$ 3,10 por ml. O valor muda muito com a marca, então compare o mesmo perfume na mesma concentração.'),
    jsonb_build_object('question', 'Como saber se o perfume importado é original?', 'answer', 'Compre na loja oficial, em perfumaria conhecida ou de vendedor com nota fiscal, confira a impressão da caixa e desconfie de preço muito abaixo do das outras lojas.'),
    jsonb_build_object('question', 'Eau de Parfum dura mais que Eau de Toilette?', 'answer', 'Em geral, sim, porque é mais concentrado. O tipo de pele e os ingredientes também contam: perfumes cítricos, por exemplo, evaporam mais rápido.')
  ),
  updated_at = now()
WHERE slug = 'perfume'
  AND content LIKE '%## Como saber se o perfume está barato: o preço por ml%'
  AND content NOT LIKE '%https://www.cuponito.com.br/imagens/og/precos-%';

-- pc-gamer
UPDATE public.whatsapp_group_pages
SET
  meta_description = 'Grupo de promoção de peças de PC no WhatsApp, grátis: placa de vídeo, SSD, processador, monitor e PS5. Veja quanto cada peça custou nas ofertas que registramos.',
  intro = 'O Promo Tech Nerd, do Cuponito, é um grupo de PC gamer no WhatsApp, de ofertas e promoções de tecnologia: placa de vídeo, peças de PC, notebook gamer, monitor, PS5, Xbox, jogos e TV. É grátis, só os administradores postam e cada oferta leva à loja. Abaixo você vê o que saiu e quanto as peças custaram em dezembro.',
  content = $md$
![Preço de peças de PC em promoção em dezembro de 2026, no preço do meio: RTX 5060 R$ 3.679, processador R$ 984, SSD de 1 TB R$ 1.000, monitor de 144 Hz ou mais R$ 819 e fonte de 650 W R$ 279](https://www.cuponito.com.br/imagens/og/precos-pc-gamer.png)

## Quanto custaram as peças no grupo

Separamos as ofertas de dezembro de 2026 por peça:

| Peça | Preço do meio | Menor preço | Maior preço | Ofertas |
| --- | --- | --- | --- | --- |
| Placa de vídeo RTX 5060 (8 GB) | R$ 3.679,40 | R$ 2.549,00 | R$ 3.994,90 | 26 |
| Processador (todos) | R$ 983,52 | R$ 562,62 | R$ 1.969,00 | 21 |
| Ryzen 5 5500 | R$ 575,12 | R$ 562,62 | R$ 583,65 | 5 |
| SSD de 1 TB | R$ 999,90 | R$ 634,61 | R$ 1.248,00 | 17 |
| Monitor de 144 Hz ou mais | R$ 819,31 | R$ 529,00 | R$ 1.599,00 | 34 |
| Fonte de 650 W | R$ 278,91 | R$ 248,77 | R$ 322,21 | 9 |

**Repare na RTX 5060:** a diferença entre a oferta mais barata e a mais cara passou de R$ 1.400. Compare o mesmo chip entre marcas antes de pagar mais. Os valores são os anunciados no grupo, sem frete.

## Por qual peça começar

Ao [TecMundo](https://www.tecmundo.com.br/voxel/276895-onde-comecar-montar-pc-2024-veja-dicas-especialistas.htm), em janeiro de 2024, Artur de Oliveira Junior, então gerente de Vendas de Distribuição de CPU da AMD, indicou esta ordem:

> “O primeiro item que você considera é o processador, porque é a partir dele que você vai derivar a placa-mãe, que é o segundo componente que você deve escolher.”

Ele trabalhava para uma fabricante de processadores, então leve isso em conta. A parte da compatibilidade vale para qualquer marca: o processador precisa encaixar na placa-mãe. Depois:

1. **Placa de vídeo:** é a peça que mais pesa em jogos com gráficos detalhados. Veja a memória (VRAM) e o tamanho do gabinete.
2. **Fonte:** confira a potência e os conectores que a placa de vídeo pede.
3. **Memória e SSD:** veja se a placa-mãe aceita DDR4 ou DDR5. São encaixes diferentes.
4. **Monitor:** 144 Hz só faz diferença se o PC entrega esses quadros por segundo.

O PC já existe e está lento? Se ele ainda usa HD, um SSD costuma ser a troca que mais se sente. Se prefere um pronto, veja os [notebooks em promoção](/ofertas/notebook).

## O que chega no grupo e como achar o que você quer

Chegam peças, periféricos, notebook, monitor, jogos, [PS5](/ofertas/ps5), Xbox e [TV](/ofertas/tv). O grupo manda muitas ofertas por dia, então:

- silencie o grupo e abra quando for procurar;
- use a busca do WhatsApp dentro dele: "RTX", "SSD", "monitor 27";
- prefere Telegram? As mesmas ofertas saem em [t.me/promotechnerd](https://t.me/promotechnerd), onde ninguém vê o seu número.

## Para quem este grupo não serve

- Quem quer poucas mensagens: este é um dos grupos que mais mandam ofertas.
- Quem precisa de ajuda para montar o PC: só os administradores postam, e não há suporte técnico.
- Quem quer só celular: entre no [Promo Celular](/grupo-whatsapp/celular) ou veja [iPhone em promoção](/ofertas/iphone).

## Antes de pagar

Veja quem vende, a garantia e a nota fiscal. Em compra pela internet, a lei dá 7 dias após o recebimento para desistir ([artigo 49 do Código de Defesa do Consumidor](https://www.planalto.gov.br/ccivil_03/leis/l8078compilado.htm)). Confira também os [cupons da KaBuM](/desconto/cupom-desconto-kabum-br) e os [cupons de tecnologia](/categoria/tech).

## Quem mantém o Promo Tech Nerd

O grupo é do Cuponito, criado por Flávia Vale. Ganhamos comissão de algumas lojas quando alguém compra pelos links, e isso não aumenta o preço. A AMD não pagou nem revisou esta página. Quem imprime em 3D tem uma página própria: [impressora 3D e filamento](/ofertas/impressora-3d).
$md$,
  faq = jsonb_build_array(
    jsonb_build_object('question', 'Tem grupo de PC gamer no WhatsApp?', 'answer', 'Sim. O Promo Tech Nerd, do Cuponito, é um grupo de PC gamer no WhatsApp grátis: promoções de placa de vídeo, processador, SSD, monitor, notebook gamer, PS5 e jogos, com o link da loja. Só os administradores postam.'),
    jsonb_build_object('question', 'Tem grupo de promoção de peças de PC no WhatsApp?', 'answer', 'Sim. No Promo Tech Nerd saem processador, placa de vídeo, memória, SSD, fonte e monitor, além de videogame e TV. Também dá para receber pelo Telegram, em t.me/promotechnerd.'),
    jsonb_build_object('question', 'Quanto custa uma RTX 5060 em promoção?', 'answer', 'Nas 26 ofertas que registramos em dezembro de 2026, a RTX 5060 de 8 GB foi de R$ 2.549,00 a R$ 3.994,90, e metade custou até R$ 3.679,40, sem frete.'),
    jsonb_build_object('question', 'O que comprar primeiro para montar um PC gamer?', 'answer', 'Comece pelo processador e pela placa-mãe, que precisam ser compatíveis. Depois escolha a placa de vídeo e uma fonte com a potência e os conectores que ela pede.')
  ),
  updated_at = now()
WHERE slug = 'pc-gamer'
  AND content LIKE '%## Montar PC ou comprar notebook: por onde começar%'
  AND content NOT LIKE '%https://www.cuponito.com.br/imagens/og/precos-%';

-- celulares
UPDATE public.whatsapp_group_pages
SET
  meta_description = 'Celular em promoção e celular bom e barato: quanto custaram Galaxy A17 e modelos de 128 GB e 256 GB nas ofertas que registramos, e como conferir na Anatel.',
  intro = 'Veja as promoções de celular que saíram no Promo Celular, grupo de WhatsApp do Cuponito. Junto, mostramos quanto os aparelhos custaram em dezembro e como conferir se o modelo é homologado pela Anatel antes de comprar. Para receber as próximas, o grupo é grátis e só os administradores postam.',
  content = $md$
![Preço de celular em promoção em dezembro de 2026, no preço do meio: Galaxy A17 R$ 1.099, aparelhos com 128 GB R$ 1.132 e com 256 GB R$ 3.499](https://www.cuponito.com.br/imagens/og/precos-celular.png)

## Quanto custa um celular em promoção

Contamos 66 ofertas de aparelhos que saíram no grupo em dezembro de 2026, sem iPhone e sem os anunciados como usados:

| Celular | Preço do meio | Menor preço | Maior preço | Ofertas |
| --- | --- | --- | --- | --- |
| Samsung Galaxy A17 | R$ 1.099,00 | R$ 890,00 | R$ 1.699,00 | 11 |
| Aparelhos com 128 GB | R$ 1.132,00 | R$ 781,20 | R$ 3.498,99 | 22 |
| Aparelhos com 256 GB | R$ 3.499,00 | R$ 1.044,00 | R$ 7.399,99 | 33 |

O mesmo nome esconde versões diferentes: o Galaxy A17 aparece em 4G e 5G, com 128 GB ou 256 GB. Isso explica parte da diferença de preço. Os modelos de 256 GB são mais caros também porque incluem os topos de linha. Frete não entra na conta.

## Celular bom e barato: o que olhar

- **Espaço:** 128 GB é um mínimo confortável. Com 64 GB, fotos e WhatsApp enchem rápido.
- **RAM:** 4 GB para uso básico, 6 GB ou mais para quem abre muitos aplicativos. "RAM Plus" e "RAM Boost" usam parte do armazenamento e não são memória a mais.
- **Atualizações:** veja no site da marca até quando o modelo recebe atualização de segurança.
- **Na caixa:** confira se o carregador vem junto.

Para volta às aulas, um modelo de entrada com 128 GB resolve aplicativo de aula, vídeo e mensagem.

## Confira a Anatel antes de comprar

Celular vendido no Brasil precisa ser homologado pela Anatel. Alexandre Freire, conselheiro da agência e líder das ações contra a pirataria, explicou o risco ao [Convergência Digital](https://convergenciadigital.com.br/governo/anatel-produto-pirata-e-cilada-e-pode-matar/), em julho de 2025:

> “Equipamentos que não passam pelos testes exigidos pela regulamentação podem apresentar falhas técnicas, superaquecimento e até explosões, colocando em risco a segurança das pessoas e a integridade das redes de telecomunicações.”

1. Procure o código de homologação no anúncio, na caixa ou no manual.
2. Compare com o cadastro na [página de certificação da Anatel](https://www.gov.br/anatel/pt-br/regulado/certificacao-de-produtos).
3. Ao receber, digite `*#06#` para ver o IMEI e consulte no [Celular Legal](https://www.gov.br/anatel/pt-br/assuntos/celular-legal).

**Atenção à "versão global":** esse termo apareceu em ofertas do nosso próprio grupo. Pode ser um aparelho importado, então pergunte ao vendedor sobre homologação, nota fiscal e garantia no Brasil antes de pagar.

## Como saber se o desconto é real

Anote o preço de hoje e olhe o histórico em comparadores como Buscapé e Zoom. Compare a mesma memória e a mesma rede (4G ou 5G), some o frete e veja se o preço é só no Pix. Se desistir da compra pela internet, o prazo é de 7 dias após receber ([Código de Defesa do Consumidor, artigo 49](https://www.planalto.gov.br/ccivil_03/leis/l8078compilado.htm)).

## Para quem o Promo Celular não serve

Quem só quer iPhone tem [página e grupo próprios](/ofertas/iphone). E quem não quer ver acessório vai se incomodar: o grupo também manda carregador, suporte e capinha. Saiba mais na página do [grupo de promoção de celular](/grupo-whatsapp/celular).

## Quem assina e de onde vêm os números

Flávia Vale mantém o Cuponito e o grupo. Os números saem das ofertas que o próprio site registrou. Os links são de afiliado e podem render comissão para nós, sem mudar o que você paga. A Anatel não tem relação com esta página. Conheça [os outros grupos por assunto](/grupos-de-promocao).
$md$,
  faq = jsonb_build_array(
    jsonb_build_object('question', 'Tem grupo de promoção de celular no WhatsApp?', 'answer', 'Sim. O Promo Celular, do Cuponito, é grátis e manda promoções de celulares e acessórios com o link da loja. Só os administradores postam.'),
    jsonb_build_object('question', 'Quanto custa um Galaxy A17 em promoção?', 'answer', 'Nas 11 ofertas que registramos em dezembro de 2026, o Galaxy A17 foi de R$ 890,00 a R$ 1.699,00, conforme a versão, e metade custou até R$ 1.099,00, sem frete.'),
    jsonb_build_object('question', 'Qual celular bom e barato comprar?', 'answer', 'Procure 128 GB de espaço ou mais, 4 GB de RAM para uso básico ou 6 GB para muitos aplicativos, e confira até quando o modelo recebe atualizações. Compare sempre a mesma versão entre lojas.'),
    jsonb_build_object('question', 'Como saber se o celular é homologado pela Anatel?', 'answer', 'Procure o código de homologação no anúncio, na caixa ou no manual e compare com o cadastro no site da Anatel. Se o vendedor não informar o código, evite a compra.')
  ),
  updated_at = now()
WHERE slug = 'celulares'
  AND content LIKE '%## Celular bom e barato: o que olhar%'
  AND content NOT LIKE '%https://www.cuponito.com.br/imagens/og/precos-%';
