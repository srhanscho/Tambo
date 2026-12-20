"use client";
import Link from "next/link";
import { BRAND } from "@/config/brand";
import { PicoSeal } from "@/components/PicoSeal";
import { db, modulesDone } from "@/lib/store";
import { MODULES } from "@/lib/types";
import { useOrg } from "@/lib/useOrg";
import { Icon } from "@/components/Icon";

/** Formación Renova y Sello: el primer paso de una organización. */
export default function FormacionPage() {
  const { org } = useOrg();
  return (
    <div className="space-y-6">
      <section className="card space-y-4">
        <h1 className="title">Formación {BRAND.program}</h1>
        <p className="text-sm text-noche/70">Completa los tres módulos. Al terminar, {BRAND.foundation} te entrega el Sello y tu organización queda habilitada para pedir fondos.</p>
      <ul className="space-y-2">
        {MODULES.map((m) => (
          <li key={m.key} className="flex items-center justify-between gap-3 rounded-2xl bg-crema p-3">
            <div>
              <p className="font-bold">{m.title}</p>
              <p className="text-xs text-noche/60">{m.desc}</p>
            </div>
            {org.modules[m.key] ? (
              <span className="chip inline-flex shrink-0 items-center gap-1 bg-caribe whitespace-nowrap text-noche"><Icon name="tick" size={14} /> Completado</span>
            ) : (
              <button className="btn-ghost text-sm" onClick={() => db.upsertOrg({ ...org, modules: { ...org.modules, [m.key]: true } })}>
                Marcar completado
              </button>
            )}
          </li>
        ))}
      </ul>
      <p className="text-sm font-bold">{modulesDone(org)}/3 módulos</p>
      </section>

      <section className="space-y-3">
        <h2 className="font-display text-2xl font-bold">Sello {BRAND.program}</h2>
        <PicoSeal org={org} />
        {org.sello ? (
          <Link href="/organizacion/campana" className="btn-primary w-full">Crear una campaña</Link>
        ) : (
          <p className="text-sm text-noche/70">
            {modulesDone(org) === 3 ? `¡Listo! Ahora ${BRAND.foundation} emite el sello desde su panel.` : "Termina los módulos para recibir el sello y abrir tu campaña."}
          </p>
        )}
      </section>
    </div>
  );
}
