"use client";
import Link from "next/link";
import { useState } from "react";
import { useDB } from "@/lib/store";
import { Mascota } from "@/components/Mascota";
import { hit } from "@/lib/audio/drums";
import { COLORS } from "@/config/brand";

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

export default function MapaPage() {
  const d = useDB();
  const [beat, setBeat] = useState<string>("");
  const activity = (slug: string) => {
    const ids = d.projects.filter((p) => p.orgSlug === slug).map((p) => p.id);
    return d.donations.filter((x) => ids.includes(x.projectId)).length + d.projects.filter((p) => p.orgSlug === slug).flatMap((p) => p.milestones).filter((m) => m.status === "liberado").length * 2;
  };
  const max = Math.max(1, ...d.orgs.map((o) => activity(o.slug)));

  function tocar(slug: string, when = 0) {
    const a = 0.3 + (activity(slug) / max) * 0.9;
    hit("tambora", when, a);
    hit("alegre", when + 0.12, a);
    setTimeout(() => setBeat(slug), when * 1000);
    setTimeout(() => setBeat(""), when * 1000 + 250);
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-4xl font-bold">El Atlántico sonando</h1>
          <p className="text-noche/70">Cada organización es un tambor en su municipio. Las que tienen más actividad suenan más fuerte.</p>
        </div>
        <div className="flex items-center gap-3">
        <Mascota pose="investiga" size={112} />
        <button className="btn-primary" onClick={() => d.orgs.forEach((o, i) => tocar(o.slug, i * 0.45))}>🔊 Tocar el mapa</button>
        </div>
      </div>
      <div className="card overflow-hidden p-0">
        <svg viewBox="0 0 560 600" className="mx-auto h-auto max-h-[70vh] w-full bg-caribe/10">
          <text x={40} y={40} className="font-display" fontSize={22} fill={COLORS.caribe} opacity={0.6}>Mar Caribe</text>
          <path d="M60 140 C140 60 260 30 380 40 L470 110 L520 330 L470 470 L400 560 L300 580 L210 520 L150 420 L120 300 Z" fill={COLORS.crema} stroke={COLORS.noche} strokeWidth={3} />
          <path d="M470 110 C490 250 500 380 420 580" stroke={COLORS.caribe} strokeWidth={10} fill="none" opacity={0.5} />
          <text x={480} y={260} fontSize={12} fill={COLORS.caribe} transform="rotate(80 480 260)">Río Magdalena</text>
          {Object.entries(MUNICIPIOS).map(([n, [lon, lat]]) => (
            <g key={n}>
              <circle cx={X(lon)} cy={Y(lat)} r={3} fill={COLORS.noche} opacity={0.4} />
              <text x={X(lon) + 6} y={Y(lat) + 4} fontSize={10} fill={COLORS.noche} opacity={0.55}>{n}</text>
            </g>
          ))}
          {d.orgs.map((o) => {
            const pos = MUNICIPIOS[o.municipio] || MUNICIPIOS.Barranquilla;
            const a = activity(o.slug) / max;
            const r = 14 + a * 16;
            return (
              <g key={o.slug} className="cursor-pointer" onClick={() => tocar(o.slug)}>
                <circle cx={X(pos[0])} cy={Y(pos[1])} r={r + (beat === o.slug ? 12 : 0)} fill={COLORS.coral} opacity={0.25} style={{ transition: "r 200ms" }} />
                <text x={X(pos[0])} y={Y(pos[1]) + 7} textAnchor="middle" fontSize={r}>🥁</text>
              </g>
            );
          })}
        </svg>
      </div>
      <ul className="grid gap-2 sm:grid-cols-3">
        {d.orgs.map((o) => (
          <li key={o.slug} className="card flex items-center justify-between py-3">
            <div>
              <p className="font-bold">{o.name}</p>
              <p className="text-xs text-noche/60">{o.municipio} · actividad {activity(o.slug)}</p>
            </div>
            <Link href={`/sello/${o.slug}`} className="chip">ver</Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
