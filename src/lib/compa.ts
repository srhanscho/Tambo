// "Compa": asistente que habla costeño. Revisa evidencia y ayuda a armar la campaña.
// Versión con reglas, para que funcione sin conexión. Se puede cambiar por un modelo de IA en /api/compa.
import type { CompaReview, Milestone, Project } from "./types";
import { cop } from "./format";

const KEYWORDS = ["factura", "recibo", "cuenta", "cotiz", "pago", "compra", "soporte", "tambor", "sonido", "parlante"];

export function reviewEvidence(opts: {
  fileName: string;
  fileType: string;
  sizeBytes: number;
  sha256: string;
  declaredAmount?: number;
  milestone: Milestone;
  milestoneIndex: number;
  project: Project;
}): CompaReview {
  const { fileName, fileType, sizeBytes, sha256, declaredAmount, milestone, milestoneIndex, project } = opts;
  const name = fileName.toLowerCase();
  const reused = project.milestones.some((m, i) => i !== milestoneIndex && m.evidence?.sha256 === sha256);
  const diff = declaredAmount ? Math.abs(declaredAmount - milestone.amountCop) / milestone.amountCop : 1;
  const checks = [
    { label: "Es foto o PDF", ok: /^image\/|pdf$/.test(fileType) },
    { label: "Tamaño razonable", ok: sizeBytes > 10_000 && sizeBytes < 15_000_000 },
    { label: "Parece un soporte de compra", ok: KEYWORDS.some((k) => name.includes(k)) },
    { label: `Monto cerca de ${cop(milestone.amountCop)}`, ok: diff <= 0.1 },
    { label: "No se usó en otra etapa", ok: !reused },
  ];
  const fails = checks.filter((c) => !c.ok).length;
  const n = milestoneIndex + 1;
  if (reused)
    return { verdict: "rechazar", checks, message: `Eche, compa, esta misma foto ya la mandaron en otra etapa. Así no, mi llave 🙅🏽` };
  if (fails === 0)
    return { verdict: "ok", checks, message: `¡Ajá! Esta factura sí cuadra con la etapa ${n} ✅ Monto en orden y soporte claro. Dale, fundación.` };
  if (fails <= 2)
    return { verdict: "revisar", checks, message: `Mmm, vamos bien pero hay cositas: ${checks.filter((c) => !c.ok).map((c) => c.label.toLowerCase()).join(", ")}. Échenle un ojo antes de aprobar 👀` };
  return { verdict: "rechazar", checks, message: `Uy no, compa, esto no me cuadra pa' la etapa ${n}. Manden la factura bien tomada y con el monto 📸` };
}

export function suggestCampaign(goalCop: number, item: string) {
  const a = Math.round((goalCop * 0.5) / 10_000) * 10_000;
  const b = Math.round((goalCop * 0.25) / 10_000) * 10_000;
  const c = goalCop - a - b;
  return {
    message: `¿Qué necesitan, mi llave? ¿${item || "los tambores"}? De una. Partámoslo en 3 etapas: la compra grande primero y lo demás contra evidencia. Así el donante ve que cada peso se usó.`,
    milestones: [
      { title: `Compra principal: ${item || "tambores"}`, amountCop: a },
      { title: "Equipo complementario", amountCop: b },
      { title: "Entrega y registro de uso", amountCop: c },
    ],
  };
}
