"use client";
import type { Project } from "@/lib/types";
import { cop } from "@/lib/format";
import { TxLink } from "./TxLink";

const STATUS: Record<string, { label: string; cls: string }> = {
  pendiente: { label: "Esperando evidencia", cls: "bg-noche/5 text-noche/60" },
  en_revision: { label: "En revisión", cls: "bg-mango/30" },
  aprobado: { label: "Aprobado", cls: "bg-mar/15 text-mar" },
  liberado: { label: "Liberado ✓", cls: "bg-manglar text-white" },
};

export function MilestoneList({ project, children }: { project: Project; children?: (idx: number) => React.ReactNode }) {
  return (
    <ol className="space-y-3">
      {project.milestones.map((m, i) => {
        const s = STATUS[m.status];
        return (
          <li key={i} className="rounded-2xl border-2 border-noche/15 bg-white p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-xs font-bold text-noche/50 uppercase">Hito {i + 1}</p>
                <p className="font-display text-lg font-extrabold">{m.title}</p>
              </div>
              <div className="text-right">
                <p className="font-bold">{cop(m.amountCop)}</p>
                <span className={`chip ${s.cls}`}>{s.label}</span>
              </div>
            </div>
            {m.evidence && (
              <div className="mt-3 space-y-1 rounded-xl bg-crema p-3 text-sm">
                <p>
                  📎 <b>{m.evidence.fileName}</b> {m.evidence.via === "whatsapp" && <span className="chip bg-[#25D366]/20">vía WhatsApp</span>}
                </p>
                <p className="font-mono text-xs break-all text-noche/60">sha256: {m.evidence.sha256}</p>
                {m.evidence.compa && <p className="text-noche/80">🤖 {m.evidence.compa.message}</p>}
                <div className="flex flex-wrap gap-1">
                  <TxLink hash={m.evidence.txHash} simulated={project.simulated} label="evidencia" />
                  <TxLink hash={m.approveTx} simulated={project.simulated} label="aprobación" />
                  <TxLink hash={m.releaseTx} simulated={project.simulated} label="liberación" />
                </div>
              </div>
            )}
            {children?.(i)}
          </li>
        );
      })}
    </ol>
  );
}
