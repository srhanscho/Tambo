import Image from "next/image";
import type { Milestone, MilestoneStatus } from "@/lib/types";
import { COLORS } from "@/config/brand";

const RING: Record<MilestoneStatus, string> = {
  pendiente: COLORS.coral,
  en_revision: COLORS.mango,
  aprobado: COLORS.caribe,
  liberado: COLORS.caribe,
};

/**
 * El tambor ilustrado de Tambó rodeado por un anillo de progreso: cada tramo del anillo es un hito.
 * Coral = bloqueado, Mango = en revisión, Caribe = liberado.
 */
export function DrumHitos({ milestones, size = 128 }: { milestones: Milestone[]; size?: number }) {
  const liberados = milestones.filter((m) => m.status === "liberado").length;
  const total = Math.max(1, milestones.length);
  const r = 46;
  const C = 2 * Math.PI * r;
  const hueco = milestones.length > 1 ? 4 : 0;
  const tramo = C / total;
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }} role="img" aria-label={`Progreso por hitos: ${liberados} de ${milestones.length} liberados`}>
      <svg viewBox="0 0 100 100" className="absolute inset-0 -rotate-90" aria-hidden="true">
        <circle cx={50} cy={50} r={r} fill="none" stroke="currentColor" strokeOpacity={0.08} strokeWidth={6} />
        {milestones.map((m, i) => (
          <circle
            key={i}
            cx={50}
            cy={50}
            r={r}
            fill="none"
            stroke={RING[m.status]}
            strokeWidth={6}
            strokeLinecap="round"
            strokeDasharray={`${Math.max(0, tramo - hueco)} ${C}`}
            strokeDashoffset={-i * tramo}
            opacity={m.status === "pendiente" ? 0.55 : 1}
          />
        ))}
      </svg>
      <Image src="/ilus/tambor-anillos.webp" alt="" width={size} height={size} className="absolute inset-[13%] h-[74%] w-[74%] object-contain drop-shadow-[0_4px_10px_#18133722]" />
    </div>
  );
}

export const STATUS_UI: Record<MilestoneStatus, { label: string; icon: "lock" | "clock" | "check"; color: string }> = {
  pendiente: { label: "Bloqueado", icon: "lock", color: COLORS.coral },
  en_revision: { label: "En revisión", icon: "clock", color: COLORS.mango },
  aprobado: { label: "Aprobado", icon: "check", color: COLORS.caribe },
  liberado: { label: "Liberado", icon: "check", color: COLORS.caribe },
};
