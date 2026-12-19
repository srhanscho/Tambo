import { describe, expect, it, vi } from "vitest";
import { mergeMilestoneStates, readEscrow, translateEscrow } from "./escrow";
import { tw } from "./trustless/client";
import type { Milestone } from "./types";

vi.mock("./stellar/wallet", () => ({ currentAddress: vi.fn(() => ""), signXdr: vi.fn() }));
vi.mock("./trustless/client", () => ({ twEnabled: vi.fn(), tw: { getEscrowByContractIds: vi.fn() } }));

type Remote = Parameters<typeof translateEscrow>[0];
const escrow = (milestones: unknown[], balance: unknown = 25) =>
  ({ contractId: "C1", type: "multi-release", balance, milestones }) as unknown as Remote;
const estado = (m: unknown) => translateEscrow(escrow([m])).milestones[0].status;

describe("traducción del escrow", () => {
  it("usa los flags del contrato", () => {
    expect(estado({ status: "pending", flags: {} })).toBe("pendiente");
    expect(estado({ status: "completed", flags: {} })).toBe("en_revision");
    expect(estado({ flags: { approved: true } })).toBe("aprobado");
    expect(estado({ flags: { approved: true, released: true } })).toBe("liberado");
    expect(estado({ flags: { approved: true, disputed: true } })).toBe("en_revision");
  });

  it("no acepta como aprobado o liberado un texto escrito por la organización", () => {
    expect(estado({ status: "approved", flags: {} })).toBe("en_revision");
    expect(estado({ status: "released", flags: {} })).toBe("en_revision");
  });

  it("convierte el saldo y tolera valores inválidos", () => {
    expect(translateEscrow(escrow([], "12.5")).balanceUsd).toBe(12.5);
    expect(translateEscrow(escrow([], "x")).balanceUsd).toBe(0);
  });
});

it("avanza estados sin retroceder ni perder la evidencia local", () => {
  const evidence = { fileName: "factura.pdf", sha256: "a", via: "web" as const, txHash: "b", at: "2026-01-01" };
  const local: Milestone[] = [
    { title: "Compra", amountCop: 1, status: "en_revision", evidence },
    { title: "Entrega", amountCop: 1, status: "liberado" },
  ];
  const remoto = translateEscrow(escrow([{ flags: { approved: true } }, { status: "pending" }])).milestones;
  const result = mergeMilestoneStates(local, remoto);
  expect(result[0]).toEqual({ ...local[0], status: "aprobado" });
  expect(result[1]).toBe(local[1]);
});

it("avisa cuando el contrato no existe", async () => {
  vi.mocked(tw.getEscrowByContractIds).mockResolvedValue([]);
  await expect(readEscrow("C1")).rejects.toThrow("No encontramos el contrato");
});
