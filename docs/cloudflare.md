# Cuponito na Cloudflare (plano grátis)

As páginas são arquivos prontos. O GitHub (`.github/workflows/publicar-site.yml`) monta tudo a cada hora
(`scripts/gerar-paginas.ts`) e publica. O Worker (`worker/index.ts`) só atende `/ir`, `/entrar`, `/api/*`, a lista
`/achadinhos-hoje.json`, endereços antigos e endereço sem arquivo.

## Primeira publicação

1. **Domínio:** criar a conta, em *Add a domain* adicionar `cuponito.com.br` (plano Free). Antes de trocar os
   nameservers no registrador, conferir que todos os registros atuais foram copiados (MX e TXT de e-mail e
   verificações do Google/Bing).
2. **Robôs de IA:** não bloquear. Deixar desligados *Block AI bots*, o `robots.txt` gerenciado e o
   *Bot Fight Mode*. Ligados, tiram o site das respostas de IA.
3. **Chave para o GitHub:** *My Profile → API Tokens → Create Token*, modelo *Edit Cloudflare Workers*.
   No GitHub, *Settings → Secrets and variables → Actions*: `CLOUDFLARE_API_TOKEN` e `CLOUDFLARE_ACCOUNT_ID`.
4. **Publicar:** juntar o código no `main`, ou *Actions → Publicar o site → Run workflow*.
5. **Endereços:** no Worker `cuponito`, *Settings → Domains & Routes → Custom domain*: `www.cuponito.com.br` e
   `cuponito.com.br`. Se reclamar de registro existente, apagar o `A`/`CNAME` antigo da Vercel.
6. **Um endereço só:** em *Rules → Redirect Rules*, usar o modelo *Redirect from root to WWW*, e ligar
   *SSL/TLS → Edge Certificates → Always Use HTTPS*.
7. **Segredos do Worker** (só para a Rakuten): `SYNC_SECRET` e `SUPABASE_SERVICE_ROLE_KEY`.
8. **Visitas:** ligar *Web Analytics* (substitui o Vercel Analytics).

## Lomadee

Passou para a função `sync-lomadee` do Supabase, que se repassa para São Paulo. É publicada sozinha quando o
código entra no `main`. Usa o segredo `LOMADEE_APP_TOKEN` do Supabase; `VERCEL_SYNC_URL` pode ser apagado.

## No dia a dia

- Cupom, post, loja ou oferta nova entra na próxima geração (até ~1 hora). Para não esperar:
  *Actions → Publicar o site → Run workflow*. **Depois de publicar um post, rode**: até lá o endereço dele responde 404
  para o Google e o Bing.
- O agendamento do GitHub pode atrasar, e é desligado após 60 dias sem nenhum commit no repositório.
- Se uma leitura do banco falhar, a publicação para e o site segue com a versão anterior.

## Conferir depois de publicar

`npm run seo:entrega`, `npm run seo:robos`, um clique em "Entrar no grupo" e um em "Ver oferta" (aparecem no
painel), e sincronizar a Lomadee pelo painel: **não foi possível testar antes**.

## No computador

`npm run preview:cloudflare` (build + geração + Worker local).

## Limites do plano grátis

100 mil pedidos ao Worker por dia (arquivos prontos não contam), 10 ms de CPU por pedido, 20 mil arquivos.
