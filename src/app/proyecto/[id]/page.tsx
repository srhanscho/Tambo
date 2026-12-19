"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { BRAND } from "@/config/brand";
import { Drum } from "@/components/Drum";
import { PicoSeal } from "@/components/PicoSeal";
import { MilestoneList } from "@/components/MilestoneList";
import { ModeBadge } from "@/components/ModeBadge";
import { EscrowSync } from "@/components/EscrowSync";
import { TxLink } from "@/components/TxLink";
import { db, projectTotals, useDB } from "@/lib/store";
import { cop, usd, usdToCop, explorerContract, shortHash } from "@/lib/format";
import { fundEscrow } from "@/lib/escrow";
import { donationHit, play, CANCION } from "@/lib/audio/drums";

const PRESETS = [10, 25, 50, 100];

export default function ProjectPage() {
  const { id } = useParams<{ id: string }>();
  const d = useDB();
  const p = d.projects.find((x) => x.id === id);
  const [amount, setAmount] = useState(25);
  const [napa, setNapa] = useState(true);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [pulse, setPulse] = useState(0);
  const [lastHash, setLastHash] = useState("");

  if (!p) return <p>No encontramos este proyecto. <Link className="underline" href="/">Volver</Link></p>;
  const org = d.orgs.find((o) => o.slug === p.orgSlug);
  const t = projectTotals(d, p.id);
  const raisedCop = usdToCop(t.raisedUsd);
  const fill = raisedCop / p.goalCop;
  const allReleased = p.milestones.every((m) => m.status === "liberado");
  const napaUsd = napa ? Math.max(1, Math.round(amount * 0.05)) : 0;

  async function donate() {
    setBusy(true);
    setErr("");
    try {
      const r = await fundEscrow(p!, amount);
      db.addDonation({
        id: crypto.randomUUID(),
        projectId: p!.id,
        amountUsd: amount,
        napaUsd,
        txHash: r.txHash,
        at: new Date().toISOString(),
        simulated: r.simulated,
      });
      setPulse((x) => x + 1);
      donationHit(amount);
      setLastHash(r.txHash);
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
      <div className="space-y-6">
        <div className="flex flex-wrap items-center gap-2">
          {org && <PicoSeal org={org} small />}
          <ModeBadge />
        </div>
        <h1 className="font-display text-4xl leading-tight font-extrabold md:text-5xl">{p.title}</h1>
        <p className="text-noche/70">
          {org?.name} · {org?.municipio}, Atlántico
        </p>
        <p className="text-lg">{p.description}</p>

        <div className="card grid items-center gap-6 sm:grid-cols-[auto_1fr]">
          <Drum fill={fill} milestones={p.milestones} pulse={pulse} size={200} label={p.id} />
          <div className="space-y-3">
            <Row label="Meta" value={cop(p.goalCop)} />
            <Row label="Entró al escrow" value={`${cop(raisedCop)} (${usd(t.raisedUsd)})`} strong />
            <Row label="Liberado con evidencia" value={cop(t.releasedCop)} />
            <Row label="Protegido en escrow" value={cop(Math.max(0, raisedCop - t.releasedCop))} />
            <div className="flex flex-wrap gap-1 pt-1">
              {p.contractId ? (
                <a className="chip bg-mar/10 font-mono text-mar hover:underline" href={explorerContract(p.contractId)} target="_blank" rel="noreferrer">
                  escrow {shortHash(p.contractId)} ↗
                </a>
              ) : (
                <span className="chip bg-noche/5">escrow simulado</span>
              )}
              <TxLink hash={p.deployTx} simulated={p.simulated} label="creación" />
            </div>
            {allReleased && (
              <button className="btn-mango w-full" onClick={() => play(CANCION)}>
                🎶 Escuchar la canción del proyecto
              </button>
            )}
          </div>
        </div>

        <EscrowSync key={p.contractId} project={p} />

        <section className="space-y-3">
          <h2 className="font-display text-2xl font-extrabold">Hitos y evidencia</h2>
          <MilestoneList project={p} />
        </section>

        <section className="space-y-3">
          <h2 className="font-display text-2xl font-extrabold">Golpes recibidos</h2>
          <p className="text-sm text-noche/60">Cada aporte es un hash en Stellar. Sin nombres ni correos: solo el monto y el ritmo.</p>
          <ul className="grid gap-2 sm:grid-cols-2">
            {[...t.dons].reverse().map((x) => (
              <li key={x.id} className="flex items-center justify-between rounded-2xl border-2 border-noche/10 bg-white px-4 py-2">
                <div>
                  <p className="font-bold">{usd(x.amountUsd)}{x.napaUsd ? <span className="text-xs text-manglar"> + ñapa {usd(x.napaUsd)}</span> : null}</p>
                  <p className="text-xs text-noche/50">{new Date(x.at).toLocaleString("es-CO")}</p>
                </div>
                <Link href={`/ritmo/${x.txHash}`} className="chip bg-mango/30 font-bold">🥁 ritmo</Link>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
        <div className="card space-y-4">
          <h2 className="font-display text-2xl font-extrabold">Dona y hazlo sonar</h2>
          <div className="grid grid-cols-4 gap-2">
            {PRESETS.map((v) => (
              <button key={v} onClick={() => setAmount(v)} className={`rounded-2xl border-2 border-noche py-2 font-bold ${amount === v ? "bg-mango" : "bg-white"}`}>
                ${v}
              </button>
            ))}
          </div>
          <label className="block text-sm font-semibold">
            Monto en USDC
            <input className="input mt-1" type="number" min={1} value={amount} onChange={(e) => setAmount(Math.max(1, Number(e.target.value)))} />
          </label>
          <p className="text-sm text-noche/70">≈ {cop(usdToCop(amount))} a una tasa de referencia de {cop(BRAND.copPerUsd)} por dólar.</p>
          <label className="flex items-start gap-2 rounded-2xl bg-manglar/10 p-3 text-sm">
            <input type="checkbox" checked={napa} onChange={(e) => setNapa(e.target.checked)} className="mt-1" />
            <span>
              <b>Échale la ñapa:</b> suma {usd(napaUsd || Math.max(1, Math.round(amount * 0.05)))} al fondo común de {BRAND.program} para las organizaciones que vienen.
            </span>
          </label>
          <button className="btn-primary w-full text-lg" disabled={busy} onClick={donate}>
            {busy ? "Firmando…" : `🥁 Donar ${usd(amount)}`}
          </button>
          {err && <p className="text-sm text-coral">{err}</p>}
          <p className="text-xs text-noche/60">
            Tu aporte queda en un escrow de Trustless Work y solo se libera cuando {BRAND.foundation} aprueba la evidencia de cada hito. La fundación hace la verificación de donantes y emite tu certificado.
          </p>
        </div>
        {lastHash && (
          <div className="card space-y-2 bg-mango">
            <p className="font-display text-xl font-extrabold">¡Sonó! 🎉</p>
            <p className="text-sm">Tu recibo es un ritmo único generado con el hash de tu transacción.</p>
            <div className="flex gap-2">
              <Link href={`/ritmo/${lastHash}`} className="btn-ghost text-sm">Escuchar mi ritmo</Link>
              <Link href={`/certificado/${lastHash}`} className="btn-ghost text-sm">Certificado</Link>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}

function Row({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className="flex items-baseline justify-between gap-4 border-b border-dashed border-noche/15 pb-1">
      <span className="text-sm text-noche/60">{label}</span>
      <span className={strong ? "text-lg font-extrabold" : "font-bold"}>{value}</span>
    </div>
  );
}
