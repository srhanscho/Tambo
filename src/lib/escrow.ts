"use client";
// Acciones de alto nivel del escrow. Si hay wallet conectada y API key de Trustless Work,
// todo pasa en la testnet de Stellar. Si no, se simula con hashes de prueba para poder hacer el demo.
import { tw, twEnabled } from "./trustless/client";
import { signXdr, currentAddress } from "./stellar/wallet";
import { STELLAR } from "./stellar/config";
import { fakeTxHash } from "./hash";
import { copToUsd } from "./format";
import type { Project } from "./types";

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
