#!/usr/bin/env node
// Seed de cuentas de testnet para el demo de Tambó.
// Crea 3 cuentas (fundación, organización, donante), las fondea con
// Friendbot e imprime SOLO las llaves públicas. Las llaves secretas se
// guardan en .env.seed (gitignored): nunca se suben al repositorio.
// Uso: node scripts/seed/index.mjs
import { writeFileSync, existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { Keypair } from "@stellar/stellar-sdk";

const FRIENDBOT = "https://friendbot.stellar.org";
const ROLES = ["foundacion", "organizacion", "donante"];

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
  const res = await fetch(`${FRIENDBOT}?addr=${publicKey}`);
  if (!res.ok) {
    throw new Error(`Friendbot falló para ${publicKey}: ${res.status}`);
  }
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
    lines.push(`SEED_${rol.toUpperCase()}_SECRET=${kp.secret()}`);
    lines.push(`SEED_${rol.toUpperCase()}_PUBLIC=${kp.publicKey()}`);
    console.log(`${rol.padEnd(12)} ${kp.publicKey()}  (fondeada con Friendbot)`);
  }

  writeFileSync(seedPath, lines.join("\n") + "\n", { flag: "w" });
  console.log(`\nLlaves secretas guardadas en .env.seed (gitignored).`);
  console.log("Nada de esto contiene datos personales reales.");
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
