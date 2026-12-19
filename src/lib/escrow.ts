"use client";
// Acciones de alto nivel del escrow. Si hay wallet conectada y API key de Trustless Work,
// todo pasa en la testnet de Stellar. Si no, se simula con hashes de prueba para poder hacer el demo.
import { tw, twEnabled } from "./trustless/client";
import { signXdr, currentAddress } from "./stellar/wallet";
import { STELLAR } from "./stellar/config";
import { fakeTxHash } from "./hash";
import { copToUsd } from "./format";
import type { Milestone, MilestoneStatus, Project } from "./types";
import type { GetEscrowsFromIndexerResponse } from "@trustless-work/escrow/types";

export type Mode = { real: boolean; address: string; reason?: string };

export async function getMode(): Promise<Mode> {
  const address = currentAddress();
  if (!address) return { real: false, address, reason: "Conecta tu wallet para firmar en testnet." };
  if (!(await twEnabled())) return { real: false, address, reason: "Falta TRUSTLESS_WORK_API_KEY en el servidor." };
  return { real: true, address };
}

async function signAndSend(unsigned?: string) {
  if (!unsigned) throw new Error("Trustless Work no devolvió la transacción para firmar.");
  const { signed, hash } = await signXdr(unsigned);
  const res = await tw.send(signed);
  return { hash, res };
}

export async function deployEscrow(p: Project, orgWallet?: string): Promise<{ contractId?: string; txHash: string; simulated: boolean }> {
  const mode = await getMode();
  if (!mode.real) return { txHash: await fakeTxHash(p.id), simulated: true };
  const foundation = STELLAR.foundation || mode.address;
  const org = orgWallet || mode.address;
  const unsigned = await tw.deploy({
    signer: mode.address,
    engagementId: p.id,
    title: p.title,
    description: p.description,
    platformFee: 0,
    roles: {
      approver: foundation,
      serviceProvider: org,
      platformAddress: foundation,
      releaseSigner: foundation,
      disputeResolver: foundation,
    },
    milestones: p.milestones.map((m) => ({ description: m.title, amount: copToUsd(m.amountCop), receiver: org })),
    trustline: { symbol: "USDC", address: STELLAR.usdcContract },
  });
  const { hash, res } = await signAndSend(unsigned.unsignedTransaction);
  return { contractId: res.contractId, txHash: hash, simulated: false };
}

export async function fundEscrow(p: Project, amountUsd: number) {
  const mode = await getMode();
  if (!mode.real || !p.contractId) return { txHash: await fakeTxHash(`fund${p.id}${amountUsd}`), simulated: true };
  const u = await tw.fund({ contractId: p.contractId, amount: amountUsd, signer: mode.address });
  const { hash } = await signAndSend(u.unsignedTransaction);
  return { txHash: hash, simulated: false };
}

export async function submitEvidence(p: Project, idx: number, evidence: string) {
  const mode = await getMode();
  if (!mode.real || !p.contractId) return { txHash: await fakeTxHash(evidence), simulated: true };
  const u = await tw.changeStatus({
    contractId: p.contractId,
    milestoneIndex: String(idx),
    newStatus: "completed",
    newEvidence: evidence,
    serviceProvider: mode.address,
  });
  const { hash } = await signAndSend(u.unsignedTransaction);
  return { txHash: hash, simulated: false };
}

export async function approveMilestone(p: Project, idx: number) {
  const mode = await getMode();
  if (!mode.real || !p.contractId) return { txHash: await fakeTxHash(`ap${p.id}${idx}`), simulated: true };
  const u = await tw.approve({ contractId: p.contractId, milestoneIndex: String(idx), approver: mode.address });
  const { hash } = await signAndSend(u.unsignedTransaction);
  return { txHash: hash, simulated: false };
}

export async function releaseMilestone(p: Project, idx: number) {
  const mode = await getMode();
  if (!mode.real || !p.contractId) return { txHash: await fakeTxHash(`rel${p.id}${idx}`), simulated: true };
  const u = await tw.release({ contractId: p.contractId, milestoneIndex: String(idx), releaseSigner: mode.address });
  const { hash } = await signAndSend(u.unsignedTransaction);
  return { txHash: hash, simulated: false };
}

// Estado del escrow ya traducido a los estados que usa la interfaz.
export type EscrowMilestoneState = {
  index: number;
  status: MilestoneStatus;
  approved: boolean;
  released: boolean;
  disputed: boolean;
  evidence?: string;
};

export type EscrowState = {
  contractId?: string;
  balanceUsd: number;
  milestones: EscrowMilestoneState[];
};

type TwFlags = {
  approved?: boolean;
  released?: boolean;
  disputed?: boolean;
  resolved?: boolean;
};

type TwMilestone = {
  status?: string;
  evidence?: string;
  approved?: boolean;
  flags?: TwFlags;
};

const STATUS_RANK: Record<MilestoneStatus, number> = {
  pendiente: 0,
  en_revision: 1,
  aprobado: 2,
  liberado: 3,
};

function translateMilestone(m: TwMilestone, escrowFlags: TwFlags, index: number): EscrowMilestoneState {
  const flags = m.flags ?? {};
  const approved = Boolean(flags.approved || m.approved || escrowFlags.approved);
  const released = Boolean(flags.released || escrowFlags.released);
  const disputed = Boolean(flags.disputed || escrowFlags.disputed);
  const raw = (m.status ?? "").toLowerCase().replace(/[^a-z]/g, "");

  let status: MilestoneStatus = "pendiente";
  // `status` es texto libre que escribe la organización: solo los flags del contrato prueban
  // que la fundación aprobó o liberó. El texto, como mucho, deja el hito en revisión.
  if (released) status = "liberado";
  else if (disputed) status = "en_revision";
  else if (approved) status = "aprobado";
  else if (m.evidence || (raw && raw !== "pending")) status = "en_revision";

  return { index, status, approved, released, disputed, evidence: m.evidence };
}

/**
 * Traduce la respuesta del indexador de Trustless Work a los estados de la app.
 * Es una función pura para poder probarla sin red.
 */
export function translateEscrow(escrow: GetEscrowsFromIndexerResponse): EscrowState {
  // Los escrows de liberación única guardan sus flags a nivel de escrow; los multi-release, en cada hito.
  const escrowFlags: TwFlags = escrow.type === "single-release" ? (escrow.flags ?? {}) : {};
  const milestones = (escrow.milestones as unknown as TwMilestone[]).map((m, index) =>
    translateMilestone(m, escrowFlags, index),
  );
  const balance = Number(escrow.balance ?? 0);
  return {
    contractId: escrow.contractId,
    balanceUsd: Number.isFinite(balance) ? balance : 0,
    milestones,
  };
}

/**
 * Mezcla el estado del escrow con los hitos locales. Nunca pierde la evidencia local
 * ni hace retroceder un hito por datos incompletos del indexador.
 */
export function mergeMilestoneStates(local: Milestone[], remote: EscrowMilestoneState[]): Milestone[] {
  return local.map((m, i) => {
    const r = remote.find((x) => x.index === i);
    if (!r) return m;
    const status = STATUS_RANK[r.status] > STATUS_RANK[m.status] ? r.status : m.status;
    return status === m.status ? m : { ...m, status };
  });
}

/** Lee el escrow real de Trustless Work y devuelve sus hitos traducidos y su saldo. */
export async function readEscrow(contractId: string): Promise<EscrowState> {
  const id = contractId.trim();
  if (!id) throw new Error("Este proyecto todavía no tiene un contrato en Trustless Work.");
  const list = await tw.getEscrowByContractIds(id);
  const escrows = Array.isArray(list) ? list : [];
  const escrow = escrows.find((e) => e.contractId === id) ?? escrows[0];
  if (!escrow) throw new Error("No encontramos el contrato en Trustless Work. Revisa el contractId.");
  return translateEscrow(escrow);
}
