import type { Metadata } from "next";
import { Suspense } from "react";
import { Cargando } from "@/components/Cargando";
import { BRAND } from "@/config/brand";

// Título y descripción propios para cuando el enlace del QR se comparte por chat o correo.
export const metadata: Metadata = {
  title: `Verificar recibo · ${BRAND.name}`,
  description: `Comprueba en Stellar que un aporte a ${BRAND.name} existe y salió bien. Sin wallet ni datos personales.`,
  robots: { index: false },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <Suspense fallback={<Cargando>Buscando el recibo…</Cargando>}>{children}</Suspense>;
}
