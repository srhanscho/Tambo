"use client";
import { Mascota } from "@/components/Mascota";
import Link from "next/link";
import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { Icon, Pill } from "@/components/Icon";
import { isPublic, projectTotals, useDB } from "@/lib/store";
import { cop, usdToCop } from "@/lib/format";
import { Ilustracion } from "@/components/Ilustracion";
import { portadaDe } from "@/lib/ilustraciones";
import { IconoCaribe } from "@/components/Ilustracion";

/** Causas: todas las campañas publicadas, con búsqueda por nombre o municipio. */
export default function Causas() {
  const d = useDB();
  // La búsqueda se puede compartir como enlace: /causas?q=soledad
  const params = useSearchParams();
  const [q, setQ] = useState(() => params.get("q") ?? "");
  const list = d.projects.filter(isPublic).filter((p) => {
    const org = d.orgs.find((o) => o.slug === p.orgSlug);
    return `${p.title} ${org?.name} ${org?.municipio}`.toLowerCase().includes(q.toLowerCase());
  });
  return (
    <div className="vista-amplia space-y-4">
      <h1 className="h-screen-title">Causas</h1>
      <input className="input" aria-label="Buscar causas" placeholder="Busca por causa, organización o municipio" value={q} onChange={(e) => setQ(e.target.value)} />
      <Link href="/mapa" className="flex h-11 items-center gap-1.5 text-sm font-bold">
        <Icon name="pin" size={16} /> Ver en el mapa del Atlántico <Icon name="right" size={16} />
      </Link>
      {list.length === 0 && (
        <div className="flex flex-col items-center gap-2 py-8 text-center">
          <div className="flex items-end gap-2"><IconoCaribe nombre="sombrero-vueltiao" size={64} className="icono-flota" /><Mascota pose="investiga" size={120} /><IconoCaribe nombre="maracas" size={64} className="icono-flota" /></div>
          <p className="font-semibold">No encontramos causas con ese nombre.</p>
          <p className="text-[15px] text-noche/60">Prueba con el municipio o con otra palabra.</p>
        </div>
      )}
      <ul className="grid gap-3 lg:grid-cols-2 lg:gap-5">
        {list.map((p) => {
          const org = d.orgs.find((o) => o.slug === p.orgSlug);
          const t = projectTotals(d, p.id);
          const pct = Math.min(100, Math.round((usdToCop(t.raisedUsd) / p.goalCop) * 100));
          return (
            <li key={p.id}>
              <Link href={`/proyecto/${p.id}`} className="soft-card flex items-center gap-3 p-3">
                <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-[16px]">
                  <Ilustracion nombre={portadaDe(p)} decorativa sizes="96px" />
                </div>
                <div className="min-w-0 flex-1 space-y-1">
                  <h2 className="font-display leading-5 font-bold">{p.title}</h2>
                  <p className="text-sm text-label2">
                    {org?.name} · {org?.municipio}
                  </p>
                  <div className="h-2 overflow-hidden rounded-full bg-noche/10">
                    <div className="h-full rounded-full bg-caribe" style={{ width: `${pct}%` }} />
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <b>{cop(usdToCop(t.raisedUsd))}</b>
                    <span>de {cop(p.goalCop)}</span>
                  </div>
                  {org?.sello && <Pill icon="seal">Sello Renova</Pill>}
                </div>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
