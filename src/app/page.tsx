"use client";
import Link from "next/link";
import { useState } from "react";
import { BRAND } from "@/config/brand";
import { Drum } from "@/components/Drum";
import { Mascota } from "@/components/Mascota";
import { PicoSeal } from "@/components/PicoSeal";
import { ModeBadge } from "@/components/ModeBadge";
import { projectTotals, useDB } from "@/lib/store";
import { cop, usdToCop } from "@/lib/format";
import { donationHit, play, CUMBIA } from "@/lib/audio/drums";

export default function Home() {
  const d = useDB();
  const [pulse, setPulse] = useState(0);
  const totalIn = d.donations.reduce((s, x) => s + x.amountUsd, 0);
  const released = d.projects.flatMap((p) => p.milestones).filter((m) => m.status === "liberado").reduce((s, m) => s + m.amountCop, 0);

  return (
    <div className="space-y-12">
      <section className="grid items-center gap-8 md:grid-cols-[1.4fr_1fr]">
        <div className="space-y-6">
          <ModeBadge />
          <p className="font-display text-lg font-semibold text-coral">¡Hola!</p>
          <h1 className="font-display text-4xl leading-tight font-bold md:text-6xl">Conoce los proyectos de tu comunidad.</h1>
          <p className="max-w-xl text-noche/80">{BRAND.pitch}</p>
          <div className="flex flex-wrap gap-3">
            <a href="#proyectos" className="btn-primary">Explorar causas</a>
            <Link href="/organizacion" className="btn-ghost">Soy una organización</Link>
          </div>
          <div className="flex flex-wrap gap-8 pt-2">
            <Stat label="Aportes registrados" value={cop(usdToCop(totalIn))} />
            <Stat label="Fondos entregados" value={cop(released)} />
            <Stat label="Organizaciones" value={String(d.orgs.length)} />
          </div>
        </div>
        <button
          className="group mx-auto flex flex-col items-center"
          aria-label="Tocar el tambor"
          onClick={() => {
            setPulse((p) => p + 1);
            donationHit(60);
            setTimeout(() => play(CUMBIA), 400);
          }}
        >
          <span className={`transition-transform duration-200 ${pulse % 2 ? "scale-105 -rotate-2" : ""}`}>
            <Mascota pose="saluda" size={160} className="md:h-[280px] md:w-[280px]" />
          </span>
          <span className="mt-2 rounded-full bg-noche px-4 py-1 text-sm font-bold text-crema group-hover:bg-coral">🔊 {BRAND.slogan}</span>
        </button>
      </section>

      <section id="proyectos" className="space-y-5">
        <h2 className="font-display text-3xl font-bold">Causas sonando</h2>
        {d.projects.length === 0 && <p className="text-noche/60">Aún no hay causas publicadas. Las organizaciones con Sello {BRAND.program} pueden crear la primera.</p>}
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {d.projects.map((p) => {
            const org = d.orgs.find((o) => o.slug === p.orgSlug);
            const t = projectTotals(d, p.id);
            const fill = usdToCop(t.raisedUsd) / p.goalCop;
            return (
              <Link key={p.id} href={`/proyecto/${p.id}`} className="card flex flex-col items-center gap-3 transition hover:-translate-y-1">
                <Drum fill={fill} milestones={p.milestones} size={150} label={p.id} />
                <div className="w-full space-y-1">
                  <p className="font-display text-xl leading-tight font-bold">{p.title}</p>
                  <p className="text-sm text-noche/70">{org?.name} · {org?.municipio}</p>
                  <div className="h-3 overflow-hidden rounded-full border-2 border-noche bg-crema">
                    <div className="h-full bg-mango" style={{ width: `${Math.min(100, fill * 100)}%` }} />
                  </div>
                  <p className="text-sm font-bold">{cop(usdToCop(t.raisedUsd))} de {cop(p.goalCop)}</p>
                </div>
                <div className="flex flex-wrap justify-center gap-1">{org && <PicoSeal org={org} small />}</div>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        {[
          ["🥁", "Tu aporte suena", "Cuando registras tu aporte suena un golpe de tambor y el tambor de la causa crece."],
          ["🎶", "Cada etapa tiene su ritmo", "Los fondos se entregan por etapas. Cuando la organización documenta en qué los usó, suena una cumbia o un mapalé."],
          ["🔎", "Puedes comprobarlo", "Tu recibo es un ritmo único. En el detalle de la transacción ves dónde quedó registrado, sin datos personales."],
        ].map(([i, t, x]) => (
          <div key={t} className="card">
            <p className="text-3xl">{i}</p>
            <p className="font-display text-xl font-bold">{t}</p>
            <p className="text-sm text-noche/70">{x}</p>
          </div>
        ))}
      </section>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="font-display text-2xl font-bold">{value}</p>
      <p className="text-xs font-semibold tracking-wide text-noche/60 uppercase">{label}</p>
    </div>
  );
}
