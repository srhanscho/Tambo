import { Ilustracion } from "./Ilustracion";
import type { Ilus } from "@/lib/ilustraciones";
/** Banda ancha de los mockups de escritorio: texto sobre Noche y la ilustración del Pumarejo a la derecha. */
export function Hero({ children, className = "", ilustracion = "magdalena" }: { children: React.ReactNode; className?: string; ilustracion?: Ilus }) {
  return (
    <section className={`relative isolate overflow-hidden rounded-3xl bg-noche text-crema ${className}`}>
      <div className="absolute inset-y-0 right-0 -z-10 w-[72%]" aria-hidden="true">
        <Ilustracion nombre={ilustracion} decorativa prioridad sizes="(min-width: 1024px) 60vw, 100vw" />
        <div className="absolute inset-0 bg-linear-to-r from-noche via-noche/60 via-20% to-transparent to-50%" />
      </div>
      <div className="flex h-full max-w-[44%] flex-col items-start justify-center gap-4 p-10">{children}</div>
    </section>
  );
}
