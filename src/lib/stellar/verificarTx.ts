import { STELLAR } from "./config";

export type TxEnRed =
  | { estado: "confirmada"; fecha: string; ledger: number; cuenta: string }
  | { estado: "fallida"; fecha: string; ledger: number; cuenta: string }
  | { estado: "no-encontrada" }
  | { estado: "sin-conexion" };

/** Consulta a Horizon si una transacción existe en Stellar Testnet. Cualquiera puede repetir esta consulta. */
export async function verificarTx(hash: string, f: typeof fetch = fetch): Promise<TxEnRed> {
  if (!/^[0-9a-f]{64}$/i.test(hash)) return { estado: "no-encontrada" };
  try {
    const r = await f(`${STELLAR.horizon}/transactions/${hash.toLowerCase()}`, { cache: "no-store" });
    if (r.status === 404) return { estado: "no-encontrada" };
    if (!r.ok) return { estado: "sin-conexion" };
    const t = (await r.json()) as { successful: boolean; created_at: string; ledger: number; source_account: string };
    return { estado: t.successful ? "confirmada" : "fallida", fecha: t.created_at, ledger: t.ledger, cuenta: t.source_account };
  } catch {
    return { estado: "sin-conexion" };
  }
}
