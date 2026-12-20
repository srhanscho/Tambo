"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";
import { BRAND } from "@/config/brand";
import { CodigoQR } from "@/components/CodigoQR";
import { Icon } from "@/components/Icon";
import { Mascota } from "@/components/Mascota";
import { RitmoBars } from "@/components/RitmoBars";
import { useTasa } from "@/lib/useTasa";
import { useDB } from "@/lib/store";
import { cop, explorerAccount, explorerTx, shortHash, usd } from "@/lib/format";
import { verificarTx, type TxEnRed } from "@/lib/stellar/verificarTx";

// Recibo de un aporte con su verificador. Quien lo recibe (por QR o enlace) no necesita
// los datos del navegador del donante: la página consulta la transacción directamente en Stellar.
export default function ReciboPage() {
  const { id } = useParams<{ id: string }>();
  const d = useDB();
  const { copPerUsd, live } = useTasa();
  const don = d.donations.find((x) => x.txHash === id || x.id === id);
  const p = don && d.projects.find((x) => x.id === don.projectId);
  const org = p && d.orgs.find((o) => o.slug === p.orgSlug);
  const hash = don?.txHash ?? id;
  const red = useVerificacion(hash, don?.simulated);
  const origen = useSyncExternalStore(sinCambios, () => window.location.origin, () => "");
  const url = origen ? `${origen}/recibo/${hash}` : "";
  const [copiado, setCopiado] = useState(false);

  const totalUsd = don ? don.amountUsd + don.napaUsd : 0;
  const totalCop = Math.round(totalUsd * copPerUsd);

  function descargar() {
    const data = {
      tipo: "recibo-tambo",
      red: "stellar-testnet",
      proyecto: p?.title ?? null,
      organizacion: org?.name ?? null,
      montoUsd: don?.amountUsd ?? null,
      napaUsd: don?.napaUsd ?? null,
      montoCopAprox: don ? totalCop : null,
      tasaCopPorUsd: copPerUsd,
      tasaDelDia: live,
      fecha: don?.at ?? (red.estado === "confirmada" ? red.fecha : null),
      transaccion: hash,
      simulado: don?.simulated ?? false,
      verificacion: red,
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `recibo-tambo-${hash.slice(0, 8)}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  }

  async function compartir() {
    try {
      if (navigator.share) await navigator.share({ title: `Recibo ${BRAND.name}`, text: "Verifica mi aporte en Stellar", url });
      else {
        await navigator.clipboard.writeText(url);
        setCopiado(true);
      }
    } catch {}
  }

  return (
    <div className="mx-auto max-w-md space-y-5 pb-6">
      <article className="recibo-entra recibo-impreso relative overflow-hidden rounded-t-[28px] bg-white shadow-[0_18px_50px_#18133722]">
        {/* Cabecera de color, como el ticket de una caseta del Carnaval */}
        <header className="relative bg-gradient-to-br from-mango via-mango to-coral px-6 pt-6 pb-10 text-noche">
          <div className="pico-pattern absolute inset-x-0 top-0 h-2" />
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="font-display text-[13px] font-bold tracking-[0.25em] uppercase">{BRAND.name} · Recibo</p>
              <p className="mt-1 font-display text-[40px] leading-none font-bold">{don ? `≈ ${cop(totalCop)}` : "Aporte"}</p>
              <p className="mt-1 text-sm font-semibold">
                {don ? (
                  <>
                    {usd(don.amountUsd)} USDC{don.napaUsd > 0 && ` + ñapa ${usd(don.napaUsd)}`}
                  </>
                ) : (
                  "Verificación pública en Stellar"
                )}
              </p>
            </div>
            <Mascota pose={red.estado === "confirmada" ? "celebra" : "investiga"} size={96} className="tambo-bob -mt-2 -mr-2 drop-shadow" />
          </div>
        </header>

        <div className="relative -mt-5 rounded-t-[22px] bg-white px-6 pt-5">
          <SelloEstado red={red} simulado={don?.simulated} />
          <div className="recibo-barras">
            <RitmoBars hash={hash} height={60} />
          </div>
          <p className="mt-1 text-center text-[12px] text-noche/50">El ritmo único de esta transacción</p>

          <dl className="mt-5 grid grid-cols-[104px_1fr] gap-y-2.5 text-[14px]">
            {p && (
              <>
                <dt className="text-noche/55">Causa</dt>
                <dd className="font-semibold">{p.title}</dd>
              </>
            )}
            {org && (
              <>
                <dt className="text-noche/55">Organización</dt>
                <dd>{org.name}</dd>
              </>
            )}
            {don && (
              <>
                <dt className="text-noche/55">Tasa</dt>
                <dd>
                  1 USD ≈ {cop(copPerUsd)} · {live ? "del día" : "de referencia"}
                </dd>
              </>
            )}
            <dt className="text-noche/55">Fecha</dt>
            <dd>{fecha(don?.at ?? (red.estado === "confirmada" || red.estado === "fallida" ? red.fecha : undefined))}</dd>
            {(red.estado === "confirmada" || red.estado === "fallida") && (
              <>
                <dt className="text-noche/55">Firmado por</dt>
                <dd>
                  <a className="font-mono text-[12px] underline" href={explorerAccount(red.cuenta)} target="_blank" rel="noreferrer">
                    {shortHash(red.cuenta, 6)}
                  </a>
                </dd>
                <dt className="text-noche/55">Bloque</dt>
                <dd>#{red.ledger.toLocaleString("es-CO")}</dd>
              </>
            )}
            <dt className="text-noche/55">Transacción</dt>
            <dd className="font-mono text-[11px] leading-4 break-all">{hash}</dd>
          </dl>

          <div className="my-5 border-t-2 border-dashed border-noche/15" />

          <div className="flex items-center gap-4 pb-5">
            {url && <CodigoQR texto={url} size={104} label="Código QR para verificar este recibo" />}
            <div className="flex-1 space-y-1 text-[13px]">
              <p className="font-display text-[15px] font-bold">Verifícalo tú mismo</p>
              <p className="text-noche/65">Escanea el código: abre este recibo y lo compara con la red de Stellar, sin necesitar tu cuenta.</p>
              {red.estado !== "no-encontrada" && !don?.simulated && (
                <a className="inline-flex items-center gap-1 font-semibold text-fucsia underline" href={explorerTx(hash)} target="_blank" rel="noreferrer">
                  Ver en stellar.expert
                </a>
              )}
            </div>
          </div>
          <p className="pb-4 text-center text-[11px] text-noche/45">
            {don ? `El dinero queda en custodia y ${BRAND.foundation} lo libera por etapas, solo con soportes aprobados. ` : ""}
            Este recibo no contiene datos personales.
          </p>
        </div>
        <div className="recibo-dientes rotate-180" aria-hidden="true" />
      </article>

      <div className="grid grid-cols-2 gap-3 print:hidden">
        <button className="btn-primary" onClick={() => window.print()}>
          Guardar PDF
        </button>
        <button className="btn-ghost" onClick={compartir}>
          {copiado ? "¡Link copiado!" : "Compartir"} <Icon name="share" />
        </button>
        <button className="btn-ghost col-span-2 text-[15px]" onClick={descargar}>
          Descargar datos del recibo
        </button>
      </div>
      {!don && (
        <p className="text-center text-sm print:hidden">
          <Link className="font-semibold text-fucsia underline" href="/causas">
            Conoce las causas de {BRAND.name}
          </Link>
        </p>
      )}
      <p className="hidden text-center text-xs print:block">
        {BRAND.slogan} · {shortHash(hash)}
      </p>
    </div>
  );
}

const sinCambios = () => () => {};

function useVerificacion(hash: string, simulado?: boolean): TxEnRed | { estado: "consultando" | "prueba" } {
  const [res, setRes] = useState<{ hash: string; red: TxEnRed } | null>(null);
  useEffect(() => {
    if (simulado) return;
    let vivo = true;
    verificarTx(hash).then((red) => vivo && setRes({ hash, red }));
    return () => {
      vivo = false;
    };
  }, [hash, simulado]);
  if (simulado) return { estado: "prueba" };
  return res?.hash === hash ? res.red : { estado: "consultando" };
}

const SELLO: Record<string, { texto: string; clase: string }> = {
  confirmada: { texto: "Verificado en Stellar", clase: "border-caribe text-caribe" },
  fallida: { texto: "La red la rechazó", clase: "border-coral text-coral" },
  "no-encontrada": { texto: "No está en la red", clase: "border-coral text-coral" },
  "sin-conexion": { texto: "Sin conexión con la red", clase: "border-noche/40 text-noche/60" },
  consultando: { texto: "Consultando la red…", clase: "border-noche/30 text-noche/50" },
  prueba: { texto: "Aporte de prueba", clase: "border-mango text-noche/70" },
};

/** El sello de goma que cae sobre el recibo según lo que responde la red. */
function SelloEstado({ red, simulado }: { red: { estado: string }; simulado?: boolean }) {
  const s = SELLO[red.estado] ?? SELLO.consultando;
  return (
    <div className="flex justify-end" aria-live="polite">
      <span
        key={red.estado}
        className={`${red.estado === "consultando" ? "" : "recibo-sello"} -mt-1 -mb-2 inline-flex items-center gap-1.5 rounded-xl border-[3px] px-3 py-1 font-display text-[13px] font-bold tracking-wider uppercase ${s.clase}`}
        style={{ transform: "rotate(-10deg)" }}
        title={simulado ? "Este aporte se hizo en modo demo y no movió fondos." : undefined}
      >
        {red.estado === "confirmada" && <Icon name="check" size={16} />}
        {s.texto}
      </span>
    </div>
  );
}

function fecha(iso?: string) {
  return iso ? new Date(iso).toLocaleString("es-CO", { dateStyle: "long", timeStyle: "short" }) : "—";
}
