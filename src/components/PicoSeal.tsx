import Link from "next/link";
import { BRAND } from "@/config/brand";
import type { Org } from "@/lib/types";
import { MODULES } from "@/lib/types";

/** El Sello Renova con estilo de placa de picó barranquillero. */
export function PicoSeal({ org, small = false }: { org: Org; small?: boolean }) {
  const ok = !!org.sello;
  if (small)
    return ok ? (
      <Link href={`/sello/${org.slug}`} className="chip border-noche bg-mango font-bold">
        🔊 Sello {BRAND.program}
      </Link>
    ) : (
      <span className="chip bg-noche/5 text-noche/60">Sin sello aún</span>
    );
  return (
    <div className={`relative overflow-hidden rounded-[2rem] border-4 border-noche ${ok ? "bg-noche" : "bg-noche/40"} p-1 shadow-[6px_6px_0_0_var(--color-coral)]`}>
      <div className="pico-pattern h-3 rounded-t-[1.6rem]" />
      <div className="flex items-center gap-4 px-5 py-4">
        {/* parlante */}
        <div className="relative grid h-24 w-24 shrink-0 place-items-center rounded-full border-4 border-mango bg-noche">
          <div className="grid h-16 w-16 place-items-center rounded-full border-4 border-coral bg-[radial-gradient(circle,#2e86ab_0_30%,#1f1b2e_31%)]">
            <div className="h-5 w-5 rounded-full bg-mango" />
          </div>
        </div>
        <div className="min-w-0 text-crema">
          <p className="font-display text-xs uppercase tracking-[0.3em] text-mango">Sello {BRAND.program}</p>
          <p className="font-display text-2xl leading-tight font-extrabold">{org.name}</p>
          <p className="text-sm text-crema/70">{org.municipio}, Atlántico</p>
          <div className="mt-2 flex flex-wrap gap-1">
            {MODULES.map((m) => (
              <span key={m.key} className={`chip border-crema/30 ${org.modules[m.key] ? "bg-manglar text-white" : "text-crema/50"}`}>
                {org.modules[m.key] ? "✓" : "○"} {m.title}
              </span>
            ))}
          </div>
        </div>
      </div>
      <div className="flex items-center justify-between rounded-b-[1.6rem] bg-coral px-5 py-1.5 font-display text-sm font-extrabold tracking-widest text-white uppercase">
        <span>{ok ? "Habilitada para recibir fondos" : "En formación"}</span>
        <span>{BRAND.foundation}</span>
      </div>
    </div>
  );
}
