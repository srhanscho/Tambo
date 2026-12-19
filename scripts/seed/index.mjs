#!/usr/bin/env node
// Seed de cuentas de testnet para el demo de Tambó.
// Crea 3 cuentas (fundación, organización, donante), las fondea con
// Friendbot e imprime SOLO las llaves públicas. Las llaves secretas se
// guardan en .env.seed (gitignored): nunca se suben al repositorio.
// Uso: node scripts/seed/index.mjs
import { writeFileSync, existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  Asset,
  BASE_FEE,
  Horizon,
  Keypair,
  Networks,
  Operation,
  TransactionBuilder,
} from "@stellar/stellar-sdk";

const FRIENDBOT = "https://friendbot.stellar.org";
const HORIZON = "https://horizon-testnet.stellar.org";
// Emisor USDC de testnet definido en .env.example (solo trustline, sin saldo).
const USDC_ISSUER =
  process.env.NEXT_PUBLIC_USDC_ISSUER ||
  "GBBD47IF6LWK7P7MDEVSCWR7DPUWV3NY3DTQEVFL4NAT4AQH3ZLLFLA5";
const ROLES = ["foundacion", "organizacion", "donante"];
const horizon = new Horizon.Server(HORIZON);

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const seedPath = join(root, ".env.seed");

function loadExisting() {
  if (!existsSync(seedPath)) return {};
  return Object.fromEntries(
    readFileSync(seedPath, "utf8")
      .split("\n")
      .filter((l) => l.includes("="))
      .map((l) => [l.slice(0, l.indexOf("=")), l.slice(l.indexOf("=") + 1)]),
  );
}

async function fund(publicKey) {
  try {
    await horizon.loadAccount(publicKey);
    return; // ya existía y está fondeada
  } catch {
    // aún no existe en testnet: la crea Friendbot
  }
  const res = await fetch(`${FRIENDBOT}?addr=${publicKey}`);
  if (!res.ok) {
    throw new Error(`Friendbot falló para ${publicKey}: ${res.status}`);
  }
}

// Abre la línea de confianza hacia el emisor USDC de testnet (sin saldo:
// emitir requiere la clave del emisor; aquí solo queda la trustline).
async function addUsdcTrustline(kp) {
  const account = await horizon.loadAccount(kp.publicKey());
  const usdc = new Asset("USDC", USDC_ISSUER);
  const tx = new TransactionBuilder(account, {
    fee: BASE_FEE,
    networkPassphrase: Networks.TESTNET,
  })
    .addOperation(Operation.changeTrust({ asset: usdc, limit: "10000" }))
    .setTimeout(60)
    .build();
  tx.sign(kp);
  await horizon.submitTransaction(tx);
}

async function main() {
  const existing = loadExisting();
  const lines = [];
  console.log("== Tambó · seed de cuentas testnet (sin datos personales) ==");

  for (const rol of ROLES) {
    const secretKey = existing[`SEED_${rol.toUpperCase()}_SECRET`];
    const kp = secretKey
      ? Keypair.fromSecret(secretKey)
      : Keypair.random();
    await fund(kp.publicKey());
    await addUsdcTrustline(kp);
    lines.push(`SEED_${rol.toUpperCase()}_SECRET=${kp.secret()}`);
    lines.push(`SEED_${rol.toUpperCase()}_PUBLIC=${kp.publicKey()}`);
    console.log(
      `${rol.padEnd(12)} ${kp.publicKey()}  (Friendbot + trustline USDC)`,
    );
  }

  writeFileSync(seedPath, lines.join("\n") + "\n", { flag: "w" });
  console.log(`\nLlaves secretas guardadas en .env.seed (gitignored).`);
  console.log("Nada de esto contiene datos personales reales.");
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
