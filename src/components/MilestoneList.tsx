"use client";
import type { Project } from "@/lib/types";
import { cop } from "@/lib/format";
import { TxLink } from "./TxLink";
import { Icon } from "@/components/Icon";

const STATUS: Record<string, { label: string; cls: string }> = {
  pendiente: { label: "Esperando soporte de uso", cls: "bg-noche/5 text-noche/60" },
  en_revision: { label: "Revisando el soporte", cls: "bg-mango/30" },
  aprobado: { label: "Aprobado", cls: "bg-caribe/15 text-noche" },
  liberado: { label: "Fondos entregados", cls: "bg-caribe text-noche" },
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
                <p className="text-sm font-bold text-noche/50 uppercase">Etapa {i + 1}</p>
                <p className="font-display text-lg font-bold">{m.title}</p>
              </div>
              <div className="text-right">
                <p className="font-bold">{cop(m.amountCop)}</p>
                <span className={`chip ${s.cls}`}>{s.label}</span>
              </div>
            </div>
            {m.evidence && (
              <div className="mt-3 space-y-1 rounded-xl bg-crema p-3 text-sm">
                <p className="flex flex-wrap items-center gap-1.5">
                  <Icon name="clip" size={15} /> <b>{m.evidence.fileName}</b> {m.evidence.via === "whatsapp" && <span className="chip bg-[#25D366]/20">vía WhatsApp</span>}
                </p>
                {m.evidence.compa && <p className="flex gap-1.5 text-noche/80"><Icon name="chat" size={15} className="mt-0.5" /> <span>{m.evidence.compa.message}</span></p>}
                <details>
                  <summary className="cursor-pointer text-noche/60">Detalle técnico</summary>
                  <p className="mt-1 font-mono text-xs break-all text-noche/60">Huella del archivo (sha256): {m.evidence.sha256}</p>
                  <div className="mt-1 flex flex-wrap gap-1">
                    <TxLink hash={m.evidence.txHash} simulated={project.simulated} label="registro del soporte" />
                    <TxLink hash={m.approveTx} simulated={project.simulated} label="aprobación" />
                    <TxLink hash={m.releaseTx} simulated={project.simulated} label="entrega de fondos" />
                  </div>
                </details>
              </div>
            )}
            {children?.(i)}
          </li>
        );
      })}
    </ol>
  );
}
