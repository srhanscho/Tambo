import { Suspense } from "react";

export default function Layout({ children }: { children: React.ReactNode }) {
  return <Suspense fallback={<p className="text-noche/60">Cargando…</p>}>{children}</Suspense>;
}
