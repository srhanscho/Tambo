"use client";
import { Account, BASE_FEE, Contract, Keypair, TransactionBuilder, nativeToScVal, rpc, scValToNative, xdr } from "@stellar/stellar-sdk";
import { STELLAR } from "./config";
import { signXdr } from "./wallet";
import { shortHash } from "../format";

// Cliente del contrato Sello Renova (contracts/sello-renova, en Soroban).
// Funciones: emitir(org_id), revocar(org_id) y verificar(org_id) -> bool.
// El org_id es un Symbol hecho con el slug de la organización: nunca datos personales.

export const contratoActivo = () => !!STELLAR.selloContract;

/** Los Symbol de Soroban solo aceptan [a-zA-Z0-9_] y hasta 32 caracteres. */
export const orgSymbol = (slug: string) => slug.replace(/[^a-zA-Z0-9_]/g, "_").slice(0, 32);

const server = () => new rpc.Server(STELLAR.rpc);
const call = (fn: string, slug: string) => new Contract(STELLAR.selloContract).call(fn, nativeToScVal(orgSymbol(slug), { type: "symbol" }));

/** Lectura sin firma: se simula la llamada a verificar() con una cuenta cualquiera. */
export async function verificarEnContrato(slug: string): Promise<boolean> {
  const source = new Account(Keypair.random().publicKey(), "0");
  const tx = new TransactionBuilder(source, { fee: BASE_FEE, networkPassphrase: STELLAR.passphrase })
    .addOperation(call("verificar", slug))
    .setTimeout(30)
    .build();
  const sim = await server().simulateTransaction(tx);
  if (rpc.Api.isSimulationError(sim)) throw new Error(`El contrato no respondió: ${sim.error}`);
  return Boolean(sim.result && scValToNative(sim.result.retval));
}

/** Cuenta administradora (la fundación), leída del propio contrato. */
export async function adminDelContrato(): Promise<string | null> {
  const entry = await server().getContractData(STELLAR.selloContract, xdr.ScVal.scvLedgerKeyContractInstance());
  if (entry.val.type !== "contractData") return null;
  const instancia = entry.val.contractData.val;
  if (instancia.type !== "scvContractInstance") return null;
  for (const { key, val } of instancia.instance.storage ?? []) {
    const nombre: unknown = scValToNative(key);
    if (Array.isArray(nombre) && nombre[0] === "Admin") return String(scValToNative(val));
  }
  return null;
}

/** Emitir o revocar: la firma la pone la wallet de la fundación (admin del contrato). */
async function invocar(fn: "emitir" | "revocar", slug: string, admin: string): Promise<string> {
  const s = server();
  // La simulación no detecta una firma ajena: la transacción se enviaría y fallaría en la cadena.
  const dueno = await adminDelContrato();
  if (dueno && dueno !== admin)
    throw new Error(`Solo la cuenta de la fundación (${shortHash(dueno, 4)}) puede ${fn} sellos. Conectaste ${shortHash(admin, 4)}.`);
  const account = await s.getAccount(admin);
  const tx = new TransactionBuilder(account, { fee: BASE_FEE, networkPassphrase: STELLAR.passphrase })
    .addOperation(call(fn, slug))
    .setTimeout(180)
    .build();
  // Si la wallet no es la administradora, la simulación falla por falta de autorización.
  const prepared = await s.prepareTransaction(tx).catch((e: Error) => {
    throw new Error(/auth|Unauthorized|require_auth/i.test(e.message)
      ? "Esta wallet no es la administradora del contrato del Sello. Conecta la cuenta de la fundación."
      : `No pudimos preparar el sello: ${e.message}`);
  });
  const { signed } = await signXdr(prepared.toXDR());
  const sent = await s.sendTransaction(TransactionBuilder.fromXDR(signed, STELLAR.passphrase));
  if (sent.status === "ERROR") throw new Error("La red rechazó la transacción del sello.");
  for (let i = 0; i < 20; i++) {
    const r = await s.getTransaction(sent.hash);
    if (r.status === rpc.Api.GetTransactionStatus.SUCCESS) return sent.hash;
    if (r.status === rpc.Api.GetTransactionStatus.FAILED) throw new Error("La transacción del sello falló en la cadena.");
    await new Promise((ok) => setTimeout(ok, 1500));
  }
  throw new Error("La red tardó demasiado en confirmar el sello.");
}

export const emitirEnContrato = (slug: string, admin: string) => invocar("emitir", slug, admin);
export const revocarEnContrato = (slug: string, admin: string) => invocar("revocar", slug, admin);
