"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CircleButton, Icon, Pill, type IconName } from "@/components/Icon";
import { RitmoBars } from "@/components/RitmoBars";
import { useDB } from "@/lib/store";
import { cop, explorerTx, usdToCop } from "@/lib/format";
import type { Project } from "@/lib/types";
import { Tambor } from "@/components/Ilustracion";
import { IconoCaribe } from "@/components/Ilustracion";
import { montosRecibo } from "@/lib/stellar/recibo";
import { BRAND } from "@/config/brand";

type Estado = { label: string; icon: IconName; tone: "mango" | "coral" | "caribe" };

// Distingue registro del aporte, entrega de fondos y uso documentado (guía de voz).
function estado(p?: Project): Estado {
  if (p && p.milestones.every((m) => m.status === "liberado")) return { label: "Uso documentado", icon: "file", tone: "caribe" };
  if (p && p.milestones.some((m) => m.status === "liberado")) return { label: "Entregado", icon: "heart", tone: "coral" };
  return { label: "Registrado", icon: "check", tone: "mango" };
}

/** 07 · Mi ritmo: historial de aportes hechos desde este navegador. */
export default function MiRitmo() {
  const d = useDB();
  const router = useRouter();
  const dons = [...d.donations].sort((a, b) => b.at.localeCompare(a.at));
  const ejemplo = dons.some((x) => x.simulated);
  const total = (list: typeof dons) => cop(usdToCop(list.reduce((sum, x) => sum + x.amountUsd, 0)));
  // Todos los recibos en un archivo, para guardarlos o compartirlos. Solo montos, fechas y hashes: nada personal.
  function descargar() {
    const recibos = dons.map((x) => {
      const p = d.projects.find((q) => q.id === x.projectId);
      const m = montosRecibo(x, BRAND.copPerUsd);
      return {
        causa: p?.title ?? "",
        totalCop: m.totalCop,
        totalUsdc: m.totalUsd,
        fecha: x.at,
        transaccion: x.txHash,
        verificar: `${window.location.origin}/verificar/recibo/${x.txHash}`,
        prueba: x.simulated,
      };
    });
    const blob = new Blob([JSON.stringify({ tipo: "recibos-tambo", red: "stellar-testnet", recibos }, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "mis-recibos-tambo.json";
    a.click();
    URL.revokeObjectURL(a.href);
  }
  const documentados = dons.filter((x) => estado(d.projects.find((p) => p.id === x.projectId)).label === "Uso documentado");
  const resumen: { label: string; value: string | number; icon: IconName; bg: string }[] = [
    { label: "Total aportado", value: total(dons), icon: "heart", bg: "bg-mango" },
    { label: "Número de aportes", value: dons.length, icon: "beat", bg: "bg-caribe" },
    { label: "Con uso documentado", value: total(documentados), icon: "file", bg: "bg-coral" },
  ];
  return (
    <div className="vista-amplia">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Tambor tipo="anillos" size={52} className="-rotate-6" />
          <h1 className="h-screen-title">Mi ritmo</h1>
        </div>
        <div className="flex gap-2">
          {dons.length > 0 && <CircleButton icon="out" label="Descargar mis recibos" onClick={descargar} />}
          <CircleButton icon="bell" label="Novedades" onClick={() => router.push("/novedades")} />
        </div>
      </div>
      <div className="mt-2 flex justify-between text-sm">
        <span>Historial de aportes</span>
        <span>{ejemplo ? "Ejemplo · COP" : "COP"}</span>
      </div>
      {dons.length === 0 ? (
        <p className="mt-8 flex flex-col items-center gap-3 text-center text-noche/70">
          <span className="flex items-end gap-2"><IconoCaribe nombre="donacion" size={72} className="icono-flota" /><Tambor tipo="alegre" size={140} /></span>
          Aún no tienes aportes. <Link className="font-bold underline" href="/causas">Explora causas</Link>
        </p>
      ) : (
        <>
        <dl className="mt-5 hidden grid-cols-3 gap-5 lg:grid">
          {resumen.map((r) => (
            <div key={r.label} className="soft-card p-5">
              <dt className="flex items-center justify-between text-sm">
                {r.label}
                <span className={`grid h-10 w-10 place-items-center rounded-full ${r.bg}`}><Icon name={r.icon} /></span>
              </dt>
              <dd className="font-display text-3xl font-bold">{r.value}</dd>
            </div>
          ))}
        </dl>
        <div className="soft-card mt-6 hidden lg:block">
          <table className="w-full text-left text-sm">
            <thead className="bg-noche/5 text-noche/70">
              <tr>
                {["Proyecto", "Ritmo", "Fecha", "Aporte", "Estado", "Recibo"].map((h) => <th key={h} scope="col" className="px-5 py-3 font-medium">{h}</th>)}
              </tr>
            </thead>
            <tbody>
              {dons.map((x, i) => {
                const p = d.projects.find((y) => y.id === x.projectId);
                const e = estado(p);
                return (
                  <tr key={x.id} className="border-t border-noche/10">
                    <th scope="row" className="px-5 py-4 text-left font-bold">{p?.title ?? "Causa"}</th>
                    <td className="w-48 px-5"><RitmoBars hash={x.txHash} height={30} mode="acento" seed={i} count={28} /></td>
                    <td className="px-5 whitespace-nowrap">{new Date(x.at).toLocaleDateString("es-CO", { day: "2-digit", month: "short" })}</td>
                    <td className="px-5 font-bold whitespace-nowrap">{cop(usdToCop(x.amountUsd))}</td>
                    <td className="px-5 whitespace-nowrap"><Pill icon={e.icon} tone={e.tone}>{e.label}</Pill></td>
                    <td className="px-5">
                      <Link href={`/ritmo/${x.txHash}`} className="flex items-center gap-1 font-bold" aria-label={`Ver recibo de ${p?.title ?? "la causa"}`}>Ver <Icon name="right" size={16} /></Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <div className="relative mt-5 pl-8 lg:hidden before:absolute before:top-[18px] before:bottom-16 before:left-2 before:w-[3px] before:bg-noche">
          {dons.map((x, i) => {
            const p = d.projects.find((y) => y.id === x.projectId);
            const e = estado(p);
            const pendiente = e.label === "Registrado";
            return (
              <div key={x.id} className="soft-card relative mb-3.5 overflow-visible p-4 before:absolute before:top-[21px] before:-left-8 before:h-[13px] before:w-[13px] before:rounded-full before:border-[3px] before:border-noche before:bg-mango">
                <div className="flex items-center justify-between">
                  <Pill icon={e.icon} tone={e.tone}>{e.label}</Pill>
                  <small className="text-sm">{new Date(x.at).toLocaleDateString("es-CO", { day: "2-digit", month: "short" })}</small>
                </div>
                <h3 className="mt-2.5 font-display font-bold">{p?.title ?? "Causa"}</h3>
                <RitmoBars hash={x.txHash} height={34} mode="acento" seed={i} count={36} />
                <Link href={`/ritmo/${x.txHash}`} className="flex items-center justify-between">
                  <b>{cop(usdToCop(x.amountUsd))}</b>
                  <Icon name={pendiente ? "clock" : "right"} size={18} />
                </Link>
                {pendiente && (
                  <>
                    <hr className="my-2 border-noche/15" />
                    <small className="text-sm">En custodia hasta aprobar el hito.</small>
                    {x.simulated ? (
                      <span className="flex h-11 items-center text-sm text-noche/50">Transacción de prueba</span>
                    ) : (
                      <a href={explorerTx(x.txHash)} target="_blank" rel="noreferrer" className="flex h-11 items-center gap-1.5 text-sm font-bold">
                        Ver en Stellar <Icon name="out" size={16} />
                      </a>
                    )}
                  </>
                )}
              </div>
            );
          })}
        </div>
        </>
      )}
    </div>
  );
}
