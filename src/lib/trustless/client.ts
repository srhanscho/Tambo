"use client";
// Cliente mínimo para la API REST de Trustless Work (testnet). Las llamadas pasan por /api/tw
// para que la API key se quede en el servidor.
import type {
  InitializeMultiReleaseEscrowPayload,
  FundEscrowPayload,
  ChangeMilestoneStatusPayload,
  ApproveMilestonePayload,
  MultiReleaseReleaseFundsPayload,
  GetEscrowsFromIndexerResponse,
} from "@trustless-work/escrow/types";

type Unsigned = { status: string; unsignedTransaction?: string; message?: string };
type ApiError = { status?: string; message?: string; error?: string };
type QueryValue = string | string[] | boolean | undefined;

const ORGANIZACION = "La cuenta de la organización";
const FUNDACION = "La cuenta de la fundación";
const ROLES: Record<string, string> = {
  serviceProvider: ORGANIZACION,
  receiver: ORGANIZACION,
  approver: FUNDACION,
  platformAddress: FUNDACION,
  releaseSigner: FUNDACION,
  disputeResolver: FUNDACION,
};

// Traduce las respuestas de error a mensajes claros para la interfaz.
function errorMessage(status: number, json: ApiError): string {
  if (status === 503 && (json.error ?? "").includes("TRUSTLESS_WORK_API_KEY")) {
    return "Falta la API key de Trustless Work en el servidor.";
  }
  const sinUsdc = /wallet for role '(\w+)' does not have the required asset/i.exec(json.message ?? "");
  if (sinUsdc) {
    const quien = ROLES[sinUsdc[1]] ?? "Una de las cuentas";
    return `${quien} todavía no acepta USDC de prueba. Agrega el USDC (trustline) en esa wallet e inténtalo de nuevo.`;
  }
  if (/insufficient funds to fund/i.test(json.message ?? "")) {
    return "Tu wallet no tiene suficiente USDC de prueba para este aporte. Pídelo en faucet.circle.com (Stellar Testnet).";
  }
  if (status === 503) return "Trustless Work no está disponible en este momento. Inténtalo de nuevo.";
  if (status >= 500) return json.message || "Trustless Work tuvo un error. Inténtalo de nuevo en un momento.";
  if (status === 404) return "No encontramos el contrato en Trustless Work.";
  return json.message || json.error || `Trustless Work respondió ${status}`;
}

async function request<T>(url: string, init: RequestInit): Promise<T> {
  let res: Response;
  try {
    res = await fetch(url, init);
  } catch {
    throw new Error("No pudimos conectar con Trustless Work. Revisa tu conexión e inténtalo de nuevo.");
  }
  const json = (await res.json().catch(() => ({}))) as ApiError & T;
  if (!res.ok) throw new Error(errorMessage(res.status, json));
  return json as T;
}

async function call<T>(path: string, body: unknown, method = "POST"): Promise<T> {
  const init: RequestInit = { method };
  // fetch rechaza un body en GET: solo lo enviamos en las llamadas que lo necesitan.
  if (method !== "GET") {
    init.headers = { "Content-Type": "application/json" };
    init.body = JSON.stringify(body);
  }
  return request<T>(`/api/tw/${path}`, init);
}

// Serializa los parámetros como lo hace axios en la librería de Trustless Work:
// los arreglos viajan como `contractIds[]=...`.
function query(params: Record<string, QueryValue>): string {
  const qs = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined) continue;
    if (Array.isArray(value)) {
      for (const item of value) qs.append(`${key}[]`, item);
    } else {
      qs.append(key, String(value));
    }
  }
  const serialized = qs.toString();
  return serialized ? `?${serialized}` : "";
}

async function get<T>(path: string, params: Record<string, QueryValue>): Promise<T> {
  return request<T>(`/api/tw/${path}${query(params)}`, { method: "GET" });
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
  getEscrowByContractIds: (contractId: string) =>
    get<GetEscrowsFromIndexerResponse[]>("helper/get-escrow-by-contract-ids", {
      contractIds: [contractId],
      validateOnChain: true,
    }),
};

export async function twEnabled(): Promise<boolean> {
  // Si no sabemos si hay API key, es un error: asumir que no la hay simularía una acción real.
  const { trustless } = await request<{ trustless: boolean }>("/api/status", { method: "GET" });
  return trustless;
}
