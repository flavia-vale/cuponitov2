# Cuponito: plano de ponta a ponta para crescer a audiência (11/12/2026)

Meta da Flávia: **audiência 10 vezes maior (+1000%)**, com lead quente: quem chega pronto para
clicar e comprar, ou para entrar num grupo de ofertas.

Base: rodada de IA de 10/12 (`docs/dados-citacao-ia/`), auditoria de afiliado de 09/12
(`docs/auditoria-tags-afiliado-2026-12-09.md`), revisão de 09/12 (`revisao-geral-leads-vendas-2026-12-09.md`)
e plano curto de 11/12 (`plano-passo-a-passo-2026-12-11.md`, que este documento engloba).

**Regra do projeto (CLAUDE.md):** página, título, H1, texto, FAQ ou chamada nova só depois do dado de
mercado (Planejador, Trends, Search Console, Bing, rodada de IA). Os itens marcados **[dado antes]**
esperam esse dado. Nenhum número de crescimento é promessa: "10 vezes" se mede contra a linha de base
da Fase 0, que ainda não existe.

---

## O que a rodada de IA mostrou (10/12, GPT-4o com busca, 8 perguntas)

| Situação | Perguntas | O que fazer |
|---|---|---|
| **Citado em 1º lugar** | celular, tênis, pet | Proteger e copiar o modelo dessas páginas |
| **Não citado, a página existe** | decoração de Natal, presentes de Natal | Indexação no Bing (Fase 1) |
| **Não citado, perde para marca forte** | "melhor grupo de promoção" (Promobit, Pelando) | Menções fora do site (Fase 3) |
| **O modelo não buscou** | PC gamer, carro/moto | Repetir a rodada; não dá para concluir nada |
| **Sem busca (memória)** | 0 de 8 | O modelo não conhece a marca: Fase 3 |

O que mais aparece como fonte: **sites de diretório de grupos** (gruposzapp, allgrupos,
encontreigrupos, gruposdewhatss, grupodewhatsapp, gruposwhats.app, wgrupos), sites de oferta
(Promobit, Pelando, AQN Ofertas, pegaapromo) e LinkedIn/TechTudo. Ou seja, a IA cita **listas de
grupos**. Estar nessas listas é o caminho mais curto para ser citado onde ainda não somos.

---

## O funil e onde cada fase atua

```
busca no Google/Bing ou pergunta à IA
   → página do Cuponito (grupo, cupom, loja, post)
      → clique em "Entrar no grupo" (/entrar)  ou  clique no cupom/oferta (/ir)
         → membro do grupo                      → compra com o seu link de afiliado
            → clique nas ofertas do grupo → compra (subID por grupo no wabot)
```

| Fase | Atua em | Prazo |
|---|---|---|
| 0. Medir | todo o funil | esta semana |
| 1. Vazamentos | comissão e indexação | esta semana |
| 2. Onde já ganhamos | páginas de grupo (GEO) | dezembro |
| 3. Marca fora do site | citação nas IAs e no Google | dezembro e janeiro |
| 4. Cupons do Mercado Livre e páginas de cupom | lead quente de compra | janeiro |
| 5. E-E-A-T e confiança | todas as páginas | janeiro |
| 6. Conversão | clique → grupo → compra | contínuo |
| 7. Canais além da busca | audiência nova | fevereiro |
| 8. Técnico | entrega para robôs | contínuo |
| 9. Rotina | não regredir | sempre |

---

## Fase 0. Medir (linha de base), esta semana

Sem linha de base, não dá para dizer se cresceu 10 vezes.

**0.1 Visitas** (Flávia, 0 min): o Vercel Analytics já está ligado e passa a contar depois do merge.
Em 7 dias temos a primeira semana de base.

**0.2 Busca** (Flávia, 10 min): exportar e mandar
- Search Console: consultas e páginas, 3 meses;
- **Bing Webmaster Tools**: Desempenho de pesquisa, 28 dias, consultas e páginas. O ChatGPT busca
  pelo Bing, e o Bing é a fonte de 81% dos leads (plano de 22/11).

**0.3 Funil** (Flávia, 10 min): prints de 30 dias de
- Admin → Captação do grupo (cliques em `/entrar` por página);
- Admin → Cliques em cupom/oferta (`/ir`);
- wabot → Vendas por grupo (comissão por subID) e membros por grupo.

**0.4 Painel de base** (Claude, depois do 0.2 e 0.3): uma tabela com visitas → cliques no grupo →
membros → vendas, por página e por grupo. É o número que a meta de 10 vezes acompanha. Não exige
tela nova: o doc é atualizado a cada rodada.

**0.5 Rodada de IA a cada 15 dias** (Claude, 10 min): adicionar `schedule` ao workflow
`medir-citacao-ia.yml` (dias 1 e 16, como no wabot). Custa ~US$ 0,08 por rodada, ~US$ 0,16 por mês.
Só com o seu OK, porque é gasto automático.

---

## Fase 1. Vazamentos (comissão e indexação), esta semana

**1.1 Merge e migrations** (Flávia, 15 min): passo 1 do `plano-passo-a-passo-2026-12-11.md`.

**1.2 Natal no Bing** (Flávia, 10 min, **urgente: o Natal é em 14 dias**):
Bing Webmaster Tools → Inspeção de URL de `/ofertas/decoracao-de-natal` e `/ofertas/presentes-de-natal`.
- Não indexada → "Solicitar indexação" (e o IndexNow do site já avisa o Bing quando a página muda).
- Indexada e ainda não citada → me avise: aí a causa é outra (a resposta no topo da página, ou os
  links internos), e eu investigo com o dado.

**1.3 Comissão** (Flávia, 20 min): passo 2 do plano curto. Token da Awin (copiar o que termina em
`231f`, sem gerar outro), confirmar a conta 2740940, sync da Lomadee, conferir 3 links da Shopee.

**1.4 Cupom vencido** (Claude, 1 h, depois do merge): em 22/10 eram 16.419 cupons ativos e vencidos.
O site já esconde os vencidos na leitura. Falta:
- rotina diária que desliga os vencidos no banco (estava parada desde maio);
- aviso no Admin quando a rotina não roda há 2 dias (sem a Flávia precisar olhar).

**1.5 Lojas e categorias vazias** (Claude, 1 h): página de loja com 0 cupons ativos é conteúdo fino:
o Google pode rebaixar o site inteiro. Proposta:
- 0 cupons há 30 dias → `noindex` e sai do sitemap (volta sozinha quando tiver cupom);
- a lista dessas páginas vai para a Flávia antes de ligar.

**1.6 Página com promessa que não se cumpre** (Claude, 30 min): o site diz "cupons testados de
verdade" e "verificados" em 9 lugares, mas os cupons da Awin, Rakuten e Lomadee entram pela
sincronização, sem teste. Para o Google (E-E-A-T) e para quem compra, isso é risco. Trocar por
frases que o site cumpre ("atualizado todo dia", "com a data de quando vimos o cupom"). As frases
novas passam pela Flávia antes.

---

## Fase 2. Onde já ganhamos: páginas de grupo (GEO), dezembro

As páginas de **celular, tênis e pet** foram citadas em 1º lugar. O que elas têm em comum, e que
vira o modelo das outras:
- uma resposta direta no 1º parágrafo ("O Promo Celular é um grupo grátis de WhatsApp...");
- números concretos (ofertas por dia, quem posta);
- FAQ com a pergunta exata;
- link de entrada visível no HTML do servidor (prerender).

**2.1 Auditoria das páginas de grupo** (Claude, 2 h): passar todas as `/ofertas/*` e
`/grupo-whatsapp/*` por esse modelo e listar o que falta em cada uma. Só a lista, sem mudar texto.

**2.2 Completar as que faltam** (Claude, depois do OK e do dado): **[dado antes]** a pergunta de
cada FAQ sai do "As pessoas também perguntam" e do Planejador, não da minha cabeça.

**2.3 "Última oferta" e "ofertas hoje" visíveis** (Claude): a IA cita página com sinal de vida.
Conferir se todas as páginas de grupo mostram a data da última oferta no HTML do servidor. Já existe
para parte delas (`20261122210000_ultima_oferta_por_grupo.sql`).

**2.4 Grupos novos só onde há busca** (Flávia decide): **[dado antes]** Planejador para
"grupo de promoção de [nicho] whatsapp". Candidatos que a rodada mostra sem dono claro: PC gamer e
carro/moto (repetir a rodada antes).

**2.5 Feeds de nicho no wabot** (Flávia, pendente desde novembro): sem `SMART_LINK_PUBLIC_FEED`, as
páginas `/ofertas/*` dos nichos ficam sem oferta. Sem oferta não há clique nem venda, e a página
perde o sinal de vida que a IA usa.

---

## Fase 3. Marca fora do site (citação nas IAs e no Google), dezembro e janeiro

É o que separa "citado em 3 de 8" de "citado em 8 de 8". De memória (sem busca), o modelo não
conhece o Cuponito.

**3.1 Diretórios de grupos** (Flávia, 1 h no total, o maior ganho por hora deste plano): cadastrar
cada grupo do Cuponito nos diretórios que a IA cita:
gruposzapp.com, allgrupos.com.br, encontreigrupos.com.br, gruposdewhatss.com.br, grupodewhatsapp.com,
gruposwhats.app, wgrupos.com, grupozap.app.
- Use o link do `/entrar` da página do grupo, não o link direto do WhatsApp. Assim o clique fica
  medido e o grupo pode ser trocado sem refazer o cadastro.
- Descrição igual à do 1º parágrafo da página do grupo, com o nome "Cuponito".
- Eu monto a planilha (grupo, link `/entrar`, descrição curta, categoria) para você só colar.

**O que a repetição da pergunta 1 mostrou (11/12, links completos):**
- O post do LinkedIn é **da própria página da empresa Promobit** (`linkedin.com/posts/promobit_paratodosverem-...`):
  um post deles mesmos divulgando os grupos. Não é artigo de terceiro. A IA usa a página de empresa
  no LinkedIn como prova de que a marca tem grupos. Isso entra no 3.3: página do Cuponito no LinkedIn
  com post sobre os grupos.
- O 3º "melhor grupo" citado foi **um único grupo cadastrado num diretório** (gruposdewhatss.com.br,
  grupo 7062, um grupo de Shopee). Um cadastro de grupo em diretório basta para entrar na resposta à
  pergunta mais disputada. Isso reforça o 3.1.
- O tópico do fórum do TechTudo apareceu na 1ª rodada e não na 2ª: a lista de fontes muda de uma
  rodada para outra. Por isso a rodada se repete a cada 15 dias (0.5) e cada mudança se mede em mais
  de uma rodada.

**3.2 Listas de "melhores grupos"** (Flávia + Claude): Promobit e Pelando ganham "melhor grupo de
promoção" porque aparecem em listas de terceiros (TechTudo, LinkedIn). Caminhos, do mais barato
ao mais caro:
- **artigo no LinkedIn assinado pela Flávia** sobre como funcionam os grupos de oferta (o LinkedIn
  aparece como fonte na rodada). Eu escrevo o rascunho, você publica;
- responder em fóruns onde a pergunta já existe (TechTudo Fórum), como pessoa, sem spam;
- pedir inclusão nas listas de "grupos de promoção" que já ranqueiam: **[dado antes]** quais
  ranqueiam (eu levanto a SERP pública).

**3.3 Perfil da marca** (Flávia, 30 min): página de empresa no LinkedIn com 1 post por mês sobre os grupos (como o da Promobit, que a IA citou), Instagram e Perfil da Empresa no
Google com o mesmo nome, a mesma descrição e o link do site. A IA confirma a "entidade" pelo nome
repetido em vários lugares.

**3.4 Medir** (Claude): rodada de IA 15 dias depois de cada leva de 3.1 e 3.2.

---

## Fase 4. Cupons do Mercado Livre e páginas de cupom (lead quente de compra), janeiro

### Vale trazer os cupons de código do Mercado Livre do wabot? **Sim, com 4 condições.**

Quem busca "cupom [loja]" já está no carrinho. É o lead mais quente que existe. E hoje o site não
tem cupom do Mercado Livre com código: a loja ML só tem a vitrine.

O wabot já lê o código escrito nas mensagens dos grupos de origem (Cupom IA, desde 05/12). As
condições:

1. **Validade curta e automática.** Cupom do ML costuma durar horas ou poucos dias. Cada código entra
   com "visto às HH:MM de DD/MM" e sai do site sozinho em 24 h se ninguém o viu de novo. Cupom
   vencido na página é o que mais derruba confiança e E-E-A-T.
2. **Só o código, nunca o texto do grupo de origem.** O código é um fato; o texto é de outra pessoa.
   A descrição é nossa.
3. **O clique sai com o seu ID.** O botão "ir para o Mercado Livre" usa a sua vitrine ou o link com
   `matt_word=475630078`, pelo `/ir` (medido). Cupom sem link seu não entra.
4. **Sem "testado" se não foi testado.** A página diz "visto em", não "verificado".

**Como fazer (depois do seu OK):**
- **4.1 wabot** (PR para `develop`): o feed público ganha os códigos do ML vistos nas últimas 24 h
  (código, regra visível como "R$ 20 off acima de R$ 150", hora em que foi visto, quantas vezes foi
  visto). Leitura apenas: não mexe em envio, sessão nem fila, e não aumenta RAM.
- **4.2 Cuponito**: a sincronização a cada hora grava em `coupons` (loja Mercado Livre, `expiry` =
  visto + 24 h) pela tabela `coupon_sources` que já existe (`scan-coupon-sources`). O Admin mostra e
  permite apagar.
- **4.3 Página** **[dado antes]**: "cupom mercado livre" e variações no Planejador e no Trends
  (volume e sazonalidade) antes de decidir título e H1. A página de loja do ML já existe: o primeiro
  passo é ela mostrar os códigos, sem página nova.
- **4.4 Botão do grupo nessa página**: "receba os cupons do ML no WhatsApp" leva ao grupo certo
  (`groupPageForStore`). É o lead quente que vira membro.

### Outras páginas de cupom

**4.5 Lojas com mais procura** **[dado antes]**: Planejador para "cupom [loja]" das 20 lojas com
mais cupons ativos. Prioridade = volume × cupons reais disponíveis. Loja sem cupom real não ganha
reforço (conteúdo fino).

**4.6 Bloco de cupom no topo** (Claude): na página de loja, o 1º cupom ativo aparece no HTML do
servidor, com código, regra, data e botão, antes de qualquer texto. É o que quem busca "cupom X" quer
ver em 3 segundos, e é o trecho que a IA copia.

---

## Fase 5. E-E-A-T e confiança, janeiro

**5.1 Quem está por trás** (Flávia: CNPJ ou MEI): a página "Quem somos" com nome, CNPJ, cidade e
contato. É o que o Google (e o Procon) procuram num site de cupom.

**5.2 Autora** (Flávia: foto e minibio): caixa de autora nos posts e nas páginas de grupo:
"Flávia Vale, cuida dos grupos do Cuponito desde [ano]". Sem promessa de economia.

**5.3 "Como funcionam os grupos e os cupons"** (Claude escreve, Flávia aprova): uma página de método
com quem posta, de onde vêm as ofertas, o que é link de afiliado, como sair do grupo e como denunciar.
Todas as páginas de grupo linkam para ela. É a página que responde "é confiável?", pergunta que
aparece em todas as rodadas.

**5.4 Sem `aggregateRating`** (regra do projeto): a nota fica no Perfil da Empresa no Google, não
no JSON-LD.

---

## Fase 6. Conversão (clique → grupo → compra), contínuo

**6.1 Botão do grupo no topo** (feito em 09/12) e medir pelo `/entrar` (já mede).

**6.2 Convite e boas-vindas** (Flávia, 20 min): a 1ª mensagem que a pessoa vê no grupo diz o que
esperar ("5 ofertas por dia de celular, só os admins postam") e o link do site. Quem entra sabendo o
que vai receber sai menos.

**6.3 Primeiras 24 h no grupo** (Flávia, no wabot): a 1ª oferta depois da entrada é a melhor do dia.
É quando a pessoa decide se silencia o grupo.

**6.4 Oferta com preço na página** (Claude): as páginas `/ofertas/*` mostram as últimas ofertas com
preço e botão `/ir`. Quem não quer entrar no grupo compra direto e a comissão vem do mesmo jeito.
Conferir que todas mostram (depende do 2.5).

**6.5 Teste A/B só com volume** (regra): os testes da home foram encerrados em 09/12. Teste novo só
com tráfego para dar resultado em 2 semanas (a skill `ab-testing` calcula).

---

## Fase 7. Canais além da busca, fevereiro

**[dado antes]** Para cada canal: onde está o público de oferta e quanto custa por membro. Nada aqui
começa sem a Flávia escolher.

| Canal | Por quê | Custo |
|---|---|---|
| Canal do WhatsApp do Cuponito | segue sem ocupar vaga no grupo; risco menor de ban | 0 |
| Telegram | o wabot já envia para o Telegram (multicanal); reduz o risco de um canal só | 0 |
| Vídeos curtos (Reels, TikTok, Shorts) | o wabot já tem o roteiro de vídeos; oferta do dia em 15 s | tempo |
| Pinterest | decoração e presentes são buscados lá **[dado antes]** | 0 |
| "Convide uma amiga" no grupo | o membro que chega por indicação compra mais (hipótese: medir) | 0 |

---

## Fase 8. Técnico (entrega para robôs), contínuo

**8.1** `npm run seo:entrega` e `npm run seo:robos` a cada deploy (o workflow "Checks" pode rodar o
primeiro contra a prévia da Vercel; o segundo só contra produção).

**8.2 IndexNow** em toda mudança de página de grupo, cupom e loja, não só de post (o
`api/indexnow.ts` existe; conferir quais tipos de página avisam).

**8.3 `llms.txt`** (existe): incluir as páginas de grupo citadas (celular, tênis, pet) e a página de
método (5.3).

**8.4 Velocidade**: PageSpeed das 5 páginas mais visitadas (depois do 0.1). Corrigir só o que
estiver vermelho no dado de campo (CrUX).

**8.5 Links internos**: cada página de grupo linkada de pelo menos 3 páginas (regra do projeto).
Script que lista as que têm menos de 3 (Claude, 1 h).

---

## Fase 9. Rotina, para não regredir

| Quando | O quê | Quem |
|---|---|---|
| Todo dia | sync de cupons, desligar vencidos, aviso se parar | automático |
| Toda semana | Captação do grupo + Vendas por grupo (print) | Flávia |
| A cada 15 dias | rodada de IA + comparação com a anterior | automático + Claude |
| Todo mês | Search Console + Bing + auditoria de tags (`scripts/sql/`) | Flávia + Claude |
| Toda data sazonal | Planejador e Trends 6 semanas antes (janeiro: volta às aulas, liquidação) | Flávia |

---

## Ordem de execução (o que fazer primeiro)

1. **Hoje:** 1.1 merge e migrations · 1.2 Natal no Bing.
2. **Esta semana:** 1.3 comissão · 0.2 e 0.3 dados · 3.1 diretórios (eu mando a planilha).
3. **Até 20/12:** 1.4, 1.5 e 1.6 (Claude) · 2.1 auditoria das páginas de grupo · 0.5 rodada automática.
4. **Janeiro:** 4.1 a 4.4 cupons do ML (wabot + Cuponito) · 5.1 a 5.3 E-E-A-T · 3.2 LinkedIn.
5. **Fevereiro:** Fase 7, com o dado de cada canal.

### O que preciso da Flávia para começar

1. OK para o PR da branch e o merge.
2. Bing: Inspeção de URL das 2 páginas de Natal.
3. Exportações do 0.2 e prints do 0.3.
4. OK para a rodada automática a cada 15 dias (US$ 0,16 por mês).
5. OK para os cupons do ML (Fase 4): PR no wabot para `develop` e sync no Cuponito.
6. Planejador: "cupom mercado livre", "cupom [top 20 lojas]", "grupo de promoção de [nicho] whatsapp".
7. CNPJ ou MEI, foto e minibio (Fase 5).
