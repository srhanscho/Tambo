import type { Metadata } from "next";
import { Suspense } from "react";
import { Cargando } from "@/components/Cargando";
import { BRAND } from "@/config/brand";

export const metadata: Metadata = {
  title: `Causas · ${BRAND.name}`,
  description: "Proyectos comunitarios del Atlántico que reciben aportes por etapas, cuando muestran en qué usaron los anteriores.",
};

// useSearchParams necesita un límite de Suspense para que la página se pueda prerenderizar.
export default function Layout({ children }: { children: React.ReactNode }) {
  return <Suspense fallback={<Cargando>Buscando causas…</Cargando>}>{children}</Suspense>;
}
