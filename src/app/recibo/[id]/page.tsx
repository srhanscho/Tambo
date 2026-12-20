"use client";
import { useParams } from "next/navigation";
import { BRAND } from "@/config/brand";
import { RitmoBars } from "@/components/RitmoBars";
import { TasaChip } from "@/components/TasaChip";
import { useTasa } from "@/lib/useTasa";
import { useDB } from "@/lib/store";
import { cop, explorerTx, shortHash, usd } from "@/lib/format";
import { Tambor } from "@/components/Ilustracion";

// Recibo imprimible de un aporte. Se guarda como PDF desde el diálogo de impresión
// y también se descarga como JSON para verificarlo contra la transacción en Stellar.
export default function ReciboPage() {
  const { id } = useParams<{ id: string }>();
  const d = useDB();
  // El escrow se mueve en USDC; el valor en pesos es informativo y usa la misma tasa que se muestra.
  const { copPerUsd, live } = useTasa();
  const don = d.donations.find((x) => x.txHash === id || x.id === id);
  const p = don && d.projects.find((x) => x.id === don.projectId);
  const org = p && d.orgs.find((o) => o.slug === p.orgSlug);
  if (!don || !p) return <p>No encontramos este aporte.</p>;
  const totalUsd = don.amountUsd + don.napaUsd;
  const totalCop = Math.round(totalUsd * copPerUsd);

  const data = {
    tipo: "recibo-tambo",
    red: "stellar-testnet",
    proyecto: p.title,
    organizacion: org?.name ?? "",
    montoUsd: don.amountUsd,
    napaUsd: don.napaUsd,
    montoCopAprox: totalCop,
    tasaCopPorUsd: copPerUsd,
    tasaDelDia: live,
    fecha: don.at,
    transaccion: don.txHash,
    simulado: don.simulated,
  };

  function download() {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `recibo-tambo-${don!.txHash.slice(0, 8)}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  }

  return (
    <article className="card space-y-4 p-6 print:shadow-none">
      <div className="pico-pattern h-2 rounded-full" />
      <header className="flex items-start justify-between">
        <div>
          <p className="text-xs tracking-[0.25em] text-coral uppercase">{BRAND.name} · Recibo</p>
          <h1 className="font-display text-2xl font-bold">≈ {cop(totalCop)}</h1>
          <p className="text-sm text-noche/60">{usd(don.amountUsd)}{don.napaUsd > 0 && ` + ñapa ${usd(don.napaUsd)}`}</p>
        </div>
        <Tambor tipo="anillos" size={64} className="-mt-1 rotate-6" />
      </header>
      <TasaChip />
      <RitmoBars hash={don.txHash} height={56} />
      <dl className="grid grid-cols-[110px_1fr] gap-y-2 text-sm">
        <dt className="text-noche/60">Proyecto</dt>
        <dd className="font-semibold">{p.title}</dd>
        <dt className="text-noche/60">Organización</dt>
        <dd>{org?.name}</dd>
        <dt className="text-noche/60">Total</dt>
        <dd>
          {usd(totalUsd)} · 1 USD ≈ {cop(copPerUsd)}
        </dd>
        <dt className="text-noche/60">Fecha</dt>
        <dd>{new Date(don.at).toLocaleString("es-CO")}</dd>
        <dt className="text-noche/60">Transacción</dt>
        <dd className="font-mono text-xs break-all">{don.txHash}</dd>
      </dl>
      <p className="text-xs text-noche/60">
        El dinero queda en custodia y {BRAND.foundation} lo libera por etapas, solo con soportes aprobados.
        Este recibo no contiene datos personales.{don.simulated && " Aporte de prueba (modo demo)."}
      </p>
      {!don.simulated && <p className="text-xs">Verifícalo en {explorerTx(don.txHash).replace("https://", "")}</p>}
      <div className="grid grid-cols-2 gap-3 print:hidden">
        <button className="btn-primary" onClick={() => window.print()}>Guardar PDF</button>
        <button className="btn-ghost" onClick={download}>Descargar datos</button>
      </div>
      <p className="hidden text-center text-xs print:block">{BRAND.slogan} · {shortHash(don.txHash)}</p>
    </article>
  );
}
