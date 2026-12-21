"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { BRAND } from "@/config/brand";
import { Mascota } from "@/components/Mascota";
import { IconoCaribe } from "@/components/Ilustracion";
import { RitmoBars } from "@/components/RitmoBars";
import { Icon } from "@/components/Icon";
import { EstadoRecibo, useEstadoRecibo } from "@/components/EstadoRecibo";
import { useDB } from "@/lib/store";
import { cop, explorerTx } from "@/lib/format";
import { esHashTx, montosRecibo } from "@/lib/stellar/recibo";

// Verificador público de recibos: llega desde el QR. Lo que cuenta es lo que diga Stellar;
// si el aporte se hizo en este mismo navegador, además mostramos el detalle guardado.
export default function VerificarReciboPage() {
  const { hash } = useParams<{ hash: string }>();
  const d = useDB();
  const don = d.donations.find((x) => x.txHash === hash);
  const p = don && d.projects.find((x) => x.id === don.projectId);
  const check = useEstadoRecibo(hash, don?.simulated);
  const valido = esHashTx(hash) || don?.simulated;

  return (
    <div className="mx-auto max-w-[440px] space-y-5">
      <div className="flex items-center gap-3">
        <span className="relative shrink-0"><Mascota pose={check?.estado === "confirmado" ? "celebra" : "investiga"} size={96} /><IconoCaribe nombre="tambora" size={40} className="icono-flota absolute -right-2 -bottom-1" /></span>
        <div>
          <h1 className="title">Verificar recibo</h1>
          <p className="text-sm text-label2">{BRAND.name} consulta la transacción en Stellar testnet. Sin wallet ni datos personales.</p>
        </div>
      </div>

      <div className="card space-y-4">
        <EstadoRecibo check={valido ? check : { estado: "no-encontrado" }} />
        <RitmoBars hash={hash} height={48} count={40} />
        {check?.estado === "confirmado" && (
          <dl className="grid grid-cols-[110px_1fr] gap-y-2 text-[15px]">
            <dt className="text-label2">Registrada</dt>
            <dd>{new Date(check.fecha).toLocaleString("es-CO")}</dd>
            <dt className="text-label2">Ledger</dt>
            <dd className="font-mono">{check.ledger}</dd>
          </dl>
        )}
        {don && p && (
          <p className="rounded-2xl bg-crema p-3 text-sm">
            Aporte de <b>{cop(montosRecibo(don, BRAND.copPerUsd).totalCop)}</b> para <b>{p.title}</b>.
          </p>
        )}
        <p className="font-mono text-xs break-all text-label2">{hash}</p>
        {esHashTx(hash) && !don?.simulated && (
          <a href={explorerTx(hash)} target="_blank" rel="noreferrer" className="btn-ghost w-full">
            Ver en Stellar Expert <Icon name="out" size={16} />
          </a>
        )}
      </div>
      <Link href="/verificar" className="flex items-center gap-1 text-sm font-semibold text-label2">
        <Icon name="back" size={16} /> Verificar un Sello
      </Link>
    </div>
  );
}
