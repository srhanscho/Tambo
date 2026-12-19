import { expect, it } from "vitest";
import { reviewEvidence, suggestCampaign } from "./compa";
import type { Milestone, Project } from "./types";

const hito: Milestone = { title: "Compra", amountCop: 100_000, status: "pendiente" };
const proyecto: Project = {
  id: "prueba",
  orgSlug: "grupo",
  title: "Tambores",
  description: "Compra y entrega",
  goalCop: 200_000,
  milestones: [hito, { ...hito, title: "Entrega" }],
  simulated: true,
  createdAt: "2026-01-01",
};
const factura = {
  fileName: "factura.pdf",
  fileType: "application/pdf",
  sizeBytes: 50_000,
  sha256: "a".repeat(64),
  declaredAmount: 100_000,
  milestone: hito,
  milestoneIndex: 0,
  project: proyecto,
};

it("acepta una factura válida", () => {
  expect(reviewEvidence(factura).verdict).toBe("ok");
});

it("rechaza un archivo usado en otro hito aunque cambie de nombre", () => {
  const evidence = {
    fileName: "recibo.pdf",
    sha256: factura.sha256,
    via: "web" as const,
    txHash: "b".repeat(64),
    at: "2026-01-02",
  };
  const project = { ...proyecto, milestones: [hito, { ...proyecto.milestones[1], evidence }] };
  expect(reviewEvidence({ ...factura, project }).verdict).toBe("rechazar");
});

it.each([
  { declaredAmount: 110_001 },
  { declaredAmount: undefined },
  { fileName: "archivo.pdf", sizeBytes: 1000 },
  { fileType: "text/plain" },
])("pide revisar la factura con %o", (cambios) => {
  expect(reviewEvidence({ ...factura, ...cambios }).verdict).toBe("revisar");
});

it.each([400_000, 425_000, 1_234_567])("distribuye la meta exacta de %i pesos", (meta) => {
  const { milestones } = suggestCampaign(meta, "tambores");
  expect(milestones.reduce((total, m) => total + m.amountCop, 0)).toBe(meta);
});
