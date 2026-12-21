"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { BRAND } from "@/config/brand";
import { RhythmGrid } from "@/components/RhythmGrid";
import { Mascota } from "@/components/Mascota";
import { IconoCaribe } from "@/components/Ilustracion";
import { TxLink } from "@/components/TxLink";
import { ritmoFromHash } from "@/lib/audio/ritmo";
import { play, stopAll } from "@/lib/audio/drums";
import { useDB } from "@/lib/store";
import { usd } from "@/lib/format";
import { Icon } from "@/components/Icon";

export default function RitmoPage() {
  const { hash } = useParams<{ hash: string }>();
  const d = useDB();
  const pattern = useMemo(() => ritmoFromHash(hash), [hash]);
  const [step, setStep] = useState(-1);
  const [playing, setPlaying] = useState(false);
  const [copied, setCopied] = useState(false);
  // Al salir de la página no sigue sonando.
  useEffect(() => stopAll, []);
  const don = d.donations.find((x) => x.txHash === hash);
  const project = don && d.projects.find((p) => p.id === don.projectId);

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="overflow-hidden rounded-[2rem] border-4 border-noche bg-noche text-crema shadow-[8px_8px_0_0_var(--color-mango)]">
        <div className="pico-pattern h-3" />
        <div className="space-y-5 p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="font-display text-sm tracking-[0.2em] text-mango uppercase">Tu recibo · {BRAND.name}</p>
              <p className="font-display text-3xl font-bold">{don ? `Tu aporte de ${usd(don.amountUsd)} tiene su ritmo` : "El ritmo de esta transacción"}</p>
              {project && <p className="text-crema/70">para “{project.title}”</p>}
            </div>
            <div className="flex flex-col items-center gap-1"><span className="flex items-end"><IconoCaribe nombre="maraca" size={44} className="icono-flota -rotate-12" /><Mascota pose="baila" size={112} /><IconoCaribe nombre="tambor-alegre" size={48} className="icono-flota rotate-6" /></span><span className="rounded-2xl bg-mango px-3 py-1 font-display font-bold text-noche">{pattern.bpm} BPM</span></div>
          </div>
          <div className="rounded-2xl bg-crema p-4">
            <RhythmGrid pattern={pattern} active={step} />
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              className="btn-mango"
              onClick={async () => {
                if (playing) {
                  stopAll();
                  setPlaying(false);
                  return;
                }
                setPlaying(true);
                await play({ ...pattern, bars: 4 }, setStep);
                setPlaying(false);
                setStep(-1);
              }}
            >
              <Icon name={playing ? "close" : "play"} size={18} /> {playing ? "Parar" : "Escuchar"}
            </button>
            <button
              className="btn bg-crema/15 text-crema ring-1 ring-crema/40 transition-colors hover:bg-crema/25"
              onClick={() => {
                navigator.clipboard.writeText(window.location.href);
                setCopied(true);
                setTimeout(() => setCopied(false), 2200);
              }}
            >
              <Icon name={copied ? "tick" : "share"} size={18} /> {copied ? "¡Link copiado!" : "Compartir"}
            </button>
          </div>
          <details className="text-sm text-crema/70"><summary className="cursor-pointer">Detalle técnico</summary><p className="mt-1 font-mono text-xs break-all">{hash}</p></details>
          <div className="flex flex-wrap items-center gap-2 text-sm text-crema/80">
            <TxLink hash={hash} simulated={don?.simulated} label="ver transacción" />
            {don && <Link href={`/recibo/${hash}`} className="text-sm font-bold underline">Recibo para guardar en PDF</Link>}
          </div>
        </div>
      </div>
      <div className="card space-y-2 text-sm">
        <p className="font-display text-lg font-bold">¿Cómo lo compruebas?</p>
        <p>
          Este ritmo sale solo del hash de la transacción. Copia el hash desde el explorador de Stellar, pégalo en <code className="rounded bg-crema px-1">/ritmo/&lt;hash&gt;</code> y vas a oír exactamente lo mismo. Si alguien cambia un solo carácter, el ritmo cambia.
        </p>
        <p className="text-noche/60">Los bytes del hash definen qué golpes da cada tambor, el tempo y la melodía de la gaita.</p>
        {project && <Link href={`/proyecto/${project.id}`} className="font-bold text-coral underline">Consulta el avance de la causa →</Link>}
      </div>
    </div>
  );
}
