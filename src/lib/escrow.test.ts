import { expect, it, vi } from "vitest";
import { approveMilestone, deployEscrow, fundEscrow, releaseMilestone, submitEvidence } from "./escrow";
import { signXdr } from "./stellar/wallet";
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

it.each([
  { accion: "el despliegue", ejecutar: () => deployEscrow(proyecto) },
  { accion: "la financiación", ejecutar: () => fundEscrow(proyecto, 25) },
  { accion: "el envío de evidencia", ejecutar: () => submitEvidence(proyecto, 0, "factura") },
  { accion: "la aprobación", ejecutar: () => approveMilestone(proyecto, 0) },
  { accion: "la liberación", ejecutar: () => releaseMilestone(proyecto, 0) },
])("simula $accion sin wallet conectada ni llamadas a Trustless Work", async ({ ejecutar }) => {
  const resultado = await ejecutar();
  expect(resultado.simulated).toBe(true);
  expect(resultado.txHash).toMatch(/^[0-9a-f]{64}$/i);
  expect(signXdr).not.toHaveBeenCalled();
  expect(twEnabled).not.toHaveBeenCalled();
  for (const metodo of Object.values(tw)) expect(metodo).not.toHaveBeenCalled();
});
