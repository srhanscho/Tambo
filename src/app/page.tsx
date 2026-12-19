"use client";
import Link from "next/link";
import { useState } from "react";
import { BRAND } from "@/config/brand";
import { Drum } from "@/components/Drum";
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
      <section className="grid items-center gap-8 md:grid-cols-[1.3fr_1fr]">
        <div className="space-y-5">
          <ModeBadge />
          <h1 className="font-display text-5xl leading-[0.95] font-extrabold md:text-7xl">
            {BRAND.slogan}
            <span className="text-coral">.</span>
          </h1>
          <p className="max-w-xl text-lg text-noche/80">{BRAND.pitch}</p>
          <div className="flex flex-wrap gap-3">
            <a href="#proyectos" className="btn-primary">Donar a un proyecto</a>
            <Link href="/organizacion" className="btn-ghost">Soy una organización</Link>
          </div>
          <div className="flex flex-wrap gap-6 pt-2">
            <Stat label="Entró a escrow" value={cop(usdToCop(totalIn))} />
            <Stat label="Liberado con evidencia" value={cop(released)} />
            <Stat label="Organizaciones" value={String(d.orgs.length)} />
          </div>
        </div>
        <button
          className="group mx-auto flex flex-col items-center"
          onClick={() => {
            setPulse((p) => p + 1);
            donationHit(60);
            setTimeout(() => play(CUMBIA), 400);
          }}
        >
          <Drum fill={0.62} milestones={[{ title: "", amountCop: 1, status: "liberado" }, { title: "", amountCop: 1, status: "liberado" }, { title: "", amountCop: 1, status: "pendiente" }]} size={300} pulse={pulse} label="inicio" />
          <span className="mt-2 rounded-full bg-noche px-4 py-1 text-sm font-bold text-crema group-hover:bg-coral">🔊 Tócalo</span>
        </button>
      </section>

      <section id="proyectos" className="space-y-5">
        <h2 className="font-display text-3xl font-extrabold">Proyectos sonando</h2>
        {d.projects.length === 0 && <p className="text-noche/60">Aún no hay campañas. Las organizaciones con Sello {BRAND.program} pueden crear la primera.</p>}
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {d.projects.map((p) => {
            const org = d.orgs.find((o) => o.slug === p.orgSlug);
            const t = projectTotals(d, p.id);
            const fill = usdToCop(t.raisedUsd) / p.goalCop;
            return (
              <Link key={p.id} href={`/proyecto/${p.id}`} className="card flex flex-col items-center gap-3 transition hover:-translate-y-1">
                <Drum fill={fill} milestones={p.milestones} size={150} label={p.id} />
                <div className="w-full space-y-1">
                  <p className="font-display text-xl leading-tight font-extrabold">{p.title}</p>
                  <p className="text-sm text-noche/70">{org?.name} · {org?.municipio}</p>
                  <div className="h-3 overflow-hidden rounded-full border-2 border-noche bg-crema">
                    <div className="h-full bg-mango" style={{ width: `${Math.min(100, fill * 100)}%` }} />
                  </div>
                  <p className="text-sm font-bold">{cop(usdToCop(t.raisedUsd))} de {cop(p.goalCop)}</p>
                </div>
                {org && <PicoSeal org={org} small />}
              </Link>
            );
          })}
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        {[
          ["🥁", "Cada donación suena", "Entra al escrow en Stellar, suena un golpe de tambor y el tambor del proyecto crece."],
          ["🎶", "Cada hito tiene su ritmo", "Cuando la fundación aprueba la evidencia se liberan los fondos y suena una cumbia o un mapalé."],
          ["🔎", "Todo se puede verificar", "Tu recibo es un ritmo único hecho con el hash de tu transacción. Ningún dato personal va a la cadena."],
        ].map(([i, t, x]) => (
          <div key={t} className="card">
            <p className="text-3xl">{i}</p>
            <p className="font-display text-xl font-extrabold">{t}</p>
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
      <p className="font-display text-2xl font-extrabold">{value}</p>
      <p className="text-xs font-semibold tracking-wide text-noche/60 uppercase">{label}</p>
    </div>
  );
}
