import Link from "next/link";
import { Mascota } from "@/components/Mascota";
import { IconoCaribe, Tambor } from "@/components/Ilustracion";

/** Ruta que no existe: en español y con un camino de vuelta, en vez de la página genérica en inglés. */
export default function NoEncontrada() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 text-center">
      <div className="relative">
        <Tambor tipo="alegre" size={150} className="opacity-90" />
        <Mascota pose="investiga" size={96} className="absolute -right-10 bottom-0" />
        <IconoCaribe nombre="flauta-de-millo" size={64} className="icono-flota absolute -left-12 top-2 -rotate-12" />
      </div>
      <h1 className="h-screen-title">No encontramos esta página</h1>
      <p className="max-w-sm text-noche/70">
        Puede que el enlace esté incompleto o que la página ya no exista. Desde el inicio puedes seguir explorando las causas.
      </p>
      <div className="flex flex-wrap justify-center gap-3">
        <Link href="/" className="btn-primary">Ir al inicio</Link>
        <Link href="/causas" className="btn-ghost">Ver causas</Link>
      </div>
    </div>
  );
}
