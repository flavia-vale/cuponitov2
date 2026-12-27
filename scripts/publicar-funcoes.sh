#!/usr/bin/env bash
# Publica Edge Functions do Supabase: bash scripts/publicar-funcoes.sh sync-awin sync-rakuten
# Usado por .github/workflows/deploy-supabase-functions.yml. Tenta cada função até 3 vezes e não para
# na primeira que falhar: as outras são publicadas e o script termina com erro listando as que faltaram.
set -uo pipefail

: "${SUPABASE_PROJECT_REF:?falta SUPABASE_PROJECT_REF}"
tentativas=3
espera="${ESPERA_ENTRE_TENTATIVAS:-15}"
faltaram=()

for fn in "$@"; do
  if [[ ! "$fn" =~ ^[a-z0-9][a-z0-9-]*$ ]]; then
    echo "::error::Nome de função inválido: $fn"
    faltaram+=("$fn")
    continue
  fi
  if [ ! -f "supabase/functions/$fn/index.ts" ]; then
    # Pasta apagada no commit (ou sem index.ts): não há o que publicar. Nunca apagamos do Supabase sozinhos.
    echo "::warning::$fn não tem index.ts no repositório; pulei."
    continue
  fi
  publicou=nao
  for ((n = 1; n <= tentativas; n++)); do
    echo "Publicando $fn (tentativa $n de $tentativas)"
    # --yes: sem ele a ferramenta pede uma confirmação que o GitHub não consegue dar (falhas de 11/12 e 26/12/2026).
    if supabase functions deploy "$fn" --remote="$SUPABASE_PROJECT_REF" --use-api --yes; then
      publicou=sim
      break
    fi
    [ "$n" -lt "$tentativas" ] && sleep "$espera"
  done
  [ "$publicou" = sim ] || faltaram+=("$fn")
done

if [ "${#faltaram[@]}" -gt 0 ]; then
  echo "::error::Não publicadas: ${faltaram[*]}"
  exit 1
fi
echo "Todas publicadas."
