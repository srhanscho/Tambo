"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { BRAND } from "@/config/brand";
import { RitmoBars } from "@/components/RitmoBars";
import { useDB } from "@/lib/store";
import { cop, explorerTx, shortHash, usd } from "@/lib/format";
import { IconoCaribe, Ilustracion, SelloTambo } from "@/components/Ilustracion";
import { Mascota } from "@/components/Mascota";
import { Icon } from "@/components/Icon";
import { QR } from "@/components/QR";
import { EstadoRecibo, useEstadoRecibo } from "@/components/EstadoRecibo";
import { portadaDe } from "@/lib/ilustraciones";
import { montosRecibo } from "@/lib/stellar/recibo";

// Recibo de un aporte con la cara de Tambó. Se guarda como PDF desde el diálogo de impresión,
// se comparte por correo y se comprueba con el QR, que lleva al verificador público.
export default function ReciboPage() {
  const { id } = useParams<{ id: string }>();
  const d = useDB();
  const [copiado, setCopiado] = useState(false);
  const don = d.donations.find((x) => x.txHash === id || x.id === id);
  const p = don && d.projects.find((x) => x.id === don.projectId);
  const org = p && d.orgs.find((o) => o.slug === p.orgSlug);
  const check = useEstadoRecibo(don?.txHash ?? "", don?.simulated);
  if (!don || !p) return <p>No encontramos este aporte.</p>;

  const m = montosRecibo(don, BRAND.copPerUsd);
  const numero = don.txHash.slice(0, 8).toUpperCase();
  const urlVerificar = `${typeof window === "undefined" ? "" : window.location.origin}/verificar/recibo/${don.txHash}`;
  const fecha = new Date(don.at);

  const data = {
    tipo: "recibo-tambo",
    red: "stellar-testnet",
    numero,
    proyecto: p.title,
    organizacion: org?.name ?? "",
    aporteCop: m.aporteCop,
    napaCop: m.napaCop,
    totalCop: m.totalCop,
    totalUsdc: m.totalUsd,
    tasaCopPorUsd: m.tasa,
    fecha: don.at,
    transaccion: don.txHash,
    verificar: urlVerificar,
    simulado: don.simulated,
  };

  function descargar() {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `recibo-tambo-${numero}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  }

  // El correo se arma en la app de correo de la persona: Tambó no guarda ni envía direcciones.
  const correo = `mailto:?subject=${encodeURIComponent(`Recibo ${BRAND.name} #${numero}`)}&body=${encodeURIComponent(
    `Aporte de ${cop(m.totalCop)} para "${p.title}" (${org?.name ?? ""}).\n\nCompruébalo en Stellar aquí:\n${urlVerificar}\n\nTransacción: ${don.txHash}`,
  )}`;

  return (
    <div className="mx-auto max-w-[440px] pb-6">
      <article className="recibo-entra relative overflow-hidden rounded-[28px] bg-white shadow-[0_20px_60px_var(--color-sombra)] ring-1 ring-[var(--color-separator)]/40 print:shadow-none">
        {/* Cabecera ilustrada */}
        <header className="relative h-44 overflow-hidden bg-noche text-crema">
          <Ilustracion nombre={portadaDe(p)} decorativa sizes="440px" className="opacity-70" />
          <div className="absolute inset-0 bg-gradient-to-t from-noche via-noche/60 to-transparent" />
          <div className="pico-pattern absolute inset-x-0 top-0 h-2" />
          <div className="absolute inset-x-5 bottom-4 flex items-end justify-between gap-3">
            <div>
              <p className="font-display text-xs font-bold tracking-[0.3em] text-mango uppercase">{BRAND.name} · Recibo</p>
              <p className="font-mono text-sm text-crema/80">#{numero}</p>
            </div>
            <span className="flex items-end"><IconoCaribe nombre="maraca" size={40} className="icono-flota -rotate-12" /><Mascota pose="celebra" size={92} className="recibo-mascota -mb-3" /></span>
          </div>
        </header>

        <div className="space-y-5 px-6 pt-5 pb-6">
          <div className="relative">
            <p className="text-sm text-label2">Tu aporte</p>
            <p className="font-display text-[44px] leading-none font-bold tracking-[-0.03em]">{cop(m.totalCop)}</p>
            <p className="mt-1 text-sm text-label2">
              {usd(m.totalUsd)} en USDC{don.napaUsd > 0 && <> · incluye ñapa de {cop(m.napaCop)}</>}
            </p>
            <SelloTambo size={86} className="recibo-sello absolute -top-2 right-0 rotate-12" />
          </div>

          <div className="recibo-barras">
            <RitmoBars hash={don.txHash} height={54} count={40} />
            <p className="mt-1 text-center text-xs text-label2">El ritmo único de esta transacción</p>
          </div>

          {/* Línea perforada de ticket */}
          <div className="relative -mx-6 h-6" aria-hidden="true">
            <span className="absolute top-0 -left-3 h-6 w-6 rounded-full bg-crema" />
            <span className="absolute top-0 -right-3 h-6 w-6 rounded-full bg-crema" />
            <span className="absolute inset-x-5 top-1/2 border-t-2 border-dashed border-[var(--color-separator)]" />
          </div>

          <dl className="grid grid-cols-[112px_1fr] gap-y-2.5 text-[15px]">
            <dt className="text-label2">Causa</dt>
            <dd className="font-semibold">{p.title}</dd>
            <dt className="text-label2">Organización</dt>
            <dd>{org?.name}</dd>
            <dt className="text-label2">Fecha</dt>
            <dd>{fecha.toLocaleDateString("es-CO", { day: "numeric", month: "long", year: "numeric" })} · {fecha.toLocaleTimeString("es-CO", { hour: "numeric", minute: "2-digit" })}</dd>
            <dt className="text-label2">Tasa usada</dt>
            <dd>1 USD = {cop(m.tasa)}</dd>
            <dt className="text-label2">Transacción</dt>
            <dd className="font-mono text-xs break-all">{shortHash(don.txHash, 10)}</dd>
          </dl>

          <section aria-labelledby="verificacion" className="flex items-center gap-4 rounded-[20px] bg-crema p-4">
            <QR texto={urlVerificar} size={104} className="shrink-0" />
            <div className="min-w-0 space-y-2">
              <h2 id="verificacion" className="font-display font-bold">Verifica este recibo</h2>
              <EstadoRecibo check={check} />
              <p className="text-xs text-label2">Escanea el código o abre el enlace: consulta la transacción directo en Stellar.</p>
            </div>
          </section>

          <p className="text-xs text-label2">
            El dinero queda en custodia y {BRAND.foundation} lo libera por etapas, solo con soportes aprobados. Este recibo no contiene datos personales.
            {don.simulated && " Aporte de prueba (modo demo)."}
          </p>

          <div className="grid grid-cols-2 gap-2 print:hidden">
            <button className="btn-primary col-span-2" onClick={() => window.print()}>
              <Icon name="file" size={18} /> Guardar PDF
            </button>
            <a className="btn-ghost" href={correo}>
              <Icon name="chat" size={18} /> Por correo
            </a>
            <button
              className="btn-ghost"
              onClick={async () => {
                // En el celular abre el menú de compartir; en el computador copia el enlace.
                if (navigator.share) {
                  try {
                    await navigator.share({ title: `Recibo ${BRAND.name} #${numero}`, text: `Mi aporte a "${p.title}" tiene su ritmo.`, url: urlVerificar });
                    return;
                  } catch {
                    // Si la persona cancela, seguimos con copiar.
                  }
                }
                navigator.clipboard.writeText(urlVerificar);
                setCopiado(true);
                setTimeout(() => setCopiado(false), 2200);
              }}
            >
              <Icon name={copiado ? "tick" : "share"} size={18} /> {copiado ? "Copiado" : "Compartir"}
            </button>
            <Link href={`/verificar/recibo/${don.txHash}`} className="btn-ghost">
              <Icon name="seal" size={18} /> Verificar
            </Link>
            <button className="btn-ghost" onClick={descargar}>
              <Icon name="out" size={18} /> Datos
            </button>
          </div>
          {!don.simulated && (
            <a href={explorerTx(don.txHash)} target="_blank" rel="noreferrer" className="flex items-center justify-center gap-1 text-sm font-semibold text-label2 print:hidden">
              Ver en Stellar Expert <Icon name="out" size={14} />
            </a>
          )}
        </div>
        <footer className="pico-pattern h-2" />
      </article>
      <p className="mt-3 hidden text-center text-xs print:block">{BRAND.slogan} · {urlVerificar}</p>
    </div>
  );
}
