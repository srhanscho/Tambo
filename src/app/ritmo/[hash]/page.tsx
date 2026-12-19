"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useMemo, useState } from "react";
import { BRAND } from "@/config/brand";
import { RhythmGrid } from "@/components/RhythmGrid";
import { TxLink } from "@/components/TxLink";
import { ritmoFromHash } from "@/lib/audio/ritmo";
import { play, stopAll } from "@/lib/audio/drums";
import { useDB } from "@/lib/store";
import { usd } from "@/lib/format";

export default function RitmoPage() {
  const { hash } = useParams<{ hash: string }>();
  const d = useDB();
  const pattern = useMemo(() => ritmoFromHash(hash), [hash]);
  const [step, setStep] = useState(-1);
  const [playing, setPlaying] = useState(false);
  const [copied, setCopied] = useState(false);
  const don = d.donations.find((x) => x.txHash === hash);
  const project = don && d.projects.find((p) => p.id === don.projectId);

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="overflow-hidden rounded-[2rem] border-4 border-noche bg-noche text-crema shadow-[8px_8px_0_0_var(--color-mango)]">
        <div className="pico-pattern h-3" />
        <div className="space-y-5 p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="font-display text-xs tracking-[0.3em] text-mango uppercase">Ritmo único · {BRAND.name}</p>
              <p className="font-display text-3xl font-extrabold">{don ? `Un golpe de ${usd(don.amountUsd)}` : "Ritmo de una transacción"}</p>
              {project && <p className="text-crema/70">para “{project.title}”</p>}
            </div>
            <span className="rounded-2xl bg-mango px-3 py-1 font-display font-extrabold text-noche">{pattern.bpm} BPM</span>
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
              {playing ? "■ Parar" : "▶ Escuchar"}
            </button>
            <button
              className="btn-ghost"
              onClick={() => {
                navigator.clipboard.writeText(window.location.href);
                setCopied(true);
              }}
            >
              {copied ? "¡Link copiado!" : "Compartir"}
            </button>
          </div>
          <p className="font-mono text-xs break-all text-crema/60">{hash}</p>
          <div className="flex flex-wrap items-center gap-2 text-sm text-crema/80">
            <TxLink hash={hash} simulated={don?.simulated} label="ver en Stellar" />
          </div>
        </div>
      </div>
      <div className="card space-y-2 text-sm">
        <p className="font-display text-lg font-extrabold">¿Cómo se verifica?</p>
        <p>
          Este ritmo sale solo del hash de la transacción. Copia el hash desde el explorador de Stellar, pégalo en <code className="rounded bg-crema px-1">/ritmo/&lt;hash&gt;</code> y vas a oír exactamente lo mismo. Si alguien cambia un solo carácter, el ritmo cambia.
        </p>
        <p className="text-noche/60">Los bytes del hash definen qué golpes da cada tambor, el tempo y la melodía de la gaita.</p>
        {project && <Link href={`/proyecto/${project.id}`} className="font-bold text-coral underline">Ver el proyecto →</Link>}
      </div>
    </div>
  );
}
