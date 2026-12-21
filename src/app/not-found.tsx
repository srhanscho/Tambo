import Link from "next/link";
import { Mascota } from "@/components/Mascota";
import { IconoCaribe, Tambor } from "@/components/Ilustracion";

const ATAJOS = [
  { href: "/causas", label: "Causas" },
  { href: "/mapa", label: "Mapa del Atlántico" },
  { href: "/mi-ritmo", label: "Mi ritmo" },
  { href: "/verificar", label: "Verificar un recibo o Sello" },
];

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
        Puede que el enlace esté incompleto o que la página ya no exista. Desde aquí puedes volver a la app o ir directo a una de estas pantallas.
      </p>
      <div className="flex flex-wrap justify-center gap-3">
        <Link href="/app" className="btn-primary">Abrir la app</Link>
        {/* La landing es una página estática fuera de Next: necesita una carga completa. */}
        <a href="/" className="btn-ghost">Conocer Tambó</a>
      </div>
      <nav aria-label="Otras pantallas">
        <ul className="flex flex-wrap justify-center gap-x-5 gap-y-2 text-sm">
          {ATAJOS.map((a) => (
            <li key={a.href}><Link href={a.href} className="font-bold underline">{a.label}</Link></li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
