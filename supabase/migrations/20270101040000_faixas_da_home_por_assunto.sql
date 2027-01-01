-- Faixas de ofertas da home (pedido da Flávia, 01/01/2027). Antes, cada faixa mostrava as ofertas mais novas do
-- grupo sem conferir o assunto: lavador nasal em eletrodomésticos, papel alumínio em beleza.
-- `home_row_terms`: palavras que o NOME do produto precisa ter; com "-" na frente, tira. Vazio = o produto da página.
-- Entram notebook (volta às aulas) e ventilador (verão). Campo sai até março: para voltar, preencher o título da
-- faixa em Grupos do WhatsApp → agro ("Principais ofertas para o campo hoje") e apagar o de ventilador.
-- Rodar de novo não faz nada: só preenche o que está vazio e só tira o título original do campo.

ALTER TABLE public.whatsapp_group_pages ADD COLUMN IF NOT EXISTS home_row_terms TEXT;

COMMENT ON COLUMN public.whatsapp_group_pages.home_row_terms IS
  'Produtos da faixa na home, separados por vírgula; "-palavra" tira. Vazio = offer_terms e o produto da página.';

UPDATE public.whatsapp_group_pages AS p
SET home_row_terms = v.terms
FROM (VALUES
  ('geladeira', 'geladeira,refrigerador,freezer,frigobar,fogao,cooktop,micro-ondas,microondas,air fryer,airfryer,fritadeira,lavadora de roupa,maquina de lavar,lava e seca,ar condicionado,ar-condicionado,climatizador,liquidificador,batedeira,cafeteira,aspirador,robo aspirador,panela eletrica,forno,ferro de passar,purificador,mixer,sanduicheira,-porta ovos,-forma,-papel,-suporte,-capa,-organizador,-tapete,-pressao'),
  ('fraldas', 'fralda,bebe,berco,carrinho de bebe,mamadeira,chupeta,lenco umedecido,lencos umedecidos,body,babador,cadeirinha,banheira,maternidade,-cortina,-splash'),
  ('maquiagem', 'maquiagem,batom,rimel,mascara,paleta,corretivo,blush,iluminador,po compacto,base,serum,hidratante,protetor solar,gloss,delineador,esmalte,secador,chapinha,prancha,shampoo,condicionador,creme,-cadeira,-papel,-suporte,-bico,-carrinho,-bolsa,-descartavel'),
  ('pneu', 'pneu,capacete,moto,carro,automotiv,veicular,multimidia,calibrador,bateria,oleo,farol,motoqueiro,jaqueta,luva,retrovisor,aditivo,-brinquedo,-controle remoto'),
  ('racao', 'racao,gato,cachorro,cao,caes,pet,areia,antipulgas,petisco,bifinho,coleira,arranhador,comedouro,sache,canin,tapete higienico'),
  ('ventilador', 'ventilador,circulador,-escova,-suporte,-capa,-gamer,-cooler')
) AS v(slug, terms)
WHERE p.slug = v.slug AND p.home_row_terms IS NULL;

UPDATE public.whatsapp_group_pages AS p
SET home_row_title = v.title, home_row_order = v.pos
FROM (VALUES ('notebook', 'Ofertas de notebook', 4), ('ventilador', 'Ofertas de ventilador', 15)) AS v(slug, title, pos)
WHERE p.slug = v.slug AND p.home_row_title IS NULL;

UPDATE public.whatsapp_group_pages
SET home_row_title = NULL
WHERE slug = 'agro' AND home_row_title = 'Principais ofertas para o campo hoje';
