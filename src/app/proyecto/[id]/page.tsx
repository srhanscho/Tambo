"use client";
import Link from "next/link";
import Image from "next/image";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { BRAND } from "@/config/brand";
import { CircleButton, Icon, Pill } from "@/components/Icon";
import { STATUS_UI } from "@/components/DrumHitos";
import { EscrowSync } from "@/components/EscrowSync";
import { Mascota } from "@/components/Mascota";
import { RitmoBars } from "@/components/RitmoBars";
import { db, projectTotals, useDB } from "@/lib/store";
import { cop, copToUsd, usd, usdToCop } from "@/lib/format";
import { fundEscrow } from "@/lib/escrow";
import { roleStore } from "@/lib/role";
import { usePollarLogin, useWallet } from "@/lib/stellar/wallet";
import { donationHit, play, CANCION } from "@/lib/audio/drums";
import { Ilustracion } from "@/components/Ilustracion";
import { portadaDe } from "@/lib/ilustraciones";

type Step = "ver" | "aportar" | "pendiente" | "confirmado" | "error";
const PRESETS_COP = [10_000, 25_000, 50_000];
const PRESETS_USD = [5, 10, 25];
const NAPA_COP = 1_000;

/** 03 · Proyecto, 04 · Aportar, 05 · Pendiente y 06 · Confirmado */
export default function ProjectPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const d = useDB();
  const donante = roleStore.use() === "donante";
  const p = d.projects.find((x) => x.id === id);
  const [step, setStep] = useState<Step>("ver");
  const [currency, setCurrency] = useState<"COP" | "USD">("COP");
  const [amountCop, setAmountCop] = useState(25_000);
  const [napa, setNapa] = useState(true);
  const [err, setErr] = useState("");
  const [lastHash, setLastHash] = useState("");
  const [prueba, setPrueba] = useState(false);
  const [copied, setCopied] = useState(false);
  const address = useWallet();
  const pollarLogin = usePollarLogin();

  if (!p) return <p>No encontramos esta causa. <Link className="underline" href="/causas">Ver causas</Link></p>;
  const org = d.orgs.find((o) => o.slug === p.orgSlug);
  const t = projectTotals(d, p.id);
  const raised = usdToCop(t.raisedUsd);
  const allReleased = p.milestones.every((m) => m.status === "liberado");
  const real = !!p.contractId;
  // El escrow real solo recibe el aporte a la causa: la ñapa todavía no tiene cuenta propia en la cadena.
  const napaCop = napa && !real ? NAPA_COP : 0;
  const ejemplo = p.simulated ? "Ejemplo" : "";

  async function confirmar() {
    setStep("pendiente");
    setErr("");
    try {
      const amountUsd = copToUsd(amountCop);
      const r = await fundEscrow(p!, amountUsd);
      db.addDonation({ id: crypto.randomUUID(), projectId: p!.id, amountUsd, napaUsd: copToUsd(napaCop), amountCop, napaCop, copPerUsd: BRAND.copPerUsd, txHash: r.txHash, at: new Date().toISOString(), simulated: r.simulated });
      setLastHash(r.txHash);
      setPrueba(r.simulated);
      donationHit(amountUsd);
      setTimeout(() => setStep("confirmado"), 1400);
    } catch (e) {
      setErr((e as Error).message);
      setStep("error");
    }
  }

  async function compartir(url: string) {
    try {
      if (navigator.share) await navigator.share({ title: BRAND.name, text: `Aporté a “${p!.title}”. ${BRAND.slogan}.`, url });
      else {
        await navigator.clipboard.writeText(url);
        setCopied(true);
      }
    } catch {}
  }

  // 05 · Pendiente
  if (step === "pendiente" || step === "error")
    return (
      <div className="paso-aporte flex min-h-[calc(100vh-170px)] flex-col lg:min-h-0 lg:w-full lg:max-w-lg lg:rounded-3xl lg:bg-white lg:p-6 lg:shadow-lg">
        <div className="flex items-center justify-between">
          <Image src="/logo.svg" alt={BRAND.name} width={105} height={28} />
          <CircleButton icon="close" label="Cerrar" onClick={() => setStep("ver")} />
        </div>
        <div className="relative my-12 grid h-[272px] place-items-center">
          {[112, 154, 204, 254].map((s, i) => (
            <i key={s} className="absolute rounded-full border-2 border-caribe" style={{ width: s, height: s, opacity: 1 - i * 0.25, animation: `pulse-ring 2s ease-in-out ${-i * 0.4}s infinite alternate` }} />
          ))}
          <span className="grid h-[88px] w-[88px] place-items-center rounded-full bg-noche text-mango">
            <Icon name="beat" size={46} />
          </span>
        </div>
        <div className="space-y-4 text-center">
          {step === "error" ? (
            <>
              <h1 className="h-screen-title">No pudimos completar el aporte</h1>
              <p className="text-sm">{err}</p>
            </>
          ) : (
            <>
              <div className="flex justify-center">
                <Pill icon="clock">Pendiente</Pill>
              </div>
              <h1 className="h-screen-title">Estamos verificando tu aporte</h1>
              <p>Puedes salir de esta pantalla y revisar el estado en Mi ritmo.</p>
            </>
          )}
        </div>
        <div className="mt-auto pt-8">
          <button className="btn-primary w-full border-0 shadow-none" onClick={step === "error" ? confirmar : () => router.push("/mi-ritmo")}>
            {step === "error" ? "Intentar de nuevo" : "Consultar estado"} <Icon name="refresh" />
          </button>
        </div>
      </div>
    );

  // 06 · Confirmado
  if (step === "confirmado")
    return (
      <div className="paso-aporte flex min-h-[calc(100vh-170px)] flex-col lg:min-h-0 lg:w-full lg:max-w-lg lg:rounded-3xl lg:bg-white lg:p-6 lg:shadow-lg">
        <div className="flex items-center justify-between">
          <Pill icon="check">{prueba ? "Aporte de prueba" : "Aporte confirmado en Stellar"}</Pill>
          <CircleButton icon="close" label="Cerrar" onClick={() => setStep("ver")} />
        </div>
        <div className="mt-7 text-center">
          <Mascota pose="celebra" size={160} className="mx-auto" />
          <h1 className="h-screen-title mt-4">Gracias por aportar a {p.title.charAt(0).toLowerCase() + p.title.slice(1)}</h1>
        </div>
        <div className="mt-7 rounded-3xl bg-noche p-4 text-crema">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-bold">Tu ritmo único</h2>
            <Icon name="music" />
          </div>
          <RitmoBars hash={lastHash} />
          <p className="text-sm">Cada golpe nace del código de tu aporte.</p>
        </div>
        <div className="mt-auto space-y-3 pt-8">
          <Link href={`/ritmo/${lastHash}`} className="btn-primary w-full border-0 shadow-none">
            Ver recibo <Icon name="file" />
          </Link>
          <button className="btn-dark w-full border-0" onClick={() => compartir(`${location.origin}/ritmo/${lastHash}`)}>
            {copied ? "¡Link copiado!" : "Compartir"} <Icon name="share" />
          </button>
        </div>
      </div>
    );

  // Solo la vista de donante puede aportar.
  const aportar = donante && (
    <button className="btn-primary w-full border-0 shadow-[0_6px_20px_#1813371a]" onClick={() => setStep("aportar")}>
      Aportar <Icon name="heart" />
    </button>
  );

  // 03 · Proyecto (+ 04 · hoja Aportar encima)
  return (
    <div className="vista-amplia lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(21rem,38%)] lg:grid-rows-[auto_1fr] lg:gap-x-8">
      <div className="contents lg:block">
        <div className="relative -mx-6 -mt-6 mb-4 h-[220px] overflow-hidden px-6 pt-4 lg:mx-0 lg:mt-0 lg:h-[300px] lg:rounded-3xl">
          <Ilustracion nombre={portadaDe(p)} prioridad sizes="(min-width: 1024px) 60vw, 100vw" />
          <div className="relative flex justify-between">
            <CircleButton icon="back" label="Volver" onClick={() => router.back()} />
            <CircleButton icon="share" label="Compartir" onClick={() => compartir(location.href)} />
          </div>
        </div>
        <h1 className="h-screen-title">{p.title}</h1>
        <p className="mt-2.5 font-bold">{org?.name}</p>
        {org?.sello && (
          <Link href={`/sello/${org.slug}`} className="mt-1.5 inline-block">
            <Pill icon="seal">{org.sello.simulated ? "Sello Renova de ejemplo" : "Sello Renova verificado"}</Pill>
          </Link>
        )}
        <p className="mt-4 hidden lg:block">{p.description}</p>
      </div>

      <div className="contents lg:sticky lg:top-8 lg:row-span-2 lg:block lg:max-h-[calc(100dvh-4rem)] lg:self-start lg:overflow-y-auto lg:overscroll-contain lg:p-1">
        <div className="mt-3 rounded-3xl bg-noche p-3 text-crema lg:mt-0">
          <div className="flex justify-between text-sm">
            <span>Fondos en COP</span>
            <span>{ejemplo}</span>
          </div>
          <div className="mt-2 flex justify-between lg:flex-col lg:gap-2 lg:[&>div]:flex lg:[&>div]:justify-between">
            {[
              ["Entró", raised],
              ["Liberado", t.releasedCop],
              ["Por liberar", Math.max(0, raised - t.releasedCop)],
            ].map(([label, v], i) => (
              <div key={label as string}>
                <p className="text-sm">{label}</p>
                <b className={i === 1 ? "text-caribe" : "text-white"}>{cop(v as number)}</b>
              </div>
            ))}
          </div>
        </div>

        {p.contractId && (
          <div className="mt-4">
            <EscrowSync key={p.contractId} project={p} />
          </div>
        )}
        <div className="mt-6 hidden lg:block">{aportar}</div>
      </div>

      <div className="contents lg:block">
        <h2 className="mt-4 font-display text-xl font-bold">Hitos y evidencias</h2>
        <ol className="mt-1">
          {[...p.milestones].map((m, i) => ({ m, i })).reverse().map(({ m, i }, j, arr) => {
            const ui = STATUS_UI[m.status];
            const detail = m.status === "pendiente" ? "Falta evidencia" : m.status === "liberado" ? "Ver informe" : "Ver factura";
            return (
              <li key={i} className="relative flex h-[58px] items-center gap-2.5 lg:h-auto lg:min-h-[58px] lg:py-2">
                {j < arr.length - 1 && <span className="absolute top-[46px] left-[17px] h-6 border-l-2 border-dotted border-noche/35" />}
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full" style={{ background: ui.color }}>
                  <Icon name={ui.icon} size={18} />
                </span>
                <div className="flex-1 leading-tight">
                  <b>{ui.label}</b>
                  <small className="block text-sm">
                    {m.title} · {detail}
                  </small>
                </div>
                <b className="text-sm">{cop(m.amountCop)}</b>
                {m.evidence && <Icon name="right" size={16} />}
              </li>
            );
          })}
        </ol>
        {allReleased && (
          <button className="btn-ghost mt-3 w-full" onClick={() => play(CANCION)}>
            <Icon name="music" size={18} /> Escuchar la canción de la causa
          </button>
        )}
        <div className="h-4" />
      </div>

      <div className="sticky bottom-[100px] mt-6 lg:hidden">{aportar}</div>

      {step === "aportar" && (
        <div className="fixed inset-0 z-40 mx-auto max-w-[480px] lg:grid lg:max-w-none lg:place-items-center lg:p-6">
          <button className="absolute inset-0 bg-noche/35" aria-label="Cerrar" onClick={() => setStep("ver")} />
          <div role="dialog" aria-modal="true" aria-label="Aportar" className="absolute inset-x-0 top-[93px] bottom-0 overflow-y-auto rounded-t-[32px] bg-crema px-6 pt-2 pb-8 lg:relative lg:inset-auto lg:max-h-[calc(100dvh-3rem)] lg:w-full lg:max-w-lg lg:overscroll-contain lg:rounded-[32px] lg:pt-4">
            <div className="mx-auto h-[5px] w-10 rounded-md bg-noche/20 lg:hidden" />
            <div className="mt-2.5 flex items-center justify-between">
              <h1 className="h-screen-title">Aportar</h1>
              <CircleButton icon="close" label="Cerrar" onClick={() => setStep("ver")} />
            </div>
            <div className="mt-3 flex items-center justify-between">
              <b>Tu aporte</b>
              <div className="flex rounded-3xl bg-noche/5 p-[3px]">
                {(["COP", "USD"] as const).map((c) => (
                  <button key={c} onClick={() => setCurrency(c)} className={`grid h-11 min-w-[55px] place-items-center rounded-[22px] text-sm font-bold ${currency === c ? "bg-white shadow-sm" : ""}`}>
                    {c}
                  </button>
                ))}
              </div>
            </div>
            <div className="mt-2 text-center">
              <p className="font-display text-[44px] leading-[58px] font-bold">{currency === "COP" ? cop(amountCop) : usd(copToUsd(amountCop))}</p>
              <p className="text-sm">
                ≈ {currency === "COP" ? `${copToUsd(amountCop).toLocaleString("es-CO")} USD` : `${cop(amountCop)} COP`} · Tasa de ejemplo
              </p>
            </div>
            <div className="mt-4 flex gap-2">
              {(currency === "COP" ? PRESETS_COP : PRESETS_USD.map(usdToCop)).map((v, i) => (
                <button key={v} onClick={() => setAmountCop(v)} className={`h-11 flex-1 rounded-[22px] border text-sm font-bold ${amountCop === v ? "border-noche bg-noche text-white" : "border-noche/15 bg-white"}`}>
                  {currency === "COP" ? cop(v) : usd(PRESETS_USD[i])}
                </button>
              ))}
            </div>
            {!real && <label className="mt-5 flex items-center justify-between gap-3">
              <span>
                <b>Ñapa para el fondo común</b>
                <br />
                <small className="text-sm">Suma {cop(NAPA_COP)} COP si quieres.</small>
              </span>
              <input type="checkbox" className="peer sr-only" checked={napa} onChange={(e) => setNapa(e.target.checked)} />
              <span className={`flex h-8 w-[52px] shrink-0 rounded-full p-[3px] transition lg:peer-focus-visible:outline-2 lg:peer-focus-visible:outline-offset-2 ${napa ? "justify-end bg-caribe" : "bg-noche/15"}`} aria-hidden="true">
                <span className="h-[26px] w-[26px] rounded-full bg-noche" />
              </span>
            </label>}
            <div className="soft-card mt-4 space-y-2 p-4 text-sm">
              <Line a={<b>Resumen</b>} b={`${ejemplo ? "Ejemplo · " : ""}COP`} />
              <Line a="Destinatario" b={org?.name || ""} />
              <Line a="Aporte al proyecto" b={cop(amountCop)} />
              {!real && <Line a="Ñapa" b={cop(napaCop)} />}
              <Line a="Comisiones" b="$0" />
              <hr className="border-noche/15" />
              <div className="text-base">
                <Line a={<b>Total</b>} b={`${cop(amountCop + napaCop)} COP`} />
              </div>
            </div>
            <p className="mt-4 flex items-center gap-2 text-sm">
              <Icon name="seal" size={25} /> {real ? "Firmas en Stellar Testnet. Tu aporte queda en custodia y se libera al aprobar cada hito." : "Causa de ejemplo: este aporte es de prueba y no mueve fondos en Stellar."}
            </p>
            {real && !address ? (
              // Sin cuenta no hay quién firme: se entra con correo o Google aquí mismo, sin pasar por Perfil.
              pollarLogin ? (
                <button className="btn-primary mt-6 w-full border-0 shadow-none" onClick={pollarLogin}>
                  Entrar con correo o Google para aportar
                </button>
              ) : (
                <Link href="/perfil" className="btn-primary mt-6 w-full border-0 shadow-none">
                  Entrar en Perfil para aportar
                </Link>
              )
            ) : (
              <button className="btn-primary mt-6 w-full border-0 shadow-none" onClick={confirmar}>
                Confirmar aporte <Icon name="lock" />
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function Line({ a, b }: { a: React.ReactNode; b: string }) {
  return (
    <div className="flex justify-between gap-3">
      <span>{a}</span>
      <b className="text-right">{b}</b>
    </div>
  );
}
