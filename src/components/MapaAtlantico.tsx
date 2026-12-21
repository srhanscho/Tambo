"use client";
import dynamic from "next/dynamic";
import { SinFallas } from "./SinFallas";
import type { DB } from "@/lib/types";

// Posiciones aproximadas (lon, lat) de municipios del Atlántico.
export const MUNICIPIOS: Record<string, [number, number]> = {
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

/** Cuánto suena una organización: sus aportes más los hitos que ya documentó. */
export function actividad(d: DB, slug: string) {
  const projects = d.projects.filter((p) => p.orgSlug === slug);
  const ids = projects.map((p) => p.id);
  return d.donations.filter((x) => ids.includes(x.projectId)).length + projects.flatMap((p) => p.milestones).filter((m) => m.status === "liberado").length * 2;
}

/** Mapa real del Atlántico. Leaflet solo corre en el navegador, así que se carga sin SSR. */
const MapaDinamico = dynamic(() => import("./MapaReal"), {
  ssr: false,
  loading: () => <div className="grid h-full min-h-64 w-full animate-pulse place-items-center rounded-[22px] bg-caribe/10 text-sm text-label2">Cargando el mapa…</div>,
});

/** El mapa nunca tumba la página: si falla, muestra un aviso en su lugar. */
export function MapaAtlantico(props: React.ComponentProps<typeof MapaDinamico>) {
  return (
    <SinFallas fallback={<div className="grid h-full min-h-64 w-full place-items-center rounded-[22px] bg-caribe/10 p-4 text-center text-sm text-label2">El mapa no cargó en este navegador. Las causas siguen abajo.</div>}>
      <MapaDinamico {...props} />
    </SinFallas>
  );
}
