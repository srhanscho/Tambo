"use client";
import Link from "next/link";
import { useState } from "react";
import { BRAND } from "@/config/brand";
import { db } from "@/lib/store";
import type { Project } from "@/lib/types";
import { cop, shortHash, slugify } from "@/lib/format";
import { useWallet } from "@/lib/stellar/wallet";
import { suggestCampaign } from "@/lib/compa";
import { useOrg } from "@/lib/useOrg";
import { Icon } from "@/components/Icon";

/** Crear una campaña y enviarla a revisión. Solo con el Sello. */
export default function CampanaPage() {
  const { org } = useOrg();
  return (
    <section className="space-y-4">
      <h1 className="title">Campaña</h1>
      <CuentaReceptora />
      {org.sello ? (
        <NewCampaign key={org.slug} orgSlug={org.slug} />
      ) : (
        <div className="card space-y-3">
          <p className="flex items-center gap-2"><Icon name="lock" size={18} /> Necesitas el Sello {BRAND.program} para crear una campaña.</p>
          <Link href="/organizacion" className="btn-ghost">Ir a Formación</Link>
        </div>
      )}
    </section>
  );
}

/** Cuenta de Stellar a la que el escrow entrega los fondos de la organización. */
function CuentaReceptora() {
  const { org } = useOrg();
  const address = useWallet();
  return (
    <div className="card space-y-2 text-sm">
      <p className="font-bold">Cuenta que recibe los fondos</p>
      <p>{org.wallet ? <span className="font-mono">{shortHash(org.wallet, 6)}</span> : "Todavía no registras una. Sin ella no se puede abrir un escrow real."}</p>
      {!address && <Link href="/perfil" className="btn-ghost">Entrar con correo o Google en Perfil</Link>}
      {address && address !== org.wallet && (
        <button className="btn-ghost" onClick={() => db.upsertOrg({ ...org, wallet: address })}>Usar {shortHash(address, 6)}</button>
      )}
    </div>
  );
}

function NewCampaign({ orgSlug }: { orgSlug: string }) {
  const [title, setTitle] = useState("Tambores y sonido para bailar reciclando");
  const [item, setItem] = useState("tambores y equipo de sonido");
  const [goal, setGoal] = useState(1_000_000);
  const [desc, setDesc] = useState("Los niños del barrio bailan mientras recogen residuos. Con tambores propios y un equipo de sonido pueden hacer jornadas cada sábado.");
  const [ms, setMs] = useState([
    { title: "Compra de tambores", amountCop: 500_000 },
    { title: "Equipo de sonido", amountCop: 250_000 },
    { title: "Jornada de lanzamiento y registro", amountCop: 250_000 },
  ]);
  const [compa, setCompa] = useState("");
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const sum = ms.reduce((s, m) => s + m.amountCop, 0);

  async function create() {
    setBusy(true);
    setErr("");
    try {
      const base: Project = {
        id: `${slugify(title)}-${Date.now().toString(36).slice(-4)}`,
        orgSlug,
        title,
        description: desc,
        goalCop: goal,
        milestones: ms.map((m) => ({ ...m, status: "pendiente" as const })),
        simulated: true,
        createdAt: new Date().toISOString(),
      };
      // La fundación revisa la campaña y es quien abre el escrow al aprobarla.
      db.upsertProject({ ...base, review: "pendiente" });
      setSent(true);
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  if (sent)
    return (
      <div className="card space-y-2">
        <p className="font-display text-xl font-bold">Tu campaña está en revisión</p>
        <p className="text-sm">{BRAND.foundation} la revisa y, al aprobarla, abre el escrow en Stellar. Te avisamos en Novedades.</p>
        <button className="btn-ghost" onClick={() => setSent(false)}>Crear otra campaña</button>
      </div>
    );

  return (
    <div className="card grid gap-6">
      <div className="space-y-3">
        <input className="input font-bold" aria-label="Nombre del proyecto" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Nombre del proyecto" />
        <textarea className="input min-h-20" aria-label="Descripción del proyecto" value={desc} onChange={(e) => setDesc(e.target.value)} />
        <label className="block text-sm font-semibold">
          Meta (COP)
          <input className="input mt-1" type="number" value={goal} onChange={(e) => setGoal(Number(e.target.value))} />
        </label>
        <p className="text-sm font-bold">Etapas de entrega</p>
        {ms.map((m, i) => (
          <div key={i} className="grid grid-cols-[1fr_140px] gap-2">
            <input className="input text-sm" aria-label={`Nombre de la etapa ${i + 1}`} value={m.title} onChange={(e) => setMs(ms.map((x, j) => (j === i ? { ...x, title: e.target.value } : x)))} />
            <input className="input text-sm" type="number" aria-label={`Monto de la etapa ${i + 1} en COP`} value={m.amountCop} onChange={(e) => setMs(ms.map((x, j) => (j === i ? { ...x, amountCop: Number(e.target.value) } : x)))} />
          </div>
        ))}
        <p className={`text-sm ${sum === goal ? "text-noche" : "text-coral"}`}>
          Suma de etapas: {cop(sum)} {sum === goal ? "· cuadra con la meta" : `(la meta es ${cop(goal)})`}
        </p>
        <button className="btn-primary" disabled={busy || sum !== goal} onClick={create}>
          {busy ? "Enviando…" : "Enviar a revisión"}
        </button>
        {err && <p className="text-sm text-coral">{err}</p>}
      </div>
      <div className="space-y-3 rounded-3xl bg-noche p-4 text-crema">
        <p className="flex items-center gap-2 font-display text-xl font-bold"><Icon name="beat" size={20} className="text-mango" /> {BRAND.assistant}</p>
        <p className="text-sm text-crema/80">Cuéntale qué necesitas y él te arma las etapas.</p>
        <input className="input text-noche" aria-label="Qué necesita tu proyecto" value={item} onChange={(e) => setItem(e.target.value)} />
        <button
          className="btn-mango w-full text-sm"
          onClick={() => {
            const s = suggestCampaign(goal, item);
            setCompa(s.message);
            setMs(s.milestones);
          }}
        >
          Pedirle ayuda a {BRAND.assistant}
        </button>
        {compa && <p className="rounded-2xl bg-crema/10 p-3 text-sm">{compa}</p>}
      </div>
    </div>
  );
}
