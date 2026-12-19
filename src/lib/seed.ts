import type { DB } from "./types";

// Datos de ejemplo. Son organizaciones y montos, nunca datos de personas.
export const SEED: DB = {
  orgs: [
    {
      slug: "rio-vivo",
      name: "Colectivo Río Vivo",
      municipio: "Soledad",
      focus: "Grupo de danza ambiental: niños que bailan mientras recogen residuos",
      modules: { marketing: true, formulacion: true, contabilidad: true },
      sello: {
        txHash: "seed",
        issuedAt: "2026-12-01T15:00:00.000Z",
        dataKey: "renova:rio-vivo",
        dataValue: "seed",
        issuer: "",
        simulated: true,
      },
    },
    {
      slug: "tamboreros-del-reciclaje",
      name: "Tamboreros del Reciclaje",
      municipio: "Barranquilla",
      focus: "Niños y jóvenes que bailan mientras recogen residuos",
      modules: { marketing: true, formulacion: true, contabilidad: false },
    },
    {
      slug: "manglar-vivo",
      name: "Colectivo Manglar Vivo",
      municipio: "Puerto Colombia",
      focus: "Restauración de manglar y ecoturismo",
      modules: { marketing: true, formulacion: true, contabilidad: true },
      sello: {
        txHash: "seed",
        issuedAt: "2026-11-30T15:00:00.000Z",
        dataKey: "renova:manglar-vivo",
        dataValue: "seed",
        issuer: "",
        simulated: true,
      },
    },
    {
      slug: "artesanas-de-usiacuri",
      name: "Artesanas de Usiacurí",
      municipio: "Usiacurí",
      focus: "Artesanías en palma de iraca con material reciclado",
      modules: { marketing: true, formulacion: false, contabilidad: false },
    },
  ],
  projects: [
    {
      id: "danza-ambiental",
      orgSlug: "rio-vivo",
      title: "Tambores y sonido para el grupo de danza ambiental",
      description: "Los niños del barrio bailan mientras recogen residuos. Con tambores propios y un equipo de sonido pueden hacer jornadas cada sábado.",
      goalCop: 1_000_000,
      milestones: [
        { title: "Taller de percusión", amountCop: 250_000, status: "liberado" },
        { title: "Tambores", amountCop: 250_000, status: "en_revision" },
        { title: "Sonido", amountCop: 500_000, status: "pendiente" },
      ],
      simulated: true,
      createdAt: "2026-12-03T12:00:00.000Z",
    },
    {
      id: "manglar-viveros",
      orgSlug: "manglar-vivo",
      title: "Vivero de 500 plántulas de mangle",
      description: "Bolsas, sustrato y herramientas para un vivero comunitario en la ciénaga de Balboa.",
      goalCop: 1_600_000,
      milestones: [
        { title: "Bolsas y sustrato", amountCop: 800_000, status: "liberado" },
        {
          title: "Herramientas",
          amountCop: 400_000,
          status: "en_revision",
          evidence: {
            fileName: "factura-herramientas-ferreteria.jpg",
            sha256: "9b1e4f0c2a7d6e3b8c5f1a0d9e2b7c4f6a3d8e1b0c5f2a9d7e4b1c6f3a0d8e5b",
            via: "whatsapp",
            declaredAmount: 385_000,
            txHash: "e2b7c4f6a3d8e1b0c5f2a9d7e4b1c6f3a0d8e5b9b1e4f0c2a7d6e3b8c5f1a0d9",
            at: "2026-12-12T16:20:00.000Z",
            compa: {
              verdict: "ok",
              message: "¡Ajá! Esta factura sí cuadra con la etapa 2 ✅ Monto en orden y soporte claro. Dale, fundación.",
              checks: [
                { label: "Es foto o PDF", ok: true },
                { label: "Tamaño razonable", ok: true },
                { label: "Parece un soporte de compra", ok: true },
                { label: "Monto cerca de $ 400.000", ok: true },
                { label: "No se usó en otra etapa", ok: true },
              ],
            },
          },
        },
        { title: "Siembra y registro", amountCop: 400_000, status: "pendiente" },
      ],
      simulated: true,
      createdAt: "2026-12-01T12:00:00.000Z",
    },
  ],
  donations: [
    { id: "d-seed-r1", projectId: "danza-ambiental", amountUsd: 125, napaUsd: 0.25, txHash: "d20ca38976fc518ebb45fe00382d4a085911235c6e77bccfd33448aef105893c", at: "2026-12-05T10:00:00.000Z", simulated: true },
    { id: "d-seed-r2", projectId: "danza-ambiental", amountUsd: 125, napaUsd: 0, txHash: "7b3e91c0d4a2f8e6b1c9d5a3e7f0b2c4d6e8a1f3b5c7d9e0a2b4c6d8e1f3a5b7", at: "2026-12-12T16:00:00.000Z", simulated: true },
    { id: "d-seed-1", projectId: "manglar-viveros", amountUsd: 150, napaUsd: 5, txHash: "4f1c9a2e7b3d5c8e1a0f2b4d6e8c0a1b3d5f7e9c2a4b6d8e0f1a3c5e7b9d2f4a", at: "2026-12-02T14:00:00.000Z", simulated: true },
    { id: "d-seed-2", projectId: "manglar-viveros", amountUsd: 120, napaUsd: 0, txHash: "a7e3b1d9c5f2e8a4b0d6c2e9f5a1b7d3c8e4f0a6b2d9c5e1f7a3b8d4c0e6f2a9", at: "2026-12-05T18:30:00.000Z", simulated: true },
    { id: "d-seed-3", projectId: "manglar-viveros", amountUsd: 60, napaUsd: 2, txHash: "c2d8e4f0a6b1c7d3e9f5a0b6c2d8e4f1a7b3c9d5e0f6a2b8c4d0e7f3a9b5c1d6", at: "2026-12-09T09:10:00.000Z", simulated: true },
  ],
};
