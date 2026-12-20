"use client";
import { useEffect, useState } from "react";
import { COLORS } from "@/config/brand";
import type { Milestone } from "@/lib/types";

/**
 * Tambor alegre en SVG. Se llena de abajo hacia arriba con lo recaudado
 * y cada franja (hito) se enciende cuando se libera.
 */
export function Drum({
  fill,
  milestones,
  size = 220,
  pulse = 0,
  label,
}: {
  fill: number; // 0..1 recaudado sobre la meta
  milestones: Milestone[];
  size?: number;
  pulse?: number; // cambia para disparar la animación de golpe
  label?: string;
}) {
  // El golpe dura mientras el último pulso no se haya apagado; el estado solo cambia desde el temporizador.
  const [settled, setSettled] = useState(0);
  const bump = pulse !== 0 && pulse !== settled;
  useEffect(() => {
    if (!pulse) return;
    const t = setTimeout(() => setSettled(pulse), 220);
    return () => clearTimeout(t);
  }, [pulse]);

  const w = 200, h = 240, top = 40, bottom = 215, bodyH = bottom - top;
  const f = Math.max(0, Math.min(1, fill));
  const n = milestones.length || 3;
  const bandColors = [COLORS.coral, COLORS.mango, COLORS.caribe, COLORS.caribe];
  const id = label?.replace(/\W/g, "") || "d";

  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      width={size}
      height={(size * h) / w}
      className={`transition-transform duration-200 ${bump ? "scale-110" : "scale-100"}`}
      role="img"
      aria-label={label ? `Tambor de ${label}: ${Math.round(f * 100)}% recaudado` : "Tambor"}
    >
      <defs>
        <clipPath id={`body-${id}`}>
          <path d={`M30 ${top} L170 ${top} L160 ${bottom} Q100 ${bottom + 18} 40 ${bottom} Z`} />
        </clipPath>
        <linearGradient id={`wood-${id}`} x1="0" x2="1">
          <stop offset="0" stopColor="#8B5A2B" />
          <stop offset="0.5" stopColor="#C68642" />
          <stop offset="1" stopColor="#8B5A2B" />
        </linearGradient>
      </defs>
      {/* cuerpo de madera */}
      <path d={`M30 ${top} L170 ${top} L160 ${bottom} Q100 ${bottom + 18} 40 ${bottom} Z`} fill={`url(#wood-${id})`} opacity={0.35} />
      <g clipPath={`url(#body-${id})`}>
        {/* franjas de hitos */}
        {milestones.map((m, i) => {
          const y0 = bottom - ((i + 1) * bodyH) / n;
          const lit = m.status === "liberado";
          return (
            <rect
              key={i}
              x={0}
              y={y0}
              width={w}
              height={bodyH / n}
              fill={bandColors[i % bandColors.length]}
              opacity={lit ? 0.95 : 0.12}
              className={lit ? "drum-lit" : ""}
            />
          );
        })}
        {/* nivel de lo recaudado */}
        <rect
          x={0}
          y={bottom + 18 - (bodyH + 18) * f}
          width={w}
          height={(bodyH + 18) * f}
          fill={COLORS.mango}
          opacity={0.45}
          style={{ transition: "all 700ms cubic-bezier(.2,1.4,.4,1)" }}
        />
      </g>
      {/* cuerdas en zigzag */}
      <path
        d={Array.from({ length: 8 }, (_, i) => {
          const x = 34 + i * 17.5;
          return `M${x} ${top + 6} L${x + 8.75} ${bottom - 12}`;
        }).join(" ") + " " + Array.from({ length: 8 }, (_, i) => {
          const x = 42.75 + i * 17.5;
          return `M${x} ${bottom - 12} L${x + 8.75} ${top + 6}`;
        }).join(" ")}
        stroke={COLORS.noche}
        strokeOpacity={0.35}
        strokeWidth={2}
        fill="none"
      />
      {/* aro y parche */}
      <ellipse cx={100} cy={top} rx={72} ry={16} fill="#F3E3C3" stroke={COLORS.noche} strokeWidth={4} />
      <ellipse cx={100} cy={top} rx={58} ry={10} fill="#FBF1DC" />
      <rect x={26} y={top + 2} width={148} height={8} rx={4} fill={COLORS.coral} />
      <path d={`M30 ${top} L170 ${top} L160 ${bottom} Q100 ${bottom + 18} 40 ${bottom} Z`} fill="none" stroke={COLORS.noche} strokeWidth={4} strokeLinejoin="round" />
    </svg>
  );
}
