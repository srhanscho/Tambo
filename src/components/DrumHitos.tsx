import type { Milestone, MilestoneStatus } from "@/lib/types";
import { COLORS } from "@/config/brand";

const RING: Record<MilestoneStatus, string> = {
  pendiente: COLORS.coral,
  en_revision: COLORS.mango,
  aprobado: COLORS.caribe,
  liberado: COLORS.caribe,
};

/**
 * El tambor visto desde arriba: cada anillo del parche es un hito.
 * Coral = bloqueado, Mango = en revisión, Caribe = liberado.
 */
export function DrumHitos({ milestones, size = 128 }: { milestones: Milestone[]; size?: number }) {
  const rings = milestones.slice(0, 3);
  const radii = [50, 36, 22];
  const allDone = milestones.every((m) => m.status === "liberado");
  return (
    <svg width={size} height={(size * 136) / 128} viewBox="0 0 128 136" role="img" aria-label={`Progreso por hitos: ${milestones.filter((m) => m.status === "liberado").length} de ${milestones.length} liberados`}>
      <g stroke={COLORS.noche} strokeWidth={2.6}>
        <path fill={COLORS.mango} d="M7 60L19 109Q63 138 109 109L121 60Z" />
        <path fill="none" d="M11 76L32 112L43 83L63 121L84 84L97 111L117 74" />
        <ellipse cx={64} cy={58} rx={58} ry={49} fill={COLORS.crema} />
      </g>
      <g transform="translate(64 58) scale(1 .84)" fill="none" strokeWidth={10}>
        {rings.map((m, i) => (
          <circle key={i} r={radii[i]} stroke={RING[m.status]} strokeDasharray={m.status === "en_revision" ? "7 3" : undefined} />
        ))}
      </g>
      {allDone ? (
        <path d="M56 58L62 64L73 52" fill="none" stroke={COLORS.noche} strokeWidth={4} strokeLinecap="round" />
      ) : (
        <circle cx={64} cy={58} r={5} fill={COLORS.noche} />
      )}
    </svg>
  );
}

export const STATUS_UI: Record<MilestoneStatus, { label: string; icon: "lock" | "clock" | "check"; color: string }> = {
  pendiente: { label: "Bloqueado", icon: "lock", color: COLORS.coral },
  en_revision: { label: "En revisión", icon: "clock", color: COLORS.mango },
  aprobado: { label: "Aprobado", icon: "check", color: COLORS.caribe },
  liberado: { label: "Liberado", icon: "check", color: COLORS.caribe },
};
