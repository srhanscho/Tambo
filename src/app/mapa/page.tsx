"use client";
import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { useDB } from "@/lib/store";
import { Mascota } from "@/components/Mascota";
import { hit } from "@/lib/audio/drums";
import { actividad, MapaAtlantico } from "@/components/MapaAtlantico";
import { IconoCaribe, Ilustracion } from "@/components/Ilustracion";
import { Icon } from "@/components/Icon";

export default function MapaPage() {
  const d = useDB();
  const [beat, setBeat] = useState<string>("");
  // Lo que suena se anuncia también por lector de pantalla.
  const [anuncio, setAnuncio] = useState("");
  const activity = (slug: string) => actividad(d, slug);
  const max = Math.max(1, ...d.orgs.map((o) => activity(o.slug)));

  function tocar(slug: string, when = 0) {
    const a = 0.3 + (activity(slug) / max) * 0.9;
    hit("tambora", when, a);
    hit("alegre", when + 0.12, a);
    const org = d.orgs.find((o) => o.slug === slug);
    setTimeout(() => {
      setBeat(slug);
      if (org) setAnuncio(`Suena ${org.name}, en ${org.municipio}. Actividad ${activity(slug)}.`);
    }, when * 1000);
    setTimeout(() => setBeat(""), when * 1000 + 250);
  }

  // Recorre el Atlántico de punta a punta: un golpe por organización, con casi medio segundo entre cada una.
  function tocarTodo() {
    setAnuncio(`Sonando todo el Atlántico: ${d.orgs.length} organizaciones.`);
    d.orgs.forEach((o, i) => tocar(o.slug, 0.6 + i * 0.45));
  }

  return (
    <div className="space-y-4">
      <div className="relative h-32 overflow-hidden rounded-[22px] lg:h-44">
        <Ilustracion nombre="magdalena" prioridad />
      </div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-4xl font-bold">El Atlántico sonando</h1>
          <p className="text-noche/70">Cada organización es un tambor en su municipio. Las que tienen más actividad suenan más fuerte.</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
        <IconoCaribe nombre="tambor-llamador" size={56} className="icono-flota -rotate-6" />
        <Mascota pose="investiga" size={112} />
        <IconoCaribe nombre="guache" size={48} className="icono-flota hidden rotate-12 sm:block" />
        <button className="btn-primary whitespace-nowrap" onClick={tocarTodo}><Icon name="music" size={18} /> Tocar el mapa</button>
        </div>
      </div>
      <div className="card relative h-[62vh] min-h-96 overflow-hidden p-0">
        <MapaAtlantico d={d} beat={beat} onPick={(slug) => tocar(slug)} className="h-full w-full" />
      </div>
      <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-label2">
        <span className="inline-flex items-center gap-1.5"><span className="inline-block h-3 w-3 rounded-full border-2 border-dashed border-mango" /> Límite del Atlántico</span>
        <span className="inline-flex items-center gap-1.5"><Image src="/ilus/tambor-alegre.webp" alt="" width={18} height={18} /> Más grande = más actividad</span>
      </p>
      <p role="status" aria-live="polite" className="sr-only">
        {anuncio}
      </p>
      <ul className="grid gap-2">
        {d.orgs.map((o) => (
          <li key={o.slug} className="card flex items-center justify-between py-3">
            <div>
              <p className="font-bold">{o.name}</p>
              <p className="text-xs text-noche/60">{o.municipio} · actividad {activity(o.slug)}</p>
            </div>
            <span className="flex items-center gap-2">
              <button className="chip" onClick={() => tocar(o.slug)} aria-label={`Tocar el tambor de ${o.name}`}>
                <Icon name="play" size={13} /> Tocar
              </button>
              <Link href={`/sello/${o.slug}`} className="chip">ver</Link>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
