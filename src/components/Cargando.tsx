import { IconoCaribe } from "@/components/Ilustracion";

/** Espera de una pantalla: dice qué se está cargando y lo anuncia al lector de pantalla. */
export function Cargando({ children = "Afinando los tambores…" }: { children?: React.ReactNode }) {
  return (
    <div role="status" className="flex min-h-[40vh] flex-col items-center justify-center gap-3 text-center text-label2">
      <IconoCaribe nombre="tambor-llamador" size={72} className="icono-flota" />
      <p>{children}</p>
    </div>
  );
}
