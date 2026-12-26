-- Filtro de ofertas das páginas novas (26/12/2026): entre 15:40 e 15:51 (Brasília) as mesmas 7 ofertas (camiseta,
-- toalha, calça…) saíram nos grupos de Ferramentas, Agro e Impressora 3D, e o arquivo guarda 35 dias.
-- A faixa da home não usa filtro: a de Impressora 3D fica fora até o grupo ter ofertas do assunto (religar no painel).
UPDATE public.whatsapp_group_pages AS p
SET offer_terms = v.termos, updated_at = now()
FROM (VALUES
  ('ferramentas',   'ferramenta,parafusadeira,furadeira,esmerilhadeira,lixadeira,politriz,martelete,lavadora de alta,jogo de chaves,chave combinada,chave de impacto,alicate,broca,disco corte,discos corte,serra circular,serra tico,motosserra,motoserra,trena,soquete,catraca,compressor,makita,dewalt,vonder'),
  ('agro',          'country,botina,rodeio,rocadeira,motosserra,motoserra,pulverizador,cerca eletrica,eletrificador,horse,cavalo,nelore,racao para,sitio,fazenda,trator,arame,enxada,bomba de agua,chapeu,starlink,adubo'),
  ('impressora-3d', 'impressora 3d,impressao 3d,filamento,petg,resina uv,resina 3d,bambu lab,creality,elegoo,anycubic')
) AS v(slug, termos)
WHERE p.slug = v.slug;

UPDATE public.whatsapp_group_pages SET home_row_title = NULL, updated_at = now() WHERE slug = 'impressora-3d';
