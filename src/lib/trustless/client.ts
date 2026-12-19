"use client";
// Cliente mínimo para la API REST de Trustless Work (testnet). Las llamadas pasan por /api/tw
// para que la API key se quede en el servidor.
import type {
  InitializeMultiReleaseEscrowPayload,
  FundEscrowPayload,
  ChangeMilestoneStatusPayload,
  ApproveMilestonePayload,
  MultiReleaseReleaseFundsPayload,
} from "@trustless-work/escrow/types";

type Unsigned = { status: string; unsignedTransaction?: string; message?: string };

async function call<T>(path: string, body: unknown, method = "POST"): Promise<T> {
  const res = await fetch(`/api/tw/${path}`, {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(json?.message || json?.error || `Trustless Work respondió ${res.status}`);
  return json as T;
}

const T = "multi-release";
export const tw = {
  deploy: (p: InitializeMultiReleaseEscrowPayload) => call<Unsigned>(`deployer/${T}`, p),
  fund: (p: FundEscrowPayload) => call<Unsigned>(`escrow/${T}/fund-escrow`, p),
  changeStatus: (p: ChangeMilestoneStatusPayload) => call<Unsigned>(`escrow/${T}/change-milestone-status`, p),
  approve: (p: ApproveMilestonePayload) => call<Unsigned>(`escrow/${T}/approve-milestone`, p),
  release: (p: MultiReleaseReleaseFundsPayload) => call<Unsigned>(`escrow/${T}/release-milestone-funds`, p),
  send: (signedXdr: string) =>
    call<{ status: string; message?: string; contractId?: string; escrow?: unknown }>(`helper/send-transaction`, { signedXdr }),
};

export async function twEnabled(): Promise<boolean> {
  try {
    const r = await fetch("/api/status");
    return ((await r.json()) as { trustless: boolean }).trustless;
  } catch {
    return false;
  }
}
