"use client";
import { useSyncExternalStore } from "react";
import { requestAccess, signTransaction, isConnected } from "@stellar/freighter-api";
import { TransactionBuilder } from "@stellar/stellar-sdk";
import { STELLAR } from "./config";

// Varial (antes Freighter) expone la misma API de extensión que usa @stellar/freighter-api.
const KEY = "tambo-wallet";
const listeners = new Set<() => void>();
let address: string | null = null;

const read = () => {
  if (address === null && typeof window !== "undefined") address = localStorage.getItem(KEY) || "";
  return address || "";
};
const emit = () => listeners.forEach((l) => l());

export function useWallet() {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    read,
    () => "",
  );
}

export async function connectWallet(): Promise<string> {
  const conn = await isConnected();
  if (!conn.isConnected) throw new Error("No encontramos la wallet. Instala Varial (antes Freighter) y ponla en Testnet.");
  const res = await requestAccess();
  if (res.error) throw new Error(String(res.error.message || res.error));
  address = res.address;
  localStorage.setItem(KEY, address);
  emit();
  return address;
}

export function disconnectWallet() {
  address = "";
  localStorage.removeItem(KEY);
  emit();
}

export const currentAddress = read;

/** Firma un XDR con la wallet y devuelve el XDR firmado y el hash de la transacción. */
export async function signXdr(xdr: string): Promise<{ signed: string; hash: string }> {
  const res = await signTransaction(xdr, { networkPassphrase: STELLAR.passphrase, address: read() || undefined });
  if (res.error) throw new Error(String(res.error.message || res.error));
  const tx = TransactionBuilder.fromXDR(res.signedTxXdr, STELLAR.passphrase);
  return { signed: res.signedTxXdr, hash: Buffer.from(tx.hash()).toString("hex") };
}
