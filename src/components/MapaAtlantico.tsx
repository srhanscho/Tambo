import { COLORS } from "@/config/brand";
import type { DB } from "@/lib/types";

// Posiciones aproximadas (lon, lat) de municipios del Atlántico.
const MUNICIPIOS: Record<string, [number, number]> = {
  Barranquilla: [-74.8, 10.96],
  "Puerto Colombia": [-74.95, 10.99],
  Soledad: [-74.77, 10.91],
  Malambo: [-74.77, 10.86],
  Galapa: [-74.88, 10.9],
  Tubará: [-74.98, 10.87],
  "Juan de Acosta": [-75.04, 10.83],
  Baranoa: [-74.92, 10.79],
  Usiacurí: [-74.98, 10.74],
  "Santo Tomás": [-74.75, 10.76],
  Sabanagrande: [-74.76, 10.79],
  Sabanalarga: [-74.92, 10.63],
  Ponedera: [-74.75, 10.64],
  Luruaco: [-75.14, 10.61],
  Repelón: [-75.13, 10.49],
  Manatí: [-74.96, 10.45],
  "Campo de la Cruz": [-74.88, 10.38],
};
const X = (lon: number) => ((lon + 75.25) / 0.6) * 500 + 30;
const Y = (lat: number) => ((11.05 - lat) / 0.72) * 560 + 20;

/** Cuánto suena una organización: sus aportes más los hitos que ya documentó. */
export function actividad(d: DB, slug: string) {
  const projects = d.projects.filter((p) => p.orgSlug === slug);
  const ids = projects.map((p) => p.id);
  return d.donations.filter((x) => ids.includes(x.projectId)).length + projects.flatMap((p) => p.milestones).filter((m) => m.status === "liberado").length * 2;
}

/** Mapa del Atlántico con un tambor por organización. Sin `onPick` es solo una ilustración. */
export function MapaAtlantico({ d, beat = "", onPick, labels = true, className = "" }: { d: DB; beat?: string; onPick?: (slug: string) => void; labels?: boolean; className?: string }) {
  const max = Math.max(1, ...d.orgs.map((o) => actividad(d, o.slug)));
  return (
    <svg viewBox="0 0 560 600" className={className} role={onPick ? undefined : "img"} aria-label={onPick ? undefined : "Mapa del Atlántico con un tambor por organización"}>
      <text x={40} y={40} className="font-display" fontSize={22} fill={COLORS.caribe} opacity={0.6}>Mar Caribe</text>
      <path d="M60 140 C140 60 260 30 380 40 L470 110 L520 330 L470 470 L400 560 L300 580 L210 520 L150 420 L120 300 Z" fill={COLORS.crema} stroke={COLORS.noche} strokeWidth={3} />
      <path d="M470 110 C490 250 500 380 420 580" stroke={COLORS.caribe} strokeWidth={10} fill="none" opacity={0.5} />
      <text x={480} y={260} fontSize={12} fill={COLORS.caribe} transform="rotate(80 480 260)">Río Magdalena</text>
      {Object.entries(MUNICIPIOS).map(([n, [lon, lat]]) => (
        <g key={n}>
          <circle cx={X(lon)} cy={Y(lat)} r={3} fill={COLORS.noche} opacity={0.4} />
          {labels && <text x={X(lon) + 6} y={Y(lat) + 4} fontSize={10} fill={COLORS.noche} opacity={0.55}>{n}</text>}
        </g>
      ))}
      {d.orgs.map((o) => {
        const pos = MUNICIPIOS[o.municipio] || MUNICIPIOS.Barranquilla;
        const a = actividad(d, o.slug) / max;
        const r = 14 + a * 16;
        return (
          <g key={o.slug} className={onPick && "cursor-pointer"} onClick={onPick && (() => onPick(o.slug))}>
            <circle cx={X(pos[0])} cy={Y(pos[1])} r={r + (beat === o.slug ? 12 : 0)} fill={COLORS.coral} opacity={0.25} style={{ transition: "r 200ms" }} />
            <text x={X(pos[0])} y={Y(pos[1]) + 7} textAnchor="middle" fontSize={r}>🥁</text>
          </g>
        );
      })}
    </svg>
  );
}
