"use client";
import { useSyncExternalStore } from "react";
import { requestAccess, signTransaction, isConnected } from "@stellar/freighter-api";
import { TransactionBuilder } from "@stellar/stellar-sdk";
import { STELLAR } from "./config";

// Varial (antes Freighter) expone la misma API de extensión que usa @stellar/freighter-api.
const KEY = "tambo-wallet";
const listeners = new Set<() => void>();
let address: string | null = null;

/** Wallet que firma desde la app, sin extensión (Pollar). Si hay una activa, tiene prioridad. */
export type Signer = { address: string; sign: (xdr: string) => Promise<string>; logout: () => void };
let signer: Signer | null = null;
let pollarLogin: (() => void) | null = null;

const read = () => {
  if (signer) return signer.address;
  if (address === null && typeof window !== "undefined") address = localStorage.getItem(KEY) || "";
  return address || "";
};
const emit = () => listeners.forEach((l) => l());

const subscribe = (cb: () => void) => {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
};

export const useWallet = () => useSyncExternalStore(subscribe, read, () => "");

/** Abre el ingreso con correo o Google, o null si Pollar no está configurado. */
export const usePollarLogin = () => useSyncExternalStore(subscribe, () => pollarLogin, () => null);

export function setSigner(next: Signer | null) {
  signer = next;
  emit();
}

export function setPollarLogin(open: (() => void) | null) {
  pollarLogin = open;
  emit();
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
  signer?.logout();
  signer = null;
  address = "";
  localStorage.removeItem(KEY);
  emit();
}

export const currentAddress = read;

/** Firma un XDR con la wallet y devuelve el XDR firmado y el hash de la transacción. */
export async function signXdr(xdr: string): Promise<{ signed: string; hash: string }> {
  const signed = signer ? await signer.sign(xdr) : await signWithExtension(xdr);
  const tx = TransactionBuilder.fromXDR(signed, STELLAR.passphrase);
  return { signed, hash: Buffer.from(tx.hash()).toString("hex") };
}

async function signWithExtension(xdr: string) {
  const res = await signTransaction(xdr, { networkPassphrase: STELLAR.passphrase, address: read() || undefined });
  if (res.error) throw new Error(String(res.error.message || res.error));
  return res.signedTxXdr;
}
