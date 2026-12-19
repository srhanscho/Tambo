"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { BRAND } from "@/config/brand";
import { Drum } from "@/components/Drum";
import { Mascota } from "@/components/Mascota";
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
type Step = "elegir" | "revisar" | "pendiente" | "confirmado" | "error";

export default function ProjectPage() {
  const { id } = useParams<{ id: string }>();
  const d = useDB();
  const p = d.projects.find((x) => x.id === id);
  const [amount, setAmount] = useState(25);
  const [napa, setNapa] = useState(true);
  const [step, setStep] = useState<Step>("elegir");
  const [err, setErr] = useState("");
  const [pulse, setPulse] = useState(0);
  const [lastHash, setLastHash] = useState("");

  if (!p) return <p>No encontramos esta causa. <Link className="underline" href="/">Volver a las causas</Link></p>;
  const org = d.orgs.find((o) => o.slug === p.orgSlug);
  const t = projectTotals(d, p.id);
  const raisedCop = usdToCop(t.raisedUsd);
  const fill = raisedCop / p.goalCop;
  const released = p.milestones.filter((m) => m.status === "liberado").length;
  const allReleased = released === p.milestones.length;
  const napaUsd = napa ? Math.max(1, Math.round(amount * 0.05)) : 0;

  async function confirmar() {
    setStep("pendiente");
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
      setStep("confirmado");
    } catch (e) {
      setErr((e as Error).message);
      setStep("error");
    }
  }

  // Una sola mascota por pantalla, según el momento.
  const pose = step === "confirmado" ? "abraza" : allReleased ? "celebra" : released > 0 ? "riega" : null;

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
      <div className="space-y-6">
        <div className="flex flex-wrap items-center gap-2">
          {org && <PicoSeal org={org} small />}
          <ModeBadge />
        </div>
        <div className="flex items-start gap-4">
          <div className="flex-1 space-y-2">
            <h1 className="title md:text-5xl md:leading-[1.1]">{p.title}</h1>
            <p className="text-sm text-noche/70">
              {org?.name} · {org?.municipio}, Atlántico
            </p>
          </div>
          {pose && pose !== "abraza" && <Mascota pose={pose} size={128} className="hidden sm:block" />}
        </div>
        <p>{p.description}</p>

        <div className="card grid items-center gap-6 sm:grid-cols-[auto_1fr]">
          <Drum fill={fill} milestones={p.milestones} pulse={pulse} size={200} label={p.id} />
          <div className="space-y-3">
            <Row label="Meta" value={cop(p.goalCop)} />
            <Row label="Aportes registrados" value={cop(raisedCop)} strong />
            <Row label="Fondos entregados" value={cop(t.releasedCop)} />
            <Row label="Protegidos, por entregar" value={cop(Math.max(0, raisedCop - t.releasedCop))} />
            <Row label="Uso documentado" value={`${p.milestones.filter((m) => m.evidence).length} de ${p.milestones.length} etapas`} />
            {allReleased && (
              <button className="btn-primary w-full" onClick={() => play(CANCION)}>
                🎶 Escuchar la canción de la causa
              </button>
            )}
            <details className="text-sm">
              <summary className="cursor-pointer text-noche/60">Detalle técnico</summary>
              <div className="mt-2 flex flex-wrap gap-1">
                {p.contractId ? (
                  <a className="chip bg-caribe/15 font-mono hover:underline" href={explorerContract(p.contractId)} target="_blank" rel="noreferrer">
                    escrow {shortHash(p.contractId)} ↗
                  </a>
                ) : (
                  <span className="chip bg-noche/5">escrow simulado</span>
                )}
                <TxLink hash={p.deployTx} simulated={p.simulated} label="creación" />
              </div>
            </details>
          </div>
        </div>

        <EscrowSync key={p.contractId} project={p} />

        <section className="space-y-3">
          <h2 className="font-display text-2xl font-bold">Etapas y uso documentado</h2>
          <MilestoneList project={p} />
        </section>

        <section className="space-y-3">
          <h2 className="font-display text-2xl font-bold">Aportes recibidos</h2>
          <p className="text-sm text-noche/60">Solo mostramos el monto y su ritmo. Nunca nombres ni correos.</p>
          <ul className="grid gap-2 sm:grid-cols-2">
            {[...t.dons].reverse().map((x) => (
              <li key={x.id} className="flex items-center justify-between rounded-2xl border-2 border-noche/10 bg-white px-4 py-2">
                <div>
                  <p className="font-bold">
                    {usd(x.amountUsd)}
                    {x.napaUsd ? <span className="text-sm font-normal"> + ñapa {usd(x.napaUsd)}</span> : null}
                  </p>
                  <p className="text-sm text-noche/50">{new Date(x.at).toLocaleString("es-CO")}</p>
                </div>
                <Link href={`/ritmo/${x.txHash}`} className="chip bg-mango/40 font-bold">🥁 Ver recibo</Link>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
        {step === "confirmado" ? (
          <div className="card space-y-3 text-center">
            <Mascota pose="abraza" size={144} className="mx-auto" />
            <p className="font-display text-2xl font-bold">¡Gracias!</p>
            <p>
              Gracias por aportar a <b>{p.title}</b>. Tu aporte de {usd(amount)} quedó registrado y se entregará por etapas.
            </p>
            <Link href={`/ritmo/${lastHash}`} className="btn-primary w-full">Ver recibo</Link>
            <div className="flex justify-center gap-2 text-sm">
              <Link href={`/certificado/${lastHash}`} className="underline">Certificado</Link>
              <span>·</span>
              <button className="underline" onClick={() => setStep("elegir")}>Hacer otro aporte</button>
            </div>
          </div>
        ) : step === "pendiente" ? (
          <div className="card space-y-3 text-center">
            <p className="font-display text-xl font-bold">Estamos verificando tu aporte</p>
            <p className="text-sm text-noche/70">Confirma la firma en tu wallet si te la pide.</p>
            <button className="btn-ghost w-full" disabled>Consultar estado</button>
          </div>
        ) : step === "error" ? (
          <div className="card space-y-3 text-center">
            <p className="font-display text-xl font-bold">No pudimos consultar el estado del pago</p>
            <p className="text-sm text-noche/70">{err}</p>
            <button className="btn-primary w-full" onClick={confirmar}>Volver a consultar</button>
            <button className="text-sm underline" onClick={() => setStep("elegir")}>Cambiar el aporte</button>
          </div>
        ) : step === "revisar" ? (
          <div className="card space-y-4">
            <h2 className="font-display text-2xl font-bold">Revisa tu aporte</h2>
            <dl className="space-y-2 text-sm">
              <Row label="Destinatario" value={org?.name || ""} />
              <Row label="Causa" value={p.title} />
              <Row label="Aporte" value={`${usd(amount)} USDC`} strong />
              <Row label="Equivale a" value={`≈ ${cop(usdToCop(amount))}`} />
              {napaUsd > 0 && <Row label={`Ñapa para ${BRAND.program}`} value={`${usd(napaUsd)} USDC`} />}
              <Row label="Comisión de Tambó" value="$0" />
              <Row label="Costo de red Stellar" value="menos de $0,01" />
              <Row label="Total" value={`${usd(amount + napaUsd)} USDC`} strong />
            </dl>
            <p className="text-sm text-noche/70">
              Tu aporte queda protegido y {BRAND.foundation} lo entrega por etapas, cuando la organización documenta en qué lo usó.
            </p>
            <button className="btn-primary w-full" onClick={confirmar}>Confirmar aporte</button>
            <button className="btn-ghost w-full" onClick={() => setStep("elegir")}>Cambiar</button>
          </div>
        ) : (
          <div className="card space-y-4">
            <div className="flex items-center gap-3">
              <Mascota pose="ahorra" size={72} />
              <div>
                <h2 className="font-display text-xl font-bold">Elige tu aporte</h2>
                <p className="text-sm text-noche/60">{p.title}</p>
              </div>
            </div>
            <div className="grid grid-cols-4 gap-2">
              {PRESETS.map((v) => (
                <button key={v} onClick={() => setAmount(v)} className={`h-[52px] rounded-2xl border-2 border-noche font-bold ${amount === v ? "bg-mango" : "bg-white"}`}>
                  ${v}
                </button>
              ))}
            </div>
            <label className="block text-sm font-semibold">
              Monto en USDC (dólares digitales)
              <input className="input mt-1" type="number" min={1} value={amount} onChange={(e) => setAmount(Math.max(1, Number(e.target.value)))} />
            </label>
            <p className="text-sm text-noche/70">≈ {cop(usdToCop(amount))} con una tasa de referencia de {cop(BRAND.copPerUsd)} por dólar.</p>
            <label className="flex items-start gap-2 rounded-2xl bg-caribe/15 p-3 text-sm">
              <input type="checkbox" checked={napa} onChange={(e) => setNapa(e.target.checked)} className="mt-1" />
              <span>
                <b>Échale la ñapa:</b> suma {usd(Math.max(1, Math.round(amount * 0.05)))} al fondo común de {BRAND.program} para las organizaciones que vienen.
              </span>
            </label>
            <button className="btn-primary w-full" onClick={() => setStep("revisar")}>Revisar aporte</button>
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
      <span className={`text-right ${strong ? "text-lg font-bold" : "font-semibold"}`}>{value}</span>
    </div>
  );
}
