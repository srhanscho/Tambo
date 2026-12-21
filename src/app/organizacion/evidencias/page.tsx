"use client";
import Link from "next/link";
import { EvidenceUploader } from "@/components/EvidenceUploader";
import { MilestoneList } from "@/components/MilestoneList";
import { useOrg } from "@/lib/useOrg";
import { IconoCaribe } from "@/components/Ilustracion";

/** Soportes de uso de los fondos, por etapa. */
export default function EvidenciasPage() {
  const { projects } = useOrg();
  return (
    <section className="space-y-4">
      <h1 className="title">Evidencias</h1>
      <p className="text-sm text-noche/70">Sube la factura o la foto de cada etapa. La fundación la revisa y libera los fondos.</p>
      {projects.length === 0 && (
        <div className="card space-y-3">
          <p className="flex items-center gap-3"><IconoCaribe nombre="tambora" size={56} className="icono-flota shrink-0" /> Todavía no tienes campañas para documentar.</p>
          <Link href="/organizacion/campana" className="btn-ghost">Ir a Campaña</Link>
        </div>
      )}
      {projects.map((p) => (
        <div key={p.id} className="card space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-xl font-bold">{p.title}</h2>
            {p.review === "pendiente" && <span className="chip bg-mango/40">En revisión</span>}
            {p.review === "rechazada" && <span className="chip bg-coral/30">Con ajustes: {p.reviewNote}</span>}
            <Link href={`/proyecto/${p.id}`} className="chip bg-mango/40 font-bold">Ver la causa →</Link>
          </div>
          <MilestoneList project={p}>{(i) => <EvidenceUploader project={p} idx={i} />}</MilestoneList>
        </div>
      ))}
    </section>
  );
}
