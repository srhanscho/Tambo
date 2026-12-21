"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CircleButton, Icon } from "@/components/Icon";
import { Mascota } from "@/components/Mascota";
import { Sparkles } from "@/components/Sparkles";
import { useDB } from "@/lib/store";
import { cop } from "@/lib/format";
import { IconoCaribe, Tambor } from "@/components/Ilustracion";

/** 08 · Novedades: hitos liberados recientemente o estado vacío. */
export default function Novedades() {
  const d = useDB();
  const router = useRouter();
  const items = d.projects.flatMap((p) =>
    p.milestones.filter((m) => m.status === "liberado" && m.releaseTx).map((m) => ({ p, m })),
  );
  return (
    <div>
      <div className="flex items-center gap-2">
        <CircleButton icon="back" label="Volver" onClick={() => router.back()} />
        <h1 className="h-screen-title">Novedades</h1>
      </div>
      {items.length === 0 ? (
        <div className="mt-24 text-center">
          <div className="relative mx-auto mb-8 grid h-[296px] place-items-center">
            <span className="absolute h-[248px] w-[248px] rounded-full bg-mango/20 shadow-[0_0_0_26px_#ffc93c1f,0_0_0_52px_#ffc93c0d]" />
            <Sparkles />
            <Tambor tipo="alegre" size={120} className="absolute right-6 bottom-6 rotate-12 opacity-90" />
            <IconoCaribe nombre="maracas" size={72} className="icono-flota absolute top-8 left-6 -rotate-12" />
            <IconoCaribe nombre="acordeon" size={64} className="icono-flota absolute top-4 right-10 rotate-6" />
            <Mascota pose="duerme" size={160} className="relative" />
          </div>
          <h1 className="h-screen-title">
            Sin novedades
            <br />
            por ahora
          </h1>
          <p className="mt-4">Aquí verás los avances de las causas que sigues.</p>
          <Link href="/causas" className="btn-primary mt-6">
            Explorar causas <Icon name="arrow" size={18} />
          </Link>
        </div>
      ) : (
        <ul className="mt-6 space-y-3">
          {items.map(({ p, m }) => (
            <li key={`${p.id}-${m.title}`} className="soft-card flex items-center gap-3 p-4">
              <span className="grid h-9 w-9 place-items-center rounded-full bg-caribe">
                <Icon name="check" size={18} />
              </span>
              <div className="flex-1">
                <b>Se liberó {cop(m.amountCop)}</b>
                <p className="text-sm">
                  {p.title} · {m.title}
                </p>
              </div>
              <button className="text-sm font-bold underline" onClick={() => router.push(`/proyecto/${p.id}`)}>
                Ver
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
