"use client";
import Link from "next/link";
import { useState } from "react";
import { BRAND } from "@/config/brand";
import { Icon, Pill, type IconName } from "@/components/Icon";
import { DrumHitos, STATUS_UI } from "@/components/DrumHitos";
import { Mascota } from "@/components/Mascota";
import { ModeBadge } from "@/components/ModeBadge";
import { SesionBox } from "@/components/RoleSwitch";
import { TxLink } from "@/components/TxLink";
import { db, modulesDone, projectTotals, useDB } from "@/lib/store";
import { cop, usd, usdToCop } from "@/lib/format";
import { MODULES, type Milestone, type Project } from "@/lib/types";
import { emitirSello, revocarSello } from "@/lib/stellar/sello";
import { currentAddress } from "@/lib/stellar/wallet";
import { STELLAR } from "@/lib/stellar/config";
import { approveMilestone, releaseMilestone, deployEscrow } from "@/lib/escrow";
import { play, milestonePattern, CANCION } from "@/lib/audio/drums";
import { SelloTambo, Tambor } from "@/components/Ilustracion";
import { Logo } from "@/components/Ilustracion";
import { IconoCaribe } from "@/components/Ilustracion";

type Section = "resumen" | "organizaciones" | "campanas" | "evidencias" | "fondos" | "donantes" | "certificados";
const MENU: { key: Section; label: string; icon: IconName }[] = [
  { key: "resumen", label: "Resumen", icon: "home" },
  { key: "organizaciones", label: "Organizaciones", icon: "leaf" },
  { key: "campanas", label: "Campañas", icon: "music" },
  { key: "evidencias", label: "Evidencias", icon: "file" },
  { key: "fondos", label: "Fondos", icon: "lock" },
  { key: "donantes", label: "Donantes", icon: "user" },
  { key: "certificados", label: "Certificados", icon: "seal" },
];

/**
 * Panel de administración de Reciclando Sonrisas. Pensado para escritorio:
 * ocupa toda la pantalla por encima de la columna móvil.
 */
export default function Admin() {
  const d = useDB();
  const [sec, setSec] = useState<Section>("resumen");
  const [busy, setBusy] = useState("");
  const [err, setErr] = useState("");

  const pendingCampaigns = d.projects.filter((p) => p.review === "pendiente");
  const evidence = d.projects.flatMap((p) => p.milestones.map((m, i) => ({ p, m, i }))).filter((x) => x.m.status === "en_revision" || x.m.status === "aprobado");
  const kycPending = d.donations.filter((x) => x.kyc !== "verificado");
  const totals = d.projects.map((p) => {
    const t = projectTotals(d, p.id);
    const inCop = usdToCop(t.raisedUsd);
    return { p, inCop, released: t.releasedCop, custody: Math.max(0, inCop - t.releasedCop) };
  });
  const sum = (k: "inCop" | "released" | "custody") => totals.reduce((s, x) => s + x[k], 0);
  const napa = d.donations.reduce((s, x) => s + x.napaUsd, 0);
  const badges: Partial<Record<Section, number>> = { campanas: pendingCampaigns.length, evidencias: evidence.length, donantes: kycPending.length };

  async function run(key: string, fn: () => Promise<void>) {
    setBusy(key);
    setErr("");
    try {
      await fn();
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setBusy("");
    }
  }

  const issuer = async () => {
    const address = currentAddress();
    return address ? STELLAR.foundation || address : null;
  };

  return (
    <div className="fixed inset-0 z-50 flex overflow-hidden bg-crema">
      <aside className="hidden w-60 shrink-0 flex-col overflow-y-auto border-r border-noche/10 bg-white p-5 md:flex">
        <Logo width={112} height={30} />
        <p className="mt-1 text-sm text-noche/60">Panel de {BRAND.foundation}</p>
        <nav className="mt-8 space-y-1">
          {MENU.map((m) => (
            <button key={m.key} onClick={() => setSec(m.key)} className={`flex h-11 w-full cursor-pointer items-center gap-3 rounded-[12px] px-3 text-left text-[15px] font-medium transition-colors ${sec === m.key ? "bg-[var(--color-fill)] font-semibold text-noche" : "text-noche/75 hover:bg-noche/5"}`}>
              <Icon name={m.icon} size={20} />
              <span className="flex-1">{m.label}</span>
              {!!badges[m.key] && <span className="rounded-full bg-coral px-2 text-sm text-white">{badges[m.key]}</span>}
            </button>
          ))}
        </nav>
        <div className="mt-auto space-y-3 text-sm">
          <ModeBadge />
          <p className="flex items-center gap-2 font-semibold"><Icon name="seal" size={16} /> Sello {BRAND.program}</p>
          <SesionBox />
        </div>
      </aside>

      <div className="flex-1 overflow-y-auto">
        {/* menú compacto en pantallas pequeñas */}
        {/* control segmentado al estilo iOS, con vidrio esmerilado al hacer scroll */}
        <div className="glass sticky top-0 z-10 border-b border-[var(--color-separator)] px-3 py-2 md:hidden">
          <div role="tablist" aria-label="Secciones del panel" className="flex gap-0.5 overflow-x-auto rounded-[10px] bg-[var(--color-fill)] p-0.5">
            {MENU.map((m) => (
              <button
                key={m.key}
                role="tab"
                aria-selected={sec === m.key}
                onClick={() => setSec(m.key)}
                className={`min-h-9 shrink-0 cursor-pointer rounded-[8px] px-3 text-[13px] font-semibold transition-all duration-200 ${sec === m.key ? "bg-white text-noche shadow-[0_1px_3px_#18133726]" : "text-noche/70"}`}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>
        <div className="hidden items-center gap-3 px-10 pt-5 text-sm md:flex">
          <span className="text-noche/50">{BRAND.name}</span>
          <Icon name="right" size={14} />
          <b>Panel fundación</b>
          <span className="ml-auto text-noche/50">{d.projects.some((p) => p.simulated) ? "Ejemplo" : ""}</span>
          <span className="flex items-center gap-1"><Icon name="pin" size={16} /> Atlántico</span>
          <span className="grid h-9 w-9 place-items-center rounded-full bg-white shadow-sm"><Icon name="bell" size={18} /></span>
        </div>
        <div className="mx-auto max-w-6xl space-y-6 p-6 pb-32 md:px-10 md:pt-6">
          <SesionBox className="md:hidden" />
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="mb-3 flex items-center gap-3">
                <Tambor tipo="alegre" size={56} />
                <SelloTambo size={44} />
              </div>
              <h1 className="h-screen-title">Panel de la fundación</h1>
              <p className="text-sm text-noche/60">{BRAND.foundation} · {d.projects.some((p) => p.simulated) ? "Ejemplo · " : ""}COP</p>
            </div>
            <div className="flex items-center gap-3 rounded-[18px] bg-noche px-5 py-3 text-white shadow-[0_8px_24px_#18133733]">
              <Icon name="lock" />
              <div>
                <p className="text-sm text-crema/70">Fondos en custodia</p>
                <p className="font-display text-2xl font-bold">{cop(sum("custody"))}</p>
              </div>
            </div>
          </div>
          {err && <p className="rounded-2xl bg-coral/20 p-3 text-sm">{err}</p>}

          {sec === "resumen" && (
            <>
              <Header title="Hola, equipo de la fundación" sub="Esto es lo que necesita tu atención hoy." />
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <Kpi label="Aportes registrados" value={cop(sum("inCop"))} />
                <Kpi label="En custodia" value={cop(sum("custody"))} tone="mango" />
                <Kpi label="Liberado con evidencia" value={cop(sum("released"))} tone="caribe" />
                <Kpi label="Fondo común (ñapas)" value={usd(napa)} />
              </div>
              <div className="grid gap-4 lg:grid-cols-3">
                <Todo icon="music" n={pendingCampaigns.length} label="campañas por aprobar" onClick={() => setSec("campanas")} />
                <Todo icon="file" n={evidence.length} label="evidencias por revisar" onClick={() => setSec("evidencias")} />
                <Todo icon="user" n={kycPending.length} label="donantes por verificar" onClick={() => setSec("donantes")} />
              </div>
              {pendingCampaigns.length + evidence.length + kycPending.length === 0 && (
                <div className="soft-card flex items-center gap-4 p-6">
                  <Mascota pose="duerme" size={128} />
                  <IconoCaribe nombre="acordeon" size={56} className="icono-flota -ml-6 self-end" />
                  <div>
                    <p className="font-display text-xl font-bold">Sin novedades</p>
                    <p>No hay nada pendiente. Todo al día.</p>
                  </div>
                </div>
              )}
            </>
          )}

          {sec === "organizaciones" && (
            <>
              <Header title="Organizaciones" sub="Avance en los módulos de Renova y Sello en la cadena." />
              <div className="soft-card overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-noche/5">
                    <tr>
                      <th className="p-3">Organización</th>
                      {MODULES.map((m) => (
                        <th key={m.key} className="p-3">{m.title}</th>
                      ))}
                      <th className="p-3">Sello {BRAND.program}</th>
                      <th className="p-3" />
                    </tr>
                  </thead>
                  <tbody>
                    {d.orgs.map((o) => (
                      <tr key={o.slug} className="border-t border-noche/10">
                        <td className="p-3">
                          <b>{o.name}</b>
                          <br />
                          <span className="text-noche/60">{o.municipio} · {modulesDone(o)}/3</span>
                        </td>
                        {MODULES.map((m) => (
                          <td key={m.key} className="p-3">{o.modules[m.key] ? <Pill icon="check">Listo</Pill> : <span className="text-noche/40">Pendiente</span>}</td>
                        ))}
                        <td className="p-3">
                          {o.sello ? (
                            <Link href={`/sello/${o.slug}`}><Pill icon="seal">{o.sello.simulated ? "De ejemplo" : "Vigente"}</Pill></Link>
                          ) : (
                            <span className="text-noche/50">Sin sello</span>
                          )}
                        </td>
                        <td className="p-3 text-right">
                          {o.sello ? (
                            <button className="font-bold text-coral underline" disabled={!!busy} onClick={() => run(o.slug, async () => {
                              await revocarSello(o.sello!);
                              db.upsertOrg({ ...o, sello: undefined });
                            })}>
                              {busy === o.slug ? "Revocando…" : "Revocar"}
                            </button>
                          ) : (
                            <button className="btn-primary h-10 px-4 text-sm" disabled={modulesDone(o) < 3 || !!busy} onClick={() => run(o.slug, async () => {
                              const s = await emitirSello(o, await issuer());
                              db.upsertOrg({ ...o, sello: s });
                              play(milestonePattern(1));
                            })}>
                              {busy === o.slug ? "Emitiendo…" : "Emitir sello"}
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}

          {sec === "campanas" && (
            <>
              <Header title="Campañas por aprobar" sub="Al aprobar, se abre el escrow por hitos en Stellar y la causa se publica." />
              {pendingCampaigns.length === 0 && <Empty text="No hay campañas esperando revisión." />}
              {pendingCampaigns.map((p) => (
                <CampaignCard key={p.id} p={p} orgName={d.orgs.find((o) => o.slug === p.orgSlug)?.name} busy={busy === p.id}
                  onApprove={() => run(p.id, async () => {
                    const r = await deployEscrow(p, d.orgs.find((o) => o.slug === p.orgSlug)?.wallet);
                    db.upsertProject({ ...p, review: "aprobada", contractId: r.contractId, deployTx: r.txHash, simulated: r.simulated });
                  })}
                  onReject={(note) => db.upsertProject({ ...p, review: "rechazada", reviewNote: note })}
                />
              ))}
            </>
          )}

          {sec === "evidencias" && (
            <EvidenceInbox
              items={evidence.map(({ p, m, i }) => ({ p, m, i, org: d.orgs.find((o) => o.slug === p.orgSlug)?.name || "" }))}
              busyKey={busy}
              onApprove={(p, i) => run(`${p.id}-${i}`, async () => {
                // Son dos firmas. Se guarda la aprobación apenas pasa, para que un fallo al liberar no obligue a repetirla.
                let approveTx = p.milestones[i].approveTx;
                if (p.milestones[i].status !== "aprobado") {
                  approveTx = (await approveMilestone(p, i)).txHash;
                  db.upsertProject({ ...p, milestones: p.milestones.map((x, j) => (j === i ? { ...x, status: "aprobado" as const, approveTx } : x)) });
                }
                const r = await releaseMilestone(p, i);
                const milestones = p.milestones.map((x, j) => (j === i ? { ...x, status: "liberado" as const, approveTx, releaseTx: r.txHash } : x));
                db.upsertProject({ ...p, milestones });
                await play(milestonePattern(i));
                if (milestones.every((x) => x.status === "liberado")) await play(CANCION);
              })}
              onReject={(p, i) => db.upsertProject({ ...p, milestones: p.milestones.map((x, j) => (j === i ? { ...x, status: "pendiente" as const, evidence: undefined, rejectedSha: x.evidence?.sha256 } : x)) })}
            />
          )}

          {sec === "fondos" && (
            <>
              <Header title="Fondos en custodia y liberados" sub="Lo que entró a cada escrow, lo liberado con evidencia y lo que sigue protegido." />
              <div className="grid gap-4 sm:grid-cols-3">
                <Kpi label="Entró" value={cop(sum("inCop"))} />
                <Kpi label="En custodia" value={cop(sum("custody"))} tone="mango" />
                <Kpi label="Liberado" value={cop(sum("released"))} tone="caribe" />
              </div>
              <div className="space-y-3">
                {totals.filter((x) => x.p.review !== "pendiente").map(({ p, inCop, released, custody }) => {
                  const max = Math.max(p.goalCop, inCop) || 1;
                  return (
                    <div key={p.id} className="soft-card flex items-center gap-4 p-4">
                      <DrumHitos milestones={p.milestones} size={64} />
                      <div className="flex-1 space-y-2">
                        <div className="flex justify-between gap-3">
                          <b>{p.title}</b>
                          <span className="text-sm text-noche/60">Meta {cop(p.goalCop)}</span>
                        </div>
                        <div className="flex h-4 overflow-hidden rounded-full bg-noche/10" role="img" aria-label={`Liberado ${cop(released)}, en custodia ${cop(custody)}`}>
                          <div className="bg-caribe" style={{ width: `${(released / max) * 100}%` }} />
                          <div className="bg-mango" style={{ width: `${(custody / max) * 100}%` }} />
                        </div>
                        <div className="flex flex-wrap gap-4 text-sm">
                          <span>Entró <b>{cop(inCop)}</b></span>
                          <span>Liberado <b>{cop(released)}</b></span>
                          <span>En custodia <b>{cop(custody)}</b></span>
                          <span className="flex gap-1">
                            {p.milestones.map((m, i) => (
                              <span key={i} className="h-3 w-3 rounded-full" title={`Hito ${i + 1}: ${STATUS_UI[m.status].label}`} style={{ background: STATUS_UI[m.status].color }} />
                            ))}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}

          {sec === "donantes" && (
            <>
              <Header title="Donantes" sub="La verificación previa (prevención de lavado) se hace fuera de la cadena. Aquí solo queda el estado y una referencia interna." />
              <div className="soft-card overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-noche/5">
                    <tr>
                      <th className="p-3">Fecha</th>
                      <th className="p-3">Causa</th>
                      <th className="p-3">Aporte</th>
                      <th className="p-3">Transacción</th>
                      <th className="p-3">Verificación</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[...d.donations].reverse().map((x) => (
                      <tr key={x.id} className="border-t border-noche/10">
                        <td className="p-3">{new Date(x.at).toLocaleDateString("es-CO")}</td>
                        <td className="p-3">{d.projects.find((p) => p.id === x.projectId)?.title}</td>
                        <td className="p-3 font-bold">{usd(x.amountUsd)}</td>
                        <td className="p-3"><TxLink hash={x.txHash} simulated={x.simulated} /></td>
                        <td className="p-3">
                          {x.kyc === "verificado" ? (
                            <Pill icon="check">Verificado · {x.kycRef}</Pill>
                          ) : (
                            <button className="btn-primary h-10 px-4 text-sm" onClick={() => db.updateDonation(x.id, { kyc: "verificado", kycRef: `RS-${x.id.slice(0, 6).toUpperCase()}` })}>
                              Marcar verificado
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}

          {sec === "certificados" && (
            <>
              <Header title="Certificados de donación" sub="Se emiten para donantes verificados, con el hash del aporte como soporte." />
              {d.donations.filter((x) => x.kyc === "verificado").length === 0 && <Empty text="Verifica un donante para emitir su certificado." />}
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {d.donations.filter((x) => x.kyc === "verificado").map((x) => (
                  <Link key={x.id} href={`/certificado/${x.txHash}`} className="soft-card flex items-center gap-3 p-4">
                    <span className="grid h-11 w-11 place-items-center rounded-full bg-caribe/30"><Icon name="file" /></span>
                    <span className="flex-1">
                      <b>{usd(x.amountUsd)}</b>
                      <small className="block text-sm">{x.kycRef} · {new Date(x.at).toLocaleDateString("es-CO")}</small>
                    </span>
                    <Icon name="right" size={18} />
                  </Link>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function Header({ title, sub }: { title: string; sub: string }) {
  return (
    <div>
      <h2 className="font-display text-2xl font-bold">{title}</h2>
      <p className="mt-1 text-noche/70">{sub}</p>
    </div>
  );
}

function Kpi({ label, value, tone }: { label: string; value: string; tone?: "mango" | "caribe" }) {
  const bar = tone === "mango" ? "bg-mango" : tone === "caribe" ? "bg-caribe" : "bg-noche/15";
  return (
    <div className="soft-card p-5">
      <span className={`mb-3 block h-1.5 w-10 rounded-full ${bar}`} />
      <p className="font-display text-2xl font-bold">{value}</p>
      <p className="text-sm text-noche/60">{label}</p>
    </div>
  );
}

function Todo({ icon, n, label, onClick }: { icon: IconName; n: number; label: string; onClick: () => void }) {
  return (
    <button onClick={onClick} className="soft-card flex items-center gap-3 p-5 text-left">
      <span className={`grid h-11 w-11 place-items-center rounded-full ${n ? "bg-mango" : "bg-noche/5"}`}><Icon name={icon} /></span>
      <span className="flex-1">
        <b className="font-display text-2xl">{n}</b> <span>{label}</span>
      </span>
      <Icon name="right" size={18} />
    </button>
  );
}

function Empty({ text }: { text: string }) {
  return (
    <div className="soft-card flex items-center gap-4 p-6 text-noche/60">
      <IconoCaribe nombre="planta" size={64} className="icono-flota shrink-0" />
      <p>{text}</p>
    </div>
  );
}

function CampaignCard({ p, orgName, busy, onApprove, onReject }: { p: Project; orgName?: string; busy: boolean; onApprove: () => void; onReject: (note: string) => void }) {
  const [note, setNote] = useState("");
  const sum = p.milestones.reduce((s, m) => s + m.amountCop, 0);
  return (
    <div className="soft-card grid gap-4 p-5 lg:grid-cols-[1fr_300px]">
      <div className="space-y-2">
        <p className="text-sm text-noche/60">{orgName} · enviada el {new Date(p.createdAt).toLocaleDateString("es-CO")}</p>
        <p className="font-display text-xl font-bold">{p.title}</p>
        <p className="text-sm">{p.description}</p>
        <ul className="space-y-1 text-sm">
          {p.milestones.map((m, i) => (
            <li key={i} className="flex justify-between border-b border-dashed border-noche/15 pb-1">
              <span>Hito {i + 1}: {m.title}</span>
              <b>{cop(m.amountCop)}</b>
            </li>
          ))}
        </ul>
        <p className={`text-sm ${sum === p.goalCop ? "" : "text-coral"}`}>Meta {cop(p.goalCop)} · suma de hitos {cop(sum)}</p>
      </div>
      <div className="space-y-2">
        <button className="btn-primary w-full" disabled={busy} onClick={onApprove}>
          {busy ? "Abriendo escrow…" : "Aprobar y abrir escrow"}
        </button>
        <input className="input text-sm" aria-label="Ajuste que pides (opcional)" placeholder="Ajuste que pides (opcional)" value={note} onChange={(e) => setNote(e.target.value)} />
        <button className="btn-ghost w-full" onClick={() => onReject(note || "Revisar presupuesto")}>Pedir ajustes</button>
      </div>
    </div>
  );
}

type InboxItem = { p: Project; m: Milestone; i: number; org: string };

/** Bandeja de evidencias: lista a la izquierda y detalle con la revisión de Compa a la derecha. */
function EvidenceInbox({ items, busyKey, onApprove, onReject }: { items: InboxItem[]; busyKey: string; onApprove: (p: Project, i: number) => void; onReject: (p: Project, i: number) => void }) {
  const [sel, setSel] = useState(0);
  if (items.length === 0) return <Empty text="No hay evidencias por revisar. Todo al día." />;
  const cur = items[Math.min(sel, items.length - 1)];
  const ev = cur.m.evidence;
  const verdict = ev?.compa?.verdict;
  return (
    <div className="grid gap-5 lg:grid-cols-[320px_1fr]">
      <div className="soft-card self-start">
        <div className="flex items-center justify-between p-4">
          <h2 className="font-display text-xl font-bold">Evidencias</h2>
          <Pill icon="file" tone="mango">{items.length} nuevas</Pill>
        </div>
        <ul>
          {items.map((x, k) => (
            <li key={`${x.p.id}-${x.i}`}>
              <button onClick={() => setSel(k)} className={`w-full border-t border-noche/10 p-4 text-left ${k === sel ? "border-l-4 border-l-mango bg-mango/15" : ""}`}>
                <div className="flex justify-between gap-2">
                  <b>{x.m.title}</b>
                  <small className="text-sm text-noche/50">{x.m.evidence ? new Date(x.m.evidence.at).toLocaleDateString("es-CO", { day: "numeric", month: "short" }) : ""}</small>
                </div>
                <small className="block text-sm text-noche/60">{x.org} · {x.m.evidence?.fileName.split(".").pop()?.toUpperCase()}</small>
                <span className="mt-1 inline-block">
                  {x.m.evidence?.compa?.verdict === "ok" ? <Pill icon="check">Cuadra</Pill> : <Pill icon="clock" tone="coral">Revisar</Pill>}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>
      <div className="soft-card space-y-4 p-6">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl font-bold">{cur.m.title}</h2>
            <p className="text-sm text-noche/60">{cur.org} · Hito {cur.i + 1} por {cop(cur.m.amountCop)}</p>
          </div>
          <Pill icon="clock" tone="mango">En revisión</Pill>
        </div>
        {ev && (
          <div className="rounded-3xl bg-crema p-5">
            <div className="mx-auto max-w-md space-y-3 rounded-2xl bg-white p-5 text-sm shadow-sm">
              <div className="flex justify-between">
                <b className="flex items-center gap-2"><span className="grid h-8 w-8 place-items-center rounded-full bg-mango/40"><Icon name="music" size={16} /></span>{ev.fileName}</b>
                <span className="text-right text-noche/50">{ev.via === "whatsapp" ? "Vía WhatsApp" : "Vía web"}<br />{new Date(ev.at).toLocaleDateString("es-CO")}</span>
              </div>
              <div className="flex justify-between"><span>Organización</span><b>{cur.org}</b></div>
              <div className="flex justify-between"><span>Concepto</span><b>{cur.m.title}</b></div>
              <hr className="border-noche/10" />
              <div className="flex justify-between"><span>Total de la factura</span><b>{cop(ev.declaredAmount || 0)} COP</b></div>
              <p className="font-mono text-xs break-all text-noche/40">Huella sha256 {ev.sha256}</p>
            </div>
          </div>
        )}
        {ev?.compa && (
          <div className={`rounded-2xl p-4 ${verdict === "ok" ? "bg-caribe/15" : "bg-coral/15"}`}>
            <div className="flex items-center justify-between">
              <b className="flex items-center gap-2"><Icon name="beat" size={18} /> {BRAND.assistant} · Asistente IA</b>
              {verdict === "ok" ? <Pill icon="check">Cuadra</Pill> : <Pill icon="clock" tone="coral">Revisar</Pill>}
            </div>
            <p className="mt-1 text-sm">{ev.compa.message}</p>
            <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm">
              {ev.compa.checks.map((c) => <li key={c.label} className="flex items-center gap-1"><Icon name={c.ok ? "tick" : "alert"} size={15} className={c.ok ? "text-caribe" : "text-coral"} /> {c.label}</li>)}
            </ul>
          </div>
        )}
        <div className="grid gap-3 sm:grid-cols-2">
          <button className="btn-ghost" disabled={!!busyKey || cur.m.status === "aprobado"} onClick={() => onReject(cur.p, cur.i)}>Pedir más evidencia</button>
          <button className="btn-primary border-0 shadow-none" disabled={!!busyKey} onClick={() => onApprove(cur.p, cur.i)}>
            {busyKey === `${cur.p.id}-${cur.i}` ? "Firmando…" : cur.m.status === "aprobado" ? "Liberar fondos" : "Aprobar y liberar"} <Icon name="check" />
          </button>
        </div>
        {ev && <TxLink hash={ev.txHash} simulated={cur.p.simulated} label="registro de la evidencia" />}
      </div>
    </div>
  );
}
