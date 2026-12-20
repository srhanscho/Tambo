export type ModuleKey = "marketing" | "formulacion" | "contabilidad";

export const MODULES: { key: ModuleKey; title: string; desc: string }[] = [
  { key: "marketing", title: "Marketing digital", desc: "Identidad, redes y cómo contar su historia." },
  { key: "formulacion", title: "Formulación de proyectos", desc: "Metas, presupuesto, entregables e hitos." },
  { key: "contabilidad", title: "Contabilidad", desc: "Soportes, facturas y rendición de cuentas." },
];

export type Sello = {
  txHash: string;
  issuedAt: string;
  dataKey: string; // nombre de la entrada manageData en la cuenta de la fundación
  dataValue: string; // hash (hex) que se guarda en la cadena, nunca datos personales
  issuer: string; // cuenta de la fundación que firmó
  simulated: boolean;
  contractId?: string; // si se emitió en el contrato Soroban del Sello Renova
};

export type Org = {
  slug: string;
  name: string;
  municipio: string;
  focus: string;
  wallet?: string;
  modules: Record<ModuleKey, boolean>;
  sello?: Sello;
};

export type MilestoneStatus = "pendiente" | "en_revision" | "aprobado" | "liberado";

export type Evidence = {
  fileName: string;
  sha256: string;
  via: "web" | "whatsapp";
  declaredAmount?: number;
  txHash: string;
  at: string;
  compa?: CompaReview;
  previewUrl?: string; // solo local, nunca va a la cadena
};

export type CompaReview = {
  verdict: "ok" | "revisar" | "rechazar";
  message: string;
  checks: { label: string; ok: boolean }[];
};

export type Milestone = {
  title: string;
  amountCop: number;
  status: MilestoneStatus;
  evidence?: Evidence;
  approveTx?: string;
  releaseTx?: string;
  rejectedSha?: string; // huella del soporte que la fundación devolvió
};

export type Project = {
  id: string;
  orgSlug: string;
  title: string;
  description: string;
  goalCop: number;
  milestones: Milestone[];
  contractId?: string;
  deployTx?: string;
  // Revisión de la fundación antes de abrir el escrow. Sin valor = aprobada (datos de ejemplo).
  review?: "pendiente" | "aprobada" | "rechazada";
  reviewNote?: string;
  simulated: boolean;
  createdAt: string;
};

// Una donación no guarda nombre, correo ni nada personal: solo monto y hash.
export type Donation = {
  id: string;
  projectId: string;
  amountUsd: number;
  napaUsd: number;
  // Lo que la persona eligió en pesos y la tasa usada para convertirlo, para que el recibo cuadre siempre.
  amountCop?: number;
  napaCop?: number;
  copPerUsd?: number;
  txHash: string;
  at: string;
  simulated: boolean;
  // Verificación previa del donante (prevención de lavado), hecha por la fundación fuera de la cadena.
  // Solo guardamos el estado y una referencia interna, nunca nombre ni documento.
  kyc?: "pendiente" | "verificado";
  kycRef?: string;
};

export type DB = {
  orgs: Org[];
  projects: Project[];
  donations: Donation[];
};
