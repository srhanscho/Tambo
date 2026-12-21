import { STELLAR } from "./config";

export type ReciboCheck =
  | { estado: "confirmado"; fecha: string; ledger: number; comision: string }
  | { estado: "fallido"; fecha: string; ledger: number }
  | { estado: "no-encontrado" }
  | { estado: "prueba" }
  | { estado: "sin-red"; detalle: string };

/** Formato de un hash de transacción de Stellar: 64 caracteres hexadecimales. */
export const esHashTx = (h: string) => /^[0-9a-f]{64}$/i.test(h);

/**
 * Comprueba en Horizon (testnet) que la transacción del recibo existe y salió bien.
 * No envía nada más que el hash, que ya es público.
 */
export async function verificarRecibo(hash: string, simulado = false): Promise<ReciboCheck> {
  if (simulado) return { estado: "prueba" };
  if (!esHashTx(hash)) return { estado: "no-encontrado" };
  try {
    const r = await fetch(`${STELLAR.horizon}/transactions/${hash.toLowerCase()}`, { cache: "no-store" });
    if (r.status === 404) return { estado: "no-encontrado" };
    if (!r.ok) return { estado: "sin-red", detalle: `Horizon respondió ${r.status}` };
    const tx = (await r.json()) as { successful: boolean; created_at: string; ledger: number; fee_charged: string };
    if (!tx.successful) return { estado: "fallido", fecha: tx.created_at, ledger: tx.ledger };
    return { estado: "confirmado", fecha: tx.created_at, ledger: tx.ledger, comision: tx.fee_charged };
  } catch (e) {
    return { estado: "sin-red", detalle: (e as Error).message };
  }
}

/** Monto del recibo en pesos: el que eligió la persona si quedó guardado; si no, con la tasa fija de la app. */
export function montosRecibo(don: { amountUsd: number; napaUsd: number; amountCop?: number; napaCop?: number; copPerUsd?: number }, tasaRespaldo: number) {
  const tasa = don.copPerUsd ?? tasaRespaldo;
  const aporteCop = don.amountCop ?? Math.round(don.amountUsd * tasa);
  const napaCop = don.napaCop ?? Math.round(don.napaUsd * tasa);
  return { tasa, aporteCop, napaCop, totalCop: aporteCop + napaCop, totalUsd: Math.round((don.amountUsd + don.napaUsd) * 100) / 100 };
}

/**
 * Saca el hash de una transacción de lo que pegue la persona: el hash solo,
 * el enlace del recibo, el de verificación o el de stellar.expert.
 */
export function hashDesdeTexto(texto: string): string | null {
  const h = texto.trim().match(/[0-9a-f]{64}/i)?.[0];
  return h && esHashTx(h) ? h.toLowerCase() : null;
}
