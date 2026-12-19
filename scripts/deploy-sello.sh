#!/usr/bin/env bash
# Compila y despliega el contrato Sello Renova en Stellar testnet.
# Uso: bash scripts/deploy-sello.sh
# Requiere: stellar CLI (https://developers.stellar.org/docs/tools/cli)
set -euo pipefail

cd "$(dirname "$0")/../contracts/sello-renova"

echo "==> Compilando contrato (stellar contract build)"
stellar contract build

IDENTITY="${STELLAR_IDENTITY:-tambo-fundacion}"
NETWORK="testnet"

if ! stellar keys address "$IDENTITY" >/dev/null 2>&1; then
  echo "==> Generando identidad $IDENTITY"
  stellar keys generate "$IDENTITY" --network "$NETWORK"
fi

echo "==> Fondeando identidad con Friendbot"
stellar keys fund "$IDENTITY" --network "$NETWORK"

ADMIN=$(stellar keys address "$IDENTITY")
echo "==> Admin (fundación): $ADMIN"

echo "==> Desplegando contrato"
WASM="target/wasm32v1-none/release/sello_renova.wasm"
CONTRACT_ID=$(stellar contract deploy \
  --source-account "$IDENTITY" \
  --network "$NETWORK" \
  --alias sello-renova \
  --wasm "$WASM")
echo "==> Contract ID: $CONTRACT_ID"

echo "==> Inicializando con la fundación como administradora"
stellar contract invoke \
  --id "$CONTRACT_ID" \
  --source-account "$IDENTITY" \
  --network "$NETWORK" \
  -- initialize \
  --admin "$ADMIN"

echo ""
echo "Contract ID: $CONTRACT_ID"
echo "Agrega en .env.example: NEXT_PUBLIC_SELLO_CONTRACT_ID=$CONTRACT_ID"
