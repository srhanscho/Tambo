"use client";
import { Horizon, Operation, TransactionBuilder, BASE_FEE } from "@stellar/stellar-sdk";
import { STELLAR } from "./config";
import { signXdr } from "./wallet";
import { sha256Hex, fakeTxHash } from "../hash";
import type { Org, Sello } from "../types";
import { contratoActivo, emitirEnContrato, orgSymbol, revocarEnContrato, verificarEnContrato } from "./selloContract";

const horizon = () => new Horizon.Server(STELLAR.horizon);

/** Nombre de la entrada en la cuenta de la fundación (máx. 64 bytes). */
export const selloKey = (slug: string) => `renova:${slug}`.slice(0, 64);

/** Lo que va a la cadena es solo un hash de la organización y sus módulos: cero datos personales. */
export async function selloValue(org: Org, issuedAt: string) {
  return sha256Hex(`${org.slug}|${org.name}|${Object.keys(org.modules).join(",")}|${issuedAt}`);
}

/**
 * Emite el Sello Renova como una entrada manageData firmada por la cuenta de la fundación.
 * Cualquiera puede verificarlo consultando la cuenta en Horizon o en stellar.expert.
 */
export async function emitirSello(org: Org, issuer: string | null): Promise<Sello> {
  const issuedAt = new Date().toISOString();
  const dataKey = selloKey(org.slug);
  const dataValue = await selloValue(org, issuedAt);
  if (!issuer) {
    return { txHash: await fakeTxHash(dataKey), issuedAt, dataKey, dataValue, issuer: "", simulated: true };
  }
  // Con el contrato desplegado, el sello vive en Soroban: la fundación firma emitir(org_id).
  if (contratoActivo()) {
    const txHash = await emitirEnContrato(org.slug, issuer);
    return { txHash, issuedAt, dataKey: orgSymbol(org.slug), dataValue, issuer, simulated: false, contractId: STELLAR.selloContract };
  }
  const account = await horizon().loadAccount(issuer);
  const tx = new TransactionBuilder(account, { fee: BASE_FEE, networkPassphrase: STELLAR.passphrase })
    .addOperation(Operation.manageData({ name: dataKey, value: Buffer.from(dataValue, "hex") }))
    .setTimeout(180)
    .build();
  const { signed, hash } = await signXdr(tx.toXDR());
  await horizon().submitTransaction(TransactionBuilder.fromXDR(signed, STELLAR.passphrase));
  return { txHash: hash, issuedAt, dataKey, dataValue, issuer, simulated: false };
}

/** Revoca el sello borrando la entrada manageData de la cuenta de la fundación. */
export async function revocarSello(s: Sello): Promise<string> {
  if (s.simulated || !s.issuer) return fakeTxHash(`revoke${s.dataKey}`);
  if (s.contractId) return revocarEnContrato(s.dataKey, s.issuer);
  const account = await horizon().loadAccount(s.issuer);
  const tx = new TransactionBuilder(account, { fee: BASE_FEE, networkPassphrase: STELLAR.passphrase })
    .addOperation(Operation.manageData({ name: s.dataKey, value: null }))
    .setTimeout(180)
    .build();
  const { signed, hash } = await signXdr(tx.toXDR());
  await horizon().submitTransaction(TransactionBuilder.fromXDR(signed, STELLAR.passphrase));
  return hash;
}

export type SelloCheck = { ok: boolean; onChainValue?: string; reason?: string };

export async function verificarSello(s: Sello): Promise<SelloCheck> {
  if (s.simulated || !s.issuer) return { ok: false, reason: "Sello emitido en modo demo (sin firma en la cadena)." };
  if (s.contractId) return { ok: false, reason: "No pudimos consultar el contrato del Sello. Inténtalo de nuevo." };
  try {
    const res = await fetch(`${STELLAR.horizon}/accounts/${s.issuer}`);
    if (!res.ok) return { ok: false, reason: "No encontramos la cuenta de la fundación en testnet." };
    const acc = (await res.json()) as { data: Record<string, string> };
    const b64 = acc.data?.[s.dataKey];
    if (!b64) return { ok: false, reason: "La fundación no tiene esta entrada (o la revocó)." };
    const hex = Array.from(atob(b64), (c) => c.charCodeAt(0).toString(16).padStart(2, "0")).join("");
    return { ok: hex === s.dataValue, onChainValue: hex, reason: hex === s.dataValue ? undefined : "El valor en la cadena no coincide." };
  } catch (e) {
    return { ok: false, reason: (e as Error).message };
  }
}

/**
 * Verificación pública de una organización. Si hay contrato, pregunta a verificar(org_id) en Soroban,
 * que es la fuente de verdad aunque esta app no tenga el sello guardado. Si la red no responde,
 * cae a la entrada manageData o al modo demo.
 */
export async function verificarOrg(org: Org): Promise<SelloCheck & { via: "contrato" | "manageData" | "demo" }> {
  if (contratoActivo()) {
    try {
      const vigente = await verificarEnContrato(org.slug);
      if (vigente) return { ok: true, via: "contrato" };
      return {
        ok: false,
        via: "contrato",
        reason: org.sello?.simulated
          ? "El contrato no lo tiene vigente: el sello de este demo es simulado."
          : "El contrato dice que esta organización no tiene sello vigente (nunca se emitió o fue revocado).",
      };
    } catch (e) {
      if (!org.sello) return { ok: false, via: "contrato", reason: (e as Error).message };
    }
  }
  if (!org.sello) return { ok: false, via: "demo", reason: "Todavía no tiene sello." };
  const r = await verificarSello(org.sello);
  return { ...r, via: org.sello.simulated ? "demo" : "manageData" };
}
