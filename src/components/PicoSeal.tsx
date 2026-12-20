import Link from "next/link";
import { BRAND } from "@/config/brand";
import type { Org } from "@/lib/types";
import { MODULES } from "@/lib/types";
import { SelloTambo } from "./Ilustracion";
import { Icon } from "@/components/Icon";

/** El Sello Renova con estilo de placa de picó barranquillero. */
export function PicoSeal({ org, small = false }: { org: Org; small?: boolean }) {
  const ok = !!org.sello;
  if (small)
    return ok ? (
      <Link href={`/sello/${org.slug}`} className="chip border-noche bg-mango font-bold">
        <SelloTambo size={18} /> Sello {BRAND.program}
      </Link>
    ) : (
      <span className="chip bg-noche/5 text-noche/60">Sin sello aún</span>
    );
  return (
    <div className={`relative overflow-hidden rounded-[2rem] border-4 border-noche ${ok ? "bg-noche" : "bg-noche/40"} p-1 shadow-[6px_6px_0_0_var(--color-coral)]`}>
      <div className="pico-pattern h-3 rounded-t-[1.6rem]" />
      <div className="flex items-center gap-4 px-5 py-4">
        {/* parlante */}
        <SelloTambo size={104} className={`shrink-0 drop-shadow-[0_6px_16px_#00000055] ${ok ? "" : "opacity-50 grayscale"}`} />
        <div className="min-w-0 text-crema">
          <p className="font-display text-xs uppercase tracking-[0.3em] text-mango">Sello {BRAND.program}</p>
          <p className="font-display text-2xl leading-tight font-bold">{org.name}</p>
          <p className="text-sm text-crema/70">{org.municipio}, Atlántico</p>
          <div className="mt-2 flex flex-wrap gap-1">
            {MODULES.map((m) => (
              <span key={m.key} className={`chip inline-flex items-center gap-1 border-crema/30 ${org.modules[m.key] ? "bg-caribe text-noche" : "text-crema/50"}`}>
                <Icon name={org.modules[m.key] ? "tick" : "circle"} size={13} /> {m.title}
              </span>
            ))}
          </div>
        </div>
      </div>
      <div className="flex items-center justify-between rounded-b-[1.6rem] bg-mango px-5 py-1.5 font-display text-sm font-bold tracking-widest text-noche uppercase">
        <span>{ok ? "Habilitada para recibir fondos" : "En formación"}</span>
        <span>{BRAND.foundation}</span>
      </div>
    </div>
  );
}
