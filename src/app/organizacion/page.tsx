"use client";
import Link from "next/link";
import { useState } from "react";
import { BRAND } from "@/config/brand";
import { PicoSeal } from "@/components/PicoSeal";
import { Mascota } from "@/components/Mascota";
import { MilestoneList } from "@/components/MilestoneList";
import { EvidenceUploader } from "@/components/EvidenceUploader";
import { ModeBadge } from "@/components/ModeBadge";
import { db, modulesDone, useDB } from "@/lib/store";
import { MODULES, type Project } from "@/lib/types";
import { cop, slugify } from "@/lib/format";
import { suggestCampaign } from "@/lib/compa";
import { deployEscrow } from "@/lib/escrow";

export default function OrgPage() {
  const d = useDB();
  const [slug, setSlug] = useState("tamboreros-del-reciclaje");
  const org = d.orgs.find((o) => o.slug === slug) ?? d.orgs[0];
  const projects = d.projects.filter((p) => p.orgSlug === org.slug);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-bold text-noche/50 uppercase">Panel de la organización</p>
          <select className="input mt-1 font-display text-2xl font-bold" value={org.slug} onChange={(e) => setSlug(e.target.value)}>
            {d.orgs.map((o) => (
              <option key={o.slug} value={o.slug}>{o.name}</option>
            ))}
          </select>
        </div>
        <div className="flex items-center gap-3">
          <ModeBadge />
          <Mascota pose={org.sello ? "corre" : "lee"} size={128} />
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="card space-y-4">
          <h2 className="font-display text-2xl font-bold">1 · Fortalecimiento {BRAND.program}</h2>
          <p className="text-sm text-noche/70">Completa los tres módulos. Al terminar, {BRAND.foundation} te entrega el Sello y tu organización queda habilitada para pedir fondos.</p>
          <ul className="space-y-2">
            {MODULES.map((m) => (
              <li key={m.key} className="flex items-center justify-between gap-3 rounded-2xl bg-crema p-3">
                <div>
                  <p className="font-bold">{m.title}</p>
                  <p className="text-xs text-noche/60">{m.desc}</p>
                </div>
                {org.modules[m.key] ? (
                  <span className="chip bg-caribe text-noche">Completado ✓</span>
                ) : (
                  <button className="btn-ghost text-sm" onClick={() => db.upsertOrg({ ...org, modules: { ...org.modules, [m.key]: true } })}>
                    Marcar completado
                  </button>
                )}
              </li>
            ))}
          </ul>
          <p className="text-sm font-bold">{modulesDone(org)}/3 módulos</p>
        </section>

        <section className="space-y-3">
          <h2 className="font-display text-2xl font-bold">2 · Habilitación</h2>
          <PicoSeal org={org} />
          {!org.sello && (
            <p className="text-sm text-noche/70">
              {modulesDone(org) === 3
                ? `¡Listo! Ahora ${BRAND.foundation} emite el sello desde su panel.`
                : "Sin picó no hay escrow: termina los módulos para recibir el sello."}{" "}
              <Link className="font-bold underline" href="/fundacion">Ir al panel de la fundación</Link>
            </p>
          )}
        </section>
      </div>

      <section className="space-y-4">
        <h2 className="font-display text-2xl font-bold">3 · Campaña</h2>
        {org.sello ? <NewCampaign orgSlug={org.slug} orgWallet={org.wallet} /> : <p className="card text-noche/60">🔒 Necesitas el Sello {BRAND.program} para crear una campaña.</p>}
      </section>

      {projects.length > 0 && (
        <section className="space-y-4">
          <h2 className="font-display text-2xl font-bold">4 · Documenta el uso de los fondos</h2>
          {projects.map((p) => (
            <div key={p.id} className="card space-y-3">
              <div className="flex items-center justify-between">
                <p className="font-display text-xl font-bold">{p.title}</p>
                <Link href={`/proyecto/${p.id}`} className="chip bg-mango/40 font-bold">Ver la causa →</Link>
              </div>
              <MilestoneList project={p}>{(i) => <EvidenceUploader project={p} idx={i} />}</MilestoneList>
            </div>
          ))}
        </section>
      )}
    </div>
  );
}

function NewCampaign({ orgSlug, orgWallet }: { orgSlug: string; orgWallet?: string }) {
  const [title, setTitle] = useState("Tambores y sonido para bailar reciclando");
  const [item, setItem] = useState("tambores y equipo de sonido");
  const [goal, setGoal] = useState(1_000_000);
  const [desc, setDesc] = useState("Los niños del barrio bailan mientras recogen residuos. Con tambores propios y un equipo de sonido pueden hacer jornadas cada sábado.");
  const [ms, setMs] = useState([
    { title: "Compra de tambores", amountCop: 500_000 },
    { title: "Equipo de sonido", amountCop: 250_000 },
    { title: "Jornada de lanzamiento y registro", amountCop: 250_000 },
  ]);
  const [compa, setCompa] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const sum = ms.reduce((s, m) => s + m.amountCop, 0);

  async function create() {
    setBusy(true);
    setErr("");
    try {
      const base: Project = {
        id: `${slugify(title)}-${Date.now().toString(36).slice(-4)}`,
        orgSlug,
        title,
        description: desc,
        goalCop: goal,
        milestones: ms.map((m) => ({ ...m, status: "pendiente" as const })),
        simulated: true,
        createdAt: new Date().toISOString(),
      };
      const r = await deployEscrow(base, orgWallet);
      db.upsertProject({ ...base, contractId: r.contractId, deployTx: r.txHash, simulated: r.simulated });
      window.location.href = `/proyecto/${base.id}`;
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="card grid gap-6 lg:grid-cols-[1fr_320px]">
      <div className="space-y-3">
        <input className="input font-bold" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Nombre del proyecto" />
        <textarea className="input min-h-20" value={desc} onChange={(e) => setDesc(e.target.value)} />
        <label className="block text-sm font-semibold">
          Meta (COP)
          <input className="input mt-1" type="number" value={goal} onChange={(e) => setGoal(Number(e.target.value))} />
        </label>
        <p className="text-sm font-bold">Etapas de entrega</p>
        {ms.map((m, i) => (
          <div key={i} className="grid grid-cols-[1fr_140px] gap-2">
            <input className="input text-sm" value={m.title} onChange={(e) => setMs(ms.map((x, j) => (j === i ? { ...x, title: e.target.value } : x)))} />
            <input className="input text-sm" type="number" value={m.amountCop} onChange={(e) => setMs(ms.map((x, j) => (j === i ? { ...x, amountCop: Number(e.target.value) } : x)))} />
          </div>
        ))}
        <p className={`text-sm ${sum === goal ? "text-noche" : "text-coral"}`}>
          Suma de etapas: {cop(sum)} {sum === goal ? "✓ cuadra con la meta" : `(la meta es ${cop(goal)})`}
        </p>
        <button className="btn-primary" disabled={busy || sum !== goal} onClick={create}>
          {busy ? "Publicando…" : "Publicar la causa"}
        </button>
        {err && <p className="text-sm text-coral">{err}</p>}
      </div>
      <div className="space-y-3 rounded-3xl bg-noche p-4 text-crema">
        <p className="font-display text-xl font-bold">🤖 {BRAND.assistant}</p>
        <p className="text-sm text-crema/80">Cuéntale qué necesitas y él te arma las etapas.</p>
        <input className="input text-noche" value={item} onChange={(e) => setItem(e.target.value)} />
        <button
          className="btn-mango w-full text-sm"
          onClick={() => {
            const s = suggestCampaign(goal, item);
            setCompa(s.message);
            setMs(s.milestones);
          }}
        >
          Pedirle ayuda a {BRAND.assistant}
        </button>
        {compa && <p className="rounded-2xl bg-crema/10 p-3 text-sm">{compa}</p>}
      </div>
    </div>
  );
}
