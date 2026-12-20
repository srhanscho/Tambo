"use client";
import { useEffect, useSyncExternalStore } from "react";
import { currentAddress, disconnectWallet, signXdr } from "@/lib/stellar/wallet";
import type { Role } from "@/lib/role";

export type SesionCliente = { address: string | null; role: Role | null; org: string | null };

const ANONIMA: SesionCliente = { address: null, role: null, org: null };
let sesion: SesionCliente | null = null; // null = todavía no se ha consultado
let pedida = false;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

export async function refrescarSesion(): Promise<SesionCliente> {
  try {
    const r = await fetch("/api/auth/session", { cache: "no-store" });
    sesion = r.ok ? ((await r.json()) as SesionCliente) : ANONIMA;
  } catch {
    sesion = ANONIMA;
  }
  emit();
  return sesion;
}

/** Sesión que valida el servidor. Devuelve null mientras se consulta. */
export function useSesion(): SesionCliente | null {
  const s = useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => sesion,
    () => null,
  );
  useEffect(() => {
    if (!pedida) {
      pedida = true;
      void refrescarSesion();
    }
  }, []);
  return s;
}

async function postJSON<T>(url: string, body: unknown): Promise<T> {
  const r = await fetch(url, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
  const data = (await r.json().catch(() => ({}))) as T & { error?: string };
  if (!r.ok) throw new Error(data.error || "No pudimos verificar tu wallet.");
  return data;
}

/** La wallet conectada firma un desafío del servidor (no se envía a la red) y el servidor asigna el rol. */
export async function entrarConWallet(): Promise<SesionCliente> {
  const address = currentAddress();
  if (!address) throw new Error("Primero conecta tu wallet o entra con tu correo.");
  const { xdr, ticket } = await postJSON<{ xdr: string; ticket: string }>("/api/auth/challenge", { address });
  const { signed } = await signXdr(xdr);
  sesion = await postJSON<SesionCliente>("/api/auth/verify", { signedXdr: signed, ticket });
  emit();
  return sesion;
}

export async function salir() {
  await fetch("/api/auth/logout", { method: "POST" }).catch(() => {});
  disconnectWallet();
  sesion = ANONIMA;
  emit();
}
