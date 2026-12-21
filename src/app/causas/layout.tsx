import type { Metadata } from "next";
import { Suspense } from "react";
import { BRAND } from "@/config/brand";

export const metadata: Metadata = {
  title: `Causas · ${BRAND.name}`,
  description: "Proyectos comunitarios del Atlántico que reciben aportes por etapas, cuando muestran en qué usaron los anteriores.",
};

// useSearchParams necesita un límite de Suspense para que la página se pueda prerenderizar.
export default function Layout({ children }: { children: React.ReactNode }) {
  return <Suspense fallback={<p className="text-label2">Buscando causas…</p>}>{children}</Suspense>;
}
