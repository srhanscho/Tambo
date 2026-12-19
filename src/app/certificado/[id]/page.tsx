"use client";
import { useParams } from "next/navigation";
import { BRAND } from "@/config/brand";
import { useDB } from "@/lib/store";
import { cop, usd, usdToCop } from "@/lib/format";
import { TxLink } from "@/components/TxLink";

export default function CertificadoPage() {
  const { id } = useParams<{ id: string }>();
  const d = useDB();
  const don = d.donations.find((x) => x.txHash === id);
  const p = don && d.projects.find((x) => x.id === don.projectId);
  const org = p && d.orgs.find((o) => o.slug === p.orgSlug);
  if (!don || !p) return <p>No encontramos esta donación.</p>;
  return (
    <div className="mx-auto max-w-2xl">
      <div className="card space-y-4 p-8">
        <div className="pico-pattern h-2 rounded-full" />
        <p className="font-display text-sm tracking-[0.3em] text-coral uppercase">{BRAND.foundation}</p>
        <h1 className="font-display text-3xl font-extrabold">Certificado de donación</h1>
        <p>
          Certificamos que se recibió una donación por <b>{usd(don.amountUsd)}</b> (≈ {cop(usdToCop(don.amountUsd))}) con destino al proyecto <b>“{p.title}”</b> de {org?.name}, protegida en un escrow sobre la red Stellar y liberada únicamente contra evidencia aprobada.
        </p>
        <p className="text-sm text-noche/70">Fecha: {new Date(don.at).toLocaleString("es-CO")}</p>
        <p className="text-sm text-noche/70">Los datos del donante los registra la fundación por fuera de la cadena, después de su verificación.</p>
        <p className="font-mono text-xs break-all">Soporte en cadena: {don.txHash}</p>
        <TxLink hash={don.txHash} simulated={don.simulated} label="ver transacción" />
        <button className="btn-ghost print:hidden" onClick={() => window.print()}>Imprimir / guardar PDF</button>
      </div>
    </div>
  );
}
