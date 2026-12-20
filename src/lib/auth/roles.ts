import { rpc, scValToNative, xdr } from "@stellar/stellar-sdk";
import { STELLAR } from "@/lib/stellar/config";
import { REGISTRO_ORGANIZACIONES } from "@/config/organizaciones";

export type RolSesion = "donante" | "organizacion" | "fundacion";
export type Sesion = { a: string; r: RolSesion; o?: string };

export const COOKIE_SESION = "tambo_sesion";
export const DURACION_SESION = 8 * 60 * 60; // 8 horas

const lista = (v?: string) => (v ?? "").split(",").map((s) => s.trim()).filter(Boolean);

let adminCache: { valor: string | null; hasta: number } | null = null;

/** La fundación es la administradora del contrato del Sello Renova, leída de la propia cadena. */
export async function adminDelSello(): Promise<string | null> {
  if (adminCache && adminCache.hasta > Date.now()) return adminCache.valor;
  let valor: string | null = null;
  try {
    const entry = await new rpc.Server(STELLAR.rpc).getContractData(STELLAR.selloContract, xdr.ScVal.scvLedgerKeyContractInstance());
    const inst = entry.val.type === "contractData" ? entry.val.contractData.val : null;
    if (inst?.type === "scvContractInstance") {
      for (const { key, val } of inst.instance.storage ?? []) {
        const nombre: unknown = scValToNative(key);
        if (Array.isArray(nombre) && nombre[0] === "Admin") valor = String(scValToNative(val));
      }
    }
  } catch {
    // Sin red no se puede confirmar: nadie entra como fundación por esta vía.
  }
  adminCache = { valor, hasta: Date.now() + 5 * 60 * 1000 };
  return valor;
}

/** Wallets registradas de organizaciones: el registro del repo más TAMBO_ORG_WALLETS ("slug:G...,slug:G..."). */
export function organizacionDe(address: string): string | null {
  for (const [slug, wallets] of Object.entries(REGISTRO_ORGANIZACIONES)) if (wallets.includes(address)) return slug;
  for (const par of lista(process.env.TAMBO_ORG_WALLETS)) {
    const [slug, wallet] = par.split(":");
    if (wallet === address && slug) return slug;
  }
  return null;
}

/** El rol lo decide el servidor, nunca el navegador. */
export async function rolDe(address: string): Promise<Sesion> {
  const extras = lista(process.env.TAMBO_FOUNDATION_ADDRESSES);
  if (extras.includes(address) || (await adminDelSello()) === address) return { a: address, r: "fundacion" };
  const org = organizacionDe(address);
  if (org) return { a: address, r: "organizacion", o: org };
  return { a: address, r: "donante" };
}

/** Qué rol pide cada zona privada. */
export function rolRequerido(path: string): RolSesion | null {
  if (path === "/fundacion" || path.startsWith("/fundacion/")) return "fundacion";
  if (path === "/organizacion" || path.startsWith("/organizacion/")) return "organizacion";
  return null;
}
