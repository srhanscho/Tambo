// Consulta del Sello Renova directamente en el contrato Soroban de testnet.
// Lógica pura: sin UI y sin wallet, cualquiera puede preguntar si una
// organización está habilitada. Solo se envía el org_id (Symbol), nunca
// datos personales.
import {
  BASE_FEE,
  Contract,
  TransactionBuilder,
  nativeToScVal,
  rpc,
  scValToNative,
} from "@stellar/stellar-sdk";
import { STELLAR } from "./stellar/config";

/** Contrato Soroban del Sello Renova en testnet (está en el README). */
export const SELLO_CONTRACT_ID =
  process.env.NEXT_PUBLIC_SELLO_CONTRACT_ID ||
  "CBYKZJYODPGFE5ADH47YTL4TDVWP64EVGHD6CN6APFPJ465VP43HZ2IO";

const RPC_URL = "https://soroban-testnet.stellar.org";

/**
 * Cuenta de testnet solo-lectura usada para simular la invocación de
 * `verificar`. La crea el seed (scripts/seed); no maneja fondos reales.
 */
const CUENTA_LECTURA = "GBQ2JY56Q44CUJLYIWPCN4MZMPGT4NSKJHEIKELVIZX6NF6KDEF437DV";

export type VerificacionSello = {
  orgId: string;
  vigente: boolean;
  contractId: string;
};

/**
 * Consulta en la cadena si la organización tiene el Sello Renova vigente.
 * Lanza un error con mensaje claro si la red o el contrato no responden.
 */
export async function verificarSello(orgId: string): Promise<boolean> {
  const res = await consultarSello(orgId);
  return res.vigente;
}

/** Igual que `verificarSello` pero con el detalle del resultado. */
export async function consultarSello(orgId: string): Promise<VerificacionSello> {  if (!/^[A-Za-z0-9_]{1,32}$/.test(orgId)) {
    throw new Error("org_id inválido: usa de 1 a 32 caracteres (letras, números o _).");
  }
  const server = new rpc.Server(RPC_URL);
  let source;
  try {
    source = await server.getAccount(CUENTA_LECTURA);
  } catch {
    throw new Error("No se pudo conectar con la RPC de testnet de Stellar.");
  }

  const contract = new Contract(SELLO_CONTRACT_ID);
  const tx = new TransactionBuilder(source, {
    fee: BASE_FEE,
    networkPassphrase: STELLAR.passphrase,
  })
    .addOperation(contract.call("verificar", nativeToScVal(orgId, { type: "symbol" })))
    .setTimeout(60)
    .build();

  const sim = await server.simulateTransaction(tx);
  if (rpc.Api.isSimulationError(sim)) {
    throw new Error(`El contrato respondió con error: ${sim.error}`);
  }
  if (!sim.result?.retval) {
    throw new Error("El contrato no devolvió resultado (revisa NEXT_PUBLIC_SELLO_CONTRACT_ID).");
  }
  return {
    orgId,
    vigente: Boolean(scValToNative(sim.result.retval)),
    contractId: SELLO_CONTRACT_ID,
  };
}

export type EventoSello = {
  orgId: string;
  accion: "emitido" | "revocado";
  ledger: number;
  txHash: string;
};

/**
 * Historial de eventos del sello en la cadena (emisiones y revocaciones).
 * Si se pasa `orgId`, filtra los eventos de esa organización. La RPC de
 * testnet conserva los eventos recientes (~3000 ledgers hacia atrás).
 */
export async function historialSello(orgId?: string): Promise<EventoSello[]> {
  const server = new rpc.Server(RPC_URL);
  const { sequence } = await server.getLatestLedger();
  const res = await server.getEvents({
    filters: [{ type: "contract", contractIds: [SELLO_CONTRACT_ID] }],
    startLedger: Math.max(1, sequence - 3000),
  });
  const historial: EventoSello[] = [];
  for (const ev of res.events) {
    const topics = (ev.topic ?? []).map((t) => scValToNative(t) as unknown);
    const [marca, accion, orgIdTopico] = topics;
    if (marca !== "sello") continue;
    if (typeof accion !== "string" || typeof orgIdTopico !== "string") continue;
    if (orgId && orgIdTopico !== orgId) continue;
    historial.push({
      orgId: orgIdTopico,
      accion: accion === "revocado" ? "revocado" : "emitido",
      ledger: ev.ledger,
      txHash: ev.txHash,
    });
  }
  return historial;
}
