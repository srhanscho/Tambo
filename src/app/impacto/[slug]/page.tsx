"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { BRAND } from "@/config/brand";
import { Icon, Pill } from "@/components/Icon";
import { Mascota } from "@/components/Mascota";
import { isPublic, modulesDone, projectTotals, useDB } from "@/lib/store";
import { cop, usdToCop } from "@/lib/format";
import { MODULES } from "@/lib/types";

// Perfil público de impacto: lo que una organización ha recibido, liberado y documentado.
// Solo muestra montos y estados agregados, nunca datos de donantes.
export default function ImpactoPage() {
  const { slug } = useParams<{ slug: string }>();
  const d = useDB();
  const org = d.orgs.find((o) => o.slug === slug);
  if (!org) return <p>Organización no encontrada.</p>;

  const projects = d.projects.filter((p) => p.orgSlug === org.slug && isPublic(p));
  const totals = projects.map((p) => ({ p, ...projectTotals(d, p.id) }));
  const raisedCop = totals.reduce((s, t) => s + usdToCop(t.raisedUsd), 0);
  const releasedCop = totals.reduce((s, t) => s + t.releasedCop, 0);
  const donors = totals.reduce((s, t) => s + t.dons.length, 0);
  const milestones = projects.flatMap((p) => p.milestones);
  const documented = milestones.filter((m) => m.evidence).length;
  const done = modulesDone(org);

  const stats = [
    { label: "Recaudado", value: cop(raisedCop) },
    { label: "Liberado con evidencia", value: cop(releasedCop) },
    { label: "Aportes", value: String(donors) },
    { label: "Hitos documentados", value: `${documented}/${milestones.length}` },
  ];

  return (
    <div className="space-y-5">
      <Link href="/causas" className="inline-flex items-center gap-1 text-sm font-semibold"><Icon name="back" size={16} /> Causas</Link>
      <header className="flex items-center gap-4">
        <Mascota pose={org.sello ? "celebra" : "lee"} size={96} alt="" />
        <div className="space-y-1">
          <h1 className="title">{org.name}</h1>
          <p className="flex items-start gap-1 text-sm text-noche/70"><Icon name="pin" size={14} className="mt-0.5 shrink-0" /> {org.municipio} · {org.focus}</p>
          {org.sello ? <Pill icon="seal">Sello {BRAND.program}</Pill> : <Pill tone="mango" icon="clock">Formación {done}/3</Pill>}
        </div>
      </header>

      <dl className="grid grid-cols-2 gap-3">
        {stats.map((s) => (
          <div key={s.label} className="soft-card p-4">
            <dt className="text-xs text-noche/60">{s.label}</dt>
            <dd className="font-display text-lg font-bold">{s.value}</dd>
          </div>
        ))}
      </dl>

      <section className="card space-y-2">
        <h2 className="font-display font-bold">Formación {BRAND.program}</h2>
        <ul className="space-y-1 text-sm">
          {MODULES.map((m) => (
            <li key={m.key} className="flex items-center gap-2">
              <Icon name={org.modules[m.key] ? "check" : "clock"} size={16} className={org.modules[m.key] ? "text-caribe" : "text-noche/40"} />
              {m.title}
            </li>
          ))}
        </ul>
      </section>

      <section className="space-y-2">
        <h2 className="font-display font-bold">Proyectos</h2>
        {totals.length === 0 && <p className="text-sm text-noche/60">Todavía no tiene campañas abiertas.</p>}
        {totals.map(({ p, releasedCop: rel }) => (
          <Link key={p.id} href={`/proyecto/${p.id}`} className="soft-card block space-y-2 p-4">
            <b className="block">{p.title}</b>
            <div className="h-2 overflow-hidden rounded-full bg-noche/10" role="progressbar" aria-valuemin={0} aria-valuemax={p.goalCop} aria-valuenow={rel} aria-label="Liberado">
              <div className="h-full bg-caribe" style={{ width: `${Math.min(100, (rel / p.goalCop) * 100)}%` }} />
            </div>
            <span className="text-xs text-noche/60">{cop(rel)} liberados de {cop(p.goalCop)}</span>
          </Link>
        ))}
      </section>

      {org.sello && <Link href={`/sello/${org.slug}`} className="btn-ghost">Verificar sello en Stellar</Link>}
    </div>
  );
}
