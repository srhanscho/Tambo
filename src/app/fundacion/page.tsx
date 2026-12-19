"use client";
import Link from "next/link";
import { useState } from "react";
import { BRAND } from "@/config/brand";
import { PicoSeal } from "@/components/PicoSeal";
import { Mascota } from "@/components/Mascota";
import { ModeBadge } from "@/components/ModeBadge";
import { TxLink } from "@/components/TxLink";
import { db, modulesDone, projectTotals, useDB } from "@/lib/store";
import { cop, usd, usdToCop } from "@/lib/format";
import { emitirSello } from "@/lib/stellar/sello";
import { getMode, approveMilestone, releaseMilestone } from "@/lib/escrow";
import { STELLAR } from "@/lib/stellar/config";
import { play, milestonePattern, CANCION } from "@/lib/audio/drums";
import type { Project } from "@/lib/types";

export default function FundacionPage() {
  const d = useDB();
  const [busy, setBusy] = useState("");
  const [err, setErr] = useState("");
  const queue = d.projects.flatMap((p) => p.milestones.map((m, i) => ({ p, m, i }))).filter((x) => x.m.status === "en_revision");
  const napaTotal = d.donations.reduce((s, x) => s + x.napaUsd, 0);
  const inTotal = d.donations.reduce((s, x) => s + x.amountUsd, 0);

  async function sello(slug: string) {
    const org = d.orgs.find((o) => o.slug === slug)!;
    setBusy(slug);
    setErr("");
    try {
      const mode = await getMode();
      const issuer = mode.address ? STELLAR.foundation || mode.address : null;
      const s = await emitirSello(org, issuer);
      db.upsertOrg({ ...org, sello: s });
      play(milestonePattern(1));
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setBusy("");
    }
  }

  async function aprobar(p: Project, i: number) {
    setBusy(`${p.id}-${i}`);
    setErr("");
    try {
      const a = await approveMilestone(p, i);
      const r = await releaseMilestone(p, i);
      const milestones = p.milestones.map((m, j) => (j === i ? { ...m, status: "liberado" as const, approveTx: a.txHash, releaseTx: r.txHash } : m));
      db.upsertProject({ ...p, milestones });
      const done = milestones.every((m) => m.status === "liberado");
      await play(milestonePattern(i));
      if (done) await play(CANCION);
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setBusy("");
    }
  }

  function rechazar(p: Project, i: number) {
    db.upsertProject({ ...p, milestones: p.milestones.map((m, j) => (j === i ? { ...m, status: "pendiente" as const, evidence: undefined } : m)) });
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-bold text-noche/50 uppercase">Panel de {BRAND.foundation}</p>
          <h1 className="font-display text-4xl font-bold">Fundación</h1>
        </div>
        <div className="flex items-center gap-2">
          <ModeBadge />
          <button className="btn-ghost text-xs" onClick={() => confirmReset()}>Reiniciar demo</button>
        </div>
      </div>
      {err && <p className="card border-coral text-coral">{err}</p>}

      <div className="grid gap-4 sm:grid-cols-3">
        <Kpi label="Aportes registrados" value={cop(usdToCop(inTotal))} />
        <Kpi label="Fondo común (ñapas)" value={usd(napaTotal)} />
        <Kpi label="Soportes por revisar" value={String(queue.length)} />
      </div>

      <section className="space-y-3">
        <h2 className="font-display text-2xl font-bold">Soportes de uso por revisar</h2>
        {queue.length === 0 && (
          <div className="card flex items-center gap-4">
            <Mascota pose="duerme" size={128} />
            <div>
              <p className="font-display text-xl font-bold">Sin novedades</p>
              <p className="text-noche/70">No hay soportes por revisar. Todo al día.</p>
            </div>
          </div>
        )}
        {queue.map(({ p, m, i }) => {
          const org = d.orgs.find((o) => o.slug === p.orgSlug);
          const t = projectTotals(d, p.id);
          const enough = usdToCop(t.raisedUsd) - t.releasedCop >= m.amountCop;
          return (
            <div key={`${p.id}-${i}`} className="card grid gap-4 md:grid-cols-[1fr_300px]">
              <div className="space-y-2">
                <p className="text-sm text-noche/60">{org?.name} · <Link className="underline" href={`/proyecto/${p.id}`}>{p.title}</Link></p>
                <p className="font-display text-xl font-bold">Etapa {i + 1}: {m.title} · {cop(m.amountCop)}</p>
                {m.evidence && (
                  <>
                    <p className="text-sm">📎 {m.evidence.fileName} {m.evidence.via === "whatsapp" && "· vía WhatsApp"} · factura por {cop(m.evidence.declaredAmount || 0)}</p>
                    <p className="font-mono text-xs break-all text-noche/50">sha256: {m.evidence.sha256}</p>
                    <TxLink hash={m.evidence.txHash} simulated={p.simulated} label="evidencia" />
                  </>
                )}
                {!enough && <p className="text-sm text-coral">Ojo: todavía no hay aportes suficientes para entregar esta etapa.</p>}
                <div className="flex gap-2 pt-2">
                  <button className="btn-primary" disabled={!!busy} onClick={() => aprobar(p, i)}>
                    {busy === `${p.id}-${i}` ? "Firmando…" : "✓ Aprobar y entregar fondos"}
                  </button>
                  <button className="btn-ghost" disabled={!!busy} onClick={() => rechazar(p, i)}>Pedir otro soporte</button>
                </div>
              </div>
              {m.evidence?.compa && (
                <div className="space-y-2 rounded-3xl bg-noche p-4 text-crema">
                  <p className="font-display text-lg font-bold">🤖 {BRAND.assistant} revisó</p>
                  <p className="text-sm">{m.evidence.compa.message}</p>
                  <ul className="space-y-1 text-xs">
                    {m.evidence.compa.checks.map((c) => (
                      <li key={c.label}>{c.ok ? "✅" : "⚠️"} {c.label}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          );
        })}
      </section>

      <section className="space-y-3">
        <h2 className="font-display text-2xl font-bold">Sellos {BRAND.program}</h2>
        <div className="grid gap-4 md:grid-cols-2">
          {d.orgs.map((o) => (
            <div key={o.slug} className="space-y-2">
              <PicoSeal org={o} />
              {o.sello ? (
                <div className="flex flex-wrap gap-2">
                  <TxLink hash={o.sello.txHash === "seed" ? undefined : o.sello.txHash} simulated={o.sello.simulated} label="sello" />
                  <Link href={`/sello/${o.slug}`} className="chip bg-mango/40 font-bold">Verificar →</Link>
                </div>
              ) : (
                <button className="btn-mango text-sm" disabled={modulesDone(o) < 3 || busy === o.slug} onClick={() => sello(o.slug)}>
                  {modulesDone(o) < 3 ? `Faltan módulos (${modulesDone(o)}/3)` : busy === o.slug ? "Emitiendo…" : "🔊 Emitir Sello en Stellar"}
                </button>
              )}
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="font-display text-2xl font-bold">Certificados de donación</h2>
        <p className="text-sm text-noche/60">La fundación verifica al donante por fuera de la cadena (prevención de lavado) y emite el certificado con el hash como soporte.</p>
        <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {d.donations.map((x) => (
            <li key={x.id} className="flex items-center justify-between rounded-2xl border-2 border-noche/10 bg-white px-4 py-2 text-sm">
              <span className="font-bold">{usd(x.amountUsd)}</span>
              <Link href={`/certificado/${x.txHash}`} className="chip bg-caribe/10 text-noche">Certificado</Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

function confirmReset() {
  // Sin diálogos del navegador: un segundo clic en 3 s confirma.
  const w = window as unknown as { __reset?: number };
  if (w.__reset && Date.now() - w.__reset < 3000) {
    db.resetDemo();
    w.__reset = 0;
  } else {
    w.__reset = Date.now();
  }
}

function Kpi({ label, value }: { label: string; value: string }) {
  return (
    <div className="card">
      <p className="font-display text-3xl font-bold">{value}</p>
      <p className="text-xs font-semibold tracking-wide text-noche/60 uppercase">{label}</p>
    </div>
  );
}
