import { beforeEach, expect, it, vi } from "vitest";
import {
  CAUSA_DE_EJEMPLO,
  FALTA_API_KEY,
  FALTA_WALLET,
  approveMilestone,
  deployEscrow,
  fundEscrow,
  mergeMilestoneStates,
  releaseMilestone,
  submitEvidence,
} from "./escrow";
import { STELLAR } from "./stellar/config";
import { currentAddress, signXdr } from "./stellar/wallet";
import { tw, twEnabled } from "./trustless/client";
import type { Project } from "./types";

vi.mock("./stellar/wallet", () => ({
  currentAddress: vi.fn(() => ""),
  signXdr: vi.fn(),
}));
vi.mock("./trustless/client", () => ({
  twEnabled: vi.fn(async () => true),
  tw: {
    deploy: vi.fn(),
    fund: vi.fn(),
    changeStatus: vi.fn(),
    approve: vi.fn(),
    release: vi.fn(),
    send: vi.fn(),
  },
}));

const proyecto: Project = {
  id: "prueba",
  orgSlug: "grupo",
  title: "Tambores",
  description: "Compra de tambores",
  goalCop: 100_000,
  milestones: [{ title: "Compra", amountCop: 100_000, status: "pendiente" }],
  contractId: "contrato",
  simulated: false,
  createdAt: "2026-01-01",
};

const ejemplo: Project = { ...proyecto, contractId: undefined, simulated: true };
const ORG = "GORGANIZACION";

const acciones = [
  { accion: "la financiación", ejecutar: (p: Project) => fundEscrow(p, 25) },
  { accion: "el envío de evidencia", ejecutar: (p: Project) => submitEvidence(p, 0, "factura") },
  { accion: "la aprobación", ejecutar: (p: Project) => approveMilestone(p, 0) },
  { accion: "la liberación", ejecutar: (p: Project) => releaseMilestone(p, 0) },
];

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(currentAddress).mockReturnValue("GFUNDACION");
  vi.mocked(twEnabled).mockResolvedValue(true);
  vi.mocked(signXdr).mockResolvedValue({ signed: "firmado", hash: "hash-real" });
  for (const metodo of [tw.deploy, tw.fund, tw.changeStatus, tw.approve, tw.release])
    vi.mocked(metodo).mockResolvedValue({ status: "SUCCESS", unsignedTransaction: "xdr" });
  vi.mocked(tw.send).mockResolvedValue({ status: "SUCCESS", contractId: "CNUEVO" });
});

const sinRed = () => {
  expect(signXdr).not.toHaveBeenCalled();
  for (const metodo of Object.values(tw)) expect(metodo).not.toHaveBeenCalled();
};

it.each(acciones)("simula $accion en una causa de ejemplo y dice por qué", async ({ ejecutar }) => {
  const r = await ejecutar(ejemplo);
  expect(r).toMatchObject({ simulated: true, reason: CAUSA_DE_EJEMPLO });
  expect(r.txHash).toMatch(/^[0-9a-f]{64}$/);
  sinRed();
});

it.each(acciones)("no simula $accion en un escrow real sin wallet", async ({ ejecutar }) => {
  vi.mocked(currentAddress).mockReturnValue("");
  await expect(ejecutar(proyecto)).rejects.toThrow(FALTA_WALLET);
  sinRed();
});

it.each(acciones)("no simula $accion en un escrow real si falta la API key", async ({ ejecutar }) => {
  vi.mocked(twEnabled).mockResolvedValue(false);
  await expect(ejecutar(proyecto)).rejects.toThrow(FALTA_API_KEY);
  sinRed();
});

it.each(acciones)("firma y envía $accion en un escrow real", async ({ ejecutar }) => {
  expect(await ejecutar(proyecto)).toEqual({ txHash: "hash-real", simulated: false });
  expect(tw.send).toHaveBeenCalledWith("firmado");
});

it("abre el escrow con el emisor de USDC y la cuenta de la organización", async () => {
  expect(await deployEscrow(ejemplo, ORG)).toEqual({ contractId: "CNUEVO", txHash: "hash-real", simulated: false });
  const payload = vi.mocked(tw.deploy).mock.calls[0][0];
  expect(payload.trustline.address).toBe(STELLAR.usdcIssuer);
  expect(payload.roles.serviceProvider).toBe(ORG);
  expect(payload.milestones[0].receiver).toBe(ORG);
});

it("no abre un escrow real sin la cuenta de la organización ni sin wallet", async () => {
  await expect(deployEscrow(ejemplo)).rejects.toThrow("no registró su cuenta");
  vi.mocked(currentAddress).mockReturnValue("");
  await expect(deployEscrow(ejemplo, ORG)).rejects.toThrow(FALTA_WALLET);
  sinRed();
});

it("sin API key el despliegue es de prueba y lo dice", async () => {
  vi.mocked(twEnabled).mockResolvedValue(false);
  expect(await deployEscrow(ejemplo, ORG)).toMatchObject({ simulated: true, reason: FALTA_API_KEY });
  sinRed();
});

it("avisa cuando Stellar rechaza la transacción", async () => {
  vi.mocked(tw.send).mockResolvedValue({ status: "FAILED", message: "saldo insuficiente" });
  await expect(fundEscrow(proyecto, 25)).rejects.toThrow("saldo insuficiente");
});

it("no revive un soporte que la fundación ya devolvió, pero sí uno nuevo", () => {
  const local = [{ ...proyecto.milestones[0], rejectedSha: "abc" }];
  const remoto = (evidence: string) => [{ index: 0, status: "en_revision" as const, approved: false, released: false, disputed: false, evidence }];
  expect(mergeMilestoneStates(local, remoto("sha256:abc"))[0].status).toBe("pendiente");
  expect(mergeMilestoneStates(local, remoto("sha256:def"))[0].status).toBe("en_revision");
});
