import { Suspense } from "react";
import { Cargando } from "@/components/Cargando";

export default function Layout({ children }: { children: React.ReactNode }) {
  return <Suspense fallback={<Cargando>Preparando el certificado…</Cargando>}>{children}</Suspense>;
}
