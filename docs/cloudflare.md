# Cuponito na Cloudflare

O site roda num Worker com arquivos estáticos (`wrangler.jsonc`). `worker/index.ts` faz o que a Vercel fazia:
rotas do `middleware.ts`, funções de `api/`, redirecionamentos, cabeçalhos, cache e o cron diário.

## Primeira publicação

1. **Plano:** Workers Paid (US$ 5/mês). O grátis não serve: limita a 10 ms de CPU por visita (a home gasta
   cerca de 146 ms para montar) e a 50 chamadas externas (a sincronização passa disso).
2. **Domínio:** em *Add a domain*, adicionar `cuponito.com.br` (zona no plano Free). Antes de trocar os
   servidores DNS no registrador, conferir que todos os registros atuais foram copiados (MX e TXT de e-mail e
   verificações do Google/Bing). Só então trocar os nameservers.
3. **Robôs de IA:** não bloquear. Deixar desligados *Block AI bots*, o `robots.txt` gerenciado e o
   *Bot Fight Mode*. Ligados, tiram o site das respostas de IA.
4. **Projeto:** *Workers & Pages → Create → Import a repository* → `flavia-vale/cuponitov2`.
   Nome `cuponito` (igual ao `wrangler.jsonc`), build `npm run build`, deploy `npx wrangler deploy`,
   branch de produção `main`.
5. **Segredos** (*Settings → Variables and Secrets*, tipo *Secret*):
   | Nome | Para quê |
   |---|---|
   | `SYNC_SECRET` | o mesmo valor do segredo no Supabase. Sem ele, as sincronizações ficam abertas |
   | `SUPABASE_SERVICE_ROLE_KEY` | `/api/sync-rakuten` |
   | `RAKUTEN_TOKEN`, `CRON_SECRET`, `INDEXNOW_KEY` | opcionais |
6. **Endereços:** no Worker, *Settings → Domains & Routes → Add → Custom domain*: `www.cuponito.com.br` e
   `cuponito.com.br`. Se a Cloudflare reclamar de registro existente, apagar o registro `A`/`CNAME` antigo que
   apontava para a Vercel.
7. **Supabase:** o segredo `VERCEL_SYNC_URL` (o nome ficou) deve ser `https://www.cuponito.com.br`.
8. **Visitas:** ligar *Web Analytics* para o domínio (substitui o Vercel Analytics).

## Conferir depois de publicar

- `npm run seo:entrega` e `npm run seo:robos`
- Um clique em "Entrar no grupo" e um em "Ver oferta", conferindo se aparecem no painel
- Sincronizar a Lomadee pelo painel: a API só aceita IP do Brasil e isso **não dá para testar antes**
- Manter o projeto da Vercel até tudo passar

## No computador

`npm run preview:cloudflare` (build + Worker local). `npm run deploy` publica sem o GitHub.

## Cache

Páginas e listas ficam 5 minutos no data center (`worker/cache.ts`) e, vencidas, saem enquanto são refeitas.
Publicar uma versão nova troca a chave, então não é preciso limpar. Cabeçalho `X-Pagina-Cache`: HIT, STALE, MISS.
O cache não funciona no endereço `*.workers.dev`, só no domínio.
