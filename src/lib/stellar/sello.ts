"use client";
import { Horizon, Operation, TransactionBuilder, BASE_FEE } from "@stellar/stellar-sdk";
import { STELLAR } from "./config";
import { signXdr } from "./wallet";
import { sha256Hex, fakeTxHash } from "../hash";
import type { Org, Sello } from "../types";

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
